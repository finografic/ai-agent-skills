# Skills Index

Quick reference for available Agent Skills.

This repository distinguishes between **control**, **atomic**, and **orchestrator** skills.

---

## Control Skills

Always-active base behavior layer. Prepended to every interaction.

| File                   | Name    | Purpose                                                       |
|------------------------|---------|---------------------------------------------------------------|
| `control.skill.md`    | control | Enforces concise output and PLAN → PAUSE → PROCEED flow control |

---

## Atomic Skills

Single-purpose, reusable, independently triggerable.

| File                                   | Name             | Triggers                                    | Purpose                                           |
|----------------------------------------|------------------|---------------------------------------------|-------------------------------------------------|
| `atomic/file-anatomy.skill.md`        | file-anatomy     | anatomy, structure breakdown, dissect        | Visual file / module structure breakdown          |
| `atomic/pr-diff-analysis.skill.md`    | pr-diff-analysis | analyze PR, review diff, PR review           | Risk-aware PR analysis with PAUSE for large diffs |
| `atomic/commit-craft.skill.md`        | commit-craft     | commit message, craft commit                 | Conventional commit messages, copy-ready          |
| `atomic/run-tests.skill.md`           | run-tests        | run tests, fix tests, test iteration         | Safe, scoped test execution with iteration control |

---

## Orchestrator Skills

Composite workflows that coordinate multiple atomic skills.
Invoked explicitly, never implicitly prepended.

| File                                       | Name   | Depends On | Purpose                                        |
|--------------------------------------------|--------|------------|-------------------------------------------------|
| `orchestrator/demo-workflow.skill.md`      | demo   | run-tests  | Full dev workflow: plan, implement, test, docs  |

---

## Load & Precedence Rules

- **`control` is always prepended first**, regardless of invocation.
- Atomic skills are independently triggerable via keywords.
- Orchestrator skills:
  - are never implicitly prepended
  - explicitly reference atomic skills they depend on
  - define their own control flow

---

## Directory Structure

```
skills/
├── _meta/                    # Schema, templates, platform docs
├── _generators/              # Build & validation scripts
├── _output/                  # Generated platform-specific files
├── control.skill.md          # Always-active base layer
├── atomic/                   # Single-purpose skills
├── orchestrator/             # Composite workflow skills
└── index.md                  # This file
```

---

## Adding New Skills

1. Copy `_meta/TEMPLATE.skill.md` to the appropriate directory
2. Fill in frontmatter (`name`, `description`, `type`, `triggers`)
3. Write skill content following the schema (`_meta/schema.md`)
4. Validate: `npx tsx skills/_generators/validate-skills.ts`
5. Build outputs: `npx tsx skills/_generators/build-ai-instructions.ts`

---

## Cross-Platform Generation

Generate platform-specific instruction files from skills:

```bash
# All platforms
npx tsx skills/_generators/build-ai-instructions.ts

# Single platform
npx tsx skills/_generators/build-ai-instructions.ts --platforms=cursor

# Preview without writing
npx tsx skills/_generators/build-ai-instructions.ts --dry-run --verbose
```

Outputs land in `skills/_output/`:
- `CLAUDE.md` — Claude Code CLI
- `.cursorrules` — Cursor IDE
- `copilot-instructions.md` — GitHub Copilot
