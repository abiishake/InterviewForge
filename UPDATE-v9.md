# InterviewForge v9 update: answer quality pass

No new questions. This update rewrites answers that were too thin to learn from, and removes filler text.

## What changed

- **300 production-incident answers rewritten.** These are the `*-incident-01` questions in every topic. Each answer used to be two lines, `Cause.` and `Correction.`, often about five words each. Each now explains:
  - **What happens:** the mechanism behind the symptom, with concrete values.
  - **Fix:** what to change and why it works.
  - **Watch for:** edge cases, trade-offs and the regression test to write.

  Behavioral and scenario incidents use *What to do first* and *Show the outcome* instead. Capacity and metric incidents give the corrected number and name the assumption it depends on.
- **Documentation links corrected on 108 of those questions.** Many pointed at unrelated pages: `DecimalPipe` for property binding, `StringBuilder` for culture-safe comparison, `NamedPipeTransportOptions` for multipart limits, and SQLite aggregate functions for latency metrics. They now point at the relevant API or guide.
- **327 filler walkthrough lines removed** from hand-written questions. They were generic sentences repeated across many unrelated questions. For example, a SQL `EXISTS` note appeared under React's `useEffect`, and "Cancelling the token requests cooperation" appeared under "What is Microsoft.Extensions.AI".
- **72 garbled walkthrough lines fixed.** A stray SQL keyword at the start of the sentence (`BY`, `EXISTS`, `RECURSIVE`) has been removed.
- **26 core concept answers deepened** in the original bank (`dotnet_10_year_interview_question_bank.md`). These answers used to give one sentence per concept. They now explain each part with the smell or failure it prevents, a C#, SQL or YAML example, comparison tables, and when *not* to use it. The questions covered are:
  - SOLID (each principle with a violation, a fix and over-engineering warnings)
  - Factory, Strategy, Decorator and Adapter
  - Clean Architecture
  - twelve-factor apps and anti-patterns
  - CQRS, sagas, bounded contexts, and aggregates with domain and integration events
  - DI lifetimes and captive dependencies
  - logs, metrics and traces
  - SLI, SLO, SLA and error budgets
  - authentication versus authorization
  - OAuth2 versus OIDC
  - access, ID and refresh tokens
  - Pod, Deployment and Service
  - readiness, liveness and startup probes
  - the test levels
  - isolation levels, as an anomaly table
  - clustered, nonclustered and covering indexes
  - blue/green versus canary
  - queue versus topic
  - monolith, modular monolith and microservices
  - CORS, CSRF and XSS
  - CAP and PACELC
  - timeout, retry and circuit breaker
  - cache-aside
- **123 filler or mismatched walkthrough lines removed from the original bank.** One example is a change-tracker note that sat under CQRS.

Question IDs, titles, prompts, code examples, keywords and follow-ups are unchanged, so study progress, notes and plans still apply.

## Upgrade steps

1. Back up `./data` as usual.
2. Copy the files listed in `CHANGED-FILES-v9.txt` over your tree.
3. Run `docker compose build && docker compose up -d`. The import runs at startup and updates the changed answers. There is no database migration.

Questions an administrator edited in the app keep the administrator's version. The import does not overwrite them.
