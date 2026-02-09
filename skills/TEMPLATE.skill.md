---
name: template
description: >
  [REQUIRED] What this skill does and when it should trigger.
  Include concrete trigger words/phrases — this is the primary
  mechanism for skill selection.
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
   - Only name and description
   - Description must include trigger phrases
   - No metadata for ordering or priority

3. File Naming
   - Atomic skills may use numeric prefixes for load safety
   - Orchestrator skills should NOT use numeric prefixes
   - Name files for meaning, not order

4. Control Skill
   - control is always prepended implicitly
   - Do not restate its rules unless extending them

5. Authoring Principle
   - Prefer constraints over explanations
   - Prefer examples over prose
   - If a section adds no behavior, remove it
