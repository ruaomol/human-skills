#!/usr/bin/env node
/**
 * check-frontmatter.mjs — Zero-dependency validator for Agent Skills (SKILL.md)
 * Inspired by mattpocock/skills conventions.
 * Checks:
 *   1. Valid YAML frontmatter block on every skills/<name>/SKILL.md
 *   2. Strict agentskills.io constraints (name format, folder match, description <= 1024)
 *   3. Unquoted YAML colon/indicator hazards that break strict YAML parsers
 *   4. Presence of agents/openai.yaml AND strict sync between disable-model-invocation and allow_implicit_invocation
 *   5. Broken relative links AND zero orphaned .md files inside any skill folder
 *   6. Zero cross-skill ../other-skill/SKILL.md links inside user-invoked skills
 *   7. Zero em-dashes (—) in SKILL.md prose
 *   8. Sync between skills/* directories and .claude-plugin/plugin.json
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

function* findFiles(dir, predicate) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* findFiles(full, predicate);
    else if (predicate(entry.name, full)) yield full;
  }
}

function stripQuotes(val) {
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    return val.slice(1, -1);
  }
  return val;
}

function parseSimpleYamlFrontmatter(block) {
  const result = {};
  const errors = [];
  const lines = block.split(/\r?\n/);
  let currentMapKey = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;

    if (/^\s+/.test(line)) {
      if (!currentMapKey) {
        errors.push(`Line ${i + 1}: unexpected indentation`);
        continue;
      }
      const nestedMatch = line.trim().match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
      if (!nestedMatch) {
        errors.push(`Line ${i + 1}: invalid nested YAML entry`);
        continue;
      }
      if (typeof result[currentMapKey] !== "object" || result[currentMapKey] === null) {
        result[currentMapKey] = {};
      }
      result[currentMapKey][nestedMatch[1]] = stripQuotes(nestedMatch[2]);
      continue;
    }

    const match = line.match(/^([a-zA-Z0-9_-]+):(.*)$/);
    if (!match) {
      errors.push(`Line ${i + 1}: invalid YAML key-value line`);
      continue;
    }

    const key = match[1];
    const rawVal = match[2].trim();

    if (key in result) {
      errors.push(`Duplicate YAML key \`${key}\``);
      continue;
    }

    if (rawVal === "") {
      currentMapKey = key;
      result[key] = {};
      continue;
    }

    currentMapKey = null;
    const isQuoted =
      (rawVal.startsWith('"') && rawVal.endsWith('"')) ||
      (rawVal.startsWith("'") && rawVal.endsWith("'"));

    if (!isQuoted && rawVal.includes(": ")) {
      errors.push(`Key \`${key}\` contains unquoted ": " — wrap value in quotes`);
    }
    result[key] = stripQuotes(rawVal);
  }

  return { data: result, errors };
}

const failures = [];
const discoveredSkills = [];

for (const file of findFiles(join(root, "skills"), (name) => name === "SKILL.md")) {
  const where = relative(root, file);
  const skillDir = dirname(file);
  const folderName = basename(skillDir);
  discoveredSkills.push(`./skills/${folderName}`);
  const content = readFileSync(file, "utf8");

  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!fmMatch) {
    failures.push(`${where}: missing YAML frontmatter block`);
    continue;
  }

  const { data, errors } = parseSimpleYamlFrontmatter(fmMatch[1]);
  for (const err of errors) failures.push(`${where}: ${err}`);

  if (typeof data.name !== "string" || !data.name.trim()) {
    failures.push(`${where}: missing \`name\``);
  } else {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.name) || data.name.length > 64) {
      failures.push(`${where}: invalid \`name\` "${data.name}" (lowercase alphanumeric + hyphens, <=64 chars)`);
    }
    if (data.name !== folderName) {
      failures.push(`${where}: \`name\` "${data.name}" does not match folder name "${folderName}"`);
    }
  }

  if (typeof data.description !== "string" || !data.description.trim()) {
    failures.push(`${where}: missing \`description\``);
  } else if (data.description.length > 1024) {
    failures.push(`${where}: \`description\` exceeds 1024 chars (${data.description.length})`);
  }

  const isUserInvoked = String(data["disable-model-invocation"]).toLowerCase() === "true";

  const openaiYamlPath = join(skillDir, "agents", "openai.yaml");
  if (!existsSync(openaiYamlPath)) {
    failures.push(`${where}: missing agents/openai.yaml for Codex compatibility`);
  } else {
    const openaiRaw = readFileSync(openaiYamlPath, "utf8");
    const hasImplicitFalse = /allow_implicit_invocation:\s*false\b/.test(openaiRaw);
    if (isUserInvoked !== hasImplicitFalse) {
      failures.push(
        `${where}: invocation mismatch between SKILL.md (disable-model-invocation=${isUserInvoked}) and agents/openai.yaml (allow_implicit_invocation: false is ${hasImplicitFalse})`
      );
    }
  }

  const body = fmMatch[2];
  if (content.includes("—")) {
    failures.push(`${where}: contains em-dash (—); rewrite with commas, colons, periods, or parentheses`);
  }

  // Validate relative markdown links and collect reachable sibling markdown docs
  const linkedFiles = new Set();
  for (const linkMatch of body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const target = linkMatch[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const cleanTarget = target.split("#")[0];
    const resolvedTarget = resolve(skillDir, cleanTarget);
    if (!existsSync(resolvedTarget)) {
      failures.push(`${where}: broken relative link "${target}"`);
    } else {
      linkedFiles.add(resolvedTarget);
      if (isUserInvoked && !resolvedTarget.startsWith(skillDir + "/") && resolvedTarget.endsWith("SKILL.md")) {
        failures.push(`${where}: user-invoked skill must not cross-link sibling SKILL.md ("${target}")`);
      }
    }
  }

  // Ensure zero orphaned .md files inside the skill folder
  for (const mdFile of findFiles(skillDir, (name) => name.endsWith(".md"))) {
    if (mdFile === file) continue;
    if (!linkedFiles.has(mdFile)) {
      failures.push(`${where}: orphaned markdown file "${relative(skillDir, mdFile)}" is not linked from SKILL.md`);
    }
  }
}

if (discoveredSkills.length === 0) {
  failures.push("No SKILL.md files found under skills/");
}

// Verify .claude-plugin/plugin.json skills array stays strictly in sync with skills/*
const pluginJsonPath = join(root, ".claude-plugin", "plugin.json");
if (existsSync(pluginJsonPath)) {
  const pluginJson = JSON.parse(readFileSync(pluginJsonPath, "utf8"));
  const declared = new Set(pluginJson.skills || []);
  for (const s of discoveredSkills) {
    if (!declared.has(s)) {
      failures.push(`.claude-plugin/plugin.json: missing skill entry "${s}"`);
    }
  }
  for (const s of declared) {
    if (!discoveredSkills.includes(s)) {
      failures.push(`.claude-plugin/plugin.json: stale skill entry "${s}"`);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} validation error(s).`);
  process.exit(1);
}

console.log(
  `Validated ${discoveredSkills.length} skill(s): frontmatter, invocation sync, plugin manifest, links, orphan-check, and prose style all pass.`
);
