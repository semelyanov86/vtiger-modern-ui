# CLAUDE.md

`AGENTS.md` contains the project rules shared by all AI agents (Claude Code, Codex and Cursor).
Edit that file to keep a single authoritative copy. `PRIVATE.md` holds private environment details,
access information and restrictions. It is excluded from Git and included only when present locally.

@AGENTS.md
@PRIVATE.md

---

## Quick reference

**ModernUI** is the public repository for the new interface module for Vtiger 8.4.

1. **Plan and log.** Read `docs/PLAN.md` at the start of the session. At the end, add an anonymized
   log entry and update the stage status. Shared requirements are in `docs/COMMON.md`. The stage
   assignment is in `docs/prompts/NN-*.md`.
2. **Verify changes on the development instance** configured in `.env`. `task crm:link` mounts
   `src/` read-only and `task crm:status` reports its state. Edit the files in this repository,
   outside the CRM installation.
3. **Module platform.** Target Vtiger 8.4 and PHP 8.1–8.5, preserve core files and provide theme
   text in RU/EN/DE.
4. **Keep private details out of Git.** Store them in `PRIVATE.md`. Run `task privacy` before ending
   a session and before committing.
5. Commit and push only at the user's request. Project conversations are in Russian. Write code
   and comments in English.
