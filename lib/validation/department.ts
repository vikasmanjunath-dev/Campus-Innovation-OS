import "@/lib/validation/zod-config";
import { z } from "zod";
import "@/lib/validation/messages";

export const departmentFilterSchema = z.object({
  departmentId: z.guid("Invalid department ID").optional(),
  dateRange: z.enum(["30d", "semester", "academic_year", "all"] as const).default("academic_year"),
});

export type DepartmentFilterInput = z.infer<typeof departmentFilterSchema>;

export const DATE_RANGE_LABELS: Record<DepartmentFilterInput["dateRange"], string> = {
  "30d": "Past 30 Days",
  semester: "Current Semester (past 6 months)",
  academic_year: "Academic Year (since 1 July)",
  all: "All Time Cumulative",
};
