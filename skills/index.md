# Skills Index

Quick reference for available Agent Skills.

This repository distinguishes between **atomic skills** (single-purpose, reusable) and **orchestrator skills** (composite workflows that coordinate other skills).

---

## Atomic Skills

Atomic skills are independently triggerable and reusable.
Some participate in implicit load ordering for correct behavior.

| File                           | Name             | Triggers                                    | Purpose                                           |
| ------------------------------ | ---------------- | ------------------------------------------- | ------------------------------------------------- |
| `control.skill.md`          | control          | _(always active)_                           | Enforces concise output and PLAN → PAUSE → PROCEED flow control |
| `file-anatomy.skill.md`     | file-anatomy     | "anatomy", "structure breakdown", "dissect" | Visual file / module structure breakdown          |
| `pr-diff-analysis.skill.md` | pr-diff-analysis | "analyze PR", "review diff", "PR review"    | Risk-aware PR analysis with PAUSE for large diffs |
| `commit-craft.skill.md`     | commit-craft     | "commit message", "craft commit"            | Conventional commit messages, copy-ready          |
| `run-tests.skill.md`           | run-tests        | "run tests", "fix tests", "test iteration"  | Safe, scoped test execution with iteration control |

---

## Orchestrator Skills

Orchestrator skills **do not participate in implicit load order**.
They are invoked explicitly and coordinate multiple atomic skills.

| File                     | Name            | Purpose |
|--------------------------|-----------------|---------|
| `demo-workflow.skill.md` | demo-workflow  | Composite development workflow that orchestrates planning, implementation, testing, and documentation with explicit PAUSE checkpoints |

---

## Load & Precedence Rules

- **`control` is always prepended first**, regardless of invocation.
- Atomic skills *may* rely on implicit ordering for safety and consistency.
- Orchestrator skills:
  - are never implicitly prepended
  - explicitly reference atomic skills they depend on
  - define their own control flow

> Key idea: **not all skills are equal** — some are atomic, others orchestrate.

---

## Adding New Skills

- Atomic skills: see `TEMPLATE.skill.md`
- Orchestrator skills:
  - use a descriptive filename (no numeric prefix)
  - explicitly reference dependencies
  - document control flow clearly
