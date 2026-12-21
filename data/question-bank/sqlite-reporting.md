# TOPIC --- SQLite Reporting Exercises
**topic_id:** `sqlite-lab`
**priority:** `Strong`

## sqlite-lab-001 --- Which attempt first reached the pass mark?

**question_id:** `sqlite-lab-001`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

For each learner, return the first attempt number with a score of at least 70. Omit learners who never passed. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE attempts(learner,n,score);
INSERT INTO attempts VALUES (1,1,55),(1,2,72),(1,3,99),(2,1,60),(3,1,70);
```

**Answer**

Filter the qualifying rows before finding the minimum. Taking the minimum attempt over the whole history and checking the maximum score afterward incorrectly reports attempt one for anyone who eventually passes.

**Real-world example**

A certificate service needs the moment a learner became eligible. Later retakes may improve the score but must leave that original eligibility point unchanged.

```sql
SELECT learner, MIN(n) AS first_pass
FROM attempts WHERE score >= 70
GROUP BY learner ORDER BY learner;
```

**Expected rows** `[[1,2],[3,1]]`

**Example walkthrough.** BY Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `MIN, grouping, threshold`

**Follow-ups:**

- How would you include learners who never passed?
- How would you return the passing score too?

## sqlite-lab-002 --- Which students improved on every retry?

**question_id:** `sqlite-lab-002`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Return learners with at least two attempts and strictly increasing scores. Attempt numbers are unique per learner. Scores are non-null. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE scores(user_id,n,points);
INSERT INTO scores VALUES (1,1,4),(1,2,9),(2,1,6),(2,3,6),(3,1,9),(4,1,5),(4,2,4),(4,3,8);
```

**Answer**

Compare consecutive attempts in their actual order. The first difference is null and MIN ignores it. Requiring more than one attempt rules out a single observation. A flat score supplies a zero and breaks strict improvement.

**Real-world example**

A tutor awards a consistency badge. Checking only the first and last scores incorrectly rewards learner four despite the drop from five to four on the second attempt.

```sql
WITH s AS (
  SELECT *, lag(points) OVER (PARTITION BY user_id ORDER BY n) AS prev
  FROM scores
)
SELECT user_id FROM s GROUP BY user_id
HAVING count(*) > 1 AND min(points-prev) > 0 ORDER BY user_id;
```

**Expected rows** `[[1]]`

**Example walkthrough.** The first row in each partition has no predecessor. Inspect its fallback before interpreting the first difference.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `LAG, improvement, HAVING`

**Follow-ups:**

- What changes if ties are allowed?
- How should missing scores affect eligibility?

## sqlite-lab-003 --- How many questions were active at each review time?

**question_id:** `sqlite-lab-003`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Count distinct active assignments at each checkpoint. An assignment includes its start, excludes its end and may have no end. Preserve empty checkpoints. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE slots(id,start_at,end_at);
INSERT INTO slots VALUES (1,2,5),(2,5,7),(3,4,NULL);
```

**Answer**

Use a half-open interval so a handoff at exactly five counts the incoming assignment and excludes the outgoing one. The outer join preserves the earliest empty checkpoint. Counting a nullable identifier ignores the null row produced for that checkpoint.

**Real-world example**

A schedule widget needs values even when no reviews are due. Moving the time conditions to WHERE would remove the empty checkpoint and leave a gap in the chart.

```sql
WITH checks(t) AS (VALUES (1),(4),(5),(7))
SELECT t,count(DISTINCT id) FROM checks
LEFT JOIN slots ON start_at<=t AND (end_at>t OR end_at IS NULL)
GROUP BY t ORDER BY t;
```

**Expected rows** `[[1,0],[4,2],[5,2],[7,1]]`

**Example walkthrough.** RECURSIVE Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `interval join, COUNT DISTINCT, half-open`

**Follow-ups:**

- When can you remove DISTINCT?
- How would you represent open-ended intervals without a sentinel?

## sqlite-lab-004 --- What is each topic's median score without a median extension?

**question_id:** `sqlite-lab-004`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Return a median for each topic, averaging the two middle scores for an even count. Scores are non-null integers. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE marks(topic,score);
INSERT INTO marks VALUES ('a',1),('a',2),('a',40),('a',70),('b',7),('b',7),('b',9);
```

**Answer**

Use one-based row numbers and a separate count over the entire partition. Integer division selects positions two and three for four observations and position two twice for three. IN keeps that odd middle row only once.

