# InterviewForge v24 update: notes, own steps and a project journal

## What changed

Real projects drift from the plan, so Enterprise Builder can now record it:

- **Notes** on any ticket, for example a changed port, an error and its fix, or a decision.
- **Own steps** with a title, optional code, a reason and a done tick. They appear below the guided lesson and never change the guided step count.
- **My journal** shows everything in one place, grouped by sprint and ticket, and downloads as a Markdown file. The review checklist download includes the same notes and steps under each sprint.

Notes and steps are private to the account. Administrators cannot read them in InterviewForge. Deleting a project or an account deletes them too.

Limits: 500 notes and steps per project, 8,000 characters for each text or code field.

## Database

One additive migration, `BuilderJournal`, creates the `BuilderEntries` table at startup. Existing data is not changed.

## Upgrade steps

1. Install v23 first if you have not already, and back up `./data`.
2. Copy the files listed in `CHANGED-FILES-v24.txt` over your tree. Keep your own `.env`.
3. Run `docker compose build && docker compose up -d`.
