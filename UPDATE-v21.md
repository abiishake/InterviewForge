# Enterprise Builder V13–V21 upgrade

## Install over V12

Back up the repository and SQLite data, stop InterviewForge and merge the changes-only archive into your existing V12 source tree. Rebuild the frontend and ASP.NET host using the existing deployment process. No new InterviewForge dependencies or schema changes are needed after V12. The V11 and V12 migrations remain required on older installations.

The Builder uses the existing account-owned project, database selection, curriculum version and saved line counter. A V12 project remains at its previous line until its owner finishes the sprint and starts V13. The host checks ownership, order and the previous sprint boundary. Older tickets remain reviewable.

## Learning path

Open Learn → Enterprise Builder. Select a saved project or start OrderFlow. Keep the same local Git checkout throughout. The first two sprints establish the stack and the database. The nine new sprints add 908 guided steps. The full path has 98 tickets and 1,200–1,213 steps depending on API style and provider.

| Release | Learner deliverable |
| --- | --- |
| V13 | Identity, cookie sessions, role policies, Angular forms, guards, interceptor, manager stock editing and logout |
| V14 | Single-product checkout, stock reservation, simulated settlement, shipping, cancellation, returns and refunds |
| V15 | Extracted delivery service, optional local pricing, bounded HTTP requests and YARP edge service |
| V16 | Transactional outbox, RabbitMQ or Kafka publication, retry drill and Redis projection |
| V17 | Payment simulator, private receipt blob, Mailpit email and SignalR notification |
| V18 | Shared quote logic, Lambda and Azure Functions adapters, SAM template and local contract checks |
| V19 | xUnit, authorization smoke tests, OpenTelemetry and health probes |
| V20 | Delivery container, two local rollout slots, pull request workflow and local Kubernetes exercise |
| V21 | React client, ServiceDesk and WorkSphere workflows, independent extension and downloadable review checklist |

The sprint selector previews upcoming tickets. The independent option hides the sample until requested. The Markdown checklist records self-reported completion and leaves space for evidence. InterviewForge never reads or executes the learner's local source, credentials or tests.

## Local environment

Use PowerShell 7, .NET 10, Git and Node 24 for the core path. Preserve your existing V12 connection string in terminal A. Use Git branches and synthetic data. The learner's EF migrations apply only to the OrderFlow database. The V12 anonymous scripts should fail once V13 enforces authentication. Use the new authenticated and permission checks.

Use localhost for both browser clients, with a different browser profile for each account. Use ports 4200 for Angular, 5173 for React, 5088 for the API, 5090 for Edge and 5091 for Delivery. Select a broker in the lesson terminal. Redis, RabbitMQ, Kafka, Azurite and Mailpit are local Docker exercises. Stop the containers you started when finished. Restore the original Angular proxy port for single-process development.

## Scope and release evidence

This is a local learning path. The checkout has one product per order. The payment sandbox does not charge cards. Receipt mail goes to one captured test address. The outbox uses one relay with at-least-once publication. Production systems need additional controls for authentication, idempotency, reconciliation, poison messages, secrets, backups, privacy and deployment. Do not expose the development defaults publicly.

AWS SAM, Azure Functions Core Tools and a disposable kind cluster are optional environment-specific exercises. Do not claim provider deployment, a cluster rollout or a passing hosted pipeline based on the local checks. Additional technology options from the broader catalog remain separate work. The two capstones reuse the OrderFlow host and identity system.

For a deeper review of the account and browser exercises, see [Microsoft’s introduction to ASP.NET Core Identity](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity?view=aspnetcore-10.0) and the [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).

## Maintainer verification

- Run dotnet test InterviewForge.sln --no-restore after restoring packages.
- Build InterviewForge with npm ci and npm run build from frontend/interview-forge.
- From the root, run node scripts/check-series.mjs --counts to check all twelve stack variants against the API progress limits.
- On Windows with PowerShell 7, Node 24, .NET 10 and free loopback port 5088, run node scripts/check-series.mjs. It builds a new temporary SQLite checkout from the lesson files and tests the session, authorization, purchase and work-queue contracts. Add --services --controllers to exercise the alternative project layout and API style.
- Set LABS=1 only when the local Azurite and Mailpit exercises are running and ports 5090 and 5091 are available. Select Broker=Rabbit or Broker=Kafka only with the corresponding local broker and Redis running. Never use real credentials or live infrastructure for these checks.
- Review the generated temporary directory printed by the test runner. It contains disposable local data and generated dependencies.

