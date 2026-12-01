"use server";

import { dbMessage } from "@/lib/db-error";
import { idSchema } from "@/lib/validation/id";
import { revalidatePath } from "next/cache";
import "@/lib/validation/zod-config";
import { z } from "zod";
import { isDemoMode } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { demo } from "@/lib/demo/store";

type Result = { success: boolean; error?: string };

const refresh = () => {
  revalidatePath("/dashboard/student");
  revalidatePath("/dashboard/student/achievements");
};
const demoItem = (id: string) => demo.achievements.find((a) => a.id === id);

/** Takes an undecided achievement back out of the review queue. */
export async function withdrawAchievementAction(id: string): Promise<Result> {
  if (!idSchema().safeParse(id).success) return { success: false, error: "Invalid ID" };
  if (isDemoMode) {
    const item = demoItem(id);
    if (item?.verification_status !== "submitted") return { success: false, error: "Only an undecided achievement can be withdrawn" };
    item.verification_status = "draft";
  } else {
    const { error } = await createClient().rpc("withdraw_achievement", { p_achievement_id: id });
    if (error) return { success: false, error: dbMessage(error) };
  }
  refresh();
  return { success: true };
}

const resubmitSchema = z.object({
  id: idSchema("Invalid ID"),
  description: z.string().trim().min(10, "Please provide at least a brief description").max(1000),
});

/** Sends a draft or a changes-requested achievement back for review. */
export async function resubmitAchievementAction(input: z.input<typeof resubmitSchema>): Promise<Result> {
  const parsed = resubmitSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const { id, description } = parsed.data;
  const open = ["draft", "changes_requested"];
  if (isDemoMode) {
    const item = demoItem(id);
    if (!item || !open.includes(item.verification_status ?? "")) return { success: false, error: "This achievement cannot be resubmitted" };
    Object.assign(item, { description, verification_status: "submitted", submitted_at: new Date().toISOString() });
  } else {
    // Row security limits this to the owner; the trigger forbids touching review fields.
    const { data, error } = await createClient()
      .from("achievements")
      .update({ description, verification_status: "submitted" })
      .eq("id", id)
      .in("verification_status", open)
      .select("id");
    if (error || !data?.length) return { success: false, error: "This achievement cannot be resubmitted" };
  }
  refresh();
  return { success: true };
}
