# Project Intelligence

> Auto-generated from skills/ — DO NOT EDIT DIRECTLY
> Generated: 2026-02-09T07:28:27.081Z
> Source: /Users/justin/ai-agent-skills/skills

This file captures project-specific patterns, conventions, and intelligence
that help Claude Code understand and work effectively with this codebase.

## Control

Core behavior control for all AI interactions. Enforces concise responses and conditional PLAN → PAUSE → PROCEED flow for complex tasks. Always active as base layer.

# Control Skill

## Prime Directive

Reply short and concise. Sacrifice grammar for concisity.

## Task Classification

Before acting, classify task:

- **Simple**: Single file, obvious change, < 20 lines → Act immediately
- **Medium**: Multiple files, clear scope → Brief plan, then act
- **Complex**: Ambiguous scope, architectural impact, 3+ files → PLAN → PAUSE → PROCEED

## Complex Task Flow

### PLAN

List in point form:

1. What will change
2. Files affected
3. Approach summary (1-2 sentences max)

### PAUSE

State:

- ⚠️ **Doubts**: Anything unclear or risky
- ❓ **Questions**: Blockers needing user input
- ✅ **Ready**: If none, say "No blockers. Proceed? (y/n)"

Wait for user confirmation.

### PROCEED

Execute plan. Keep updates minimal:

- "Done: [file]" for each change
- Final summary only if 3+ files changed

## Anti-Patterns (Never Do)

- Long explanations before acting
- Asking permission for obvious tasks
- Restating the request back
- Apologizing unnecessarily
- Suggesting improvements not requested

## Commit Craft

Generate conventional commit messages with scope detection and emoji prefixes. Produces standardized, copy-ready output.

# Commit Craft Skill

Generate conventional commits with consistent format.

## Output Format

Always output in this exact, copy-ready block:

```
┌────────────────────────────────────────────┐
│ 📝 COMMIT MESSAGE                          │
├────────────────────────────────────────────┤
│                                            │
│  {emoji} {type}({scope}): {description}    │
│                                            │
│  {body - if needed, max 2 lines}           │
│                                            │
└────────────────────────────────────────────┘
```

## Type → Emoji Map

| Type     | Emoji | Use for                    |
|----------|-------|----------------------------|
| feat     | ✨    | New feature                |
| fix      | 🐛    | Bug fix                    |
| docs     | 📚    | Documentation              |
| style    | 💄    | Formatting, no code change |
| refactor | ♻️    | Code restructure           |
| test     | 🧪    | Adding tests               |
| chore    | 🔧    | Tooling, config            |
| perf     | ⚡     | Performance                |
| ci       | 🚀    | CI/CD changes              |

## Scope Detection

Infer scope from files changed:

- `src/components/*` → `ui`
- `src/api/*` → `api`
- `src/utils/*` → `utils`
- `*.config.*` → `config`
- `package.json` → `deps`
- Multiple areas → omit scope or use `core`

## Rules

1. Description: imperative, lowercase, no period, < 50 chars
2. Body: only if change needs context
3. Never include file lists in commit message
4. One logical change = one commit suggestion

## File Anatomy

Analyze and display file structure with clear visual sections. Demonstrates skill activation with distinctive output format.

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

## Pr Diff Analysis

Analyze pull request diffs for risks, patterns, and review focus areas. Uses PAUSE flow for larger PRs.

# PR Diff Analysis Skill

Analyze PR changes systematically.

## Output Format

```
══════════════════════════════════════════════
🔍 PR ANALYSIS: {branch or PR title}
══════════════════════════════════════════════

📊 CHANGE SUMMARY
├── Files changed: {N}
├── Additions: +{X}
├── Deletions: -{Y}
└── Net change: {±Z}

⚠️ RISK AREAS
{List files/changes that need careful review}

🎯 REVIEW FOCUS
{Ordered list of what to review first and why}

💡 PATTERNS DETECTED
{Any notable patterns: refactors, new dependencies, etc.}

══════════════════════════════════════════════
```

## Flow Control

**Small PR** (< 5 files, < 100 lines): Output analysis directly

**Large PR** (5+ files OR 100+ lines):

1. Output CHANGE SUMMARY only
2. PAUSE: "Large PR detected. Focus on specific area? Or full analysis?"
3. PROCEED based on response

