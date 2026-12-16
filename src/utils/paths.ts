import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

// pi.dev hierarchy: all pi-teams-chat runtime state lives under ~/.pi/agent/teams/ (issue #1).
// Extension code ships/installs at ~/.pi/agent/extensions/pi-teams-chat/.
export const PI_DIR = path.join(os.homedir(), ".pi");
export const AGENT_HOME = path.join(PI_DIR, "agent");
export const TEAMS_DOMAIN = path.join(AGENT_HOME, "teams");
export const TEAMS_TASKS = path.join(TEAMS_DOMAIN, "tasks");
export const TEAM_INSTANCES = path.join(TEAMS_DOMAIN, "instances");
export const TEAMS_INBOX = path.join(TEAMS_DOMAIN, "inbox");
export const TEAMS_YAML = path.join(TEAMS_DOMAIN, "teams.yaml");
export const USER_AGENTS_DIR = path.join(TEAMS_DOMAIN, "agents");

// Legacy locations from the pre-unification layout. Never written to; only read
// once per resource (copy-on-encounter) during the transition period. Remove
// these constants + the resolver after the transition (see TODO/plan.md).
export const LEGACY_TEAMS_DIR = path.join(PI_DIR, "teams");
export const LEGACY_TASKS_DIR = path.join(PI_DIR, "tasks");
export const LEGACY_TEAMS_YAML = path.join(PI_DIR, "teams.yaml");
export const LEGACY_TEAMS_YAML_AGENT = path.join(AGENT_HOME, "teams.yaml");
export const LEGACY_INBOX_DIR = path.join(PI_DIR, "inbox");
// Old home of user-authored agent definitions (shared with pi's own global agents dir).
export const LEGACY_GLOBAL_AGENTS_DIR = path.join(AGENT_HOME, "agents");

let legacyWarned = false;
function warnLegacy(kind: string, legacyPath: string) {
  if (legacyWarned) return;
  legacyWarned = true;
  console.error(
    `[pi-teams-chat] Found ${kind} at legacy location "${legacyPath}".\n` +
    `[pi-teams-chat] Migrate once, then restart pi (see README "End-User Migration"):\n` +
    `[pi-teams-chat]   mv ~/.pi/teams.yaml ~/.pi/agent/teams/teams.yaml\n` +
    `[pi-teams-chat]   mv ~/.pi/tasks ~/.pi/agent/teams/tasks\n` +
    `[pi-teams-chat]   mv ~/.pi/teams ~/.pi/agent/teams/instances\n` +
    `[pi-teams-chat]   mv ~/.pi/inbox ~/.pi/agent/teams/inbox`
  );
}

function copyLegacyInto(newPath: string, legacyPath: string, kind: string) {
  if (!fs.existsSync(legacyPath)) return;
  fs.mkdirSync(path.dirname(newPath), { recursive: true });
  if (fs.statSync(legacyPath).isDirectory()) {
    fs.cpSync(legacyPath, newPath, { recursive: true, force: false, errorOnExist: false });
  } else {
    fs.cpSync(legacyPath, newPath, { force: false, errorOnExist: false });
  }
  warnLegacy(kind, legacyPath);
}

/**
 * Resolve a moved resource: canonical path wins if it exists; otherwise pull the
 * legacy content over once and warn. Writes always land on the canonical path —
 * the legacy location is never written.
 */
export function resolveMoved(newPath: string, legacyPath: string, kind: string): string {
  if (fs.existsSync(newPath)) return newPath;
  copyLegacyInto(newPath, legacyPath, kind);
  return newPath;
}

export function ensureDirs() {
  for (const dir of [PI_DIR, AGENT_HOME, TEAMS_DOMAIN, TEAMS_TASKS, TEAM_INSTANCES, TEAMS_INBOX, USER_AGENTS_DIR]) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
}

export function sanitizeName(name: string): string {
  // Allow only alphanumeric characters, hyphens, and underscores.
  if (/[^a-zA-Z0-9_-]/.test(name)) {
    throw new Error(`Invalid name: "${name}". Only alphanumeric characters, hyphens, and underscores are allowed.`);
  }
  return name;
}

