# Seed Markdown formats & classification

The Markdown files are **input**, not the domain model:

```text
Markdown ──► Parser ──► Import DTOs ──► Classifier ──► Domain entities ──► EF Core ──► SQLite
```

## 1. Skill matrix (`dotnet_10_year_technology_skill_matrix.md`)

| Markdown | Becomes |
|---|---|
| `# N. Title` | a candidate **section** (sort order = N) |
| a `##` heading containing *target*, *should know* or *Recommended knowledge/level* | marks the candidate as a learning section; its content defines topics |
| `###` heading below the target heading | a **topic** (text after ` --- ` is dropped, e.g. `SQL Server --- expert` → `SQL Server`) |
| bullets below a topic heading | the topic's **scope** (shown on the topic page) |
| generic headings (`Core`, `Strong`, `Useful`, `Primary`, `Supporting`, `Must know`, `Other`, `Concepts`, `Recommended additions`…) | folded into one `<Section> Essentials` topic |
| bullets under a `## … Resume technologies` heading | the section description |
| priority words in headings (`Core`, `expert`, `Must` → Core; `Strong`; `Useful`; `Legacy`) | topic priority |

Narrative sections without a target heading (purpose, executive profile, tier summaries, final assessment) are ignored. A synthetic **Interview Scenarios** section is added last for cross-cutting material.

## 2. Question bank (`dotnet_10_year_interview_question_bank.md`)

```markdown
# TOPIC --- Entity Framework Core
**topic_id:** `ef-core`
**priority:** `Core`

## ef-core-001 --- Explain change tracking and AsNoTracking.
**question_id:** `ef-core-001`
**topic_id:** `ef-core`
**difficulty:** `Senior / Lead`
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Markdown…

**Answer**

Markdown… (URLs and code blocks allowed)

**Official documentation**

- [EF Core tracking queries](https://learn.microsoft.com/en-us/ef/core/querying/tracking)

**Keywords:** `a, b, c`        (may also be on the next line)

**Follow-ups:**

-   …
```

### References and review

End each answer with one to four distinct HTTPS links to relevant documentation. Use **Recommended reading** for interviews about judgment or personal experience. Edit these links as part of the answer Markdown. The same ownership and admin edit protections apply. Place references before the keywords. The importer appends any separate example after the answer.

Run `node scripts/validate-content.mjs` from the repository root. CI uses this offline check. It rejects missing or malformed reference sections and prompts that match after case and whitespace normalization. The minimum answer length excludes references.

Use `node scripts/validate-content.mjs --review` to flag similar titles and repeated code for editorial review. Compare the expected reasoning and edge cases before keeping related questions. Preserve each existing ID when revising a prompt.

Run `node scripts/validate-content.mjs --check-links` only on trusted content. It makes public HTTP requests and reports affected question IDs. A rate limit or timeout needs a retry. A successful response still needs a relevance check.

### Split files (`data/question-bank/*.md`)

Every `*.md` file below `data/question-bank/` (any depth, ordinal file-name order) uses exactly the format above and is imported **in addition to** the legacy `dotnet_10_year_interview_question_bank.md`. Use one file per subject (for example `javascript.md`) and give each topic a `topic_id` that is mapped in `classification-overrides.json`, for example `"js-async": "javascript/asynchronous-javascript"` (section slug / matrix topic slug).

The **first paragraph** of `**Question**` is used as the title in lists, so start with a complete sentence and put code or data after it. Use a `prose` code fence for sample answers that should wrap like normal text.

Tolerances: `---`, `--`, `—`, `–` are accepted as separators; trailing pandoc `\` line breaks are removed; a missing `question_id` falls back to the heading id or a slug; unknown fields are ignored.

Difficulty labels are seniority bands, so they are mapped to an **initial estimate** (`Senior` → Advanced, `Senior / Lead` → Expert, `Junior` → Beginner, otherwise Intermediate). You can override per question in the UI.

## 3. Classification (question-bank topic → matrix section/topic)

1. **Override** in `classification-overrides.json` (`"topic_id": "section-slug"` or `"section-slug/topic-slug"`).
2. **Scoring**: technology phrases are normalised (`Entity Framework Core`/`EF Core` → `efcore`, `C#` → `csharp`, `SQL Server` → `sqlserver`, …). Each matrix section is scored by token overlap with the bank topic title — section heading ×6, topic headings ×4, scope bullets ×1 — plus 0.25 per overlap with the bank's question titles.
3. **Topic reuse**: inside the winning section, a matrix topic whose heading tokens are all contained in the bank title is reused (e.g. bank *Entity Framework Core* → matrix *EF Core*, *Kubernetes and AKS* → *Kubernetes*). Otherwise a new topic with the bank title is created in that section — no duplicates.
4. Score below threshold → **Interview Scenarios**.

The import report (`POST /api/admin/import`) lists every classification with its score so you can tune the overrides file.

## 4. Idempotency & duplicates

- Sections: `matrix:section:<slug>`; topics: `matrix:topic:<section>/<slug>` or `bank:topic:<topic_id>`.
- Questions: unique `ExternalId` (= `question_id`); a new id whose normalised text hash already belongs to another question is skipped as a duplicate.
- Re-imports update changed text/answers/classification in place; user progress, notes, favorites and user-created content are never modified.

## 4b. Real-world code examples overlay (`data/examples/*.md`)

Examples are kept **outside** the question text so a bank can be enriched without rewriting it. Each entry is keyed by `question_id`:

```markdown
## csharp-001
One line of context, then a fenced code block.

    ```csharp
    public readonly record struct Money(decimal Amount, string Currency);
    ```
```

At import time the entry is appended to the answer as `**Real-world code example**` + the entry body. Headings inside fenced code are ignored, an id that matches no question is reported as an import warning, and admin-edited questions are left untouched.

## 5. Algorithms (`algorithms_csharp.md`)

```markdown
# Category: Arrays
## Two Sum
### Problem Statement
### Explanation
### Approach
### Time Complexity
### Space Complexity
### C# Implementation
### Example
### Common Interview Questions
### Common Mistakes
```

Headings inside fenced code blocks are ignored. Entries are keyed by `category-name` slug.
