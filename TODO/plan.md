# pi-teams-chat — Implementation Plan (file layout unification + rename sweep, refs #1)

> **Executor note:** tasks are self-contained with exact paths and acceptance
> criteria. Work in order; every task ends with a commit. Do not ask before
> starting — the Decisions section records every design choice already made.

**Project:** `/mnt/pie/SyncthingAuto/Programming/Agentic-Coding/pi-teams-chat`
**Repo:** `origin = https://github.com/Trixanna/pi-teams-chat.git` (GitHub, token-embedded remote already set; push `origin main` — NOT Gitea)
**Tracking:** GitHub issue #1 (spec of record, verbatim doc posted)
**Goal:** Move all runtime state under `~/.pi/agent/teams/`, ship default agents, enforce the agent header schema, sweep every `pi-teams` reference to `pi-teams-chat`, and migrate this machine's install.
**Architecture:** `src/utils/paths.ts` is the single source of path constants; runtime state lives under `~/.pi/agent/teams/` (`tasks/`, `instances/`, `inbox/`, `teams.yaml`, `agents/`); extension code ships in `default-agents/` + `skills/` inside the package; dual-read transition (new path first, old-path fallback + deprecation warning).
**Tech Stack:** TypeScript, vitest (`npm test`). No new dependencies. Do NOT touch vendored/third-party code. Upstream attribution note kept in README.

---

## Current state (verified 2026-12-15)

