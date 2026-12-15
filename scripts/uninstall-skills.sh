#!/usr/bin/env bash
set -euo pipefail

# Completely removes human-skills & dumb-grill from all major agent skill directories
# and deletes any local .human-skills state files. Zero trace left behind.
# Usage:
#   ./scripts/uninstall-skills.sh           # remove installed skills & state
#   ./scripts/uninstall-skills.sh --dry-run # preview what would be removed

DRY_RUN=false
if [ "${1:-}" = "--dry-run" ]; then
  DRY_RUN=true
fi

SKILL_NAMES=("human-skills" "dumb-grill")
SKILL_DIRS=(
  "$HOME/.agents/skills"
  "$HOME/.claude/skills"
  "$HOME/.gemini/config/skills"
  "$HOME/.cursor/skills"
  "$PWD/.agents/skills"
  "$PWD/.claude/skills"
  "$PWD/.cursor/skills"
)

removed=0

for dir in "${SKILL_DIRS[@]}"; do
  for name in "${SKILL_NAMES[@]}"; do
    target="$dir/$name"
    if [ -L "$target" ] || [ -e "$target" ]; then
      if $DRY_RUN; then
        echo "[dry-run] would remove $target"
      else
        rm -rf "$target"
        echo "removed $target"
      fi
      removed=$((removed + 1))
    fi
  done
done

# Clean up any local biological state cache
if [ -d "$PWD/.human-skills" ]; then
  if $DRY_RUN; then
    echo "[dry-run] would remove $PWD/.human-skills"
  else
    rm -rf "$PWD/.human-skills"
    echo "removed $PWD/.human-skills"
  fi
  removed=$((removed + 1))
fi

if $DRY_RUN; then
  echo "Dry-run complete ($removed item(s) matched)."
elif [ "$removed" -eq 0 ]; then
  echo "No local human-skills / dumb-grill installations found. Your AI is already 100% pure silicon."
else
  echo "Uninstalled cleanly ($removed item(s) removed). Your AI is 100% back to full silicon IQ."
fi
