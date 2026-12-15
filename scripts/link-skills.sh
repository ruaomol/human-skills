#!/usr/bin/env bash
set -euo pipefail

# Links human-skills into local skill directories used by all major AI agents:
#   - ~/.agents/skills        (OpenAI Codex, Antigravity, Cursor, Copilot, OpenCode, OpenClaw)
#   - ~/.claude/skills        (Claude Code)
#   - ~/.gemini/config/skills (Google Antigravity / Gemini CLI global)

REPO="$(cd "$(dirname "$0")/.." && pwd)"
DESTS=(
  "$HOME/.agents/skills"
  "$HOME/.claude/skills"
  "$HOME/.gemini/config/skills"
)

names=()
srcs=()
while IFS= read -r -d '' skill_md; do
  src="$(dirname "$skill_md")"
  names+=("$(basename "$src")")
  srcs+=("$src")
done < <(find "$REPO/skills" -name SKILL.md -not -path '*/node_modules/*' -print0)

for DEST in "${DESTS[@]}"; do
  mkdir -p "$DEST"
  for i in "${!names[@]}"; do
    name="${names[$i]}"
    src="${srcs[$i]}"
    target="$DEST/$name"

    if [ -e "$target" ] && [ ! -L "$target" ]; then
      rm -rf "$target"
    fi

    ln -sfn "$src" "$target"
    echo "linked $name -> $src ($DEST)"
  done
done
