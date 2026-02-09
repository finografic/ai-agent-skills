Glad we landed on a solid solution!

Here's a roadmap of future possibilities based on what we found:

---

## Future Investigation Roadmap

### 🟢 Near-term (When APIs stabilize)

| Feature | What We Found | Potential |
|---------|---------------|-----------|
| **`chatPromptFiles`** | Native `.prompt.md` registration in `package.json` | Skills become first-class Copilot commands (`/skill-name`) |
| **`chatAgents`** | Native `.agent.md` registration | Skills as `@skill` participants — your dream UX! |

**Watch for:** These APIs graduating from `enabledApiProposals` to stable. Check VSCode release notes monthly.

---

### 🟡 Medium-term (Requires experimentation)

| Feature | What We Found | Potential |
|---------|---------------|-----------|
| **`tools` in frontmatter** | Agents specify available tools: `tools: ['search', 'usages', 'changes']` | Skills could declare which Copilot tools they need |
| **`handoffs`** | Agents can hand off to other agents with custom prompts | Skill chaining: `file-anatomy` → `commit-craft` |
| **`argument-hint`** | Frontmatter field for expected input | Better UX: "Specify the file to analyze" |

---

### 🔴 Long-term (Architecture insights)

| Discovery | What It Reveals | Future Possibility |
|-----------|-----------------|-------------------|
| **JSX-like prompt system** (`vscpp`) | Copilot composes prompts with priority weighting | Could build sophisticated prompt composer for skills |
| **`SystemMessage` with priority** | Context prioritization built-in | Skills could specify which parts are critical vs. optional |
| **Subagent pattern** | `runSubagent` tool for delegated tasks | Skills that spawn focused sub-tasks |

---

## Concrete Next Steps (when you have time)

1. **Monitor VSCode API proposals**

   ```
   https://github.com/microsoft/vscode/blob/main/src/vscode-dts/vscode.proposed.chatPromptFiles.d.ts
   ```

2. **Test `.prompt.md` in your workspace**
   - Create `.github/prompts/my-skill.prompt.md`
   - See if Copilot picks it up (some features are already partially available)

3. **Watch for `@` participant registration**
   - When `chatAgents` goes stable, we can register `@skills` natively
   - No more clipboard — just `@skills file-anatomy`

---

## TL;DR Priority List

| Priority | Item | Why |
|----------|------|-----|
| 1️⃣ | `.prompt.md` in `.github/prompts/` | May already work partially — test it |
| 2️⃣ | `chatPromptFiles` API stability | Direct skill registration |
| 3️⃣ | `chatAgents` API stability | The `@skills` dream |
| 4️⃣ | `tools` integration | Skills with Copilot superpowers |

---

Want me to save this as a `ROADMAP.md` in your ai-skills repo for future reference?
