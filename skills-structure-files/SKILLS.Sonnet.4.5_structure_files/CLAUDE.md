# Project Intelligence

> Auto-generated from .github/skills/ - DO NOT EDIT DIRECTLY
> Generated: 2026-02-03T18:45:09.117Z
> Source: .github/skills

This file captures project-specific patterns, conventions, and intelligence that help Claude Code understand and work effectively with this codebase.

## Architecture

Monorepo architecture patterns and package organization guidelines. Use when creating new packages, understanding project structure, or making architectural decisions.

# Architecture Guidelines

## Monorepo Structure

```
project-root/
├── apps/                    # Deployable applications
│   ├── web/                 # Next.js/React frontend
│   ├── api/                 # Backend services
│   └── cli/                 # Command-line tools
├── packages/                # Shared libraries
│   ├── core/                # Business logic, no framework deps
│   ├── ui/                  # React components
│   ├── utils/               # Pure utility functions
│   └── config/              # Shared configurations
├── tools/                   # Build tooling & scripts
└── docs/                    # Documentation
```

## Package Creation Rules

1. **Single responsibility**: Each package serves one clear purpose
2. **No circular dependencies**: Use `core` as the foundation layer
3. **Explicit exports**: Use `exports` field in package.json
4. **Internal packages**: Prefix with `@internal/` for non-publishable

## Dependency Direction

```
apps → packages → core
         ↓
       utils (no deps on other packages)
```

## New Package Checklist

- [ ] Package name follows convention: `@scope/package-name`
- [ ] Has `tsconfig.json` extending root config
- [ ] Has explicit `exports` in package.json
- [ ] Added to workspace root `pnpm-workspace.yaml`
- [ ] README.md with purpose and usage
- [ ] `src/index.ts` as main entry point

## Anti-Patterns

- ❌ Importing from `../../../packages/x` (use workspace protocol)
- ❌ Putting app-specific code in shared packages
- ❌ Deep nesting (max 3 levels in packages/)
- ❌ Mixing Node.js and browser code without clear separation

## Coding Standards

TypeScript coding conventions, naming patterns, and style guidelines. Reference for all code formatting and structural decisions.

# Coding Standards

## TypeScript Configuration

All packages use strict TypeScript:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true
  }
}
```

## Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Files | kebab-case | `user-service.ts` |
| Classes | PascalCase | `UserService` |
| Functions | camelCase | `getUserById` |
| Constants | SCREAMING_SNAKE | `MAX_RETRY_COUNT` |
| Types/Interfaces | PascalCase | `UserProfile` |
| Enums | PascalCase + PascalCase values | `Status.Active` |

## Function Patterns

Prefer explicit return types:

```typescript
// ✅ Good
function calculateTotal(items: Item[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// ❌ Avoid - implicit return type
function calculateTotal(items: Item[]) {
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

## Error Handling

Use typed errors:

```typescript
// Define domain errors
class ValidationError extends Error {
  constructor(
    message: string,
    public readonly field: string
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Use Result type for expected failures
type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E };
```

## Import Organization

Order imports:
1. Node.js built-ins (`node:fs`, `node:path`)
2. External packages (`react`, `zod`)
3. Internal packages (`@scope/core`)
4. Relative imports (`./utils`)

```typescript
import { readFileSync } from 'node:fs';

import { z } from 'zod';
import React from 'react';

import { validateUser } from '@scope/core';

import { formatDate } from './utils';
```

## Comments & Documentation

- Use JSDoc for public APIs
- Avoid obvious comments
- Document "why", not "what"

```typescript
/**
 * Calculates compound interest with monthly compounding.
 * @param principal - Initial investment amount
 * @param rate - Annual interest rate (decimal, e.g., 0.05 for 5%)
 * @param years - Investment duration in years
 */
function calculateCompoundInterest(
  principal: number,
  rate: number,
  years: number
): number {
  // Monthly compounding formula: P(1 + r/12)^(12t)
  return principal * Math.pow(1 + rate / 12, 12 * years);
}
```

## Testing

Testing patterns, conventions, and coverage requirements. Use when writing tests, setting up test infrastructure, or reviewing test quality.

# Testing Guidelines

## Framework Stack

- **Unit/Integration**: Vitest
- **E2E (web)**: Playwright
- **E2E (API)**: Vitest + supertest

## File Naming

```
src/
├── user-service.ts
├── user-service.test.ts      # Unit tests (co-located)
└── __tests__/
    └── user-service.integration.test.ts  # Integration tests
```

## Test Structure (AAA Pattern)

```typescript
describe('UserService', () => {
  describe('createUser', () => {
    it('should create user with valid data', async () => {
      // Arrange
      const userData = { email: 'test@example.com', name: 'Test' };
      const mockRepo = { save: vi.fn().mockResolvedValue({ id: '1', ...userData }) };
      const service = new UserService(mockRepo);

      // Act
      const result = await service.createUser(userData);

      // Assert
      expect(result.id).toBe('1');
      expect(mockRepo.save).toHaveBeenCalledWith(userData);
    });

    it('should throw ValidationError for invalid email', async () => {
      // Arrange
      const userData = { email: 'invalid', name: 'Test' };
      const service = new UserService(mockRepo);

      // Act & Assert
      await expect(service.createUser(userData))
        .rejects.toThrow(ValidationError);
    });
  });
});
```

## Coverage Requirements

| Metric | Minimum | Target |
|--------|---------|--------|
| Statements | 80% | 90% |
| Branches | 75% | 85% |
| Functions | 80% | 90% |
| Lines | 80% | 90% |

Configure in `vitest.config.ts`:

```typescript
export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      thresholds: {
        statements: 80,
        branches: 75,
        functions: 80,
        lines: 80,
      },
    },
  },
});
```

## Mocking Guidelines

1. **Prefer dependency injection** over module mocking
2. **Mock at boundaries**: APIs, databases, file system
3. **Don't mock what you don't own** without an adapter layer

```typescript
// ✅ Good - inject dependency
class UserService {
  constructor(private readonly repo: UserRepository) {}
}

// Test
const mockRepo = { findById: vi.fn() };
const service = new UserService(mockRepo);

// ❌ Avoid - global module mock
vi.mock('../repository', () => ({
  userRepository: { findById: vi.fn() }
}));
```

## Test Data Factories

Use factories for consistent test data:

```typescript
// test/factories/user.factory.ts
import { faker } from '@faker-js/faker';

export function createTestUser(overrides?: Partial<User>): User {
  return {
    id: faker.string.uuid(),
    email: faker.internet.email(),
    name: faker.person.fullName(),
    createdAt: new Date(),
    ...overrides,
  };
}
```

## Anti-Patterns

- ❌ Testing implementation details (private methods)
- ❌ Snapshot tests for logic (only for UI components)
- ❌ Tests that depend on execution order
- ❌ Ignoring flaky tests instead of fixing them
- ❌ Mocking everything (test behavior, not implementation)

---

## Skills Index

| Skill | Description | Triggers |
|-------|-------------|----------|
| architecture | Monorepo architecture patterns and package organiz... | new package, create workspace, project structure, monorepo |
| coding-standards | TypeScript coding conventions, naming patterns, an... | naming convention, code style, formatting, typescript |
| testing | Testing patterns, conventions, and coverage requir... | test, spec, vitest, coverage, mock |
