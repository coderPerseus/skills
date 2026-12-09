#!/usr/bin/env python3
"""Check every skills/*/SKILL.md against the Agent Skills spec and this repo's conventions.

Usage: python3 scripts/validate.py [skill-name ...]
Exits 1 if any error is found; warnings do not fail.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILLS = ROOT / "skills"

# Spec fields (agentskills.io). This repo keeps to name + description so one
# source works in Claude Code and Codex; other spec fields only warn.
SPEC_KEYS = {"name", "description", "license", "compatibility", "metadata", "allowed-tools"}
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
MAX_NAME = 64
MAX_DESCRIPTION = 1024
MAX_BODY_LINES = 500  # spec: keep SKILL.md under 500 lines, move detail to references/
LINK_RE = re.compile(r"\]\(([^)\s]+)\)")


def parse(path):
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        return None, text
    end = text.find("\n---\n", 4)
    if end < 0:
        return None, text
    fields = {}
    for line in text[4:end].splitlines():
        if not line.strip() or line.startswith((" ", "\t")):
            continue  # nested values (metadata:) are not inspected
        key, _, value = line.partition(":")
        fields[key.strip()] = value.strip()
    return fields, text[end + 5:]


def check(skill_dir):
    errors, warnings = [], []
    skill_md = skill_dir / "SKILL.md"
    if not skill_md.is_file():
        return [f"missing SKILL.md"], warnings
    fields, body = parse(skill_md)
    if fields is None:
        return ["no YAML frontmatter delimited by --- lines"], warnings

    for key in fields:
        if key not in SPEC_KEYS:
            errors.append(f"unknown frontmatter field '{key}'")
        elif key not in ("name", "description"):
            warnings.append(f"field '{key}' is outside the cross-tool subset (name, description)")

    name = fields.get("name", "")
    if name[:1] in "\"'":
        warnings.append("name is quoted; write it bare")
        name = name.strip("\"'")
    if not name:
        errors.append("name is missing")
    else:
        if len(name) > MAX_NAME:
            errors.append(f"name is {len(name)} chars (max {MAX_NAME})")
        if not NAME_RE.match(name):
            errors.append(f"name '{name}' must be lowercase letters, digits and single hyphens")
        if name != skill_dir.name:
            errors.append(f"name '{name}' does not match directory '{skill_dir.name}'")
        if "anthropic" in name or "claude" in name:
            errors.append("name must not contain the reserved words 'anthropic' or 'claude'")

    desc = fields.get("description", "").strip()
    if desc[:1] in "\"'" and desc[-1:] == desc[:1]:
        desc = desc[1:-1]
    if not desc:
        errors.append("description is missing")
    else:
        if len(desc) > MAX_DESCRIPTION:
            errors.append(f"description is {len(desc)} chars (max {MAX_DESCRIPTION})")
        if re.search(r"<[A-Za-z/][^>]*>", desc):
            errors.append("description contains an XML/HTML tag")
        if "**" in desc:
            warnings.append("description contains Markdown emphasis; it is shown as plain text")
        if not re.search(r"Use when|时使用|使用时机|when the user", desc):
            warnings.append("description does not say when to use the skill ('Use when …' / '…时使用')")

    lines = body.count("\n") + 1
    if lines > MAX_BODY_LINES:
        errors.append(f"SKILL.md body is {lines} lines (max {MAX_BODY_LINES}); move detail to references/")
    if re.search(r"^##+\s*(When to use|何时使用|什么时候用)\s*$", body, re.M):
        warnings.append("'When to use' belongs in the description, which is what triggers the skill")

    for target in LINK_RE.findall(body):
        if re.match(r"^[a-z]+:", target) or target.startswith("#"):
            continue
        if not (skill_dir / target.split("#")[0]).exists():
            errors.append(f"broken relative link: {target}")
    return errors, warnings


def main():
    wanted = set(sys.argv[1:])
    dirs = sorted(d for d in SKILLS.iterdir() if d.is_dir() and (not wanted or d.name in wanted))
    if not dirs:
        sys.exit(f"no skills found under {SKILLS}")
    failed = 0
    for d in dirs:
        errors, warnings = check(d)
        status = "FAIL" if errors else "ok"
        print(f"{status:4}  {d.name}")
        for e in errors:
            print(f"      error: {e}")
        for w in warnings:
            print(f"      warn:  {w}")
        failed += bool(errors)
    print(f"\n{len(dirs) - failed}/{len(dirs)} skills pass")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
