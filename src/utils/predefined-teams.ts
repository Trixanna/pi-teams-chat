import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { ThinkingLevel } from "./models";
import * as paths from "./paths";

/**
 * Represents an agent definition from a .md file
 */
export interface AgentDefinition {
  name: string;
  description: string;
  tools?: string[];
  model?: string;
  thinking?: ThinkingLevel;
  prompt: string;
  filePath: string;
}

/**
 * Represents a predefined team from teams.yaml
 */
export interface PredefinedTeam {
  name: string;
  agents: string[];
  description?: string;
}

const REQUIRED_TEAM_TOOLS = [
  "send_message",
  "read_inbox",
  "task_list",
  "task_read",
  "task_update",
  "task_submit_plan",
] as const;

/**
 * Agent header schema (issue #1): a team-resolution agent definition must have
 * name + description frontmatter, a non-empty prompt body, and include every
 * required team tool. Returns the list of problems (empty = valid).
 */
export function validateAgentDefinition(agent: AgentDefinition | null | undefined): string[] {
  if (!agent) return ["no frontmatter with a name"];
  const problems: string[] = [];
  if (!agent.description?.trim()) problems.push("missing description");
  if (!agent.prompt?.trim()) problems.push("empty prompt body");
  const tools = new Set(agent.tools ?? []);
  const missing = REQUIRED_TEAM_TOOLS.filter((t) => !tools.has(t));
  if (missing.length > 0) problems.push(`missing required tools: ${missing.join(", ")}`);
  return problems;
}

/**
 * Shipped default agents dir: package `default-agents/` (= ~/.pi/agent/
 * extensions/pi-teams-chat/default-agents/ once installed; the dev repo is
 * symlinked there). Resolved from this module so tests and the loader agree.
 */
export function defaultAgentsDir(): string {
  try {
    return fileURLToPath(new URL("../../default-agents", import.meta.url));
  } catch {
    // Non-ESM context: fall back to the documented installed location.
    return path.join(paths.AGENT_HOME, "extensions", "pi-teams-chat", "default-agents");
  }
}

function expandTilde(p: string): string {
  if (p === "~") return os.homedir();
  if (p.startsWith("~/")) return path.join(os.homedir(), p.slice(2));
  return p;
}

function readGlobalTeamsYamlText(): string | null {
  const p = paths.globalTeamsYamlPath();
  try {
    if (fs.existsSync(p)) return fs.readFileSync(p, "utf-8");
  } catch {
    // ignore unreadable file
  }
  return null;
}

/**
 * User-authored agent definitions: global teams.yaml `agents_dir:` override,
 * else ~/.pi/agent/teams/agents/ (issue #1).
 */
export function getUserAgentsDir(): string {
  const text = readGlobalTeamsYamlText();
  if (text) {
    const parsed = parseTeamsYamlDetailed(text);
    if (parsed.agentsDir) {
      return expandTilde(parsed.agentsDir.trim()).replace(/\/+$/, "");
    }
  }
  return paths.USER_AGENTS_DIR;
}

/**
 * Parse frontmatter from a markdown file
 */
export function parseAgentFrontmatter(content: string, filePath: string): AgentDefinition | null {
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!frontmatterMatch) {
    return null;
  }

  const frontmatterStr = frontmatterMatch[1];
  const prompt = frontmatterMatch[2].trim();
  const frontmatter: Record<string, string> = {};

  // Parse YAML-like frontmatter (simple key: value format)
  for (const line of frontmatterStr.split("\n")) {
    const colonIndex = line.indexOf(":");
    if (colonIndex > 0) {
      const key = line.slice(0, colonIndex).trim();
      const value = line.slice(colonIndex + 1).trim();
      frontmatter[key] = value;
    }
  }

  const name = frontmatter.name;
  if (!name) {
    return null;
  }

  const description = frontmatter.description || "";
  
  // Parse tools: bracket list `tools: [a, b]`, or comma/space-separated bare list
  let tools: string[] | undefined;
  if (frontmatter.tools) {
    tools = frontmatter.tools
      .replace(/^\[/, "")
      .replace(/\]$/, "")
      .split(/[\s,]+/)
      .map(t => t.trim())
      .filter(t => t);
  }

  const thinking = frontmatter.thinking as AgentDefinition["thinking"];
  const model = frontmatter.model || undefined; // blank = team default / current active model

  return {
    name,
    description,
    tools,
    model,
    thinking,
    prompt,
    filePath,
  };
}

/**
 * Discover agent definitions from a directory
 */
