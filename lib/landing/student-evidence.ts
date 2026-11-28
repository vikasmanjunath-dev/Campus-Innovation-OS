/** Pure logic for the student demo. Shows which evidence is present and what is missing. It scores nothing. */

export type StudentInput = { title: string; problem: string; stacks: string[]; repo: string; demo: string };
export const EMPTY_INPUT: StudentInput = { title: "", problem: "", stacks: [], repo: "", demo: "" };

export const STACK_CHIPS = ["React", "Node", "Python", "Flutter", "Embedded C", "ML", "Java", "Jest", "Pytest"] as const;
export const TEST_CHIPS: readonly string[] = ["Jest", "Pytest"];

export const CHECKS = [
  { id: "repo", label: "Repo linked", missing: "Add a GitHub, GitLab or Bitbucket link." },
  { id: "problem", label: "Problem stated", missing: "Write one sentence, at least 20 characters." },
  { id: "tests", label: "Tests mentioned", missing: "Mention tests in your sentence, or pick a test tool." },
  { id: "demo", label: "Demo available", missing: "Add a link where someone can try it." },
] as const;
export type CheckId = (typeof CHECKS)[number]["id"];

const REPO_HOSTS = /^(www\.)?(github\.com|gitlab\.com|bitbucket\.org)$/i;

function parse(v: string): URL | null {
  try {
    const u = new URL(v.trim());
    return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".") ? u : null;
  } catch {
    return null;
  }
}

export function isRepoUrl(v: string): boolean {
  const u = parse(v);
  return !!u && REPO_HOSTS.test(u.hostname) && u.pathname.split("/").filter(Boolean).length >= 2;
}
export const isDemoUrl = (v: string): boolean => !!parse(v);

/** Inline error text, or null when the field is empty or valid. Empty is not an error: it is just missing. */
export function urlError(kind: "repo" | "demo", v: string): string | null {
  if (!v.trim()) return null;
  if (kind === "repo") return isRepoUrl(v) ? null : "That is not a repo link. Try https://github.com/you/project.";
  return isDemoUrl(v) ? null : "That is not a web link. Try https://your-demo.example.com.";
}

export function evidenceOf(i: StudentInput): Record<CheckId, boolean> {
  const text = `${i.title} ${i.problem}`;
  return {
    repo: isRepoUrl(i.repo),
    problem: i.problem.trim().length >= 20,
    tests: /\b(tests?|testing|unit tests?|pytest|jest|vitest|junit)\b/i.test(text) || i.stacks.some((s) => TEST_CHIPS.includes(s)),
    demo: isDemoUrl(i.demo),
  };
}

export function summary(i: StudentInput): string {
  const e = evidenceOf(i);
  const have = CHECKS.filter((c) => e[c.id]).length;
  const miss = CHECKS.filter((c) => !e[c.id]).map((c) => c.label);
  return `${have} of ${CHECKS.length} evidence items present.${miss.length ? ` Missing: ${miss.join(", ")}.` : " Nothing missing."}`;
}
