# Upstream Backlog — burggraf/pi-teams

> Upstream is abandoned (MIT license), so these open items + unmerged PRs are
> this project's improvement backlog.
> Captured 2026-12-15 — 11 issues, 17 pull requests.

## Open issues (implement these)

### #12 — no support for standart powershell on windows  (OPEN)
- by **PwccaCode**, opened 2026-03-19, labels: -
- link: https://github.com/burggraf/pi-teams/issues/12

When attempting to spawn a teammate using powershell on windows we run into 

<img width="315" height="291" alt="Image" src="https://github.com/user-attachments/assets/da52124a-30df-4c17-8c1f-c0218edab18b" />

Any chance support for default windows terminal powershell be implemented?

### #19 — spawn_teammate should pass --no-schedule to pi args to skip schedule prompt blocking teammate startup  (OPEN)
- by **mandu**, opened 2026-04-02, labels: -
- link: https://github.com/burggraf/pi-teams/issues/19



### #24 — Please add herdr support  (OPEN)
- by **claguna-venflow**, opened 2026-05-23, labels: -
- link: https://github.com/burggraf/pi-teams/issues/24

As a valid alternative to TMUX

https://www.youtube.com/watch?v=XoitaexiCi0&list=PLK_wdMYMwv60ZB68Md0zc4MVnzGKVFNQU

thanks

### #25 — Migrate peer dependencies from @mariozechner/ to @earendil-works/ namespace  (OPEN)
- by **omar-elmountassir**, opened 2026-05-24, labels: -
- link: https://github.com/burggraf/pi-teams/issues/25

## Problem

`pi-teams@0.9.14` still references the old `@mariozechner/pi-coding-agent` namespace in its peer dependencies. The Pi ecosystem has migrated to `@earendil-works/pi-coding-agent`. This causes conflicts when installing alongside packages that already use the new namespace.

## Current peer dependencies

```json
{
  "peerDependencies": {
    "@mariozechner/pi-coding-agent": "*"
  }
}
```

## Suggested fix

Migrate to the new namespace:

```json
{
  "peerDependencies": {
    "@earendil-works/pi-coding-agent": "*"
  }
}
```

## Context

The `@mariozechner/pi-coding-agent` package is deprecated. Other Pi extensions have already migrated.

## Environment

- pi-coding-agent: 0.75.4 (@earendil-works namespace)
- pi-teams: 0.9.14


## Closed issues (reference)

### #1 — Problem when switching model  (CLOSED)
- by **anpr**, opened 2026-02-23, labels: -
- link: https://github.com/burggraf/pi-teams/issues/1

Hi!

I like your project, I already used it a bit. Keep it up!

Today, I started off with a prompt. While it started to execute, I noticed I wanted a different model. I aborted, changed the model, and asked it to carry on. 

I noticed that all agents were spawned, but were inactive, and the coordinated waited forever. Once I exited my pi session, and restarted with the same prompt it worked again.

### #2 — spawning an agent in wezterm in windows doesn't work properly  (CLOSED)
- by **thinkong**, opened 2026-02-24, labels: -
- link: https://github.com/burggraf/pi-teams/issues/2

Hi,
when spawning a team member I get the following error in the split wezterm panel.
```
 Process "env 'PI_TEAM_NAME=doit' 'PI_AGENT_NAME=backend-dev' sh -c 'node C:\Users\user\scoop\apps\nvm\current\nodejs\nodejs\node_modules\@mariozechner\pi-coding-agent\dist\cli.js --thinking medium'" in domain "local" didn't exit cleanly
Exited with code 1.
This message is shown because exit_behavior="CloseOnCleanExit"
```

I am guessing it is used mostly for *nix based os?

### #6 — support predefined teams  (CLOSED)
- by **jianbinwei0-blip**, opened 2026-03-08, labels: -
- link: https://github.com/burggraf/pi-teams/issues/6

can we support predefined teams, similar to https://github.com/disler/pi-vs-claude-code/blob/main/.pi/agents/teams.yaml ?

### #9 — Team lead isn't subscribing to their mail box  (CLOSED)
- by **iamlasse**, opened 2026-03-17, labels: -
- link: https://github.com/burggraf/pi-teams/issues/9

In a team, all team members automatically read their inboxes, but team lead does not. Is it possible to update team lead whenever a new team is created to subscribe to their inbox in order to receive messages from the other team members? The messaging works great between team members, and they automatically check their inboxes.

### #10 — Fails to spawn teammates when using the bun-compiled pi binary  (CLOSED)
- by **fmoda3**, opened 2026-03-19, labels: -
- link: https://github.com/burggraf/pi-teams/issues/10

In the index.ts, this is what's used to figure out how to spawn pi:
```typescript
const piBinary = process.argv[1] ? `node ${process.argv[1]}` : "pi";
```
When pi is a bun-compiled binary, `argv[1]` points to something like `/$bunfs/root/pi`, so the above tries to run `node /$bunfs/root/pi`, which errors out.  I was able to get this running locally by adding this function:

