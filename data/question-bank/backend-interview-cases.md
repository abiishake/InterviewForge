# TOPIC --- Backend Interview Cases: Async C#, APIs and SQL
**topic_id:** `backend-interview-cases`
**priority:** `Core`

## backend-interview-cases-001 --- Why does ReindexAsync report success while upserts are still running?

**question_id:** `backend-interview-cases-001`\
**topic_id:** `backend-interview-cases`\
**difficulty:** `Advanced`\
**question_type:** `Scenario`

**Question**

A worker uses an IIndexClient whose UpsertAsync returns Task. Each independent I/O call takes one second. What happens for ["A", "B"]? Explain both exception problems, fix completion and cancellation, and design a test without Task.Delay. No rollback is required.

```csharp
public Task<int> ReindexAsync(List<string> ids, CancellationToken ct)
{
    ids.ForEach(async id =>
    {
        try { await index.UpsertAsync(id, ct); }
        catch (Exception ex) { throw ex; }
    });
    return Task.FromResult(ids.Count);
}
```

**Answer**

List.ForEach accepts Action<string>, so the lambda becomes async void. Both calls start and suspend, and the caller gets 2 almost immediately. About a second later the writes finish.

A thrown exception goes to the synchronization context or thread pool and can terminate the worker. The returned task cannot report it. Throwing ex resets the stack at the rethrow site.

Remove the catch or log and use bare throw.

```csharp
public async Task<int> ReindexAsync(List<string> ids, CancellationToken ct)
{
    ct.ThrowIfCancellationRequested();
    async Task Write(string id) => await index.UpsertAsync(id, ct);
    var writes = ids.Select(Write).ToArray();
    await Task.WhenAll(writes);
    ct.ThrowIfCancellationRequested();
    return writes.Length;
}
```

WhenAll waits for every task. Faults take precedence over cancellation. The async wrapper also captures synchronous client throws.

**Real-world example** — Give the fake index one TaskCompletionSource per ID with RunContinuationsAsynchronously. Start the batch, verify both calls and their tokens, complete B and assert the batch is incomplete. Complete A and assert the awaited count is 2. Repeat with A faulted and assert the original exception. In another run cancel the token, cancel A's gate and complete B, then assert IsCanceled after observing OperationCanceledException.

**Example walkthrough.** Start two independent operations taking 100 ms and 200 ms. If they overlap fully, waiting for both takes about 200 ms plus overhead. The join itself does not start them.

**Official documentation**
- [Task.WhenAll](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.whenall)

**Follow-ups**
- How would you bound concurrency?
- How can you inspect every fault?

**Keywords:** `async void, reindex, TaskCompletionSource`

## backend-interview-cases-002 --- Why does loading three documents issue six HTTP requests?

**question_id:** `backend-interview-cases-002`\
**topic_id:** `backend-interview-cases`\
**difficulty:** `Advanced`\
**question_type:** `Scenario`

**Question**

On .NET 8 each GetContentAsync call starts one request on a thread-safe client. For [101, 102, 103] all succeed. Count the requests, explain the runtime behavior and fix it while preserving concurrency and input order. How would you test it?

```csharp
var requests = ids.Select(id => client.GetContentAsync(id, ct));
await Task.WhenAll(requests);
return await Task.WhenAll(requests);
```

**Answer**

Six requests run in two waves of three. Select builds a deferred sequence. Each WhenAll enumerates that sequence and invokes the selector once per element. The second enumeration creates fresh tasks after the first wave completes. One enumeration is sufficient. The generic WhenAll places results in enumeration order even when responses arrive out of order.

```csharp
public Task<string[]> LoadAsync(IReadOnlyList<int> ids, CancellationToken ct)
    => Task.WhenAll(ids.Select(id => client.GetContentAsync(id, ct)));
```

**Real-world example** — In an xUnit test, have the fake record IDs and return a separate gated Task<string> per ID. Before releasing any gate assert that the call list equals [101, 102, 103]. Release 103, 102, 101 with values C, B, A. Assert.Equal(new[] { "A", "B", "C" }, await load) and assert the same three calls again. The final check catches a second enumeration even if the fake returns cached tasks.

