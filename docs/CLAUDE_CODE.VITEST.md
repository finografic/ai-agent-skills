# Vitest (Claude Code Generation)

## 👨🏻‍💻 Q

```
excellent!  Do you think that vitest could be used to test these somehow ??  I believe some sort of Helper would may be needed to simulate how Claude Code, Cursor, Copilot may interpret the MD and
references, so not sure how accurate tests could be... Or is the validator / testing the validator enough ??

Also would tests for the extension make sense ?
```

## 🤖 A

**⏺** Good question. Here's my honest take on each layer:

### Skills themselves — not worth testing with vitest

You're right to be skeptical. You'd be testing your model of how platforms interpret markdown, not actual platform behavior. That's a test that gives false confidence. The validator already covers the structural contract (valid frontmatter, deps exist, file placement). That's the right tool for that job.

### Generators & validator — yes, very testable

This is where vitest makes real sense. The code is pure functions with clear inputs/outputs:

- **YAML parser** — custom, already had a bug (`[]` handling). Deserves tests.
- **Dependency sorting** — circular detection, ordering correctness
- **Content condensers** — `condenseForCursor()` truncation logic, `condenseForCopilot()` bullet conversion
- **Skill discovery** — does it skip `_meta/`, `_generators/`? Does it recurse correctly?
- **Full build pipeline** — give it a fixture skills dir, assert the 3 outputs contain expected content

### Extension — the core logic, yes

The VS Code API parts (commands, clipboard, quickpick) are awkward to test without `@vscode/test-electron` which is heavy. But the extracted logic — `discoverSkillFiles()`, `parseSkillFile()`, `buildSkillPayload()` — are pure functions that could be tested directly if pulled into a shared module.

### Practical recommendation

Test the generators/validator (high value, easy). Skip skill interpretation tests (low value, misleading). Extract extension logic for unit tests only if the extension grows.

Want me to set up vitest with tests for the generators?

**❯** `/stats`  
  ⎿  Stats dialog dismissed

**❯** `yes, please set up vitest and generators as you see best!`

**⏺** Entered plan mode  
  Claude is now exploring and designing an implementation approach.

**⏺ Explore** (Explore project test setup)  
  ⎿  Done (29 tool uses · 38.8k tokens · 48s)

**⏺ Updated plan**  
  ⎿  `/plan` to preview

---

## Ready to code?

Here is Claude's plan:

## Plan: Add Vitest Testing for Skills Generators

### Context

The `skills/_generators/` scripts (build + validate) contain custom logic — a hand-rolled YAML parser, dependency sorter, content condensers, and skill discovery — but have zero tests. We already hit a bug in the YAML parser (`[]` handling). These are pure functions that are highly testable, but currently inlined with no exports and duplicated across files.

### Approach

#### 1. Extract shared logic into a testable library module

Create `skills/_generators/lib.ts` with exported functions:
- `parseFrontmatter()` (deduplicated from both scripts)
- `discoverSkills()`
- `sortSkillsByDependency()`
- `formatTitle()`
- `condenseForCursor()`
- `condenseForCopilot()`
- `validateSkill()`
- Types (`SkillFrontmatter`, `ParsedSkill`, etc.)

Update `build-ai-instructions.ts` and `validate-skills.ts` to import from `./lib.ts` instead of inlining.

#### 2. Install vitest + configure

- Add `vitest` and `tsx` as root devDependencies
- Create `vitest.config.ts` at project root
- Add `"test"` script to root `package.json`

#### 3. Create test fixtures

Create `skills/_generators/__tests__/fixtures/` with minimal `.skill.md` files for testing — no need to test against the real skills directory.

#### 4. Write tests in `skills/_generators/__tests__/lib.test.ts`

Test groups:
- `parseFrontmatter()`: required fields, multiline `>`, inline `[]`, `-` item arrays, missing frontmatter, edge cases
- `discoverSkills()`: recursive discovery, skips `_meta/`/`_generators/`/`_output/`, handles missing dir
- `sortSkillsByDependency()`: dependency ordering, circular detection, control-first
- `formatTitle()`: kebab-case → Title Case
- `condenseForCursor()`: truncates long code blocks, keeps headers/lists
- `condenseForCopilot()`: keeps structure, filters long prose
- `validateSkill()`: required fields, kebab-case, type/placement mismatch, unknown deps, line count warning

#### 5. Test the full build pipeline (integration)

One integration test that runs the build against fixture skills and asserts the 3 output files contain expected sections.

### Files to create/modify

```
┌──────────────────────────────────────────────────┬───────────────────────────────────────┐
│                       File                       │                Action                 │
├──────────────────────────────────────────────────┼───────────────────────────────────────┤
│ package.json                                     │ Add vitest, tsx devDeps + test script │
├──────────────────────────────────────────────────┼───────────────────────────────────────┤
│ vitest.config.ts                                 │ New — minimal config                  │
├──────────────────────────────────────────────────┼───────────────────────────────────────┤
│ skills/_generators/lib.ts                        │ New — extracted shared functions      │
├──────────────────────────────────────────────────┼───────────────────────────────────────┤
│ skills/_generators/build-ai-instructions.ts      │ Refactor to import from lib           │
├──────────────────────────────────────────────────┼───────────────────────────────────────┤
│ skills/_generators/validate-skills.ts            │ Refactor to import from lib           │
├──────────────────────────────────────────────────┼───────────────────────────────────────┤
│ skills/_generators/__tests__/lib.test.ts         │ New — unit tests                      │
├──────────────────────────────────────────────────┼───────────────────────────────────────┤
│ skills/_generators/__tests__/fixtures/*.skill.md │ New — test fixture skills             │
└──────────────────────────────────────────────────┴───────────────────────────────────────┘
```

### Verification

**Run tests:**

```bash
pnpm test
```

**Ensure generators still work after refactor:**

```bash
npx tsx skills/_generators/validate-skills.ts --verbose
npx tsx skills/_generators/build-ai-instructions.ts --dry-run
```
