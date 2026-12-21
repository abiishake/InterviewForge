# TOPIC --- Order analytics
**topic_id:** `lab-sales`
**priority:** `Strong`

## lab-sales-001 --- Report net revenue per store in cents

**question_id:** `lab-sales-001`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Report net revenue per store in cents. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

Multiply units by the unit price inside each row to retain signed returns.

**Result.** The query below returns `[["N",250],["S",50],["W",0]]`.

**Real-world example**

```sql
SELECT shop,sum(qty*cents)
FROM sales
GROUP BY shop
ORDER BY shop;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 3 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["N",250],["S",50],["W",0]]
```

**Follow-up** — What changes if the row `[6,"W","B",0,120]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[["N",250],["S",50]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Order analytics, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-002 --- Calculate gross returns as a positive amount per product

**question_id:** `lab-sales-002`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Calculate gross returns as a positive amount per product. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

Negate only negative quantities and keep products with no returns at zero.

**Result.** The query below returns `[["A",50],["B",0],["C",0]]`.

**Real-world example**

```sql
SELECT sku,sum(CASE WHEN qty<0 THEN -qty*cents ELSE 0 END)
FROM sales
GROUP BY sku
ORDER BY sku;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 3 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["A",50],["B",0],["C",0]]
```

**Follow-up** — What changes if the row `[3,"S","A",-1,50]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[["A",0],["B",0],["C",0]]`.

**Official documentation**

- [SQLite — SQL expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Order analytics, SQL expressions`

**Follow-ups:**

- What should happen if a compared value is null?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-003 --- Identify stores with sales across three different products

**question_id:** `lab-sales-003`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Identify stores with sales across three different products. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

Count distinct product codes after excluding refunds and zero-quantity rows.

**Result.** The query below returns `[["N"]]`.

**Real-world example**

```sql
SELECT shop
FROM sales
WHERE qty>0
GROUP BY shop
HAVING count(DISTINCT sku)>=3
ORDER BY shop;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 1 output row. BY Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["N"]]
```