// Per-team LIVE runtime state (config, inboxes, runtime, lead-session) under
// instances/ — the only subtree team_shutdown/cleanup may wipe (issue #1).
export function teamDir(teamName: string) {
  return resolveMoved(
    path.join(TEAM_INSTANCES, sanitizeName(teamName)),
    path.join(LEGACY_TEAMS_DIR, sanitizeName(teamName)),
    "team instance state"
  );
}

export function taskDir(teamName: string) {
  return resolveMoved(
    path.join(TEAMS_TASKS, sanitizeName(teamName)),
    path.join(LEGACY_TASKS_DIR, sanitizeName(teamName)),
    "task files"
  );
}

// Snapshots and state backups live in TEAMS_TASKS, OUTSIDE the instances/ wipe
// target, so they survive team_shutdown — same property the old
// ~/.pi/tasks/ split accidentally provided, now intentional (issue #1).
export function snapshotPath(teamName: string) {
  return resolveMoved(
    path.join(TEAMS_TASKS, `${sanitizeName(teamName)}-snapshot.json`),
    path.join(LEGACY_TASKS_DIR, `${sanitizeName(teamName)}-snapshot.json`),
    "task snapshot"
  );
}

export function statePath(teamName: string) {
  return resolveMoved(
    path.join(TEAMS_TASKS, `${sanitizeName(teamName)}-state.json`),
    path.join(LEGACY_TASKS_DIR, `${sanitizeName(teamName)}-state.json`),
    "team state backup"
  );
}

export function inboxPath(teamName: string, agentName: string) {
  return path.join(teamDir(teamName), "inboxes", `${sanitizeName(agentName)}.json`);
}

export function runtimeStatusPath(teamName: string, agentName: string) {
  return path.join(teamDir(teamName), "runtime", `${sanitizeName(agentName)}.json`);
}

export function configPath(teamName: string) {
  return path.join(teamDir(teamName), "config.json");
}

export function leadSessionPath(teamName: string) {
  return path.join(teamDir(teamName), "lead-session.json");
}

// Copy the package's shipped default teams.yaml into an empty target (copy-on-encounter:
// never overwrites an existing file). Best-effort — seeding must never break listing/creation.
export function seedGlobalTeamsYaml(shippedPath: string, targetPath: string): boolean {
  if (fs.existsSync(targetPath)) return false;
  if (!fs.existsSync(shippedPath)) return false;
  try {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.cpSync(shippedPath, targetPath, { force: false, errorOnExist: false });
    return true;
  } catch {
    return false;
  }
}

function resolveShippedTeamsYaml(): string | null {
  try {
    const p = fileURLToPath(new URL("../../teams.yaml", import.meta.url));
    return fs.existsSync(p) ? p : null;
  } catch {
    return null;
  }
}

// Global predefined-teams config: canonical location, falling back to the two
// legacy homes the old code honored (~/.pi/teams.yaml, then ~/.pi/agent/teams.yaml).
// Project-local .pi/teams.yaml is handled by predefined-teams.ts alongside this.
export function globalTeamsYamlPath(): string {
  if (fs.existsSync(TEAMS_YAML)) return TEAMS_YAML;
  if (fs.existsSync(LEGACY_TEAMS_YAML)) {
    copyLegacyInto(TEAMS_YAML, LEGACY_TEAMS_YAML, "teams.yaml");
    return TEAMS_YAML;
  }
  if (fs.existsSync(LEGACY_TEAMS_YAML_AGENT)) {
    copyLegacyInto(TEAMS_YAML, LEGACY_TEAMS_YAML_AGENT, "teams.yaml");
    return TEAMS_YAML;
  }
  // Fresh install with no legacy home: seed the package's shipped defaults so
  // list_predefined_teams/create_predefined_team work out of the box. Legacy
  // migration wins over seeding (checked above), so user templates are preserved.
  const shipped = resolveShippedTeamsYaml();
  if (shipped) seedGlobalTeamsYaml(shipped, TEAMS_YAML);
  return TEAMS_YAML;
}