**Real-world example**

A reporting endpoint needs a stable center despite outliers. ROW_NUMBER keeps repeated observations, while ranking by distinct values would silently change the population being measured.

```sql
WITH ranked AS (
  SELECT topic,score,row_number() OVER (PARTITION BY topic ORDER BY score) AS rn,
         count(*) OVER (PARTITION BY topic) AS n FROM marks
)
SELECT topic,avg(score) FROM ranked
WHERE rn IN ((n+1)/2,(n+2)/2) GROUP BY topic ORDER BY topic;
```

**Expected rows** `[["a",21.0],["b",7.0]]`

**Example walkthrough.** Two equal sort values still receive different positions. Add a unique tie-breaker if the identity of the first row matters.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `median, row_number, partition`

**Follow-ups:**

- How would you exclude missing scores before ranking?
- What changes if division yields a decimal?

## sqlite-lab-005 --- Which topics are missing from a learner's plan?

**question_id:** `sqlite-lab-005`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Return required topic names absent from the plan, once each and in alphabetical order. Inputs can repeat. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE required(topic);
INSERT INTO required VALUES ('SQL'),('C#'),('SQL'),('Angular');
```

**Answer**

EXCEPT computes a directional set difference. The left side defines the requirements. Extra plan entries cannot introduce new requirements and duplicate rows collapse. Swapping the operands answers which electives were selected instead.

**Real-world example**

An onboarding checklist shows one missing item for SQL even when multiple job descriptions require it. Match stable topic IDs instead of names when the curriculum supports aliases or translated labels.

```sql
WITH plan(topic) AS (VALUES ('C#'),('Vue'),('C#'))
SELECT topic FROM required
EXCEPT SELECT topic FROM plan
ORDER BY topic;
```

**Expected rows** `[["Angular"],["SQL"]]`

**Example walkthrough.** RECURSIVE Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `EXCEPT, set difference, curriculum`

**Follow-ups:**

- How could you show the number of unmet requirements per topic?
- How would you report both missing and extra items?

## sqlite-lab-006 --- How far is each question from its peer average?

**question_id:** `sqlite-lab-006`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Return each question's score minus the mean of the other questions in the same topic. Leave singletons null. Scores are non-null. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE results(id,topic,points);
INSERT INTO results VALUES (1,'A',2),(2,'A',6),(3,'A',10),(4,'B',8);
```

**Answer**

Define a full partition frame and exclude exactly the current row. Other rows with the same score remain in the comparison set. SQLite returns null for the average of an empty frame, preserving the distinction between no evidence and a zero difference.

**Real-world example**

A reviewer flags questions that differ strongly from the rest of a topic. Including the current question in its own baseline would shrink the apparent difference, especially in small topics.

```sql
SELECT id, points - avg(points) OVER (
  PARTITION BY topic ROWS BETWEEN UNBOUNDED PRECEDING
  AND UNBOUNDED FOLLOWING EXCLUDE CURRENT ROW
) AS delta FROM results ORDER BY id;
```

**Expected rows** `[[1,-6.0],[2,0.0],[3,6.0],[4,null]]`

**Example walkthrough.** BY The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `EXCLUDE CURRENT ROW, mean, peers`

**Follow-ups:**

- How could you implement this with SUM and COUNT?
- Why would EXCLUDE GROUP change tied observations?

## sqlite-lab-007 --- How can you find prerequisites without looping through a cycle?

**question_id:** `sqlite-lab-007`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Each edge means a lesson depends on another. Return all transitive prerequisites of A except A itself, sorted. A cycle is possible. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE edges(lesson,needs);
INSERT INTO edges VALUES ('A','B'),('A','C'),('B','D'),('C','D'),('D','A');
```

**Answer**

Keep only the lesson identifier in the recursive result. UNION suppresses already visited identifiers, so the cycle back to A terminates. Adding an increasing depth to that row would make revisits distinct and defeat the termination condition.

**Real-world example**

A curriculum editor needs to preview the full set of lessons affected by a change. Two routes reach D but the preview must list D only once. Detecting and displaying the actual cycle needs a separate path-aware query.

```sql
WITH RECURSIVE deps(x) AS (
  VALUES ('A') UNION
  SELECT e.needs FROM edges e JOIN deps d ON e.lesson=d.x
)
SELECT x FROM deps WHERE x<>'A' ORDER BY x;
```

**Expected rows** `[["B"],["C"],["D"]]`

**Example walkthrough.** RECURSIVE Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Official documentation**

- [SQLite — WITH clause](https://www.sqlite.org/lang_with.html)

**Keywords:** `recursive CTE, graph, UNION`

**Follow-ups:**

- Which edge column should be indexed?
- Why might UNION ALL be safe in a tree?

## sqlite-lab-008 --- Which categories account for the first 80 percent of attempts?

**question_id:** `sqlite-lab-008`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Take categories in descending attempt count, breaking ties by name. Include the category that reaches or crosses 80 percent. Counts are positive. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE usage(topic,n);
INSERT INTO usage VALUES ('A',50),('B',25),('C',15),('D',10);
```

