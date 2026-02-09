# Skills Schema v1.0

> Defines the YAML frontmatter schema and content structure for `.skill.md` files.

## Frontmatter Fields

### Required

| Field         | Type   | Description                                            |
|---------------|--------|--------------------------------------------------------|
| `name`        | string | Kebab-case identifier (e.g., `commit-craft`)           |
| `description` | string | One-line summary used for discovery and listings       |

### Recommended

| Field      | Type   | Default  | Description                                        |
|------------|--------|----------|----------------------------------------------------|
| `type`     | string | `atomic` | Skill type: `atomic`, `orchestrator`, or `control` |
| `version`  | string | `1.0.0`  | Semver for change tracking                         |
| `triggers` | string[] | `[]`   | Keywords that suggest this skill applies           |

### Optional

| Field        | Type     | Default | Description                                          |
|--------------|----------|---------|------------------------------------------------------|
| `platforms`  | string[] | all     | Target platforms: `claude-code`, `cursor`, `copilot`  |
| `depends-on` | string[] | `[]`   | Other skill names this skill references              |
| `tags`       | string[] | `[]`   | Categorization tags for search/filtering             |

## Skill Types

| Type           | Description                                      | Location          |
|----------------|--------------------------------------------------|-------------------|
| `control`      | Always-active base behavior layer                | `skills/` root    |
| `atomic`       | Single-purpose, reusable, independently triggered | `skills/atomic/`  |
| `orchestrator` | Composite workflow coordinating other skills      | `skills/orchestrator/` |

## Content Structure

The markdown body should follow this structure:

```markdown
# Skill Title

Brief introduction (1-2 sentences max).

## Rules / Guidelines

Clear, actionable rules.

## Output Format (if applicable)

Exact output structure for consistency.

## Examples

Always include at least one example.

## Anti-Patterns (optional)

What to avoid.
```

## Validation Rules

1. `name` must be kebab-case
2. `description` must be under 200 characters
3. `triggers` should be lowercase keywords
4. `depends-on` must reference existing skill names
5. `type` must be one of: `control`, `atomic`, `orchestrator`
6. Content should not exceed 500 lines (use references for more)
7. File extension must be `.skill.md`

## Platform Compatibility

| Feature            | Claude Code | Cursor | Copilot |
|--------------------|-------------|--------|---------|
| Full markdown      | ✅          | ✅     | ✅      |
| Code blocks        | ✅          | ✅     | ✅      |
| Tables             | ✅          | ✅     | ✅      |
| Mermaid diagrams   | ✅          | ❌     | ❌      |
| @file references   | ✅          | ✅     | ❌      |
| Dynamic triggers   | ✅          | ❌     | ❌      |
| Native slash cmds  | ❌          | ❌     | ✅ (.prompt.md) |

## Example Frontmatter

```yaml
---
name: api-design
version: 1.0.0
type: atomic
description: REST API design patterns and conventions for consistent endpoint design.
triggers:
  - endpoint
  - REST
  - API route
platforms:
  - claude-code
  - cursor
depends-on:
  - coding-standards
tags:
  - api
  - backend
---
```