**Follow-up** — What changes if the row `[1,"N","A",2,50]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Order analytics, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-004 --- Show the weighted price per sold unit to two decimal places

**question_id:** `lab-sales-004`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Show the weighted price per sold unit to two decimal places. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

The ratio of totals weights each purchase by its quantity rather than giving each line one vote.

**Result.** The query below returns `[["A",50.0],["B",120.0],["C",26.0]]`.

**Real-world example**

```sql
SELECT sku,round(1.0*sum(qty*cents)/sum(qty),2)
FROM sales
WHERE qty>0
GROUP BY sku
ORDER BY sku;
```

**Walkthrough.** For C the positive sales are four units at 25 cents and one at 30. The numerator is 130 cents and the denominator is five units. The result is 26 cents per unit. Averaging the two prices directly would give 27.5.

**Expected rows in projection order**

```json
[["A",50.0],["B",120.0],["C",26.0]]
```

**Follow-up** — What changes if the row `[2,"N","B",1,120]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[["A",50.0],["C",26.0]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Order analytics, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-005 --- Find products whose listed price varies by store

**question_id:** `lab-sales-005`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find products whose listed price varies by store. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

Comparing the extremes detects any price difference under a one-price-per-store assumption.

**Result.** The query below returns `[["C",25,30]]`.

**Real-world example**

```sql
SELECT sku,min(cents),max(cents)
FROM sales
GROUP BY sku
HAVING min(cents)<>max(cents)
ORDER BY sku;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 1 output row. BY Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["C",25,30]]
```

**Follow-up** — What changes if the row `[4,"S","C",4,25]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Order analytics, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-006 --- Report the percentage of all gross sales contributed by each shop

**question_id:** `lab-sales-006`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Report the percentage of all gross sales contributed by each shop. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

The outer window sums grouped revenues and provides the same denominator on every result row.

**Result.** The query below returns `[["N",71.43],["S",28.57]]`.

**Real-world example**

```sql
SELECT shop,round(100.0*sum(qty*cents)/sum(sum(qty*cents)) OVER (),2)
FROM sales
WHERE qty>0
GROUP BY shop
ORDER BY shop;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 2 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["N",71.43],["S",28.57]]
```

**Follow-up** — What changes if the row `[4,"S","C",4,25]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[["N",100.0]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Order analytics, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-007 --- Find the product pairs that occur in the same shop

**question_id:** `lab-sales-007`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find the product pairs that occur in the same shop. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

The strict order on product codes excludes self-pairs and gives every unordered pair one orientation.

**Result.** The query below returns `[["A","B"],["A","C"],["B","C"]]`.

**Real-world example**

```sql
SELECT DISTINCT a.sku,b.sku
FROM sales a JOIN sales b ON a.shop=b.shop AND a.sku<b.sku
ORDER BY 1,2;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 3 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[["A","B"],["A","C"],["B","C"]]
```

**Follow-up** — What changes if the row `[2,"N","B",1,120]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[["A","C"]]`.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `SQLite, Order analytics, SELECT`

**Follow-ups:**

- How could extra matching rows affect this result?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-008 --- Show each SKU with the number of stores that offer it but recorded no positive sales for it

**question_id:** `lab-sales-008`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Show each SKU with the number of stores that offer it but recorded no positive sales for it. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

First classify a store and SKU pair and then count only qualifying store groups.

**Result.** The query below returns `[["A",1],["B",1]]`.

**Real-world example**

```sql
SELECT sku,count(*)
FROM (SELECT sku,shop
FROM sales
GROUP BY sku,shop
HAVING max(qty)<=0)
GROUP BY sku
ORDER BY sku;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 2 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["A",1],["B",1]]
```

**Follow-up** — What changes if the row `[3,"S","A",-1,50]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[["B",1]]`.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `SQLite, Order analytics, SELECT`

**Follow-ups:**

- How could extra matching rows affect this result?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-009 --- Return orders larger than the average signed order value in their own store

**question_id:** `lab-sales-009`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Return orders larger than the average signed order value in their own store. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

Correlate the average with the current shop so a high-volume store cannot change another store's baseline.

**Result.** The query below returns `[[1],[2],[4]]`.

**Real-world example**

```sql
SELECT id
FROM sales s
WHERE qty*cents>(SELECT avg(t.qty*t.cents)
FROM sales t
WHERE t.shop=s.shop)
ORDER BY id;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 3 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1],[2],[4]]
```

**Follow-up** — What changes if the row `[1,"N","A",2,50]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[[2],[4]]`.

**Official documentation**

- [SQLite — SQL expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Order analytics, SQL expressions`

**Follow-ups:**

- What should happen if a compared value is null?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-010 --- Compute one row showing positive units and refunded units separately

**question_id:** `lab-sales-010`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Compute one row showing positive units and refunded units separately. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

Independent aggregate filters inspect the same source and the negative sign expresses refund volume as a positive count.

**Result.** The query below returns `[[8,1]]`.

**Real-world example**

```sql
SELECT sum(qty) FILTER (WHERE qty>0),-sum(qty) FILTER (WHERE qty<0)
FROM sales;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 1 output row.

**Expected rows in projection order**

```json
[[8,1]]
```

**Follow-up** — What changes if the row `[1,"N","A",2,50]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[[6,1]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Order analytics, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-011 --- Rank all invoices by distance from the hundred-cent target

**question_id:** `lab-sales-011`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Rank all invoices by distance from the hundred-cent target. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

Compute distance from the signed amount and use the identifier to make equal deviations deterministic.

**Result.** The query below returns `[[1,0],[4,0],[2,20],[5,70],[6,100],[3,150]]`.

**Real-world example**

```sql
SELECT id,abs(qty*cents-100) AS gap
FROM sales
ORDER BY gap,id;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 6 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,0],[4,0],[2,20],[5,70],[6,100],[3,150]]
```

**Follow-up** — What changes if the row `[3,"S","A",-1,50]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[[1,0],[4,0],[2,20],[5,70],[6,100]]`.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `SQLite, Order analytics, Core functions`

**Follow-ups:**

- How should a missing field be represented in this output?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-012 --- Show stores where every line has strictly positive quantity

**question_id:** `lab-sales-012`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Show stores where every line has strictly positive quantity. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

A single zero or negative quantity defeats the minimum test for non-null quantities.

**Result.** The query below returns `[["N"]]`.

**Real-world example**

```sql
SELECT shop
FROM sales
GROUP BY shop
HAVING min(qty)>0
ORDER BY shop;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 1 output row. BY Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["N"]]
```

**Follow-up** — What changes if the row `[3,"S","A",-1,50]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[["N"],["S"]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Order analytics, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-013 --- Find gross sales lost by excluding the largest transaction in each store

**question_id:** `lab-sales-013`\
**topic_id:** `lab-sales`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Find gross sales lost by excluding the largest transaction in each store. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

The removed amount equals the value of exactly one top-ranked positive row even if multiple rows tie.

**Result.** The query below returns `[["N",120],["S",100]]`.

**Real-world example**

```sql
WITH r AS (SELECT *,row_number() OVER (PARTITION BY shop
ORDER BY qty*cents DESC,id) n
FROM sales
WHERE qty>0) SELECT shop,sum(qty*cents) FILTER (WHERE n=1)
FROM r
GROUP BY shop
ORDER BY shop;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 2 output rows. Two equal sort values still receive different positions. Add a unique tie-breaker if the identity of the first row matters.

**Expected rows in projection order**

```json
[["N",120],["S",100]]
```

**Follow-up** — What changes if the row `[4,"S","C",4,25]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[["N",120]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Order analytics, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-014 --- List product codes sold in N but never sold in S

**question_id:** `lab-sales-014`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

List product codes sold in N but never sold in S. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

A returned product in the second shop must not exclude a genuine sale in the first.

**Result.** The query below returns `[["A"],["B"]]`.

**Real-world example**

```sql
SELECT sku
FROM sales
WHERE shop='N' AND qty>0
EXCEPT SELECT sku
FROM sales
WHERE shop='S' AND qty>0
ORDER BY sku;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 2 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[["A"],["B"]]
```

**Follow-up** — What changes if the row `[1,"N","A",2,50]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[["B"]]`.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `SQLite, Order analytics, SELECT`

**Follow-ups:**

- How could extra matching rows affect this result?
- Which change to the sales data would expose an incorrect implementation of this rule?

## lab-sales-015 --- Convert a row of ordered quantities into a store's pick list

**question_id:** `lab-sales-015`\
**topic_id:** `lab-sales`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Convert a row of ordered quantities into a store's pick list. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE sales(id,shop,sku,qty,cents);
INSERT INTO sales VALUES
  (1,'N','A',2,50),
  (2,'N','B',1,120),
  (3,'S','A',-1,50),
  (4,'S','C',4,25),
  (5,'N','C',1,30),
  (6,'W','B',0,120);
```

**Answer**

Ordering inside group_concat controls the list itself rather than the order of store rows.

**Result.** The query below returns `[["N","A,B,C"],["S","C"]]`.

**Real-world example**

```sql
SELECT shop,group_concat(sku,','
ORDER BY id)
FROM sales
WHERE qty>0
GROUP BY shop
ORDER BY shop;
```

**Walkthrough.** The fixture starts with 6 rows in `sales` and returns 2 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["N","A,B,C"],["S","C"]]
```

**Follow-up** — What changes if the row `[4,"S","C",4,25]` is missing from `sales`?

With all other sample rows unchanged, the same query returns `[["N","A,B,C"]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Order analytics, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the sales data would expose an incorrect implementation of this rule?


## lab-sales-incident-01 --- An average order value weights large baskets twice

**question_id:** `lab-sales-incident-01`\
**topic_id:** `lab-sales`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An average order value weights large baskets twice. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
SELECT AVG(o.total) FROM orders o JOIN lines l ON l.order_id=o.id
```

**Answer**

**What happens.** Joining `orders` to `lines` produces one row per *line*, each carrying the order's total. `AVG(o.total)` then averages over line rows, so an order with five lines counts five times and an order with one line counts once. Large baskets dominate the "average order value". Data that exposes it: orders with different numbers of lines.

**Fix.** Aggregate at the grain the metric is defined at: one row per order, `SELECT AVG(total) FROM orders`. If you need line data too (for example to filter orders containing a product), filter with `EXISTS` instead of a join, or aggregate lines per order in a subquery first and then join that.

**Watch for.** The same fan-out problem inflates `SUM` and `COUNT` after joins. `COUNT(DISTINCT o.id)` fixes counts but not sums or averages. Decide whether refunds and cancelled orders are included. The verification: two orders, totals 100 (one line) and 300 (three lines), give 200, not 250.

**Real-world example** — corrected fragment

```sql
SELECT AVG(total) FROM orders
```

**Regression check** — Use totals 10 and 30 with one and three lines and expect 20. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `Order analytics, scenario, baskets, twice`

**Follow-ups:**

- What changes if orders with no lines must be excluded?
- How would you measure the cost on production-sized data?

# TOPIC --- Ledger windows
**topic_id:** `lab-ledger`
**priority:** `Strong`

## lab-ledger-001 --- Find the first overdraft per account starting at zero

**question_id:** `lab-ledger-001`\
**topic_id:** `lab-ledger`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Find the first overdraft per account starting at zero. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

A negative transaction is not necessarily an overdraft so calculate the balance before locating the earliest breach.

**Result.** The query below returns `[["a",3],["b",2]]`.

**Real-world example**

```sql
WITH b AS (SELECT *,sum(delta) OVER (PARTITION BY acct
ORDER BY id) bal
FROM ledger) SELECT acct,min(id)
FROM b
WHERE bal<0
GROUP BY acct
ORDER BY acct;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 2 output rows. The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Expected rows in projection order**

```json
[["a",3],["b",2]]
```

**Follow-up** — What changes if the row `[2,"b",-2]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[["a",3]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-002 --- Calculate each account's peak funding requirement to prevent overdraft

**question_id:** `lab-ledger-002`\
**topic_id:** `lab-ledger`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Calculate each account's peak funding requirement to prevent overdraft. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

The most negative cumulative point determines the minimum opening cushion and zero bounds it below.

**Result.** The query below returns `[["a",4],["b",2]]`.

**Real-world example**

```sql
WITH b AS (SELECT acct,sum(delta) OVER (PARTITION BY acct
ORDER BY id) bal
FROM ledger) SELECT acct,max(0,-min(bal))
FROM b
GROUP BY acct
ORDER BY acct;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 2 output rows. The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Expected rows in projection order**

```json
[["a",4],["b",2]]
```

**Follow-up** — What changes if the row `[2,"b",-2]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[["a",4],["b",0]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-003 --- Flag the transaction that returns each account exactly to zero

**question_id:** `lab-ledger-003`\
**topic_id:** `lab-ledger`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Flag the transaction that returns each account exactly to zero. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

Zero balance is a condition on the entire ordered prefix rather than on the latest delta.

**Result.** The query below returns `[[6],[7]]`.

**Real-world example**

```sql
WITH b AS (SELECT *,sum(delta) OVER (PARTITION BY acct
ORDER BY id) bal
FROM ledger) SELECT id
FROM b
WHERE bal=0
ORDER BY id;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 2 output rows. The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Expected rows in projection order**

```json
[[6],[7]]
```

**Follow-up** — What changes if the row `[1,"a",10]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[[7]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-004 --- Compute the remaining net change after each ledger row

**question_id:** `lab-ledger-004`\
**topic_id:** `lab-ledger`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Compute the remaining net change after each ledger row. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

Starting the frame one row ahead excludes the current posting and the empty suffix needs an explicit zero.

**Result.** The query below returns `[[1,-10],[2,2],[3,4],[4,-2],[5,-3],[6,0],[7,0]]`.

**Real-world example**

```sql
SELECT id,coalesce(sum(delta) OVER (PARTITION BY acct
ORDER BY id ROWS BETWEEN 1 FOLLOWING AND UNBOUNDED FOLLOWING),0)
FROM ledger
ORDER BY id;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 7 output rows. The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Expected rows in projection order**

```json
[[1,-10],[2,2],[3,4],[4,-2],[5,-3],[6,0],[7,0]]
```

**Follow-up** — What changes if the row `[1,"a",10]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[[2,2],[3,4],[4,-2],[5,-3],[6,0],[7,0]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-005 --- Detect direction changes between consecutive postings per account

**question_id:** `lab-ledger-005`\
**topic_id:** `lab-ledger`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Detect direction changes between consecutive postings per account. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

Opposite nonzero signs produce a negative product and the first missing predecessor does not qualify.

**Result.** The query below returns `[[3],[4],[5],[6],[7]]`.

**Real-world example**

```sql
WITH t AS (SELECT id,delta,lag(delta) OVER (PARTITION BY acct
ORDER BY id) prev
FROM ledger) SELECT id
FROM t
WHERE delta*prev<0
ORDER BY id;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 5 output rows. The first row in each partition has no predecessor. Inspect its fallback before interpreting the first difference.

**Expected rows in projection order**

```json
[[3],[4],[5],[6],[7]]
```

**Follow-up** — What changes if the row `[3,"a",-14]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[[5],[6],[7]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-006 --- Show the balance immediately before each transaction

**question_id:** `lab-ledger-006`\
**topic_id:** `lab-ledger`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Show the balance immediately before each transaction. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

The frame ends before the current posting and an empty opening frame represents a zero starting balance.

**Result.** The query below returns `[[1,0],[2,0],[3,10],[4,-4],[5,-2],[6,2],[7,3]]`.

**Real-world example**

```sql
SELECT id,coalesce(sum(delta) OVER (PARTITION BY acct
ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING),0)
FROM ledger
ORDER BY id;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 7 output rows. The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Expected rows in projection order**

```json
[[1,0],[2,0],[3,10],[4,-4],[5,-2],[6,2],[7,3]]
```

**Follow-up** — What changes if the row `[2,"b",-2]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[[1,0],[3,10],[4,-4],[5,0],[6,2],[7,5]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-007 --- Identify the biggest absolute posting for every account including ties

**question_id:** `lab-ledger-007`\
**topic_id:** `lab-ledger`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Identify the biggest absolute posting for every account including ties. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

Ranking by magnitude groups debits and credits of equal size and rank preserves ties at the cutoff.

**Result.** The query below returns `[["a",3],["b",5]]`.

**Real-world example**

```sql
WITH r AS (SELECT *,rank() OVER (PARTITION BY acct
ORDER BY abs(delta) DESC) AS pos
FROM ledger) SELECT acct,id
FROM r
WHERE pos=1
ORDER BY acct,id;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 2 output rows. Scores 9, 9 and 7 receive ranks 1, 1 and 3. Two rows have already occupied the first two positions.

**Expected rows in projection order**

```json
[["a",3],["b",5]]
```

**Follow-up** — What changes if the row `[3,"a",-14]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[["a",1],["b",5]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-008 --- Pair the first and last posting amount of each account

**question_id:** `lab-ledger-008`\
**topic_id:** `lab-ledger`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Pair the first and last posting amount of each account. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

A full frame is necessary because a running frame makes the current posting look like the final one.

**Result.** The query below returns `[["a",10,-2],["b",-2,-3]]`.

**Real-world example**

```sql
WITH w AS (SELECT acct,first_value(delta) OVER f AS first_amt,last_value(delta) OVER f AS last_amt
FROM ledger WINDOW f AS (PARTITION BY acct
ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)) SELECT DISTINCT acct,first_amt,last_amt
FROM w
ORDER BY acct;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 2 output rows. The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Expected rows in projection order**

```json
[["a",10,-2],["b",-2,-3]]
```

**Follow-up** — What changes if the row `[2,"b",-2]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[["a",10,-2],["b",5,-3]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-009 --- Assign each account's transactions to alternating reconciliation teams

**question_id:** `lab-ledger-009`\
**topic_id:** `lab-ledger`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Assign each account's transactions to alternating reconciliation teams. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

A local sequence removes gaps caused by interleaved accounts and modulo alternates team assignments.

**Result.** The query below returns `[[1,0],[2,0],[3,1],[4,0],[5,1],[6,1],[7,0]]`.

**Real-world example**

```sql
SELECT id,(row_number() OVER (PARTITION BY acct
ORDER BY id)-1)%2
FROM ledger
ORDER BY id;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 7 output rows. Two equal sort values still receive different positions. Add a unique tie-breaker if the identity of the first row matters.

**Expected rows in projection order**

```json
[[1,0],[2,0],[3,1],[4,0],[5,1],[6,1],[7,0]]
```

**Follow-up** — What changes if the row `[1,"a",10]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[[2,0],[3,0],[4,1],[5,1],[6,0],[7,0]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-010 --- Calculate a transaction's share of absolute account movement

**question_id:** `lab-ledger-010`\
**topic_id:** `lab-ledger`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Calculate a transaction's share of absolute account movement. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

Absolute values avoid cancelling opposite transfers and a zero total gives an undefined share.

**Result.** The query below returns `[[1,0.313],[2,0.2],[3,0.438],[4,0.188],[5,0.5],[6,0.063],[7,0.3]]`.

**Real-world example**

```sql
SELECT id,round(1.0*abs(delta)/nullif(sum(abs(delta)) OVER (PARTITION BY acct),0),3)
FROM ledger
ORDER BY id;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 7 output rows. The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Expected rows in projection order**

```json
[[1,0.313],[2,0.2],[3,0.438],[4,0.188],[5,0.5],[6,0.063],[7,0.3]]
```

**Follow-up** — What changes if the row `[6,"a",-2]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[[1,0.333],[2,0.2],[3,0.467],[4,0.2],[5,0.5],[7,0.3]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-011 --- Find accounts whose credits exactly offset their debits and contain both

**question_id:** `lab-ledger-011`\
**topic_id:** `lab-ledger`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find accounts whose credits exactly offset their debits and contain both. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

The sign checks rule out accounts containing only zero adjustments despite their zero total.

**Result.** The query below returns `[["a"],["b"]]`.

**Real-world example**

```sql
SELECT acct
FROM ledger
GROUP BY acct
HAVING sum(delta)=0 AND min(delta)<0 AND max(delta)>0
ORDER BY acct;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 2 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["a"],["b"]]
```

**Follow-up** — What changes if the row `[1,"a",10]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[["b"]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Ledger windows, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-012 --- Measure the number of intervening global postings before an account is seen again

**question_id:** `lab-ledger-012`\
**topic_id:** `lab-ledger`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Measure the number of intervening global postings before an account is seen again. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

The subtraction relies on contiguous global identifiers and leaves the final posting per account without a successor.

**Result.** The query below returns `[[1,1],[2,2],[3,0],[4,1],[5,1],[6,null],[7,null]]`.

**Real-world example**

```sql
SELECT id,lead(id) OVER (PARTITION BY acct
ORDER BY id)-id-1
FROM ledger
ORDER BY id;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 7 output rows. The final row in each partition has no successor. A missing next value can mean that the interval remains open.

**Expected rows in projection order**

```json
[[1,1],[2,2],[3,0],[4,1],[5,1],[6,null],[7,null]]
```

**Follow-up** — What changes if the row `[1,"a",10]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[[2,2],[3,0],[4,1],[5,1],[6,null],[7,null]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-013 --- Extract the second debit per account in posting order

**question_id:** `lab-ledger-013`\
**topic_id:** `lab-ledger`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Extract the second debit per account in posting order. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

Filtering before numbering makes the ordinal count only debits rather than all transactions.

**Result.** The query below returns `[["a",6],["b",7]]`.

**Real-world example**

```sql
WITH d AS (SELECT *,row_number() OVER (PARTITION BY acct
ORDER BY id) n
FROM ledger
WHERE delta<0) SELECT acct,id
FROM d
WHERE n=2
ORDER BY acct;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 2 output rows. Two equal sort values still receive different positions. Add a unique tie-breaker if the identity of the first row matters.

**Expected rows in projection order**

```json
[["a",6],["b",7]]
```

**Follow-up** — What changes if the row `[2,"b",-2]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[["a",6]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-014 --- Report cumulative maximum drawdown from a prior balance peak per account

**question_id:** `lab-ledger-014`\
**topic_id:** `lab-ledger`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Report cumulative maximum drawdown from a prior balance peak per account. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

Two window passes separate balance computation from peak tracking and the opening zero is another candidate peak.

**Result.** The query below returns `[["a",14],["b",3]]`.

**Real-world example**

```sql
WITH b AS (SELECT *,sum(delta) OVER (PARTITION BY acct
ORDER BY id) bal
FROM ledger),p AS (SELECT *,max(bal) OVER (PARTITION BY acct
ORDER BY id) peak
FROM b) SELECT acct,max(max(peak,0)-bal)
FROM p
GROUP BY acct
ORDER BY acct;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 2 output rows. The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Expected rows in projection order**

```json
[["a",14],["b",3]]
```

**Follow-up** — What changes if the row `[3,"a",-14]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[["a",2],["b",3]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?

## lab-ledger-015 --- Return the shortest prefix length that reaches a positive balance

**question_id:** `lab-ledger-015`\
**topic_id:** `lab-ledger`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Return the shortest prefix length that reaches a positive balance. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE ledger(id,acct,delta);
INSERT INTO ledger VALUES
  (1,'a',10),
  (2,'b',-2),
  (3,'a',-14),
  (4,'a',6),
  (5,'b',5),
  (6,'a',-2),
  (7,'b',-3);
```

**Answer**

The account-local ordinal measures prefix length even with interleaved identifiers.

**Result.** The query below returns `[["a",1],["b",2]]`.

**Real-world example**

```sql
WITH b AS (SELECT acct,row_number() OVER f n,sum(delta) OVER f bal
FROM ledger WINDOW f AS (PARTITION BY acct
ORDER BY id)) SELECT acct,min(n)
FROM b
WHERE bal>0
GROUP BY acct
ORDER BY acct;
```

**Walkthrough.** The fixture starts with 7 rows in `ledger` and returns 2 output rows. Two equal sort values still receive different positions. Add a unique tie-breaker if the identity of the first row matters.

**Expected rows in projection order**

```json
[["a",1],["b",2]]
```

**Follow-up** — What changes if the row `[1,"a",10]` is missing from `ledger`?

With all other sample rows unchanged, the same query returns `[["b",2]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Ledger windows, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the ledger data would expose an incorrect implementation of this rule?


## lab-ledger-incident-01 --- Tied ledger entries show the same running balance

**question_id:** `lab-ledger-incident-01`\
**topic_id:** `lab-ledger`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Tied ledger entries show the same running balance. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
SUM(delta) OVER(ORDER BY ts)
```

**Answer**

**What happens.** A window with `ORDER BY ts` and no frame clause uses the default `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. RANGE treats rows with the same `ts` as *peers* and includes all of them at once, so two entries at the same timestamp both show the balance after *both* deltas, and the intermediate balance never appears. Data that exposes it: two entries with an identical timestamp.

**Fix.** Make the order unique and use a physical row frame: `SUM(delta) OVER (ORDER BY ts, id ROWS UNBOUNDED PRECEDING)`. Each row then includes exactly itself and the rows before it, in a deterministic order.

**Watch for.** For per-account balances add `PARTITION BY account_id`. The tiebreaker must reflect the real posting order (an increasing ID or sequence), otherwise the order of tied rows is arbitrary. The verification: entries `(t1, +100, id 1)` and `(t1, −30, id 2)` give running balances 100 then 70.

**Real-world example** — corrected fragment

```sql
SUM(delta) OVER(ORDER BY ts,id ROWS UNBOUNDED PRECEDING)
```

**Regression check** — Insert tied deltas 3 and 4 and expect 3 then 7. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `Ledger windows, scenario, running, balance`

**Follow-ups:**

- What changes if the balance resets per account?
- How would you measure the cost on production-sized data?

# TOPIC --- Hierarchy queries
**topic_id:** `lab-directory`
**priority:** `Strong`

## lab-directory-001 --- Display employees whose pay exceeds their direct manager's

**question_id:** `lab-directory-001`\
**topic_id:** `lab-directory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Display employees whose pay exceeds their direct manager's. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

Separate aliases give the employee and manager distinct roles and the root lacks a matching manager.

**Result.** The query below returns `[["Kai","Ira"],["Li","Jo"]]`.

**Real-world example**

```sql
SELECT s.name,m.name
FROM staff s JOIN staff m ON s.boss=m.id
WHERE s.pay>m.pay
ORDER BY s.id;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 2 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[["Kai","Ira"],["Li","Jo"]]
```

**Follow-up** — What changes if the row `[1,"Ira",null,100]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[["Li","Jo"]]`.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `SQLite, Hierarchy queries, SELECT`

**Follow-ups:**

- How could extra matching rows affect this result?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-002 --- List leaf positions without direct reports

**question_id:** `lab-directory-002`\
**topic_id:** `lab-directory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

List leaf positions without direct reports. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

Testing lack of children works even when root rows have a null manager key.

**Result.** The query below returns `[["Kai"],["Mo"],["Noa"]]`.

**Real-world example**

```sql
SELECT s.name
FROM staff s
WHERE NOT EXISTS(SELECT 1
FROM staff c
WHERE c.boss=s.id)
ORDER BY s.id;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 3 output rows. Try one outer row with two matches and another with none. Only the second survives, regardless of how many matches the first has.

**Expected rows in projection order**

```json
[["Kai"],["Mo"],["Noa"]]
```

**Follow-up** — What changes if the row `[3,"Kai",1,110]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[["Mo"],["Noa"]]`.

**Official documentation**

- [SQLite — SQL expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Hierarchy queries, SQL expressions`

**Follow-ups:**

- What should happen if a compared value is null?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-003 --- List the names of all ancestors of Noa from nearest to farthest

**question_id:** `lab-directory-003`\
**topic_id:** `lab-directory`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

List the names of all ancestors of Noa from nearest to farthest. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

Each recursive step follows one manager link and the recorded depth gives the requested order in an acyclic tree.

**Result.** The query below returns `[["Li"],["Jo"],["Ira"]]`.

**Real-world example**

```sql
WITH RECURSIVE up(id,d) AS (SELECT boss,1
FROM staff
WHERE name='Noa'
UNION ALL SELECT s.boss,u.d+1
FROM up u JOIN staff s ON s.id=u.id
WHERE s.boss IS NOT NULL) SELECT name
FROM up JOIN staff USING(id)
ORDER BY d;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 3 output rows. Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Expected rows in projection order**

```json
[["Li"],["Jo"],["Ira"]]
```

**Follow-up** — What changes if the row `[4,"Li",2,90]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — Common table expressions](https://www.sqlite.org/lang_with.html)

**Keywords:** `SQLite, Hierarchy queries, Common table expressions`

**Follow-ups:**

- What intermediate rows would you inspect first when debugging this result?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-004 --- Compute the total payroll below Jo including Jo

**question_id:** `lab-directory-004`\
**topic_id:** `lab-directory`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Compute the total payroll below Jo including Jo. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

Seed with the manager and traverse toward children so every reachable employee contributes once.

**Result.** The query below returns `[[275]]`.

**Real-world example**

```sql
WITH RECURSIVE team(id) AS (SELECT id
FROM staff
WHERE name='Jo' UNION SELECT s.id
FROM staff s JOIN team t ON s.boss=t.id) SELECT sum(pay)
FROM team JOIN staff USING(id);
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 1 output row. RECURSIVE Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Expected rows in projection order**

```json
[[275]]
```

**Follow-up** — What changes if the row `[4,"Li",2,90]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[[145]]`.

**Official documentation**

- [SQLite — Common table expressions](https://www.sqlite.org/lang_with.html)

**Keywords:** `SQLite, Hierarchy queries, Common table expressions`

**Follow-ups:**

- What intermediate rows would you inspect first when debugging this result?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-005 --- Count positions at each level from the top

**question_id:** `lab-directory-005`\
**topic_id:** `lab-directory`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Count positions at each level from the top. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

Start the root at zero and increment the depth as each child is discovered in this tree.

**Result.** The query below returns `[[0,1],[1,2],[2,2],[3,1]]`.

**Real-world example**

```sql
WITH RECURSIVE tree(id,d) AS (SELECT id,0
FROM staff
WHERE boss IS NULL
UNION ALL SELECT s.id,t.d+1
FROM staff s JOIN tree t ON s.boss=t.id) SELECT d,count(*)
FROM tree
GROUP BY d
ORDER BY d;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 4 output rows. Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Expected rows in projection order**

```json
[[0,1],[1,2],[2,2],[3,1]]
```

**Follow-up** — What changes if the row `[1,"Ira",null,100]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — Common table expressions](https://www.sqlite.org/lang_with.html)

**Keywords:** `SQLite, Hierarchy queries, Common table expressions`

**Follow-ups:**

- What intermediate rows would you inspect first when debugging this result?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-006 --- Construct a readable organization path for every employee

**question_id:** `lab-directory-006`\
**topic_id:** `lab-directory`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Construct a readable organization path for every employee. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

The recursive state carries a complete ancestor path so each child needs only one concatenation.

**Result.** The query below returns `[[1,"Ira"],[2,"Ira/Jo"],[3,"Ira/Kai"],[4,"Ira/Jo/Li"],[5,"Ira/Jo/Mo"],[6,"Ira/Jo/Li/Noa"]]`.

**Real-world example**

```sql
WITH RECURSIVE tree(id,path) AS (SELECT id,name
FROM staff
WHERE boss IS NULL
UNION ALL SELECT s.id,printf('%s/%s',t.path,s.name)
FROM tree t JOIN staff s ON s.boss=t.id) SELECT id,path
FROM tree
ORDER BY id;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 6 output rows. Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Expected rows in projection order**

```json
[[1,"Ira"],[2,"Ira/Jo"],[3,"Ira/Kai"],[4,"Ira/Jo/Li"],[5,"Ira/Jo/Mo"],[6,"Ira/Jo/Li/Noa"]]
```

**Follow-up** — What changes if the row `[1,"Ira",null,100]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — Common table expressions](https://www.sqlite.org/lang_with.html)

**Keywords:** `SQLite, Hierarchy queries, Common table expressions`

**Follow-ups:**

- What intermediate rows would you inspect first when debugging this result?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-007 --- Find employees who share a manager without mirrored pairs

**question_id:** `lab-directory-007`\
**topic_id:** `lab-directory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find employees who share a manager without mirrored pairs. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

The inequality creates a single ordering of each sibling pair and null manager values do not compare equal.

**Result.** The query below returns `[["Jo","Kai"],["Li","Mo"]]`.

**Real-world example**

```sql
SELECT a.name,b.name
FROM staff a JOIN staff b ON a.boss=b.boss AND a.id<b.id
ORDER BY a.id,b.id;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 2 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[["Jo","Kai"],["Li","Mo"]]
```

**Follow-up** — What changes if the row `[2,"Jo",1,80]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[["Li","Mo"]]`.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `SQLite, Hierarchy queries, SELECT`

**Follow-ups:**

- How could extra matching rows affect this result?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-008 --- Find managers who have at least one manager reporting to them

**question_id:** `lab-directory-008`\
**topic_id:** `lab-directory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find managers who have at least one manager reporting to them. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

Two reporting edges identify a grandparent position and distinct names assume uniqueness in this sample.

**Result.** The query below returns `[["Ira"],["Jo"]]`.

**Real-world example**

```sql
SELECT DISTINCT a.name
FROM staff a JOIN staff b ON b.boss=a.id JOIN staff c ON c.boss=b.id
ORDER BY a.name;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 2 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[["Ira"],["Jo"]]
```

**Follow-up** — What changes if the row `[2,"Jo",1,80]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `SQLite, Hierarchy queries, SELECT`

**Follow-ups:**

- How could extra matching rows affect this result?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-009 --- Show the pay gap between the highest and lowest direct reports

**question_id:** `lab-directory-009`\
**topic_id:** `lab-directory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Show the pay gap between the highest and lowest direct reports. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

Grouping by manager confines the spread to siblings and a one-person group has zero spread.

**Result.** The query below returns `[[1,30],[2,25],[4,0]]`.

**Real-world example**

```sql
SELECT boss,max(pay)-min(pay)
FROM staff
WHERE boss IS NOT NULL
GROUP BY boss
ORDER BY boss;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 3 output rows. Try one outer row with two matches and another with none. Only the second survives, regardless of how many matches the first has.

**Expected rows in projection order**

```json
[[1,30],[2,25],[4,0]]
```

**Follow-up** — What changes if the row `[6,"Noa",4,40]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[[1,30],[2,25]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Hierarchy queries, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-010 --- Return the nearest shared ancestor of Li and Mo

**question_id:** `lab-directory-010`\
**topic_id:** `lab-directory`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Return the nearest shared ancestor of Li and Mo. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

Keep both starting identifiers during traversal and minimize the combined distance among shared ancestors.

**Result.** The query below returns `[[2]]`.

**Real-world example**

```sql
WITH RECURSIVE a(src,id,d) AS (SELECT id,boss,1
FROM staff
WHERE name IN ('Li','Mo')
UNION ALL SELECT a.src,s.boss,d+1
FROM a JOIN staff s ON s.id=a.id
WHERE s.boss IS NOT NULL) SELECT id
FROM a
GROUP BY id
HAVING count(DISTINCT src)=2
ORDER BY sum(d),id LIMIT 1;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 1 output row. RECURSIVE Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Expected rows in projection order**

```json
[[2]]
```

**Follow-up** — What changes if the row `[4,"Li",2,90]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — Common table expressions](https://www.sqlite.org/lang_with.html)

**Keywords:** `SQLite, Hierarchy queries, Common table expressions`

**Follow-ups:**

- What intermediate rows would you inspect first when debugging this result?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-011 --- Calculate the size of every reporting subtree excluding the manager

**question_id:** `lab-directory-011`\
**topic_id:** `lab-directory`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Calculate the size of every reporting subtree excluding the manager. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

Seeding every employee as a root preserves leaves and subtracting the seed removes the employee from their own count.

**Result.** The query below returns `[[1,5],[2,3],[3,0],[4,1],[5,0],[6,0]]`.

**Real-world example**

```sql
WITH RECURSIVE links(root,id) AS (SELECT id,id
FROM staff UNION SELECT l.root,s.id
FROM links l JOIN staff s ON s.boss=l.id) SELECT root,count(*)-1
FROM links
GROUP BY root
ORDER BY root;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 6 output rows. Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Expected rows in projection order**

```json
[[1,5],[2,3],[3,0],[4,1],[5,0],[6,0]]
```

**Follow-up** — What changes if the row `[1,"Ira",null,100]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[[2,3],[3,0],[4,1],[5,0],[6,0]]`.

**Official documentation**

- [SQLite — Common table expressions](https://www.sqlite.org/lang_with.html)

**Keywords:** `SQLite, Hierarchy queries, Common table expressions`

**Follow-ups:**

- What intermediate rows would you inspect first when debugging this result?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-012 --- List direct reports paid above their sibling group average

**question_id:** `lab-directory-012`\
**topic_id:** `lab-directory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

List direct reports paid above their sibling group average. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

The partition compares staff only with others sharing a manager and includes the current employee in the group mean.

**Result.** The query below returns `[["Kai"],["Li"]]`.

**Real-world example**

```sql
WITH r AS (SELECT *,avg(pay) OVER (PARTITION BY boss) mean
FROM staff
WHERE boss IS NOT NULL) SELECT name
FROM r
WHERE pay>mean
ORDER BY id;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 2 output rows. The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Expected rows in projection order**

```json
[["Kai"],["Li"]]
```

**Follow-up** — What changes if the row `[2,"Jo",1,80]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[["Li"]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Hierarchy queries, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-013 --- Compare each manager's salary with total direct-report pay

**question_id:** `lab-directory-013`\
**topic_id:** `lab-directory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Compare each manager's salary with total direct-report pay. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

The manager salary belongs in the grouping key because summing it after the join would multiply it by headcount.

**Result.** The query below returns `[["Ira",100,190],["Jo",80,155],["Li",90,40]]`.

**Real-world example**

```sql
SELECT m.name,m.pay,sum(s.pay)
FROM staff m JOIN staff s ON s.boss=m.id
GROUP BY m.id,m.name,m.pay
ORDER BY m.id;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 3 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["Ira",100,190],["Jo",80,155],["Li",90,40]]
```

**Follow-up** — What changes if the row `[1,"Ira",null,100]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[["Jo",80,155],["Li",90,40]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Hierarchy queries, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-014 --- Show every position with a depth-two supervisor when available

**question_id:** `lab-directory-014`\
**topic_id:** `lab-directory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Show every position with a depth-two supervisor when available. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

Both edges need outer joins to retain the root and its direct reports in the final list.

**Result.** The query below returns `[["Ira",null],["Jo",null],["Kai",null],["Li","Ira"],["Mo","Ira"],["Noa","Jo"]]`.

**Real-world example**

```sql
SELECT e.name,g.name
FROM staff e
LEFT JOIN staff m ON e.boss=m.id
LEFT JOIN staff g ON m.boss=g.id
ORDER BY e.id;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 6 output rows. Trace one left row without a match. It survives with null right columns, so counting a right-side key differs from counting all rows.

**Expected rows in projection order**

```json
[["Ira",null],["Jo",null],["Kai",null],["Li","Ira"],["Mo","Ira"],["Noa","Jo"]]
```

**Follow-up** — What changes if the row `[1,"Ira",null,100]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[["Jo",null],["Kai",null],["Li",null],["Mo",null],["Noa","Jo"]]`.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `SQLite, Hierarchy queries, SELECT`

**Follow-ups:**

- How could extra matching rows affect this result?
- Which change to the staff data would expose an incorrect implementation of this rule?

## lab-directory-015 --- Rank salaries as a cumulative fraction of the workforce

**question_id:** `lab-directory-015`\
**topic_id:** `lab-directory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Rank salaries as a cumulative fraction of the workforce. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE staff(id,name,boss,pay);
INSERT INTO staff VALUES
  (1,'Ira',NULL,100),
  (2,'Jo',1,80),
  (3,'Kai',1,110),
  (4,'Li',2,90),
  (5,'Mo',2,65),
  (6,'Noa',4,40);
```

**Answer**

Cumulative distribution measures the fraction at or below each salary and gives equal salaries the same endpoint.

**Result.** The query below returns `[["Noa",0.167],["Mo",0.333],["Jo",0.5],["Li",0.667],["Ira",0.833],["Kai",1.0]]`.

**Real-world example**

```sql
SELECT name,round(cume_dist() OVER (ORDER BY pay),3)
FROM staff
ORDER BY pay,id;
```

**Walkthrough.** The fixture starts with 6 rows in `staff` and returns 6 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[["Noa",0.167],["Mo",0.333],["Jo",0.5],["Li",0.667],["Ira",0.833],["Kai",1.0]]
```

**Follow-up** — What changes if the row `[1,"Ira",null,100]` is missing from `staff`?

With all other sample rows unchanged, the same query returns `[["Noa",0.2],["Mo",0.4],["Jo",0.6],["Li",0.8],["Kai",1.0]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Hierarchy queries, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the staff data would expose an incorrect implementation of this rule?


## lab-directory-incident-01 --- A recursive directory query loops on a cycle

**question_id:** `lab-directory-incident-01`\
**topic_id:** `lab-directory`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A recursive directory query loops on a cycle. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
WITH RECURSIVE tree(id) AS (SELECT 1 UNION ALL SELECT d.id FROM dirs d JOIN tree t ON d.parent=t.id)
```

**Answer**

**What happens.** A recursive CTE with `UNION ALL` keeps adding rows as long as the recursive step returns any. If the data contains a cycle (A's parent is B and B's parent is A, often from a bad move operation), the recursion revisits the same IDs forever, and the query runs until it hits a limit or exhausts memory. Data that exposes it: one cycle anywhere reachable from the root.

**Fix.** For an ID-only traversal in SQLite, use `UNION` instead of `UNION ALL`. SQLite discards rows that are already in the result, so each ID is visited once and the recursion terminates. If you need the path or depth per row, track visited IDs in a path string and stop when the next ID is already in it (`instr(path, '/' || id || '/') = 0`), and add a depth limit as a safety net.

**Watch for.** Also prevent cycles at write time: reject a move that would make a folder its own ancestor. The verification: with dirs `1→2→3→2`, the query returns `{1, 2, 3}` and terminates.

**Real-world example** — corrected fragment

```sql
WITH RECURSIVE tree(id) AS (SELECT 1 UNION SELECT d.id FROM dirs d JOIN tree t ON d.parent=t.id) SELECT * FROM tree
```

**Regression check** — Link 1 to 2 and back and expect two IDs. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [SQLite — recursive common table expressions](https://www.sqlite.org/lang_with.html#recursive_common_table_expressions)

**Keywords:** `Hierarchy queries, scenario, loops, cycle`

**Follow-ups:**

- What changes if the report must also display depth?
- How would you measure the cost on production-sized data?

# TOPIC --- Session reports
**topic_id:** `lab-sessions`
**priority:** `Strong`

## lab-sessions-001 --- Generate a complete list of missing visit days for each user in days one through four

**question_id:** `lab-sessions-001`\
**topic_id:** `lab-sessions`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Generate a complete list of missing visit days for each user in days one through four. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

Build the full user and day grid before subtracting observed pairs so internal and edge gaps are both visible.

**Result.** The query below returns `[[1,2],[2,2],[2,3],[3,1],[3,3]]`.

**Real-world example**

```sql
WITH RECURSIVE days(d) AS (VALUES(1)
UNION ALL SELECT d+1
FROM days
WHERE d<4) SELECT DISTINCT uid,d
FROM visits CROSS JOIN days
EXCEPT SELECT uid,day
FROM visits
ORDER BY 1,2;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 5 output rows. Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Expected rows in projection order**

```json
[[1,2],[2,2],[2,3],[3,1],[3,3]]
```

**Follow-up** — What changes if the row `[1,1,10]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[1,1],[1,2],[2,2],[2,3],[3,1],[3,3]]`.

**Official documentation**

- [SQLite — Common table expressions](https://www.sqlite.org/lang_with.html)

**Keywords:** `SQLite, Session reports, Common table expressions`

**Follow-ups:**

- What intermediate rows would you inspect first when debugging this result?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-002 --- Measure the largest interval between visits for each learner

**question_id:** `lab-sessions-002`\
**topic_id:** `lab-sessions`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Measure the largest interval between visits for each learner. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

The lag resets for each user and MAX ignores the first undefined interval.

**Result.** The query below returns `[[1,2],[2,3],[3,2]]`.

**Real-world example**

```sql
WITH v AS (SELECT uid,day-lag(day) OVER (PARTITION BY uid
ORDER BY day) gap
FROM visits) SELECT uid,max(gap)
FROM v
GROUP BY uid
ORDER BY uid;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 3 output rows. The first row in each partition has no predecessor. Inspect its fallback before interpreting the first difference.

**Expected rows in projection order**

```json
[[1,2],[2,3],[3,2]]
```

**Follow-up** — What changes if the row `[1,1,10]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[1,1],[2,3],[3,2]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Session reports, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-003 --- Compute day-one retention by acquisition day

**question_id:** `lab-sessions-003`\
**topic_id:** `lab-sessions`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Compute day-one retention by acquisition day. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

The next-day predicate belongs in the join to retain nonreturning users in the cohort denominator.

**Result.** The query below returns `[[1,0,2],[2,0,1]]`.

**Real-world example**

```sql
WITH a AS (SELECT uid,min(day) joined
FROM visits
GROUP BY uid) SELECT joined,count(DISTINCT v.uid),count(DISTINCT a.uid)
FROM a
LEFT JOIN visits v ON v.uid=a.uid AND v.day=a.joined+1
GROUP BY joined
ORDER BY joined;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 2 output rows. Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Expected rows in projection order**

```json
[[1,0,2],[2,0,1]]
```

**Follow-up** — What changes if the row `[3,2,45]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[1,0,2],[4,0,1]]`.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `SQLite, Session reports, SELECT`

**Follow-ups:**

- How could extra matching rows affect this result?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-004 --- Identify users active on both the earliest and latest global day

**question_id:** `lab-sessions-004`\
**topic_id:** `lab-sessions`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Identify users active on both the earliest and latest global day. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

Intersect the endpoint populations without requiring activity on any middle day.

**Result.** The query below returns `[[1],[2]]`.

**Real-world example**

```sql
SELECT uid
FROM visits
WHERE day=(SELECT min(day)
FROM visits)
INTERSECT SELECT uid
FROM visits
WHERE day=(SELECT max(day)
FROM visits)
ORDER BY uid;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 2 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1],[2]]
```

**Follow-up** — What changes if the row `[1,1,10]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[2]]`.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `SQLite, Session reports, SELECT`

**Follow-ups:**

- How could extra matching rows affect this result?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-005 --- Compute per-day minutes excluding the highest contributor

**question_id:** `lab-sessions-005`\
**topic_id:** `lab-sessions`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Compute per-day minutes excluding the highest contributor. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

One visit per person per day lets subtraction remove exactly one maximum even on a tie.

**Result.** The query below returns `[[1,10],[2,0],[3,0],[4,15]]`.

**Real-world example**

```sql
SELECT day,sum(minutes)-max(minutes)
FROM visits
GROUP BY day
ORDER BY day;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 4 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[[1,10],[2,0],[3,0],[4,15]]
```

**Follow-up** — What changes if the row `[1,3,20]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[1,10],[2,0],[4,15]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Session reports, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-006 --- Assign each learner to a time-spent quartile for review

**question_id:** `lab-sessions-006`\
**topic_id:** `lab-sessions`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Assign each learner to a time-spent quartile for review. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

NTILE distributes whole rows and fewer learners than buckets leave some quartiles empty.

**Result.** The query below returns `[[1,3],[2,2],[3,1]]`.

**Real-world example**

```sql
WITH u AS (SELECT uid,sum(minutes) n
FROM visits
GROUP BY uid) SELECT uid,ntile(4) OVER (ORDER BY n DESC,uid)
FROM u
ORDER BY uid;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 3 output rows. Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Expected rows in projection order**

```json
[[1,3],[2,2],[3,1]]
```

**Follow-up** — What changes if the row `[2,1,30]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[1,2],[2,3],[3,1]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Session reports, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-007 --- List days where returning visitors outnumber new visitors

**question_id:** `lab-sessions-007`\
**topic_id:** `lab-sessions`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

List days where returning visitors outnumber new visitors. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

SQLite comparisons yield numeric flags and a single daily row per visitor makes their sums visitor counts.

**Result.** The query below returns `[[3],[4]]`.

**Real-world example**

```sql
WITH u AS (SELECT *,min(day) OVER (PARTITION BY uid) joined
FROM visits) SELECT day
FROM u
GROUP BY day
HAVING sum(day>joined)>sum(day=joined)
ORDER BY day;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 2 output rows. The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Expected rows in projection order**

```json
[[3],[4]]
```

**Follow-up** — What changes if the row `[1,1,10]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[4]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Session reports, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-008 --- Give each user a percentage change from first to final session length

**question_id:** `lab-sessions-008`\
**topic_id:** `lab-sessions`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Give each user a percentage change from first to final session length. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

Opposite row numbers isolate the endpoints and the initial length defines the percentage base.

**Result.** The query below returns `[[1,-50.0],[2,-66.7],[3,-66.7]]`.

**Real-world example**

```sql
WITH s AS (SELECT uid,minutes,day,row_number() OVER (PARTITION BY uid
ORDER BY day) f,row_number() OVER (PARTITION BY uid
ORDER BY day DESC) l
FROM visits) SELECT uid,round(100.0*max(minutes) FILTER(WHERE l=1)/nullif(max(minutes) FILTER(WHERE f=1),0)-100,1)
FROM s
GROUP BY uid
ORDER BY uid;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 3 output rows. Two equal sort values still receive different positions. Add a unique tie-breaker if the identity of the first row matters.

**Expected rows in projection order**

```json
[[1,-50.0],[2,-66.7],[3,-66.7]]
```

**Follow-up** — What changes if the row `[2,1,30]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[1,-50.0],[2,0.0],[3,-66.7]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Session reports, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-009 --- Find the busiest day by distinct visitors with earliest-day tie breaking

**question_id:** `lab-sessions-009`\
**topic_id:** `lab-sessions`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find the busiest day by distinct visitors with earliest-day tie breaking. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

Sort grouped populations before limiting and choose the smaller day when two counts match.

**Result.** The query below returns `[[4]]`.

**Real-world example**

```sql
SELECT day
FROM visits
GROUP BY day
ORDER BY count(DISTINCT uid) DESC,day LIMIT 1;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 1 output row. BY Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[[4]]
```

**Follow-up** — What changes if the row `[1,4,5]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[1]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Session reports, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-010 --- Count the days since the last visit at a common reporting cutoff of day seven

**question_id:** `lab-sessions-010`\
**topic_id:** `lab-sessions`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Count the days since the last visit at a common reporting cutoff of day seven. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

Restrict visits to the reporting horizon before selecting the most recent observation.

**Result.** The query below returns `[[1,3],[2,3],[3,3]]`.

**Real-world example**

```sql
SELECT uid,7-max(day)
FROM visits
WHERE day<=7
GROUP BY uid
ORDER BY uid;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 3 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[[1,3],[2,3],[3,3]]
```

**Follow-up** — What changes if the row `[1,4,5]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[1,4],[2,3],[3,3]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Session reports, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-011 --- Sum earlier visit minutes followed by another visit after day two

**question_id:** `lab-sessions-011`\
**topic_id:** `lab-sessions`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Sum earlier visit minutes followed by another visit after day two. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

A correlated existence check counts each qualifying earlier visit once even if many later visits satisfy it.

**Result.** The query below returns `[[105]]`.

**Real-world example**

```sql
SELECT sum(minutes)
FROM visits v
WHERE EXISTS(SELECT 1
FROM visits w
WHERE w.uid=v.uid AND w.day>2 AND w.day>v.day);
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 1 output row.

**Expected rows in projection order**

```json
[[105]]
```

**Follow-up** — What changes if the row `[1,1,10]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[95]]`.

**Official documentation**

- [SQLite — SQL expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, Session reports, SQL expressions`

**Follow-ups:**

- What should happen if a compared value is null?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-012 --- Return the moving average of daily total minutes over two observed days

**question_id:** `lab-sessions-012`\
**topic_id:** `lab-sessions`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Return the moving average of daily total minutes over two observed days. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

The grouping creates a daily grain before the window and the first average has just one input.

**Result.** The query below returns `[[1,40.0],[2,42.5],[3,32.5],[4,25.0]]`.

**Real-world example**

```sql
SELECT day,avg(sum(minutes)) OVER (ORDER BY day ROWS BETWEEN 1 PRECEDING AND CURRENT ROW)
FROM visits
GROUP BY day
ORDER BY day;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 4 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[[1,40.0],[2,42.5],[3,32.5],[4,25.0]]
```

**Follow-up** — What changes if the row `[1,3,20]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[1,40.0],[2,42.5],[4,37.5]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Session reports, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-013 --- Count users whose latest visit lasted less than their previous one

**question_id:** `lab-sessions-013`\
**topic_id:** `lab-sessions`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Count users whose latest visit lasted less than their previous one. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

Compute the predecessor before limiting to the final row so the comparison still has access to history.

**Result.** The query below returns `[[3]]`.

**Real-world example**

```sql
WITH v AS (SELECT *,lag(minutes) OVER (PARTITION BY uid
ORDER BY day) prev,row_number() OVER (PARTITION BY uid
ORDER BY day DESC) n
FROM visits) SELECT count(*)
FROM v
WHERE n=1 AND minutes<prev;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 1 output row. Two equal sort values still receive different positions. Add a unique tie-breaker if the identity of the first row matters.

**Expected rows in projection order**

```json
[[3]]
```

**Follow-up** — What changes if the row `[1,4,5]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[2]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Session reports, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-014 --- Show users whose total exceeds the average user total

**question_id:** `lab-sessions-014`\
**topic_id:** `lab-sessions`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Show users whose total exceeds the average user total. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

The average must weight each user once irrespective of the number of visits recorded.

**Result.** The query below returns `[[3]]`.

**Real-world example**

```sql
WITH u AS (SELECT uid,sum(minutes) n
FROM visits
GROUP BY uid) SELECT uid
FROM u
WHERE n>(SELECT avg(n)
FROM u)
ORDER BY uid;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 1 output row. RECURSIVE Run the anchor SELECT by itself to see the starting rows. Each recursive step consumes the previous frontier until no new rows qualify.

**Expected rows in projection order**

```json
[[3]]
```

**Follow-up** — What changes if the row `[1,3,20]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[2],[3]]`.

**Official documentation**

- [SQLite — Common table expressions](https://www.sqlite.org/lang_with.html)

**Keywords:** `SQLite, Session reports, Common table expressions`

**Follow-ups:**

- What intermediate rows would you inspect first when debugging this result?
- Which change to the visits data would expose an incorrect implementation of this rule?

## lab-sessions-015 --- Measure distinct days shared by every pair of users

**question_id:** `lab-sessions-015`\
**topic_id:** `lab-sessions`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Measure distinct days shared by every pair of users. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE visits(uid,day,minutes);
INSERT INTO visits VALUES
  (1,1,10),
  (1,3,20),
  (1,4,5),
  (2,1,30),
  (2,4,10),
  (3,2,45),
  (3,4,15);
```

**Answer**

Equating days produces shared attendance and canonical pair ordering suppresses reversed duplicates.

**Result.** The query below returns `[[1,2,2],[1,3,1],[2,3,1]]`.

**Real-world example**

```sql
SELECT a.uid,b.uid,count(DISTINCT a.day)
FROM visits a JOIN visits b ON a.day=b.day AND a.uid<b.uid
GROUP BY a.uid,b.uid
ORDER BY 1,2;
```

**Walkthrough.** The fixture starts with 7 rows in `visits` and returns 3 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[[1,2,2],[1,3,1],[2,3,1]]
```

**Follow-up** — What changes if the row `[3,4,15]` is missing from `visits`?

With all other sample rows unchanged, the same query returns `[[1,2,2]]`.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `SQLite, Session reports, SELECT`

**Follow-ups:**

- How could extra matching rows affect this result?
- Which change to the visits data would expose an incorrect implementation of this rule?


## lab-sessions-incident-01 --- Activity from another user joins the current session

**question_id:** `lab-sessions-incident-01`\
**topic_id:** `lab-sessions`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Activity from another user joins the current session. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
LAG(ts) OVER(ORDER BY ts,id)
```

**Answer**

**What happens.** `LAG(ts) OVER (ORDER BY ts, id)` looks at the previous row across *all* users. When sessionizing ("a new session starts after 30 minutes of inactivity"), user B's event is compared with user A's event a minute earlier, so B's first event looks like a continuation and the session boundaries are wrong for everyone. Data that exposes it: two users with interleaved events.

**Fix.** Partition the window by user so each user's events are compared only with their own: `LAG(ts) OVER (PARTITION BY user_id ORDER BY ts, id)`. Then mark a new session where the gap is null or above the threshold, and number sessions with a running `SUM` of those markers per user.

**Watch for.** Keep the `id` tiebreaker for events with the same timestamp. Time zones don't matter for gaps if timestamps are stored in UTC consistently. The verification: user A at 10:00 and 10:50, user B at 10:40 gives A two sessions and B one.

**Real-world example** — corrected fragment

```sql
LAG(ts) OVER(PARTITION BY user_id ORDER BY ts,id)
```

**Regression check** — Interleave two users and expect null for each first event. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `Session reports, scenario, current, session`

**Follow-ups:**

- What changes if two events occur exactly at the session timeout?
- How would you measure the cost on production-sized data?

# TOPIC --- SQLite JSON reporting
**topic_id:** `lab-payloads`
**priority:** `Strong`

## lab-payloads-001 --- Extract the final tag of each event with null for an empty list

**question_id:** `lab-payloads-001`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Extract the final tag of each event with null for an empty list. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

The hash denotes array length so subtracting one targets the final entry and missing paths produce null.

**Result.** The query below returns `[[1,"b"],[2,null],[3,"c"],[4,null]]`.

**Real-world example**

```sql
SELECT id,json_extract(body,'$.tags[#-1]')
FROM events
ORDER BY id;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 4 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,"b"],[2,null],[3,"c"],[4,null]]
```

**Follow-up** — What changes if the row `[2,"{\"user\":\"Bo\",\"tags\":[],\"paid\":false,\"price\":\"7\"}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[[1,"b"],[3,"c"],[4,null]]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-002 --- Find payloads containing an empty tag array rather than an absent tag property

**question_id:** `lab-payloads-002`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find payloads containing an empty tag array rather than an absent tag property. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

The type guard prevents nonarray JSON values from being mistaken for empty arrays.

**Result.** The query below returns `[[2]]`.

**Real-world example**

```sql
SELECT id
FROM events
WHERE json_type(body,'$.tags')='array' AND json_array_length(body,'$.tags')=0
ORDER BY id;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 1 output row. BY The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[2]]
```

**Follow-up** — What changes if the row `[2,"{\"user\":\"Bo\",\"tags\":[],\"paid\":false,\"price\":\"7\"}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-003 --- Sum only prices stored as actual JSON numbers

**question_id:** `lab-payloads-003`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Sum only prices stored as actual JSON numbers. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

Checking JSON type before summation excludes numeric-looking strings that SQLite would coerce automatically.

**Result.** The query below returns `[[15]]`.

**Real-world example**

```sql
SELECT sum(json_extract(body,'$.price'))
FROM events
WHERE json_type(body,'$.price') IN ('integer','real');
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 1 output row.

**Expected rows in projection order**

```json
[[15]]
```

**Follow-up** — What changes if the row `[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[[null]]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-004 --- Identify events whose payment flag is a JSON boolean

**question_id:** `lab-payloads-004`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Identify events whose payment flag is a JSON boolean. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

The JSON type retains boolean identity even though scalar extraction maps booleans to integer values.

**Result.** The query below returns `[[1],[2]]`.

**Real-world example**

```sql
SELECT id
FROM events
WHERE json_type(body,'$.paid') IN ('true','false')
ORDER BY id;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 2 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1],[2]]
```

**Follow-up** — What changes if the row `[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[[2]]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-005 --- List top-level field names common to at least three events

**question_id:** `lab-payloads-005`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

List top-level field names common to at least three events. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

Expand only the immediate object members and count each event once per property.

**Result.** The query below returns `[["price"],["tags"],["user"]]`.

**Real-world example**

```sql
SELECT j.key
FROM events e,json_each(e.body) j
GROUP BY j.key
HAVING count(DISTINCT e.id)>=3
ORDER BY j.key;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 3 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["price"],["tags"],["user"]]
```

**Follow-up** — What changes if the row `[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-006 --- Build one JSON array of event identifiers per known user

**question_id:** `lab-payloads-006`\
**topic_id:** `lab-payloads`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Build one JSON array of event identifiers per known user. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

Ordering inside the aggregate stabilizes the array and the text predicate omits anonymous events.

**Result.** The query below returns `[["Ana","[1,3]"],["Bo","[2]"]]`.

**Real-world example**

```sql
SELECT json_extract(body,'$.user') who,json_group_array(id
ORDER BY id)
FROM events
WHERE json_type(body,'$.user')='text'
GROUP BY who
ORDER BY who;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 2 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["Ana","[1,3]"],["Bo","[2]"]]
```

**Follow-up** — What changes if the row `[2,"{\"user\":\"Bo\",\"tags\":[],\"paid\":false,\"price\":\"7\"}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[["Ana","[1,3]"]]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-007 --- Add a default currency only to events that already have an integer price

**question_id:** `lab-payloads-007`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Add a default currency only to events that already have an integer price. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

JSON insertion preserves an existing currency and the predicate limits this example to integer prices.

**Result.** The query below returns `[[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15,\"currency\":\"USD\"}"]]`.

**Real-world example**

```sql
SELECT id,json_insert(body,'$.currency','USD')
FROM events
WHERE json_type(body,'$.price')='integer'
ORDER BY id;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 1 output row. BY The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15,\"currency\":\"USD\"}"]]
```

**Follow-up** — What changes if the row `[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-008 --- Preview hiding both user and price from an event export

**question_id:** `lab-payloads-008`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Preview hiding both user and price from an event export. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

Removing missing properties is harmless and the result is a transformed document without updating stored rows.

**Result.** The query below returns `[[1,"{\"tags\":[\"a\",\"b\"],\"paid\":true}"],[2,"{\"tags\":[],\"paid\":false}"],[3,"{\"tags\":[\"c\"]}"],[4,"{}"]]`.

**Real-world example**

```sql
SELECT id,json_remove(body,'$.user','$.price')
FROM events
ORDER BY id;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 4 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,"{\"tags\":[\"a\",\"b\"],\"paid\":true}"],[2,"{\"tags\":[],\"paid\":false}"],[3,"{\"tags\":[\"c\"]}"],[4,"{}"]]
```

**Follow-up** — What changes if the row `[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[[2,"{\"tags\":[],\"paid\":false}"],[3,"{\"tags\":[\"c\"]}"],[4,"{}"]]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-009 --- Report how many scalar leaves each event contains including empty documents

**question_id:** `lab-payloads-009`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Report how many scalar leaves each event contains including empty documents. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

The recursive walker traverses nested arrays and counting type includes JSON null while preserving empty parents.

**Result.** The query below returns `[[1,5],[2,3],[3,3],[4,0]]`.

**Real-world example**

```sql
SELECT e.id,count(t.type)
FROM events e
LEFT JOIN json_tree(e.body) t ON t.type NOT IN ('object','array')
GROUP BY e.id
ORDER BY e.id;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 4 output rows. Trace one left row without a match. It survives with null right columns, so counting a right-side key differs from counting all rows.

**Expected rows in projection order**

```json
[[1,5],[2,3],[3,3],[4,0]]
```

**Follow-up** — What changes if the row `[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[[2,3],[3,3],[4,0]]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-010 --- Return one row per tag with its original array offset

**question_id:** `lab-payloads-010`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Return one row per tag with its original array offset. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

An array entry key is its zero-based offset and expansion emits no rows for empty or absent lists.

**Result.** The query below returns `[[1,0,"a"],[1,1,"b"],[3,0,"c"]]`.

**Real-world example**

```sql
SELECT e.id,j.key,j.value
FROM events e,json_each(e.body,'$.tags') j
ORDER BY e.id,j.key;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 3 output rows. Each array item becomes a row. Two items on one document can therefore contribute twice to a count after expansion.

**Expected rows in projection order**

```json
[[1,0,"a"],[1,1,"b"],[3,0,"c"]]
```

**Follow-up** — What changes if the row `[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[[3,0,"c"]]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-011 --- Append a review marker to existing tag arrays

**question_id:** `lab-payloads-011`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Append a review marker to existing tag arrays. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

Using array length as an insertion position appends rather than replacing the last existing tag.

**Result.** The query below returns `[[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\",\"review\"],\"paid\":true,\"price\":15}"],[2,"{\"user\":\"Bo\",\"tags\":[\"review\"],\"paid\":false,\"price\":\"7\"}"],[3,"{\"user\":\"Ana\",\"tags\":[\"c\",\"review\"],\"price\":null}"]]`.

**Real-world example**

```sql
SELECT id,json_insert(body,'$.tags[#]','review')
FROM events
WHERE json_type(body,'$.tags')='array'
ORDER BY id;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 3 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\",\"review\"],\"paid\":true,\"price\":15}"],[2,"{\"user\":\"Bo\",\"tags\":[\"review\"],\"paid\":false,\"price\":\"7\"}"],[3,"{\"user\":\"Ana\",\"tags\":[\"c\",\"review\"],\"price\":null}"]]
```

**Follow-up** — What changes if the row `[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[[2,"{\"user\":\"Bo\",\"tags\":[\"review\"],\"paid\":false,\"price\":\"7\"}"],[3,"{\"user\":\"Ana\",\"tags\":[\"c\",\"review\"],\"price\":null}"]]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-012 --- Compare serialized and scalar extraction for a user field

**question_id:** `lab-payloads-012`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Compare serialized and scalar extraction for a user field. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

The single arrow returns JSON text including quotes while the double arrow exposes the corresponding SQL value.

**Result.** The query below returns `[[1,"\"Ana\"","Ana"],[2,"\"Bo\"","Bo"],[3,"\"Ana\"","Ana"],[4,null,null]]`.

**Real-world example**

```sql
SELECT id,body->'$.user',body->>'$.user'
FROM events
ORDER BY id;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 4 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,"\"Ana\"","Ana"],[2,"\"Bo\"","Bo"],[3,"\"Ana\"","Ana"],[4,null,null]]
```

**Follow-up** — What changes if the row `[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[[2,"\"Bo\"","Bo"],[3,"\"Ana\"","Ana"],[4,null,null]]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-013 --- Replace an existing payment flag with JSON true while leaving missing flags absent

**question_id:** `lab-payloads-013`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Replace an existing payment flag with JSON true while leaving missing flags absent. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

Wrapping the literal with json preserves boolean type and replace changes only existing paths.

**Result.** The query below returns `[[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"],[2,"{\"user\":\"Bo\",\"tags\":[],\"paid\":true,\"price\":\"7\"}"],[3,"{\"user\":\"Ana\",\"tags\":[\"c\"],\"price\":null}"],[4,"{}"]]`.

**Real-world example**

```sql
SELECT id,json_replace(body,'$.paid',json('true'))
FROM events
ORDER BY id;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 4 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"],[2,"{\"user\":\"Bo\",\"tags\":[],\"paid\":true,\"price\":\"7\"}"],[3,"{\"user\":\"Ana\",\"tags\":[\"c\"],\"price\":null}"],[4,"{}"]]
```

**Follow-up** — What changes if the row `[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[[2,"{\"user\":\"Bo\",\"tags\":[],\"paid\":true,\"price\":\"7\"}"],[3,"{\"user\":\"Ana\",\"tags\":[\"c\"],\"price\":null}"],[4,"{}"]]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-014 --- Create a JSON object keyed by event ID containing just known usernames

**question_id:** `lab-payloads-014`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Create a JSON object keyed by event ID containing just known usernames. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

The key comes from the unique identifier and a filter keeps missing names out of the serialized dictionary.

**Result.** The query below returns `[["{\"1\":\"Ana\",\"2\":\"Bo\",\"3\":\"Ana\"}"]]`.

**Real-world example**

```sql
SELECT json_group_object(id,json_extract(body,'$.user')
ORDER BY id)
FROM events
WHERE json_extract(body,'$.user') IS NOT NULL;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 1 output row. EXISTS Try one outer row with two matches and another with none. Only the second survives, regardless of how many matches the first has.

**Expected rows in projection order**

```json
[["{\"1\":\"Ana\",\"2\":\"Bo\",\"3\":\"Ana\"}"]]
```

**Follow-up** — What changes if the row `[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[["{\"2\":\"Bo\",\"3\":\"Ana\"}"]]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?

## lab-payloads-015 --- Report the distinct JSON storage types found at the price path

**question_id:** `lab-payloads-015`\
**topic_id:** `lab-payloads`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Report the distinct JSON storage types found at the price path. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE events(id,body);
INSERT INTO events VALUES
  (1,'{"user":"Ana","tags":["a","b"],"paid":true,"price":15}'),
  (2,'{"user":"Bo","tags":[],"paid":false,"price":"7"}'),
  (3,'{"user":"Ana","tags":["c"],"price":null}'),
  (4,'{}');
```

**Answer**

Grouping by type separates numbers from strings even when the two values would compare equally after conversion.

**Result.** The query below returns `[["integer",1],["missing",1],["null",1],["text",1]]`.

**Real-world example**

```sql
SELECT coalesce(json_type(body,'$.price'),'missing') AS kind,count(*)
FROM events
GROUP BY kind
ORDER BY kind;
```

**Walkthrough.** The fixture starts with 4 rows in `events` and returns 4 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["integer",1],["missing",1],["null",1],["text",1]]
```

**Follow-up** — What changes if the row `[1,"{\"user\":\"Ana\",\"tags\":[\"a\",\"b\"],\"paid\":true,\"price\":15}"]` is missing from `events`?

With all other sample rows unchanged, the same query returns `[["missing",1],["null",1],["text",1]]`.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite, SQLite JSON reporting, JSON functions`

**Follow-ups:**

- How should this query handle a valid document with a different shape?
- Which change to the events data would expose an incorrect implementation of this rule?


## lab-payloads-incident-01 --- Missing JSON fields count as explicit nulls

**question_id:** `lab-payloads-incident-01`\
**topic_id:** `lab-payloads`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Missing JSON fields count as explicit nulls. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
json_extract(body,'$.note') IS NULL
```

**Answer**

**What happens.** `json_extract(body, '$.note')` returns SQL `NULL` both when the property is *missing* and when it is explicitly `"note": null`. The query can't tell "client didn't send a note" from "client cleared the note", so a merge or audit report treats them the same. Data that exposes it: one row with `{}` and one with `{"note": null}`.

**Fix.** Check the JSON type: `json_type(body, '$.note')` returns `'null'` for an explicit JSON null and SQL `NULL` when the path doesn't exist. So `json_type(body, '$.note') = 'null'` finds explicit nulls, and `json_type(body, '$.note') IS NULL` finds missing properties.

**Watch for.** The same distinction matters in application code for PATCH semantics (JSON Merge Patch treats null as "remove"). In SQLite 3.45+ the `->` operator returns JSON text, so `body -> '$.note'` gives the text `'null'` for an explicit null. The verification: the two sample rows are classified as "explicit null" and "missing" respectively.

**Real-world example** — corrected fragment

```sql
json_type(body,'$.note')='null'
```

**Regression check** — Compare an empty object and a null note. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [SQLite — JSON functions](https://www.sqlite.org/json1.html)

**Keywords:** `SQLite JSON reporting, scenario, explicit, nulls`

**Follow-ups:**

- What changes if the stored JSON is malformed?
- How would you measure the cost on production-sized data?

# TOPIC --- SQLite string functions
**topic_id:** `lab-textsql`
**priority:** `Strong`

## lab-textsql-001 --- Extract the first directory or null for a bare filename

**question_id:** `lab-textsql-001`\
**topic_id:** `lab-textsql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Extract the first directory or null for a bare filename. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE files(id,path);
INSERT INTO files VALUES
  (1,'Reports/May.csv'),
  (2,'notes.txt'),
  (3,'img/a.PNG'),
  (4,'archive/2024.tar.gz'),
  (5,'tmp/'),
  (6,'README');
```

**Answer**

INSTR uses one-based positions and returns zero for missing delimiters so guard the subtraction.

**Result.** The query below returns `[[1,"Reports"],[2,null],[3,"img"],[4,"archive"],[5,"tmp"],[6,null]]`.

**Real-world example**

```sql
SELECT id,CASE WHEN instr(path,'/')>0 THEN substr(path,1,instr(path,'/')-1) END
FROM files
ORDER BY id;
```

**Walkthrough.** The fixture starts with 6 rows in `files` and returns 6 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,"Reports"],[2,null],[3,"img"],[4,"archive"],[5,"tmp"],[6,null]]
```

**Follow-up** — What changes if the row `[1,"Reports/May.csv"]` is missing from `files`?

With all other sample rows unchanged, the same query returns `[[2,null],[3,"img"],[4,"archive"],[5,"tmp"],[6,null]]`.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `SQLite, SQLite string functions, Core functions`

**Follow-ups:**

- How should a missing field be represented in this output?
- Which change to the files data would expose an incorrect implementation of this rule?

## lab-textsql-002 --- Count filename dots without a regular expression

**question_id:** `lab-textsql-002`\
**topic_id:** `lab-textsql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Count filename dots without a regular expression. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE files(id,path);
INSERT INTO files VALUES
  (1,'Reports/May.csv'),
  (2,'notes.txt'),
  (3,'img/a.PNG'),
  (4,'archive/2024.tar.gz'),
  (5,'tmp/'),
  (6,'README');
```

**Answer**

Deleting a single-character delimiter reduces the character count by exactly its frequency.

**Result.** The query below returns `[[1,1],[2,1],[3,1],[4,2],[5,0],[6,0]]`.

**Real-world example**

```sql
SELECT id,length(path)-length(replace(path,'.',''))
FROM files
ORDER BY id;
```

**Walkthrough.** The fixture starts with 6 rows in `files` and returns 6 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,1],[2,1],[3,1],[4,2],[5,0],[6,0]]
```

**Follow-up** — What changes if the row `[1,"Reports/May.csv"]` is missing from `files`?

With all other sample rows unchanged, the same query returns `[[2,1],[3,1],[4,2],[5,0],[6,0]]`.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `SQLite, SQLite string functions, Core functions`

**Follow-ups:**

- How should a missing field be represented in this output?
- Which change to the files data would expose an incorrect implementation of this rule?

## lab-textsql-003 --- Return CSV and PNG files ignoring ASCII extension case

**question_id:** `lab-textsql-003`\
**topic_id:** `lab-textsql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Return CSV and PNG files ignoring ASCII extension case. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE files(id,path);
INSERT INTO files VALUES
  (1,'Reports/May.csv'),
  (2,'notes.txt'),
  (3,'img/a.PNG'),
  (4,'archive/2024.tar.gz'),
  (5,'tmp/'),
  (6,'README');
```

**Answer**

GLOB is case sensitive and normalizing case first makes the lowercase patterns cover these ASCII suffixes.

**Result.** The query below returns `[[1],[3]]`.

**Real-world example**

```sql
SELECT id
FROM files
WHERE lower(path) GLOB '*.csv' OR lower(path) GLOB '*.png'
ORDER BY id;
```

**Walkthrough.** The fixture starts with 6 rows in `files` and returns 2 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1],[3]]
```

**Follow-up** — What changes if the row `[1,"Reports/May.csv"]` is missing from `files`?

With all other sample rows unchanged, the same query returns `[[3]]`.

**Official documentation**

- [SQLite — SQL expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, SQLite string functions, SQL expressions`

**Follow-ups:**

- What should happen if a compared value is null?
- Which change to the files data would expose an incorrect implementation of this rule?

## lab-textsql-004 --- Create stable zero-padded file labels with a colon separator

**question_id:** `lab-textsql-004`\
**topic_id:** `lab-textsql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Create stable zero-padded file labels with a colon separator. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE files(id,path);
INSERT INTO files VALUES
  (1,'Reports/May.csv'),
  (2,'notes.txt'),
  (3,'img/a.PNG'),
  (4,'archive/2024.tar.gz'),
  (5,'tmp/'),
  (6,'README');
```

**Answer**

The width reserves at least four decimal positions without truncating longer identifiers.

**Result.** The query below returns `[["0001:Reports/May.csv"],["0002:notes.txt"],["0003:img/a.PNG"],["0004:archive/2024.tar.gz"],["0005:tmp/"],["0006:README"]]`.

**Real-world example**

```sql
SELECT printf('%04d:%s',id,path)
FROM files
ORDER BY id;
```

**Walkthrough.** The fixture starts with 6 rows in `files` and returns 6 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[["0001:Reports/May.csv"],["0002:notes.txt"],["0003:img/a.PNG"],["0004:archive/2024.tar.gz"],["0005:tmp/"],["0006:README"]]
```

**Follow-up** — What changes if the row `[4,"archive/2024.tar.gz"]` is missing from `files`?

With all other sample rows unchanged, the same query returns `[["0001:Reports/May.csv"],["0002:notes.txt"],["0003:img/a.PNG"],["0005:tmp/"],["0006:README"]]`.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `SQLite, SQLite string functions, Core functions`

**Follow-ups:**

- How should a missing field be represented in this output?
- Which change to the files data would expose an incorrect implementation of this rule?

## lab-textsql-005 --- List directory entries with no final filename component

**question_id:** `lab-textsql-005`\
**topic_id:** `lab-textsql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

List directory entries with no final filename component. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE files(id,path);
INSERT INTO files VALUES
  (1,'Reports/May.csv'),
  (2,'notes.txt'),
  (3,'img/a.PNG'),
  (4,'archive/2024.tar.gz'),
  (5,'tmp/'),
  (6,'README');
```

**Answer**

A negative start selects the final character independently of the total string length.

**Result.** The query below returns `[[5]]`.

**Real-world example**

```sql
SELECT id
FROM files
WHERE substr(path,-1)='/'
ORDER BY id;
```

**Walkthrough.** The fixture starts with 6 rows in `files` and returns 1 output row. BY The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[5]]
```

**Follow-up** — What changes if the row `[5,"tmp/"]` is missing from `files`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `SQLite, SQLite string functions, Core functions`

**Follow-ups:**

- How should a missing field be represented in this output?
- Which change to the files data would expose an incorrect implementation of this rule?

## lab-textsql-006 --- Convert path delimiters to a breadcrumb separator

**question_id:** `lab-textsql-006`\
**topic_id:** `lab-textsql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Convert path delimiters to a breadcrumb separator. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE files(id,path);
INSERT INTO files VALUES
  (1,'Reports/May.csv'),
  (2,'notes.txt'),
  (3,'img/a.PNG'),
  (4,'archive/2024.tar.gz'),
  (5,'tmp/'),
  (6,'README');
```

**Answer**

Literal replacement visits every delimiter and a trailing slash therefore leaves a visible empty component.

**Result.** The query below returns `[[1,"Reports > May.csv"],[2,"notes.txt"],[3,"img > a.PNG"],[4,"archive > 2024.tar.gz"],[5,"tmp > "],[6,"README"]]`.

**Real-world example**

```sql
SELECT id,replace(path,'/',' > ')
FROM files
ORDER BY id;
```

**Walkthrough.** The fixture starts with 6 rows in `files` and returns 6 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,"Reports > May.csv"],[2,"notes.txt"],[3,"img > a.PNG"],[4,"archive > 2024.tar.gz"],[5,"tmp > "],[6,"README"]]
```

**Follow-up** — What changes if the row `[4,"archive/2024.tar.gz"]` is missing from `files`?

With all other sample rows unchanged, the same query returns `[[1,"Reports > May.csv"],[2,"notes.txt"],[3,"img > a.PNG"],[5,"tmp > "],[6,"README"]]`.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `SQLite, SQLite string functions, Core functions`

**Follow-ups:**

- How should a missing field be represented in this output?
- Which change to the files data would expose an incorrect implementation of this rule?

## lab-textsql-007 --- Rank files by encoded byte size and retain the two longest paths

**question_id:** `lab-textsql-007`\
**topic_id:** `lab-textsql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Rank files by encoded byte size and retain the two longest paths. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE files(id,path);
INSERT INTO files VALUES
  (1,'Reports/May.csv'),
  (2,'notes.txt'),
  (3,'img/a.PNG'),
  (4,'archive/2024.tar.gz'),
  (5,'tmp/'),
  (6,'README');
```

**Answer**

Casting to a blob counts encoded bytes rather than Unicode characters and the identifier breaks ties.

**Result.** The query below returns `[["archive/2024.tar.gz",19],["Reports/May.csv",15]]`.

**Real-world example**

```sql
SELECT path,length(CAST(path AS BLOB)) n
FROM files
ORDER BY n DESC,id LIMIT 2;
```

**Walkthrough.** The fixture starts with 6 rows in `files` and returns 2 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[["archive/2024.tar.gz",19],["Reports/May.csv",15]]
```

**Follow-up** — What changes if the row `[4,"archive/2024.tar.gz"]` is missing from `files`?

With all other sample rows unchanged, the same query returns `[["Reports/May.csv",15],["notes.txt",9]]`.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `SQLite, SQLite string functions, Core functions`

**Follow-ups:**

- How should a missing field be represented in this output?
- Which change to the files data would expose an incorrect implementation of this rule?

## lab-textsql-008 --- Find the first ASCII uppercase character code in paths beginning with a capital

**question_id:** `lab-textsql-008`\
**topic_id:** `lab-textsql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find the first ASCII uppercase character code in paths beginning with a capital. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE files(id,path);
INSERT INTO files VALUES
  (1,'Reports/May.csv'),
  (2,'notes.txt'),
  (3,'img/a.PNG'),
  (4,'archive/2024.tar.gz'),
  (5,'tmp/'),
  (6,'README');
```

**Answer**

The glob restricts the leading character and unicode returns the code point of that first character.

**Result.** The query below returns `[[1,82],[6,82]]`.

**Real-world example**

```sql
SELECT id,unicode(path)
FROM files
WHERE path GLOB '[A-Z]*'
ORDER BY id;
```

**Walkthrough.** The fixture starts with 6 rows in `files` and returns 2 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,82],[6,82]]
```

**Follow-up** — What changes if the row `[1,"Reports/May.csv"]` is missing from `files`?

With all other sample rows unchanged, the same query returns `[[6,82]]`.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `SQLite, SQLite string functions, Core functions`

**Follow-ups:**

- How should a missing field be represented in this output?
- Which change to the files data would expose an incorrect implementation of this rule?

## lab-textsql-009 --- Build one sorted line per distinct first letter

**question_id:** `lab-textsql-009`\
**topic_id:** `lab-textsql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Build one sorted line per distinct first letter. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE files(id,path);
INSERT INTO files VALUES
  (1,'Reports/May.csv'),
  (2,'notes.txt'),
  (3,'img/a.PNG'),
  (4,'archive/2024.tar.gz'),
  (5,'tmp/'),
  (6,'README');
```

**Answer**

Compute the case-normalized initial before grouping so the grouping key matches the label displayed.

**Result.** The query below returns `[["a",1],["i",1],["n",1],["r",2],["t",1]]`.

**Real-world example**

```sql
SELECT lower(substr(path,1,1)) initial,count(*)
FROM files
GROUP BY initial
ORDER BY initial;
```

**Walkthrough.** The fixture starts with 6 rows in `files` and returns 5 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["a",1],["i",1],["n",1],["r",2],["t",1]]
```

**Follow-up** — What changes if the row `[2,"notes.txt"]` is missing from `files`?

With all other sample rows unchanged, the same query returns `[["a",1],["i",1],["r",2],["t",1]]`.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `SQLite, SQLite string functions, Core functions`

**Follow-ups:**

- How should a missing field be represented in this output?
- Which change to the files data would expose an incorrect implementation of this rule?

## lab-textsql-010 --- Detect paths with a compound suffix such as tar.gz

**question_id:** `lab-textsql-010`\
**topic_id:** `lab-textsql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Detect paths with a compound suffix such as tar.gz. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE files(id,path);
INSERT INTO files VALUES
  (1,'Reports/May.csv'),
  (2,'notes.txt'),
  (3,'img/a.PNG'),
  (4,'archive/2024.tar.gz'),
  (5,'tmp/'),
  (6,'README');
```

**Answer**

Two literal dots in the glob require at least two suffix separators under the sample's dot-free directory convention.

**Result.** The query below returns `[[4]]`.

**Real-world example**

```sql
SELECT id
FROM files
WHERE path GLOB '*.*.*'
ORDER BY id;
```

**Walkthrough.** The fixture starts with 6 rows in `files` and returns 1 output row. BY The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[4]]
```

**Follow-up** — What changes if the row `[4,"archive/2024.tar.gz"]` is missing from `files`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — SQL expressions](https://www.sqlite.org/lang_expr.html)

**Keywords:** `SQLite, SQLite string functions, SQL expressions`

**Follow-ups:**

- What should happen if a compared value is null?
- Which change to the files data would expose an incorrect implementation of this rule?


## lab-textsql-incident-01 --- A file prefix includes its delimiter

**question_id:** `lab-textsql-incident-01`\
**topic_id:** `lab-textsql`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A file prefix includes its delimiter. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
substr(name,1,instr(name,'-'))
```

**Answer**

**What happens.** `instr(name, '-')` returns the 1-based position of the hyphen. `substr(name, 1, instr(...))` takes that many characters, which *includes* the hyphen, so `inv-2024.csv` gives `inv-`. Names without a hyphen return 0 from `instr`, and `substr(name, 1, 0)` is an empty string, which silently drops them into an empty group. Data that exposes it: one name with a hyphen and one without.

**Fix.** Subtract one and handle the missing case: `CASE WHEN instr(name, '-') > 0 THEN substr(name, 1, instr(name, '-') - 1) ELSE name END`. Decide whether a name without a separator should keep its whole value (as here) or be flagged.

**Watch for.** `instr` finds the *first* occurrence. For the last one (for example the extension), SQLite has no built-in reverse search, so use `rtrim` tricks or do it in application code. The verification: `inv-2024.csv` gives `inv`, `readme.txt` gives `readme.txt`, and `-x` gives an empty string.

**Real-world example** — corrected fragment

```sql
CASE WHEN instr(name,'-')>0 THEN substr(name,1,instr(name,'-')-1) ELSE name END
```

**Regression check** — Compare abc-def and abc. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `SQLite string functions, scenario, includes, delimiter`

**Follow-ups:**

- What changes if a filename starts with the delimiter?
- How would you measure the cost on production-sized data?

# TOPIC --- SQLite date functions
**topic_id:** `lab-datesql`
**priority:** `Strong`

## lab-datesql-001 --- Group job runs by calendar month and count unique execution dates

**question_id:** `lab-datesql-001`\
**topic_id:** `lab-datesql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Group job runs by calendar month and count unique execution dates. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE runs(id,stamp);
INSERT INTO runs VALUES
  (1,'2024-02-29 23:50:00'),
  (2,'2024-03-01 00:10:00'),
  (3,'2024-03-03 14:05:00'),
  (4,'2024-03-31 09:30:00'),
  (5,'2025-01-01 12:00:00');
```

**Answer**

Including the year prevents merging the same month across years and date extraction collapses multiple daily runs.

**Result.** The query below returns `[["2024-02",1],["2024-03",3],["2025-01",1]]`.

**Real-world example**

```sql
SELECT strftime('%Y-%m',stamp) period,count(DISTINCT date(stamp))
FROM runs
GROUP BY period
ORDER BY period;
```

**Walkthrough.** The fixture starts with 5 rows in `runs` and returns 3 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["2024-02",1],["2024-03",3],["2025-01",1]]
```

**Follow-up** — What changes if the row `[1,"2024-02-29 23:50:00"]` is missing from `runs`?

With all other sample rows unchanged, the same query returns `[["2024-03",3],["2025-01",1]]`.

**Official documentation**

- [SQLite — Date and time functions](https://www.sqlite.org/lang_datefunc.html)

**Keywords:** `SQLite, SQLite date functions, Date and time functions`

**Follow-ups:**

- Which boundary instant would you add to the fixture?
- Which change to the runs data would expose an incorrect implementation of this rule?

## lab-datesql-002 --- Find jobs executed during the first quarter-hour after midnight

**question_id:** `lab-datesql-002`\
**topic_id:** `lab-datesql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find jobs executed during the first quarter-hour after midnight. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE runs(id,stamp);
INSERT INTO runs VALUES
  (1,'2024-02-29 23:50:00'),
  (2,'2024-03-01 00:10:00'),
  (3,'2024-03-03 14:05:00'),
  (4,'2024-03-31 09:30:00'),
  (5,'2025-01-01 12:00:00');
```

**Answer**

Normalized times sort lexically and the exclusive upper bound avoids counting the start of the next interval.

**Result.** The query below returns `[[2]]`.

**Real-world example**

```sql
SELECT id
FROM runs
WHERE time(stamp)<'00:15:00'
ORDER BY id;
```

**Walkthrough.** The fixture starts with 5 rows in `runs` and returns 1 output row. BY The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[2]]
```

**Follow-up** — What changes if the row `[2,"2024-03-01 00:10:00"]` is missing from `runs`?

With all other sample rows unchanged, the same query returns `[]`.

**Official documentation**

- [SQLite — Date and time functions](https://www.sqlite.org/lang_datefunc.html)

**Keywords:** `SQLite, SQLite date functions, Date and time functions`

**Follow-ups:**

- Which boundary instant would you add to the fixture?
- Which change to the runs data would expose an incorrect implementation of this rule?

## lab-datesql-003 --- Measure elapsed seconds between consecutive job starts

**question_id:** `lab-datesql-003`\
**topic_id:** `lab-datesql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Measure elapsed seconds between consecutive job starts. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE runs(id,stamp);
INSERT INTO runs VALUES
  (1,'2024-02-29 23:50:00'),
  (2,'2024-03-01 00:10:00'),
  (3,'2024-03-03 14:05:00'),
  (4,'2024-03-31 09:30:00'),
  (5,'2025-01-01 12:00:00');
```

**Answer**

Integer epoch arithmetic spans midnight and month boundaries without floating point subtraction of Julian dates.

**Result.** The query below returns `[[1,null],[2,1200],[3,222900],[4,2402700],[5,23855400]]`.

**Real-world example**

```sql
SELECT id,unixepoch(stamp)-lag(unixepoch(stamp)) OVER (ORDER BY stamp,id)
FROM runs
ORDER BY id;
```

**Walkthrough.** The fixture starts with 5 rows in `runs` and returns 5 output rows. The first row in each partition has no predecessor. Inspect its fallback before interpreting the first difference.

**Expected rows in projection order**

```json
[[1,null],[2,1200],[3,222900],[4,2402700],[5,23855400]]
```

**Follow-up** — What changes if the row `[5,"2025-01-01 12:00:00"]` is missing from `runs`?

With all other sample rows unchanged, the same query returns `[[1,null],[2,1200],[3,222900],[4,2402700]]`.

**Official documentation**

- [SQLite — Date and time functions](https://www.sqlite.org/lang_datefunc.html)
- [SQLite window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, SQLite date functions, Date and time functions`

**Follow-ups:**

- Which boundary instant would you add to the fixture?
- Which change to the runs data would expose an incorrect implementation of this rule?

## lab-datesql-004 --- Return the next Sunday including the current day when applicable

**question_id:** `lab-datesql-004`\
**topic_id:** `lab-datesql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Return the next Sunday including the current day when applicable. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE runs(id,stamp);
INSERT INTO runs VALUES
  (1,'2024-02-29 23:50:00'),
  (2,'2024-03-01 00:10:00'),
  (3,'2024-03-03 14:05:00'),
  (4,'2024-03-31 09:30:00'),
  (5,'2025-01-01 12:00:00');
```

**Answer**

The weekday modifier advances only until the selected day and Sunday is numbered zero.

**Result.** The query below returns `[[1,"2024-03-03"],[2,"2024-03-03"],[3,"2024-03-03"],[4,"2024-03-31"],[5,"2025-01-05"]]`.

**Real-world example**

```sql
SELECT id,date(stamp,'weekday 0')
FROM runs
ORDER BY id;
```

**Walkthrough.** The fixture starts with 5 rows in `runs` and returns 5 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,"2024-03-03"],[2,"2024-03-03"],[3,"2024-03-03"],[4,"2024-03-31"],[5,"2025-01-05"]]
```

**Follow-up** — What changes if the row `[1,"2024-02-29 23:50:00"]` is missing from `runs`?

With all other sample rows unchanged, the same query returns `[[2,"2024-03-03"],[3,"2024-03-03"],[4,"2024-03-31"],[5,"2025-01-05"]]`.

**Official documentation**

- [SQLite — Date and time functions](https://www.sqlite.org/lang_datefunc.html)

**Keywords:** `SQLite, SQLite date functions, Date and time functions`

**Follow-ups:**

- Which boundary instant would you add to the fixture?
- Which change to the runs data would expose an incorrect implementation of this rule?

## lab-datesql-005 --- Find executions occurring on the final calendar date of a month

**question_id:** `lab-datesql-005`\
**topic_id:** `lab-datesql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find executions occurring on the final calendar date of a month. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE runs(id,stamp);
INSERT INTO runs VALUES
  (1,'2024-02-29 23:50:00'),
  (2,'2024-03-01 00:10:00'),
  (3,'2024-03-03 14:05:00'),
  (4,'2024-03-31 09:30:00'),
  (5,'2025-01-01 12:00:00');
```

**Answer**

A last-day run advances to the first of the following month regardless of the month's length.

**Result.** The query below returns `[[1],[4]]`.

**Real-world example**

```sql
SELECT id
FROM runs
WHERE date(stamp,'+1 day')=date(stamp,'start of month','+1 month')
ORDER BY id;
```

**Walkthrough.** The fixture starts with 5 rows in `runs` and returns 2 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1],[4]]
```

**Follow-up** — What changes if the row `[1,"2024-02-29 23:50:00"]` is missing from `runs`?

With all other sample rows unchanged, the same query returns `[[4]]`.

**Official documentation**

- [SQLite — Date and time functions](https://www.sqlite.org/lang_datefunc.html)

**Keywords:** `SQLite, SQLite date functions, Date and time functions`

**Follow-ups:**

- Which boundary instant would you add to the fixture?
- Which change to the runs data would expose an incorrect implementation of this rule?

## lab-datesql-006 --- Bucket executions into fifteen-minute UTC slots

**question_id:** `lab-datesql-006`\
**topic_id:** `lab-datesql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Bucket executions into fifteen-minute UTC slots. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE runs(id,stamp);
INSERT INTO runs VALUES
  (1,'2024-02-29 23:50:00'),
  (2,'2024-03-01 00:10:00'),
  (3,'2024-03-03 14:05:00'),
  (4,'2024-03-31 09:30:00'),
  (5,'2025-01-01 12:00:00');
```

**Answer**

Integer division drops partial slots for post-epoch timestamps and multiplication restores the aligned second count.

**Result.** The query below returns `[[1,"2024-02-29 23:45:00"],[2,"2024-03-01 00:00:00"],[3,"2024-03-03 14:00:00"],[4,"2024-03-31 09:30:00"],[5,"2025-01-01 12:00:00"]]`.

**Real-world example**

```sql
SELECT id,datetime((unixepoch(stamp)/900)*900,'unixepoch')
FROM runs
ORDER BY id;
```

**Walkthrough.** The fixture starts with 5 rows in `runs` and returns 5 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,"2024-02-29 23:45:00"],[2,"2024-03-01 00:00:00"],[3,"2024-03-03 14:00:00"],[4,"2024-03-31 09:30:00"],[5,"2025-01-01 12:00:00"]]
```

**Follow-up** — What changes if the row `[1,"2024-02-29 23:50:00"]` is missing from `runs`?

With all other sample rows unchanged, the same query returns `[[2,"2024-03-01 00:00:00"],[3,"2024-03-03 14:00:00"],[4,"2024-03-31 09:30:00"],[5,"2025-01-01 12:00:00"]]`.

**Official documentation**

- [SQLite — Date and time functions](https://www.sqlite.org/lang_datefunc.html)

**Keywords:** `SQLite, SQLite date functions, Date and time functions`

**Follow-ups:**

- Which boundary instant would you add to the fixture?
- Which change to the runs data would expose an incorrect implementation of this rule?

## lab-datesql-007 --- Measure how many days a run lies from its quarter start

**question_id:** `lab-datesql-007`\
**topic_id:** `lab-datesql`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Measure how many days a run lies from its quarter start. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE runs(id,stamp);
INSERT INTO runs VALUES
  (1,'2024-02-29 23:50:00'),
  (2,'2024-03-01 00:10:00'),
  (3,'2024-03-03 14:05:00'),
  (4,'2024-03-31 09:30:00'),
  (5,'2025-01-01 12:00:00');
```

**Answer**

Subtracting the within-quarter month offset from the month start identifies the correct origin and date truncation removes partial days.

**Result.** The query below returns `[[1,59],[2,60],[3,62],[4,90],[5,0]]`.

**Real-world example**

```sql
SELECT id,CAST(julianday(date(stamp))-julianday(date(stamp,'start of month',printf('-%d months',(CAST(strftime('%m',stamp) AS INTEGER)-1)%3))) AS INTEGER)
FROM runs
ORDER BY id;
```

**Walkthrough.** The fixture starts with 5 rows in `runs` and returns 5 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,59],[2,60],[3,62],[4,90],[5,0]]
```

**Follow-up** — What changes if the row `[1,"2024-02-29 23:50:00"]` is missing from `runs`?

With all other sample rows unchanged, the same query returns `[[2,60],[3,62],[4,90],[5,0]]`.

**Official documentation**

- [SQLite — Date and time functions](https://www.sqlite.org/lang_datefunc.html)

**Keywords:** `SQLite, SQLite date functions, Date and time functions`

**Follow-ups:**

- Which boundary instant would you add to the fixture?
- Which change to the runs data would expose an incorrect implementation of this rule?

## lab-datesql-008 --- Select jobs scheduled outside Monday through Friday

**question_id:** `lab-datesql-008`\
**topic_id:** `lab-datesql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Select jobs scheduled outside Monday through Friday. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE runs(id,stamp);
INSERT INTO runs VALUES
  (1,'2024-02-29 23:50:00'),
  (2,'2024-03-01 00:10:00'),
  (3,'2024-03-03 14:05:00'),
  (4,'2024-03-31 09:30:00'),
  (5,'2025-01-01 12:00:00');
```

**Answer**

The weekday formatter supplies text and its endpoint values correspond to Sunday and Saturday.

**Result.** The query below returns `[[3],[4]]`.

**Real-world example**

```sql
SELECT id
FROM runs
WHERE strftime('%w',stamp) IN ('0','6')
ORDER BY id;
```

**Walkthrough.** The fixture starts with 5 rows in `runs` and returns 2 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[3],[4]]
```

**Follow-up** — What changes if the row `[3,"2024-03-03 14:05:00"]` is missing from `runs`?

With all other sample rows unchanged, the same query returns `[[4]]`.

**Official documentation**

- [SQLite — Date and time functions](https://www.sqlite.org/lang_datefunc.html)

**Keywords:** `SQLite, SQLite date functions, Date and time functions`

**Follow-ups:**

- Which boundary instant would you add to the fixture?
- Which change to the runs data would expose an incorrect implementation of this rule?

## lab-datesql-009 --- Compute a deadline exactly thirty-six hours after each job

**question_id:** `lab-datesql-009`\
**topic_id:** `lab-datesql`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Compute a deadline exactly thirty-six hours after each job. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE runs(id,stamp);
INSERT INTO runs VALUES
  (1,'2024-02-29 23:50:00'),
  (2,'2024-03-01 00:10:00'),
  (3,'2024-03-03 14:05:00'),
  (4,'2024-03-31 09:30:00'),
  (5,'2025-01-01 12:00:00');
```

**Answer**

An elapsed-hour modifier crosses date boundaries without implementing manual rollover logic.

**Result.** The query below returns `[[1,"2024-03-02 11:50:00"],[2,"2024-03-02 12:10:00"],[3,"2024-03-05 02:05:00"],[4,"2024-04-01 21:30:00"],[5,"2025-01-03 00:00:00"]]`.

**Real-world example**

```sql
SELECT id,datetime(stamp,'+36 hours')
FROM runs
ORDER BY id;
```

**Walkthrough.** The fixture starts with 5 rows in `runs` and returns 5 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[[1,"2024-03-02 11:50:00"],[2,"2024-03-02 12:10:00"],[3,"2024-03-05 02:05:00"],[4,"2024-04-01 21:30:00"],[5,"2025-01-03 00:00:00"]]
```

**Follow-up** — What changes if the row `[1,"2024-02-29 23:50:00"]` is missing from `runs`?

With all other sample rows unchanged, the same query returns `[[2,"2024-03-02 12:10:00"],[3,"2024-03-05 02:05:00"],[4,"2024-04-01 21:30:00"],[5,"2025-01-03 00:00:00"]]`.

**Official documentation**

- [SQLite — Date and time functions](https://www.sqlite.org/lang_datefunc.html)

**Keywords:** `SQLite, SQLite date functions, Date and time functions`

**Follow-ups:**

- Which boundary instant would you add to the fixture?
- Which change to the runs data would expose an incorrect implementation of this rule?

## lab-datesql-010 --- Report the number of executions remaining later in the same month

**question_id:** `lab-datesql-010`\
**topic_id:** `lab-datesql`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Report the number of executions remaining later in the same month. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE runs(id,stamp);
INSERT INTO runs VALUES
  (1,'2024-02-29 23:50:00'),
  (2,'2024-03-01 00:10:00'),
  (3,'2024-03-03 14:05:00'),
  (4,'2024-03-31 09:30:00'),
  (5,'2025-01-01 12:00:00');
```

**Answer**

Month partitioning resets the window and starting one row ahead keeps the current execution out of its own count.

**Result.** The query below returns `[[1,0],[2,2],[3,1],[4,0],[5,0]]`.

**Real-world example**

```sql
SELECT id,count(*) OVER (PARTITION BY strftime('%Y-%m',stamp)
ORDER BY stamp,id ROWS BETWEEN 1 FOLLOWING AND UNBOUNDED FOLLOWING)
FROM runs
ORDER BY id;
```

**Walkthrough.** The fixture starts with 5 rows in `runs` and returns 5 output rows. The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Expected rows in projection order**

```json
[[1,0],[2,2],[3,1],[4,0],[5,0]]
```

**Follow-up** — What changes if the row `[1,"2024-02-29 23:50:00"]` is missing from `runs`?

With all other sample rows unchanged, the same query returns `[[2,2],[3,1],[4,0],[5,0]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, SQLite date functions, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the runs data would expose an incorrect implementation of this rule?


## lab-datesql-incident-01 --- A monthly SQLite report mixes years

**question_id:** `lab-datesql-incident-01`\
**topic_id:** `lab-datesql`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A monthly SQLite report mixes years. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
GROUP BY strftime('%m',created)
```

**Answer**

**What happens.** `strftime('%m', created)` returns just the month number, `01` to `12`. Grouping by it puts January 2025 and January 2026 into the same group, so a "monthly" report over more than a year adds unrelated periods together. Data that exposes it: rows in the same month of two different years.

**Fix.** Group by year and month: `GROUP BY strftime('%Y-%m', created)`, which gives `2025-01` and `2026-01` as separate groups, and sorts correctly as text. This works when `created` is stored as ISO 8601 text (or a Unix time with the `'unixepoch'` modifier).

**Watch for.** SQLite date functions assume UTC. If the business month is in a local time zone, convert first (`'localtime'` uses the *server's* zone, so it's better to store an offset or convert in application code). Months with no data don't appear at all, so generate a calendar with a recursive CTE if the report must show zero months. The verification: rows in January 2025 and January 2026 produce two separate groups.

**Real-world example** — corrected fragment

```sql
GROUP BY strftime('%Y-%m',created)
```

**Regression check** — Insert January rows a year apart. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [SQLite — Date and time functions](https://www.sqlite.org/lang_datefunc.html)

**Keywords:** `SQLite date functions, scenario, mixes, years`

**Follow-ups:**

- What changes if the business month follows local time?
- How would you measure the cost on production-sized data?

# TOPIC --- Inventory reconciliation
**topic_id:** `lab-inventory`
**priority:** `Strong`

## lab-inventory-001 --- Identify products backed by more than one positive inventory location

**question_id:** `lab-inventory-001`\
**topic_id:** `lab-inventory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Identify products backed by more than one positive inventory location. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE stock(bin,sku,units);
INSERT INTO stock VALUES
  ('a','X',4),
  ('a','Y',2),
  ('b','X',7),
  ('c','Y',4),
  ('c','Z',0);
```

**Answer**

Count only bins with usable stock because an empty recorded location cannot provide redundancy.

**Result.** The query below returns `[["X",2],["Y",2]]`.

**Real-world example**

```sql
SELECT sku,count(DISTINCT bin)
FROM stock
WHERE units>0
GROUP BY sku
HAVING count(DISTINCT bin)>1
ORDER BY sku;
```

**Walkthrough.** The fixture starts with 5 rows in `stock` and returns 2 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["X",2],["Y",2]]
```

**Follow-up** — What changes if the row `["a","X",4]` is missing from `stock`?

With all other sample rows unchanged, the same query returns `[["Y",2]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Inventory reconciliation, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the stock data would expose an incorrect implementation of this rule?

## lab-inventory-002 --- Return the stock needed to bring each recorded bin and SKU up to five units

**question_id:** `lab-inventory-002`\
**topic_id:** `lab-inventory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Return the stock needed to bring each recorded bin and SKU up to five units. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE stock(bin,sku,units);
INSERT INTO stock VALUES
  ('a','X',4),
  ('a','Y',2),
  ('b','X',7),
  ('c','Y',4),
  ('c','Z',0);
```

**Answer**

Two-argument max is a scalar expression in SQLite and floors surplus replenishment requirements at zero.

**Result.** The query below returns `[["a","X",1],["a","Y",3],["b","X",0],["c","Y",1],["c","Z",5]]`.

**Real-world example**

```sql
SELECT bin,sku,max(0,5-units)
FROM stock
ORDER BY bin,sku;
```

**Walkthrough.** The fixture starts with 5 rows in `stock` and returns 5 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[["a","X",1],["a","Y",3],["b","X",0],["c","Y",1],["c","Z",5]]
```

**Follow-up** — What changes if the row `["a","X",4]` is missing from `stock`?

With all other sample rows unchanged, the same query returns `[["a","Y",3],["b","X",0],["c","Y",1],["c","Z",5]]`.

**Official documentation**

- [SQLite — Core functions](https://www.sqlite.org/lang_corefunc.html)

**Keywords:** `SQLite, Inventory reconciliation, Core functions`

**Follow-ups:**

- How should a missing field be represented in this output?
- Which change to the stock data would expose an incorrect implementation of this rule?

## lab-inventory-003 --- Find the bin holding a strict majority of all units of a product

**question_id:** `lab-inventory-003`\
**topic_id:** `lab-inventory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find the bin holding a strict majority of all units of a product. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE stock(bin,sku,units);
INSERT INTO stock VALUES
  ('a','X',4),
  ('a','Y',2),
  ('b','X',7),
  ('c','Y',4),
  ('c','Z',0);
```

**Answer**

Doubling the local count avoids integer division and the strict comparison excludes ties and zero-stock products.

**Result.** The query below returns `[["b","X"],["c","Y"]]`.

**Real-world example**

```sql
WITH r AS (SELECT *,sum(units) OVER (PARTITION BY sku) t
FROM stock) SELECT bin,sku
FROM r
WHERE units*2>t
ORDER BY bin,sku;
```

**Walkthrough.** The fixture starts with 5 rows in `stock` and returns 2 output rows. The window calculation restarts at each partition boundary. Each original row keeps its identity even when several share the same total.

**Expected rows in projection order**

```json
[["b","X"],["c","Y"]]
```

**Follow-up** — What changes if the row `["b","X",7]` is missing from `stock`?

With all other sample rows unchanged, the same query returns `[["a","X"],["c","Y"]]`.

**Official documentation**

- [SQLite — Window functions](https://www.sqlite.org/windowfunctions.html)

**Keywords:** `SQLite, Inventory reconciliation, Window functions`

**Follow-ups:**

- Which ordering keys are needed if two events tie?
- Which change to the stock data would expose an incorrect implementation of this rule?

## lab-inventory-004 --- Enumerate missing bin and product combinations including products with zero stock

**question_id:** `lab-inventory-004`\
**topic_id:** `lab-inventory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Enumerate missing bin and product combinations including products with zero stock. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE stock(bin,sku,units);
INSERT INTO stock VALUES
  ('a','X',4),
  ('a','Y',2),
  ('b','X',7),
  ('c','Y',4),
  ('c','Z',0);
```

**Answer**

The Cartesian product defines the full grid and the set operator removes recorded pairs including explicit zero balances.

**Result.** The query below returns `[["a","Z"],["b","Y"],["b","Z"],["c","X"]]`.

**Real-world example**

```sql
SELECT a.bin,b.sku
FROM stock a CROSS JOIN stock b
EXCEPT SELECT bin,sku
FROM stock
ORDER BY 1,2;
```

**Walkthrough.** The fixture starts with 5 rows in `stock` and returns 4 output rows. The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Expected rows in projection order**

```json
[["a","Z"],["b","Y"],["b","Z"],["c","X"]]
```

**Follow-up** — What changes if the row `["b","X",7]` is missing from `stock`?

With all other sample rows unchanged, the same query returns `[["a","Z"],["c","X"]]`.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `SQLite, Inventory reconciliation, SELECT`

**Follow-ups:**

- How could extra matching rows affect this result?
- Which change to the stock data would expose an incorrect implementation of this rule?

## lab-inventory-005 --- Show the inventory that can be packed into complete kits requiring one X and two Y per bin

**question_id:** `lab-inventory-005`\
**topic_id:** `lab-inventory`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Show the inventory that can be packed into complete kits requiring one X and two Y per bin. Write one SQLite query against these sample rows. Return a deterministic result and explain the row selection.

```sql
CREATE TABLE stock(bin,sku,units);
INSERT INTO stock VALUES
  ('a','X',4),
  ('a','Y',2),
  ('b','X',7),
  ('c','Y',4),
  ('c','Z',0);
```

**Answer**

The smaller component capacity determines complete kits and integer division discards a leftover single Y.

**Result.** The query below returns `[["a",1],["b",0],["c",0]]`.

**Real-world example**

```sql
SELECT bin,min(sum(CASE WHEN sku='X' THEN units ELSE 0 END),sum(CASE WHEN sku='Y' THEN units ELSE 0 END)/2)
FROM stock
GROUP BY bin
ORDER BY bin;
```

**Walkthrough.** The fixture starts with 5 rows in `stock` and returns 3 output rows. Mark the grouping key on each surviving row. Rows with the same key contribute to one output row, so an extra grouping column can split a total.

**Expected rows in projection order**

```json
[["a",1],["b",0],["c",0]]
```

**Follow-up** — What changes if the row `["b","X",7]` is missing from `stock`?

With all other sample rows unchanged, the same query returns `[["a",1],["c",0]]`.

**Official documentation**

- [SQLite — Aggregate functions](https://www.sqlite.org/lang_aggfunc.html)

**Keywords:** `SQLite, Inventory reconciliation, Aggregate functions`

**Follow-ups:**

- What happens if an additional row repeats a business key?
- Which change to the stock data would expose an incorrect implementation of this rule?

## lab-inventory-incident-01 --- A missing-stock query returns nothing

**question_id:** `lab-inventory-incident-01`\
**topic_id:** `lab-inventory`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A missing-stock query returns nothing. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
WHERE sku NOT IN (SELECT sku FROM stock)
```

**Answer**

**What happens.** `sku NOT IN (SELECT sku FROM stock)` returns no rows at all if the subquery contains a single `NULL`. SQL evaluates `x NOT IN (a, NULL)` as `x <> a AND x <> NULL`, and `x <> NULL` is *unknown*, so the condition is never true. One stock row with a missing SKU hides every missing product. Data that exposes it: a `NULL` SKU in `stock`.

**Fix.** Use a correlated anti-join: `WHERE NOT EXISTS (SELECT 1 FROM stock s WHERE s.sku = p.sku)`. `NOT EXISTS` only asks whether a matching row exists, so nulls in `stock` don't affect it. Also make `stock.sku` `NOT NULL` if a stock row without a product makes no sense.

**Watch for.** `LEFT JOIN ... WHERE s.sku IS NULL` is an equivalent anti-join. Clean up the existing null rows, which are a data quality problem of their own. The verification: products A, B and C, with stock rows for A and one with `NULL` SKU, return B and C.

**Real-world example** — corrected fragment

```sql
WHERE NOT EXISTS (SELECT 1 FROM stock s WHERE s.sku=p.sku)
```

**Regression check** — Add a null stock key and keep an unmatched product. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [SQLite — SELECT](https://www.sqlite.org/lang_select.html)

**Keywords:** `Inventory reconciliation, scenario, returns, nothing`

**Follow-ups:**

- What changes if a product has several warehouses?
- How would you measure the cost on production-sized data?
