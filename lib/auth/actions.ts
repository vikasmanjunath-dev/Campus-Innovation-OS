"use server";

import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, signupSchema, type LoginInput, type SignupInput } from "@/lib/validation/auth";
import { UserRole } from "@/types";

export interface AuthActionResult {
  success: boolean;
  error?: string;
  redirectTo?: string;
  needsVerification?: boolean;
}

/**
 * Resolves the user's primary active role from PostgreSQL memberships table.
 * Never trusts any role header or client-provided parameter.
 */
// Not exported: everything exported from a "use server" file is callable from the browser.
async function getVerifiedUserRole(userId: string): Promise<{
  role: UserRole | null;
  departmentId: string | null;
  status: string | null;
}> {
  const supabase = createClient();

  const { data: memberships, error } = await supabase
    .from("memberships")
    .select("role, department_id, status")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  // An approved membership wins over a newer pending or rejected request.
  const membership = memberships?.find((m) => m.status === "active") ?? memberships?.[0];
  if (error || !membership) {
    return { role: null, departmentId: null, status: null };
  }

  return {
    role: membership.role as UserRole,
    departmentId: membership.department_id,
    status: membership.status,
  };
}

/**
 * Server-side Sign In action.
 */
export async function signInAction(formData: LoginInput): Promise<AuthActionResult> {
  const parseResult = loginSchema.safeParse(formData);
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.issues[0]?.message || "Invalid input data",
    };
  }

  const { email, password } = parseResult.data;
  // Demo mode has no accounts: nothing is checked or stored
  if (isDemoMode) {
    return { success: true, redirectTo: /mentor|faculty/i.test(email) ? "/dashboard/mentor" : "/dashboard/student" };
  }

  const supabase = createClient();

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return {
      success: false,
      error: authError?.message || "Authentication failed. Please verify credentials.",
    };
  }

  // Resolve role from database
  const { role, status } = await getVerifiedUserRole(authData.user.id);

  if (status === "pending") {
    return {
      success: true,
      redirectTo: "/dashboard/student?status=pending_approval",
    };
  }

  // Route to role-specific workspace
  const roleRoutes: Record<UserRole, string> = {
    student: "/dashboard/student",
    mentor: "/dashboard/mentor",
    department_admin: "/dashboard/department",
    platform_admin: "/dashboard/admin",
  };

  const destination = role ? roleRoutes[role] : "/dashboard/student";

  return {
    success: true,
    redirectTo: destination,
  };
}

/**
 * Server-side Sign Up action.
 * Strictly prevents self-assignment of privileged roles (department_admin / platform_admin).
 */
export async function signUpAction(formData: SignupInput): Promise<AuthActionResult> {
  const parseResult = signupSchema.safeParse(formData);
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.issues[0]?.message || "Invalid registration data",
    };
  }

  const { email, password, displayName, role, institutionId, departmentId, slug } =
    parseResult.data;

  // Security gate: users can only request 'student' or 'mentor' during self-signup
  if (role !== "student" && role !== "mentor") {
    return {
      success: false,
      error: "Privileged roles cannot be self-assigned. Contact department administrator.",
    };
  }

  if (isDemoMode) {
    return { success: true, redirectTo: role === "mentor" ? "/dashboard/mentor" : "/dashboard/student" };
  }

  const supabase = createClient();

  // Check slug availability (only sees public profiles; the database trigger resolves the rest)
  const { data: existingSlug } = await supabase
    .from("profiles")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (existingSlug) {
    return {
      success: false,
      error: "Profile URL handle (slug) is already taken. Please choose another.",
    };
  }

  // Create Auth User
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Read by the handle_new_user() trigger, which creates the profile and membership
      data: {
        display_name: displayName,
        slug,
        role,
        institution_id: institutionId,
        department_id: departmentId,
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/callback`,
    },
  });

  if (authError || !authData.user) {
    return {
      success: false,
      error:
        // Supabase hides trigger messages; the usual cause is the institution's email-domain rule.
        authError?.message === "Database error saving new user"
          ? "Could not create the account. Use your institution email address, then try again."
          : authError?.message || "Failed to create account.",
    };
  }

  // Check if email confirmation is required by Supabase
  if (authData.session === null) {
    return {
      success: true,
      needsVerification: true,
      redirectTo: "/verify-email",
    };
  }

  return {
    success: true,
    redirectTo: role === "mentor" ? "/dashboard/mentor?pending=true" : "/dashboard/student",
  };
}

/**
 * Server-side Sign Out action.
 */
export async function signOutAction(): Promise<void> {
  if (isDemoMode) return;
  const supabase = createClient();
  await supabase.auth.signOut();
}

/** Departments offered on the sign-up form. Empty in demo mode, which keeps the pilot default. */
export async function getSignupDepartmentsAction(): Promise<{ id: string; institution_id: string; name: string }[]> {
  if (isDemoMode) return [];
  const { data, error } = await createClient().rpc("list_signup_departments");
  if (error) {
    console.error("list_signup_departments:", error.message);
    throw new Error("Could not load the department list.");
  }
  return data ?? [];
}
