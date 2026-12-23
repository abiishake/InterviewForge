# InterviewForge v22 update: Enterprise Builder polish

## What changed

- **Administrator password removed from the repository.** `appsettings.json` and `.env.example` no longer contain a password. A new database now needs `Admin__Password` (12+ characters) to be set; existing databases start as before.
- **Rename and delete projects** from the Enterprise Builder list. Deleting removes only the saved progress, never local source code.
- **Sprint names** replace the internal V11-V21 labels in lessons and on screen.
- **Syntax colouring** for lesson code, sharing the highlighter used by question answers.
- **CI checks lesson lengths** against the progress limits in `BuilderService.cs`.

Lesson step order and counts are unchanged, so saved progress still applies. There is no database migration.

## Change an exposed password

The old value stays in Git history. If any running copy used it, sign in there and change it under Account. Changing the configuration does not change the password of an existing administrator.

## Upgrade steps

1. Install both v11 updates (`UPDATE-v11.md` and `UPDATE-v11-builder.md`), v12 and v21 first if you have not already, and back up `./data`.
2. Copy the files listed in `CHANGED-FILES-v22.txt` over your tree. Keep your own `.env`.
3. Run `docker compose build && docker compose up -d`.
