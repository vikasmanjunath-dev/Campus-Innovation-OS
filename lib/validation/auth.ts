import "@/lib/validation/zod-config";
import { z } from "zod";
import "@/lib/validation/messages";

export const userRoleSchema = z.enum([
  "student",
  "mentor",
  "department_admin",
  "platform_admin",
] as const);

export const loginSchema = z.object({
  email: z.string().max(254, "Email is too long").email("Valid institutional or registered email required"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128, "Password must be at most 128 characters"),
});

export const signupSchema = z.object({
  email: z.string().max(254, "Email is too long").email("Valid institutional or registered email required"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128, "Password must be at most 128 characters"),
  displayName: z.string().min(2, "Full name must be at least 2 characters").max(60),
  role: z.enum(["student", "mentor"], {
    error: "Only student or faculty mentor roles can be requested during signup",
  }),
  institutionId: z.guid("Please select a valid institution"),
  departmentId: z.guid("Please select a valid academic department"),
  slug: z
    .string()
    .min(3, "Handle must be at least 3 characters")
    .max(30, "Handle must be 30 characters or fewer")
    .regex(/^[a-z0-9-]+$/, "Handle can only use lowercase letters, numbers and hyphens"),
});

export const membershipReviewSchema = z.object({
  membershipId: z.guid(),
  status: z.enum(["active", "rejected"]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
