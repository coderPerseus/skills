---
name: bug-hunt
description: Evidence-driven root-cause debugging for frontend, backend and mobile bugs, in five phases from reproduction to a surgical fix and a bug report in docs/. Use when the user reports a symptom to investigate — an error, crash, stuck loading, wrong data or odd behavior ("debug this", "why is X broken", "find the root cause", "排查一下", "帮我查一下为什么 X 不工作", "X 一直 loading"). Not for feature design, refactors without a failing scenario, performance tuning or code review.
---

# bug-hunt

Walk every bug through the phases below in order. If later evidence contradicts an earlier conclusion, go back to that phase. The detailed method is in [references/methodology.md](references/methodology.md); this file is the contract.

## Phases

| Phase | Goal | Done when you have | Reference |
|---|---|---|---|
| 0 — Reproduce & frame | Deterministic repro, measurable success criterion | One-line repro + success criterion | [methodology §0](references/methodology.md) |
| 1 — Top-down localization | Walk from symptom toward the source | Layer table (file:line per row) + named hypotheses | [methodology §1](references/methodology.md) |
| 2 — Full-chain instrumentation | Structured logs with one unique prefix at every layer | Diff adding logs + an explicit ask for the user to paste the output | [methodology §2](references/methodology.md), [templates/log-snippets.md](templates/log-snippets.md) |
| 3 — Layered root cause | Cause chain, multi-level when it applies | The cause chain in text | [methodology §3](references/methodology.md) |
| 4 — Surgical fix & verify | Smallest diff, verified with the Phase 2 logs still in place | Code diff + log entries showing the sentinel flip | [methodology §4](references/methodology.md) |
| 5 — Report & cleanup | Write the report, remove every debug log | `docs/bugfix-<slug>.md` + zero grep hits for the prefix | [methodology §5](references/methodology.md), [templates/bug-report.md](templates/bug-report.md) |

A phase that ends without its artifact was skipped.

Stack playbooks — pick by where the symptom surfaces (UI → frontend, 5xx → backend, crash report → app):

- [references/frontend-playbook.md](references/frontend-playbook.md): browser, React/Vue/Svelte, web extensions, third-party SDKs
- [references/backend-playbook.md](references/backend-playbook.md): HTTP servers, databases, queues
- [references/app-playbook.md](references/app-playbook.md): iOS, Android, Electron

Worked example of all phases: [references/case-studies/youtube-estimated-quote.md](references/case-studies/youtube-estimated-quote.md).

## Hard rules

1. **No fix without evidence.** Every code change traces to a log or output proving the bug is at that location.
2. **One unique log prefix per investigation.** Use it everywhere; remove all of it at the end.
3. **Never bypass.** A `try/catch` that swallows the error, a `||` fallback that masks `undefined`, a leftover `// FIXME` — none of these is a fix. When tempted, return to Phase 1.
4. **Always write the bug report.** The investigation is not done until the report is in `docs/`.
5. **Cleanup is a phase.** Debug logs that ship are bugs.
6. **External evidence comes from first-party sources.** Official docs, source code, changelogs and specs first; then issues and discussions on the maintainer's own repo; vendor blogs or maintainer-backed Stack Overflow answers only when both are silent. Never cite CSDN, 百度知道/百度经验, 360doc, content farms, auto-translated mirrors or AI-generated SEO articles. List every URL you relied on in the bug report. Details: [methodology §3.4](references/methodology.md).
