---
name: save-state
description: Save the session's decisions, alternatives, work done, corrections, open questions and next steps to a numbered file in .claude/sessions/, so a future session can start from it. Use when the user asks to save state, wrap up or hand off, and after a decision, a correction or a finished piece of work that a future session would need.
---

# Save state

Write this session's file in `.claude/sessions/`. Its reader is a future session
that has not seen this conversation, so every entry must make sense on its own.

## File

One file per session, named like the ADRs: `YYYY-MM-DD-NNN-short-title.md`, for
example `2026-12-20-001-adr-review-and-domain-rules.md`.

- The date is the day the session started. `NNN` is the session number: the highest
  existing number plus one, never reused.
- The title says what the session was about. If the focus changes, rename the file
  and update `title`, but keep the date and number.

Front matter:

```yaml
---
id: SESSION-NNN
title: Short title of the session
date: YYYY-MM-DD       # day the session started
updated: YYYY-MM-DD    # day of the last update
session_id: <value of $CLAUDE_CODE_SESSION_ID>
tags: []
---
```

## Steps

1. Find this session's file: the one whose `session_id` matches
   `$CLAUDE_CODE_SESSION_ID`. Also run `git status --short` and
   `git log --oneline -5`.
2. If there is none, create it with the next number. Only the latest file is loaded
   when a session starts, so carry over everything from the previous one that still
   applies: decisions, open questions, to-dos, agreements and pitfalls.
3. If there is one, merge into it instead of only appending: rewrite what changed,
   remove what is no longer true, and move answered questions to Decisions. Do not
   edit the files of other sessions.
4. Check each claim against the files or the conversation. Mark anything not
   verified as such.
5. Tell the user in one line what was updated.

## Sections

Leave out any section with nothing to say.

- **Next step** — the single most useful thing to do first, specific enough to
  start on.
- **Current state** — what exists and works, what is in progress, what is not
  committed.
- **Decisions** — what was decided, why, and whether the user decided it or it is
  an assumption they have not confirmed.
- **Alternatives considered** — options rejected or still in play, and why.
- **Corrections** — what was wrong, what is right, and how to avoid repeating it.
- **Open questions** — what is waiting for the user and blocks the current work,
  with the options and any recommendation. Checkbox list.
- **Postponed** — topics raised but set aside because they are unrelated or only
  loosely related to the current work, to be picked up later. Checkbox list.
- **To do** — remaining work, in order. Checkbox list.
- **Working agreements** — how the user wants to work.
- **Pitfalls** — things that failed or were surprising.
- **Done in this session** — what was completed. Not carried over to the next file.

These are a starting point, not a limit. Add a section for anything else that
would save a future session time, such as key files, useful commands, external
constraints or terminology.

## Rules

- In checkbox lists, write open items as `- [ ]` and tick them `- [x]` when they
  are done or answered. Ticked items are not carried over to the next file; a
  decision they produced goes to Decisions.

- Link to the file that holds the detail (an ADR, a domain document, code)
  instead of copying it. If the two disagree, that file wins.
- Do not refer to chat point numbers without saying what the point was: the
  numbering does not carry over to a new session.
- Use exact dates, never "today" or "yesterday".
- Never write secrets, credentials or personal data.
- Keep the file under 8,000 characters. When it grows past that, shorten the oldest
  and least useful entries first.
