# TOPIC --- Oracle Database and PL/SQL for .NET Developers
**topic_id:** `res-oracle`
**priority:** `Strong`

## res-oracle-001 --- What are the key differences between Oracle and SQL Server that affect a .NET developer?

**question_id:** `res-oracle-001`\
**topic_id:** `res-oracle`\
**difficulty:** `Senior`\
**question_type:** `Comparison`

**Question**

What are the key differences between Oracle and SQL Server that affect a .NET developer?

**Answer**

The common surprises:

-   **Empty string equals NULL** in Oracle (`'' IS NULL`), which changes validation and comparisons.
-   **Data types**: `NUMBER` instead of `INT`/`DECIMAL`, `VARCHAR2` instead of `VARCHAR`, `DATE` includes a time part (to the second), `TIMESTAMP` for fractional seconds and time zones, `CLOB`/`BLOB` for large objects, and no `BIT`/boolean in SQL (use `NUMBER(1)` or `CHAR(1)`).
-   **Identity**: sequences plus triggers in old versions; `GENERATED ... AS IDENTITY` from 12c.
-   **Paging**: no `TOP`; use `OFFSET ... FETCH NEXT` (12c+) or `ROWNUM` with a subquery.
-   **Syntax**: `FROM DUAL` for scalar selects, `||` for concatenation, `NVL` rather than `ISNULL`, `SYSDATE`, and bind variables with `:name`.
-   **Transactions**: no auto-commit by default in clients, DDL commits implicitly, and readers do not block writers (multi-version read consistency).
-   **Case**: unquoted identifiers are stored uppercase, so quoted mixed-case names cause trouble.

Entity Framework needs the Oracle provider and explicit mapping of these types, and migrations scripts written for SQL Server will not run unchanged.

**Real-world example**

```sql
-- Same intent, different dialects
-- SQL Server                                  -- Oracle
SELECT TOP 10 * FROM Orders ORDER BY Id;       SELECT * FROM Orders ORDER BY Id FETCH FIRST 10 ROWS ONLY;
SELECT ISNULL(Name, 'n/a') FROM Customers;     SELECT NVL(Name, 'n/a') FROM Customers;
SELECT GETDATE();                              SELECT SYSDATE FROM dual;
INSERT ... ; SELECT SCOPE_IDENTITY();          INSERT ... RETURNING Id INTO :id;
-- Oracle treats '' as NULL, has no BIT type (use NUMBER(1)), and uses sequences or identity columns.
```

**Official documentation**