**Example walkthrough.** Start two independent operations taking 100 ms and 200 ms. If they overlap fully, waiting for both takes about 200 ms plus overhead. The join itself does not start them.

**Official documentation**
- [Task.WhenAll results](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.whenall)

**Follow-ups**
- What if two consumers need the tasks?
- Would Distinct preserve the output contract for repeated IDs?

**Keywords:** `LINQ, deferred execution, HTTP`

## backend-interview-cases-003 --- How would you investigate an order history slowdown from 120 ms to 3.5 seconds?

**question_id:** `backend-interview-cases-003`\
**topic_id:** `backend-interview-cases`\
**difficulty:** `Advanced`\
**question_type:** `Scenario`

**Question**

GET /api/orders/history has slowed down in production. Walk through your investigation before changing code. Which evidence would distinguish a database regression from queueing?

**Answer**

1. Confirm that the same percentile, region, time window and page sizes are being compared. Check traffic, error rate and affected tenants.
2. Find the onset and correlate it with deployments, data growth and infrastructure events.
3. Compare slow and healthy traces. Follow the critical path from gateway through request handling, connection acquisition, SQL, downstream calls and serialization.
4. For slow SQL compare Query Store plans, logical reads, waits and blocking. For gaps before SQL check pool saturation, thread pool queues, GC pauses and CPU.
5. Replay a representative sanitized request in staging. Predict which measurement should change, then verify that prediction before proposing a fix.

**Real-world example** — A slow trace shows the following non-overlapping durations in milliseconds.

```text
Gateway     Pool wait    SQL    Response
20          3320         90     70
```

Check connection hold times and concurrent use first. Even eliminating the entire SQL duration would save only 90 ms.

**Worked example.** Compare a customer with one order and one with a thousand. If query count grows with order count, inspect per-order reads before tuning serialization.

**Official documentation**
- [Distributed tracing](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/distributed-tracing/)

**Follow-ups**
- How would you detect an N+1 query?
- What evidence would implicate serialization?

**Keywords:** `latency, tracing, Query Store`

## backend-interview-cases-004 --- Would CQRS help an order dashboard and its approval workflow?

**question_id:** `backend-interview-cases-004`\
**topic_id:** `backend-interview-cases`\
**difficulty:** `Advanced`\
**question_type:** `Scenario`

**Question**

An approval must enforce spending limits. The dashboard needs sortable totals across departments. What problem does CQRS solve here, and when would you avoid it?

**Answer**

One shared model can force reads to load entire aggregates or let write logic leak into reporting. Command Query Responsibility Segregation gives commands responsibility for validated state transitions and queries responsibility for read projections.

Start with separate handlers over one database. A separate store introduces synchronization, replay and stale-read concerns.

```csharp
public record ApproveOrder(long OrderId, int ExpectedVersion);
public record GetDepartmentTotals(DateOnly Day);
public record DepartmentTotal(int DepartmentId, decimal Total);
```

**Real-world example** — The approval handler checks authority, budget and version atomically. The dashboard aggregates approved amounts directly. If a projection lags, show the committed approval result immediately and timestamp the totals. For simple CRUD with matching read and write shapes, extra handlers and synchronization costs may exceed any benefit.

**Official documentation**
- [CQRS pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs)

**Follow-ups**
- Does CQRS require event sourcing?
- How would you handle duplicate projection events?

**Keywords:** `CQRS, commands, projections`

## backend-interview-cases-005 --- Can a signed-in user download another tenant's document by changing the ID?

**question_id:** `backend-interview-cases-005`\
**topic_id:** `backend-interview-cases`\
**difficulty:** `Advanced`\
**question_type:** `Scenario`

**Question**

An authenticated caller supplies a document ID. How do you enforce tenant isolation before streaming bytes, and how do you prove the storage layer is protected?

**Answer**

Require authentication. Resolve the active tenant from validated claims and current server-side membership. Reject missing or invalid membership. Scope the lookup before reading file content, then apply the document's download policy. Keep storage private and use only the stored object key.

```csharp
var tenant = await membership.ResolveAsync(User, ct);
if (tenant is null) return Forbid();
var doc = await db.Documents.AsNoTracking()
    .SingleOrDefaultAsync(d => d.Id == id && d.TenantId == tenant.Id, ct);
if (doc is null) return NotFound();
var access = await authorization.AuthorizeAsync(User, doc, "Download");
if (!access.Succeeded) return NotFound();
return File(await storage.OpenReadAsync(doc.ObjectKey, ct), doc.ContentType);
```