export function discoverAgents(dir: string): AgentDefinition[] {
  const agents: AgentDefinition[] = [];

  if (!fs.existsSync(dir)) {
    return agents;
  }

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isFile() && entry.name.endsWith(".md")) {
      const content = fs.readFileSync(fullPath, "utf-8");
      const agent = parseAgentFrontmatter(content, fullPath);
      if (agent) {
        agents.push(agent);
      }
    } else if (entry.isDirectory()) {
      // Check for SKILL.md style (agent-name/SKILL.md)
      const skillPath = path.join(fullPath, "SKILL.md");
      if (fs.existsSync(skillPath)) {
        const content = fs.readFileSync(skillPath, "utf-8");
        const agent = parseAgentFrontmatter(content, skillPath);
        if (agent) {
          agents.push(agent);
        }
      }
    }
  }

  return agents;
}

/**
 * Parse teams.yaml content into PredefinedTeam array
 */
export function parseTeamsYaml(content: string): PredefinedTeam[] {
  return parseTeamsYamlDetailed(content).teams;
}

/**
 * Parse teams.yaml capturing teams plus the optional global `agents_dir:` key.
 */
export function parseTeamsYamlDetailed(content: string): { teams: PredefinedTeam[]; agentsDir?: string } {
  const teams: PredefinedTeam[] = [];
  const lines = content.split("\n");
  let currentTeam: PredefinedTeam | null = null;
  let agentsDir: string | undefined;

  for (const line of lines) {
    // Skip empty lines and comments
    if (!line.trim() || line.trim().startsWith("#")) {
      continue;
    }

    // Global optional agents_dir override (issue #1): `agents_dir: <path>`
    const agentsDirMatch = line.match(/^agents_dir:\s*(.+)$/);
    if (agentsDirMatch) {
      agentsDir = agentsDirMatch[1].trim();
      continue;
    }

    // Check for team definition (no leading spaces, ends with colon)
    if (!line.startsWith(" ") && !line.startsWith("\t") && line.endsWith(":")) {
      // Save previous team
      if (currentTeam && currentTeam.agents.length > 0) {
        teams.push(currentTeam);
      }
      currentTeam = {
        name: line.slice(0, -1).trim(),
        agents: [],
      };
    } else if (currentTeam && (line.startsWith("  ") || line.startsWith("\t"))) {
      // Agent entry (indented line starting with -)
      const agentMatch = line.match(/^\s*-\s*(.+)$/);
      if (agentMatch) {
        currentTeam.agents.push(agentMatch[1].trim());
      }
    }
  }

  // Save last team
  if (currentTeam && currentTeam.agents.length > 0) {
    teams.push(currentTeam);
  }

  return { teams, agentsDir };
}

/**
 * Discover predefined teams from teams.yaml files
 */
export function discoverTeams(dir: string): PredefinedTeam[] {
  const teamsPath = path.join(dir, "teams.yaml");
  
  if (!fs.existsSync(teamsPath)) {
    return [];
  }

  try {
    const content = fs.readFileSync(teamsPath, "utf-8");
    return parseTeamsYaml(content);
  } catch {
    return [];
  }
}

/**
 * Get all agent definitions from all locations
 * Priority: project-local > global
 */
export function getAllAgentDefinitions(projectDir?: string): AgentDefinition[] {
  const agents: AgentDefinition[] = [];
  const seenNames = new Set<string>();

  // User-authored agents: teams.yaml agents_dir override (or canonical user dir),
  // then the legacy global agents dir during transition; then project-local;
  // shipped defaults come last so user definitions override them (issue #1).
  for (const globalDir of [getUserAgentsDir(), paths.LEGACY_GLOBAL_AGENTS_DIR]) {
    for (const agent of discoverAgents(globalDir)) {
      if (!seenNames.has(agent.name)) {
        seenNames.add(agent.name);
        agents.push(agent);
      }
    }
  }

  // Project-local agent definitions
  if (projectDir) {
    const projectAgentsDir = path.join(projectDir, ".pi", "agents");
    for (const agent of discoverAgents(projectAgentsDir)) {
      if (!seenNames.has(agent.name)) {
        seenNames.add(agent.name);
        agents.push(agent);
      } else {
        // Override global with project-local
        const idx = agents.findIndex(a => a.name === agent.name);
        if (idx >= 0) {
          agents[idx] = agent;
        }
      }
    }
  }

  // Shipped defaults last: user definitions override them (issue #1)
  for (const agent of discoverAgents(defaultAgentsDir())) {
    if (!seenNames.has(agent.name)) {
      seenNames.add(agent.name);
      agents.push(agent);
    }
  }

  return agents;
}

