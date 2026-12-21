# TOPIC --- Joins, Grouping and Aggregation
**topic_id:** `sqlx-aggregate`
**priority:** `Core`

## sqlx-aggregate-001 --- Find customers who placed no orders in 2026.

**question_id:** `sqlx-aggregate-001`\
**topic_id:** `sqlx-aggregate`\
**difficulty:** `Junior`\
**question_type:** `SQL exercise`

**Question**

Find customers who placed no orders in 2026.

Some orders have no customer because they were entered at the counter. Return the customer name, sorted alphabetically.

```sql
CREATE TABLE #Customers (Id INT PRIMARY KEY, Name VARCHAR(20));
CREATE TABLE #Orders (Id INT PRIMARY KEY, CustomerId INT NULL, OrderDate DATE);
INSERT #Customers VALUES (1,'Ana'),(2,'Ben'),(3,'Chloe'),(4,'Dev');
INSERT #Orders VALUES (10,1,'2026-03-01'),(11,2,'2025-11-20'),(12,NULL,'2026-05-05'),(13,1,'2026-07-09');
```

**Answer**

Use `NOT EXISTS`. It asks exactly the right question, "is there no matching row?", and is not affected by `NULL`.

```sql
SELECT c.Name
FROM #Customers c
WHERE NOT EXISTS (
    SELECT 1 FROM #Orders o
    WHERE o.CustomerId = c.Id AND o.OrderDate >= '2026-01-01' AND o.OrderDate < '2027-01-01')
ORDER BY c.Name;
```

```text
Name
Ben
Chloe
Dev
```

**The trap:** `WHERE Id NOT IN (SELECT CustomerId FROM #Orders WHERE ...)` returns **no rows at all**. The subquery contains a `NULL`, and `1 NOT IN (2, NULL)` is unknown rather than true.

**Second trap:** with a `LEFT JOIN ... WHERE o.Id IS NULL`, the date condition must be in the `ON` clause. In the `WHERE` clause it would remove the very rows you are looking for.

**Date range:** `>=` and `<` work for any date type and can use an index. `YEAR(OrderDate) = 2026` cannot seek on that index.

**Real-world example** — a "win back inactive customers" email that silently goes to nobody, because one imported order has no customer id.

**Official documentation**

- [SELECT](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-transact-sql)

**Keywords:** `SQL, anti join, NOT EXISTS, NOT IN, NULL`

**Follow-ups:**

-   Why does `NOT IN` behave differently from `IN` when there is a NULL?
-   Which index would help this query?
-   How would you also return the date of each customer's last order?

## sqlx-aggregate-002 --- Show revenue per month, including months with no sales.

**question_id:** `sqlx-aggregate-002`\
**topic_id:** `sqlx-aggregate`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Show revenue per month for the first half of 2026, including months with no sales.

```sql
CREATE TABLE #Sales (SoldAt DATETIME2, Amount DECIMAL(10,2));
INSERT #Sales VALUES ('2026-01-15',100),('2026-01-31 23:30',50),('2026-03-02',200),('2026-06-30 18:00',75),('2026-07-01',999);
```

**Answer**

`GROUP BY` can only return groups that exist. Build the list of months first, then `LEFT JOIN` the data to it.

```sql
WITH Months AS (
    SELECT DATEADD(MONTH, value, CAST('2026-01-01' AS DATE)) AS MonthStart
    FROM GENERATE_SERIES(0, 5)
)
SELECT m.MonthStart, COALESCE(SUM(s.Amount), 0) AS Revenue
FROM Months m
LEFT JOIN #Sales s ON s.SoldAt >= m.MonthStart AND s.SoldAt < DATEADD(MONTH, 1, m.MonthStart)
GROUP BY m.MonthStart
ORDER BY m.MonthStart;
```

```text
MonthStart  Revenue
2026-01-01  150.00
2026-02-01  0.00
2026-03-01  200.00
2026-04-01  0.00
2026-05-01  0.00
2026-06-01  75.00
```

**Why each part matters**

- `GENERATE_SERIES` needs SQL Server 2022 or later. On older versions use a recursive CTE or, better, a permanent calendar table that also holds fiscal periods and holidays.
- `COALESCE` turns the `NULL` sum of an empty month into 0.
- The half-open range keeps the sale on 31 January at 23:30. `BETWEEN '2026-01-01' AND '2026-01-31'` would lose it, because the end value means midnight.
- `COUNT(*)` would return 1 for an empty month, since the outer row still exists. Count a column from the right-hand table instead.

**Real-world example** — a chart that draws a straight line from January to March because February is missing, hiding a whole month with no sales.

**Official documentation**

- [SELECT](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-transact-sql)

**Keywords:** `SQL, calendar table, LEFT JOIN, GENERATE_SERIES, GROUP BY`

**Follow-ups:**

-   How would you group by the customer's local month when times are stored in UTC?
-   How would you add a total row to the result?
-   How would you show the same months for every region?

## sqlx-aggregate-003 --- Pivot order counts by status into one row per region.

**question_id:** `sqlx-aggregate-003`\
**topic_id:** `sqlx-aggregate`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Pivot order counts by status into one row per region, and add the cancellation rate as a percentage.

```sql
CREATE TABLE #Orders (Id INT, Region VARCHAR(10), Status VARCHAR(10));
INSERT #Orders VALUES (1,'North','Shipped'),(2,'North','Shipped'),(3,'North','Cancelled'),(4,'North','Open'),
                      (5,'South','Shipped'),(6,'South','Open');
```

**Answer**

Use **conditional aggregation**: one `CASE` for each column.

```sql
SELECT Region,
       COUNT(CASE WHEN Status = 'Open'      THEN 1 END) AS [Open],
       COUNT(CASE WHEN Status = 'Shipped'   THEN 1 END) AS Shipped,
       COUNT(CASE WHEN Status = 'Cancelled' THEN 1 END) AS Cancelled,
       CAST(100.0 * COUNT(CASE WHEN Status = 'Cancelled' THEN 1 END) / COUNT(*) AS DECIMAL(5,1)) AS CancelledPct
FROM #Orders
GROUP BY Region
ORDER BY Region;
```

```text
Region  Open  Shipped  Cancelled  CancelledPct
North   1     2        1          25.0
South   1     1        0          0.0
```

**Why it works:** `CASE` without `ELSE` gives `NULL`, and `COUNT(expression)` ignores `NULL`. Writing `ELSE 0` with `COUNT` is a common bug, because 0 is a value and gets counted. With `SUM`, `ELSE 0` is correct.

**Integer division:** `1 / 4` is 0 in SQL Server. Multiplying by `100.0` first makes the calculation decimal.

**Compared with `PIVOT`:** conditional aggregation reads the table once, can mix counts, sums and ratios, and works in almost every database. `PIVOT` is shorter for a single measure. Both need the column list in advance, so unknown columns require dynamic SQL, or pivoting in the application or report.

**Real-world example** — an operations dashboard that shows open, shipped and cancelled orders side by side with a single scan instead of three queries.

**Official documentation**

- [SELECT](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-transact-sql)

**Keywords:** `SQL, conditional aggregation, PIVOT, CASE, NULLIF`

**Follow-ups:**

-   How would you divide safely if the denominator could be zero?
-   How would you build the columns if statuses are added by users?
-   How would you turn the columns back into rows?

## sqlx-aggregate-004 --- This report shows too much revenue. Find the bug and fix it.

**question_id:** `sqlx-aggregate-004`\
**topic_id:** `sqlx-aggregate`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise / Debugging`

**Question**

This report shows too much revenue. Find the bug and fix it.

Order 1 has a total of 100 and order 2 has a total of 50, and 100 has been paid, but the report says 250 sold and 200 paid.

```sql
CREATE TABLE #Items    (OrderId INT, Amount DECIMAL(10,2));
CREATE TABLE #Payments (OrderId INT, Paid   DECIMAL(10,2));
INSERT #Items    VALUES (1,60),(1,40),(2,50);
INSERT #Payments VALUES (1,30),(1,70);