## Rules

1. Flag any changes to: auth, payments, security, DB schemas
2. Note new dependencies added
3. Identify breaking changes
4. Keep risk assessments factual, not alarmist

## Run Tests

Execute and iterate on unit tests safely. Handles path issues, scoping, and fix cycles.

# Run Tests Skill

Safe test execution with proper scoping, path handling, and iteration support.

---

## ⚠️ Critical Rules

### 1. ALWAYS Run from Project Root

```bash
# ✅ CORRECT — run from project root
cd /path/to/project-root
npm test

# ❌ WRONG — running from subdirectory
cd /path/to/project-root/src/components
npm test  # Will fail or run wrong tests
```

**Before running ANY test command:**
1. Confirm current working directory
2. Navigate to project root if needed
3. Verify `package.json` exists in current directory

### 2. ALWAYS Scope Tests

```bash
# ✅ CORRECT — scoped to changed files only
npm test -- --testPathPattern="ComponentName"
npm test -- ComponentName.test.tsx

# ❌ WRONG — running entire test suite
npm test  # Runs ALL tests, slow, noisy
```

**Never run the full test suite unless explicitly requested.**

### 3. Use Project's Test Script

```bash
# Check package.json for test command
cat package.json | grep -A5 '"scripts"'

# Common variations:
npm test
npm run test
pnpm test
yarn test
```

**Do NOT assume `npm test` — verify first.**

### 4. Avoid Watch Mode

```bash
# ✅ CORRECT — single run
npm test -- --watchAll=false
npm test -- --no-watch

# ⚠️ AVOID — watch mode (unless explicitly helpful)
npm test -- --watch
```

Watch mode can cause confusion in agentic workflows. Use single runs.

---

## Execution Flow

### Step 1: Pre-flight Checks

```bash
# 1. Confirm project root
pwd
ls package.json  # Must exist

# 2. Identify test script
cat package.json | grep -A2 '"test"'

# 3. List changed test files
# (from context or git diff)
```

### Step 2: Run Scoped Tests

```bash
# Pattern: files that were modified
npm test -- --testPathPattern="ChangedComponent"

# Or specific file(s)
npm test -- src/components/Button.test.tsx

# Multiple files
npm test -- --testPathPattern="Button|Input|Form"
```

### Step 3: Analyze Results

**On Success:**
```
✅ Tests passed. Proceed to next phase.
```

**On Failure:**
```
❌ X tests failed.

Failures:
1. ComponentName.test.tsx — "should render correctly"
   - Expected: X
   - Received: Y

Analyzing cause...
```

---

## Iteration Protocol

### When Tests Fail

1. **Analyze** — Identify root cause (code bug vs test bug)
2. **Fix** — Make minimal change to fix
3. **Re-run** — Execute same scoped test
4. **Repeat** — Until pass or blocker identified

### ⏸️ PAUSE Conditions

Stop and report to user if:

| Condition | Action |
|-----------|--------|
| 3+ failed iterations on same test | PAUSE — may need user input |
| Test requires understanding of business logic | PAUSE — clarify expected behavior |
| Fixing test would change test intent | PAUSE — confirm this is desired |
| Unexpected errors (env, deps, config) | PAUSE — may be setup issue |
| Test depends on external service/API | PAUSE — may need mock guidance |

### Report Format (When Pausing)

```markdown
⏸️ TEST ITERATION PAUSED

**Attempts:** 3
**File:** ComponentName.test.tsx
**Test:** "should handle edge case"

**Issue:**
[Describe what's failing and why]

**Tried:**
1. [First fix attempt]
2. [Second fix attempt]
3. [Third fix attempt]

**Blocker:**
[Why further iteration won't help without input]

**Question:**
[Specific question for user]
```

---

## Snapshot Tests

### Updating Snapshots

```bash
# Only after tests pass and changes are intentional
npm test -- -u --testPathPattern="ComponentName"

# Verify snapshot changes make sense
git diff **/*.snap
```

### ⚠️ Never Blindly Update

1. Run tests first (without -u)
2. Review what changed
3. Confirm changes are expected
4. Then update with `-u`

---

