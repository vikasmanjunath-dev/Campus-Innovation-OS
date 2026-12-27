#!/usr/bin/env python3
"""docs_check.py - mechanical checks for a documentation suite. Stdlib only.
Usage: python docs_check.py [--root docs] [--leak-terms docs/LEAK_TERMS.txt]
                            [--allow-dir patent] [--map docs/DOC_MAP.yml]
Exit 1 if any ERROR is found. WARN lines are advisory."""
import argparse, fnmatch, os, re, subprocess, sys

REQ = "AUTH PROF ACH PROJ MENT DASH NOTIF ADMIN".split()
PREFIXES = "BR FR NFR BRULE EPIC US AC UC SP D OQ A R F T E CR TH CL API".split() + REQ
ID_RE = re.compile(r"\b(?:" + "|".join(PREFIXES) + r")-\d{2,3}\b")
LINK_RE = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")
FENCE_RE = re.compile(r"^```(\w*)")
VAGUE = re.compile(r"(?<![-\w])(accurate|fast|secure|robust|production[- ]ready|state[- ]of[- ]the[- ]art|"
                   r"reliable|scalable|safe|smooth)(?![-\w])", re.I)
STAMP_RE = re.compile(r"Current as of:\s*(\S+)")

def md_files(root):
    for d, _, fs in os.walk(root):
        if "archive" in d.split(os.sep):
            continue
        for f in sorted(fs):
            if f.endswith(".md"):
                yield os.path.join(d, f)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default="docs")
    ap.add_argument("--leak-terms")
    ap.add_argument("--allow-dir", action="append", default=[])
    ap.add_argument("--map")
    ap.add_argument("--tests", help="folder searched for requirement IDs")
    ap.add_argument("--strict", action="store_true", help="warnings also exit 1")
    ap.add_argument("--defs", action="append", default=[], help="extra files that define IDs")
    a = ap.parse_args()
    errors, warns = [], []
    defined, referenced = {}, {}
    leak = []
    if a.leak_terms and os.path.exists(a.leak_terms):
        leak = [re.compile(l.strip(), re.I) for l in open(a.leak_terms, encoding="utf8")
                if l.strip() and not l.startswith("#")]
    files = list(md_files(a.root)) + [f for f in a.defs if os.path.exists(f)]
    for p in files:
        text = open(p, encoding="utf8").read()
        lines = text.splitlines()
        rel = os.path.relpath(p)
        head = "\n".join(lines[:25])
        is_def = p in a.defs
        adopted = re.search(r"^Version:", head, re.M) is not None
        for field in (() if is_def or not adopted else ("Version", "Status", "Current as of", "Owner", "Classification")):
            if field not in head:
                warns.append(f"{rel}: header lacks '{field}'")
        if not is_def and adopted and "Document control" not in text and os.path.basename(p) != "README.md":
            warns.append(f"{rel}: no 'Document control' section")
        in_fence, lang = False, ""
        for n, line in enumerate(lines, 1):
            m = FENCE_RE.match(line)
            if m:
                in_fence = not in_fence
                lang = m.group(1) if in_fence else ""
                continue
            if not in_fence:
                for link in LINK_RE.findall(line):
                    if re.match(r"^(https?:|mailto:|#)", link):
                        continue
                    target = os.path.normpath(os.path.join(os.path.dirname(p), link.split("#")[0]))
                    if link.split("#")[0] and not os.path.exists(target):
                        errors.append(f"{rel}:{n}: broken link {link}")
                row = re.match(r"^\|\s*\**((?:" + "|".join(PREFIXES) + r")-\d{2,3})\**(?:\s*\||\s+\S)", line)
                head_def = re.match(r"^(?:#{1,4}|-)\s+\**((?:" + "|".join(PREFIXES) + r")-\d{2,3})\b", line)
                for mm in (row, head_def):
                    if mm:
                        i = mm.group(1)
                        if i.split("-")[0] in REQ and os.path.basename(p) != "PRD.md":
                            continue
                        if i in defined and defined[i][0] != rel:
                            errors.append(f"{rel}:{n}: ID {i} also defined in {defined[i][0]}")
                        defined.setdefault(i, (rel, n))
                for mm in ID_RE.finditer(line):
                    referenced.setdefault(mm.group(0), (rel, n))
                vm = None if (is_def or os.path.basename(p) == "NOT_MEASURED.md") else VAGUE.search(re.sub(r"`[^`]*`", "", line))
                if vm and not re.search(r"\d", re.sub(r"`[^`]*`", "", line)[vm.start():vm.end() + 40]) and len(line) > 20:
                    warns.append(f"{rel}:{n}: quality word without a number: {line.strip()[:70]}")
            if any(t in line for t in ("[UNKNOWN", "TODO", "TBD")):
                warns.append(f"{rel}:{n}: open placeholder")
            parts = rel.replace("\\", "/").split("/")
            if leak and not any(d in parts for d in a.allow_dir):
                for rx in leak:
                    if rx.search(line):
                        errors.append(f"{rel}:{n}: leak term /{rx.pattern}/")
        if in_fence:
            errors.append(f"{rel}: unclosed code fence")
        sm = STAMP_RE.search(text)
        if sm and a.map and os.path.exists(a.map):
            commit = sm.group(1).strip(",")
            try:
                changed = subprocess.run(["git", "diff", "--name-only", commit],
                                         capture_output=True, text=True, check=True).stdout.split()
                changed += subprocess.run(["git", "ls-files", "--others", "--exclude-standard"],
                                          capture_output=True, text=True, check=True).stdout.split()
            except Exception:
                changed = []
            for line in open(a.map, encoding="utf8"):
                m = re.match(r"^(\S+):\s*\[(.*)\]", line.strip())
                if not m:
                    continue
                glob, docs = m.group(1), [d.strip() for d in m.group(2).split(",")]
                if any(fnmatch.fnmatch(c, glob) for c in changed) and \
                        any(os.path.basename(rel) == os.path.basename(d) for d in docs):
                    warns.append(f"{rel}: stale, sources matching {glob} changed since {commit}")
    if a.tests:
        blob = ""
        for d, _, fs in os.walk(a.tests):
            for f in fs:
                try: blob += open(os.path.join(d, f), encoding="utf8").read()
                except Exception: pass
        miss = sorted(i for i in defined if i.split("-")[0] in REQ and i not in blob)
        if miss:
            warns.append(f"{len(miss)} of {sum(1 for i in defined if i.split('-')[0] in REQ)} requirement IDs not named in any file under {a.tests}")
    for i, (rel, n) in sorted(referenced.items()):
        if i not in defined:
            errors.append(f"{rel}:{n}: ID {i} referenced but never defined")
    for w in warns:
        print("WARN ", w)
    for e in errors:
        print("ERROR", e)
    print(f"{len(files)} files, {len(defined)} IDs defined, {len(errors)} errors, {len(warns)} warnings")
    sys.exit(1 if errors or (a.strict and warns) else 0)

if __name__ == "__main__":
    main()