**Answer**

Test the cumulative count before adding the current category. A predicate on the inclusive running total would drop the category that carries the prefix past the target. Use a deterministic tie breaker for stable exports.

**Real-world example**

A team prioritizes documentation for the smallest prefix covering at least four fifths of traffic. The first two cover 75 percent, so category C belongs in the release even though the result reaches 90 percent.

```sql
WITH totals AS (
 SELECT *,sum(n) OVER (ORDER BY n DESC,topic ROWS UNBOUNDED PRECEDING) AS running,
 sum(n) OVER () AS total FROM usage
)
SELECT topic FROM totals WHERE (running-n)*5 < total*4 ORDER BY n DESC,topic;
```

**Expected rows** `[["A"],["B"],["C"]]`

**Example walkthrough.** RECURSIVE Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `cumulative share, threshold, ordering`

**Follow-ups:**

- What if the first row already covers 80 percent?
- How would you include all categories tied at the boundary?

## sqlite-lab-009 --- How many unique learners have appeared by each day?

**question_id:** `sqlite-lab-009`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Count distinct learners seen so far at each observed day. Repeat visits on later days must never increase the total. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE visits(day,learner);
INSERT INTO visits VALUES (1,'A'),(1,'A'),(2,'B'),(3,'A'),(4,'B'),(4,'C');
```

**Answer**

Give each learner a single first-appearance day. Count these first appearances by day and accumulate the counts. Starting with all observed days preserves days containing returning learners only. This avoids a distinct window aggregate, which SQLite does not support.

**Real-world example**

A growth report should remain flat on day three. Summing daily unique visitors would count A again and overstate the number of people reached.

```sql
WITH firsts AS (
 SELECT learner,min(day) AS first_day FROM visits GROUP BY learner
), days AS (SELECT DISTINCT day FROM visits)
SELECT day,sum(count(firsts.learner)) OVER (ORDER BY day)
FROM days LEFT JOIN firsts ON first_day=day GROUP BY day ORDER BY day;
```

**Expected rows** `[[1,1],[2,2],[3,2],[4,3]]`

**Example walkthrough.** RECURSIVE Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `distinct count, first appearance, growth`

**Follow-ups:**

- How would you include days with no visits?
- What if the report starts halfway through the history?

## sqlite-lab-010 --- Which attempt is closest to a target time?

**question_id:** `sqlite-lab-010`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Return the attempt nearest minute 30. Prefer the earlier attempt on equal distance and then the smaller ID. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE events(id,minute);
INSERT INTO events VALUES (4,32),(3,28),(2,28),(1,19);
```

**Answer**

Order by absolute distance first, then explicitly encode each tie rule. Rows two and three both precede the target by two minutes while row four follows it by two. The earlier minute wins, and the smaller identifier settles the remaining tie.

**Real-world example**

A replay tool jumps to the nearest recorded event. For large histories compare the closest indexed candidate on each side of the target instead of sorting every distance expression.

```sql
SELECT id,minute FROM events
ORDER BY abs(minute-30),minute,id LIMIT 1;
```

**Expected rows** `[[2,28]]`

**Example walkthrough.** BY The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `ABS, nearest neighbor, tie breaking`

**Follow-ups:**

- What happens with an empty history?
- How would you exclude null timestamps?

## sqlite-lab-011 --- How can the last known setting be carried through missing readings?