```typescript
/**
 * Build the command used to relaunch pi for teammate processes.
 *
 * In Bun-compiled pi binaries, process.argv[1] points at a virtual $bunfs path
 * like /$bunfs/root/pi, which is not a real file and breaks when prefixed with
 * `node`. process.execPath points at the actual executable in both compiled and
 * regular environments, so prefer that when available.
 */
function getPiLaunchCommand(): string {
  if (process.execPath) {
    return JSON.stringify(process.execPath);
  }

  if (process.argv[1]) {
    return `node ${JSON.stringify(process.argv[1])}`;
  }

  return "pi";
}
```
And then replacing the 3 locations where the piBinary is fetched with:
```typescript
const piBinary = getPiLaunchCommand();
```

I didn't test this with standard node installations however.

### #11 — your project is listed on awesome-cmux  (CLOSED)
- by **yigitkonur**, opened 2026-03-19, labels: -
- link: https://github.com/burggraf/pi-teams/issues/11

hey @burggraf 👋

pi-teams is listed on awesome-cmux — here's how it currently appears:

> cmux `TerminalAdapter`: splits, liveness checks, workspace isolation

the `TerminalAdapter` abstraction that wraps the cmux primitives is a solid design — it means you can test the orchestration logic independently of the terminal, and the liveness checks are something most team-based orchestrators skip entirely.

the full list is at https://github.com/yigitkonur/awesome-cmux — 100+ projects. you might also find these interesting:

