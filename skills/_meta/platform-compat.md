# Platform Compatibility Guide

> How skills are discovered and consumed across different AI platforms.

## Platform Overview

| Platform     | Discovery Method              | Skill Format     | Native Slash Cmds |
|--------------|-------------------------------|------------------|-------------------|
| Claude Code  | `CLAUDE.md` or direct file    | Full markdown    | No (uses triggers)|
| Cursor IDE   | `.cursorrules` + `@file` refs | Condensed md     | No (uses rules)   |
| GitHub Copilot | `.github/copilot-instructions.md` / `.prompt.md` | Bullet-point md | Yes (`.prompt.md`) |
| VS Code Extension | Recursive `*.skill.md` scan | Full markdown  | Yes (via loader)  |

## Claude Code CLI

**How skills are delivered:**
- Generated into `CLAUDE.md` at project root
- Full content embedded, ordered by dependencies
- Supports all markdown features including Mermaid

**Setup:**
```bash
# Generate CLAUDE.md from skills
npx tsx skills/_generators/build-ai-instructions.ts --platforms=claude-code
```

## Cursor IDE

**How skills are delivered:**
- Generated into `.cursorrules` at project root
- Content condensed (long code blocks truncated)
- `@file` references point to full skill source files

**Setup:**
```bash
# Generate .cursorrules from skills
npx tsx skills/_generators/build-ai-instructions.ts --platforms=cursor
```

**Limitations:**
- No dynamic trigger matching
- Size limits on `.cursorrules` content
- No native skill concept (simulated via rules)

## GitHub Copilot

**How skills are delivered:**
- Generated into `.github/copilot-instructions.md`
- Content optimized for bullet-point style
- Future: `.github/prompts/*.prompt.md` for native slash commands

**Setup:**
```bash
# Generate copilot-instructions.md from skills
npx tsx skills/_generators/build-ai-instructions.ts --platforms=copilot
```

**Limitations:**
- No `@file` references
- No trigger-based discovery
- Instructions are global (not per-skill activation)

## VS Code Extension (ai-agent-skills-loader)

**How skills are delivered:**
- Extension recursively scans `skills/` for `*.skill.md` files
- Skips `_meta/`, `_generators/`, `_output/` directories
- Two modes: Compose (clipboard) and Native (syncs to Copilot prompts dir)

**Skill discovery path:**
```
skills/
├── control.skill.md          → Always prepended
├── atomic/*.skill.md         → Available as slash commands
└── orchestrator/*.skill.md   → Available as slash commands
```

## Content Adaptation by Platform

| Content Type     | Claude Code    | Cursor          | Copilot         |
|------------------|----------------|-----------------|-----------------|
| Full prose       | ✅ Keep as-is  | ⚠️ Condense     | ⚠️ Convert to bullets |
| Code blocks      | ✅ Keep as-is  | ⚠️ Truncate >15 lines | ✅ Keep as-is |
| Tables           | ✅ Keep as-is  | ✅ Keep as-is   | ✅ Keep as-is   |
| Mermaid          | ✅ Keep as-is  | ❌ Remove        | ❌ Remove        |
| Skill references | ✅ Inline      | ✅ @file ref     | ❌ Inline summary |

## Future APIs to Watch

| Feature              | Status    | Impact                                    |
|----------------------|-----------|-------------------------------------------|
| `chatPromptFiles`    | Proposed  | Native `.prompt.md` registration          |
| `chatAgents`         | Proposed  | `@skill` participants in Copilot Chat     |
| `tools` in frontmatter | Proposed | Skills declare which Copilot tools needed |
| `handoffs`           | Proposed  | Skill chaining between agents             |

Monitor: [VSCode API Proposals](https://github.com/microsoft/vscode/tree/main/src/vscode-dts)
