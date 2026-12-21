# TOPIC --- EF Core Troubleshooting
**topic_id:** `ef-lab`
**priority:** `Strong`

## ef-lab-001 --- Why did a saved change undo a bulk price increase?

**question_id:** `ef-lab-001`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A tracked product costs 10. ExecuteUpdate raises the database price by 5. Code then adds 2 to the tracked price and saves. Without a concurrency token, what is stored?

**Answer**

The bulk command runs immediately and bypasses tracked objects. The local price remains 10, so the later update writes 12 over 15. Reload before changing the entity if the local copy has no pending edits. Alternatively express both adjustments in the database and keep the same rows out of the tracker.

**Real-world example**

The reload makes the final price 17 in a single-writer test. Use explicit concurrency checks when other writers can intervene.

```csharp
await db.Products.Where(x => x.Id == p.Id)
    .ExecuteUpdateAsync(s => s.SetProperty(x => x.Price, x => x.Price + 5));
await db.Entry(p).ReloadAsync();
p.Price += 2;
await db.SaveChangesAsync();
```

**Official documentation**

- [Bulk updates](https://learn.microsoft.com/en-us/ef/core/saving/execute-insert-update-delete)

**Keywords:** `ExecuteUpdate, stale data, change tracker`

**Follow-ups:**

- What happens to unsaved local edits on reload?
- How would you make both changes atomic?

## ef-lab-002 --- Why does a filtered collection contain cancelled orders?

**question_id:** `ef-lab-002`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

The generated SQL requests only active orders, yet a customer's navigation contains cancelled orders from an earlier query. How can a test reproduce and fix this?

**Answer**

Load a cancelled order into the same tracking context first. Relationship fixup connects tracked objects with matching foreign keys even if the later include filtered them out. EF also considers that navigation loaded. For a read-only view, project the filtered values directly or use a fresh no-tracking query.

**Real-world example**

A regression test seeds one active and one cancelled order for the same customer. This projection must yield only the active ID even with both entities already tracked.

```csharp
var ids = await db.Customers.Where(c => c.Id == id)
    .Select(c => c.Orders.Where(o => !o.Cancelled)
        .Select(o => o.Id).ToList())
    .SingleAsync();
```

**Worked example.** Run the filter in a new context. If the extra rows disappear, inspect relationship fixup in the original tracker.

**Official documentation**

- [Filtered include](https://learn.microsoft.com/en-us/ef/core/querying/related-data/eager)

**Keywords:** `filtered include, navigation fixup, projection`

**Follow-ups:**

- What changes with AsNoTracking?
- Why could explicit loading leave the collection unchanged?

## ef-lab-003 --- Why does one invoice with 20 lines and 10 payments yield 200 rows?

**question_id:** `ef-lab-003`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A page includes two sibling collections from a single invoice. How many rows travel over the wire in one joined query versus a split query?

**Answer**

With both collections populated, each line pairs with each payment. The joined result contains 200 rows, repeating invoice columns throughout. A typical relational split query returns one parent, 20 lines and 10 payments in three result sets. Measure latency as well as payload because the extra commands can cost more on a distant database.

**Real-world example**

Trace the command count and returned bytes. If a consistent snapshot matters, consider suitable transaction isolation across the commands.

```csharp
var invoice = await db.Invoices
    .Include(i => i.Lines)
    .Include(i => i.Payments)
    .AsSplitQuery()
    .SingleAsync(i => i.Id == id);
```

**Example walkthrough.** Count the commands for one parent with two child collections. Splitting avoids multiplying sibling rows, but separate reads can observe different commits.

**Official documentation**

- [Split queries](https://learn.microsoft.com/en-us/ef/core/querying/single-split-queries)

**Keywords:** `cartesian explosion, split query, sibling collections`

**Follow-ups:**

- What happens when payments are empty?
- What if payments belong to lines instead?

## ef-lab-004 --- Can an import keep its first batch after the second batch fails?

**question_id:** `ef-lab-004`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

Inside an explicit transaction, the first SaveChanges succeeds and a duplicate key breaks the second. How can you keep the first batch and avoid retrying the bad entities?

**Answer**

On a provider supporting savepoints, EF normally creates one before SaveChanges inside a transaction and rolls back to it on failure. The pending entries can still be in the change tracker. After a known recoverable failure clear or repair them before continuing. Roll back the entire transaction if its state is uncertain.

**Real-world example**

This dedicated import context has no unrelated edits. Commit earlier work only when partial success is an explicit product requirement. SQL Server MARS disables EF automatic savepoints.

```csharp
await using var tx = await db.Database.BeginTransactionAsync();
db.AddRange(first);
await db.SaveChangesAsync();
db.AddRange(second);
try { await db.SaveChangesAsync(); }
catch (DbUpdateException e) when (IsKnownDuplicate(e))
{
    db.ChangeTracker.Clear();
}
await tx.CommitAsync();
```

**Official documentation**

- [Savepoints](https://learn.microsoft.com/en-us/ef/core/saving/transactions)

**Keywords:** `savepoint, batch import, transaction`

**Follow-ups:**

- How would you report rejected rows?
- When would all-or-nothing success be required?

## ef-lab-005 --- Why does attaching a mapped object fail after FindAsync?

**question_id:** `ef-lab-005`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A handler loads a customer and then maps a form into a second Customer with the same key. Update throws before issuing SQL. How should the handler apply the edit?

**Answer**

One context tracks a single instance per entity key. Keep the loaded instance and copy only the editable values from the form. This preserves its original values for change detection and avoids attaching an entire graph. Resolve the customer using the authenticated account's allowed scope before copying anything.

**Real-world example**

A profile form changes only the display name. Even if the client supplies other properties, this update leaves the owner and membership level untouched.

```csharp
var customer = await db.Customers.SingleAsync(
    c => c.AccountId == currentAccountId, ct);
customer.DisplayName = form.DisplayName.Trim();
await db.SaveChangesAsync(ct);
```

**Official documentation**

- [Identity resolution](https://learn.microsoft.com/en-us/ef/core/change-tracking/identity-resolution)

**Keywords:** `identity resolution, disconnected updates, entity key`

**Follow-ups:**

- Which values should never be copied from a form?
- What if the form carries an older version number?

## ef-lab-006 --- Why does appending a tag produce no UPDATE?

**question_id:** `ef-lab-006`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A List<string> is stored through a JSON value converter. Replacing the whole list works, but Add sometimes goes unnoticed. How should the snapshot work?

**Answer**

For a mutable converted property, a snapshot sharing the original list sees the same mutation. Supply a comparer that snapshots a copy, compares the sequence and produces a compatible hash. The converter handles storage format while the comparer handles change detection. Decide first whether order and duplicates have meaning.

**Real-world example**

For a non-null ordered list of immutable strings a shallow list copy is sufficient. Install this comparer on the converted property and verify the result through a fresh context.

```csharp
var comparer = new ValueComparer<List<string>>(
    (a, b) => a!.SequenceEqual(b!),
    tags => tags.Aggregate(0, (h, t) => HashCode.Combine(h, t)),
    tags => tags.ToList());
property.Metadata.SetValueComparer(comparer);
```

**Worked example.** Append a tag and compare the original snapshot with the current collection. A shared reference makes both appear to change together.

**Official documentation**

- [Value comparers](https://learn.microsoft.com/en-us/ef/core/modeling/value-comparers)

**Keywords:** `value comparer, snapshot, JSON converter`

**Follow-ups:**

- How would a set change the equality rule?
- What if the elements themselves are mutable?

## ef-lab-007 --- Why does including a required parent shrink the result set?

**question_id:** `ef-lab-007`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

An unfiltered Posts query returns six rows. Including Blog returns four after a soft-delete filter was applied to Blog. Explain the discrepancy and define a consistent visibility rule.

**Answer**

A required relationship can translate to an inner join. Two posts point to a filtered blog, so their joined rows vanish. If posts should disappear with a deleted blog, apply a matching filter to posts. If posts must remain visible, model and handle the optional parent deliberately instead.

**Real-world example**

For this archive, a hidden blog hides every post. Test counts and identifiers with and without Include. Preserve any other restrictions when composing filters.

```csharp
modelBuilder.Entity<Blog>().HasQueryFilter(b => !b.IsDeleted);
modelBuilder.Entity<Post>().HasQueryFilter(p => !p.Blog.IsDeleted);
```

**Worked example.** A child can satisfy its own filter yet disappear when an inner join removes its filtered parent.

**Official documentation**

- [Query filters](https://learn.microsoft.com/en-us/ef/core/querying/filters)

**Keywords:** `query filter, required navigation, inner join`

**Follow-ups:**

- Could an optional navigation return null here?
- How would you include a separate tenant constraint?

## ef-lab-008 --- Why does a pooled context keep the previous request's region?

**question_id:** `ef-lab-008`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A reporting context reads the user's region in OnConfiguring. A later request receives a reused context and an incorrect report. Where should the region be assigned?

**Answer**

A pooled instance may serve many requests. OnConfiguring runs when that instance is created. Custom state must be set on every lease before queries run. Resolve the allowed region from trusted request context, fail closed when it is missing and centralize leasing so callers cannot forget this step.

**Real-world example**

An integration test sets the pool size to one, loads two different regions in sequence and checks the returned identifiers for each request.

```csharp
var region = access.RequireRegion();
await using var db = await factory.CreateDbContextAsync(ct);
db.RegionId = region;
return await db.Sales.Where(s => s.RegionId == region)
    .Select(s => s.Id).ToListAsync(ct);
```

**Official documentation**

- [Context pooling](https://learn.microsoft.com/en-us/ef/core/performance/advanced-performance-topics)

**Keywords:** `context pooling, request state, factory`

**Follow-ups:**

- How is database connection pooling different?
- Who resets manually opened connection state?

## ef-lab-009 --- Why does deletion work only when children are loaded?

**question_id:** `ef-lab-009`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A test deletes a project after loading its tasks. Production deletes only the project and gets a foreign key error. The relationship uses ClientCascade. What did the test hide?

**Answer**

ClientCascade schedules deletes for tracked dependents. The database constraint has no cascading action. With unloaded children the database rejects the parent delete. Either load all affected dependents, delete them explicitly in a transaction, or deploy a database cascade if the domain and database allow it.

**Real-world example**

For a small bounded project, load every task before removal. Verify both paths against a relational database with constraints enabled, including any hidden or archived tasks.

```csharp
var project = await db.Projects.Include(p => p.Tasks)
    .SingleAsync(p => p.Id == id, ct);
db.Remove(project);
await db.SaveChangesAsync(ct);
```

**Official documentation**

- [Cascade delete](https://learn.microsoft.com/en-us/ef/core/saving/cascade-delete)

**Keywords:** `ClientCascade, foreign key, dependent deletion`

**Follow-ups:**

- What if a task is added concurrently?
- How would you handle a million dependents?

## ef-lab-010 --- Why does a helper work in Select but fail in Where?

**question_id:** `ef-lab-010`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A C# formatting function works in the final projection but fails translation inside a predicate. How do you keep the database query bounded?

**Answer**

Modern EF Core allows client work in the final projection. A non-translatable filter would require pulling arbitrary rows into memory, so it fails. Filter on stored searchable values first and format only the fields returned. If the formatted value itself drives search, store a normalized key or map a database function.

**Real-world example**

For a phone directory, normalize the input once using the same rules applied on write. Format the matching numbers only for display.

```csharp
var key = Normalize(input);
var rows = await db.Contacts.Where(c => c.PhoneKey == key)
    .OrderBy(c => c.Id).Take(20)
    .Select(c => new { c.Id, Phone = Format(c.PhoneKey) })
    .ToListAsync(ct);
```

**Official documentation**

- [Client evaluation](https://learn.microsoft.com/en-us/ef/core/querying/client-eval)

**Keywords:** `client evaluation, query translation, projection`

**Follow-ups:**

- What changes if AsEnumerable precedes Where?
- How would you index the normalized value?

## ef-lab-011 --- Which endpoint issued this expensive SQL statement?

**question_id:** `ef-lab-011`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A database trace shows nearly identical queries from several dashboards. How can you identify the source of one command without embedding user identifiers in SQL?

**Answer**

Apply a stable query tag at the call site. EF adds it as a SQL comment that can be matched to captured command text. Tags are literals, so use a small fixed vocabulary. A unique tag per request creates different SQL text and can fragment caches. Use tracing for per-request correlation.

**Real-world example**

The support team searches a captured SQL command for the report name. Confirm the database tooling retains comments before relying on this during an incident.

```csharp
var pending = await db.Orders
    .TagWith("Fulfillment dashboard / pending count")
    .CountAsync(o => o.ShippedAt == null, ct);
```

**Example walkthrough.** Look for the tag in captured SQL. It connects a database command to the calling query without changing the selected rows.

**Official documentation**

- [Query tags](https://learn.microsoft.com/en-us/ef/core/querying/tags)

**Keywords:** `TagWith, SQL comments, observability`

**Follow-ups:**

- What can TagWithCallSite expose?
- How would you correlate a command if comments are stripped?

## ef-lab-012 --- Why does a mapped method throw when called after materialization?

**question_id:** `ef-lab-012`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A CLR method mapped to a SQL function has a body that throws NotSupportedException. A query uses it successfully, but calling it on a loaded object fails. Why?

**Answer**

The provider recognizes a mapped method in the expression tree and emits a database function call. The CLR body is never executed on that path. After materialization the runtime invokes the body directly. Keep the operation inside the translated query or provide a separately tested in-memory implementation.

**Real-world example**

An existing SQL function returns open ticket counts. Map the method in OnModelCreating and check generated SQL and null behavior against the deployed database.

```csharp
var method = typeof(AppDb).GetMethod(nameof(OpenCount), new[] { typeof(int) })!;
modelBuilder.HasDbFunction(method).HasName("OpenTicketCount").HasSchema("dbo");
// On AppDb: public static int OpenCount(int id) => throw new NotSupportedException();
```

**Worked example.** Compare the mapped call inside a translated query with a direct CLR call. Only the former reaches the database function.

**Official documentation**

- [Database functions](https://learn.microsoft.com/en-us/ef/core/querying/user-defined-function-mapping)

**Keywords:** `HasDbFunction, translation, materialization`

**Follow-ups:**

- How would you test missing database functions?
- When might a grouped join perform better?

## ef-lab-incident-01 --- A read endpoint accumulates tracked entities

**question_id:** `ef-lab-incident-01`\
**topic_id:** `ef-lab`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A read endpoint accumulates tracked entities. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```csharp
await db.Events.ToListAsync(ct);
```

**Answer**

**What happens.** Tracking queries add every returned entity to the `DbContext` change tracker, with a snapshot of original values for change detection. A read-only endpoint loading the entire `Events` table makes the context hold thousands of entities plus snapshots, so memory and CPU (identity resolution, `DetectChanges`) grow with table size. Data that exposes it: a large table and a long-lived context.

**Fix.** For read-only queries use `AsNoTracking()`, and limit what you load: order by a stable key, page with `Take` (or keyset pagination), and ideally project to a DTO with `Select` so only the needed columns come back. Alternatively set `QueryTrackingBehavior.NoTracking` as the default for a read-only context.

**Watch for.** No-tracking queries return separate instances for the same row unless you use `AsNoTrackingWithIdentityResolution`. Don't then modify and save them expecting changes to be detected. The verification: run the endpoint and assert `db.ChangeTracker.Entries().Count() == 0` and that at most 100 rows are returned in a defined order.

**Real-world example** — corrected fragment

```csharp
await db.Events.AsNoTracking().OrderBy(e=>e.Id).Take(100).ToListAsync(ct);
```

**Regression check** — Inspect ChangeTracker entries on a fresh context. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [Tracking vs. no-tracking queries](https://learn.microsoft.com/en-us/ef/core/querying/tracking)
- [Pagination (EF Core)](https://learn.microsoft.com/en-us/ef/core/querying/pagination)

**Keywords:** `EF Core Troubleshooting, scenario, tracked, entities`

**Follow-ups:**

- What changes if the endpoint later updates a returned entity?
- How would you measure the cost on production-sized data?
