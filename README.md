# pi-teams-chat 🚀

> Active continuation of [`burggraf/pi-teams`](https://github.com/burggraf/pi-teams) (MIT, upstream appears abandoned). Maintained as **pi-teams-chat**.

**pi-teams-chat** turns your single Pi agent into a coordinated software engineering team. It allows you to spawn multiple "Teammate" agents in separate terminal panes that work autonomously, communicate with each other, and manage a shared task board—all mediated through tmux, Zellij, iTerm2, WezTerm, or Windows Terminal.

### 🖥️ pi-teams-chat in Action

| iTerm2 | tmux | Zellij |
| :---: | :---: | :---: |
| <a href="iTerm2.png"><img src="iTerm2.png" width="300" alt="pi-teams-chat in iTerm2"></a> | <a href="tmux.png"><img src="tmux.png" width="300" alt="pi-teams-chat in tmux"></a> | <a href="zellij.png"><img src="zellij.png" width="300" alt="pi-teams-chat in Zellij"></a> |

*Also works with **WezTerm** and **Windows Terminal** (cross-platform support)*

## 🛠 Installation

Maintained as a local fork (not published to npm). Install from source:

```bash
git clone https://github.com/Trixanna/pi-teams-chat.git
ln -s "$(pwd)/pi-teams-chat" ~/.pi/agent/extensions/pi-teams-chat
```

Then restart pi. The extension loads from `~/.pi/agent/extensions/pi-teams-chat/`.

## 📁 File Layout

All team data lives under `~/.pi/agent/teams/` (extension code: `~/.pi/agent/extensions/pi-teams-chat/`):

| Path | Contents |
|---|---|
| `~/.pi/agent/teams/teams.yaml` | Pre-configured team definitions |
| `~/.pi/agent/teams/agents/` | User-authored agent definition files (`.md`) |
| `~/.pi/agent/teams/tasks/{teamName}/` | Individual task files (`{id}.json`) |
| `~/.pi/agent/teams/tasks/{teamName}-snapshot.json` | Task list snapshot (survives shutdown) |
| `~/.pi/agent/teams/tasks/{teamName}-state.json` | Full team state backup (survives shutdown) |
| `~/.pi/agent/teams/instances/{teamName}/config.json` | Team configuration |
| `~/.pi/agent/teams/instances/{teamName}/inboxes/` | Agent message inboxes |
| `~/.pi/agent/teams/instances/{teamName}/runtime/` | Agent runtime status |
| `~/.pi/agent/teams/inbox/` | Shared inbox directory |

## 🚚 Upgrading from pi-teams (breaking change)

Every install relocates: state moves from four top-level `~/.pi` strays into the pi.dev hierarchy. Run this once, **before** upgrading the extension:

```bash
# Move pi-teams-chat state into the pi.dev hierarchy (run once, before upgrading the extension)
mkdir -p ~/.pi/agent/teams
mv ~/.pi/teams.yaml ~/.pi/agent/teams/teams.yaml
mv ~/.pi/tasks    ~/.pi/agent/teams/tasks
mv ~/.pi/teams    ~/.pi/agent/teams/instances
mv ~/.pi/inbox    ~/.pi/agent/teams/inbox

# Rename the extension directory (local wrapper install)
mv ~/.pi/agent/extensions/pi-teams-coordinator ~/.pi/agent/extensions/pi-teams-chat
```

Caveats:
- If `~/.pi/agent/tasks/` exists on a given install (agent guesses or another tool), move its team subdirs into `~/.pi/agent/teams/tasks/` as well.
- Users who installed upstream `npm:pi-teams` must uninstall it and install this fork; upstream and fork state files share the same locations, so the state move above still applies.
- During the transition the extension dual-reads old locations with a deprecation warning (copy-on-encounter), so a missed `mv` degrades to a warning rather than data loss.

## 🚀 Quick Start

```bash
# 1. See available fully qualified models first
"List available models for team creation"

# 2. Start a team (inside tmux, Zellij, or iTerm2)
"Create a team named 'my-team' using 'openai-codex/gpt-5.4'"

# 3. Spawn teammates
"Spawn 'security-bot' to scan for vulnerabilities"
"Spawn 'frontend-dev' using 'claude-agent-sdk/claude-sonnet-4-6' for quick iterations"

# 4. Create and assign tasks
"Create a task for security-bot: 'Audit auth endpoints'"

# 5. Review and approve work
"List all tasks and approve any pending plans"
```

## 🌟 What can it do?

### Core Features
- **Spawn Specialists**: Create agents like "Security Expert" or "Frontend Pro" to handle sub-tasks in parallel.
- **Shared Task Board**: Keep everyone on the same page with a persistent list of tasks and their status.
- **Agent Messaging**: Agents can send direct messages to each other and to you (the Team Lead) to report progress.
- **Autonomous Work**: Teammates automatically "wake up," read their instructions, and poll their inboxes for new work while idle.
- **Beautiful UI**: Optimized vertical splits in `tmux` with clear labels so you always know who is doing what.

### Advanced Features
- **Predefined Teams**: Define team templates in `teams.yaml` and spawn entire teams with a single command.
- **Save Teams as Templates**: Convert any runtime team into a reusable template with a single command.
- **Isolated OS Windows**: Launch teammates in true separate OS windows instead of panes.
- **Persistent Window Titles**: Windows are automatically titled `[team-name]: [agent-name]` for easy identification in your window manager.
- **Plan Approval Mode**: Require teammates to submit their implementation plans for your approval before they touch any code.
- **Broadcast Messaging**: Send a message to the entire team at once for global coordination and announcements.
- **Quality Gate Hooks**: Automated shell scripts run when tasks are completed (e.g., to run tests or linting).
- **Thinking Level Control**: Set per-teammate thinking levels (`off`, `minimal`, `low`, `medium`, `high`) to balance speed vs. reasoning depth.

## 💬 Key Examples

### 1. Start a Team
> **You:** "List available models for team creation, then create a team named 'my-app-audit' using 'openai-codex/gpt-5.4' for reviewing the codebase."

**Set a default model for the whole team:**
> **You:** "List available models for team creation, then create a team named 'Research' using 'openai-codex/gpt-5.4' for everyone."

**Start a team in "Separate Windows" mode:**
> **You:** "Create a team named 'Dev' and open everyone in separate windows."
*(Supported in iTerm2 and WezTerm only)*

### 2. Spawn Teammate with Custom Settings
> **You:** "Spawn a teammate named 'security-bot' using 'openai-codex/gpt-5.4' in the current folder. Tell them to scan for hardcoded API keys."

**Spawn a shipped default agent by name (no prompt needed):**
> **You:** "Spawn 'scout' to read the team's teams.yaml and report what's in it."

When the name matches a defined agent (the 7 shipped defaults or a user-authored `.md`), `spawn_teammate` inherits its **prompt body, thinking level, and model** automatically — pass a prompt to override, and the definition's tools allowlist always applies. Resolution chain: your explicit `model` → the agent file's `model:` → team default → current active model.

**Spawn a specific teammate in a separate window:**
> **You:** "Spawn 'researcher' in a separate window."

**Move the Team Lead to a separate window:**
> **You:** "Open the team lead in its own window."
*(Requires separate_windows mode enabled or iTerm2/WezTerm)*

**Use a different model:**
> **You:** "List available models for team creation, then spawn a teammate named 'speed-bot' using 'claude-agent-sdk/claude-sonnet-4-6' to quickly run some benchmarks."

**Require plan approval:**
> **You:** "Spawn a teammate named 'refactor-bot' and require plan approval before they make any changes."

**Customize model and thinking level:**
> **You:** "List available models for team creation, then spawn a teammate named 'architect-bot' using 'openai-codex/gpt-5.4' with 'high' thinking level for deep reasoning."

**Explicit model selection:**
pi-teams-chat does **not** auto-resolve bare model names like `gpt-5` or `haiku`.
When creating a new team or spawning teammates, use `list_available_models` first and then pass a fully qualified `provider/model` string.

If you provide a model that is not fully qualified or not available, pi-teams-chat will fail fast and ask you to choose a valid model.

**Configuring model-list ordering:**
You can customize the order shown by `list_available_models` globally with `~/.pi/pi-teams-chat.json` or per-project with `.pi/pi-teams-chat.json`.
Project-local config overrides global config.

```json
{
  "providerPriority": [
    "openai-codex",
    "claude-agent-sdk",
    "kimi-coding"
  ]
}
```

- `providerPriority`: Controls the ordering shown by `list_available_models` after pi's preferred models are listed first.
- Preferred models themselves come from pi settings (`defaultProvider`, `defaultModel`, and `enabledModels`).

### 3. Assign Task & Get Approval
> **You:** "Create a task for security-bot: 'Check the .env.example file for sensitive defaults' and set it to in_progress."

Teammates in `planning` mode will use `task_submit_plan`. As the lead, review their work:
> **You:** "Review refactor-bot's plan for task 5. If it looks good, approve it. If not, reject it with feedback on the test coverage."

### 4. Broadcast to Team
> **You:** "Broadcast to the entire team: 'The API endpoint has changed to /v2. Please update your work accordingly.'"

### 5. Shut Down Team
> **You:** "We're done. Shut down the team and close the panes."

**Automatic Cleanup:**
When you shut down a team, pi-teams-chat automatically cleans up orphaned agent session folders from `~/.pi/agent/teams/` that are older than 1 hour. This prevents accumulation of stale session data over time.

**Manual Cleanup:**
If you need to clean up agent sessions without shutting down a team, or want to use a different age threshold:
> **You:** "Clean up agent session folders older than 24 hours."

---

## 🏗️ Predefined Teams

Predefined teams let you define reusable team templates in a `teams.yaml` file. This is perfect for common workflows where you always want the same set of specialists.

On a fresh install you don't need to create anything: the extension ships a default `teams.yaml` (with `dev`, `full`, and `research` templates built from the seven shipped agents) and copies it to `~/.pi/agent/teams/teams.yaml` on first use. It never overwrites an existing file, so your edits survive updates. Legacy `~/.pi/teams.yaml` / `~/.pi/agent/teams.yaml` files still migrate on first read and win over the shipped defaults.

### Define Team Templates

Create `~/.pi/agent/teams/teams.yaml` (global) or `.pi/teams.yaml` in your project:

```yaml
# Optional: where user-authored agent definitions live (default shown)
agents_dir: ~/.pi/agent/teams/agents/

# Full development team
full:
  - scout
  - planner
  - builder
  - reviewer
  - documenter

# Quick plan-build cycle
plan-build:
  - planner
  - builder
  - reviewer

# Research and documentation
research:
  - scout
  - documenter

# Frontend specialists
frontend:
  - planner
  - builder
  - browser
```

### Define Agent Definitions

Each entry resolves to an agent definition: `agents_dir/{name}.md` (from the `agents_dir:` key above, default `~/.pi/agent/teams/agents/`), falling back to `.pi/agents/{name}.md` in your project, then to the **shipped defaults** in `~/.pi/agent/extensions/pi-teams-chat/default-agents/`. User definitions override shipped ones.

Create agent definitions in `~/.pi/agent/teams/agents/` (global) or `.pi/agents/` (project-local):

**scout.md:**
```markdown
---
name: scout
description: Fast recon and codebase exploration
tools: [send_message, read_inbox, task_list, task_read, task_update, task_submit_plan, read, grep, find, ls]
---
You are a scout agent. Investigate the codebase quickly and report findings concisely. Do NOT modify any files. Focus on structure, patterns, and key entry points.
```

**builder.md:**
```markdown
---
name: builder
description: Implementation specialist
tools: [send_message, read_inbox, task_list, task_read, task_update, task_submit_plan, read, write, edit, bash]
model: claude-agent-sdk/claude-sonnet-4-6
thinking: medium
---
You are a builder agent. Implement code following the plan provided. Write clean, tested code.
```

**Agent Definition Fields:**
- `name` (required): The agent's name
- `description` (required): What the agent does
- `tools` (required): YAML bracket list or comma-separated list. Must include the six team tools: `send_message`, `read_inbox`, `task_list`, `task_read`, `task_update`, `task_submit_plan`, plus role tools (`read`, `grep`, `find`, `ls`, `write`, `edit`, `bash`)
- `model` (optional): Fully qualified model to use (e.g., `llama-swap/Qwen3.6-27B-Q8`, `openai-codex/gpt-5.4`). Leave it blank or omit it to inherit the team's default model — or your current active model. Valid strings come from your pi models.json catalog: run "List available models" to see them.
- `thinking` (optional): Thinking level (`off`, `minimal`, `low`, `medium`, `high`)

Definitions are validated on load: missing `name`/`description`, an empty body, or a missing required team tool fails fast with the file and the missing pieces.

### Shipped Default Agents

Seven ready-to-use agents ship with the extension in `~/.pi/agent/extensions/pi-teams-chat/default-agents/`, so they install and update with it. Copy any of them into your `agents_dir` and edit it to override:

| Agent | Role |
|---|---|
| `scout` | Codebase exploration, recon |
| `planner` | Architecture and task planning |
| `builder` | Implementation and code changes |
| `reviewer` | Code review and quality checks |
| `documenter` | Documentation and reporting |
| `tester` | Test creation and execution |
| `browser` | Web research and scraping |

They ship with a blank `model:` field so they run on the team's default model — or your current active model — until you pin one. To override, copy the file into your `agents_dir` and set a fully qualified model (see the field notes above).

### Choosing Models at Team Creation

The per-agent resolution chain, highest priority first:

1. `agent_models` overrides you pass to `create_predefined_team`
2. The agent file's `model:` field
3. The team's `default_model` (or your current active model)

To pick interactively, ask the lead: *"Create the full-team from teams.yaml, but let me choose the model for each agent."* The lead lists the models available in your pi catalog (`list_available_models`), asks you once per agent — default or a specific `provider/model-id` — and passes them via `agent_models`:

```json
{
  "team_name": "full-team",
  "predefined_team": "full",
  "cwd": "/path/to/project",
  "agent_models": {
    "scout": "llama-swap/Qwen3.6-27B-Q8",
    "builder": "llama-swap/Ornith-1.0-35B-MTP-APEX"
  }
}
```

Agents you leave blank inherit the chain. To reuse the picks, save the running team as a template (`saveTeamTemplate`) — the picks land in the agent files and `teams.yaml` for later edits.

### Use Predefined Teams

**List available team templates:**
> **You:** "List all predefined teams I can use."

**List available agent definitions:**
> **You:** "Show me all predefined agents."

**Create a team from a template:**
> **You:** "Create a team named 'my-project' from the 'plan-build' predefined team in the current directory."

This single command:
1. Creates the team
2. Spawns all agents defined in the template
3. Each agent gets its predefined prompt, tools, model, and thinking settings

**With options:**
> **You:** "Create a team named 'big-team' from 'full' predefined team using 'openai-codex/gpt-5.4' as default model and separate windows."

---

## 💾 Save Teams as Templates

Sometimes you create a team with custom prompts and settings that you'd like to reuse later. Instead of manually creating `teams.yaml` and agent definition files, you can save any runtime team as a template.

### The Workflow

```
CREATE → USE → SAVE → REUSE
```

1. **Create** a team with custom teammates and prompts
2. **Use** the team for your task
3. **Save** the team as a reusable template
4. **Reuse** the template later (even on different projects)

### List Runtime Teams

See which teams you have that can be saved:

> **You:** "List all runtime teams."

### Save a Team as a Template

> **You:** "Save team 'my-modularization-team' as template 'code-modularization'"

This creates:
- Agent definition files in `~/.pi/agent/agents/` for each teammate
- Updates `~/.pi/agent/teams/teams.yaml` with the new template

### Save to Project-Local Scope

To save a template that's specific to the current project:

> **You:** "Save team 'my-frontend-team' as template 'frontend-sprint' with scope 'project'"

This creates files in `.pi/agents/` and `.pi/teams.yaml` in the current project directory.

### Reuse Your Template

Once saved, use it just like any predefined team:

> **You:** "Create a team named 'auth-refactor' from the 'code-modularization' template in the current directory"

---

## 📚 Learn More

- **[Full Usage Guide](docs/guide.md)** - Detailed examples, hook system, best practices, and troubleshooting
- **[Tool Reference](docs/reference.md)** - Complete documentation of all tools and parameters

## 🪟 Terminal Requirements

To show multiple agents on one screen, **pi-teams-chat** requires a way to manage terminal panes. It supports **tmux**, **Zellij**, **iTerm2**, **WezTerm**, and **Windows Terminal**.

### Option 1: tmux (Recommended)

Install tmux:
- **macOS**: `brew install tmux`
- **Linux**: `sudo apt install tmux`

How to run:
```bash
tmux  # Start tmux session
pi   # Start pi inside tmux
```

### Option 2: Zellij

Simply start `pi` inside a Zellij session. **pi-teams-chat** will detect it via the `ZELLIJ` environment variable and use `zellij run` to spawn teammates in new panes.

### Option 3: iTerm2 (macOS)

If you are using **iTerm2** on macOS and are *not* inside tmux or Zellij, **pi-teams-chat** can manage your team in two ways:
1. **Panes (Default)**: Automatically split your current window into an optimized layout.
2. **Windows**: Create true separate OS windows for each agent.

It will name the panes or windows with the teammate's agent name for easy identification.

### Option 4: WezTerm (macOS, Linux, Windows)

**WezTerm** is a GPU-accelerated, cross-platform terminal emulator written in Rust. Like iTerm2, it supports both **Panes** and **Separate OS Windows**.

Install WezTerm:
- **macOS**: `brew install --cask wezterm`
- **Linux**: See [wezterm.org/installation](https://wezterm.org/installation)
- **Windows**: Download from [wezterm.org](https://wezterm.org)

How to run:
```bash
wezterm  # Start WezTerm
pi       # Start pi inside WezTerm
```

### Option 5: Windows Terminal (Windows)

**Windows Terminal** is the modern, feature-rich terminal emulator for Windows 10/11. It supports both **Panes** and **Separate OS Windows**.

**Requirements:**
- Windows 10 (version 19041 or later) or Windows 11
- Windows Terminal installed (available from Microsoft Store or winget)
- PowerShell 5.1 or later (pwsh.exe)

Install Windows Terminal:
- **Microsoft Store**: Search for "Windows Terminal" and install
- **winget**: `winget install Microsoft.WindowsTerminal`
- **Scoop**: `scoop install windows-terminal`

Install PowerShell Core (optional but recommended):
- **winget**: `winget install Microsoft.PowerShell`
- **Scoop**: `scoop install powershell`

How to run:
```powershell
# Open Windows Terminal and start pi
wt
pi
```

Or start pi directly from Windows Terminal with new window:
```powershell
wt -- pwsh -c "pi"
```

**Note:** On Windows, pi-teams-chat uses PowerShell for command execution. Make sure `pi` is in your PATH. If you installed pi via npm and Node.js, verify both are accessible from PowerShell.

## 📜 Credits & Attribution

This project is a port of the excellent [claude-code-teams-mcp](https://github.com/cs50victor/claude-code-teams-mcp) by [cs50victor](https://github.com/cs50victor).

We have adapted the original MCP coordination protocol to work natively as a **Pi Package**, adding features like auto-starting teammates, balanced vertical UI layouts, automatic inbox polling, plan approval mode, broadcast messaging, and quality gate hooks.

## 📄 License
MIT