- `main` at `03c2922` — all 6 upstream PRs merged (#18,#20,#21,#22,#26,#27), 170/170 tests pass, working tree clean.
- `package.json` `name` is still `pi-teams`; `src/utils/paths.ts` has `TEAMS_DIR=~/.pi/teams`, `TASKS_DIR=~/.pi/tasks` (verified lines 6–7).
- Sweep hits for old paths/literals found in: `src/utils/predefined-teams.ts`, `src/utils/predefined-teams.test.ts`, `src/utils/model-resolution.ts` (pi settings paths — keep, they are pi's own settings, not team state), `src/utils/model-resolution.test.ts`, `extensions/index.ts`.
- `skills/teams.md` references nonexistent `task_get` (1 hit).
- No `TODO/` dir existed; issue #1 posted with the full design doc.
- Pre-existing (out of scope): `tsc --noEmit` TypeBox `[Kind]` errors in `extensions/index.ts` — present upstream before any of our merges.

## Decisions (adopted — do not ask, proceed with these)

1. Dual-read transition: read new path first, fall back to old path, warn once per session (doc "Backward Compatibility"); writes ALWAYS go to the new path. Implemented as copy-on-encounter (legacy content is copied once into the canonical location, then the canonical path always wins) — compliant with the doc's rules (new-first, never write old, warn once) and prevents split-state mid-transition. (rejected: hard cutover — data loss risk for unmigrated installs)
2. Work directly on `main`, commit per task, push at phase gates. (rejected: feature branch — solo maintainer, tests gate each task)
3. This round includes migrating the live machine: the 4 `mv` moves, wrapper dir rename, wrapper `lib/paths.ts` update, and extension dir rename. (rejected: repo-only — user explicitly chose "Repo + install migration")
4. Shipped default agents omit the `model:` field so they inherit the team default / current model (PR #21 requires fully-qualified `provider/model`; hardcoding `claude-sonnet-4` would fail validation on installs without that provider). (rejected: ship example models — breaks validation per PR #21)
5. Wrapper dir `~/.pi/agent/extensions/pi-teams-coordinator` is renamed to `pi-teams-chat` per the doc's migration script; its code stays a separate installed extension (merging it into the repo is out of scope).
6. `task_save_snapshot`/`list_snapshots`/`tasks_restore`/`restore_team` help strings are regenerated to match the new constants exactly (fixes the current contradiction).
7. Upstream `burggraf/pi-teams` gets one attribution note in README; all `npm:pi-teams` install refs dropped.

## Executor steering (standing conventions)

1. One commit per task, locally (`feat(scope): short description`), referencing issue #1 (`Refs #1`).
2. Push `main` at each phase gate + once at the end — the remote is GitHub; the authenticated URL is already set on `origin` (token embedded). Never echo the token.
3. Check off each task's checkbox in `TODO/plan.md` as you finish it (commit the check-off with the task's changes).
4. Tests: write/extend the failing test first in the matching `*.test.ts`, then make it pass. A task is not done until its Gate passes.
5. Update docs in the same task that changes behavior.
6. If blocked, write under `## Blockers`, finish what you can, stop, report `TASK INCOMPLETE: <reason>`.
7. Scope: only the files listed below. Do not fix the pre-existing `tsc` errors, do not port further upstream changes.
8. When finished, say clearly: `PLAN COMPLETE` or `TASK INCOMPLETE: <reason>`.

## Progress

- [x] 1.1 Paths module: new constants + dual-read resolver + deprecation warning
- [x] 1.2 tasks.ts + tests moved to `~/.pi/agent/teams/tasks/` (no code change needed — builders centralized in paths.ts; canonical-path assertions live in paths.test.ts)
- [x] 1.3 messaging.ts + tests → `instances/{team}/inboxes/` + shared `inbox/` (inboxPath derives from teamDir → canonical instances path; shared `inbox/` gets constant + ensureDirs — repo code never touches it, it belongs to the installed wrapper)
- [x] 1.4 predefined-teams.ts: teams.yaml + agents_dir location, fallback reads (global yaml via paths.globalTeamsYamlPath copy-on-encounter; user agent defs → USER_AGENTS_DIR, legacy dir still discovered; format parsing unchanged until 4.1)
- [x] 1.5 Full literal sweep + shutdown-wipe target = `instances/{team}` only (invariant test) (findLeadTeam + cleanup + shutdown now target TEAM_INSTANCES; shutdown no longer wipes tasks/ — snapshots+state survive for restore_team; wipe-target invariant asserted in paths.test.ts; zero old literals left outside paths.ts)
- [x] 2.1 package.json rename + repo refs (name/repo/image → Trixanna/pi-teams-chat; default-agents added to files[]; publish-to-npm.sh deleted — fork not on npm per doc)
- [x] 2.2 Tool help strings regenerated to match code (cleanup_agent_sessions + list_runtime_teams descs updated in 1.5; save-as-template scope desc updated; model config file renamed to ~/.pi/pi-teams-chat.json with copy-on-encounter legacy fallback — snapshot/restore help strings live in the wrapper, Phase 5)
- [x] 2.3 Name sweep: README / docs / skills / spawn-prompt strings / code comments / test fixtures (20 files; npm install ref replaced with git-clone + symlink install; CHANGELOG + docs/plans/ + docs/*-research* excluded as historical upstream artifacts — renaming would falsify history)
- [x] 3.1 Spawn system prompt documents task + instance paths (teammate first-turn prompt now states tasks/ + instances/ locations + tool preference, verbatim from doc)
- [x] 3.2 skills/teams.md File Layout section + `task_get` fix (doc's File Layout table added verbatim; task_get -> task_read)
- [x] 4.1 teams.yaml groupings + `agents_dir` + default-agents fallback resolution (parseTeamsYamlDetailed captures agents_dir; getUserAgentsDir override; discovery order user > legacy > project > shipped defaults; tools parser now handles YAML bracket lists)
- [x] 4.2 Agent header schema validation (validateAgentDefinition + REQUIRED_TEAM_TOOLS; enforced in getAgentDefinition — spawn + create_predefined_team fail fast with file + missing pieces; negative tests added)
- [x] 4.3 Ship 7 default agents (`default-agents/*.md`) (scout/planner/builder/reviewer/documenter/tester/browser; required team tools + role tools; no model field per Decision 4; schema-clean test)
- [x] 4.4 README: File Layout + End-User Migration (verbatim script) + caveats (File Layout table, verbatim mv script, 3 caveats, shipped-defaults table + teams.yaml agents_dir format)
- [x] 5.1 Live-machine install migration (mv script + wrapper + extension dir) (4 state strays moved to ~/.pi/agent/teams/; wrapper dir renamed pi-teams-coordinator -> pi-teams-chat with paths.ts + watchdog.py + tool strings + agents-dir reader + identity strings repointed, version.json/package.json renamed; legacy scanners in maintenance.ts keep old-layout purpose with fixed docstrings; snapshot readers dual-scan legacy ~/.pi/tasks; upstream npm pi-teams backed up to /tmp/pi-teams-upstream-backup-0.9.14 and replaced by symlink node_modules/pi-teams-chat -> this repo; user team-manager skill name refs updated; restart pi required to load)
- [x] 6.1 Final verification + push (npm test 183/183 green; repo old-literal gate clean; wrapper paths.ts grep 0; ls gate shows teams.yaml tasks inbox instances agents; old strays gone; name gate only historical-doc hits; pushed)

## Phase 1 — State moves to `~/.pi/agent/teams/` (dual-read)

**Gate:** `npm test` all green + `grep -rn '"\.pi", *"\(teams\|tasks\|inbox\)"' src extensions` returns no non-constant literals (except pi's own settings paths in model-resolution).

### Task 1.1: Paths module
**Objective:** Centralize every on-disk location in `src/utils/paths.ts`.
**Files:** Modify `src/utils/paths.ts`; Create `src/utils/paths.test.ts`.
**Steps:** Add `AGENT_HOME=~/.pi/agent`, `TEAMS_DOMAIN=~/.pi/agent/teams`, `TEAMS_TASKS=…/teams/tasks`, `TEAM_INSTANCES=…/teams/instances`, `TEAMS_INBOX=…/teams/inbox`, `TEAMS_YAML=…/teams/teams.yaml`, `USER_AGENTS_DIR=…/teams/agents`. Add `resolveNewOrFallback(newPath, oldPath, kind)` helper: exists(new)→new; else exists(old)→warn-once (module-level flag, message includes the exact mv script) →old; else →new (create parent). Old constants become aliases for the fallback helper only.
**Verify:** `npm test`; new test asserts resolution order (new > old+warn > new-as-canonical).

### Task 1.2: tasks.ts
**Objective:** Task files, snapshots (`{team}-snapshot.json`), state backups (`{team}-state.json`) under `~/.pi/agent/teams/tasks/`.
**Files:** Modify `src/utils/tasks.ts`; Extend `src/utils/tasks.test.ts`.
**Steps:** `taskDir()` → `TEAMS_TASKS/{team}` via resolver (old: `~/.pi/tasks/{team}`); snapshot/state paths likewise. Writes use new path only.
**Verify:** `npm test` (incl. updated `taskDir` assertions).

### Task 1.3: messaging.ts
**Objective:** Inboxes at `~/.pi/agent/teams/instances/{team}/inboxes/`, shared dir `~/.pi/agent/teams/inbox/`.
**Files:** Modify `src/utils/messaging.ts`; Extend `src/utils/messaging.test.ts`.
**Steps:** `inboxPath()` → `TEAM_INSTANCES/{team}/inboxes/{agent}.json` (old: `~/.pi/teams/{team}/inboxes/…`); shared-inbox dir → `TEAMS_INBOX` (old `~/.pi/inbox/`). Reads via resolver, writes to new.
**Verify:** `npm test`.

### Task 1.4: predefined-teams.ts locations
**Objective:** Read `teams.yaml` from `~/.pi/agent/teams/teams.yaml` with fallback to `~/.pi/teams.yaml`; project-local `.pi/teams.yaml` honored as before.
**Files:** Modify `src/utils/predefined-teams.ts`; Extend `src/utils/predefined-teams.test.ts`.
**Steps:** Global config path via `TEAMS_YAML` resolver; keep project-local precedence order unchanged. No format changes yet (Task 4.1).
**Verify:** `npm test`.

### Task 1.5: Literal sweep + shutdown invariant
**Objective:** Zero leaked old paths; `team_shutdown` wipes `~/.pi/agent/teams/instances/{team}/` only.
**Files:** Modify `extensions/index.ts` (cleanup/restore/wipe paths), any file grep finds; Extend tests for the wipe target.
**Steps:** Grep `src extensions skills` for `pi/teams|pi/tasks|pi/inbox|"\.pi"` literals; replace each with a constant or correct doc string. Find the shutdown wipe implementation and point it at `TEAM_INSTANCES/{team}`; write a test asserting snapshots/state (in `TEAMS_TASKS`) are outside the wiped dir.
**Verify:** `npm test` + `grep -rnE '~/.pi/(teams|tasks|inbox)|"\.pi", *"(teams|tasks|inbox)"' src extensions` → only paths.ts aliases remain.

## Phase 2 — Rename sweep `pi-teams` → `pi-teams-chat`

**Gate:** `npm test` + `grep -rniE 'pi-teams[^-]' src extensions skills package.json README.md --include='*'` shows only upstream-attribution/`pi-teams-chat` hits. Historical artifacts (CHANGELOG.md, docs/plans/*, docs/*-research*) are exempt from the sweep — they document upstream history.

### Task 2.1: package.json
**Steps:** `name` → `pi-teams-chat`; update `repository` to the fork; drop `npm:pi-teams` install refs; keep upstream attribution comment.
**Verify:** `npm test` + `python3 -c "import json;print(json.load(open('package.json'))['name'])"` → `pi-teams-chat`.

### Task 2.2: Tool help strings
**Steps:** Regenerate help text for `task_save_snapshot` (`~/.pi/agent/teams/instances/{team}/tasks.json` contract string), `list_snapshots`/`tasks_restore`/`restore_team` (`~/.pi/agent/teams/tasks/`) so advertised paths match constants exactly.
**Verify:** `npm test` + grep advertised paths == constants.

### Task 2.3: Name sweep docs + prompts
**Steps:** Sweep README/CHANGELOG/skills/teams.md/spawn-prompt strings/watchdog references: `pi-teams` → `pi-teams-chat`; add upstream attribution note (README, 1 line).
**Verify:** grep per Gate above.

## Phase 3 — Documented layout for agents (Change B)

**Gate:** `npm test` + `grep -c 'agent/teams/tasks' skills/teams.md extensions/index.ts` ≥ 1 each.

### Task 3.1: Spawn system prompt
**Steps:** In `extensions/index.ts` `before_agent_start` prompt add the doc's 3 lines (task files at `~/.pi/agent/teams/tasks/{teamName}/`, instance state at `…/instances/{teamName}/`, use task tools).
**Verify:** `npm test` (prompt assertions in `src/utils/hooks.test.ts` if present; else grep).

### Task 3.2: skills/teams.md
**Steps:** Add "File Layout" section (doc's table verbatim, adjusted to installed names); fix `task_get` → `task_read`.
**Verify:** grep `task_get` → 0 hits.

## Phase 4 — teams.yaml format, default agents, schema (Changes C/D/E)

**Gate:** `npm test` + `ls default-agents` shows 7 files + README migration section present.

### Task 4.1: teams.yaml parsing + resolution order
**Steps:** Support `agents_dir:` key (default `~/.pi/agent/teams/agents/`); groupings list agent names resolving to `{agents_dir}/{name}.md` with fallback to package `default-agents/{name}.md` (user overrides shipped). Keep project-local `.pi/teams.yaml` alongside global.
**Files:** `src/utils/predefined-teams.ts` + tests.

### Task 4.2: Schema validation
**Steps:** Validate on load: `name` + `description` present; markdown body non-empty (prompt); required tools ⊆ `tools`: `send_message, read_inbox, task_list, task_read, task_update, task_submit_plan`. Failure = clear error naming file + missing piece.
**Verify:** new negative tests (missing field, missing required tool, empty body).

### Task 4.3: Default agents
**Steps:** Create `default-agents/{scout,planner,builder,reviewer,documenter,tester,browser}.md` with frontmatter (name/description/tools incl. all required; NO model field; thinking: medium) + role prompt bodies per the doc's table.
**Verify:** all 7 pass Task 4.2's validator (covered in tests).

### Task 4.4: README
**Steps:** Add File Layout tree + "End-User Migration" section (verbatim mv script + both caveats + npm:pi-teams uninstall note); update install path refs to `~/.pi/agent/extensions/pi-teams-chat/`.
**Verify:** grep README for the script lines.

## Phase 5 — Live-machine install migration

**Gate:** `ls ~/.pi/agent/teams` shows `teams.yaml tasks inbox instances agents` (as applicable) and old dirs gone; wrapper updated.

### Task 5.1: Migrate this machine
**Steps:** 1) Verify on-disk state first (`ls ~/.pi/teams ~/.pi/tasks ~/.pi/teams.yaml ~/.pi/inbox ~/.pi/agent/extensions/pi-teams-coordinator`); 2) run the doc's mv script (idempotent guards: skip if source missing); 3) rename wrapper dir → `pi-teams-chat`; 4) update wrapper `lib/paths.ts` constants to `~/.pi/agent/teams` equivalents; 5) rename/move the installed extension dir to `~/.pi/agent/extensions/pi-teams-chat/` if the installed copy is separate from this repo.
**Verify:** `ls` checks + `grep -c 'pi/teams\|pi/tasks' wrapper/lib/paths.ts` → 0. Commit wrapper-adjacent notes to plan file only (wrapper is outside the repo).

## Phase 6 — Final verification

### Task 6.1: Verification + push
**Steps:** `npm test` (all green); full grep Gates from Phases 1–2; push `origin main`; tick remaining checkboxes; report final commit hash + gate results.
**Verify:** `git status` clean, `git log origin/main -1` == local HEAD.

## Verification (definition of done)

- `npm test` → all pass (≥170 tests, plus new layout/schema tests).
- No old-path literals outside `src/utils/paths.ts` fallback aliases.
- `package.json` name = `pi-teams-chat`; README documents layout + migration.
- Shutdown invariant test proves snapshots/state survive `team_shutdown`.
- This machine's install migrated; wrapper + extension at new paths.

## Deferred (parked — do NOT build now)

- `pi-teams-chat migrate` CLI command (doc: optional convenience, not required for v1).
- Fixing pre-existing `tsc --noEmit` TypeBox errors in `extensions/index.ts` (separate round).
- Hard-error end of the dual-read transition period (after 2 releases).
- Porting the remaining open upstream issues (#12 PowerShell, #19 --no-schedule, #24 herdr support — #26 already covers most of #24, #25 peer-deps migration).

## Blockers

- Observed once during Task 1.1 (first full-suite run): a single unrelated failure in the concurrency-test family, unreproduced across 3 consecutive full-suite runs — pre-existing flake, not introduced by the layout change.
- Doc §3's `task_save_snapshot` / `list_snapshots` / `tasks_restore` / `restore_team` help strings live in the installed wrapper extension (~/.pi/agent/extensions/…), NOT in this repo — their regeneration moves to Phase 5 (wrapper update). Repo-side Task 2.2 covers only path strings this repo advertises (cleanup_agent_sessions, list_runtime_teams descriptions).
