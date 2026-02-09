# Cross-Platform AI Skills Implementation Guide

Let me help you build a robust, cross-platform skills system. I'll address your questions systematically and provide actionable guidance.

## 1. Universal YAML Frontmatter Specification

Based on what works across platforms:

```yaml
---
# Core fields (universally supported)
name: architecture-decisions
description: Guidelines for making architectural decisions in TypeScript monorepos
version: 1.0.0

# Discovery/trigger fields (Claude Code, Cursor)
triggers:
  - architecture
  - design decision
  - technical design
  - system design
  - ADR

# Categorization (helpful for organization)
category: architecture
tags:
  - typescript
  - monorepo
  - pnpm

# Dependencies (skill references)
related_skills:
  - coding-standards
  - testing-strategy

# Platform hints (optional)
platforms:
  claude_code: true
  cursor: true
  copilot: compatible

# Metadata
author: Justin
last_updated: 2025-02-02
---
```

**Key insights:**
- **name, description, triggers** are the critical universal fields
- **version** enables change tracking
- **related_skills** creates a skill graph without hard coupling
- Keep frontmatter minimal—platforms ignore unknown fields gracefully

## 2. Platform-Specific Discovery Mechanisms

### Claude Code CLI

- Reads `SKILL.md` files from configured directories
- Uses `triggers` for keyword matching
- Automatically includes skills in context when relevant

**Configuration:**

```bash
# Claude Code looks for skills in:
# 1. ~/.config/claude/skills/ (global)
# 2. ./.claude/skills/ (project-local)
# 3. Custom paths via config
```

### Cursor IDE

- Uses `.cursorrules` as primary entry point
- Can reference external files
- No native "skills" concept yet, but can simulate via rules

**`.cursorrules` approach:**

```markdown
# Project Skills Reference

When working on this codebase, consult these skill documents:

## Architecture Decisions
Read: .github/skills/architecture/SKILL.md
Triggers: architecture, design decision, ADR

## Coding Standards
Read: .github/skills/coding-standards/SKILL.md
Triggers: code style, linting, formatting

## Testing Strategy
Read: .github/skills/testing/SKILL.md
Triggers: test, coverage, vitest, playwright

---

[Your existing .cursorrules content...]
```

### GitHub Copilot

- **Currently limited**: No native skills discovery
- **Workaround**: Place skills as comments in key files
- **Future**: GitHub is exploring "Copilot Instructions" (similar concept)

**Hybrid approach for Copilot:**

```typescript
// .github/copilot-instructions.ts
/**
 * AI CODING GUIDELINES
 *
 * For detailed guidelines, see:
 * - Architecture: .github/skills/architecture/SKILL.md
 * - Standards: .github/skills/coding-standards/SKILL.md
 * - Testing: .github/skills/testing/SKILL.md
 *
 * Quick reference:
 * - Use pnpm workspaces
 * - TypeScript strict mode
 * - Conventional commits
 * - 80%+ test coverage
 */
```

## 3. Starter Skill Templates

### Template 1: Architecture Decisions

```markdown
---
name: architecture-decisions
description: Framework for making and documenting architectural decisions in TypeScript monorepos
version: 1.0.0
triggers:
  - architecture
  - design decision
  - technical design
  - ADR
  - architectural decision record
category: architecture
tags: [typescript, monorepo, pnpm, design]
related_skills: [coding-standards, testing-strategy]
---

# Architecture Decision Framework

## Context
This skill guides architectural decision-making for TypeScript monorepos managed with pnpm workspaces.

## When to Use
- Choosing between architectural patterns
- Evaluating technology/library choices
- Designing system boundaries
- Creating new packages/workspaces

## Decision Criteria

### 1. Monorepo Structure
- **Package boundaries**: Organize by domain/feature, not layer
- **Shared code**: Create `@company/shared-*` packages for truly shared utilities
- **Dependencies**: Use workspace protocol (`workspace:*`) for internal deps

### 2. TypeScript Configuration
- **Strict mode**: Always enabled (`strict: true`)
- **Path mapping**: Use for clean imports, document in root tsconfig
- **Build output**: Separate `dist/` per package

### 3. Technology Choices
Evaluate against:
- [ ] TypeScript support (native or @types quality)
- [ ] Bundle size impact
- [ ] Maintenance status (active updates)
- [ ] pnpm compatibility
- [ ] Test coverage tooling support

### 4. Documentation
Use ADR (Architecture Decision Records) format:

```markdown
# ADR-001: [Decision Title]