- [Oracle SQL language reference](https://docs.oracle.com/en/database/oracle/oracle-database/19/sqlrf/)

**Keywords:** `Oracle, SQL Server, VARCHAR2, NUMBER, empty string null, sequences, FETCH NEXT, DUAL, NVL`

**Follow-ups:**

-   How do you map a boolean in EF to Oracle?
-   Why can `WHERE col = ''` never match in Oracle?
-   How do you migrate T-SQL stored procedures to PL/SQL?

## res-oracle-002 --- How are PL/SQL packages, procedures and cursors structured?

**question_id:** `res-oracle-002`\
**topic_id:** `res-oracle`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How are PL/SQL packages, procedures and cursors structured?

**Answer**

**PL/SQL** is Oracle's procedural extension of SQL. Code is organised in **packages**: a specification (the public interface: procedure signatures, types, constants) and a body (implementation and private helpers), which gives modularity, state per session and better dependency handling than standalone procedures. A block has `DECLARE`, `BEGIN`, `EXCEPTION` and `END` sections. **Cursors** iterate query results: implicit cursors for single statements, explicit cursors (`OPEN/FETCH/CLOSE`, or the simpler `FOR rec IN cursor LOOP`), and **`SYS_REFCURSOR`** (REF CURSOR) to return a result set to a client. For performance use set-based SQL where possible and `BULK COLLECT` and `FORALL` instead of row-by-row loops to reduce context switches between the PL/SQL and SQL engines. Handle errors with named exceptions (`NO_DATA_FOUND`, `DUP_VAL_ON_INDEX`) and `RAISE_APPLICATION_ERROR` for custom errors; commit and rollback decisions belong to the caller or a clear boundary.

**Real-world example**

```sql
CREATE OR REPLACE PACKAGE case_pkg AS
  PROCEDURE get_open_cases(p_firm_id IN NUMBER, p_result OUT SYS_REFCURSOR);
END case_pkg;
/
CREATE OR REPLACE PACKAGE BODY case_pkg AS
  PROCEDURE get_open_cases(p_firm_id IN NUMBER, p_result OUT SYS_REFCURSOR) IS
  BEGIN
    OPEN p_result FOR
      SELECT case_id, status FROM cases WHERE firm_id = p_firm_id AND status = 'OPEN';
  END;
END case_pkg;
```

**Worked example.** Call a public package procedure twice in one session and once in another. Session state can survive the first two calls.

**Official documentation**

- [Oracle SQL language reference](https://docs.oracle.com/en/database/oracle/oracle-database/19/sqlrf/)

**Keywords:** `PL/SQL, package, procedure, SYS_REFCURSOR, BULK COLLECT, FORALL, exceptions`

**Follow-ups:**

-   Why is BULK COLLECT faster than a row-by-row loop?
-   What is a package's session state, and why can it surprise you?
-   How do you handle errors raised inside a package?

## res-oracle-003 --- How do you call Oracle from .NET: ODP.NET, bind variables, REF CURSORs and connection pooling?

**question_id:** `res-oracle-003`\
**topic_id:** `res-oracle`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you call Oracle from .NET: ODP.NET, bind variables, REF CURSORs and connection pooling?

**Answer**

Use the **Oracle.ManagedDataAccess** (ODP.NET managed driver, or its `.Core` package) or Oracle's EF Core provider. Parameters use the `:name` prefix and, by default, ODP.NET binds **by position**, so set `command.BindByName = true` to avoid silent mix-ups.

Always use bind variables: they prevent SQL injection and let Oracle reuse the cached execution plan (avoiding hard parses). To read a REF CURSOR, add an `OracleParameter` of type `OracleDbType.RefCursor` with `Direction.Output` and read it with `ExecuteReader`.

Pooling is on by default, so wrap `OracleConnection` in `using` and keep connections short; tune `Min Pool Size`, `Max Pool Size` and `Connection Lifetime`, and handle `ORA-12541` or `ORA-03113` transient network errors with retries.

Set `FetchSize` for large result sets and map `NUMBER(1)` to `bool` explicitly.

**Real-world example**

```csharp
using var cmd = new OracleCommand("case_pkg.get_open_cases", conn) { CommandType = CommandType.StoredProcedure, BindByName = true };
cmd.Parameters.Add("p_firm_id", OracleDbType.Int32).Value = firmId;
cmd.Parameters.Add("p_result", OracleDbType.RefCursor, ParameterDirection.Output);
using var reader = await cmd.ExecuteReaderAsync();
```

**Official documentation**

- [Oracle SQL language reference](https://docs.oracle.com/en/database/oracle/oracle-database/19/sqlrf/)

**Keywords:** `ODP.NET, Oracle.ManagedDataAccess, BindByName, bind variables, RefCursor, connection pool, hard parse`

**Follow-ups:**

-   Why does literal SQL hurt Oracle performance?
-   How do you retry transient Oracle errors?
-   What is the difference between managed and unmanaged ODP.NET?

## res-oracle-004 --- How does Oracle handle concurrency and read consistency compared with SQL Server?

**question_id:** `res-oracle-004`\
**topic_id:** `res-oracle`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual`

**Question**

How does Oracle handle concurrency and read consistency compared with SQL Server?

**Answer**

Oracle uses **multi-version concurrency control** by default: a query sees a consistent snapshot as of the moment it started, reconstructed from **undo** data, so **readers never block writers and writers never block readers**.

Row-level locks are held only for rows being changed and are stored in the data block, so there is no lock escalation. Default isolation is `READ COMMITTED` (statement-level consistency); `SERIALIZABLE` gives transaction-level snapshot and can raise `ORA-08177` on conflicting updates; `READ ONLY` is also available.

SQL Server by default uses locking read-committed, so readers and writers can block each other unless `READ_COMMITTED_SNAPSHOT` is enabled. Oracle-specific issues: `ORA-01555 snapshot too old` when undo is overwritten during a long query, lost updates if you read-then-write without `SELECT ... FOR UPDATE` (optionally `NOWAIT` or `SKIP LOCKED`), and application-level optimistic concurrency using a version column.

**Real-world example**

```sql
-- Oracle: readers never block writers; a query sees data as of its start (undo-based read consistency)
SELECT * FROM Accounts WHERE Id = 1;                  -- session A, long running

UPDATE Accounts SET Balance = Balance - 10 WHERE Id = 1;  -- session B proceeds, no lock wait for A

-- SQL Server default (READ COMMITTED, no RCSI) would block A behind B's lock.
ALTER DATABASE Shop SET READ_COMMITTED_SNAPSHOT ON;   -- gives SQL Server similar behaviour
```

**Official documentation**

- [Oracle SQL language reference](https://docs.oracle.com/en/database/oracle/oracle-database/19/sqlrf/)

**Keywords:** `MVCC, undo, read consistency, ORA-01555, SELECT FOR UPDATE, SKIP LOCKED, isolation levels`

**Follow-ups:**

-   How would you implement a work queue with `SKIP LOCKED`?
-   What causes ORA-01555 and how do you prevent it?
-   How does this change your approach to deadlocks?

## res-oracle-005 --- How do you diagnose and tune a slow Oracle query?

**question_id:** `res-oracle-005`\
**topic_id:** `res-oracle`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you diagnose and tune a slow Oracle query?

**Answer**

Start with the **execution plan**: `EXPLAIN PLAN FOR ...` and `SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY)`, or better the actual plan from `DBMS_XPLAN.DISPLAY_CURSOR` with runtime statistics, and compare estimated and actual row counts.

Look for full table scans on large tables, unexpected nested loops with huge row counts, missing or unused indexes, and function calls on indexed columns that prevent index use (use a function-based index or rewrite).

Make sure optimiser **statistics** are current (`DBMS_STATS`), use bind variables consistently, watch for **bind peeking** issues where one plan does not suit all values, and check data type mismatches that cause implicit conversion.

Use AWR/ASH reports or `V$SQL` and `V$SESSION` to find top SQL and waits, and SQL Developer's monitoring tools for long queries. Hints are a last resort. For paging use `OFFSET/FETCH` with a deterministic `ORDER BY` backed by an index.

**Real-world example**

```sql
EXPLAIN PLAN FOR
SELECT o.Id, c.Name FROM Orders o JOIN Customers c ON c.Id = o.CustomerId WHERE o.Status = :status;

SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);              -- look for full scans, bad cardinality

EXEC DBMS_STATS.GATHER_TABLE_STATS('APP', 'ORDERS');  -- refresh optimizer statistics
CREATE INDEX ix_orders_status ON Orders (Status, CustomerId);
```

**Official documentation**

- [Oracle SQL language reference](https://docs.oracle.com/en/database/oracle/oracle-database/19/sqlrf/)

**Keywords:** `execution plan, DBMS_XPLAN, statistics, AWR, bind peeking, function-based index, full table scan`

**Follow-ups:**

-   How does an implicit conversion cause a full scan?
-   What does a stale statistics problem look like?
-   When is a hint justified?


## res-oracle-incident-01 --- An Oracle top-five report omits the largest sale

**question_id:** `res-oracle-incident-01`\
**topic_id:** `res-oracle`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An Oracle top-five report omits the largest sale. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
SELECT * FROM sales WHERE ROWNUM<=5 ORDER BY amount DESC
```

**Answer**

**What happens.** In Oracle, `ROWNUM` is assigned as rows are fetched, *before* `ORDER BY` is applied. `WHERE ROWNUM <= 5 ORDER BY amount DESC` takes any five rows and then sorts those five, so the largest sale is usually not among them. The report looks plausible and is wrong. Data that exposes it: a table where the largest amount isn't among the first rows physically read.

**Fix.** Sort in a subquery, then limit: `SELECT * FROM (SELECT * FROM sales ORDER BY amount DESC, id) WHERE ROWNUM <= 5`. On Oracle 12c and later, use `ORDER BY amount DESC, id FETCH FIRST 5 ROWS ONLY`, which is clearer. The `id` tiebreaker makes ties deterministic.

**Watch for.** `ROW_NUMBER() OVER (ORDER BY ...)` gives the same result and supports "top N per group" with `PARTITION BY`. Decide whether ties at fifth place should be included (`FETCH FIRST 5 ROWS WITH TIES`). The verification: insert a sale larger than all others and assert it is the first row returned.

**Real-world example** — corrected fragment

```sql
SELECT * FROM (SELECT * FROM sales ORDER BY amount DESC,id) WHERE ROWNUM<=5
```

**Regression check** — Place the largest sale outside the first five input rows. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [Oracle — ROWNUM pseudocolumn](https://docs.oracle.com/en/database/oracle/oracle-database/19/sqlrf/ROWNUM-Pseudocolumn.html)
- [Oracle — SELECT row limiting clause](https://docs.oracle.com/en/database/oracle/oracle-database/19/sqlrf/SELECT.html)

**Keywords:** `Oracle Database and PL/SQL for .NET Developers, scenario, largest, sale`

**Follow-ups:**

- What changes if all sales tied for fifth must appear?
- How would you measure the cost on production-sized data?

# TOPIC --- Power BI: Modelling, DAX, Security and Embedding
**topic_id:** `res-powerbi`
**priority:** `Core`

## res-powerbi-001 --- What are the components of the Power BI platform, and how do Import, DirectQuery and composite models differ?

**question_id:** `res-powerbi-001`\
**topic_id:** `res-powerbi`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What are the components of the Power BI platform, and how do Import, DirectQuery and composite models differ?

**Answer**

**Power BI Desktop** is the authoring tool (Power Query for transformation, the data model, DAX measures, report pages); the **Power BI Service** hosts datasets (semantic models), reports, dashboards, workspaces and apps, and handles refresh, sharing and security; an **on-premises data gateway** lets the service refresh from or query on-premises sources. **Import** mode loads data into the in-memory VertiPaq engine: fastest queries, scheduled refresh, size limits. **DirectQuery** leaves the data in the source and sends queries at report time: near real-time, no size limit, but slower, dependent on the source's performance and with some DAX/Power Query limitations. **Composite** models mix both, and **dual** storage tables can act as either. **Live connection** attaches a report to an existing semantic model or Analysis Services. Choose Import by default, and DirectQuery when data is too large or must be current; consider aggregation tables to combine speed and scale.

**Real-world example**

```text
Import          Data copied into the in-memory VertiPaq model; fastest, needs scheduled refresh
DirectQuery     Every visual sends a query to the source; always current, depends on source speed
Composite       Mix per table (Dual storage mode), plus aggregation tables for the big ones

Platform: Power BI Desktop (author) -> Service (publish, refresh, share) -> Gateway (on-prem sources) -> Mobile / Embedded
```

**Worked example.** Change a source row and trace when it appears in the model and then the published report.

**Official documentation**

- [Power BI](https://learn.microsoft.com/en-us/power-bi/)

**Keywords:** `Power BI Desktop, Service, gateway, Import, DirectQuery, composite model, VertiPaq, live connection`

**Follow-ups:**

-   Why is Import usually faster than DirectQuery?
-   How does incremental refresh work?
-   When is a gateway required?

## res-powerbi-002 --- How do you design a Power BI data model: star schema, relationships and filter direction?

**question_id:** `res-powerbi-002`\
**topic_id:** `res-powerbi`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you design a Power BI data model: star schema, relationships and filter direction?

**Answer**

Model data as a **star schema**: narrow **fact tables** (events or transactions with numeric measures and keys) surrounded by **dimension tables** (customer, date, product) with unique keys and descriptive attributes.

Relationships should be **one-to-many** from dimension to fact with **single-direction** filtering (dimension filters fact); avoid bidirectional filtering and many-to-many relationships unless there is a clear reason, because they create ambiguity and slow queries.

Build a proper **date table** and mark it as the date table for time intelligence. Hide technical keys, use integer surrogate keys, remove unused columns to shrink the model, and push transformations upstream (SQL views) or into Power Query where **query folding** can happen.

A flat, wide table copied from a report is a common anti-pattern: it grows quickly and makes measures harder to write. Document measures and use display folders.

**Real-world example**

```dax
-- Star schema: one Fact table, several Dim tables, one-to-many relationships, single-direction filters
Total Sales = SUM ( FactSales[Amount] )

Sales LY =
CALCULATE ( [Total Sales], SAMEPERIODLASTYEAR ( DimDate[Date] ) )

Sales % of All Regions =
DIVIDE ( [Total Sales], CALCULATE ( [Total Sales], ALL ( DimRegion ) ) )
```

**Official documentation**

- [Power BI](https://learn.microsoft.com/en-us/power-bi/)

**Keywords:** `star schema, fact table, dimension, relationships, filter direction, date table, cardinality`

**Follow-ups:**

-   Why is bidirectional filtering risky?
-   How do you handle a role-playing dimension such as order date vs ship date?
-   How do you shrink a model that is too big?

## res-powerbi-003 --- What is DAX, and how do measures, calculated columns, row context and filter context differ?

**question_id:** `res-powerbi-003`\
**topic_id:** `res-powerbi`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is DAX, and how do measures, calculated columns, row context and filter context differ?

**Answer**

**DAX** (Data Analysis Expressions) is the formula language of the model. A **calculated column** is evaluated per row at refresh time and stored in the model (uses memory, has **row context**); a **measure** is evaluated at query time against the current **filter context** produced by slicers, rows, columns and visual filters, and uses no storage. Prefer measures for aggregations. `CALCULATE(expr, filters)` is the central function: it changes the filter context, evaluating an expression with modified filters (`ALL`, `REMOVEFILTERS`, `FILTER`, `KEEPFILTERS`). Iterators (`SUMX`, `AVERAGEX`) create a row context and then aggregate. **Context transition** turns a row context into a filter context when a measure is called inside an iterator. Time intelligence functions (`TOTALYTD`, `SAMEPERIODLASTYEAR`, `DATEADD`) require a proper date table.

**Real-world example**

```dax
Total Sales := SUM ( Sales[Amount] )
Sales LY := CALCULATE ( [Total Sales], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )
Sales % of Region := DIVIDE ( [Total Sales], CALCULATE ( [Total Sales], REMOVEFILTERS ( Customer ) ) )
```

**Worked example.** Filter a report to one region. A measure recalculates in that filter context while a stored column retains its row value.

**Official documentation**

- [Power BI](https://learn.microsoft.com/en-us/power-bi/)

**Keywords:** `DAX, measure, calculated column, row context, filter context, CALCULATE, context transition, time intelligence`

**Follow-ups:**

-   Why prefer `DIVIDE` to the `/` operator?
-   What is context transition?
-   When would you use a calculated column instead of a measure?

## res-powerbi-004 --- How do you implement row-level security in Power BI?

**question_id:** `res-powerbi-004`\
**topic_id:** `res-powerbi`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you implement row-level security in Power BI?

**Answer**

**Row-level security (RLS)** restricts which rows a user can see by attaching DAX filter expressions to **roles** defined in Desktop and assigned to users or groups in the Service. **Static** RLS hard-codes a filter per role (`[Region] = "West"`). **Dynamic** RLS uses a security table and `USERPRINCIPALNAME()` so one role serves everyone: `[UserEmail] = USERPRINCIPALNAME()` on a mapping table that filters the fact through relationships. Notes: RLS applies to viewers, not to workspace admins, members and contributors with edit rights; with DirectQuery it can be enforced in the source; with **Power BI Embedded** you pass the identity (`EffectiveIdentity`) when generating the embed token; and measures that bypass relationships or use `ALL` carefully can leak totals, so test with **View as role**. Object-level security hides tables or columns. Treat RLS as part of the data design: keep the security table small and tested.

**Real-world example**

```dax
-- Static RLS role "RegionManager" on DimRegion
[Region] = "West"

-- Dynamic RLS: one role, filter by the signed-in user
[ManagerEmail] = USERPRINCIPALNAME ()

-- Test with "View as" in Desktop, then assign Entra groups to the role in the Service.
```

**Worked example.** View the same report as two regional users. Check totals and drill-through rows for unauthorized data.

**Official documentation**

- [Power BI](https://learn.microsoft.com/en-us/power-bi/)

**Keywords:** `row-level security, RLS, roles, USERPRINCIPALNAME, dynamic security, EffectiveIdentity, View as role`

**Follow-ups:**

-   Who bypasses RLS and why does that matter?
-   How would you secure a multi-tenant embedded report?
-   How do you test that totals do not leak data?

## res-powerbi-005 --- How do you optimise Power BI performance: query folding, aggregations, incremental refresh and Performance Analyzer?

**question_id:** `res-powerbi-005`\
**topic_id:** `res-powerbi`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you optimise Power BI performance: query folding, aggregations, incremental refresh and Performance Analyzer?

**Answer**

Find the bottleneck first with **Performance Analyzer** (visual-level DAX query vs render time), DAX Studio and VertiPaq Analyzer (model size by column). Typical fixes: **query folding** (Power Query steps translated to the source's SQL so filtering and aggregation happen in the database; check with "View Native Query") by keeping foldable steps first; reduce columns and rows loaded, lower column **cardinality** (split datetime into date and time, round decimals), use proper data types and a star schema; replace calculated columns with measures; write efficient DAX (variables, avoid row-by-row iterators over large tables); **aggregation tables** to answer common queries from a small in-memory table; **incremental refresh** to load only new or changed partitions with `RangeStart`/`RangeEnd` parameters; limit the number of visuals per page and avoid heavy cross-filtering.

For DirectQuery, tune the source indexes and views.

**Real-world example**

```text
1. Performance Analyzer: record, then split time into DAX query / visual display / other
2. Query folding: check "View Native Query" in Power Query; keep foldable steps first
3. Aggregations: pre-summarised table (Day x Product) answers most visuals, detail stays DirectQuery
4. Incremental refresh: RangeStart and RangeEnd parameters, refresh the last 3 days, archive 3 years
5. Model: remove unused columns, lower cardinality, use integers for keys, avoid bi-directional filters
```

**Official documentation**

- [Power BI](https://learn.microsoft.com/en-us/power-bi/)

**Keywords:** `query folding, aggregations, incremental refresh, Performance Analyzer, DAX Studio, VertiPaq, cardinality`

**Follow-ups:**

-   What breaks query folding?
-   Why does cardinality affect model size?
-   How do variables improve DAX?

## res-powerbi-006 --- How would you embed Power BI reports in a .NET application, and what is the difference between app-owns-data and user-owns-data?

**question_id:** `res-powerbi-006`\
**topic_id:** `res-powerbi`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

How would you embed Power BI reports in a .NET application, and what is the difference between app-owns-data and user-owns-data?

**Answer**

With **user-owns-data** (embed for your organisation) each viewer signs in with their own Microsoft Entra account and needs a Power BI licence and access to the content; the report respects their permissions and RLS.

With **app-owns-data** (embed for your customers) the application authenticates with a **service principal** or master account, requests an **embed token** from the Power BI REST API (scoped to the report, with an optional effective identity for RLS) and the browser renders it with the `powerbi-client` JavaScript SDK; end users need no Power BI licence, and capacity is bought through an F/A/P SKU.

In ASP.NET Core, an API endpoint authorises the user, maps them to the right identity or tenant, calls the REST API (`Microsoft.PowerBI.Api`), and returns the embed URL and a short-lived token that is refreshed before expiry.

Secure the service principal in Key Vault, give it access only to the needed workspace, never expose the token to unauthorised users, and plan capacity and monitoring.

**Real-world example**

```csharp
// App owns data: your service authenticates and issues an embed token (no Power BI licence for viewers)
var token = await pbiClient.Reports.GenerateTokenInGroupAsync(
    workspaceId, reportId,
    new GenerateTokenRequestV2
    {
        Reports = new[] { new GenerateTokenRequestV2Report(reportId) },
        Identities = new[] { new EffectiveIdentity(user.Email, roles: new[] { "RegionManager" }) } // RLS
    });
// Return token.Token + embedUrl to the browser and call powerbi.embed(...).
// User owns data: each user signs in with Entra ID and needs their own Power BI licence.
```

**Official documentation**

- [Power BI](https://learn.microsoft.com/en-us/power-bi/)

**Keywords:** `Power BI Embedded, app owns data, embed token, service principal, powerbi-client, capacity, RLS identity`

**Follow-ups:**

-   How do you refresh an expiring embed token without reloading the report?
-   How do you isolate customers in a multi-tenant embed?
-   What are the cost drivers of embedded capacity?

## res-powerbi-incident-01 --- A dashboard total averages regional percentages

**question_id:** `res-powerbi-incident-01`\
**topic_id:** `res-powerbi`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A dashboard total averages regional percentages. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```text
AVERAGE(Regions[Rate])
```

**Answer**

**What happens.** Each region already has a win rate, and the total row averages them. A region with 10 attempts and a 90 % rate counts the same as one with 10,000 attempts and a 20 % rate, so the overall rate is badly overstated. Data that exposes it: regions with very different volumes.

**Fix.** Calculate the ratio from the underlying counts in the current filter context: `DIVIDE(SUM(Regions[Wins]), SUM(Regions[Attempts]))`. The same measure then gives correct values on each region row *and* on the total, because DAX re-evaluates it at each level. `DIVIDE` also returns blank instead of an error when attempts are 0.

**Watch for.** Store counts rather than precomputed percentages in the model whenever possible, since percentages can't be re-aggregated. A simple average of rates is only correct if the business explicitly wants each region weighted equally, and the visual should then say so. The verification: regions (9/10) and (2,000/10,000) give a total of about 20.1 %, not 55 %.

**Real-world example** — corrected fragment

```text
DIVIDE(SUM(Regions[Wins]),SUM(Regions[Attempts]))
```

**Regression check** — Combine 1 of 1 and 0 of 99 and expect one percent. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [DAX DIVIDE function](https://learn.microsoft.com/en-us/dax/divide-function-dax)

**Keywords:** `Power BI: Modelling, DAX, Security and Embedding, scenario, regional, percentages`

**Follow-ups:**

- What changes if the selected region has zero attempts?
- How would you measure the cost on production-sized data?