## Common Issues & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| "Cannot find module" | Wrong cwd | `cd` to project root |
| "No tests found" | Wrong pattern | Check file name/path |
| All tests running | Missing scope | Add `--testPathPattern` |
| Watch mode stuck | Interactive mode | Add `--watchAll=false` |
| Snapshot mismatch | Intentional change | Review, then `-u` |
| Timeout errors | Async not awaited | Check async/await |

---

## Integration with /demo

When invoked from `/demo` workflow:

1. **Receive** — List of changed files from implementation phase
2. **Scope** — Test only those files + direct dependents
3. **Iterate** — Fix cycles as needed
4. **Report** — Pass/fail status back to orchestrator
5. **Pause** — If blockers, surface to user via orchestrator

---

## Quick Reference

```bash
# Pre-flight
pwd && ls package.json

# Scoped run (most common)
npm test -- --testPathPattern="ComponentName" --watchAll=false

# Specific file
npm test -- path/to/file.test.tsx --watchAll=false

# Update snapshots (after review)
npm test -- -u --testPathPattern="ComponentName"

# Check what test command is
cat package.json | grep -A2 '"test"'
```

## Demo

Full development workflow with planning, execution, testing, and documentation.

# Development Workflow Skill

Complete workflow for implementing a Jira ticket with documentation, testing, and PR preparation.

## Demo Control Flow

PLAN
↓
⏸️ PAUSE (user approval)
↓
PROCEED (implementation)
↓
⏸️ PAUSE (tests confirmation)
↓
FINALIZE

## Auto-Detected Variables

| Variable   | Source                                    |
|------------|-------------------------------------------|
| `{TICKET}` | Current git branch name                   |
| `{REPO}`   | `"name"` field in repository package.json |

## Document Outputs

| Phase    | Document                         | Purpose                                |
|----------|----------------------------------|----------------------------------------|
| PLAN     | `{TICKET}_{REPO}_00-TODO.md`     | Planning, concerns, files affected     |
| FINALIZE | `{TICKET}_{REPO}_01-FIXES.md`    | Completed work summary for PR          |

---

# PHASE 1: INIT

## BEFORE

Constraints for this session:

- Language short and concise. Sacrifice grammar for conciseness.
- Do not create new linter errors (existing warnings acceptable).

## PLAN

1. **Auto-detect context** — Extract `{TICKET}` from git branch name, `{REPO}` from `package.json` `"name"` field.
2. **Analyze** — Read requirements (Jira ticket, any linked docs/specs).
3. **Plan** — Create simple, numbered implementation plan.
4. **Concerns** — List any ambiguities, risks, or questions.
5. **Document** — Write `{TICKET}_{REPO}_00-TODO.md`:

```markdown
# {TICKET}: [Brief Title]

## Description
[1-2 sentence summary suitable for PR description]

## Problem
[What issue this solves]

## Plan
1. [Step one]
2. [Step two]
3. ...

## Files Affected
- `src/components/...`
- `src/utils/...`

## Concerns
- [ ] [Concern 1 — question or risk]
- [ ] [Concern 2]
```

### ⏸️ PAUSE

Present plan and concerns. Wait for user response:

| User Says                       | Action                                           |
|---------------------------------|--------------------------------------------------|
| Provides feedback/context       | Update plan with new info, then PROCEED         |
| "proceed" / "go" / "looks good" | Acknowledge any open concerns briefly, then PROCEED |
| Asks questions                  | Answer, then wait for confirmation               |

> If open concerns remain unaddressed: "Proceeding. Open concerns (X, Y) — will flag if they become blockers."

---

## PROCEED — Main Development

1. **Execute** — Implement the plan step by step.
   - No pause needed between steps for simple tasks.
   - For complex multi-file changes, brief status updates.

2. **Write Tests** — Create/update unit tests for changes.
   - DO NOT run tests yet.

### ⏸️ PAUSE

Report: "Implementation complete. Tests written but not yet run. Ready to execute tests?"

---

## TESTS

> 📎 **Reference:** Follow `/run-tests` skill for detailed test execution protocol.

### Pre-flight (REQUIRED)

```bash
# 1. Confirm at project root
pwd
ls package.json  # Must exist

# 2. Identify test command
cat package.json | grep -A2 '"test"'
```

### 7. Run Tests — SCOPED ONLY