**Real-world example** — Sign in as tenant A and request a known B invoice, including a forged tenant header. Assert 404 and zero storage calls. Repeat with an authorized A invoice and verify the bytes. Prevent shared caches from serving private responses across accounts.

**Example walkthrough.** Modify a returned object and inspect the change tracker. Saving the context cannot persist that edit unless the entity becomes tracked.

**Official documentation**
- [Resource authorization](https://learn.microsoft.com/en-us/aspnet/core/security/authorization/resourcebased)

**Follow-ups**
- Would a GUID be sufficient?
- How would you restrict a signed URL?

**Keywords:** `tenant isolation, IDOR, authorization`

## backend-interview-cases-006 --- Can two repositories share a scoped DbContext inside Task.WhenAll?

**question_id:** `backend-interview-cases-006`\
**topic_id:** `backend-interview-cases`\
**difficulty:** `Advanced`\
**question_type:** `Scenario`

**Question**

An HTTP handler calls two repository methods concurrently. Each starts an EF Core query on the same scoped context. Is this safe if both queries are read-only? Show two alternatives.

**Answer**

A request scope controls lifetime. Both repositories still receive one instance, and EF Core does not support overlapping operations on it. A second operation may throw InvalidOperationException. AsNoTracking disables change tracking but cannot make the context thread-safe.

```csharp
// Shared context, sequential operations
var orders = await ordersRepo.ListAsync(ct);
var count = await customersRepo.CountAsync(ct);

// Independent reads using IDbContextFactory<AppDbContext>
await using var a = await factory.CreateDbContextAsync(ct);
await using var b = await factory.CreateDbContextAsync(ct);
var recent = a.Orders.OrderByDescending(o => o.Id).Take(10).ToListAsync(ct);
var customers = b.Customers.CountAsync(ct);
await Task.WhenAll(recent, customers);
```

**Real-world example** — A dashboard may accept reads from different instants. Measure connection pressure before parallelizing. For a consistent statement of account, use one query or sequential reads with appropriate transaction isolation.

**Example walkthrough.** Two concurrent operations need independent contexts. Each keeps a separate tracker and must be disposed after its operation.

**Official documentation**
- [DbContext lifetime and threading](https://learn.microsoft.com/en-us/ef/core/dbcontext-configuration/)

**Follow-ups**
- Does MARS change EF's concurrency contract?
- Who disposes a factory-created context?

**Keywords:** `DbContext, Task.WhenAll, EF Core`

## backend-interview-cases-007 --- How would you tune an 18-second paid orders report on 40 million rows?

**question_id:** `backend-interview-cases-007`\
**topic_id:** `backend-interview-cases`\
**difficulty:** `Advanced`\
**question_type:** `Scenario`

**Question**

SQL Server has only a clustered primary key on OrderId. CustomerId and Status together narrow the table to about 500 rows. OrderDate is datetime2. Explain the seek problem, rewrite the predicate and design a covering nonclustered index.

```sql
SELECT OrderId, OrderDate, TotalAmount FROM Orders
WHERE CustomerId = 1045 AND Status = 'PAID'
  AND YEAR(OrderDate) = 2026
ORDER BY OrderDate DESC;
```

**Answer**

The existing clustered tree orders rows by OrderId. Even with a date index, YEAR computes a value per candidate and generally prevents a direct seek on the raw date range. A half-open interval gives the optimizer two usable bounds and includes every fractional second of December 31.

```sql
SELECT OrderId, OrderDate, TotalAmount
FROM dbo.Orders
WHERE CustomerId = 1045 AND Status = 'PAID'
  AND OrderDate >= '20260101' AND OrderDate < '20270101'
ORDER BY OrderDate DESC;

CREATE NONCLUSTERED INDEX IX_Orders_Customer_Status_Date
ON dbo.Orders (CustomerId, Status, OrderDate DESC)
INCLUDE (TotalAmount);
```

**Real-world example** — The equality keys locate the customer and status, then the engine can seek the date range in output order. The clustered key already supplies OrderId. Including TotalAmount removes the need for a lookup. Compare actual plans and STATISTICS IO before and after. Verify a seek without a lookup or sort for representative customers since plan choice depends on estimates.

**Example walkthrough.** BY The first sort expression decides the order until two values tie. Only then can later sort expressions break the tie.

**Official documentation**
- [SQL Server index design](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-index-design-guide)

**Follow-ups**
- How would you test midnight boundaries?
- When might a filtered index help?

**Keywords:** `SARGable, covering index, SQL Server`

## backend-interview-cases-008 --- Why does a ledger sync miss tied timestamps and saturate CPU?

**question_id:** `backend-interview-cases-008`\
**topic_id:** `backend-interview-cases`\
**difficulty:** `Advanced`\
**question_type:** `Scenario`

**Question**

An append-only ledger has increasing long IDs and repeated CreatedAt timestamps. Each in-memory list has 50,000 IDs. Explain the paging and CPU failures. Replace offsets with a SyncCheckpoint containing LastCreatedAt and LastId, then optimize reconciliation.

```csharp
var page = await db.Entries.OrderBy(e => e.CreatedAt)
    .Skip(batchIndex * batchSize).Take(batchSize).ToListAsync(ct);
var missing = incomingIds.Where(id => !existingDbIds.Contains(id)).ToList();
```

**Answer**

Tied rows can change relative order between queries. Inserts before an offset can also shift page boundaries. Use a unique order and resume strictly after the last processed pair. Index (CreatedAt, Id).

```csharp
public Task<List<LedgerEntry>> GetNextBatchAsync(
    SyncCheckpoint? checkpoint, int batchSize, CancellationToken ct)
{
    var query = db.Entries.AsNoTracking();
    if (checkpoint is { } p)
        query = query.Where(e => e.CreatedAt > p.LastCreatedAt ||
            (e.CreatedAt == p.LastCreatedAt && e.Id > p.LastId));
    return query.OrderBy(e => e.CreatedAt).ThenBy(e => e.Id)
        .Take(batchSize).ToListAsync(ct);
}

public List<long> GetMissingIds(List<long> incomingIds, List<long> existingDbIds)
{
    var known = existingDbIds.ToHashSet();
    return incomingIds.Where(id => !known.Contains(id)).ToList();
}
```

List scans cost O(n × m), up to 2.5 billion comparisons. Hashing takes expected O(n + m) time and O(m) extra space while preserving incoming order and duplicates.

**Real-world example** — With IDs 7, 8 and 9 at noon and page size two, save (noon, 8) after successful processing. The next page starts at 9. A late 11:59 entry falls behind this cursor. Use a commit-ordered feed or overlapping reconciliation with idempotent writes if late arrivals are possible.

**Example walkthrough.** Modify a returned object and inspect the change tracker. Saving the context cannot persist that edit unless the entity becomes tracked.

**Official documentation**
- [EF Core pagination](https://learn.microsoft.com/en-us/ef/core/querying/pagination)

**Follow-ups**
- What happens after a crash before checkpoint persistence?
- How would you test a page of identical timestamps?

**Keywords:** `keyset pagination, HashSet, checkpoint`

## backend-interview-cases-incident-01 --- A cancelled export returns a partial success

**question_id:** `backend-interview-cases-incident-01`\
**topic_id:** `backend-interview-cases`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A cancelled export returns a partial success. Trace completion and failure through this fragment. Correct it and propose a test without sleeps.

```csharp
catch (Exception) { return rows; }
```

**Answer**

**Cause.** Cancellation and faults both enter the catch and become valid-looking data.

**Correction.** Let errors propagate and publish only a complete export.

**Real-world example** — corrected fragment

```csharp
await foreach (var row in source.WithCancellation(ct))
    rows.Add(row);
ct.ThrowIfCancellationRequested();
return rows;
```

**Regression check** — Cancel after the first row and assert no published file.

**Official documentation**

- [Task.WhenAll](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.whenall)

**Keywords:** `Backend Interview Cases: Async C#, APIs and SQL, scenario, partial, success`

**Follow-ups:**

- What changes if the first bytes have already reached the client?
- Where would you inject a failure to prove cleanup runs?
