# InterviewForge v11 update: new topics and deeper frontend answers

The bank grows from 3,347 to 3,412 questions, from 34 to 36 sections, and from 68 to 73 algorithms. Nothing was removed and no question ID changed.

## New topics

| Section | Topic | Questions |
|---|---|---:|
| Computing Fundamentals (new) | Networking for Backend Engineers | 7 |
| Computing Fundamentals (new) | Linux for .NET Engineers | 5 |
| Computing Fundamentals (new) | Git and Version Control | 7 |
| Computing Fundamentals (new) | Distributed Systems Algorithms | 7 |
| HTML and CSS (new) | CSS Layout and the Cascade | 6 |
| HTML and CSS (new) | Semantic HTML, Loading and Core Web Vitals | 4 |
| Software Design | Design Patterns in Modern C# | 7 |
| Backend / .NET | Reflection, Expression Trees and Source Generators | 4 |
| Distributed Systems & Messaging | Apache Kafka with .NET | 5 |
| API & Integration | gRPC in Practice | 4 |
| Identity & Security | Threat Modeling and Secure Design | 5 |
| Observability & Production Engineering | OpenTelemetry and Diagnostics in .NET | 4 |
| **Total** | | **65** |

Each topic includes one production-incident question.

New algorithms: Edit Distance, Word Break, Trapping Rain Water, Rotting Oranges and Word Search.

## Deeper answers

71 core JavaScript, TypeScript, React and Angular answers have a new **Going deeper** part with more code, comparison tables and common mistakes.

## Corrected samples

- `js-objects-004`: the sample threw an error when it added a property to a frozen object.
- `js-modern-003`: the sample called a function that was not defined.
- `ng-di-002`: `inject()` was called after `await`, which fails with NG0203.
- `react-hooks-003`: a ref was written during rendering.
- `react-components-001`: a fixed `id` was repeated for every card.
- `ng-rxjs-004`: the text said one retry, but the code retries twice.
- Angular answers now say that new applications are zoneless by default from version 21, and use the name `afterEveryRender`.
- Six short snippets had the wrong language label.

## How the samples were checked

The new JavaScript, TypeScript and C# samples were compiled or type-checked, and samples that show output were run and compared with it. Samples that need a broker, a server or other surrounding code (for example Kafka, gRPC and some incident fragments) were not run end to end.

## Upgrade steps

1. Back up `./data` as usual.
2. Copy the files listed in `CHANGED-FILES-v11.txt` over your tree.
3. Run `docker compose build && docker compose up -d`. The import runs at startup. There is no database migration.

Progress and notes are kept. Questions an administrator edited in the app keep the administrator's version, so they do not receive the corrections above.
