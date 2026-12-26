/**
 * One in-memory store for demo mode (no real Supabase), shared by every server action.
 * Server only. Sample data; resets when the server restarts.
 */
import type { ReviewQueueItem, MentorReviewHistoryItem } from "@/lib/mentor/actions";
import type { Achievement, Project, ProjectMember, ProjectPoint, ProjectStageHistory } from "@/types";
import type { ProfileEditInput } from "@/lib/validation/profile";
import { POINT_VALUES } from "@/lib/validation/points";
import { addMentorTestCases } from "./mentor-test";

export const DEMO_USER = "mock-student-id";
export const DEMO_MENTOR = "mock-mentor-id";
export const DEMO_MENTORS = [
  { id: DEMO_MENTOR, display_name: "Dr. Radhika Nair" },
  { id: "mock-mentor-id-2", display_name: "Prof. K. Verma" },
  { id: "mock-mentor-id-3", display_name: "Dr. Anand Joshi" },
  { id: "mock-mentor-id-4", display_name: "Prof. Sunita Rao" },
];

// Relative, so sample submissions never look months overdue.
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

function seed() {
  const aero: { project: Project; members: ProjectMember[]; history: ProjectStageHistory[] } = {
      project: {
        id: "mock-project-aeromesh",
        institution_id: "a0000000-0000-0000-0000-000000000001",
        department_id: "b0000000-0000-0000-0000-000000000001",
        created_by: "mock-student-id",
        mentor_id: "mock-mentor-id",
        title: "AeroMesh: Decentralized Drone Telemetry Network",
        problem_statement:
          "Commercial aerial sensor meshes suffer from high latency and centralized single-point-of-failure architectures in disaster and wilderness reconnaissance.",
        solution_description:
          "A decentralized peer-to-peer LoRa mesh telemetry protocol operating over 433/868 MHz ISM bands with self-healing topology and automated packet routing.",
        expected_outcome:
          "Resilient telemetry transmission sustaining 4+ km line-of-sight hops with under 350ms end-to-end packet latency across 6 nodes.",
        technology_stack: ["Embedded C++", "LoRaWAN", "Next.js", "PostgreSQL", "ESP32"],
        current_stage: "prototype",
        visibility: "public",
        status: "active",
        created_at: "2025-09-10T10:00:00Z",
        updated_at: "2026-02-01T14:30:00Z",
      },
      members: [
        {
          id: "m-1",
          project_id: "mock-project-aeromesh",
          user_id: "mock-student-id",
          user_name: "Aarav Sharma",
          membership_role: "lead",
          contribution_summary: "Firmware architecture & RF transceiver driver",
          created_at: "2025-09-10T10:00:00Z",
        },
        {
          id: "m-2",
          project_id: "mock-project-aeromesh",
          user_id: "u-2",
          user_name: "Rohit Deshmukh",
          membership_role: "contributor",
          contribution_summary: "Hardware payload CAD and power profiling",
          created_at: "2025-09-12T11:00:00Z",
        },
      ],
      history: [
        {
          id: "hist-1",
          project_id: "mock-project-aeromesh",
          stage_request_id: "req-1",
          from_stage: "idea",
          to_stage: "prototype",
          approved_by: "mock-mentor-id",
          evidence_summary:
            "Verified working 2-node transceiver hardware on benchtop setup. Excellent adherence to low-power transmission parameters.",
          created_at: "2025-11-20T16:00:00Z",
        },
      ]
};
  const assigned: Project[] = [
      {
        id: "mock-project-aeromesh",
        institution_id: "a0000000-0000-0000-0000-000000000001",
        department_id: "b0000000-0000-0000-0000-000000000001",
        created_by: "mock-student-id",
        mentor_id: "mock-mentor-id",
        title: "AeroMesh: Decentralized Drone Telemetry Network",
        problem_statement: "Long-range mesh communication protocol for low-power aerial sensor payloads.",
        solution_description: "Decentralized peer-to-peer LoRa mesh operating over 433/868 MHz with dynamic packet routing.",
        technology_stack: ["Embedded C++", "LoRaWAN", "Next.js", "PostgreSQL"],
        current_stage: "prototype",
        visibility: "public",
        status: "active",
        created_at: "2025-09-10T10:00:00Z",
        updated_at: "2026-02-12T14:30:00Z",
      },
      {
        id: "mock-project-biosync",
        institution_id: "a0000000-0000-0000-0000-000000000001",
        department_id: "b0000000-0000-0000-0000-000000000001",
        created_by: "mock-student-id",
        mentor_id: "mock-mentor-id",
        title: "BioSync: Optical Muscle Activation Sensor",
        problem_statement: "Non-invasive EMG alternative using NIR spectroscopy for sports rehab monitoring.",
        solution_description: "2-channel analog photodiode amplifier with digital filtering on ARM Cortex M4.",
        technology_stack: ["Analog Circuits", "Python", "TensorFlow Lite"],
        current_stage: "idea",
        visibility: "institution_only",
        status: "active",
        created_at: "2026-01-05T08:30:00Z",
        updated_at: "2026-02-13T08:00:00Z",
      },
    ];
  const biosync: Project = { ...assigned[1]!, mentor_id: "mock-mentor-id-2" };

  // Other students' projects shown in the department pipeline
  const other = (id: string, title: string, stage: Project["current_stage"], mentor: string, stack: string[]): Project => ({
    ...biosync,
    id,
    created_by: `owner-${id}`,
    mentor_id: mentor,
    title,
    problem_statement: `Sample department project: ${title}.`,
    solution_description: "Sample data for the department pipeline.",
    technology_stack: stack,
    current_stage: stage,
  });

  const data = {
    projects: [
      aero.project,
      biosync,
      other("proj-waste-mgmt", "Campus Food Waste Intelligence", "pilot", "mock-mentor-id-3", ["Computer Vision", "Python"]),
      other("proj-micro-inverter", "Autonomous Solar Micro-Inverter", "launched", "mock-mentor-id-4", ["Power Electronics", "STM32"]),
      other("proj-lib-occ", "Smart Library Occupancy Predictor", "validation", DEMO_MENTOR, ["FastAPI", "Next.js"]),
    ] as Project[],
    members: [
      ...aero.members,
      { id: "m-bio", project_id: biosync.id, user_id: DEMO_USER, user_name: "Aarav Sharma", membership_role: "lead", contribution_summary: "Project initiator", created_at: biosync.created_at },
    ] as ProjectMember[],
    history: aero.history,
    requests: [
  {
    id: "req-aeromesh-val",
    project_id: "mock-project-aeromesh",
    requested_by: "mock-student-id",
    from_stage: "prototype",
    to_stage: "validation",
    status: "submitted",
    progress_description:
      "Completed 4.2 km line-of-sight LoRa telemetry transmission trials with 99.4% packet delivery rate. Multi-node mesh self-healed within 1.2s when intermediate node power was cut.",
    student_notes:
      "Attached snr_field_test_log.pdf containing serial terminal logs and GPS coordinates from 6 field test locations across campus hills.",
    reviewer_id: "mock-mentor-id",
    reviewer_feedback: null,
    reviewed_at: null,
    created_at: daysAgo(9),
    project_title: "AeroMesh: Decentralized Drone Telemetry Network",
    department_name: "Computer Science & Engineering",
    student_name: "Aarav Sharma",
    team_size: 3,
    project_current_stage: "prototype",
    evidence_files: [
      {
        id: "ev-1",
        owner_user_id: "mock-student-id",
        project_id: "mock-project-aeromesh",
        file_name: "snr_field_test_log.pdf",
        mime_type: "application/pdf",
        file_size: 2450000,
        storage_path: "evidence/projects/snr_field_test_log.pdf",
        created_at: daysAgo(9),
      },
    ],
  },
  {
    id: "req-biosync-proto",
    project_id: "mock-project-biosync",
    requested_by: "mock-student-id",
    from_stage: "idea",
    to_stage: "prototype",
    status: "submitted",
    progress_description:
      "Fabricated 2-channel NIR photodiode breakout board and verified optical muscle contraction signal-to-noise ratio in campus biomechanics lab.",
    student_notes:
      "Attached oscilloscope capture showing optical contraction curves vs raw noise, plus circuit schematic PDF.",
    reviewer_id: "mock-mentor-id",
    reviewer_feedback: null,
    reviewed_at: null,
    created_at: daysAgo(2),
    project_title: "BioSync: Optical Muscle Activation Sensor",
    department_name: "Computer Science & Engineering",
    student_name: "Aarav Sharma",
    team_size: 1,
    project_current_stage: "idea",
    evidence_files: [
      {
        id: "ev-2",
        owner_user_id: "mock-student-id",
        project_id: "mock-project-biosync",
        file_name: "nir_optical_sensor_schematic.pdf",
        mime_type: "application/pdf",
        file_size: 1820000,
        storage_path: "evidence/projects/nir_optical_sensor_schematic.pdf",
        created_at: daysAgo(2),
      },
    ],
  },
] as ReviewQueueItem[],
    reviews: [
  {
    id: "rev-hist-1",
    target_id: "req-1",
    target_type: "stage_request",
    project_title: "AeroMesh: Decentralized Drone Telemetry Network",
    decision: "approved",
    feedback:
      "Verified working 2-node transceiver hardware on benchtop setup. Excellent adherence to low-power transmission parameters.",
    from_stage: "idea",
    to_stage: "prototype",
    reviewed_at: "2025-11-20T16:00:00Z",
    student_name: "Aarav Sharma",
  },
  {
    id: "rev-hist-2",
    target_id: "req-old-0",
    target_type: "stage_request",
    project_title: "Campus IoT Waste Management",
    decision: "approved",
    feedback:
      "Ultrasonic fullness sensor telemetry validated against physical trash container levels in student dining hall.",
    from_stage: "prototype",
    to_stage: "validation",
    reviewed_at: "2025-10-15T11:30:00Z",
    student_name: "Priya Mehra",
  },
] as MentorReviewHistoryItem[],
    points: {
  "mock-project-aeromesh": [
    {
      id: "pt-1",
      project_id: "mock-project-aeromesh",
      user_id: "mock-student-id",
      points: POINT_VALUES.project_created,
      reason: "Project Initiated: AeroMesh Decentralized Drone Telemetry",
      source_type: "project_created",
      source_id: "mock-project-aeromesh",
      created_at: "2025-09-10T10:00:00Z",
    },
    {
      id: "pt-2",
      project_id: "mock-project-aeromesh",
      user_id: "mock-student-id",
      points: POINT_VALUES.stage_transition_approved,
      reason: "Stage Progression: Idea → Prototype Approved by Dr. Radhika Nair",
      source_type: "stage_transition_approved",
      source_id: "hist-1",
      created_at: "2025-11-20T16:00:00Z",
    },
    {
      id: "pt-3",
      project_id: "mock-project-aeromesh",
      user_id: "u-2",
      points: POINT_VALUES.contributor_added,
      reason: "Collaborator Joined: Rohit Deshmukh (Hardware Payload Lead)",
      source_type: "contributor_added",
      source_id: "m-2",
      created_at: "2025-09-12T11:00:00Z",
    },
  ],
  "mock-project-biosync": [
    {
      id: "pt-4",
      project_id: "mock-project-biosync",
      user_id: "mock-student-id",
      points: POINT_VALUES.project_created,
      reason: "Project Initiated: BioSync Optical Muscle Activation Sensor",
      source_type: "project_created",
      source_id: "mock-project-biosync",
      created_at: "2026-01-05T08:30:00Z",
    },
  ],
} as Record<string, ProjectPoint[]>,
    achievements: [] as (Partial<Achievement> & { evidenceFileName?: string; submitted_at?: string; files?: { id?: string; name: string }[] })[],
    profile: null as ProfileEditInput | null,
  };
  if (process.env.DEMO_MENTOR_TEST === "true") addMentorTestCases(data.projects, data.requests, biosync, DEMO_MENTOR, daysAgo);
  return data;
}

// globalThis: Next can load a module once per bundle, and every copy must see the same data
const holder = globalThis as unknown as { __ciosDemo?: ReturnType<typeof seed> };
export const demo = (holder.__ciosDemo ??= seed());

export const demoId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
export const demoProject = (id: string) => demo.projects.find((p) => p.id === id) ?? null;
export const demoMentorName = (id: string | null) => DEMO_MENTORS.find((m) => m.id === id)?.display_name ?? null;
export const isPending = (r: { status: string }) => r.status === "submitted" || r.status === "under_review";
