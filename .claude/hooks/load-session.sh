#!/bin/sh
# SessionStart hook: load this session's state file or, for a new session, the list
# of open sessions in Pending.md. Files are named YYYY-MM-DD-NNN-short-title.md.
dir="${CLAUDE_PROJECT_DIR:-.}/.claude/sessions"
id=$(jq -r '.session_id // empty' 2>/dev/null)
sh "$(dirname "$0")/build-pending.sh"

own=""
[ -n "$id" ] && own=$(grep -lx "session_id: $id" "$dir"/*.md 2>/dev/null | head -n 1)

if [ -n "$own" ]; then
  echo "This session already has a state file: .claude/sessions/$(basename "$own"). Keep updating it."
  echo "If the state disagrees with the files in the repository, the files win."
  echo
  cat "$own"
  exit 0
fi

latest=$(ls "$dir" 2>/dev/null |
  grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{3}-.+\.md$' | sort -t- -k4,4n | tail -n 1)
n=$(echo "$latest" | cut -d- -f4 | sed 's/^0*//')
echo "New session, number $(printf '%03d' $((${n:-0} + 1))). Once a goal is set, look for a match among the open sessions below, as .claude/skills/save/SKILL.md describes."
echo
if [ -f "$dir/Pending.md" ]; then cat "$dir/Pending.md"; else echo "No open sessions."; fi
