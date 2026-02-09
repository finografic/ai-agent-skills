---
name: architecture
description: Monorepo architecture patterns and package organization guidelines. Use when creating new packages, understanding project structure, or making architectural decisions.
triggers:
  - new package
  - create workspace
  - project structure
  - monorepo
depends-on: []
---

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