**question_id:** `sqlite-lab-011`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Each row has a unique sequence number. Carry forward the latest non-null value and leave leading gaps null. Values can decrease. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE readings(n,v);
INSERT INTO readings VALUES (1,NULL),(2,8),(3,NULL),(4,3),(5,NULL);
```

**Answer**

Increment a group number only when a real reading arrives. Each resulting group contains at most one non-null value, so MAX picks that value even after a decrease. The initial group contains no known value and remains null.

**Real-world example**

A chart needs the last reported capacity. A running maximum across the whole history would incorrectly keep eight after the capacity drops to three. Group boundaries preserve that decrease.

```sql
WITH blocks AS (
 SELECT n,v,count(v) OVER (ORDER BY n) AS grp FROM readings
)
SELECT n,max(v) OVER (PARTITION BY grp) AS filled FROM blocks ORDER BY n;
```

**Expected rows** `[[1,null],[2,8],[3,8],[4,3],[5,3]]`

**Example walkthrough.** BY The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `carry forward, missing values, COUNT`

**Follow-ups:**

- How would you reset the groups for each device?
- How would you mark values filled from an older reading?

## sqlite-lab-012 --- What is the effective price at the time of each order?

**question_id:** `sqlite-lab-012`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Return the most recent price effective on or before each sale day. Keep sales before the first price as null. Effective days are unique. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE prices(day,cents);
INSERT INTO prices VALUES (2,100),(5,80),(9,120);
```

**Answer**

A correlated scalar subquery isolates the price history available at the sale time. Descending order returns the latest qualifying change. A missing row produces null. Taking the largest price instead would ignore later discounts.

**Real-world example**

An invoice reconstruction must include the discount on the exact day it starts. With multiple products, correlate by product as well and index product and effective day in that order.

```sql
WITH orders(id,sold) AS (VALUES (1,1),(2,5),(3,7))
SELECT id,(SELECT cents FROM prices WHERE day<=sold ORDER BY day DESC LIMIT 1)
FROM orders ORDER BY id;
```

**Expected rows** `[[1,null],[2,80],[3,80]]`

**Example walkthrough.** RECURSIVE Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Official documentation**

