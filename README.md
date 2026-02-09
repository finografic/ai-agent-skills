# AI Agent Skills

Portable, task-specific AI behavior controls that work across Claude Code, Cursor, and GitHub Copilot.

Skills are structured markdown files (`.skill.md`) with YAML frontmatter. They define **what** the AI does — deliberately and visibly — as opposed to instructions which shape **how** it behaves silently.

## Skills vs Instructions

| Aspect     | Skills                   | Instructions                 |
|------------|--------------------------|------------------------------|
| Purpose    | Task-specific workflows  | Global preferences           |
| Activation | Explicit (`/skill-name`) | Implicit (always on)         |
| Structure  | Defined steps + output   | Free-form guidance           |
| Visibility | User sees when it runs   | Silent                       |
| Examples   | `/demo`, `/run-tests`    | "Use TypeScript", "Be brief" |

## Repository Structure

```
.
├── skills/
│   ├── control.skill.md          # Always-active base behavior
│   ├── atomic/                   # Single-purpose skills
│   │   ├── file-anatomy.skill.md
│   │   ├── pr-diff-analysis.skill.md
│   │   ├── commit-craft.skill.md
│   │   └── run-tests.skill.md
│   ├── orchestrator/             # Composite workflows
│   │   └── demo-workflow.skill.md
│   ├── _meta/                    # Schema, template, platform docs
│   ├── _generators/              # Build + validate scripts, tests
│   ├── _output/                  # Generated platform-specific files
│   └── index.md                  # Skill registry
│
├── ai-agent-skills-loader/       # VS Code extension (Copilot delivery)
└── vitest.config.ts
```

## Skill Types

- **Control** — Always-active base layer (`control.skill.md`). Enforces concise output and PLAN → PAUSE → PROCEED flow.
- **Atomic** — Single-purpose, independently triggerable (e.g. `run-tests`, `commit-craft`).
- **Orchestrator** — Composite workflows that coordinate atomic skills (e.g. `demo-workflow`).

## Cross-Platform Support

Skills are authored once and can be compiled into platform-specific formats:

```bash
# Generate all platform outputs
npx tsx skills/_generators/build-ai-instructions.ts

# Single platform
npx tsx skills/_generators/build-ai-instructions.ts --platforms=cursor
```

| Platform       | Output                      | Format              |
|----------------|-----------------------------|----------------------|
| Claude Code    | `_output/CLAUDE.md`         | Full markdown        |
| Cursor IDE     | `_output/.cursorrules`      | Condensed + @file    |
| GitHub Copilot | `_output/copilot-instructions.md` | Bullet-optimized |

## Quick Start

**Create a new skill:**

1. Copy `skills/_meta/TEMPLATE.skill.md` to `skills/atomic/`
2. Fill in frontmatter (`name`, `description`, `triggers`)
3. Write skill content
4. Validate and build:

```bash
npx tsx skills/_generators/validate-skills.ts
npx tsx skills/_generators/build-ai-instructions.ts
```

**Use in VS Code (Copilot):**

Install the [extension](ai-agent-skills-loader/README.md), then use `Cmd+Alt+A` to load a skill into chat, or sync to Copilot for native `/slash-command` access.

## Development

```bash
npm install
npm test                    # run vitest suite
npm run test:watch          # watch mode
npm run lint                # eslint
npm run format              # dprint
```

## Skill Frontmatter Schema

```yaml
---
name: my-skill              # kebab-case identifier (required)
description: What it does.   # one-line summary (required)
version: 1.0.0              # semver
type: atomic                 # atomic | orchestrator | control
triggers:                    # discovery keywords
  - keyword
platforms:                   # target platforms (default: all)
  - claude-code
  - cursor
  - copilot
depends-on: []               # skill name references
tags:                        # categorization
  - category
---
```

Full schema: [`skills/_meta/schema.md`](skills/_meta/schema.md)
Platform details: [`skills/_meta/platform-compat.md`](skills/_meta/platform-compat.md)