## Status
[Proposed | Accepted | Deprecated | Superseded]

## Context
What is the issue we're trying to solve?

## Decision
What is the change we're proposing?

## Consequences
What becomes easier or harder as a result?
```

Store in: `.github/adr/ADR-XXX-title.md`

## Examples

### ✅ Good: Domain-based packages

```
packages/
├── user-management/
├── billing/
└── analytics/
```

### ❌ Avoid: Layer-based packages

```
packages/
├── controllers/
├── services/
└── models/
```

## Related Skills

- `coding-standards`: For implementation details
- `testing-strategy`: For testing architectural boundaries

```

### Template 2: Coding Standards

```markdown
---
name: coding-standards
description: TypeScript coding standards for monorepo projects with strict mode
version: 1.0.0
triggers:
  - code style
  - coding standards
  - linting
  - formatting
  - eslint
  - prettier
category: standards
tags: [typescript, eslint, prettier, code-quality]
related_skills: [testing-strategy]
---

# TypeScript Coding Standards

## Core Principles
1. **Type safety first**: Leverage TypeScript's type system fully
2. **Explicit over implicit**: Prefer clarity over brevity
3. **Fail fast**: Validate at boundaries
4. **DRY within reason**: Don't over-abstract

## TypeScript Guidelines

### Type Definitions
```typescript
// ✅ Explicit return types for public APIs
export function processUser(id: string): Promise<User> {
  // ...
}

// ✅ Discriminated unions for variants
type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E };

// ❌ Avoid 'any'
function badExample(data: any) { } // Use 'unknown' instead
```

### Error Handling

```typescript
// ✅ Typed errors
class ValidationError extends Error {
  constructor(public field: string, message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// ✅ Result types for expected failures
function parseConfig(raw: unknown): Result<Config> {
  try {
    // Parse and validate
    return { success: true, data: config };
  } catch (error) {
    return { success: false, error };
  }
}
```

### Async Patterns

```typescript
// ✅ Async/await with proper error handling
async function fetchUser(id: string): Promise<User> {
  try {
    const response = await api.get(`/users/${id}`);
    return response.data;
  } catch (error) {
    throw new FetchError(`Failed to fetch user ${id}`, { cause: error });
  }
}

// ❌ Avoid unhandled promise rejections
api.get('/users').then(/* ... */); // Missing .catch()
```

## Tooling Configuration

### ESLint (`eslint.config.js`)

```javascript
import tseslint from '@typescript-eslint/eslint-plugin';

export default [
  {
    files: ['**/*.ts', '**/*.tsx'],
    plugins: { '@typescript-eslint': tseslint },
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'warn',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', {
        argsIgnorePattern: '^_'
      }],
    },
  },
];
```

### Prettier (`.prettierrc`)

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "es5",
  "printWidth": 100,
  "tabWidth": 2
}
```

## Commit Standards

### Conventional Commits

```bash
# Format: <type>(<scope>): <subject>

feat(user-mgmt): add password reset flow
fix(billing): correct tax calculation for EU
docs(readme): update installation steps
chore(deps): bump typescript to 5.3.3
test(auth): add integration tests for OAuth
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation only
- **style**: Formatting (no code change)
- **refactor**: Code restructuring
- **test**: Adding tests
- **chore**: Maintenance tasks

## File Organization

```
src/
├── index.ts              # Public API exports
├── types.ts              # Shared type definitions
├── errors.ts             # Custom error classes
├── utils/                # Pure utility functions
├── services/             # Business logic
└── __tests__/            # Co-located tests
```

## Related Skills

- `testing-strategy`: For test organization
- `architecture-decisions`: For structural patterns

```