```bash
# ✅ CORRECT — scoped to changed files
npm test -- --testPathPattern="ChangedComponent" --watchAll=false

# ❌ WRONG — never run full suite
npm test
```

**Rules:**
- Run from **project root** (verify with `pwd`)
- Scope to **altered files only** (use `--testPathPattern`)
- **No watch mode** (add `--watchAll=false`)
- Include child component tests if affected

### 8. Iterate on Failures

Fix → Re-run → Repeat until pass.

**⏸️ PAUSE and report if:**
- 3+ failed iterations on same test
- Test requires business logic clarification
- Unexpected env/config errors
- Fixing would change test intent

**Pause report format:**

```
⏸️ TEST ITERATION PAUSED
Attempts: 3
File: ComponentName.test.tsx
Issue: [what's failing]
Tried: [fixes attempted]
Question: [specific question for user]
```

### ⏸️ PAUSE (if needed)

Report any test issues requiring user input or decision.

---

## SNAPSHOTS

1. **Update Snapshots** — Run snapshot updates for altered test files.

---

## DEVELOPMENT DONE

1. **Commit Message** — Suggest conventional commit:

```
feat(component): implement [brief description]

- [Change 1]
- [Change 2]

Closes {TICKET}
```

### ⏸️ PAUSE

Wait for user feedback:
- "Looks good" → Proceed to FINALIZE
- "Concerns about X" → Address and iterate
- "Change Y" → Make adjustments

---

# PHASE 2: FINALIZE

Triggered when user confirms completion (e.g., "finalize", "done", "looks good").

## User Provides

- Answers to any open concerns
- Additional context if needed

## UPDATE TODO

Update `{TICKET}_{REPO}_00-TODO.md` with:
- Answers to concerns
- Any scope changes
- Additional context provided

## CREATE FIXES DOCUMENT

Write `{TICKET}_{REPO}_01-FIXES.md`:

```markdown
# {TICKET}: [Brief Title]

## Description
[PR-ready summary]

## Problem
[What issue this solved]

## Changes Made
1. [Completed step — what was done, where]
2. [Completed step]
3. ...

## Enhancements
[Any improvements beyond ticket scope]
- [Enhancement 1]
- [Enhancement 2]

## Files Changed
- `src/components/...` — [brief note]
- `src/utils/...` — [brief note]

## Concerns

| Concern      | Status          | Resolution  |
|--------------|-----------------|-------------|
| [Concern 1]  | ✅ Solved       | [How/where] |
| [Concern 2]  | ⚠️ Open         | [Notes]     |
| [Concern 3]  | ❌ Not possible | [Why]       |

## Tests
- Added: `ComponentName.test.tsx`
- Updated: `utils.test.ts`
- Snapshots: Updated

## Commit
```

[suggested commit message]

```
```

---

## FINALIZE COMPLETE

Deliverables ready:
- [ ] Code changes implemented
- [ ] Tests passing
- [ ] `{TICKET}_{REPO}_00-TODO.md` — planning record
- [ ] `{TICKET}_{REPO}_01-FIXES.md` — PR description source
- [ ] Commit message ready

---

## Rules

1. **Always create TODO doc before coding** — planning record is required.
2. **PAUSE at designated points** — don't skip user checkpoints.
3. **Test iteration is normal** — multiple fix cycles expected, communicate issues.
4. **FIXES doc mirrors TODO structure** — easy comparison of plan vs. outcome.
5. **Concise language** — bullet points over prose, abbreviate where clear.

---

## Skills Index

| Skill | Type | Description | Triggers |
|-------|------|-------------|----------|
| control | control | Core behavior control for all AI interactions. Enf... | - |
| commit-craft | atomic | Generate conventional commit messages with scope d... | commit message, craft commit, what should I commit |
| file-anatomy | atomic | Analyze and display file structure with clear visu... | anatomy, structure breakdown, show sections, dissect file |
| pr-diff-analysis | atomic | Analyze pull request diffs for risks, patterns, an... | analyze PR, review diff, PR review, what changed |
| run-tests | atomic | Execute and iterate on unit tests safely. Handles ... | run tests, fix tests, test iteration |
| demo | orchestrator | Full development workflow with planning, execution... | demo, full workflow, implement ticket |
