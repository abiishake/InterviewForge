# InterviewForge v10 update: answer completeness pass

No questions were added or removed, and no existing answer text was deleted. This update only adds detail where an answer was vague or left out part of what the question asks.

## What changed

- **39 production-incident answers in the original bank** (`dotnet_10_year_interview_question_bank.md`). They were two short lines, *Cause* and *Correction*. Each now also has:
  - **What happens**, with concrete values.
  - **Fixed code** or a safer design.
- **81 short conceptual answers in the original bank** now include a worked example, code, a comparison table or concrete numbers. Examples:
  - middleware order
  - keyset pagination SQL
  - parameter sniffing
  - IHttpClientFactory
  - rate limiting and bulkheads
  - Managed Identity
  - Dockerfile
  - AKS rollout checklist
  - IIS hosting
  - RAG and MCP
  - Kafka vs RabbitMQ vs Service Bus
- **SQL lab answers** (120 in `labs-sqlite.md` and `sqlite-reporting.md`) now state the result rows in the answer. Before, the result was only shown below the query.
- **RxJS trace answers** (65) now state the recorded notifications for the question's source.
- **Design-review cases** (72) now state how to reproduce the failure, which the question asks for.
- **Capacity estimates** (100) now name the limiting assumption, which the question asks for.

Question IDs, titles, prompts, code examples, keywords and follow-ups are unchanged, so study progress, notes and plans still apply.

## Upgrade steps

1. Back up `./data` as usual.
2. Copy the files listed in `CHANGED-FILES-v10.txt` over your tree.
3. Run `docker compose build && docker compose up -d`. The import runs at startup and updates the changed answers. There is no database migration.

Questions an administrator edited in the app keep the administrator's version.