### Template 3: Testing Strategy

```markdown
---
name: testing-strategy
description: Comprehensive testing approach for TypeScript monorepos with Vitest and Playwright
version: 1.0.0
triggers:
  - testing
  - test coverage
  - vitest
  - playwright
  - unit test
  - integration test
category: testing
tags: [testing, vitest, playwright, coverage]
related_skills: [coding-standards]
---

# Testing Strategy

## Coverage Goals
- **Target**: 80%+ overall coverage
- **Unit tests**: 90%+ for business logic
- **Integration tests**: Critical user flows
- **E2E tests**: Happy paths + error scenarios

## Testing Pyramid

```

        E2E (Playwright)
       /                \
      /  Integration      \
     /                      \
    /________________________\
           Unit (Vitest)

```

## Unit Testing with Vitest

### Configuration (`vitest.config.ts`)
```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
    },
  },
});
```

### Test Structure

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('UserService', () => {
  let service: UserService;
  let mockDb: MockDatabase;

  beforeEach(() => {
    mockDb = createMockDatabase();
    service = new UserService(mockDb);
  });

  describe('createUser', () => {
    it('should create user with valid data', async () => {
      const userData = { email: 'test@example.com', name: 'Test User' };

      const result = await service.createUser(userData);

      expect(result.success).toBe(true);
      expect(mockDb.insert).toHaveBeenCalledWith('users', userData);
    });

    it('should reject invalid email', async () => {
      const result = await service.createUser({
        email: 'invalid',
        name: 'Test'
      });

      expect(result.success).toBe(false);
      expect(result.error).toBeInstanceOf(ValidationError);
    });
  });
});
```

## Integration Testing

### API Testing

```typescript
import { describe, it, expect } from 'vitest';
import { createTestApp } from './test-utils';

describe('User API', () => {
  const app = createTestApp();

  it('should handle user registration flow', async () => {
    // Create user
    const createRes = await app.request('/api/users', {
      method: 'POST',
      body: JSON.stringify({ email: 'new@example.com' }),
    });
    expect(createRes.status).toBe(201);

    // Verify user exists
    const getRes = await app.request(`/api/users/${createRes.id}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.email).toBe('new@example.com');
  });
});
```

## E2E Testing with Playwright

### Configuration (`playwright.config.ts`)

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  ],
});
```

### E2E Test Example

```typescript
import { test, expect } from '@playwright/test';

test.describe('User Authentication', () => {
  test('should complete login flow', async ({ page }) => {
    await page.goto('/login');

    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'securepass123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('h1')).toContainText('Welcome');
  });
});
```

## Test Organization

```
src/
├── services/
│   ├── user-service.ts
│   └── __tests__/
│       ├── user-service.unit.test.ts
│       └── user-service.integration.test.ts
e2e/
├── auth.spec.ts
└── user-flows.spec.ts
```

## CI/CD Integration

### GitHub Actions

```yaml
name: Test
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: 'pnpm'

      - run: pnpm install --frozen-lockfile
      - run: pnpm test:unit --coverage
      - run: pnpm test:e2e

      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

## Mocking Guidelines

### What to Mock

- ✅ External APIs
- ✅ Databases
- ✅ File system operations
- ✅ Time-dependent logic

### What NOT to Mock

- ❌ Business logic
- ❌ Internal utilities
- ❌ Type definitions

## Related Skills

- `coding-standards`: For test code quality
- `architecture-decisions`: For testability patterns

```

## 4. Implementation Guide per Platform

### Claude Code CLI Setup

