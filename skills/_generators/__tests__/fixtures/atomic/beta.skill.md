---
name: beta
version: 2.0.0
type: atomic
description: Second skill that depends on alpha.
triggers:
  - beta
  - second
platforms:
  - claude-code
  - cursor
  - copilot
depends-on:
  - alpha
tags:
  - test
---

# Beta Skill

This depends on alpha.

## Examples

```typescript
const x = 1;
const y = 2;
```
