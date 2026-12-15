# pi-teams-chat — Implementation Plan (per-agent model picker at team creation)

> **Executor note:** tasks are self-contained with exact paths and acceptance
> criteria. Work in order; every task ends with a commit. Do not ask before
> starting — the Decisions section records every design choice already made.

**Project:** `/mnt/pie/SyncthingAuto/Programming/Agentic-Coding/pi-teams-chat`
**Repo:** `origin` = github.com/Trixanna/pi-teams-chat (push `git push origin main` — this fork's remote is GitHub, not Gitea)
**Goal:** let the user pick a model per agent at team creation (conversational picker + `agent_models` param), producing a reusable defined team.
**Architecture:**
- Resolution chain per agent stays: `agent_models[name]` (new, top priority) → `agentDef.model` → `defaultModel` (params.default_model || current active) → `config.defaultModel`.
- The lead collects picks conversationally via `ask_user` + `list_available_models`, passes them in one `create_predefined_team` call, then `saveTeamTemplate` persists the team for reuse (already exists — no new persistence).
- No extension-side interactive UI: pi extensions have no blocking-prompt API inside tool calls (rejected alternative: TUI wizard — fights the harness).

**Tech Stack:** TypeScript (existing patterns only). No new dependencies. No test harness for `extensions/index.ts` wiring (repo convention) — validation reuses the tested `requireQualifiedKnownModel`.

---

## Current state (verified 2026-12-15)

- `extensions/index.ts` `create_predefined_team` (~line 1117): per-agent resolution at ~1166–1169: `agentModel = requireQualifiedKnownModel(agentDef.model, ...)` → `chosenModel = agentModel || defaultModel || config.defaultModel`; no per-agent override from the caller.
- `requireQualifiedKnownModel` (line 104) returns `undefined` for blank/unset input — blank entries inherit correctly.
- Shipped `default-agents/*.md` carry blank `model:` + teaching comment (commit `9a6ad7a`); README documents field format.
- `saveTeamTemplate` persists runtime teams as reusable `teams.yaml` + agent files (pre-existing).
- Tests: 184 passing; no test file covers extension tool wiring.

## Decisions (adopted — do not ask, proceed with these)

1. Picker = conversational lead workflow + `agent_models` map param; NO extension-side TUI wizard (rejected: pi tool calls cannot block on user input).
2. Unknown `agent_models` key (agent not in the team grouping) fails fast with the key named (consistent with schema fail-fast).
3. Blank/empty entry in `agent_models` = inherit (validated to `undefined` by `requireQualifiedKnownModel`).
4. Docs teach the workflow in README + `skills/teams.md`; tool description updated in the same task.

## Executor steering (standing conventions)

1. One commit per task, locally; push `origin main` at the phase gate and at the end.
2. Tick each task's checkbox in `TODO/plan.md` as you finish it.
3. Tests: utils changes get tests; tool wiring follows repo convention (no index.ts harness) — note as known limitation.
4. Update docs in the same task that changes behavior.
5. If blocked, write under `## Blockers`, finish what you can, stop, report.
6. When finished: `PLAN COMPLETE` or `TASK INCOMPLETE: <reason>`.

## Progress

- [ ] 1.1 `create_predefined_team` gains `agent_models` per-agent override (validation + resolution)
- [x] 1.2 Docs: conversational picker workflow + param reference (README "Choosing Models at Team Creation" + inherit chain + example; skills/teams.md "Model Selection at Team Creation"; tool description updated in 1.1)

## Phase 1 — Model picker

**Gate:** `npm test` all green; `grep -n 'agent_models' extensions/index.ts` shows schema + validation + resolution; docs sections present; pushed.

### Task 1.1: agent_models param
**Objective:** caller passes per-agent model overrides; each entry is validated and takes priority over the agent file's model.
**Files:** Modify: `extensions/index.ts` (~1117 tool registration schema, ~1166 resolution).
**Steps:**
1. Schema: optional record `agent_models` (string agentName → fully qualified model string), description teaching the format (`provider/model-id` from `list_available_models`) and that unset/blank inherits.
2. Before the spawn loop: fail fast on keys not in `predefinedTeam.agents`, naming the key and the team.
3. Per agent in the loop: `override = requireQualifiedKnownModel(params.agent_models?.[agentName], availableModels, "agent_models[\"<name>\"]")`; `chosenModel = override || agentModel || defaultModel || config.defaultModel`.
**Verify:** `npm test` (184 green, no regressions); read-through of the resolution chain.

### Task 1.2: Docs — picker workflow
**Objective:** end users know both paths: conversational picker and direct param.
**Files:** Modify: `README.md` (predefined-teams section), `skills/teams.md` (workflow section), `extensions/index.ts` tool description.
**Steps:**
1. README: new subsection "Choosing models at team creation" — inherit chain, conversational flow (lead asks per agent via ask_user, passes `agent_models`, persists with `saveTeamTemplate`), param example.
2. `skills/teams.md`: short "Model selection at team creation" workflow for the lead.
3. Tool description: mention `agent_models` overrides agent-file models, must be fully qualified.
**Verify:** `grep -c 'agent_models' README.md skills/teams.md extensions/index.ts` ≥ expected; `npm test` green.

## Verification (definition of done)

- `npm test` all green.
- Override chain verified by read-through: agent_models → agent file → default_model → current active.
- Docs present in README + skills + tool description; pushed to origin.

## Deferred (parked — do NOT build now)

- Extension-side interactive TUI picker (fights pi's tool-call API; revisit only if pi ships an interactive-prompt API).
- `pi-teams-chat migrate` CLI command (doc: optional convenience).
- Model-picker persistence beyond saveTeamTemplate (already sufficient).

## Blockers
