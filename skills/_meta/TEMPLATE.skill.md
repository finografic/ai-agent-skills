---
name: template
version: 1.0.0
type: atomic
description: >
  [REQUIRED] What this skill does and when it should trigger.
  Include concrete trigger words/phrases — this is the primary
  mechanism for skill selection.
triggers:
  - trigger-phrase-1
  - trigger-phrase-2
platforms:
  - claude-code
  - cursor
  - copilot
depends-on: []
tags:
  - category
---

# [Skill Name]

Type: Atomic | Orchestrator
Purpose: [One-line, outcome-focused description]

---

## When This Skill Applies

Trigger phrases:
- "[phrase 1]"
- "[phrase 2]"
- "[phrase 3]"

Context assumptions (if any):
- [e.g. code selected, PR diff available, repo root known]

---

## Output (if applicable)

Define the exact structure of the response if consistency matters.

Example output:

[Example output]

If output format is flexible, state that explicitly.

---

## Rules

Non-negotiable constraints this skill must follow.

1. [Hard requirement]
2. [Hard requirement]
3. [Hard requirement]

Avoid restating general coding conventions — include only what
this skill uniquely enforces.

---

## Flow Control (only if required)

Immediate Execution:
Use when the task is simple, safe, and low-risk.
Act immediately. Do not pause.

Controlled Execution:
Use when human confirmation is required.

PLAN
→ PAUSE (user confirmation)
→ PROCEED

Specify exactly what is presented at PAUSE and what qualifies as approval.

---

## Dependencies (orchestrator skills only)

List other skills this one explicitly coordinates.

- control (implicit, always prepended)
- run-tests
- [other-skill]

Atomic skills should omit this section.

---

TEMPLATE NOTES (delete when creating a real skill):

1. Skill Types
   - Atomic: single responsibility, reusable, independently triggerable
   - Orchestrator: composite workflow that coordinates other skills

2. Frontmatter
   - Required: name, description
   - Recommended: type, version, triggers
   - Optional: platforms, depends-on, tags

3. File Naming
   - Use kebab-case: `my-skill.skill.md`
   - Place in atomic/ or orchestrator/ based on type

4. Control Skill
   - control is always prepended implicitly
   - Do not restate its rules unless extending them

5. Authoring Principle
   - Prefer constraints over explanations
   - Prefer examples over prose
   - If a section adds no behavior, remove it