```bash
# 1. Create global skills directory
mkdir -p ~/.config/claude/skills

# 2. Create project-local skills (preferred for team sharing)
mkdir -p .claude/skills

# 3. Symlink shared skills to project
cd your-project
ln -s $(pwd)/.github/skills .claude/skills

# 4. Verify Claude Code recognizes skills
claude-code --list-skills
```

**Usage:**

```bash
# Skills are automatically included when triggers match
claude-code "How should I structure a new package?"
# → Will include architecture-decisions skill

# Explicit skill reference
claude-code --skill architecture "Design user management system"
```

### Cursor IDE Setup

**Method 1: Via .cursorrules (Recommended)**

Create `.cursorrules`:

```markdown
# AI Development Assistant Configuration

## Project Context
TypeScript monorepo using pnpm workspaces, Node.js 24.x, strict mode enabled.

## Skill System
This project uses a structured skills system for consistent AI assistance.

**When I ask about:**
- Architecture/design decisions → Read `.github/skills/architecture/SKILL.md`
- Code standards/style → Read `.github/skills/coding-standards/SKILL.md`
- Testing approaches → Read `.github/skills/testing/SKILL.md`
- Deployment/CI → Read `.github/skills/deployment/SKILL.md`

## Quick Reference
- Package manager: `pnpm`
- Node version: `nvm use` (configured in `.nvmrc`)
- Test runner: `vitest` (unit), `playwright` (E2E)
- Commit format: Conventional Commits
- Coverage target: 80%+

## Instructions
1. Always check relevant skills before suggesting approaches
2. Follow established patterns from skills
3. Update skills if you discover better practices
4. Maintain TypeScript strict mode compliance

---

[Rest of your existing .cursorrules...]
```

**Method 2: Cursor Settings (User-level)**

In Cursor settings (JSON):

```json
{
  "cursor.general.customRules": [
    {
      "name": "Project Skills",
      "path": "${workspaceFolder}/.github/skills",
      "enabled": true
    }
  ]
}
```

### GitHub Copilot Integration

Since Copilot doesn't have native skills support yet:

**Workaround 1: Root comment file**

```typescript
// copilot-context.ts (place in project root)
/**
 * ===========================================
 * AI ASSISTANT CONTEXT & CODING GUIDELINES
 * ===========================================
 *
 * This file provides context for GitHub Copilot and other AI tools.
 * For detailed skills, see .github/skills/
 *
 * ARCHITECTURE
 * - Monorepo structure: Domain-based packages
 * - Tech stack: TypeScript + pnpm + Node 24
 * - See: .github/skills/architecture/SKILL.md
 *
 * CODING STANDARDS
 * - TypeScript strict mode (always enabled)
 * - Explicit return types for public APIs
 * - Conventional Commits (feat/fix/docs/etc)
 * - See: .github/skills/coding-standards/SKILL.md
 *
 * TESTING
 * - Unit tests: Vitest (90% coverage for business logic)
 * - E2E tests: Playwright (critical flows)
 * - See: .github/skills/testing/SKILL.md
 *
 * COMMON PATTERNS
 *
 * Error handling:
 *   type Result<T, E = Error> =
 *     | { success: true; data: T }
 *     | { success: false; error: E };
 *
 * Async operations:
 *   async function fetch(): Promise<User> {
 *     try {
 *       // operation
 *     } catch (error) {
 *       throw new AppError('Context', { cause: error });
 *     }
 *   }
 */

// This file intentionally has no runtime code
export {};
```

**Workaround 2: Package.json scripts comments**

```json
{
  "scripts": {
    "_skills": "echo 'AI Guidelines: see .github/skills/' && echo 'Architecture: .github/skills/architecture/SKILL.md' && echo 'Standards: .github/skills/coding-standards/SKILL.md' && echo 'Testing: .github/skills/testing/SKILL.md'",
    "dev": "pnpm -r dev",
    "test": "vitest"
  }
}
```

