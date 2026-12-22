# Question bank review and upgrade

## Current release — 3,412 questions

This release (v11) adds 65 questions in 12 topics and 5 algorithms, and extends 71 short JavaScript, TypeScript, React and Angular answers. See [UPDATE-v11.md](../UPDATE-v11.md) for the list, the corrected samples and which samples were executed.

## Earlier release — 2,048 questions

This release adds 940 questions to the previous 1,108. The 14 new Markdown files map 90 question groups to existing curriculum topics. The previous question files and identifiers are unchanged.

| Subject | New questions |
|---|---:|
| C# and .NET | 148 |
| ASP.NET Core and configuration | 47 |
| EF Core | 60 |
| SQLite | 100 |
| JavaScript | 100 |
| TypeScript | 80 |
| Angular | 60 |
| RxJS | 65 |
| Azure | 50 |
| Kubernetes | 50 |
| Docker and Compose | 40 |
| HTTP | 50 |
| Architecture and distributed workflows | 40 |
| Playwright and .NET testing | 50 |
| **Total** | **940** |

### Choosing the archive

Use `InterviewForge-940-changes.zip` if the previous 1,108-question update is already present. Use `InterviewForge-2048-changes.zip` to apply both updates to the original 1,048-question checkout. Both are changes-only archives. Apply just one and follow [Applying the update](#applying-the-update) below. No database files or migrations are included. To spot-check the latest import, search for "notification timelines", "Report previous and current readings together" or "Find the first overdraft".

### Current validation results

- All 940 new titles are unique. There are no repeated normalized prompts across the 2,048 questions. The title and repeated-code review flagged no new entries. The 12 title similarities from the previous review remain among the older material.
- Compared new entries against the existing collection and one another using term-weighted similarity over titles, question text and answer explanations. Reviewed close matches and revised overlapping tasks. For example, the Kubernetes readiness exercise now diagnoses a missing external readiness condition. Related subjects intentionally recur across different tasks. Similarity checks cannot prove semantic uniqueness.
- All new entries have an official reference block. The 1,135 links cover 393 distinct URLs, including section-specific RFC links. All 354 distinct page addresses returned HTTP 200 during authoring. Availability does not guarantee that every page will keep its current content or anchors.
- Ran 889 C# and ASP.NET input cases and 478 JavaScript cases. Checked 80 TypeScript exercises using one accepted and one rejected initializer per exercise. Ran 60 Angular examples, 195 RxJS virtual-time traces and all 100 SQLite examples. The SQLite setup and query blocks were also rerun from the final Markdown and compared with the expected rows.
- The 340 remaining scenarios use illustrative configurations, model types, test fixtures and incident evidence. They were not executed against live infrastructure or independently compiled as full applications. The EF Core examples include provider-specific behavior. SQLite remains the application's runtime database.
- `node scripts/validate-content.mjs --review` passed. `dotnet test InterviewForge.sln --no-restore` passed 56 unit and 60 integration tests. The API test now checks for 79 EF Core questions. The import test compares every source ID and verifies reference blocks after reimport.

## Previous release — 1,108 questions

The bank grew from 1,048 to 1,108 questions. All original external IDs remain. The first expansion covered six .NET dependency injection cases, twelve EF Core troubleshooting cases, twenty SQLite reporting exercises and twenty-two JavaScript debugging exercises.

## Applying the update

1. Extract the changes archive into the matching source checkout. Merge local Markdown edits if you maintain a customized question bank. The archive contains full versions of changed files, with no database or private state.
2. Make the updated data directory available to the API. Rebuild the image if it packages the data directory.
3. As an administrator, open Settings and choose **Run import now** under **Seed data import**. A startup import configured for empty databases only skips populated installations. No schema migration is needed.
4. Search for "singleton cache" or "median score" to verify the new exercises. Previously edited or deleted seed content keeps its existing protections, so a particular installation may have fewer questions or references.

## Previous review findings

- Consolidated six repeated topic declarations under five existing .NET topic IDs. The seven earlier dependency injection records now live with the rest of the hosting questions. Their external IDs did not change.
- Standardized 213 example introductions. Moved the problem descriptions of 31 coding exercises into their prompts.
- The old rapid-fire and microservices entries on eventual consistency shared identical prompts. The rapid-fire entry now tests a missing order projection. A clean import can now include both.
- Compared all 613,278 pairs using word frequencies weighted by inverse document frequency across prompts and answers, excluding reference blocks. Reviewed the nearest matches, including the new exercises. Refocused overlapping questions about Blazor Auto, C# property validation, Angular HTTP tests, Cosmos DB throttling and Azure message routing.
- The final title check flags 12 related pairs among older questions, including release comparisons, rapid-fire practice and fuller explanations. No new question triggered that check. Exact normalized prompts are unique. Vocabulary comparisons cannot establish semantic uniqueness.
- Every answer contains at least one documentation or recommended reading link. There are 347 distinct URLs. Several references are subject guides. Public pages were checked during authoring using HTTP requests and browser-accessible documentation, including alternate checks for throttled links. HTTP success alone cannot verify every claim.
- The review covered structure and similarity across the entire bank with targeted technical checks. It did not independently compile or fact-check every historical example. Existing dependency advisory warnings from the .NET build remain outside this content update.

## Reproducible checks

Run `node scripts/validate-content.mjs --review` and `dotnet test InterviewForge.sln --no-restore` after restoring dependencies. The optional `--check-links` switch is documented in [the import guide](IMPORT_FORMAT.md).

The release passed 56 unit tests and 60 integration tests. The SQLite importer test compares every source ID to imported records and checks reference blocks after a second import. All 20 new SQLite queries were run against fresh in-memory databases and matched their expected rows. All 22 JavaScript prompts and their fixes were run in Node.js 24. C# troubleshooting snippets assume the application types and services described in each scenario.