SELECT SUM(i.Amount) AS Sold, SUM(p.Paid) AS Paid
FROM #Items i
LEFT JOIN #Payments p ON p.OrderId = i.OrderId;
```

**Answer**

**The bug is join fan-out.** Items and payments are both "many" sides of an order. Order 1 has 2 items and 2 payments, so the join makes 2 x 2 = 4 rows, and every amount is counted twice. The report shows 250 sold and 200 paid, while the real figures are 150 and 100.

**The fix:** aggregate each table to **one row per order before joining**.

```sql
WITH Sold AS (SELECT OrderId, SUM(Amount) AS Sold FROM #Items    GROUP BY OrderId),
     Paid AS (SELECT OrderId, SUM(Paid)   AS Paid FROM #Payments GROUP BY OrderId)
SELECT s.OrderId, s.Sold, COALESCE(p.Paid, 0) AS Paid, s.Sold - COALESCE(p.Paid, 0) AS Outstanding
FROM Sold s
LEFT JOIN Paid p ON p.OrderId = s.OrderId
ORDER BY s.OrderId;
```

```text
OrderId  Sold    Paid    Outstanding
1        100.00  100.00  0.00
2        50.00   0.00    50.00
```

**Do not "fix" it with `SUM(DISTINCT Amount)`.** It hides the duplication until an order has two items with the same price, and then it gives a wrong number that looks right.

**How to spot it:** compare `COUNT(*)` before and after adding each join. If the row count grows and you did not expect it, the join is on a key that is not unique.

**Real-world example** — a finance report that was correct for years, until the business allowed split payments and revenue "grew" overnight.

**Official documentation**

- [SELECT](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-transact-sql)

**Keywords:** `SQL, fan-out, join duplication, aggregation, CTE`

**Follow-ups:**

-   How would you write this with `OUTER APPLY`, and when is that faster?
-   How would you include orders that have a payment but no items?
-   Which automated test would have caught this?

## sqlx-aggregate-005 --- Find customers who bought every product in a bundle.

**question_id:** `sqlx-aggregate-005`\
**topic_id:** `sqlx-aggregate`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Find customers who bought every product in bundle 1. Buying other products as well is fine.

```sql
CREATE TABLE #Bundle (BundleId INT, ProductId INT);
CREATE TABLE #Purchases (CustomerId INT, ProductId INT);
INSERT #Bundle VALUES (1,100),(1,200),(1,300);
INSERT #Purchases VALUES (1,100),(1,200),(1,300),(1,999),   -- everything, plus one more
                         (2,100),(2,100),(2,200),           -- three rows, but only two products
                         (3,300),(3,200),(3,100);
```

**Answer**

This is called **relational division**. Keep only purchases of products in the bundle, then check that the number of **different** products matches the bundle size.

```sql
SELECT p.CustomerId
FROM #Purchases p
JOIN #Bundle b ON b.ProductId = p.ProductId AND b.BundleId = 1
GROUP BY p.CustomerId
HAVING COUNT(DISTINCT p.ProductId) = (SELECT COUNT(*) FROM #Bundle WHERE BundleId = 1)
ORDER BY p.CustomerId;
```

```text
CustomerId
1
3
```

**Why `DISTINCT` matters:** customer 2 has three matching rows, but bought product 100 twice and never bought 300.

**Alternative: double `NOT EXISTS`**, "there is no product in the bundle that this customer did not buy". It can stop at the first missing product, so it may be faster for large bundles.

```sql
SELECT DISTINCT p.CustomerId
FROM #Purchases p
WHERE NOT EXISTS (
    SELECT 1 FROM #Bundle b
    WHERE b.BundleId = 1
      AND NOT EXISTS (SELECT 1 FROM #Purchases x WHERE x.CustomerId = p.CustomerId AND x.ProductId = b.ProductId));
```

**Empty bundle:** the two versions differ. The first returns nobody and the second returns everyone. Ask which one the business expects.

**Real-world example** — finding candidates who hold **all** required certificates, or users who have every permission that a role needs.

**Official documentation**

- [SELECT](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-transact-sql)

**Keywords:** `SQL, relational division, HAVING, COUNT DISTINCT`

**Follow-ups:**

-   How would you find customers who bought exactly the bundle and nothing else?
-   How would you find everyone missing just one product?
-   Which index supports each version?


## sqlx-aggregate-incident-01 --- A sales percentage truncates to zero

**question_id:** `sqlx-aggregate-incident-01`\
**topic_id:** `sqlx-aggregate`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A sales percentage truncates to zero. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
SELECT SUM(won)/COUNT(*) FROM leads
```

**Answer**

**What happens.** `won` is an integer column, `SUM(won)` and `COUNT(*)` are integers, and in SQL Server (and SQLite) integer divided by integer is integer division: `37 / 100` is `0`. The conversion rate shows 0 % for every group with fewer wins than leads, which is nearly all of them. Data that exposes it: any group with some, but not all, leads won.

**Fix.** Promote to a decimal before dividing: `1.0 * SUM(won) / NULLIF(COUNT(*), 0)`, or `CAST(SUM(won) AS decimal(10,4)) / ...`. `NULLIF` turns an empty group's count into NULL so the result is NULL instead of a divide-by-zero error. Multiply by 100 only for display, and round there.

**Watch for.** Multiplying by `1.0` *after* the division (`SUM(won) / COUNT(*) * 1.0`) is too late. `AVG(won)` on an integer column also returns an integer in SQL Server, so `AVG(CAST(won AS decimal))` is the safe form. The verification: 3 won of 8 returns `0.375`, and a group with 0 leads returns NULL.

**Real-world example** — corrected fragment

```sql
SELECT 1.0*SUM(won)/NULLIF(COUNT(*),0) FROM leads
```

**Regression check** — Expect 0.25 for one win in four. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [Division operator (Transact-SQL)](https://learn.microsoft.com/en-us/sql/t-sql/language-elements/divide-transact-sql)
- [NULLIF (Transact-SQL)](https://learn.microsoft.com/en-us/sql/t-sql/language-elements/nullif-transact-sql)

**Keywords:** `Joins, Grouping and Aggregation, scenario, truncates, zero`

**Follow-ups:**

- What changes if some won flags are null?
- How would you measure the cost on production-sized data?

# TOPIC --- Window Functions and Sequences
**topic_id:** `sqlx-window`
**priority:** `Core`

## sqlx-window-001 --- Find the second highest salary in each department, including ties.

**question_id:** `sqlx-window-001`\
**topic_id:** `sqlx-window`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Find everyone who earns the second highest salary in their department. Include ties.

```sql
CREATE TABLE #Employees (Name VARCHAR(10), Dept VARCHAR(10), Salary INT);
INSERT #Employees VALUES ('Ana','IT',90),('Ben','IT',90),('Chloe','IT',80),('Dev','IT',80),('Eli','IT',70),
                         ('Fay','HR',60),('Gus','HR',50),('Hal','Legal',75);
```

**Answer**

"Second highest **salary**" means the second different value, so use `DENSE_RANK`.

```sql
WITH Ranked AS (
    SELECT Name, Dept, Salary, DENSE_RANK() OVER (PARTITION BY Dept ORDER BY Salary DESC) AS SalaryRank
    FROM #Employees
)
SELECT Dept, Name, Salary
FROM Ranked
WHERE SalaryRank = 2
ORDER BY Dept, Name;
```

```text
Dept  Name   Salary
HR    Gus    50
IT    Chloe  80
IT    Dev    80
```

**Why not the others?** For the IT salaries 90, 90, 80, 80, 70:

| Function | Values | Rank 2 returns |
|---|---|---|
| `ROW_NUMBER` | 1, 2, 3, 4, 5 | One of the people earning 90, chosen at random |
| `RANK` | 1, 1, 3, 3, 5 | Nobody |
| `DENSE_RANK` | 1, 1, 2, 2, 3 | Everyone earning 80 |

**Legal** has only one salary, so it is missing from the result. Ask whether it should appear with an empty value instead.

You need the CTE because window functions are calculated after `WHERE`, so you cannot filter on them at the same level.

**Real-world example** — price comparison pages that show the second cheapest offer for each product, where two shops often have the same price.

**Example walkthrough.** Scores 9, 9 and 7 receive ranks 1, 1 and 2. The next distinct score advances the rank by one.

**Official documentation**

- [OVER clause](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-over-clause-transact-sql)

**Keywords:** `SQL, DENSE_RANK, ROW_NUMBER, RANK, window functions`

**Follow-ups:**

-   How do you return departments that have no second salary?
-   What index lets SQL Server skip the sort?
-   How would you solve this without window functions?

## sqlx-window-002 --- Calculate a running balance and a 3-row moving average.

**question_id:** `sqlx-window-002`\
**topic_id:** `sqlx-window`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Calculate a running balance and a moving average of the last 3 transactions for each account.

```sql
CREATE TABLE #Tx (Id INT PRIMARY KEY, AccountId INT, TxDate DATE, Amount INT);
INSERT #Tx VALUES (1,1,'2026-01-01',100),(2,1,'2026-01-02',-30),(3,1,'2026-01-02',50),(4,1,'2026-01-05',20),
                  (5,2,'2026-01-03',500);
```

**Answer**

```sql
SELECT AccountId, Id, Amount,
       SUM(Amount) OVER (PARTITION BY AccountId ORDER BY TxDate, Id ROWS UNBOUNDED PRECEDING) AS Balance,
       CAST(AVG(1.0 * Amount) OVER (PARTITION BY AccountId ORDER BY TxDate, Id
                                    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS DECIMAL(9,2)) AS Avg3
FROM #Tx
ORDER BY AccountId, TxDate, Id;
```

```text
AccountId  Id  Amount  Balance  Avg3
1          1   100     100      100.00
1          2   -30     70       35.00
1          3   50      120      40.00
1          4   20      140      13.33
2          5   500     500      500.00
```

**The trap is the default frame.** If you write only `ORDER BY TxDate`, SQL Server uses `RANGE UNBOUNDED PRECEDING`, which treats rows with the **same date as one group**. Transactions 2 and 3 would both show 120, so the balance after transaction 2 would be wrong. Always:

1. Write `ROWS` explicitly. It is also usually faster, because `RANGE` may use an on-disk worktable.
2. Add a unique column (`Id`) to the order, so the result is the same every time.

`1.0 * Amount` avoids integer averages. The first rows average fewer than 3 values. If that is not acceptable, return `NULL` until `COUNT(*)` over the same frame reaches 3.

An index on `(AccountId, TxDate, Id) INCLUDE (Amount)` removes the sort.

**Real-world example** — a bank statement where two payments on the same day must each show their own balance.

**Official documentation**

- [OVER clause](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-over-clause-transact-sql)

**Keywords:** `SQL, running total, ROWS BETWEEN, RANGE, window frame`

**Follow-ups:**

-   How would you calculate an average of the last 7 days rather than the last 3 rows?
-   How would you find the first moment a balance went below zero?
-   When would you store the balance instead of calculating it?

## sqlx-window-003 --- Find the longest streak of consecutive login days for each user.

**question_id:** `sqlx-window-003`\
**topic_id:** `sqlx-window`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Find the longest streak of consecutive login days for each user. A user can log in several times a day.

```sql
CREATE TABLE #Logins (UserId INT, LoginAt DATETIME2);
INSERT #Logins VALUES (1,'2026-03-01 08:00'),(1,'2026-03-01 19:00'),(1,'2026-03-02 09:00'),(1,'2026-03-03 07:30'),
                      (1,'2026-03-06 10:00'),(1,'2026-03-07 10:00'),(2,'2026-03-05 12:00');
```

**Answer**

This is the classic **gaps and islands** problem. Number the days in order and subtract that number from the date. Consecutive days move together, so the result stays **the same throughout one streak** and changes after a gap.

```sql
WITH Days AS (
    SELECT DISTINCT UserId, CAST(LoginAt AS DATE) AS LoginDay FROM #Logins      -- one row per day
),
Islands AS (
    SELECT UserId, LoginDay,
           DATEADD(DAY, -ROW_NUMBER() OVER (PARTITION BY UserId ORDER BY LoginDay), LoginDay) AS IslandKey
    FROM Days
),
Streaks AS (
    SELECT UserId, MIN(LoginDay) AS StartDay, COUNT(*) AS Length,
           ROW_NUMBER() OVER (PARTITION BY UserId ORDER BY COUNT(*) DESC, MIN(LoginDay) DESC) AS rn
    FROM Islands
    GROUP BY UserId, IslandKey
)
SELECT UserId, StartDay, Length
FROM Streaks
WHERE rn = 1
ORDER BY UserId;
```

```text
UserId  StartDay    Length
1       2026-03-01  3
2       2026-03-05  1
```

**How the key works for user 1**

| Day | Row number | Day minus row number |
|---|---|---|
| 1 March | 1 | 28 February |
| 2 March | 2 | 28 February |
| 3 March | 3 | 28 February |
| 6 March | 4 | 2 March |
| 7 March | 5 | 2 March |

**The trap:** without `DISTINCT`, the second login on 1 March gets its own number and breaks the streak.

**Before coding, ask:** which time zone defines a "day", and which streak wins a tie? This solution picks the most recent.

**Real-world example** — the streak counter in a learning app, or finding the longest period a machine ran without a failure.

**Official documentation**

- [OVER clause](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-over-clause-transact-sql)

**Keywords:** `SQL, gaps and islands, ROW_NUMBER, DATEADD, streak`

**Follow-ups:**

-   How would you show only the current streak, which may still be running?
-   How would you ignore weekends?
-   How would you store this so it does not read every login each time?

## sqlx-window-004 --- Group page views into sessions after 30 minutes of inactivity.

**question_id:** `sqlx-window-004`\
**topic_id:** `sqlx-window`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Group page views into sessions. A new session starts when a user has been inactive for more than 30 minutes. Return the start, end and number of views of each session.

```sql
CREATE TABLE #Views (UserId INT, ViewedAt DATETIME2(0));
INSERT #Views VALUES (1,'2026-04-01 10:00'),(1,'2026-04-01 10:20'),(1,'2026-04-01 10:50'),(1,'2026-04-01 11:21'),
                     (2,'2026-04-01 10:05');
```

**Answer**

Two steps: **mark** each row that starts a session, then make a session number with a **running total** of the marks.

```sql
WITH Marked AS (
    SELECT UserId, ViewedAt,
           CASE WHEN ViewedAt <= DATEADD(MINUTE, 30, LAG(ViewedAt) OVER (PARTITION BY UserId ORDER BY ViewedAt))
                THEN 0 ELSE 1 END AS IsStart                     -- first row: LAG is NULL, so ELSE gives 1
    FROM #Views
),
Numbered AS (
    SELECT UserId, ViewedAt,
           SUM(IsStart) OVER (PARTITION BY UserId ORDER BY ViewedAt ROWS UNBOUNDED PRECEDING) AS SessionNo
    FROM Marked
)
SELECT UserId, SessionNo,
       CONVERT(CHAR(5), MIN(ViewedAt), 108) AS StartsAt, CONVERT(CHAR(5), MAX(ViewedAt), 108) AS EndsAt, COUNT(*) AS Views
FROM Numbered
GROUP BY UserId, SessionNo
ORDER BY UserId, SessionNo;
```

```text
UserId  SessionNo  StartsAt  EndsAt  Views
1       1          10:00     10:50   3
1       2          11:21     11:21   1
2       1          10:05     10:05   1
```

**Details that show care**

- 10:20 to 10:50 is exactly 30 minutes, so it stays in the session. The requirement says "more than".
- `DATEDIFF(MINUTE, a, b)` counts minute **boundaries**, not elapsed minutes. From 10:00:00 to 10:30:59 it returns 30, so `> 30` would miss a gap that is almost 31 minutes long. Comparing with `DATEADD` is exact.
- The pattern "mark the start, then run a total" solves any grouping based on the previous row: price changes, status periods, sensor alarms.

**Real-world example** — web analytics that report visits and average visit length from raw page view events.

**Official documentation**

- [OVER clause](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-over-clause-transact-sql)

**Keywords:** `SQL, sessionization, LAG, running sum, clickstream`

**Follow-ups:**

-   How would you process new events each hour without recalculating everything?
-   What happens to a session that crosses midnight in a daily report?
-   How would you also start a new session when the campaign source changes?

## sqlx-window-005 --- Calculate month-over-month growth as a percentage.

**question_id:** `sqlx-window-005`\
**topic_id:** `sqlx-window`\
**difficulty:** `Mid`\
**question_type:** `SQL exercise`

**Question**

Calculate month-over-month growth as a percentage for each product. Handle the first month, a month with zero revenue and a missing month.

```sql
CREATE TABLE #Monthly (Product VARCHAR(10), MonthStart DATE, Revenue INT);
INSERT #Monthly VALUES ('Basic','2026-01-01',100),('Basic','2026-02-01',150),('Basic','2026-03-01',0),('Basic','2026-04-01',80),
                       ('Pro','2026-01-01',200),('Pro','2026-03-01',300);      -- Pro has no row for February
```

**Answer**

```sql
WITH WithPrevious AS (
    SELECT Product, MonthStart, Revenue,
           LAG(Revenue)    OVER (PARTITION BY Product ORDER BY MonthStart) AS PrevRevenue,
           LAG(MonthStart) OVER (PARTITION BY Product ORDER BY MonthStart) AS PrevMonth
    FROM #Monthly
)
SELECT Product, MonthStart, Revenue,
       CASE WHEN PrevMonth = DATEADD(MONTH, -1, MonthStart)
            THEN CAST(100.0 * (Revenue - PrevRevenue) / NULLIF(PrevRevenue, 0) AS DECIMAL(9,1)) END AS GrowthPct
FROM WithPrevious
ORDER BY Product, MonthStart;
```

```text
Product  MonthStart  Revenue  GrowthPct
Basic    2026-01-01  100      NULL
Basic    2026-02-01  150      50.0
Basic    2026-03-01  0        -100.0
Basic    2026-04-01  80       NULL
Pro      2026-01-01  200      NULL
Pro      2026-03-01  300      NULL
```

**Three traps**

1. **Missing months.** `LAG` returns the previous **row**, not the previous month. Without the check, Pro would show 50% growth "since last month" when it is really two months. The other option is to fill the gaps from a calendar table.
2. **Division by zero.** `NULLIF(x, 0)` turns a zero into `NULL`, so April for Basic is unknown rather than an error. Growth from zero has no meaningful percentage.
3. **The first month** has nothing to compare with, so `NULL` is right. Showing 0% would be a false statement.

For year-over-year on complete data, use `LAG(Revenue, 12)`.

**Real-world example** — a management dashboard where a product launched last month should show "new", not "0% growth".

**Official documentation**

- [OVER clause](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-over-clause-transact-sql)

**Keywords:** `SQL, LAG, growth rate, NULLIF, window functions`

**Follow-ups:**

-   How would you compare with the same month last year?
-   How would you handle the current month, which is not finished?
-   What changes if revenue can be negative because of refunds?

## sqlx-window-006 --- Merge overlapping bookings into continuous periods.

**question_id:** `sqlx-window-006`\
**topic_id:** `sqlx-window`\
**difficulty:** `Senior / Lead`\
**question_type:** `SQL exercise`

**Question**

Merge overlapping or touching bookings into continuous busy periods for each room.

```sql
CREATE TABLE #Bookings (RoomId INT, StartsAt TIME(0), EndsAt TIME(0));
INSERT #Bookings VALUES (1,'09:00','12:00'),(1,'09:30','10:00'),(1,'11:30','13:00'),(1,'13:00','14:00'),(1,'15:00','16:00'),
                        (2,'10:00','11:00');
```

**Answer**

A booking starts a new period only if it begins **after the latest end time of all earlier bookings**. Comparing only with the previous row is not enough.

```sql
WITH WithMaxEnd AS (
    SELECT RoomId, StartsAt, EndsAt,
           MAX(EndsAt) OVER (PARTITION BY RoomId ORDER BY StartsAt, EndsAt
                             ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS LatestEndSoFar
    FROM #Bookings
),
Numbered AS (
    SELECT RoomId, StartsAt, EndsAt,
           SUM(CASE WHEN StartsAt <= LatestEndSoFar THEN 0 ELSE 1 END)
               OVER (PARTITION BY RoomId ORDER BY StartsAt, EndsAt ROWS UNBOUNDED PRECEDING) AS PeriodNo
    FROM WithMaxEnd
)
SELECT RoomId, MIN(StartsAt) AS BusyFrom, MAX(EndsAt) AS BusyUntil, COUNT(*) AS Bookings
FROM Numbered
GROUP BY RoomId, PeriodNo
ORDER BY RoomId, BusyFrom;
```

```text
RoomId  BusyFrom  BusyUntil  Bookings
1       09:00:00  14:00:00   4
1       15:00:00  16:00:00   1
2       10:00:00  11:00:00   1
```

**Why `LAG` fails:** the booking at 11:30 comes after 09:30 to 10:00. `LAG` would compare 11:30 with 10:00 and see a gap, although the 09:00 to 12:00 booking is still running. The running `MAX` remembers it.

**Touching periods:** `<=` joins 13:00 to 13:00. Use `<` if touching bookings should stay separate.

**Related check:** two intervals overlap when `a.Start < b.End AND a.End > b.Start`. Learn this one by heart, because booking systems need it everywhere.

**Real-world example** — calculating how many hours a meeting room or machine was really in use, without counting overlapping bookings twice.

**Official documentation**

- [OVER clause](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-over-clause-transact-sql)

**Keywords:** `SQL, intervals, overlap, MAX OVER, gaps and islands`

**Follow-ups:**

-   How would you find the free slots of at least 30 minutes?
-   How would you find the maximum number of simultaneous bookings?
-   How do you prevent two overlapping bookings from being saved at the same time?


## sqlx-window-incident-01 --- A leaderboard skips rank two

**question_id:** `sqlx-window-incident-01`\
**topic_id:** `sqlx-window`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A leaderboard skips rank two. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
RANK() OVER(ORDER BY score DESC)
```

**Answer**

**What happens.** `RANK()` gives tied rows the same rank and then *skips* the following ranks by the number of ties: scores 100, 100, 90 get ranks 1, 1, 3. The leaderboard shows no "2nd place", and the product team wanted consecutive positions. Data that exposes it: two players with the same top score.

**Fix.** Use `DENSE_RANK()` when ranks should be consecutive across distinct values: 100, 100, 90 gives 1, 1, 2. Use `ROW_NUMBER()` with a tiebreaker (`ORDER BY score DESC, achieved_at`) if every row must have a unique position.

**Watch for.** These are different business rules, not one right answer, so confirm which the product wants. Sport-style rankings often *do* use `RANK` (two joint winners, then third). Filtering "top 3" by rank includes more than three rows when there are ties. The verification: scores (100, 100, 90, 80) give dense ranks (1, 1, 2, 3).

**Real-world example** — corrected fragment

```sql
DENSE_RANK() OVER(ORDER BY score DESC)
```

**Regression check** — Rank 9,9,7 as 1,1,2. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [DENSE_RANK (Transact-SQL)](https://learn.microsoft.com/en-us/sql/t-sql/functions/dense-rank-transact-sql)
- [RANK (Transact-SQL)](https://learn.microsoft.com/en-us/sql/t-sql/functions/rank-transact-sql)

**Keywords:** `Window Functions and Sequences, scenario, skips, rank`

**Follow-ups:**

- What changes if the prizes require exactly three winners?
- How would you measure the cost on production-sized data?

# TOPIC --- Data Changes and Concurrency
**topic_id:** `sqlx-modify`
**priority:** `Strong`

## sqlx-modify-001 --- Write an upsert that is safe when two sessions run it at once.

**question_id:** `sqlx-modify-001`\
**topic_id:** `sqlx-modify`\
**difficulty:** `Senior / Lead`\
**question_type:** `SQL exercise`

**Question**

Write an upsert for a page counter that is safe when two sessions run it at the same moment.

```sql
CREATE TABLE #PageHits (Url VARCHAR(200) PRIMARY KEY, Hits INT NOT NULL);
INSERT #PageHits VALUES ('/home', 5);
```

**Answer**

The obvious version, "if it exists update, otherwise insert", has a race. Two sessions both see no row, both insert, and one gets a primary key violation. If there were no unique key, you would silently get two rows.

```sql
DECLARE @Url VARCHAR(200) = '/pricing';

SET XACT_ABORT ON;
BEGIN TRAN;
UPDATE #PageHits WITH (UPDLOCK, HOLDLOCK) SET Hits += 1 WHERE Url = @Url;
IF @@ROWCOUNT = 0
    INSERT #PageHits (Url, Hits) VALUES (@Url, 1);
COMMIT;

SELECT Url, Hits FROM #PageHits ORDER BY Url;
```

```text
Url       Hits
/home     5
/pricing  1
```

**Why the hints**

- `HOLDLOCK` (serializable for this table) locks the **key range even when the row does not exist**, so nobody can insert it between the two statements.
- `UPDLOCK` takes an update lock immediately, which prevents the deadlock where two sessions hold shared range locks and both try to insert.

**What about `MERGE`?** It is one statement, but it has the same race unless you add `WITH (HOLDLOCK)` to the target. It also has a history of reported bugs, so many teams avoid it for simple upserts.

**Alternative:** if conflicts are rare, insert first and catch errors 2627 and 2601, then update. PostgreSQL offers `INSERT ... ON CONFLICT DO UPDATE`, which is made for this.

Keep the unique constraint in every version. Locks protect this code, and the constraint protects the data from all other code.

**Real-world example** — counters, user settings and "last seen" rows, where the bug appears only under load and looks random.

**Official documentation**

- [Transactions and locking](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide)

**Keywords:** `SQL, upsert, MERGE, UPDLOCK, HOLDLOCK, race condition`

**Follow-ups:**

-   What happens if every request updates the same row thousands of times a second?
-   How would you upsert 10,000 rows at once?
-   How does EF Core behave in this situation, and how do you handle it?

## sqlx-modify-002 --- Use a table as a work queue for several workers.

**question_id:** `sqlx-modify-002`\
**topic_id:** `sqlx-modify`\
**difficulty:** `Senior / Lead`\
**question_type:** `SQL exercise`

**Question**

Use a table as a work queue. Several workers must take the oldest waiting jobs without blocking each other or taking the same job twice.

```sql
CREATE TABLE #Queue (Id INT IDENTITY PRIMARY KEY, Payload VARCHAR(20), Status VARCHAR(10) NOT NULL DEFAULT 'Waiting', StartedAt DATETIME2 NULL);
INSERT #Queue (Payload) VALUES ('email-1'),('email-2'),('email-3');
```

**Answer**

Claim and return the rows in **one statement**. A `SELECT` followed by an `UPDATE` lets two workers read the same row.

```sql
WITH NextJobs AS (
    SELECT TOP (2) *
    FROM #Queue WITH (ROWLOCK, UPDLOCK, READPAST)
    WHERE Status = 'Waiting'
    ORDER BY Id
)
UPDATE NextJobs
SET Status = 'Running', StartedAt = SYSUTCDATETIME()
OUTPUT inserted.Id, inserted.Payload;
```

```text
Id  Payload
1   email-1
2   email-2
```

**What each hint does**

- `UPDLOCK`: nobody else can claim the row between reading and updating.
- `READPAST`: other workers **skip** locked rows instead of waiting for them. This is what makes several workers useful.
- `ROWLOCK`: asks for row locks, so a page lock does not hide waiting jobs from others.

**`TOP` with `ORDER BY`** must be inside the CTE, because `UPDATE TOP` has no order of its own. With `READPAST` the order is approximate, so do not rely on strict first in, first out.

**When a worker crashes,** its job stays `Running` forever. Another process must return jobs whose `StartedAt` is too old, which means a job can run twice. Handlers have to be idempotent.

**Index:** a filtered index on `Id WHERE Status = 'Waiting'` stays small even after millions of finished jobs.

**Real-world example** — an outbox table read by three instances of a background service. It is a good choice up to hundreds of messages a second. Beyond that, or when many consumers need the same message, use a broker.

**Official documentation**

- [Transactions and locking](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide)

**Keywords:** `SQL, queue, READPAST, UPDLOCK, OUTPUT, concurrency`

**Follow-ups:**

-   How would you add retries with increasing delays?
-   How would you give some jobs a higher priority?
-   What is the equivalent in PostgreSQL?

## sqlx-modify-003 --- Delete 50 million old rows without blocking the application.

**question_id:** `sqlx-modify-003`\
**topic_id:** `sqlx-modify`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Delete all log rows older than a given date without blocking the application. Imagine the table has 50 million of them. The demo data has 25 rows, 20 of them old.

```sql
CREATE TABLE #Logs (Id INT IDENTITY PRIMARY KEY, CreatedAt DATE NOT NULL, INDEX IX_CreatedAt (CreatedAt));
INSERT #Logs (CreatedAt) SELECT IIF(value <= 20, '2024-01-01', '2026-01-01') FROM GENERATE_SERIES(1, 25);
```

**Answer**

One big `DELETE` holds locks until it ends, can escalate to a **table lock**, and fills the transaction log. If it fails after an hour, the rollback may take longer than that. Delete in small batches, each with its own transaction.

```sql
SET NOCOUNT ON;
DECLARE @Cutoff DATE = '2025-01-01', @Rows INT = 1, @Batches INT = 0;

WHILE @Rows > 0
BEGIN
    DELETE TOP (8) FROM #Logs WHERE CreatedAt < @Cutoff;      -- about 2,000 to 4,000 in production
    SET @Rows = @@ROWCOUNT;                                   -- read it immediately, the next statement resets it
    IF @Rows > 0 SET @Batches += 1;
    -- WAITFOR DELAY '00:00:00.200';                          -- gives other queries and replicas time to catch up
END

SELECT COUNT(*) AS RowsLeft, @Batches AS Batches FROM #Logs;
```

```text
RowsLeft  Batches
5         3
```

**Why this works**

- Lock escalation is attempted at about **5,000 locks** in one statement. Locks on every index count, so stay well below that.
- Each batch commits, so locks are released and the log can be reused (after a log backup in full recovery).
- You can stop at any time and continue later.
- The index on `CreatedAt` matters. Without it every batch scans the table.

**Better choices for a regular clean-up**

- **Partition by month** and use `TRUNCATE TABLE ... WITH (PARTITIONS (...))` or switch the partition out. It takes a moment, whatever the size.
- If you are deleting **most** of the table, copy the rows you want to keep into a new table and swap the names.

Check foreign keys with cascading deletes and triggers first, because they multiply the work.

**Real-world example** — a nightly clean-up that ran for months, then blocked checkout for 20 minutes after a holiday because there was three times as much to delete.

**Official documentation**

- [Transactions and locking](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide)

**Keywords:** `SQL, batch delete, lock escalation, transaction log, partitioning`

**Follow-ups:**

-   How do you choose the batch size and delay?
-   How would you do the same for an `UPDATE` of every row?
-   Will the database file become smaller afterwards?

## sqlx-modify-004 --- Move stock between warehouses without selling below zero.

**question_id:** `sqlx-modify-004`\
**topic_id:** `sqlx-modify`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise`

**Question**

Move 30 units of product 7 from warehouse A to warehouse B. The stock must never go below zero, and two requests may run at the same time.

```sql
CREATE TABLE #Stock (Warehouse CHAR(1), ProductId INT, Qty INT NOT NULL, PRIMARY KEY (Warehouse, ProductId));
INSERT #Stock VALUES ('A', 7, 50), ('B', 7, 10);
```

**Answer**

Put the check **inside the `UPDATE`** instead of reading first and deciding afterwards.

```sql
SET NOCOUNT ON; SET XACT_ABORT ON;
DECLARE @Qty INT = 30;

BEGIN TRY
    BEGIN TRAN;
    UPDATE #Stock SET Qty -= @Qty WHERE Warehouse = 'A' AND ProductId = 7 AND Qty >= @Qty;
    IF @@ROWCOUNT = 0 THROW 50001, 'Not enough stock', 1;

    UPDATE #Stock SET Qty += @Qty WHERE Warehouse = 'B' AND ProductId = 7;
    IF @@ROWCOUNT = 0 THROW 50002, 'Target warehouse has no row for this product', 1;
    COMMIT;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK;
    THROW;                                                    -- let the caller know
END CATCH;

SELECT Warehouse, Qty FROM #Stock ORDER BY Warehouse;
```

```text
Warehouse  Qty
A          20
B          40
```

**Why the usual version is wrong:** `SELECT Qty`, check it in code, then `UPDATE`. Two requests both read 50, both pass the check, and the stock becomes -10. With the condition in the `UPDATE`, the second request waits for the row lock, sees 20 and changes nothing.

**Other points**

- `XACT_ABORT ON` makes run-time errors roll back the whole transaction, including most timeouts and broken connections.
- Check `@@ROWCOUNT` for the second update too. Otherwise the units disappear if warehouse B has no row.
- A `CHECK (Qty >= 0)` constraint is the safety net for code that forgets.
- **Deadlocks:** A to B and B to A at the same time lock the rows in opposite order. Always update them in a fixed order, for example by warehouse code, and retry on error 1205.

**Real-world example** — the last 30 units promised to two stores during a sale.

**Official documentation**

- [Transactions and locking](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide)

**Keywords:** `SQL, transaction, atomic update, XACT_ABORT, overselling, concurrency`

**Follow-ups:**

-   How would you write this with EF Core?
-   How would you make the request safe to retry after a timeout?
-   When would you reserve stock instead of moving it immediately?


## sqlx-modify-incident-01 --- Two checkouts oversell the last item

**question_id:** `sqlx-modify-incident-01`\
**topic_id:** `sqlx-modify`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Two checkouts oversell the last item. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
UPDATE Items SET Qty=Qty-1 WHERE Id=@id
```

**Answer**

**What happens.** The application first reads the quantity ("1 left"), decides the item is available, and then runs `UPDATE Items SET Qty = Qty - 1`. Two checkouts read 1 at the same time, both decide it's available, and both decrement, leaving `Qty = -1` and two orders for one item. Data that exposes it: one item with `Qty = 1` and two concurrent checkouts.

**Fix.** Put the availability check *in* the update, so checking and decrementing are one atomic statement: `UPDATE Items SET Qty = Qty - 1 WHERE Id = @id AND Qty > 0`, then check the affected row count. One row means the item was reserved; zero means it's sold out, so tell the user. Add a `CHECK (Qty >= 0)` constraint as a safety net.

**Watch for.** Do the decrement in the same transaction as creating the order line, so a failure afterwards doesn't lose stock. For quantities above one, use `Qty >= @qty`. The verification: run two concurrent checkouts against `Qty = 1` and assert exactly one succeeds and the final quantity is 0.

**Real-world example** — corrected fragment

```sql
UPDATE Items SET Qty=Qty-1 WHERE Id=@id AND Qty>0
```

**Regression check** — Race two reservations against one unit. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [UPDATE (Transact-SQL)](https://learn.microsoft.com/en-us/sql/t-sql/queries/update-transact-sql)
- [@@ROWCOUNT (Transact-SQL)](https://learn.microsoft.com/en-us/sql/t-sql/functions/rowcount-transact-sql)

**Keywords:** `Data Changes and Concurrency, scenario, last, item`

**Follow-ups:**

- What changes if the checkout request is replayed?
- How would you measure the cost on production-sized data?

# TOPIC --- Query Tuning and Diagnosis
**topic_id:** `sqlx-tuning`
**priority:** `Core`

## sqlx-tuning-001 --- Rewrite these slow filters so they can use an index.

**question_id:** `sqlx-tuning-001`\
**topic_id:** `sqlx-tuning`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise / Tuning`

**Question**

Rewrite these slow filters so they can use an index. Each column has its own index, and `Phone` is `VARCHAR(20)`.

```sql
CREATE TABLE #Users (Id INT IDENTITY PRIMARY KEY, Email VARCHAR(100), Phone VARCHAR(20), CreatedAt DATETIME2, Score INT,
                     INDEX IX_E (Email), INDEX IX_P (Phone), INDEX IX_C (CreatedAt), INDEX IX_S (Score));
INSERT #Users VALUES ('ana@x.com','555100','2026-05-01 00:00',90),('ben@x.com','555200','2026-05-01 23:59',40),('cy@y.org','555300','2026-05-02',70);

-- 1. SELECT Id FROM #Users WHERE CAST(CreatedAt AS DATE) BETWEEN '2026-05-01' AND '2026-05-01' OR YEAR(CreatedAt) = 1999;
-- 2. SELECT Id FROM #Users WHERE LEFT(Email, 3) = 'ana';
-- 3. SELECT Id FROM #Users WHERE Phone = 555200;
-- 4. SELECT Id FROM #Users WHERE Score + 10 > 90;
```

**Answer**

An index is sorted by the **stored column value**. Once the column is inside a function or calculation, SQL Server has to check every row. Move the work to the other side.

```sql
SELECT 1 AS Q, Id FROM #Users WHERE CreatedAt >= '2026-05-01' AND CreatedAt < '2026-05-02'
UNION ALL
SELECT 2, Id FROM #Users WHERE Email LIKE 'ana%'
UNION ALL
SELECT 3, Id FROM #Users WHERE Phone = '555200'
UNION ALL
SELECT 4, Id FROM #Users WHERE Score > 80
ORDER BY Q, Id;
```

```text
Q  Id
1  1
1  2
2  1
3  2
4  1
```

1. **Dates:** use a half-open range. The `YEAR` condition was dropped because the table has no data from 1999, but a real `YEAR(...) = 2025` becomes a one-year range in the same way. (`CAST(column AS DATE)` alone is a special case that SQL Server can still seek on. `YEAR()` and `CONVERT` to text are not.)
2. **Text:** `LIKE 'ana%'` can seek. `LIKE '%ana'` cannot, and needs a reversed computed column or full-text search.
3. **Types:** numbers have higher precedence than text, so `Phone = 555200` converts **every phone number** to a number. It is slow, and it fails as soon as one phone contains a letter. In .NET the same thing often happens the other way: an `NVARCHAR` parameter against a `VARCHAR` column.
4. **Arithmetic:** leave the column alone and calculate the constant.

**How to find these:** look in the plan for a scan where you expected a seek, a warning about `CONVERT_IMPLICIT`, or a large gap between rows read and rows returned.

**Real-world example** — an email lookup that took 900 ms because EF Core sent `nvarchar` to a `varchar` column. Setting `IsUnicode(false)` in the mapping fixed it.

**Example walkthrough.** If both branches return the same row, both copies survive. A later SUM will include both contributions.

**Official documentation**

- [SQL index design](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-index-design-guide)
- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:** `SQL, SARGable, index seek, implicit conversion, date range`

**Follow-ups:**

-   When is a scan the better plan?
-   How does a computed column with an index help with `LOWER(Email)`?
-   How would you find implicit conversions across a whole server?

## sqlx-tuning-002 --- A query was fast yesterday and slow today. Read the plan and fix it.

**question_id:** `sqlx-tuning-002`\
**topic_id:** `sqlx-tuning`\
**difficulty:** `Senior / Lead`\
**question_type:** `SQL exercise / Tuning`

**Question**

A query was fast yesterday and is slow today. Read the plan and fix it.

```text
SELECT Id, Total, Notes FROM Orders WHERE CustomerId = @CustomerId ORDER BY OrderDate DESC;

Sort                              est rows 12     actual rows 480,000    spilled to tempdb
 └─ Nested Loops                  est rows 12     actual rows 480,000
     ├─ Index Seek IX_CustomerId  est rows 12     actual rows 480,000
     └─ Key Lookup PK_Orders      est rows 1      executions 480,000     92% of reads
Parameters: compiled @CustomerId = 1042, runtime @CustomerId = 7
```

**Answer**

**Read it in this order**

1. **Estimated against actual rows:** 12 against 480,000. Everything else follows from this wrong estimate.
2. **Why it is wrong:** the plan was compiled for customer 1042, who has about 12 orders. Customer 7 is huge. This is **parameter sniffing**, and it started today because the plan was compiled again with a small customer.
3. **What hurts:** 480,000 key lookups, one for each row, because the index does not contain `Total` and `Notes`. Then a sort that was given memory for 12 rows and **spilled** to disk.

**Fix the access path first**, so that every customer gets a good plan:

```sql
CREATE TABLE #Orders (Id INT PRIMARY KEY, CustomerId INT, OrderDate DATE, Total INT, Notes VARCHAR(50));
INSERT #Orders VALUES (1,7,'2026-01-01',10,'a'),(2,7,'2026-01-03',30,'b'),(3,1042,'2026-01-02',20,'c'),(4,7,'2026-01-02',15,'d');

-- Key order gives the filter and the sort. INCLUDE removes the lookups.
CREATE INDEX IX_Orders_Customer_Date ON #Orders (CustomerId, OrderDate DESC) INCLUDE (Total, Notes);

DECLARE @CustomerId INT = 7;
SELECT TOP (50) Id, Total, Notes          -- nobody reads 480,000 rows on a screen
FROM #Orders
WHERE CustomerId = @CustomerId
ORDER BY OrderDate DESC;
```

```text
Id  Total  Notes
2   30     b
4   15     d
1   10     a
```

The seek now returns rows already sorted, so the lookup and the sort are both gone. The plan is good for 12 rows and for 480,000. If `Notes` is very wide, leave it out and load it on the detail page instead.

**If you need relief right now:** force yesterday's plan in Query Store, or clear only this plan from the cache. `OPTION (RECOMPILE)` also works, at the cost of compiling each time. Updating statistics may help, but often only because it triggers a recompile.

**Real-world example** — a customer page that timed out on Monday mornings, only for the largest customer, after weekend index maintenance removed the cached plan.

**Official documentation**

- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:** `SQL, execution plan, key lookup, cardinality estimate, covering index, parameter sniffing`

**Follow-ups:**

-   What does Parameter Sensitive Plan optimization in SQL Server 2022 change?
-   What is the cost of adding one more index?
-   How would you find this problem using only Query Store?

## sqlx-tuning-003 --- Explain this deadlock and remove it.

**question_id:** `sqlx-tuning-003`\
**topic_id:** `sqlx-tuning`\
**difficulty:** `Senior / Lead`\
**question_type:** `SQL exercise / Diagnosis`

**Question**

Explain this deadlock and remove it.

```text
Victim: session 61
Session 58  holds X on Orders (Id = 5)     waits for U on Customers (Id = 9)
            UPDATE Orders ...; UPDATE Customers ...;      (PlaceOrder)
Session 61  holds X on Customers (Id = 9)  waits for U on Orders (Id = 5)
            UPDATE Customers ...; UPDATE Orders ...;      (MergeCustomer)
```

**Answer**

**What happened:** the two procedures touch the same rows in **opposite order**. Each holds what the other needs, so neither can continue. SQL Server detects the cycle within a few seconds, ends one session (usually the one that is cheapest to roll back) and raises error 1205.

**The fix: one lock order everywhere.** Both procedures should change `Customers` first and then `Orders`. The second session then waits briefly, and no cycle is possible.

```sql
CREATE TABLE #Customers (Id INT PRIMARY KEY, OrderCount INT);
CREATE TABLE #Orders (Id INT PRIMARY KEY, CustomerId INT, Status VARCHAR(10));
INSERT #Customers VALUES (9, 1); INSERT #Orders VALUES (5, 9, 'Draft');

-- PlaceOrder, rewritten: the parent row first, then the child row. MergeCustomer uses the same order.
SET XACT_ABORT ON;
BEGIN TRAN;
UPDATE #Customers SET OrderCount += 1 WHERE Id = 9;
UPDATE #Orders SET Status = 'Placed' WHERE Id = 5;
COMMIT;

SELECT c.Id, c.OrderCount, o.Status FROM #Customers c JOIN #Orders o ON o.CustomerId = c.Id;
```

```text
Id  OrderCount  Status
9   2           Placed
```

**Other common causes**

- **Missing index:** a scan locks many rows it does not need. An index on the filter column often solves the deadlock on its own.
- **Read then write:** two sessions hold shared locks on a row under repeatable read, and both want to update it. Read it `WITH (UPDLOCK)`.
- **Readers against writers:** turn on `READ_COMMITTED_SNAPSHOT`, so readers no longer take shared locks. It does not help when two writers collide, as in this case.
- **Long transactions:** never call an HTTP service or wait for a user inside one.

**Still add a retry.** Deadlocks can never be ruled out completely. Retry the **whole** transaction a few times on error 1205. In EF Core, `EnableRetryOnFailure` does this, and your own transactions must run inside the execution strategy.

**Where to look:** the `system_health` Extended Events session keeps recent deadlock graphs by default.

**Real-world example** — a deadlock that appeared only during the nightly customer import, because that was the one job that updated the tables the other way round.

**Official documentation**

- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:** `SQL, deadlock, lock ordering, isolation level, 1205, retry`

**Follow-ups:**

-   What is the difference between a deadlock and blocking?
-   Why does `NOLOCK` not solve this, and what can go wrong with it?
-   How would you reproduce this deadlock in a test?

## sqlx-tuning-004 --- Page 5,000 of this list takes eight seconds. Fix it.

**question_id:** `sqlx-tuning-004`\
**topic_id:** `sqlx-tuning`\
**difficulty:** `Senior`\
**question_type:** `SQL exercise / Tuning`

**Question**

Page 5,000 of this list takes eight seconds. Fix it.

```sql
CREATE TABLE #Events (Id INT PRIMARY KEY, CreatedAt DATETIME2(0) NOT NULL, Title VARCHAR(20));
INSERT #Events VALUES (1,'2026-01-01 10:00','a'),(2,'2026-01-01 11:00','b'),(3,'2026-01-01 11:00','c'),(4,'2026-01-01 11:00','d'),(5,'2026-01-01 12:00','e');

-- SELECT Id, Title FROM #Events ORDER BY CreatedAt DESC OFFSET 250000 ROWS FETCH NEXT 50 ROWS ONLY;
```

**Answer**

`OFFSET 250000` reads a quarter of a million rows, throws them away and then returns 50. The cost grows with each page. There is a second bug: many rows share the same `CreatedAt` and the sort has no tie-breaker, so a row can appear on two pages or on none.

**Keyset pagination** remembers the last row of the previous page and continues from there.

```sql
CREATE INDEX IX_Events_Created ON #Events (CreatedAt DESC, Id DESC) INCLUDE (Title);

-- The previous page ended with CreatedAt = 11:00, Id = 4
DECLARE @LastCreated DATETIME2(0) = '2026-01-01 11:00', @LastId INT = 4;

SELECT TOP (2) Id, Title
FROM #Events
WHERE CreatedAt <= @LastCreated
  AND (CreatedAt < @LastCreated OR Id < @LastId)
ORDER BY CreatedAt DESC, Id DESC;
```

```text
Id  Title
3   c
2   b
```

**Why the condition has two parts:** the second line is the real rule, "earlier time, or the same time with a smaller id". The first line adds nothing logically, but it gives SQL Server a simple range to **seek** on, because the optimizer handles `OR` poorly. PostgreSQL can write it as `(CreatedAt, Id) < (@a, @b)`.

| | OFFSET | Keyset |
|---|---|---|
| Cost of a deep page | Grows | Constant |
| New rows while paging | Repeats or skips rows | Stable |
| Jump to page 73 | Yes | No, only next and previous |

**If people really need page numbers,** limit the depth or improve the filters. Almost nobody reads page 5,000. It is usually a crawler or an export, and an export should be a background job.

**Real-world example** — a public API whose database load halved after its `page` parameter was replaced by an opaque cursor containing the last date and id.

**Official documentation**

- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:** `SQL, keyset pagination, OFFSET, seek method, tie-breaker`

**Follow-ups:**

-   How do you go back one page?
-   How would you build the cursor so clients cannot misuse it?
-   How do you show a total count cheaply?

## sqlx-tuning-005 --- Write a search with optional filters that stays fast.

**question_id:** `sqlx-tuning-005`\
**topic_id:** `sqlx-tuning`\
**difficulty:** `Senior / Lead`\
**question_type:** `SQL exercise / Tuning`

**Question**

Write an order search in which status, customer and minimum total are all optional. Explain why the common version is slow.

```sql
CREATE TABLE #Orders (Id INT PRIMARY KEY, Status VARCHAR(10), CustomerId INT, Total INT, INDEX IX_Cust (CustomerId), INDEX IX_Status (Status));
INSERT #Orders VALUES (1,'Open',7,100),(2,'Open',8,300),(3,'Closed',7,500),(4,'Open',7,900);

-- Common version:
-- WHERE (@Status IS NULL OR Status = @Status) AND (@CustomerId IS NULL OR CustomerId = @CustomerId) AND (@MinTotal IS NULL OR Total >= @MinTotal)
```

**Answer**

**Why it is slow:** SQL Server creates **one cached plan that must be correct for every combination** of parameters. It cannot seek on `CustomerId`, because `@CustomerId` might be `NULL` next time, so it usually scans.

**Option 1: `OPTION (RECOMPILE)`.** Keep the simple query. Values are known when it compiles, so filters that are not used disappear and the right index is chosen. The cost is compiling on each call, usually a few milliseconds. That is fine for a search screen and bad for a query that runs 1,000 times a second.

**Option 2: parameterized dynamic SQL.** Add only the conditions that are needed. Each combination gets its own cached plan.

```sql
DECLARE @Status VARCHAR(10) = 'Open', @CustomerId INT = 7, @MinTotal INT = NULL;

DECLARE @Sql NVARCHAR(MAX) = N'SELECT Id, Total FROM #Orders WHERE 1 = 1';
IF @Status     IS NOT NULL SET @Sql += N' AND Status = @Status';
IF @CustomerId IS NOT NULL SET @Sql += N' AND CustomerId = @CustomerId';
IF @MinTotal   IS NOT NULL SET @Sql += N' AND Total >= @MinTotal';
SET @Sql += N' ORDER BY Id';

EXEC sp_executesql @Sql,
     N'@Status VARCHAR(10), @CustomerId INT, @MinTotal INT',
     @Status, @CustomerId, @MinTotal;
```

```text
Id  Total
1   100
4   900
```

**Is that safe?** Yes, because the text contains only fixed fragments and all **values are parameters**. Adding a value to the string would allow SQL injection. If the user can choose the sort column, take it from a fixed list in code and never from the request.

**In EF Core** you get option 2 for free by building the query step by step: `if (status != null) query = query.Where(o => o.Status == status);`. Writing the `IS NULL OR` version inside a single `Where` brings the problem back.

**Real-world example** — an admin search with 12 optional filters, where one shared plan made "search by order number" scan 80 million rows.

**Official documentation**

- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:** `SQL, optional parameters, kitchen sink query, OPTION RECOMPILE, dynamic SQL, sp_executesql`

**Follow-ups:**

-   What is the risk when there are very many filter combinations?
-   How would you index a table with 12 optional filters?
-   When would you move this search to Elasticsearch?

## sqlx-tuning-incident-01 --- A daily filter scans timestamp values

**question_id:** `sqlx-tuning-incident-01`\
**topic_id:** `sqlx-tuning`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A daily filter scans timestamp values. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
WHERE FORMAT(Created,'yyyyMMdd')=@day
```

**Answer**

**What happens.** `FORMAT(Created, 'yyyyMMdd') = @day` applies a function to the column on every row. SQL Server can't use an index on `Created` to seek, because the index is ordered by the raw value, not by the formatted string. The query scans the whole table and runs `FORMAT` (which is slow, CLR-based) on each row. Data that exposes it: a large table, where the query gets slower every day.

**Fix.** Keep the column bare and compare against a typed half-open range: `WHERE Created >= @day AND Created < DATEADD(day, 1, @day)`, with `@day` as a `date` or `datetime2`. The predicate is now *sargable*, so an index on `Created` gives a seek over just that day's rows.

**Watch for.** Use `<` the next day, not `<= '23:59:59'`, which misses fractional seconds. Match parameter types to the column type to avoid implicit conversions. `CAST(Created AS date) = @day` happens to be sargable in SQL Server, but the range form works everywhere. The verification: the actual execution plan shows an Index Seek, and logical reads drop sharply.

**Real-world example** — corrected fragment

```sql
WHERE Created>=@day AND Created<DATEADD(day,1,@day)
```

**Regression check** — Check midnight exclusion and actual logical reads. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [SQL Server index architecture and design guide](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-index-design-guide)

**Keywords:** `Query Tuning and Diagnosis, scenario, timestamp, values`

**Follow-ups:**

- What changes if the reporting day has 23 hours?
- How would you measure the cost on production-sized data?
