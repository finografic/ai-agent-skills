# Skills Schema v1.0

> This document defines the YAML frontmatter schema and content structure for skills.

## Frontmatter Fields

### Required Fields

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Kebab-case identifier (e.g., `coding-standards`) |
| `description` | string | One-line summary used for discovery and listings |

### Optional Fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `triggers` | string[] | `[]` | Keywords that suggest this skill applies |
| `platforms` | string[] | all | Platforms to include: `claude-code`, `cursor`, `copilot` |
| `depends-on` | string[] | `[]` | Other skill names this skill references |

## Content Structure

The markdown body should follow this structure:

```markdown
# Skill Title

Brief introduction (1-2 sentences max).

## Section 1: Rules/Guidelines

Clear, actionable rules.

## Section 2: Examples

Always include at least one example.

## Section 3: Anti-Patterns (optional)

What to avoid.
```

## Validation Rules

1. `name` must be kebab-case
2. `description` must be under 200 characters
3. `triggers` should be lowercase keywords
4. `depends-on` must reference existing skill names
5. Content should not exceed 500 lines (use references/ for more)

## Platform Compatibility

| Feature | Claude Code | Cursor | Copilot |
|---------|-------------|--------|---------|
| Full markdown | ✅ | ✅ | ✅ |
| Code blocks | ✅ | ✅ | ✅ |
| Tables | ✅ | ✅ | ✅ |
| Mermaid diagrams | ✅ | ❌ | ❌ |
| File references | ✅ | ✅ (@file) | ❌ |
| Dynamic triggers | ✅ | ❌ | ❌ |

## Example Skill

```yaml
---
name: api-design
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
---

# API Design Guidelines

Content here...
```