## 5. Cross-Referencing Skills

**In SKILL.md:**

```markdown
## Related Skills
- `coding-standards`: For implementation patterns
- `testing-strategy`: For test structure

## Skill References
When implementing decisions from this skill, ensure compliance with:

<<READ: coding-standards>>
- Follow TypeScript strict mode guidelines
- Use explicit return types

<<READ: testing-strategy>>
- Maintain 80%+ coverage
- Use Vitest for unit tests
```

**Implementation note:** Skills should reference, not embed. This keeps files focused and maintainable.

## 6. Testing Your Skills System

### Test Checklist

```bash
# 1. Claude Code recognition
claude-code --list-skills
# Expected: Shows all SKILL.md files with triggers

# 2. Trigger testing
claude-code "I need to make an architecture decision"
# Expected: Includes architecture-decisions skill in context

# 3. Cursor rule validation
# In Cursor, open any file and ask: "What are our coding standards?"
# Expected: Response references .github/skills/coding-standards/SKILL.md

# 4. Cross-reference check
# Ask about architecture in one tool, then ask about implementation
# Expected: Consistent guidance across both queries

# 5. Update propagation
# Modify a SKILL.md, then test in both Claude Code and Cursor
# Expected: Both platforms reflect the change
```

### Validation Script

Create `.github/scripts/validate-skills.js`:

```javascript
#!/usr/bin/env node
import fs from 'fs/promises';
import path from 'path';
import yaml from 'yaml';

const SKILLS_DIR = '.github/skills';

async function validateSkills() {
  const skills = await fs.readdir(SKILLS_DIR, { recursive: true });
  const errors = [];

  for (const file of skills.filter(f => f.endsWith('SKILL.md'))) {
    const content = await fs.readFile(path.join(SKILLS_DIR, file), 'utf-8');

    // Extract frontmatter
    const match = content.match(/^---\n([\s\S]*?)\n---/);
    if (!match) {
      errors.push(`${file}: Missing YAML frontmatter`);
      continue;
    }

    try {
      const frontmatter = yaml.parse(match[1]);

      // Validate required fields
      if (!frontmatter.name) errors.push(`${file}: Missing 'name'`);
      if (!frontmatter.description) errors.push(`${file}: Missing 'description'`);
      if (!frontmatter.triggers || !frontmatter.triggers.length) {
        errors.push(`${file}: Missing 'triggers'`);
      }
    } catch (err) {
      errors.push(`${file}: Invalid YAML - ${err.message}`);
    }
  }

  if (errors.length > 0) {
    console.error('❌ Skill validation failed:\n');
    errors.forEach(err => console.error(`  - ${err}`));
    process.exit(1);
  }

  console.log('✅ All skills valid!');
}

validateSkills();
```

Add to `package.json`:

```json
{
  "scripts": {
    "validate:skills": "node .github/scripts/validate-skills.js"
  }
}
```

## 7. Maintenance Workflow

### Versioning Strategy

```markdown
# In SKILL.md frontmatter
version: 1.2.0  # Major.Minor.Patch

# Major: Breaking changes (structural rewrites)
# Minor: New sections, significant additions
# Patch: Clarifications, typo fixes
```

### Update Process

```bash
# 1. Make changes to skill
vim .github/skills/architecture/SKILL.md

# 2. Update version number in frontmatter
# 3. Document change
echo "## v1.1.0 - 2025-02-02\n- Added ADR template" >> .github/skills/CHANGELOG.md

# 4. Validate
pnpm validate:skills

# 5. Commit
git add .github/skills/
git commit -m "docs(skills): update architecture skill to v1.1.0"

# 6. Test in both platforms
claude-code "Show me the ADR template"  # Test in CLI
# Test in Cursor IDE with same query
```

### Skill Review Schedule

Create `.github/SKILLS-REVIEW.md`:

