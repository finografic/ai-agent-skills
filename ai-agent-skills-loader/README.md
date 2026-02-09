# AI Agent Skills Loader

VS Code extension that delivers `.skill.md` files into GitHub Copilot Chat. Supports clipboard compose mode and native `/slash-command` sync.

## Installation

```bash
cd ai-agent-skills-loader
npm install
npm run compile
npm run package
code --install-extension ai-skills-loader-0.2.0.vsix
```

## Two Modes

### Compose Mode (Demo-friendly)

Load a skill into Copilot Chat with room to add context before sending.

| Keybinding  | Command                 | What it does                               |
|-------------|-------------------------|--------------------------------------------|
| `Cmd+Alt+S` | Load Skill to Clipboard | Pick a skill, copies to clipboard          |
| `Cmd+Alt+A` | Load & Open Copilot     | Pick a skill, pre-fills chat (no auto-send)|

### Native Mode (Daily use)

Sync skills to Copilot's prompts directory so they appear as `/slash-commands`.

| Command                                        | What it does                      |
|------------------------------------------------|-----------------------------------|
| `AI Agent Skills: Sync to Copilot (Native)`    | Symlink skills to prompts dir     |
| `AI Agent Skills: Remove from Copilot`         | Remove synced skills              |
| `AI Agent Skills: Show Sync Status`            | Check which skills are synced     |
| `AI Agent Skills: Open Copilot Prompts Folder` | Open the native prompts directory |

After sync, type `/file-anatomy` directly in Copilot Chat.

## Configuration

| Setting                       | Default                      | Description                    |
|-------------------------------|------------------------------|--------------------------------|
| `ai-skills.skillsPath`       | `~/ai-agent-skills/skills`   | Path to skills directory       |
| `ai-skills.alwaysIncludeControl` | `true`                    | Prepend control directives     |

## How It Works

1. **Discovery** — Recursively scans the configured `skillsPath` for `*.skill.md` files. Skips `_meta/`, `_generators/`, `_output/` directories.
2. **Parsing** — Extracts YAML frontmatter (`name`, `description`) and markdown body.
3. **Payload** — Builds a clean prompt: skill header + body + optional control directives.
4. **Delivery** — Either copies to clipboard / pre-fills chat (compose), or symlinks to Copilot's prompts dir (native).

## Copilot Prompts Directory

| OS        | Path                                                |
|-----------|-----------------------------------------------------|
| macOS     | `~/Library/Application Support/Code/User/prompts/`  |
| Windows   | `%APPDATA%\Code\User\prompts\`                      |
| Linux     | `~/.config/Code/User/prompts/`                      |

## Skill Format

Skills are `*.skill.md` files with YAML frontmatter:

```markdown
---
name: my-skill
version: 1.0.0
type: atomic
description: What this skill does.
triggers:
  - keyword
---

# Skill Content

Instructions for the AI...
```

See the [full schema](../skills/_meta/schema.md) for all frontmatter fields.

## Development

```bash
npm install
npm run compile    # build to out/
npm run watch      # rebuild on change
npm run package    # create .vsix
```

Minimum VS Code version: 1.85.0
