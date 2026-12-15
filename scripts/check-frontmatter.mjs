#!/usr/bin/env node
/**
 * check-frontmatter.mjs — Zero-dependency validator for Agent Skills (SKILL.md)
 * Inspired by mattpocock/skills/scripts/check-frontmatter.mjs.
 * Checks:
 *   1. Valid YAML frontmatter block on every skills/**\/SKILL.md
 *   2. Strict agentskills.io constraints (name format, folder match, description <= 1024)
 *   3. Unquoted YAML colon/indicator hazards that break strict YAML parsers
 *   4. Presence of agents/openai.yaml for Codex compatibility
 *   5. Broken relative markdown links inside SKILL.md
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

function* findSkillFiles(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* findSkillFiles(full);
    else if (entry.name === "SKILL.md") yield full;
  }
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

function stripQuotes(val) {
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    return val.slice(1, -1);
  }
  return val;
}

const failures = [];
let checked = 0;

for (const file of findSkillFiles(join(root, "skills"))) {
  checked++;
  const where = relative(root, file);
  const skillDir = dirname(file);
  const folderName = basename(skillDir);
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

  const openaiYaml = join(skillDir, "agents", "openai.yaml");
  if (!existsSync(openaiYaml)) {
    failures.push(`${where}: missing agents/openai.yaml for Codex compatibility`);
  }

  // Validate relative markdown links in SKILL.md body
  const body = fmMatch[2];
  for (const linkMatch of body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const target = linkMatch[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const cleanTarget = target.split("#")[0];
    if (!existsSync(resolve(skillDir, cleanTarget))) {
      failures.push(`${where}: broken relative link "${target}"`);
    }
  }
}

if (checked === 0) {
  failures.push("No SKILL.md files found under skills/");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} validation error(s).`);
  process.exit(1);
}

console.log(`Validated ${checked} skill(s): frontmatter, Codex metadata, and local links all pass.`);
