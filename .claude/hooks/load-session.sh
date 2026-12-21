#!/bin/sh
# SessionStart hook: load this session's state file or, for a new session, the
# most recent one. Files are named YYYY-MM-DD-NNN-short-title.md.
dir="${CLAUDE_PROJECT_DIR:-.}/.claude/sessions"
id=$(jq -r '.session_id // empty' 2>/dev/null)

latest=$(ls "$dir" 2>/dev/null |
  grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{3}-.+\.md$' | sort -t- -k4,4n | tail -n 1)
[ -n "$latest" ] || exit 0

own=""
[ -n "$id" ] && own=$(grep -lx "session_id: $id" "$dir"/*.md 2>/dev/null | head -n 1)

if [ -n "$own" ]; then
  file=$own
  echo "This session already has a state file: .claude/sessions/$(basename "$own"). Keep updating it."
else
  file="$dir/$latest"
  n=$(echo "$latest" | cut -d- -f4 | sed 's/^0*//')
  echo "State left by the previous session, .claude/sessions/$latest. Use it as the starting point and do not edit it. This session is number $(printf '%03d' $((${n:-0} + 1)))."
fi
echo "If the state disagrees with the files in the repository, the files win."
echo
cat "$file"
