/**
 * Three more sample submissions for the mentor review test (docs/MENTOR_TEST.md), added only when
 * DEMO_MENTOR_TEST=true. One is deliberately thin, so "request changes" gets exercised.
 */
import type { ReviewQueueItem } from "@/lib/mentor/actions";
import type { LifecycleStage, Project } from "@/types";

const CASES: [id: string, title: string, from: LifecycleStage, to: LifecycleStage, days: number, student: string, work: string, file: string | null][] = [
  ["proj-lib-occ", "Smart Library Occupancy Predictor", "validation", "pilot", 6, "Sneha Patel",
    "Ran two weeks of counts against manual headcounts on one floor: mean error 4 seats out of 120. The librarian agreed to a month-long pilot.",
    "occupancy_vs_headcount.pdf"],
  ["proj-waste-mgmt", "Campus Food Waste Intelligence", "pilot", "launched", 4, "Priya Mehra",
    "Used in the main mess for six weeks. Recorded waste fell from 41 kg to 29 kg a day. The mess committee signed off on keeping it.",
    "mess_pilot_report.pdf"],
  ["proj-water-meter", "Hostel Water Meter", "idea", "prototype", 1, "Karan Mehta",
    "The prototype is mostly working now. Will share photos later.", null],
];

export function addMentorTestCases(
  projects: Project[],
  requests: ReviewQueueItem[],
  template: Project,
  mentorId: string,
  daysAgo: (days: number) => string
) {
  for (const [id, title, from, to, days, student, work, file] of CASES) {
    let project = projects.find((p) => p.id === id);
    if (!project) {
      project = { ...template, id, title, created_by: `owner-${id}`, problem_statement: `Sample department project: ${title}.` };
      projects.push(project);
    }
    Object.assign(project, { mentor_id: mentorId, current_stage: from });
    requests.push({
      id: `req-test-${id}`,
      project_id: id,
      requested_by: `owner-${id}`,
      from_stage: from,
      to_stage: to,
      status: "submitted",
      progress_description: work,
      student_notes: work,
      reviewer_id: mentorId,
      reviewer_feedback: null,
      reviewed_at: null,
      created_at: daysAgo(days),
      project_title: title,
      department_name: "Computer Science & Engineering",
      student_name: student,
      team_size: 2,
      project_current_stage: from,
      evidence_files: file
        ? [{
            id: `ev-test-${id}`,
            owner_user_id: `owner-${id}`,
            project_id: id,
            file_name: file,
            mime_type: "application/pdf",
            file_size: 900000,
            storage_path: `evidence/projects/${file}`,
            created_at: daysAgo(days),
          }]
        : [],
    });
  }
}
