import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import * as paths from "./paths";

// Fixture root under tmpdir — never the real ~/.pi
const fixtureRoot = path.join(os.tmpdir(), `pi-teams-chat-paths-test-${process.pid}`);

function fixture(rel: string, content?: string) {
  const p = path.join(fixtureRoot, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  if (content !== undefined) fs.writeFileSync(p, content);
  else fs.mkdirSync(p, { recursive: true });
  return p;
}

afterEach(() => {
  vi.restoreAllMocks();
  if (fs.existsSync(fixtureRoot)) fs.rmSync(fixtureRoot, { recursive: true });
});

describe("paths — pi.dev hierarchy constants", () => {
  it("canonical paths all live under ~/.pi/agent/teams/", () => {
    expect(paths.AGENT_HOME).toBe(path.join(paths.PI_DIR, "agent"));
    expect(paths.TEAMS_DOMAIN).toBe(path.join(paths.AGENT_HOME, "teams"));
    expect(paths.TEAMS_TASKS).toBe(path.join(paths.TEAMS_DOMAIN, "tasks"));
    expect(paths.TEAM_INSTANCES).toBe(path.join(paths.TEAMS_DOMAIN, "instances"));
    expect(paths.TEAMS_INBOX).toBe(path.join(paths.TEAMS_DOMAIN, "inbox"));
    expect(paths.TEAMS_YAML).toBe(path.join(paths.TEAMS_DOMAIN, "teams.yaml"));
    expect(paths.USER_AGENTS_DIR).toBe(path.join(paths.TEAMS_DOMAIN, "agents"));
  });

  it("path builders return canonical new-layout paths", () => {
    // Pure path math — no filesystem access, safe against the real home dir.
    expect(paths.taskDir("frontend-team")).toBe(path.join(paths.TEAMS_TASKS, "frontend-team"));
    expect(paths.teamDir("frontend-team")).toBe(path.join(paths.TEAM_INSTANCES, "frontend-team"));
    expect(paths.snapshotPath("frontend-team")).toBe(path.join(paths.TEAMS_TASKS, "frontend-team-snapshot.json"));
    expect(paths.statePath("frontend-team")).toBe(path.join(paths.TEAMS_TASKS, "frontend-team-state.json"));
    expect(paths.configPath("frontend-team")).toBe(path.join(paths.TEAM_INSTANCES, "frontend-team", "config.json"));
    expect(paths.inboxPath("frontend-team", "agent-a")).toBe(
      path.join(paths.TEAM_INSTANCES, "frontend-team", "inboxes", "agent-a.json")
    );
  });

  it("snapshots and state backups stay OUTSIDE the instances/ wipe target", () => {
    // Shutdown-survival invariant (issue #1): wipe target is instances/{team}/ only.
    const wipeTarget = paths.teamDir("frontend-team");
    expect(paths.snapshotPath("frontend-team").startsWith(wipeTarget)).toBe(false);
    expect(paths.statePath("frontend-team").startsWith(wipeTarget)).toBe(false);
    expect(paths.taskDir("frontend-team").startsWith(wipeTarget)).toBe(false);
  });
});

describe("paths — resolveMoved copy-on-encounter", () => {
  it("returns the canonical path when it already exists", () => {
    const newPath = fixture("canonical/data.txt", "new");
    expect(paths.resolveMoved(newPath, path.join(fixtureRoot, "legacy-missing"), "task files")).toBe(newPath);
    expect(fs.readFileSync(newPath, "utf-8")).toBe("new");
  });

  it("copies legacy content over and warns once when only legacy exists", () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const legacyDir = fixture("legacy-team-dir", undefined) + path.sep;
    fs.mkdirSync(legacyDir, { recursive: true });
    fs.writeFileSync(path.join(legacyDir, "1.json"), '{"id":"1"}');
    const newPath = path.join(fixtureRoot, "canonical-team", "tasks");

    const resolved = paths.resolveMoved(newPath, legacyDir, "task files");

    expect(resolved).toBe(newPath);
    expect(fs.readFileSync(path.join(newPath, "1.json"), "utf-8")).toBe('{"id":"1"}');
    // Warned exactly once with the migration hint
    expect(errSpy).toHaveBeenCalledTimes(1);
    expect(errSpy.mock.calls[0][0]).toContain("End-User Migration");

    // Second resolution with another legacy path: canonical now wins, no second warning
    paths.resolveMoved(path.join(fixtureRoot, "other", "data.json"), path.join(fixtureRoot, "legacy2.json"), "task snapshot");
    expect(errSpy).toHaveBeenCalledTimes(1);
  });

  it("copies a single legacy file", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const legacyFile = fixture("legacy-snap.json", '{"x":1}');
    const newPath = path.join(fixtureRoot, "canonical-root", "t-snapshot.json");
    expect(fs.existsSync(newPath)).toBe(false);
    expect(paths.resolveMoved(newPath, legacyFile, "task snapshot")).toBe(newPath);
    expect(fs.readFileSync(newPath, "utf-8")).toBe('{"x":1}');
  });

  it("returns the canonical path when neither exists (fresh install)", () => {
    const newPath = path.join(fixtureRoot, "fresh", "data");
    expect(paths.resolveMoved(newPath, path.join(fixtureRoot, "nope"), "team instance state")).toBe(newPath);
    expect(fs.existsSync(newPath)).toBe(false); // no eager creation by the resolver
  });
});

describe("seedGlobalTeamsYaml (fresh-install seeding)", () => {
  it("copies shipped teams.yaml to an empty target", () => {
    const shipped = fixture("pkg/teams.yaml", "teams:\n  - name: dev\n    agents: [scout]\n");
    const target = path.join(fixtureRoot, "home/teams/teams.yaml");
    expect(paths.seedGlobalTeamsYaml(shipped, target)).toBe(true);
    expect(fs.readFileSync(target, "utf-8")).toContain("name: dev");
  });

  it("never overwrites an existing target (copy-on-encounter)", () => {
    const target = fixture("home2/teams/teams.yaml", "teams: []\n");
    const shipped = fixture("pkg2/teams.yaml", "teams:\n  - name: dev\n");
    expect(paths.seedGlobalTeamsYaml(shipped, target)).toBe(false);
    expect(fs.readFileSync(target, "utf-8")).toBe("teams: []\n");
  });

  it("is a no-op when the shipped file is missing (best-effort)", () => {
    const target = path.join(fixtureRoot, "home3/teams/teams.yaml");
    expect(paths.seedGlobalTeamsYaml(path.join(fixtureRoot, "missing.yaml"), target)).toBe(false);
    expect(fs.existsSync(target)).toBe(false);
  });
});