```markdown
# Skills Maintenance Schedule

## Monthly Review (1st of month)
- [ ] Check for outdated dependencies in examples
- [ ] Verify all tool versions match project
- [ ] Update any deprecated patterns

## Quarterly Review (Start of quarter)
- [ ] Solicit team feedback on skill effectiveness
- [ ] Identify gaps in coverage
- [ ] Consider new skills needed

## Annual Review (January)
- [ ] Major version bump if needed
- [ ] Archive obsolete skills
- [ ] Restructure if skill count > 20
```

## 8. Production-Ready Structure

Here's your final directory structure:

```
project-root/
├── .github/
│   ├── skills/
│   │   ├── README.md                    # Overview + usage guide
│   │   ├── CHANGELOG.md                 # Version history
│   │   ├── architecture/
│   │   │   └── SKILL.md                 # v1.0.0
│   │   ├── coding-standards/
│   │   │   └── SKILL.md                 # v1.0.0
│   │   ├── testing/
│   │   │   └── SKILL.md                 # v1.0.0
│   │   ├── deployment/
│   │   │   └── SKILL.md                 # v1.0.0 (create later)
│   │   └── _templates/
│   │       └── SKILL-template.md        # For new skills
│   ├── scripts/
│   │   └── validate-skills.js
│   └── workflows/
│       └── validate-skills.yml          # CI validation
├── .claude/
│   └── skills/                          # Symlink to .github/skills
├── .cursorrules                         # References skills
├── copilot-context.ts                   # Copilot workaround
├── .nvmrc                               # Node version
└── package.json
```

### README.md for skills directory

```markdown
# AI Skills System

This directory contains structured guidelines for AI-assisted development across:
- Claude Code CLI
- Cursor IDE
- GitHub Copilot (limited support)

## Usage

### Claude Code
Skills are automatically loaded. Trigger by using keywords in your prompts:
\`\`\`bash
claude-code "How should I structure this new feature?"
# → Loads architecture-decisions skill
\`\`\`

### Cursor IDE
Skills are referenced via `.cursorrules`. Ask naturally:
> "What are our testing standards?"
> → Cursor will consult testing/SKILL.md

### GitHub Copilot
Limited support. Copilot reads `copilot-context.ts` for high-level guidance.

## Available Skills

| Skill | Triggers | Version |
|-------|----------|---------|
| architecture-decisions | architecture, design decision, ADR | 1.0.0 |
| coding-standards | code style, linting, formatting | 1.0.0 |
| testing-strategy | testing, vitest, playwright | 1.0.0 |

## Creating New Skills

1. Copy `_templates/SKILL-template.md`
2. Fill in frontmatter (name, description, triggers)
3. Write skill content
4. Run `pnpm validate:skills`
5. Commit with `docs(skills): add <name> skill v1.0.0`

## Maintenance

- **Monthly**: Review for outdated examples
- **Quarterly**: Solicit team feedback
- **Per-commit**: Run validation in CI

See `SKILLS-REVIEW.md` for full schedule.
```

## Next Steps for Justin

1. **Create the directory structure** (5 min)

   ```bash
   mkdir -p .github/skills/{architecture,coding-standards,testing,_templates}
   mkdir -p .github/scripts
   ```

2. **Add the three starter skills** (30 min)
   - Copy templates above into respective SKILL.md files
   - Customize with your specific project details

3. **Set up validation** (10 min)
   - Add `validate-skills.js` script
   - Add npm script to package.json

4. **Configure platforms** (15 min)
   - Create `.cursorrules` with skill references
   - Symlink `.claude/skills` to `.github/skills`
   - Add `copilot-context.ts`

5. **Test end-to-end** (20 min)
   - Run validation script
   - Test in Claude Code with different triggers
   - Test in Cursor with sample questions
   - Verify consistency

Would you like me to generate any specific skill content tailored to your exact project setup, or help with any particular step?
