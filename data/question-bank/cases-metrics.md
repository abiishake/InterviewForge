# TOPIC --- RAG evaluation in SQLite
**topic_id:** `case-metric-retrieval`
**priority:** `Strong`

## case-metric-retrieval-001 --- Precision among the first three hits

**question_id:** `case-metric-retrieval-001`\
**topic_id:** `case-metric-retrieval`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Each row is a retrieved chunk. Relevant is a binary human judgment. Ranks start at one and have no gaps. Write a scalar SQLite query for this metric and predict the result.

**Precision among the first three hits**

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT * FROM d;
```

**Answer**

The fixture returns `0.3333333333333333` for this metric. Keep irrelevant hits in the denominator.

**Real-world example** — rag evaluation report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT avg(relevant) filter(where rank<=3) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `avg` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, RAG evaluation, rank,relevant,tokens`

**Follow-ups:**

- How would a missing rank affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-retrieval-002 --- Reciprocal rank of the first relevant chunk

**question_id:** `case-metric-retrieval-002`\
**topic_id:** `case-metric-retrieval`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Each row is a retrieved chunk. Relevant is a binary human judgment. Ranks start at one and have no gaps. Write a scalar SQLite query for this metric and predict the result.

**Reciprocal rank of the first relevant chunk**

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT * FROM d;
```

**Answer**

The fixture returns `0.5` for this metric. Use floating point division and ignore later matches.

**Real-world example** — rag evaluation report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT 1.0/min(rank) filter(where relevant) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `1.0/min` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, RAG evaluation, rank,relevant,tokens`

**Follow-ups:**

- How would a missing rank affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-retrieval-003 --- Share of retrieved positives below the fold after rank two

**question_id:** `case-metric-retrieval-003`\
**topic_id:** `case-metric-retrieval`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Each row is a retrieved chunk. Relevant is a binary human judgment. Ranks start at one and have no gaps. Write a scalar SQLite query for this metric and predict the result.

**Share of retrieved positives below the fold after rank two**

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT * FROM d;
```

**Answer**

The fixture returns `0.6666666666666666` for this metric. Count only positives in both terms. This says nothing about unretrieved documents.

**Real-world example** — rag evaluation report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT 1.0*sum(relevant*(rank>2))/sum(relevant) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `1.0*sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, RAG evaluation, rank,relevant,tokens`

**Follow-ups:**

- How would a missing rank affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-retrieval-004 --- Context tokens wasted on irrelevant passages

**question_id:** `case-metric-retrieval-004`\
**topic_id:** `case-metric-retrieval`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Each row is a retrieved chunk. Relevant is a binary human judgment. Ranks start at one and have no gaps. Write a scalar SQLite query for this metric and predict the result.

**Context tokens wasted on irrelevant passages**

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT * FROM d;
```

**Answer**

The fixture returns `180` for this metric. Weight by length because a single long passage can dominate context.

**Real-world example** — rag evaluation report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT sum(tokens) filter(where not relevant) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, RAG evaluation, rank,relevant,tokens`

**Follow-ups:**

- How would a missing rank affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-retrieval-005 --- Worst token cost per useful chunk

**question_id:** `case-metric-retrieval-005`\
**topic_id:** `case-metric-retrieval`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Each row is a retrieved chunk. Relevant is a binary human judgment. Ranks start at one and have no gaps. Write a scalar SQLite query for this metric and predict the result.

**Worst token cost per useful chunk**

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT * FROM d;
```

**Answer**

The fixture returns `50` for this metric. Apply the relevance gate before finding the largest cost.

**Real-world example** — rag evaluation report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT Max(tokens) filter(where relevant) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `Max` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, RAG evaluation, rank,relevant,tokens`

**Follow-ups:**

- How would a missing rank affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-retrieval-006 --- How many hits fit a prefix budget of 200 tokens

**question_id:** `case-metric-retrieval-006`\
**topic_id:** `case-metric-retrieval`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Each row is a retrieved chunk. Relevant is a binary human judgment. Ranks start at one and have no gaps. Write a scalar SQLite query for this metric and predict the result.

**How many hits fit a prefix budget of 200 tokens**

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT * FROM d;
```

