import "@/lib/validation/zod-config";
import { z } from "zod";
import "@/lib/validation/messages";
import { idSchema } from "@/lib/validation/id";

const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;

/** "college.edu, @alumni.college.edu" → lower-case domains; empty means any address. */
export function parseDomains(value: string): string[] {
  return [...new Set(value.split(/[\s,]+/).map((d) => d.replace(/^@/, "").toLowerCase()).filter(Boolean))];
}

export const institutionSchema = z.object({
  id: idSchema("Invalid institution"),
  publicAllowed: z.boolean().default(true),
  name: z.string().trim().min(2, "Name is too short").max(120, "Name is too long"),
  domains: z
    .string()
    .max(500, "Too many domains")
    .refine((v) => parseDomains(v).every((d) => DOMAIN.test(d)), "Enter domains such as college.edu, separated by commas"),
});
