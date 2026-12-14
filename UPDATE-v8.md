# InterviewForge v8 update: interview-round content pack

Adds 79 questions in four new sections, covering the interview rounds the knowledge base was thin on.

## What changed

| New section | Questions | File in `data/question-bank/` |
|---|---|---|
| Behavioral & Leadership | 25 | `behavioral-leadership.md` |
| System Design Case Studies | 12 | `system-design-cases.md` |
| SQL Exercises | 20 | `sql-exercises.md` |
| Code Reading & Debugging | 22 | `code-reading.md` |

- **SQL exercises** include a setup script you can paste into SQL Server and the expected result. The first SQL block of each answer is a runnable solution. One exercise uses `GENERATE_SERIES` in its answer and one in its setup, which need SQL Server 2022 or later.
- **Sample behavioral answers** are outlines with invented facts. Replace them with your own.
- **Question lists** (topics, search, plan, notes, dashboard) now show only the first paragraph of a question, so questions that contain code stay readable.
- **New `prose` code fence** for sample answers: plain text that wraps instead of scrolling sideways.
- The existing `sql` and `behavioral` topics are now pinned in `classification-overrides.json`, so the new sections do not pull them in. No existing question changes its text or topic.

## Upgrade steps

1. Back up `./data` as usual.
2. Copy the files listed in `CHANGED-FILES-v8.txt` over your tree.
3. Run `docker compose build && docker compose up -d`. The import runs at startup and adds the new questions. There is no database migration.

An active plan does not pick up the new sections by itself. Edit or regenerate it to include them.