**Answer**

The fixture returns `2` for this metric. Charge every preceding chunk even when irrelevant.

**Real-world example** — rag evaluation report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT count(*) filter(where (select sum(b.tokens) from d b where b.rank<=d.rank)<=200) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `count` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, RAG evaluation, rank,relevant,tokens`

**Follow-ups:**

- How would a missing rank affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-retrieval-007 --- Token savings from moving the first useful hit to the front before stopping at that hit

**question_id:** `case-metric-retrieval-007`\
**topic_id:** `case-metric-retrieval`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Each row is a retrieved chunk. Relevant is a binary human judgment. Ranks start at one and have no gaps. Write a scalar SQLite query for this metric and predict the result.

**Token savings from moving the first useful hit to the front before stopping at that hit**

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT * FROM d;
```

**Answer**

The fixture returns `80` for this metric. The useful hit still costs tokens and must be excluded from savings.

**Real-world example** — rag evaluation report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT sum(tokens) filter(where rank<(select min(rank) from d where relevant)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, RAG evaluation, rank,relevant,tokens`

**Follow-ups:**

- How would a missing rank affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-retrieval-008 --- Average rank of a useful context token

**question_id:** `case-metric-retrieval-008`\
**topic_id:** `case-metric-retrieval`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Each row is a retrieved chunk. Relevant is a binary human judgment. Ranks start at one and have no gaps. Write a scalar SQLite query for this metric and predict the result.

**Average rank of a useful context token**

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT * FROM d;
```

**Answer**

The fixture returns `3.8181818181818183` for this metric. Longer passages contribute proportionally more positions.

**Real-world example** — rag evaluation report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT 1.0*sum(tokens*rank*relevant)/sum(tokens*relevant) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `1.0*sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, RAG evaluation, rank,relevant,tokens`

**Follow-ups:**

- How would a missing rank affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-retrieval-009 --- Count relevant pairs at adjacent ranks

**question_id:** `case-metric-retrieval-009`\
**topic_id:** `case-metric-retrieval`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Each row is a retrieved chunk. Relevant is a binary human judgment. Ranks start at one and have no gaps. Write a scalar SQLite query for this metric and predict the result.

**Count relevant pairs at adjacent ranks**

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT * FROM d;
```

**Answer**

The fixture returns `1` for this metric. Look forward once per starting hit to avoid double counting.

**Real-world example** — rag evaluation report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT count(*) filter(where relevant and exists(select 1 from d b where b.rank=d.rank+1 and b.relevant)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `count` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, RAG evaluation, rank,relevant,tokens`

**Follow-ups:**

- How would a missing rank affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-retrieval-010 --- Relevant chunks displaced if only the two longest passages survive

**question_id:** `case-metric-retrieval-010`\
**topic_id:** `case-metric-retrieval`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Each row is a retrieved chunk. Relevant is a binary human judgment. Ranks start at one and have no gaps. Write a scalar SQLite query for this metric and predict the result.

**Relevant chunks displaced if only the two longest passages survive**

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT * FROM d;
```

**Answer**

The fixture returns `3` for this metric. Use the original order to break length ties.

**Real-world example** — rag evaluation report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(rank,relevant,tokens) AS (VALUES
  (1,0,80), (2,1,35), (3,0,100), (4,1,25), (5,1,50))
SELECT sum(relevant) filter(where rank not in(select rank from d order by tokens desc,rank limit 2)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, RAG evaluation, rank,relevant,tokens`

**Follow-ups:**

- How would a missing rank affect this calculation?
- What would you assert for an empty reporting window?


## case-metric-retrieval-incident-01 --- A retrieval evaluation rewards incomplete results

**question_id:** `case-metric-retrieval-incident-01`\
**topic_id:** `case-metric-retrieval`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A retrieval evaluation rewards incomplete results. Five results contain four of ten relevant passages. The team wants recall. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
score = 4 / 5
```

**Answer**

Four relevant passages among five hits measures precision while ten are relevant overall. Measure recall against all labeled relevant passages.

**Real-world example**

```python
recall = 4 / 10
```

**Regression check** — Add an irrelevant hit and confirm recall stays at 40 percent. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `RAG evaluation in SQLite, scenario, incomplete, results`

**Follow-ups:**

- What changes if some passages are unlabeled?
- How would a skewed distribution change the estimate?

# TOPIC --- Inference billing in SQLite
**topic_id:** `case-metric-inference`
**priority:** `Strong`

## case-metric-inference-001 --- Charges at 4 per fresh input and 1 per cached input with 8 per output

**question_id:** `case-metric-inference-001`\
**topic_id:** `case-metric-inference`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Cached tokens are included in prompt counts. Every row is a completed call. Write a scalar SQLite query for this metric and predict the result.

**Charges at 4 per fresh input and 1 per cached input with 8 per output**

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT * FROM d;
```

**Answer**

The fixture returns `2390` for this metric. Start at full input price then deduct only the discount.

**Real-world example** — inference billing report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT sum(4*prompt-3*cached+8*generated) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Inference billing, prompt,cached,generated`

**Follow-ups:**

- How would a missing prompt affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-inference-002 --- Cache hit fraction across input tokens

**question_id:** `case-metric-inference-002`\
**topic_id:** `case-metric-inference`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Cached tokens are included in prompt counts. Every row is a completed call. Write a scalar SQLite query for this metric and predict the result.

**Cache hit fraction across input tokens**

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT * FROM d;
```

**Answer**

The fixture returns `0.3191489361702128` for this metric. Weight by tokens rather than averaging per-call rates.

**Real-world example** — inference billing report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT 1.0*sum(cached)/sum(prompt) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `1.0*sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Inference billing, prompt,cached,generated`

**Follow-ups:**

- How would a missing prompt affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-inference-003 --- Largest combined context footprint

**question_id:** `case-metric-inference-003`\
**topic_id:** `case-metric-inference`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Cached tokens are included in prompt counts. Every row is a completed call. Write a scalar SQLite query for this metric and predict the result.

**Largest combined context footprint**

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT * FROM d;
```

**Answer**

The fixture returns `235` for this metric. Cached input still occupies space in the window.

**Real-world example** — inference billing report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT max(prompt+generated) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `max` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Inference billing, prompt,cached,generated`

**Follow-ups:**

- How would a missing prompt affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-inference-004 --- Total generated tokens on requests without fresh input

**question_id:** `case-metric-inference-004`\
**topic_id:** `case-metric-inference`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Cached tokens are included in prompt counts. Every row is a completed call. Write a scalar SQLite query for this metric and predict the result.

**Total generated tokens on requests without fresh input**

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT * FROM d;
```

**Answer**

The fixture returns `65` for this metric. The empty prompt also qualifies.

**Real-world example** — inference billing report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT sum(generated) filter(where prompt=cached) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Inference billing, prompt,cached,generated`

**Follow-ups:**

- How would a missing prompt affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-inference-005 --- Output expansion averaged over nonempty prompts

**question_id:** `case-metric-inference-005`\
**topic_id:** `case-metric-inference`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Cached tokens are included in prompt counts. Every row is a completed call. Write a scalar SQLite query for this metric and predict the result.

**Output expansion averaged over nonempty prompts**

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT * FROM d;
```

**Answer**

The fixture returns `0.34375` for this metric. Undefined ratios disappear from the mean.

**Real-world example** — inference billing report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT avg(1.0*generated/nullif(prompt,0)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `avg` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Inference billing, prompt,cached,generated`

**Follow-ups:**

- How would a missing prompt affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-inference-006 --- Total billable output blocks rounded up per call in units of 16

**question_id:** `case-metric-inference-006`\
**topic_id:** `case-metric-inference`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Cached tokens are included in prompt counts. Every row is a completed call. Write a scalar SQLite query for this metric and predict the result.

**Total billable output blocks rounded up per call in units of 16**

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT * FROM d;
```

**Answer**

The fixture returns `10` for this metric. Ceiling applies before aggregation for nonnegative integers.

**Real-world example** — inference billing report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT sum((generated+15)/16) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Inference billing, prompt,cached,generated`

**Follow-ups:**

- How would a missing prompt affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-inference-007 --- Unused capacity across fixed 256 token contexts

**question_id:** `case-metric-inference-007`\
**topic_id:** `case-metric-inference`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Cached tokens are included in prompt counts. Every row is a completed call. Write a scalar SQLite query for this metric and predict the result.

**Unused capacity across fixed 256 token contexts**

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT * FROM d;
```

**Answer**

The fixture returns `690` for this metric. The two-argument maximum clips each row independently.

**Real-world example** — inference billing report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT sum(max(0,256-prompt-generated)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Inference billing, prompt,cached,generated`

**Follow-ups:**

- How would a missing prompt affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-inference-008 --- Fresh inputs wasted on empty completions

**question_id:** `case-metric-inference-008`\
**topic_id:** `case-metric-inference`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Cached tokens are included in prompt counts. Every row is a completed call. Write a scalar SQLite query for this metric and predict the result.

**Fresh inputs wasted on empty completions**

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT * FROM d;
```

**Answer**

The fixture returns `90` for this metric. A cache read consumes no fresh tokens.

**Real-world example** — inference billing report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT sum(prompt-cached) filter(where generated=0) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Inference billing, prompt,cached,generated`

**Follow-ups:**

- How would a missing prompt affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-inference-009 --- Requests that need trimming to reserve 80 tokens in a 200 token window

**question_id:** `case-metric-inference-009`\
**topic_id:** `case-metric-inference`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Cached tokens are included in prompt counts. Every row is a completed call. Write a scalar SQLite query for this metric and predict the result.

**Requests that need trimming to reserve 80 tokens in a 200 token window**

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT * FROM d;
```

**Answer**

The fixture returns `1` for this metric. Equality fits exactly and historical output is irrelevant.

**Real-world example** — inference billing report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT sum(prompt+80>200) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Inference billing, prompt,cached,generated`

**Follow-ups:**

- How would a missing prompt affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-inference-010 --- Largest absolute imbalance between fresh input and output

**question_id:** `case-metric-inference-010`\
**topic_id:** `case-metric-inference`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Cached tokens are included in prompt counts. Every row is a completed call. Write a scalar SQLite query for this metric and predict the result.

**Largest absolute imbalance between fresh input and output**

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT * FROM d;
```

**Answer**

The fixture returns `165` for this metric. Take magnitude before comparing across calls.

**Real-world example** — inference billing report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(prompt,cached,generated) AS (VALUES
  (100,70,20), (0,0,15), (120,30,0), (50,50,50), (200,0,35))
SELECT max(abs(prompt-cached-generated)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `max` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Inference billing, prompt,cached,generated`

**Follow-ups:**

- How would a missing prompt affect this calculation?
- What would you assert for an empty reporting window?


## case-metric-inference-incident-01 --- A fast first token masks a slow response

**question_id:** `case-metric-inference-incident-01`\
**topic_id:** `case-metric-inference`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A fast first token masks a slow response. The first token arrives after 300 ms. Another 100 tokens follow at 20 tokens per second. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
latency = .3
```

**Answer**

The first token takes 300 ms and another 100 tokens stream at 20 per second. Include the remaining generation time.

**Real-world example**

```python
latency = .3 + 100 / 20
```

**Regression check** — Confirm 5.3 seconds with a simulated token stream. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `Inference billing in SQLite, scenario, slow, response`

**Follow-ups:**

- What changes if generation stops after the first token?
- How would a skewed distribution change the estimate?

# TOPIC --- Agent tool traces in SQLite
**topic_id:** `case-metric-tools`
**priority:** `Strong`

## case-metric-tools-001 --- Different tools attempted before the first success

**question_id:** `case-metric-tools-001`\
**topic_id:** `case-metric-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Steps form a continuous sequence within one run. Tool is an integer identifier and ok is binary. Write a scalar SQLite query for this metric and predict the result.

**Different tools attempted before the first success**

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT * FROM d;
```

**Answer**

The fixture returns `1` for this metric. An attempt and a successful result occupy different steps.

**Real-world example** — agent tool traces report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT count(distinct tool) filter(where step<(select min(step) from d where ok)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `count` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Agent tool traces, step,tool,ok`

**Follow-ups:**

- How would a missing step affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-tools-002 --- Number of switches between consecutive tools

**question_id:** `case-metric-tools-002`\
**topic_id:** `case-metric-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Steps form a continuous sequence within one run. Tool is an integer identifier and ok is binary. Write a scalar SQLite query for this metric and predict the result.

**Number of switches between consecutive tools**

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT * FROM d;
```

**Answer**

The fixture returns `3` for this metric. The first step has no predecessor.

**Real-world example** — agent tool traces report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT sum(exists(select 1 from d b where b.step=d.step-1 and b.tool<>d.tool)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Agent tool traces, step,tool,ok`

**Follow-ups:**

- How would a missing step affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-tools-003 --- Tools whose final attempt failed

**question_id:** `case-metric-tools-003`\
**topic_id:** `case-metric-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Steps form a continuous sequence within one run. Tool is an integer identifier and ok is binary. Write a scalar SQLite query for this metric and predict the result.

**Tools whose final attempt failed**

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT * FROM d;
```

**Answer**

The fixture returns `1` for this metric. Correlate on tool to find independent final attempts.

**Real-world example** — agent tool traces report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT sum(not ok and step=(select max(b.step) from d b where b.tool=d.tool)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Agent tool traces, step,tool,ok`

**Follow-ups:**

- How would a missing step affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-tools-004 --- Successes immediately following a failure of the same tool

**question_id:** `case-metric-tools-004`\
**topic_id:** `case-metric-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Steps form a continuous sequence within one run. Tool is an integer identifier and ok is binary. Write a scalar SQLite query for this metric and predict the result.

**Successes immediately following a failure of the same tool**

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT * FROM d;
```

**Answer**

The fixture returns `2` for this metric. A successful call to a different tool is no recovery.

**Real-world example** — agent tool traces report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT sum(ok and exists(select 1 from d b where b.step=d.step-1 and b.tool=d.tool and not b.ok)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Agent tool traces, step,tool,ok`

**Follow-ups:**

- How would a missing step affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-tools-005 --- Longest span between attempts of any one tool

**question_id:** `case-metric-tools-005`\
**topic_id:** `case-metric-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Steps form a continuous sequence within one run. Tool is an integer identifier and ok is binary. Write a scalar SQLite query for this metric and predict the result.

**Longest span between attempts of any one tool**

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT * FROM d;
```

**Answer**

The fixture returns `3` for this metric. Measure elapsed step positions from the first occurrence.

**Real-world example** — agent tool traces report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT max(step-(select min(b.step) from d b where b.tool=d.tool)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `max` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Agent tool traces, step,tool,ok`

**Follow-ups:**

- How would a missing step affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-tools-006 --- Successful calls beyond a four step agent limit

**question_id:** `case-metric-tools-006`\
**topic_id:** `case-metric-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Steps form a continuous sequence within one run. Tool is an integer identifier and ok is binary. Write a scalar SQLite query for this metric and predict the result.

**Successful calls beyond a four step agent limit**

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT * FROM d;
```

**Answer**

The fixture returns `1` for this metric. The fourth step belongs to the allowed prefix.

**Real-world example** — agent tool traces report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT sum(ok and step>4) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Agent tool traces, step,tool,ok`

**Follow-ups:**

- How would a missing step affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-tools-007 --- Fraction of distinct tools that ever failed

**question_id:** `case-metric-tools-007`\
**topic_id:** `case-metric-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Steps form a continuous sequence within one run. Tool is an integer identifier and ok is binary. Write a scalar SQLite query for this metric and predict the result.

**Fraction of distinct tools that ever failed**

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT * FROM d;
```

**Answer**

The fixture returns `0.6666666666666666` for this metric. Count each tool once regardless of retry frequency.

**Real-world example** — agent tool traces report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT 1.0*count(distinct case when not ok then tool end)/count(distinct tool) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `1.0*count` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Agent tool traces, step,tool,ok`

**Follow-ups:**

- How would a missing step affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-tools-008 --- First repeated tool call by step number

**question_id:** `case-metric-tools-008`\
**topic_id:** `case-metric-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Steps form a continuous sequence within one run. Tool is an integer identifier and ok is binary. Write a scalar SQLite query for this metric and predict the result.

**First repeated tool call by step number**

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT * FROM d;
```

**Answer**

The fixture returns `2` for this metric. Any earlier matching tool qualifies even across intervening calls.

**Real-world example** — agent tool traces report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT min(step) filter(where exists(select 1 from d b where b.tool=d.tool and b.step<d.step)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `min` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Agent tool traces, step,tool,ok`

**Follow-ups:**

- How would a missing step affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-tools-009 --- Failures that occurred after a prior success on that tool

**question_id:** `case-metric-tools-009`\
**topic_id:** `case-metric-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Steps form a continuous sequence within one run. Tool is an integer identifier and ok is binary. Write a scalar SQLite query for this metric and predict the result.

**Failures that occurred after a prior success on that tool**

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT * FROM d;
```

**Answer**

The fixture returns `1` for this metric. A later recovery cannot establish prior success.

**Real-world example** — agent tool traces report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT sum(not ok and exists(select 1 from d b where b.tool=d.tool and b.step<d.step and b.ok)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Agent tool traces, step,tool,ok`

**Follow-ups:**

- How would a missing step affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-tools-010 --- Extra calls beyond one invocation per tool

**question_id:** `case-metric-tools-010`\
**topic_id:** `case-metric-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Steps form a continuous sequence within one run. Tool is an integer identifier and ok is binary. Write a scalar SQLite query for this metric and predict the result.

**Extra calls beyond one invocation per tool**

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT * FROM d;
```

**Answer**

The fixture returns `3` for this metric. Subtract each distinct initial invocation exactly once.

**Real-world example** — agent tool traces report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(step,tool,ok) AS (VALUES
  (1,10,0), (2,10,1), (3,20,1), (4,10,0), (5,30,0), (6,30,1))
SELECT count(*)-count(distinct tool) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `count` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Agent tool traces, step,tool,ok`

**Follow-ups:**

- How would a missing step affect this calculation?
- What would you assert for an empty reporting window?


## case-metric-tools-incident-01 --- Retries inflate tool success rates

**question_id:** `case-metric-tools-incident-01`\
**topic_id:** `case-metric-tools`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Retries inflate tool success rates. Of 100 tasks, 98 succeed eventually and 18 of those need retries. Estimate first-attempt success. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
success = 98 / 100
```

**Answer**

98 completed tasks include 18 rescued by retries. Separate first-attempt success from eventual success.

**Real-world example**

```python
first_pass = (98 - 18) / 100
```

**Regression check** — Reconcile 80 first successes, 18 recoveries and two failures. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `Agent tool traces in SQLite, scenario, success, rates`

**Follow-ups:**

- What changes if one task requires three tools?
- How would a skewed distribution change the estimate?

# TOPIC --- Message backlog in SQLite
**topic_id:** `case-metric-queue`
**priority:** `Strong`

## case-metric-queue-001 --- Age of the oldest unstarted delivery

**question_id:** `case-metric-queue-001`\
**topic_id:** `case-metric-queue`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Times are seconds from a shared origin. Null means work has yet to start. Observe the queue at second 12. Write a scalar SQLite query for this metric and predict the result.

**Age of the oldest unstarted delivery**

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT * FROM d;
```

**Answer**

The fixture returns `5` for this metric. Include only deliveries still waiting at observation.

**Real-world example** — message backlog report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT max(12-arrived) filter(where started is null) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `max` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Message backlog, arrived,started,ended`

**Follow-ups:**

- How would a missing arrived affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-queue-002 --- Mean execution time for completed handlers

**question_id:** `case-metric-queue-002`\
**topic_id:** `case-metric-queue`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Times are seconds from a shared origin. Null means work has yet to start. Observe the queue at second 12. Write a scalar SQLite query for this metric and predict the result.

**Mean execution time for completed handlers**

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT * FROM d;
```

**Answer**

The fixture returns `3.75` for this metric. Null durations are excluded automatically.

**Real-world example** — message backlog report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT avg(ended-started) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `avg` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Message backlog, arrived,started,ended`

**Follow-ups:**

- How would a missing arrived affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-queue-003 --- Total waiting seconds accrued including pending items

**question_id:** `case-metric-queue-003`\
**topic_id:** `case-metric-queue`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Times are seconds from a shared origin. Null means work has yet to start. Observe the queue at second 12. Write a scalar SQLite query for this metric and predict the result.

**Total waiting seconds accrued including pending items**

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT * FROM d;
```

**Answer**

The fixture returns `17` for this metric. Cap open waits at the observation time.

**Real-world example** — message backlog report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT sum(coalesce(started,12)-arrived) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Message backlog, arrived,started,ended`

**Follow-ups:**

- How would a missing arrived affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-queue-004 --- Peak number of concurrently executing handlers

**question_id:** `case-metric-queue-004`\
**topic_id:** `case-metric-queue`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Times are seconds from a shared origin. Null means work has yet to start. Observe the queue at second 12. Write a scalar SQLite query for this metric and predict the result.

**Peak number of concurrently executing handlers**

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT * FROM d;
```

**Answer**

The fixture returns `2` for this metric. Check every start instant using half-open execution intervals.

**Real-world example** — message backlog report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT max((select count(*) from d b where b.started<=d.started and b.ended>d.started)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `max` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Message backlog, arrived,started,ended`

**Follow-ups:**

- How would a missing arrived affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-queue-005 --- Messages overtaken by a later arrival that began earlier

**question_id:** `case-metric-queue-005`\
**topic_id:** `case-metric-queue`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Times are seconds from a shared origin. Null means work has yet to start. Observe the queue at second 12. Write a scalar SQLite query for this metric and predict the result.

**Messages overtaken by a later arrival that began earlier**

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT * FROM d;
```

**Answer**

The fixture returns `2` for this metric. A correlated existence test counts a delivery only once.

**Real-world example** — message backlog report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT sum(exists(select 1 from d b where b.arrived>d.arrived and b.started<d.started)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Message backlog, arrived,started,ended`

**Follow-ups:**

- How would a missing arrived affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-queue-006 --- Handler starts exactly at a different completion time

**question_id:** `case-metric-queue-006`\
**topic_id:** `case-metric-queue`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Times are seconds from a shared origin. Null means work has yet to start. Observe the queue at second 12. Write a scalar SQLite query for this metric and predict the result.

**Handler starts exactly at a different completion time**

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT * FROM d;
```

**Answer**

The fixture returns `1` for this metric. An exact handoff is distinct from an overlapping interval.

**Real-world example** — message backlog report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT count(*) filter(where started in(select ended from d)) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `count` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Message backlog, arrived,started,ended`

**Follow-ups:**

- How would a missing arrived affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-queue-007 --- Completed messages that spent more time waiting than executing

**question_id:** `case-metric-queue-007`\
**topic_id:** `case-metric-queue`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Times are seconds from a shared origin. Null means work has yet to start. Observe the queue at second 12. Write a scalar SQLite query for this metric and predict the result.

**Completed messages that spent more time waiting than executing**

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT * FROM d;
```

**Answer**

The fixture returns `1` for this metric. Equal durations do not meet a strict inequality.

**Real-world example** — message backlog report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT sum(started-arrived>ended-started) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Message backlog, arrived,started,ended`

**Follow-ups:**

- How would a missing arrived affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-queue-008 --- Total execution seconds inside the window from 4 to 9

**question_id:** `case-metric-queue-008`\
**topic_id:** `case-metric-queue`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Times are seconds from a shared origin. Null means work has yet to start. Observe the queue at second 12. Write a scalar SQLite query for this metric and predict the result.

**Total execution seconds inside the window from 4 to 9**

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT * FROM d;
```

**Answer**

The fixture returns `8` for this metric. Clip both ends and discard negative lengths.

**Real-world example** — message backlog report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT sum(max(0,min(9,ended)-max(4,started))) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Message backlog, arrived,started,ended`

**Follow-ups:**

- How would a missing arrived affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-queue-009 --- Backlog at second 3 including messages arriving then

**question_id:** `case-metric-queue-009`\
**topic_id:** `case-metric-queue`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Times are seconds from a shared origin. Null means work has yet to start. Observe the queue at second 12. Write a scalar SQLite query for this metric and predict the result.

**Backlog at second 3 including messages arriving then**

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT * FROM d;
```

**Answer**

The fixture returns `2` for this metric. A message leaves the backlog when execution begins.

**Real-world example** — message backlog report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT sum(arrived<=3 and coalesce(started,13)>3) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `sum` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Message backlog, arrived,started,ended`

**Follow-ups:**

- How would a missing arrived affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-queue-010 --- Slowest end to end delivery among early arrivals before second 4

**question_id:** `case-metric-queue-010`\
**topic_id:** `case-metric-queue`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Times are seconds from a shared origin. Null means work has yet to start. Observe the queue at second 12. Write a scalar SQLite query for this metric and predict the result.

**Slowest end to end delivery among early arrivals before second 4**

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT * FROM d;
```

**Answer**

The fixture returns `9` for this metric. Latency includes both waiting and service.

**Real-world example** — message backlog report. Run the following statement as a single test so the common table expression stays in scope.

```sql
WITH d(arrived,started,ended) AS (VALUES
  (0,4,8), (1,2,5), (3,8,12), (5,7,11), (7,null,null))
SELECT max(ended-arrived) filter(where arrived<4) AS metric
FROM d;
```

**Verification** — use the sample as a regression fixture. Check the input grain before introducing joins. A one-to-many join can duplicate the observations that feed `max` and silently change the meaning of a report. Test an empty input separately and decide whether a missing value should be displayed as zero.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)
- [SQLite expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Message backlog, arrived,started,ended`

**Follow-ups:**

- How would a missing arrived affect this calculation?
- What would you assert for an empty reporting window?

## case-metric-queue-incident-01 --- A worker dashboard understates user latency

**question_id:** `case-metric-queue-incident-01`\
**topic_id:** `case-metric-queue`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A worker dashboard understates user latency. A job waits 12 seconds and runs for two seconds. The current timer starts at dequeue. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
elapsed = end - start
```

**Answer**

The timer starts at dequeue and misses 12 seconds of waiting before 2 seconds of processing. Track from enqueue using comparable clocks.

**Real-world example**

```python
elapsed = end - enqueued
```

**Regression check** — Expect 14 seconds end to end and two seconds of service. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `Message backlog in SQLite, scenario, user, latency`

**Follow-ups:**

- What changes if worker clocks drift?
- How would a skewed distribution change the estimate?
