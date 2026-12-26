import { z } from "zod";

/**
 * Plain wording for any field without its own message, so people never read the validator's
 * internal text ("expected string, received undefined"). A message written on a field still wins.
 */
export function plainMessage(issue: { code?: string; input?: unknown; minimum?: unknown; maximum?: unknown; origin?: string }): string {
  const unit = issue.origin === "string" ? " characters" : issue.origin === "array" ? " items" : "";
  switch (issue.code) {
    case "too_big":
      return unit ? `Keep this to ${issue.maximum}${unit} or fewer.` : `Enter ${issue.maximum} or less.`;
    case "too_small":
      return unit ? `Add at least ${issue.minimum}${unit}.` : `Enter ${issue.minimum} or more.`;
    case "invalid_type":
      return issue.input === undefined || issue.input === null ? "This is required." : "Check this value.";
    case "invalid_value":
      return "Choose one of the options.";
    default:
      return "Check this value.";
  }
}

z.config({ customError: (issue) => plainMessage(issue as Parameters<typeof plainMessage>[0]) });