- [SQLite — Expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `as-of lookup, correlated subquery, price history`

**Follow-ups:**

- What rule resolves two changes on the same day?
- Why might an invoice store the original price separately?

## sqlite-lab-013 --- Which learners completed two consecutive steps in order?

**question_id:** `sqlite-lab-013`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

A learner qualifies if a start is followed immediately by finish in event order at least once. Intervening events break the pair. Sequence numbers are unique per learner. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE activity(person,n,kind);
INSERT INTO activity VALUES ('A',1,'start'),('A',3,'finish'),('B',1,'start'),('B',2,'pause'),('B',3,'finish');
```

**Answer**

Use LEAD over the complete stream to inspect the next recorded action. Filtering out pauses before the window is evaluated would change adjacency. A gap in numeric sequence labels is harmless when no event intervenes.

**Real-world example**

A funnel report distinguishes uninterrupted completions from resumed sessions. Compute the relationship first and filter outside the window query so pauses remain visible during matching.

```sql
WITH pairs AS (
 SELECT *,lead(kind) OVER (PARTITION BY person ORDER BY n) AS following FROM activity
)
SELECT DISTINCT person FROM pairs WHERE kind='start' AND following='finish' ORDER BY person;
```

**Expected rows** `[["A"]]`

**Example walkthrough.** The final row in each partition has no successor. A missing next value can mean that the interval remains open.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `LEAD, event sequence, funnel`

**Follow-ups:**

- What if finish need only occur later?
- How would you count matches instead of learners?

## sqlite-lab-014 --- How can an export split a fixed budget into whole units fairly?

**question_id:** `sqlite-lab-014`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Allocate 10 seats to three teams in proportion to positive weights. Use floor quotas and award remaining seats by largest fractional remainder, breaking ties by team name. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE teams(team,w);
INSERT INTO teams VALUES ('A',5),('B',3),('C',3);
```

**Answer**

Integer division gives quotas of four, two and two. All fractions have the same denominator, so compare remainders directly. B and C each have remainder eight while A has six. The two spare seats therefore go to B and C.

**Real-world example**

Training seats cannot be fractional. Independent rounding can overspend the budget, while ranking the remaining fractions ensures exactly the original total is assigned for these integer inputs.

```sql
WITH a AS (SELECT *,sum(w) OVER () AS total FROM teams),
b AS (SELECT team,10*w/total AS base,10*w%total AS rem FROM a)
SELECT team,base + CASE WHEN row_number() OVER (ORDER BY rem DESC,team)
 <= 10-sum(base) OVER () THEN 1 ELSE 0 END FROM b ORDER BY team;
```

**Expected rows** `[["A",4],["B",3],["C",3]]`

**Example walkthrough.** Two equal sort values still receive different positions. Add a unique tie-breaker if the identity of the first row matters.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `allocation, remainder, ROW_NUMBER`

**Follow-ups:**

- How should the business break persistent ties?
- What if a team has a maximum capacity?

## sqlite-lab-015 --- Which tags occur on at least two different questions?

**question_id:** `sqlite-lab-015`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Each question stores a JSON array of text tags. A repeated tag on one question counts only once for that question. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE items(id,tags);
INSERT INTO items VALUES (1,'["sql","sql","api"]'),(2,'["api","csharp"]'),(3,'[]');
```

**Answer**

Expand each array into rows with json_each. Count distinct source IDs per value because expansion preserves duplicate array elements. An empty array contributes no tags. This assumes validated JSON containing only text tags.

**Real-world example**

A suggestion list should show popular tags across different questions. Counting expanded rows alone would promote SQL merely because one author entered it twice on a single item.

```sql
SELECT j.value,count(DISTINCT i.id) AS uses
FROM items i CROSS JOIN json_each(i.tags) AS j
GROUP BY j.value HAVING count(DISTINCT i.id)>=2 ORDER BY j.value;
```

**Expected rows** `[["api",2]]`

**Example walkthrough.** BY Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `json_each, tag frequency, distinct`

**Follow-ups:**

- How would you normalize casing?
- When would a separate link table be better?

## sqlite-lab-016 --- How do you distinguish a missing JSON field from explicit null?

**question_id:** `sqlite-lab-016`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Classify each payload as absent, cleared or supplied based on the nickname field. An empty string is a supplied value. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE payloads(id,body);
INSERT INTO payloads VALUES (1,'{}'),(2,'{"nickname":null}'),(3,'{"nickname":""}');
```

**Answer**

Use json_type to inspect the selected value. A missing path yields SQL NULL, while a present JSON null returns the text label null. Extracting only the scalar value would collapse the two cases and lose the update intent.

**Real-world example**

A settings import should preserve an existing nickname for an omitted property and clear it only on an explicit null. Test empty strings separately because product rules may normalize them differently.

```sql
SELECT id, CASE WHEN json_type(body,'$.nickname') IS NULL THEN 'absent'
 WHEN json_type(body,'$.nickname')='null' THEN 'cleared' ELSE 'supplied' END
FROM payloads ORDER BY id;
```

**Expected rows** `[[1,"absent"],[2,"cleared"],[3,"supplied"]]`

**Example walkthrough.** BY The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `JSON null, missing field, json_type`

**Follow-ups:**

- How should malformed JSON be handled?
- Which check would reject a numeric nickname?

## sqlite-lab-017 --- Why does a percentage dashboard show zero for two out of three?

**question_id:** `sqlite-lab-017`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Report the pass percentage rounded to one decimal place for attempts with a known outcome. Use NULL when no outcome is known. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE attempts(passed);
INSERT INTO attempts VALUES (1),(0),(1),(NULL);
```

**Answer**

The inputs are binary integers or null. Multiplying by a real literal before division forces fractional arithmetic. COUNT on the column excludes unknowns, and NULLIF makes the empty denominator explicit. Doing the integer division first loses the fractional part permanently.

**Real-world example**

A weekly report should show no measurement when all results are pending. A displayed zero would imply completed attempts and could trigger an unnecessary intervention.

```sql
SELECT round(100.0 * sum(passed) / nullif(count(passed),0),1) FROM attempts;
```

**Expected rows** `[[66.7]]`

**Worked example.** Three successes out of eight equal 37.5%. Dividing two integers first discards the fraction.

**Official documentation**

- [SQLite — Data types](https://www.sqlite.org/datatype3.html)

**Keywords:** `integer division, percentages, NULLIF`

**Follow-ups:**

- How would you enforce binary values on write?
- What if a pending result counts as a failure?

## sqlite-lab-018 --- How do you retain exactly one preferred address per person?

**question_id:** `sqlite-lab-018`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Select one address for each person with an address. Prefer verified entries, then the latest update, then the smallest ID. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE addresses(id,person,verified,updated);
INSERT INTO addresses VALUES (1,'A',0,10),(2,'A',1,5),(3,'A',1,5),(4,'B',0,6);
```

**Answer**

Order the candidates by business priority before recency. A maximum timestamp alone would choose an unverified address for A. ROW_NUMBER produces one winner and the unique ID supplies a deterministic final tie breaker.

**Real-world example**

A mail merge must emit one row per recipient. Returning all tied rows with RANK would send duplicate mail when the ranking omits the unique ID. Confirm whether unverified fallback addresses are permitted.

```sql
WITH candidates AS (
 SELECT *,row_number() OVER (PARTITION BY person ORDER BY verified DESC,updated DESC,id) AS rn
 FROM addresses
)
SELECT person,id FROM candidates WHERE rn=1 ORDER BY person;
```

**Expected rows** `[["A",2],["B",4]]`

**Example walkthrough.** Two equal sort values still receive different positions. Add a unique tie-breaker if the identity of the first row matters.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `preferred row, ranking, verified address`

**Follow-ups:**

- What if every address must be verified?
- How would you include people with no address?

## sqlite-lab-019 --- How do you sample the last three calendar days despite gaps?

**question_id:** `sqlite-lab-019`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

For every observed day, return the total over that day and the previous two calendar days. Days are integer offsets and there can be several rows per day. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE daily(day,n);
INSERT INTO daily VALUES (1,4),(2,3),(2,2),(6,8),(7,1);
```

**Answer**

Group by day to form one row per observed date. The inner SUM combines same-day entries. The window SUM uses the numeric distance between day offsets, so day six no longer includes day two. A frame based on two preceding rows would reach across the gap.

**Real-world example**

An activity dashboard should stop counting old work after two quiet days. Convert timestamps to the reporting calendar before computing the integer day offsets.

```sql
SELECT day,sum(sum(n)) OVER (ORDER BY day RANGE BETWEEN 2 PRECEDING AND CURRENT ROW)
FROM daily GROUP BY day ORDER BY day;
```

**Expected rows** `[[1,4],[2,9],[6,8],[7,9]]`

**Example walkthrough.** BY Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `RANGE, calendar window, sparse dates`

**Follow-ups:**

- What if the report must show every missing date?
- How would you handle local time zone boundaries?

## sqlite-lab-020 --- Which labels differ only because of whitespace and ASCII case?

**question_id:** `sqlite-lab-020`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find duplicate labels after trimming ordinary spaces and folding ASCII case. Ignore labels that become empty or are null. Return the normalized label and row count. Write a SQLite query using this sample in a fresh in-memory database.

```sql
CREATE TABLE labels(name);
INSERT INTO labels VALUES (' SQL '),('sql'),('  '),(NULL),('Vue'),(' Sql');
```

**Answer**

Compute the canonical key once in a CTE. Comparing null to the empty string yields unknown, so the filter drops nulls too. The built-in lower function handles ASCII here and default trim removes ordinary spaces. These assumptions matter for international labels.

**Real-world example**

A curriculum cleanup should preview collision groups before editing any data. Keep display labels and stable identifiers separate so an editor can merge references deliberately.

```sql
WITH cleaned AS (SELECT lower(trim(name)) AS label FROM labels)
SELECT label,count(*) FROM cleaned WHERE label<>''
GROUP BY label HAVING count(*)>1 ORDER BY label;
```

**Expected rows** `[["sql",3]]`

**Example walkthrough.** RECURSIVE Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `normalization, trim, grouping`

**Follow-ups:**

- Would a tab be removed by default?
- How would you handle Unicode case folding?

## sqlite-lab-incident-01 --- First-use study progress hits a unique conflict

**question_id:** `sqlite-lab-incident-01`\
**topic_id:** `sqlite-lab`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

First-use study progress hits a unique conflict. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
INSERT INTO Progress(AccountId,QuestionId,Seen) VALUES(?,?,1)
```

**Answer**

**Cause.** Concurrent callers both assume the row is absent.

**Correction.** Serialize personal writes and increment atomically under the composite unique key using the authenticated account.

**Real-world example** — corrected fragment

```sql
INSERT INTO Progress(AccountId,QuestionId,Seen) VALUES(?,?,1) ON CONFLICT(AccountId,QuestionId) DO UPDATE SET Seen=Seen+1
```

**Regression check** — Queue two visits and expect one row with count two.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite Reporting Exercises, scenario, unique, conflict`

**Follow-ups:**

- What changes if two accounts study the same question?
- How would you measure the cost on production-sized data?
