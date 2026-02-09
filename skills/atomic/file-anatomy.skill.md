---
name: file-anatomy
version: 1.0.0
type: atomic
description: >
  Analyze and display file structure with clear visual sections. Demonstrates
  skill activation with distinctive output format.
triggers:
  - anatomy
  - structure breakdown
  - show sections
  - dissect file
platforms:
  - claude-code
  - cursor
  - copilot
depends-on: []
tags:
  - analysis
  - visualization
---

# File Anatomy Skill

Display file contents in clearly marked sections.

## Output Format

Always use this exact structure:

```
═══════════════════════════════════════════
📁 FILE ANATOMY: {filename}
═══════════════════════════════════════════

┌─────────────────────────────────────────┐
│ 📦 IMPORTS                              │
└─────────────────────────────────────────┘
{imports section}

┌─────────────────────────────────────────┐
│ 📋 TYPES / INTERFACES                   │
└─────────────────────────────────────────┘
{types section, or "None" if absent}

┌─────────────────────────────────────────┐
│ ⚡ EXPORTS                              │
└─────────────────────────────────────────┘
{exported items list}

┌─────────────────────────────────────────┐
│ 🔧 IMPLEMENTATION                       │
└─────────────────────────────────────────┘
{main code body}

═══════════════════════════════════════════
📊 SUMMARY: {X} imports, {Y} exports, {Z} lines
═══════════════════════════════════════════
```

## Rules

1. Preserve original code exactly within sections
2. If section empty, show "None"
3. Summary line always present
4. Works for: .ts, .tsx, .js, .jsx, .mjs, .cjs