- [bjacobso/pimux](https://github.com/bjacobso/pimux) — cmux-mandatory Effect service with per-task workspaces and sidebar state machine, similar team-oriented approach for Pi
- [HazAT/pi-interactive-subagents](https://github.com/HazAT/pi-interactive-subagents) — splits panes, relays tasks, polls `read-screen` for completion with cmux/tmux/zellij fallbacks

if you'd like to tweak the description or add anything, prs are welcome. and if you ship more cmux stuff, would love to list it — trying to build this into the go-to ecosystem directory.

closing this since it's just a heads-up. cheers!

### #23 — Extension "<runtime>" error: No API key found for fireworks.  (CLOSED)
- by **shahidcodes**, opened 2026-05-03, labels: -
- link: https://github.com/burggraf/pi-teams/issues/23

I am using custom model defined in ~/.pi/agent/models.json for main pi and asked it spawn teams as following 


```
As an architect I am giving you responsibility to fulfil the task requirement at
 @centralized-ai-agent-config-spec-v1.md

 Use specialized team members as follows

 Spawn 'FrontendDesignEngineer' using 'accounts/fireworks/routers/kimi-k2p5-turbo' for implementing UI and instruct to use frontend-design skill.
 Spawn 'BackendEngineer' using 'glm-5.1' for implementing the backend, electron, config sync electron
 Spawn 'CodeReviewer' using 'kimi-k2.6' for reviewing the end result.

 For UI I want

 I want retro, techy, console vibe
```


The team members are showing 

```
Extension "<runtime>" error: No API key found for fireworks.
Extension "<runtime>" error: No API key found for moonshotai.
Extension "<runtime>" error: No API key found for opencode.
```



Here is `pi --list-models`

```
➜  coding-agent-config pi --list-models                                                                                                             │~/code/coding-agent-config
provider       model                                       context  max-out  thinking  images                                                       │0.0%/205k (auto)                                                        (opencode) glm-5.1 • medium
firepass       accounts/fireworks/routers/kimi-k2p5-turbo  256K     16.4K    yes       yes                                                          │[BACKENDENGINEER]
lmstudio       qwen/qwen3.5-9b                             128K     16.4K    no        no                                                           ├───────────────────────────────────────────────────────────────────────────────────────────────────
lmstudio       qwen3.6-27b                                 128K     16.4K    no        no                                                           │ /Users/shahid/.nvm/versions/node/v24.13.1/lib/node_modules/@mariozechner/pi-coding-agent/docs/pro
nimcloud       deepseek-ai/deepseek-v4-pro                 128K     16.4K    yes       no                                                           │ viders.md
opencode-go    deepseek-v4-flash                           1M       16.4K    no        no                                                           │
opencode-go    deepseek-v4-pro                             1M       16.4K    yes       no                                                           │ /Users/shahid/.nvm/versions/node/v24.13.1/lib/node_modules/@mariozechner/pi-coding-agent/docs/mod
opencode-go    glm-5                                       203K     16.4K    yes       no                                                           │ els.md
opencode-go    glm-5.1                                     203K     16.4K    yes       no                                                           │ Extension "<runtime>" error: No API key found for fireworks.
opencode-go    kimi-k2.5                                   262K     16. ...[truncated]


## Open pull requests (review + port)

### #18 — feat(cmux): worktree support with colored workspace isolation  (OPEN)
- by **ziahm6638**, opened 2026-04-01, labels: -
- link: https://github.com/burggraf/pi-teams/pull/18

## Summary

Adds git worktree tools and cmux workspace integration so teams can work across multiple branches with visual isolation.

## Problem

1. **cmux spawn was broken** — `new-split --command` silently ignores `--command`, so teammates spawned as empty shells
2. **No cwd support** — spawned agents always ran in the home directory, not the specified `cwd`
3. **No worktree support** — teams couldn't work across isolated branches
4. **No visual separation** — all agents crammed into one workspace as splits

## Solution

### Cmux adapter fixes
- **Spawn fix:** `new-split` → poll `list-pane-surfaces` → `respawn-pane --command` (follows proven pattern from [pi-cmux](https://npmjs.com/package/pi-cmux))
- **Cwd fix:** prepend `cd <path>` since `respawn-pane` has no `--cwd` flag
- **Surface ref parsing:** regex extraction from formatted `list-pane-surfaces` output
- **Workspace-aware spawning:** `anchor_pane_id` routes agents into specific workspaces

### New tools
| Tool | Description |
|------|-------------|
| `create_worktree` | Create git worktree + colored cmux workspace. Returns path + workspace ref |
| `list_worktrees` | List all worktrees for the current repo |
| `remove_worktree` | Clean up a worktree by path |

`spawn_teammate` gains an optional `anchor_pane_id` parameter.

### Workspace strategy
- Each worktree gets its own **colored cmux workspace tab** (Blue, Green, Purple, etc.)
- Multiple agents sharing a worktree share the workspace as **equal splits**
- Split direction **alternates** (right/down) for balanced pane sizing  
- Focus returns to the lead's workspace after creation
- **Fully opt-in** — default spawning behavior is unchanged

### Example flow
```
create_worktree(branch='feat/auth')  → workspace:2 (Blue)
create_worktree(branch='feat/ui')    → workspace:3 (Green)

spawn_teammate(cwd=auth_path, anchor_pane_id='workspace:2')  # agent 1
spawn_teammate(cwd=auth_path, anchor_pane_id='workspace:2')  # agent 2 (split in same workspace)
spawn_teammate(cwd=ui_path, anchor_pane_id='workspace:3')    # agent 3 (own workspace)
```

## Testing

- All 125 tests pass (13 test files)
- Live tested in cmux:
  - ✅ Agents spawn and run in correct worktree directories
  - ✅ Files land in correct branches, master untouched
  - ✅ Colored workspace tabs created per worktree
  - ✅ Multiple agents share workspace with alternating splits
  - ✅ Default (non-worktree) spawning unchanged

## Prior art
- Spawn pattern from `pi-cmux` (`cmux-core.ts`)
- Worktree utilities adapted from `pi-cmux` (`git-core.ts`)

### #20 — fix: prevent LLM from overriding pi's default model in subagents  (OPEN)
- by **Jehu**, opened 2026-04-10, labels: -
- link: https://github.com/burggraf/pi-teams/pull/20

## Problem

When spawning teammates, the LLM (team lead) often passes `model: "sonnet"` (or similar) to `spawn_teammate` — even when the user never specified a model. This happens because the `model` parameter had no description instructing the LLM to omit it when not explicitly requested.

## Root Cause

1. `spawn_teammate`, `team_create`, and `create_predefined_team` had `model`/`default_model` parameters with **no description** — the LLM had no guidance on when (not) to set them.
2. `resolveModelWithProvider("sonnet")` resolves via `PROVIDER_PRIORITY` to `anthropic/sonnet` (anthropic is the first API-key provider in the list).
3. The subagent launches with `pi --model anthropic/sonnet`, **overriding pi's configured default model** (e.g. `zai/glm-5.1`).

## Fix

Added explicit descriptions to all three `model`/`default_model` parameters:

> **IMPORTANT: Omit this parameter to use pi's configured default model. Only set this when the user explicitly requests a specific model.**

This ensures the LLM only passes a model when the user explicitly asks for one — otherwise pi's own default is preserved.

## Affected Tools
- `team_create` (`default_model`)
- `spawn_teammate` (`model`)
- `create_predefined_team` (`default_model`)

## Testing
All 129 existing tests pass.

### #21 — Replace smart model resolution with explicit model selection  (OPEN)
- by **watzon**, opened 2026-04-19, labels: -
- link: https://github.com/burggraf/pi-teams/pull/21

## Summary
This PR replaces smart model resolution in `pi-teams` with a stricter, more explicit model-selection workflow.

The main changes are:
- add `list_available_models` so the orchestrator can see real, currently available models from the pi runtime
- require fully qualified `provider/model` values when a model is explicitly provided for new teams or new teammates
- fail fast for unknown or unqualified explicit model names instead of trying to guess what the user meant
- use pi settings only to influence ordering/preferences in model selection output, not to silently rewrite explicit model choices
- use `ctx.modelRegistry.getAvailable()` in-process instead of shelling out to `pi --list-models`
- if a model is omitted, fall back to the current active model (or team default model when present)

## Why
I ran into problems immediately while trying to use `pi-teams` in a normal workflow.

In particular, ambiguous model names like `gpt-5` could end up resolving to providers the user did not intend, including providers that may cost money or fail due to missing auth. That made the old smart-resolution behavior feel too magical for a workflow that directly affects cost, reliability, and user expectations.

This change tries to make the workflow better across the board by making model choice:
- explicit when explicitly requested
- inspectable
- validated against what is actually available in the running pi session
- consistent with the user’s currently active model when no explicit override is given

## Final behavior
For newly created teams / newly spawned teammates:
- users (or the orchestrator model) can call `list_available_models`
- then choose a fully qualified `provider/model`
- unqualified names like `gpt-5` or `haiku` are rejected when explicitly provided
- unknown fully qualified models are rejected

If no explicit model is provided:
- `team_create` uses the current active model
- `spawn_teammate` uses the team default model, or else the current active model
- `create_predefined_team` uses the current active model when no explicit `default_model` is provided

For pre-existing team configurations:
- nothing new needs to be inferred
- if the config already has explicit models baked in, that continues to work as-is

## Important note
I want to be explicit that this PR includes a fairly opinionated workflow change, and I made a number of product/design decisions here without prior discussion.

Please treat this as a contribution you can adopt, adapt, partially use, or decline entirely.
If this direction does not fit the project, that is completely fine — in that case I will simply maintain the behavior I need in my own fork.

## Notes on implementation
- available models now come from `ctx.modelRegistry.getAvailable()`
- user preferences still come from pi settings (`defaultProvider`, `defaultModel`, `enabledModels`) and optional `pi-teams` config ordering
- the listing tool already sorts results with preferred models first
- the omission/defa ...[truncated]

### #22 — fix(windows): completely rewrite Windows Terminal adapter spawn logic  (OPEN)
- by **PwccaCode**, opened 2026-04-22, labels: -
- link: https://github.com/burggraf/pi-teams/pull/22

## Summary

Fixes the Windows Terminal adapter so teammate spawning actually works on Windows PowerShell. Multiple interacting bugs made it completely broken before.

## Bugs Fixed

**Bug 1: `--size "50%"` was invalid** — `wt --size` expects a decimal between 0.01 and 0.99 (e.g., `0.5`), not a percentage string. Error: `value 50% not in range [0.01 - 0.99]`

**Bug 2: `--` separator not understood** — `wt` is a UWP app execution alias, not a standard CLI. It does not recognize `--` as end-of-options and tried to execute args after `--` as commands, spawning visible error popups.

**Bug 3: Semicolons in `-Command` eaten by wt** — `wt` uses `;` as **its own** command separator. So `pwsh -Command "cd 'x'; $env:FOO='bar'"` got split by wt into separate subcommands, each failing with error dialogs.

**Bug 4: `wt --version` / `wt --help` / `wt list` spawned error dialogs** — Any probing call to wt (even catching the error in Node) opened a visible Windows Terminal error window because wt is a UWP alias.

**Bug 5: Temp .ps1 file deleted before pwsh could read it** — `fs.unlinkSync` right after `execCommand` returned was too fast; wt launches asynchronously and pwsh had not opened the file yet.

## The Fix (vibe-coded, not optimal)

- Write a temp `.ps1` script with **self-delete as the first line** (`Remove-Item $PSCommandPath`). By the time PS executes it, the file is already loaded into memory — avoids both the race condition and temp file accumulation.
- Use `pwsh -NoExit -File <script>` instead of `-Command`. The script content **never passes through wt's argument parser** at all.
- Use `--size 0.5` (decimal), not `"50%"` or `-% 50`.
- Use `where.exe` to detect wt instead of calling `wt` directly.
- Remove `getPanes()` / `wt list` entirely (command doesn't exist in many wt versions and always spawned error dialogs).

## Caveats

⚠️ **This is vibe-coded slop, not an optimal solution.** A proper fix would probably involve using the Windows Terminal ConPTY API directly instead of shelling out to `wt` at all, but that's a much bigger refactor. The temp `.ps1` file approach is a pragmatic workaround that trades elegance for actually working on Windows.

## Testing

- All 23 unit tests pass
- Tested on Windows 11 with PowerShell 7 (pwsh) — teammate spawns cleanly with a 50/50 vertical split, no error dialogs

### #26 — feat(herdr): add herdr terminal adapter  (OPEN)
- by **gmlemus**, opened 2026-06-15, labels: -
- link: https://github.com/burggraf/pi-teams/pull/26

What:
- New HerdrAdapter implementing TerminalAdapter against the `herdr` CLI.
- Detection via HERDR_ENV=1 + HERDR_PANE_ID; registered in the adapter registry after tmux so it picks up automatically inside herdr sessions.
- Pane spawn uses `herdr pane split` + `herdr pane run`. Window spawn uses `herdr workspace create` + run in the returned root_pane.
- PI_* env vars are inlined (shell-quoted) into the command, since `pane run` sends literal text to the pane's shell.
- 27 unit tests mocking the CLI; covers happy path, error envelopes, foreign pane-id filtering, and env-var quoting.

Why:
- herdr is the native terminal workspace manager for pi-coding-agent and is becoming the default surface for pi sessions. Without a dedicated adapter pi-teams falls back to iTerm2/tmux even when herdr is available, missing workspaces, tabs, and agent-aware status.
- Shelling out to the CLI (same pattern as TmuxAdapter) avoids any dependency on pi-coding-agent exposing a new API and works today.

CLI wrapper patterns (JSON envelope parsing, void vs structured commands) are inspired by @ogulcancelik/pi-herdr (MIT).

### #27 — fix: apply agent tool restrictions from .md frontmatter  (OPEN)
- by **Trixanna**, opened 2026-07-01, labels: -
- link: https://github.com/burggraf/pi-teams/pull/27

## Problem

Agent definitions have a `tools` field parsed from .md frontmatter that was never applied when spawning teammates. Every teammate got ALL tools instead of the restricted set defined in their agent file.

## Fix

Added `--tools` flag to the pi launch command in two locations:

- **spawn_teammate** (\~line 638): Look up the agent definition via `predefined.getAllAgentDefinitions(ctx.cwd)`, then append `--tools` if the agent has a tools array defined.

- **create_predefined_team** (\~line 1198): Use the already-available `agentDef` variable to append `--tools` when tools are defined.

Both locations now respect the `tools` field from .md frontmatter, so teammates get their restricted tool set instead of all tools.

## Testing

All 129 existing tests pass.


## Merged pull requests (already in our tree)

### #3 — Improve teammate health checks with runtime readiness telemetry  (CLOSED [MERGED])
- by **anpr**, opened 2026-02-27, labels: -
- link: https://github.com/burggraf/pi-teams/pull/3

## Summary

This PR fixes an intermittent `pi-teams` failure mode where a teammate appears `alive: true` but does not consume inbox messages during bootstrap.

The core issue is that `check_teammate` previously measured terminal process/pane liveness only, which can diverge from actual agent-loop readiness.

## Problem

Observed behavior in the field:

- teammate pane/process reported as alive
- `unreadCount` kept increasing
- no READY acknowledgement or inbox consumption
- retrying with a freshly spawned teammate often worked immediately

This creates false confidence and forces manual troubleshooting/retry loops.

## Root cause addressed

`check_teammate` lacked runtime-level telemetry. It could only tell "pane exists" and "messages are unread", but not whether the teammate loop had initialized and was actually polling/processing.

## What changed

### 1) Runtime telemetry per teammate
Added persistent runtime status files:

`~/.pi/teams/<team>/runtime/<agent>.json`

New status payload includes:

- `pid`
- `startedAt`
- `lastHeartbeatAt`
- `lastInboxReadAt`
- `ready`
- `lastError`

### 2) Heartbeat + readiness updates
Teammates now update runtime status at key points:

- on session start (`ready=false`, startup metadata)
- on turn start (heartbeat)
- on idle polling loop (heartbeat + error capture)
- on successful self `read_inbox` (marks `ready=true`, updates `lastInboxReadAt`)

### 3) Better health reporting in `check_teammate`
`check_teammate` now returns richer diagnostics while preserving backward compatibility (`alive`, `unreadCount`):

- `health`: `healthy | idle | starting | stalled | dead`
- `agentLoopReady`
- `hasRecentHeartbeat`
- `startupStalled`
- `runtime` (raw telemetry)

This explicitly detects the "alive but not consuming inbox" startup stall pattern.

### 4) Runtime cleanup
When a teammate is killed/shutdown, its runtime status file is removed.

### 5) Documentation + tests
- Updated `docs/reference.md` for new `check_teammate` response semantics.
- Added `src/utils/runtime.test.ts` for runtime status read/write/merge behavior.

## Validation

Executed test suite:

- `npm test --silent` ✅ (all tests passing)

## Impact

- Improves first-spawn reliability diagnostics
- Reduces false positives from pane-only liveness checks
- Gives deterministic signal for readiness gates and auto-recovery workflows
- Makes teammate bootstrap failures actionable instead of silent

### #5 — Add Windows/PowerShell support for WezTerm adapter  (CLOSED [MERGED])
- by **ericnunes30**, opened 2026-03-05, labels: -
- link: https://github.com/burggraf/pi-teams/pull/5

- Modified WezTermAdapter to detect Windows and use PowerShell
- Uses 'powershell' instead of 'pwsh' for better compatibility
- Handles WezTerm's single-quote wrapping with double-quote escaping
- Added WindowsAdapter for native Windows Terminal support
- Updated terminal-registry to include WindowsAdapter
- Added documentation and changelog

Tested on Windows 11 with WezTerm and Git Bash.
Maintains full compatibility with Mac/Linux.

### #7 — fix(tmux): target the originating pane/window when spawning  (CLOSED [MERGED])
- by **salemsayed**, opened 2026-03-08, labels: -
- link: https://github.com/burggraf/pi-teams/pull/7

## Summary

Fix tmux teammate spawning so new panes stay attached to the pane/window that originated the spawn.

## Problem

`TmuxAdapter.spawn()` currently runs `tmux split-window` without `-t`.

When the active tmux client has switched to a different window, tmux resolves the split against that *current* client context instead of the pane where the pi-teams agent is running. This can cause teammates to appear in a different tmux window than the one that requested them.

## Changes

- read the originating pane from `TMUX_PANE`
- pass `-t <origin-pane>` to `tmux split-window`
- resolve the spawned pane's `window_id` and target layout commands at that exact window
- target `setTitle()` at the current pane explicitly as well
- add `src/adapters/tmux-adapter.test.ts`

## Validation

Passed:
- `npm test -- src/adapters/tmux-adapter.test.ts`
- `tsc --noEmit --target es2022 --module nodenext --moduleResolution nodenext src/utils/terminal-adapter.ts src/adapters/tmux-adapter.ts src/adapters/tmux-adapter.test.ts`

Note:
- `npm test` still shows pre-existing failures in `src/adapters/windows-adapter.test.ts` unrelated to this change.

### #8 — fix: register CmuxAdapter in terminal registry  (CLOSED [MERGED])
- by **lucas-stellet**, opened 2026-03-16, labels: -
- link: https://github.com/burggraf/pi-teams/pull/8

## Problem

The `CmuxAdapter` was implemented in `src/adapters/cmux-adapter.ts` but was never registered in the terminal registry, preventing pi-teams from working with the cmux terminal multiplexer.

## Solution

This PR adds the `CmuxAdapter` import and registers it in the adapters array with the correct priority order.

### Changes

1. Added import for `CmuxAdapter`
2. Registered `CmuxAdapter` in the adapters array (after tmux/Zellij, before iTerm2)
3. Updated all documentation comments to include cmux in the detection order

### Detection Order (after this fix)

1. tmux - if TMUX env is set
2. Zellij - if ZELLIJ env is set and not in tmux
3. **cmux** - if CMUX_SOCKET_PATH or CMUX_WORKSPACE_ID env is set
4. iTerm2 - if TERM_PROGRAM=iTerm.app and not in tmux/zellij/cmux
5. WezTerm - if WEZTERM_PANE env is set and not in tmux/zellij/cmux
6. Windows - if platform is win32 and not in tmux/zellij/cmux/iTerm2/WezTerm

### Testing

The CmuxAdapter detection uses `CMUX_SOCKET_PATH` or `CMUX_WORKSPACE_ID` environment variables, which are automatically set when running inside cmux.

### #13 — Fix teammate spawning on shim-based pi installs  (CLOSED [MERGED])
- by **jonatascastro12**, opened 2026-03-20, labels: -
- link: https://github.com/burggraf/pi-teams/pull/13

## Summary
Fix teammate process launching when `pi` is installed through a shim-based toolchain such as Volta.

## Problem
`getPiLaunchCommand()` currently prefers `process.execPath` when constructing the command used to start teammate sessions.

That works for standalone compiled binaries, but it breaks in shim-based installs:

- `process.execPath` points to `node`
- `process.argv[1]` can point to a shim path rather than the real Pi CLI script
- teammate spawning then runs `node --model ...`
- Node exits immediately with `node: bad option --model`

In my local setup this reproduced consistently when spawning teammates in iTerm tabs/windows.

## Fix
Update `getPiLaunchCommand()` to distinguish between three cases:

1. **Regular Node/npm install** → if `argv[1]` looks like a real CLI script, relaunch with `node <script>`
2. **Standalone binary install** → if `execPath` is not `node`/`bun`, use it directly
3. **Shim-based installs (Volta, similar)** → fall back to plain `pi` from `PATH`

This keeps the existing behavior for script and binary installs, while avoiding the broken `node --model ...` path on shim-based setups.

## Testing
- `npm test`
- manual smoke test against a local `pi-teams` install in a Volta-based Pi environment:
  - before: teammate tabs opened and immediately failed with `node: bad option --model`
  - after: teammate started successfully, became healthy, and processed inbox messages normally

### #15 — fix(predefined-teams): align global teams path with README  (CLOSED [MERGED])
- by **berkinory**, opened 2026-03-22, labels: -
- link: https://github.com/burggraf/pi-teams/pull/15

## Summary

The README documents `~/.pi/teams.yaml` as the global location for predefined teams, but the implementation was reading and writing user-scoped team templates from `~/.pi/agent/teams.yaml` instead.

That means a user can follow the documented setup exactly and still get an empty result from `list_predefined_teams`.

## Reproduction

Using the current `main` branch:

1. Create `~/.pi/teams.yaml`
2. Create a matching global agent definition in `~/.pi/agent/agents/`
3. Call `getAllPredefinedTeams()` / `list_predefined_teams`

Observed: no predefined teams are found.

I verified this locally with a temp HOME:

```bash
HOME="$tmp_home" node -r ts-node/register/transpile-only -e "const { getAllPredefinedTeams } = require('./src/utils/predefined-teams.ts'); console.log(JSON.stringify(getAllPredefinedTeams(), null, 2))"
```

With only `~/.pi/teams.yaml` present, this returned `[]` on `main`.

## What this changes

- prefer the documented global path: `~/.pi/teams.yaml`
- keep reading the legacy `~/.pi/agent/teams.yaml` path as a fallback for backwards compatibility
- save user-scoped templates back to `~/.pi/teams.yaml`
- add tests covering:
  - discovery from `~/.pi/teams.yaml`
  - fallback to `~/.pi/agent/teams.yaml`
  - user-scoped saves writing teams to `~/.pi/teams.yaml` while keeping agents in `~/.pi/agent/agents`

## Validation

- added targeted tests in `src/utils/predefined-teams.test.ts`
- ran `npm test`

I didn't find a `CONTRIBUTING.md` in the repo, so I followed the existing code/test style and kept the change backward-compatible.

### #16 — Allow xhigh thinking for spawn_teammate  (CLOSED [MERGED])
- by **salemsayed**, opened 2026-03-31, labels: -
- link: https://github.com/burggraf/pi-teams/pull/16

## Why

`spawn_teammate` was capped at `high` even though the main `Agent` tool already exposes `xhigh`, and pi can pass thinking levels through directly on the CLI. That made teammate orchestration artificially less capable than standalone subagents for the exact kind of deep-review and architecture work teams often delegate.

In practice, this looked like a schema/docs mismatch rather than a runtime limitation: `spawn_teammate` already forwards the selected thinking value into `--model provider/model:thinking` or `--thinking`, so the missing piece was simply allowing `xhigh` through the teammate tool surface.

## How

- add `xhigh` to the `spawn_teammate` tool enum
- widen the persisted teammate `thinking` type to include `xhigh`
- add a small regression test covering the shared thinking-level list
- update the reference, guide, and test docs so they describe all supported teammate thinking levels consistently

## Validation

- `npx vitest run src/utils/models.test.ts src/utils/security.test.ts`
- full `npm test` still has pre-existing failures in `src/adapters/windows-adapter.test.ts` unrelated to this change (`Cannot find module '../utils/terminal-adapter'`)

### #17 — fix(cmux): use new-split + respawn-pane instead of unsupported --command flag  (CLOSED [MERGED])
- by **ziahm6638**, opened 2026-04-01, labels: -
- link: https://github.com/burggraf/pi-teams/pull/17

## Problem

cmux's `new-split` does not support a `--command` flag — the argument is silently ignored, leaving spawned panes as empty shells. This means **all pi-teams teammate spawning under cmux is broken**: the split is created but no `pi` process ever starts inside it.

Tested and confirmed: `cmux new-split right --command 'echo hello'` creates a pane that just sits at a shell prompt.

## Root Cause

The current `CmuxAdapter.spawn()` passes `--command` to `new-split`:

```ts
execCommand("cmux", ["new-split", "right", "--command", fullCommand]);
```

## Fix

Adopt the proven pattern from [pi-cmux](https://www.npmjs.com/package/pi-cmux) (`cmux-core.ts`):

1. Snapshot existing surfaces via `list-pane-surfaces`
2. `cmux new-split right` (no `--command`)
3. Poll `list-pane-surfaces` until a new surface appears
4. `cmux respawn-pane --surface <id> --command <cmd>` to run the command

This is the same strategy that pi-cmux uses successfully for its `/cmv`, `/cmh`, and `/cmo` split commands.

## Changes

- **`src/adapters/cmux-adapter.ts`** — Rewrote `spawn()` with the multi-step flow. Added `listSurfaceRefs()` and `waitForNewSurface()` private helpers.
- **`src/adapters/cmux-adapter.test.ts`** — Updated spawn tests to verify the new flow (snapshot → split → poll → respawn). Added tests for respawn failure and surface-not-found timeout.

## Testing

All 125 tests pass (13 test files), including the updated cmux adapter tests.


## Closed pull requests (reference)

### #4 — Refactor index.ts to improve model resolution logic  (CLOSED)
- by **eleqtrizit**, opened 2026-02-28, labels: -
- link: https://github.com/burggraf/pi-teams/pull/4

## Summary
- Adds a new `resolve_model` tool to map user-provided model names to valid `provider/model` registry entries.
- Improves model matching with token-aware fuzzy ranking and provider-priority tie-breaking.
- Custom providers take precedence over built-in providers
- Updates `spawn_teammate` to require explicit, fully-qualified models and validates availability in the current model registry.
- Adds a focused test for `getTopModelMatches` (`"qwen 480b"` ranking behavior).
- Bumps package version to `0.8.7`.

## Model discovery change
- Removes shelling out to `pi --list-models` for model discovery.
- Switches to the built-in in-process model registry (`ctx.modelRegistry`) as the source of truth.
- This avoids subprocess overhead/timeouts and keeps model validation aligned with the runtime's actual available models.

## Why
- Prevents ambiguous or invalid model selection at teammate spawn time.
- Gives users a deterministic path (`resolve_model`) to pick valid model IDs before spawning.
- Reduces runtime failures caused by shorthand/alias model names.

## Breaking change
- `spawn_teammate` now requires a `model` argument in `provider/model` format.
- Existing workflows that omitted `model` or used aliases directly will need to call `resolve_model` first.

### #14 — fix: iTerm2 setTitle renames wrong tab + lead agent never polls inbox  (CLOSED)
- by **jonatascastro12**, opened 2026-03-20, labels: -
- link: https://github.com/burggraf/pi-teams/pull/14

## Two bugs fixed

### Bug 1: iTerm2 setTitle renames wrong tab

**Problem:** When using pi-teams inside iTerm2, the setTitle() method in iterm2-adapter.ts renames **whichever tab is currently focused** instead of the specific session where the teammate agent is running.

Since setTitle() is called on session_start (with retries at 500ms, 2s, 5s) and on every turn_start, it continuously overwrites the titles of unrelated iTerm2 tabs.

**Fix:** Added a findOwnSessionId() method that looks up the teammate's own iTerm2 session ID from the team config file (~/.pi/teams/<team>/config.json, stored in tmuxPaneId as iterm_<sessionId>).

- **Teammate with known session ID** → targets that specific session via AppleScript. Result is cached.
- **Teammate without session ID yet** (race condition) → skips the rename; the delayed retries will catch it.
- **Non-teammate process** → falls back to original current session behavior.

### Bug 2: Lead agent never polls inbox

**Problem:** The lead's inbox polling was never set up because teamName was captured as a const at extension load time — before any team exists.

Timeline:
1. Extension loads → teamName = null (no PI_TEAM_NAME, no lead-session.json)
2. session_start fires → if (teamName) is false, setInterval never created
3. User calls team_create → registerLeadSession() writes file, but teamName is still null
4. Teammates send messages to lead → nobody is polling, **lead never sees them**

**Fix:**
- Changed teamName from const to let
- Extracted lead polling into startLeadInboxPolling() with duplicate prevention
- Call it from team_create, create_predefined_team, and session_start (when reconnecting)
- Separated teammate polling (with runtime status writes) from lead polling

## Testing

- All 124 existing tests pass
- Both fixes are applied to the installed package and verified to resolve the issues

### #28 — Add Herdr terminal adapter  (CLOSED)
- by **salemsayed**, opened 2026-07-05, labels: -
- link: https://github.com/burggraf/pi-teams/pull/28

## Summary

Adds Herdr support to pi-teams through a new terminal adapter.

- Detects Herdr-managed panes via `HERDR_ENV`, `HERDR_SOCKET_PATH`, and `HERDR_PANE_ID`.
- Spawns teammates with `herdr agent start`.
- Maps separate-window mode to separate Herdr tabs.
- Resolves live Herdr tab/workspace placement from `herdr pane get $HERDR_PANE_ID` so moved panes do not reuse stale inherited Herdr environment.
- Registers Herdr ahead of tmux/Zellij/etc. because Herdr owns the visible workspace when running inside a Herdr pane.
- Updates user-facing wording from OS-window-only language to separate window/tab surfaces where appropriate.
- Adds adapter and registry-priority tests.

## Validation

Ran in a clean upstream worktree:

```bash
npx --yes vitest@4.0.18 run src/adapters/herdr-adapter.test.ts src/adapters/terminal-registry.test.ts
# 2 files, 17 tests passed

npx --yes vitest@4.0.18 run
# 16 files, 146 tests passed
```

Also ran live Herdr smoke tests against this branch:

- pane mode: spawned a Herdr pane, observed output, verified child `HERDR_PANE_ID` matched the spawned pane and differed from the parent.
- separate-window/tab mode: spawned and moved a teammate into a new Herdr tab with intentionally stale inherited `HERDR_TAB_ID`/`HERDR_WORKSPACE_ID`; verified output and live placement.
- cleanup check: no leftover Herdr smoke agents.