/**
 * Resolve one agent definition by name, enforcing the header schema (issue #1).
 * Throws a clear error naming the file when the schema is violated.
 */
export function getAgentDefinition(name: string, projectDir?: string): AgentDefinition | undefined {
  const found = getAllAgentDefinitions(projectDir).find((a) => a.name === name);
  if (!found) return undefined;
  const problems = validateAgentDefinition(found);
  if (problems.length > 0) {
    throw new Error(`Invalid agent definition "${name}" (${found.filePath}): ${problems.join("; ")}`);
  }
  return found;
}

/**
 * Get all predefined teams from all locations
 * Priority: project-local > global
 */
export function getAllPredefinedTeams(projectDir?: string): PredefinedTeam[] {
  const teams: PredefinedTeam[] = [];
  const seenNames = new Set<string>();

  // Global teams: canonical ~/.pi/agent/teams/teams.yaml (issue #1) — the resolver
  // copy-migrates legacy ~/.pi/teams.yaml / ~/.pi/agent/teams.yaml on first read.
  const globalTeamsPath = paths.globalTeamsYamlPath();
  if (fs.existsSync(globalTeamsPath)) {
    try {
      for (const team of parseTeamsYaml(fs.readFileSync(globalTeamsPath, "utf-8"))) {
        if (!seenNames.has(team.name)) {
          seenNames.add(team.name);
          teams.push(team);
        }
      }
    } catch {
      // Skip malformed global teams.yaml
    }
  }

  // Project-local teams
  if (projectDir) {
    const projectDirPath = path.join(projectDir, ".pi");
    for (const team of discoverTeams(projectDirPath)) {
      if (!seenNames.has(team.name)) {
        seenNames.add(team.name);
        teams.push(team);
      } else {
        // Override global with project-local
        const idx = teams.findIndex(t => t.name === team.name);
        if (idx >= 0) {
          teams[idx] = team;
        }
      }
    }
  }

  return teams;
}

/**
 * Get a specific predefined team by name
 */
export function getPredefinedTeam(name: string, projectDir?: string): PredefinedTeam | undefined {
  const teams = getAllPredefinedTeams(projectDir);
  return teams.find(t => t.name === name);
}

/**
 * Options for saving a team as a template
 */
export interface SaveTeamTemplateOptions {
  templateName: string;
  description?: string;
  scope: "user" | "project";
  projectDir?: string;
}

/**
 * Result of saving a team as a template
 */
export interface SaveTeamTemplateResult {
  templateName: string;
  agentsDir: string;
  teamsYamlPath: string;
  savedAgents: Array<{
    name: string;
    path: string;
    existed: boolean;
  }>;
  templateExisted: boolean;
}

/**
 * Generate markdown content for an agent definition file
 */
export function generateAgentMarkdown(agent: {
  name: string;
  description?: string;
  tools?: string[];
  model?: string;
  thinking?: ThinkingLevel;
  prompt?: string;
}): string {
  const lines: string[] = ["---"];
  lines.push(`name: ${agent.name}`);
  if (agent.description) {
    lines.push(`description: ${agent.description}`);
  }
  if (agent.tools && agent.tools.length > 0) {
    lines.push(`tools: ${agent.tools.join(", ")}`);
  }
  if (agent.model) {
    lines.push(`model: ${agent.model}`);
  }
  if (agent.thinking) {
    lines.push(`thinking: ${agent.thinking}`);
  }
  lines.push("---");
  lines.push("");
  if (agent.prompt) {
    lines.push(agent.prompt);
  }
  return lines.join("\n");
}

/**
 * Generate teams.yaml content by adding a new team template
 */
export function generateTeamsYamlWithTemplate(
  existingContent: string,
  templateName: string,
  agentNames: string[],
  description?: string
): string {
  // Check if template already exists
  const lines = existingContent.split("\n");
  let templateExists = false;
  let templateStartLine = -1;

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === `${templateName}:`) {
      templateExists = true;
      templateStartLine = i;
      break;
    }
  }

  if (templateExists) {
    // Replace existing template - find where it ends
    let templateEndLine = templateStartLine + 1;
    while (templateEndLine < lines.length && (lines[templateEndLine].startsWith("  ") || lines[templateEndLine].startsWith("\t"))) {
      templateEndLine++;
    }
    // Remove old template lines
    lines.splice(templateStartLine, templateEndLine - templateStartLine);
  }

  // Build new template entry
  const templateLines: string[] = [];
  if (description) {
    templateLines.push(`# ${description}`);
  }
  templateLines.push(`${templateName}:`);
  for (const agentName of agentNames) {
    templateLines.push(`  - ${agentName}`);
  }
  templateLines.push("");

  // Find insertion point (at the end or after existing content)
  let insertIndex = lines.length;
  
  // Remove trailing empty lines to find actual end
  while (insertIndex > 0 && lines[insertIndex - 1].trim() === "") {
    insertIndex--;
  }

  // Insert new template
  lines.splice(insertIndex, 0, ...templateLines);

  return lines.join("\n");
}

