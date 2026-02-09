# 🤖 AI Agent Skills

> A structured **AI Skills system** for Copilot-style agents — with a VS Code extension that delivers developer-authored skills into Copilot Chat via **slash commands**.

This repo demonstrates how **skills** differ from traditional Copilot **instructions**, and how they can be invoked, composed, and paused explicitly during development workflows.

------

## Use Agent Skills in VS Code

**VSCode Official docs:** [https://code.visualstudio.com/docs/copilot/customization/agent-skills](https://code.visualstudio.com/docs/copilot/customization/agent-skills)

------

## Skills vs Copilot Instructions (Quick Summary)

| Aspect     | **Skills**               | **Instructions**                           |
| ---------- | ------------------------ | ------------------------------------------ |
| Purpose    | Task-specific workflows  | Global preferences                         |
| Activation | Explicit (`/skill-name`) | Implicit (always on)                       |
| Scope      | Single task / phase      | Entire project                             |
| Structure  | Defined steps + output   | Free-form guidance                         |
| Visibility | User sees when it runs   | Silent                                     |
| Examples   | `/demo`, `/run-tests`    | “Use TypeScript”, “Prefer concise answers” |

**Key idea:**

> Instructions shape *how* the AI behaves.
> Skills define *what* the AI does — deliberately and visibly.

------

## Why Skills Exist

Use **skills** when:

- A task has **repeatable structure**
- You want **consistent outputs** (plans, reports, PR text)
- The workflow has **checkpoints or pauses**
- You want the developer to **explicitly opt in**

Use **instructions** when:

- A preference applies everywhere
- No structure or phases are needed
- You don’t want user interaction

------

## The VS Code Extension (Delivery Mechanism)

This repo includes a **local-only VS Code extension** that acts as the bridge between:

- Your **developer-authored skills** (`*.skill.md`)
- **Copilot Chat** (or equivalent chat surfaces)

The extension:

- Syncs skills into Copilot’s prompt system
- Allows skills to be invoked via **slash commands**
- Inserts skill content directly into the chat input
- Enforces session state (e.g. PAUSE before PROCEED)

> The extension does **not** publish to the Marketplace and does **not** call any models directly.

------

## Skill Types

- **Atomic skills**
   Small, focused, single-purpose (e.g. `run-tests`, `commit-craft`)
- **Orchestrator skills**
   Composite workflows that reference other skills (e.g. `demo-workflow`)

> Not all skills are equal — some *do work*, others *coordinate work*.

------

## Repository Structure (Simplified)

```
.
├── skills/
│   ├── control.skill.md        # Always prepended (base behavior)
│   ├── demo-workflow.skill.md  # Orchestrator (demo entry point)
│   ├── run-tests.skill.md      # Atomic skill
│   ├── index.md                # Human-readable registry
│   └── TEMPLATE.skill.md       # Authoring template
│
├── vscode-extension/
│   └── ...                     # Local extension (Copilot delivery)
│
└── README.md                   # This file
```

------

## Demo Entry Point

For a demo workflow, enter into chat:

```
/demo
```

This invokes an **orchestrator skill** that:

1. Plans work
2. Pauses for approval
3. Proceeds with implementation
4. Delegates testing to `/run-tests`
5. Produces PR-ready documentation
