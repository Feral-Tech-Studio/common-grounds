---
name: save
description: Save the session's state, ultra concise, to .claude/sessions/ so a future session can resume the work. Run at the end of every turn.
---

# Save

Write an ultra-concise state file that a future session, which has not seen this
conversation, can resume from.

## File

`.claude/sessions/YYYY-MM-DD-NNN-short-title.md`: the date the session started, and
`NNN` the highest existing number plus one. Find this session's file by `session_id`;
if there is one, update it in place. If there is none, create it.

```yaml
---
id: SESSION-NNN
title: Short title
date: YYYY-MM-DD
updated: YYYY-MM-DD
session_id: <$CLAUDE_CODE_SESSION_ID>
goals:                      # one line each; [] until set
  - One line
status: open                # open | closed
closed: YYYY-MM-DD          # only when closed
closed_by: user             # only when closed: user | prompt | restored
restored_into: SESSION-NNN  # only when closed_by is restored
---
```

`closed_by`: `user` the user closed it unasked; `prompt` Claude asked and the user
agreed; `restored` another session took over its work.

## Goal

- Add a goal when the user declares one or when Claude can infer it; add, change or
  drop goals as the work changes. Keep only the current goals, no history.
- Each time a goal is added or changed, look for matches in
  [Pending.md](../../sessions/Pending.md). Read each likely match to confirm, then
  list the confirmed ones to the user and ask which to restore; they may pick several.
- Restore: copy each chosen file's open items and goals into this file, and close it
  with `closed_by: restored` and `restored_into`.

## Closing

- Close when the user confirms. When the goals are met and nothing is pending, ask the
  user whether to close; never close without their yes.
- Add one task to commit each logical change.
- When working on a branch, add a task to open a pull request for it.
- No reopening: a closed file stays closed. New work after closing starts a new file,
  numbered as usual.

## Pending.md

`.claude/sessions/Pending.md` lists every `open` session. It is **generated** by
[build-pending.sh](../../hooks/build-pending.sh) from each file's `title`, `status`
and `goals`, after every turn (Stop hook) and at session start. Never edit it: keep
the headers right instead.

## Sections

One line per item, keeping its Q/D/T ID. Fragments, key words in bold. Leave out
empty sections.

- **Resume**: next step, branch, uncommitted work, key files.
- **Decisions**: `D1 …`
- **Open questions**: `- [ ] Q1 …`
- **Tasks**: `- [ ] T1 …` / `- [x] T2 …`
- **Corrections**: what was wrong → what is right.
- **Queue**: points not yet presented, in order: `- [ ] …`. Remove each once shown.

## Rules

- Each line must make sense without the chat.
- Link to files instead of copying them.
- Exact dates. No secrets.
- At most 2,000 characters.
- Do not mention the save in the reply.