/**
 * Save a team configuration as a reusable template.
 * Creates agent definition files and updates teams.yaml.
 */
export function saveTeamTemplate(
  teamConfig: {
    name: string;
    description?: string;
    members: Array<{
      name: string;
      agentType: string;
      model?: string;
      thinking?: ThinkingLevel;
      prompt?: string;
    }>;
    defaultModel?: string;
  },
  options: SaveTeamTemplateOptions
): SaveTeamTemplateResult {
  // Determine output paths based on scope
  const agentsDir = options.scope === "project"
    ? path.join(options.projectDir || process.cwd(), ".pi", "agents")
    : paths.USER_AGENTS_DIR;

  const teamsYamlPath = options.scope === "project"
    ? path.join(options.projectDir || process.cwd(), ".pi", "teams.yaml")
    : paths.TEAMS_YAML;

  // Ensure agents directory exists
  if (!fs.existsSync(agentsDir)) {
    fs.mkdirSync(agentsDir, { recursive: true });
  }

  // Filter to only teammates (not the lead)
  const teammates = teamConfig.members.filter(m => m.agentType === "teammate");
  const agentNames: string[] = [];
  const savedAgents: SaveTeamTemplateResult["savedAgents"] = [];

  // Save each teammate as an agent definition
  for (const member of teammates) {
    const agentFileName = `${member.name}.md`;
    const agentPath = path.join(agentsDir, agentFileName);
    const existed = fs.existsSync(agentPath);

    // Use the model from the member, or fall back to the team's default model
    const model = member.model || teamConfig.defaultModel;

    const content = generateAgentMarkdown({
      name: member.name,
      description: `Agent from team '${teamConfig.name}'`,
      model,
      thinking: member.thinking,
      prompt: member.prompt,
    });

    fs.writeFileSync(agentPath, content);
    agentNames.push(member.name);
    savedAgents.push({ name: member.name, path: agentPath, existed });
  }

  // Update teams.yaml (user scope: seed from canonical path — the resolver copies
  // legacy content over on first read, so we never rewrite the legacy file)
  let teamsContent = "";
  if (options.scope === "project" && fs.existsSync(teamsYamlPath)) {
    teamsContent = fs.readFileSync(teamsYamlPath, "utf-8");
  } else if (options.scope === "user") {
    const existing = paths.globalTeamsYamlPath();
    if (fs.existsSync(existing)) teamsContent = fs.readFileSync(existing, "utf-8");
  }

  // Check if template already exists
  const templateExisted = teamsContent.includes(`${options.templateName}:`);

  // Generate updated teams.yaml content
  const updatedContent = generateTeamsYamlWithTemplate(
    teamsContent,
    options.templateName,
    agentNames,
    options.description || teamConfig.description
  );

  fs.writeFileSync(teamsYamlPath, updatedContent);

  return {
    templateName: options.templateName,
    agentsDir,
    teamsYamlPath,
    savedAgents,
    templateExisted,
  };
}

/**
 * List all runtime team configurations from ~/.pi/agent/teams/instances/
 */
export function listRuntimeTeams(): Array<{
  name: string;
  description?: string;
  memberCount: number;
  createdAt?: number;
}> {
  const teamsDir = paths.TEAM_INSTANCES;

  if (!fs.existsSync(teamsDir)) {
    return [];
  }

  const teams: Array<{
    name: string;
    description?: string;
    memberCount: number;
    createdAt?: number;
  }> = [];

  for (const entry of fs.readdirSync(teamsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;

    const configPath = paths.configPath(entry.name);
    if (!fs.existsSync(configPath)) continue;

    try {
      const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      teams.push({
        name: config.name || entry.name,
        description: config.description,
        memberCount: (config.members || []).filter((m: any) => m.agentType === "teammate").length,
        createdAt: config.createdAt,
      });
    } catch {
      // Skip invalid config files
    }
  }

  return teams;
}