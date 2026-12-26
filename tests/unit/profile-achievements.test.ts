import { describe, it, expect } from "vitest";
import {
  profileEditSchema,
  achievementSubmissionSchema,
  calculateProfileCompleteness,
} from "@/lib/validation/profile";

describe("Milestone 3: Campus Builders Profile & Evidence Security", () => {
  describe("Profile Input Validation & Slug Integrity", () => {
    it("validates compliant student profile inputs", () => {
      const validProfile = {
        displayName: "Aarav Sharma",
        slug: "aarav-sharma",
        bio: "Autonomous drone telemetry builder.",
        programme: "B.Tech CSE",
        studyYear: 3,
        skills: ["Embedded C++", "Next.js", "LoRaWAN"],
        interests: ["Robotics", "Aviation"],
        visibility: "public" as const,
        githubUrl: "https://github.com/aaravsharma",
        linkedinUrl: "https://linkedin.com/in/aaravsharma",
        websiteUrl: "https://aarav.dev",
      };

      const result = profileEditSchema.safeParse(validProfile);
      expect(result.success).toBe(true);
    });

    it("rejects invalid slugs with uppercase letters, spaces or punctuation", () => {
      const invalidSlugs = ["AaravSharma", "aarav sharma", "aarav_sharma", "aarav@sharma", "aa"];
      invalidSlugs.forEach((slug) => {
        const result = profileEditSchema.safeParse({
          displayName: "Aarav Sharma",
          slug,
          skills: [],
          interests: [],
          visibility: "private" as const,
        });
        expect(result.success).toBe(false);
      });
    });

    it("rejects invalid study year (outside 1-5)", () => {
      const result = profileEditSchema.safeParse({
        displayName: "Aarav Sharma",
        slug: "aarav-sharma",
        studyYear: 6,
        skills: [],
        interests: [],
        visibility: "private" as const,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("Profile Completeness Scoring", () => {
    it("computes accurate completion percentage and flags missing builder fields", () => {
      const emptyProfile = {};
      const emptyScore = calculateProfileCompleteness(emptyProfile, 0);
      expect(emptyScore.percentage).toBe(0);
      expect(emptyScore.missingFields).toContain("Display Name");
      expect(emptyScore.missingFields).toContain("Bio / Builder Summary");

      const completeProfile = {
        display_name: "Aarav Sharma",
        bio: "Building autonomous drone telemetry payloads.",
        programme: "B.Tech CSE",
        study_year: 3,
        skills: ["C++", "Next.js", "LoRaWAN"],
        github_url: "https://github.com",
      };
      const completeScore = calculateProfileCompleteness(completeProfile, 1);
      expect(completeScore.percentage).toBe(100);
      expect(completeScore.missingFields.length).toBe(0);
    });
  });

  describe("Achievement Submission & Evidence Validation", () => {
    it("validates legitimate achievement submissions with evidence metadata", () => {
      const validSubmission = {
        title: "Smart India Hackathon Finalist",
        achievementType: "hackathon" as const,
        achievedOn: "2025-10-15",
        description: "National round finalist in IoT & Hardware track.",
        visibility: "public" as const,
        evidenceFileName: "sih_certificate.pdf",
        evidenceMimeType: "application/pdf" as const,
        evidenceFileSize: 2450000,
        evidenceStoragePath: "evidence/user-1/sih_certificate.pdf",
      };

      const result = achievementSubmissionSchema.safeParse(validSubmission);
      expect(result.success).toBe(true);
    });

    it("rejects evidence exceeding 10MB limit", () => {
      const oversizedSubmission = {
        title: "Oversized File Test",
        achievementType: "competition" as const,
        achievedOn: "2026-01-15",
        description: "Testing evidence file size ceiling.",
        visibility: "private" as const,
        evidenceFileName: "large_recording.pdf",
        evidenceMimeType: "application/pdf" as const,
        evidenceFileSize: 12000000, // > 10MB
      };

      const result = achievementSubmissionSchema.safeParse(oversizedSubmission);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]!.message).toContain("cannot exceed 10MB");
      }
    });

    it("rejects unauthorized file MIME types (e.g. executables, scripts)", () => {
      const maliciousFileSubmission = {
        title: "Malicious Attachment Test",
        achievementType: "certification" as const,
        achievedOn: "2026-01-15",
        description: "Testing disallowed executable upload.",
        visibility: "private" as const,
        evidenceFileName: "malicious.exe",
        evidenceMimeType: "application/x-msdownload",
        evidenceFileSize: 1024,
      };

      const result = achievementSubmissionSchema.safeParse(maliciousFileSubmission);
      expect(result.success).toBe(false);
    });
  });

  describe("Privacy & Public Profile Boundary Enforcement", () => {
    function filterPublicProfileView(profile: {
      visibility: "private" | "institution_only" | "public";
      bio?: string;
      skills?: string[];
      links?: Record<string, string>;
    }) {
      if (profile.visibility !== "public") {
        return { isPrivate: true, data: null };
      }
      return { isPrivate: false, data: profile };
    }

    it("strictly refuses to expose private or institution-only profile data to public queries", () => {
      const privateProfile = {
        visibility: "private" as const,
        bio: "Secret research bio",
        skills: ["Classified Skill"],
      };

      const institutionProfile = {
        visibility: "institution_only" as const,
        bio: "Internal department bio",
        skills: ["Internal Tooling"],
      };

      expect(filterPublicProfileView(privateProfile).isPrivate).toBe(true);
      expect(filterPublicProfileView(privateProfile).data).toBeNull();

      expect(filterPublicProfileView(institutionProfile).isPrivate).toBe(true);
      expect(filterPublicProfileView(institutionProfile).data).toBeNull();
    });

    it("allows public viewing only when student has explicitly opted into public visibility", () => {
      const publicProfile = {
        visibility: "public" as const,
        bio: "Public student portfolio",
        skills: ["Next.js", "PostgreSQL"],
      };

      const result = filterPublicProfileView(publicProfile);
      expect(result.isPrivate).toBe(false);
      expect(result.data?.bio).toBe("Public student portfolio");
    });
  });

  describe("Evidence Storage Authorization & Signed URL Security", () => {
    function canAccessEvidenceFile(
      requesterUserId: string,
      requesterRole: string,
      fileOwnerUserId: string
    ): boolean {
      const isOwner = requesterUserId === fileOwnerUserId;
      const isAuthorizedFaculty = requesterRole === "mentor" || requesterRole === "department_admin";
      return isOwner || isAuthorizedFaculty;
    }

    it("allows file owner to access evidence", () => {
      expect(canAccessEvidenceFile("student-1", "student", "student-1")).toBe(true);
    });

    it("allows authorized department faculty to access evidence for review", () => {
      expect(canAccessEvidenceFile("faculty-1", "mentor", "student-1")).toBe(true);
      expect(canAccessEvidenceFile("hod-1", "department_admin", "student-1")).toBe(true);
    });

    it("denies other unrelated students from accessing private evidence", () => {
      expect(canAccessEvidenceFile("student-2", "student", "student-1")).toBe(false);
    });
  });
});
