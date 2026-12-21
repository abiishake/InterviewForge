# TOPIC --- Data Problems in Production
**topic_id:** `scn-data`
**priority:** `Core`

## scn-data-001 --- A colleague ran an UPDATE without a WHERE clause in production. What do you do?

**question_id:** `scn-data-001`\
**topic_id:** `scn-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

A colleague ran an UPDATE without a WHERE clause in production. What do you do?

All 3 million customers now have the same status. It happened eight minutes ago and the application is still running.

**Answer**

**Short answer:** stop further damage, restore a copy of the database **next to** the live one, and repair only the affected column.

1. **If the transaction is still open,** roll it back. That is the lucky case.
2. **Stop the spread.** Pause jobs and integrations that read the wrong status and act on it, such as emails or deletions.
3. **Write down the exact time.** You need it for the restore.
4. **Do not restore over production.** That would lose every correct change made since then.
5. **Restore to a new database** at one minute before the mistake, and compare.
6. **Repair with a join,** in batches, and skip rows that were legitimately changed afterwards.
7. **Check with the business,** then switch the jobs on again.

**Afterwards, no blame.** Ask why one person could do this: no permanent write access, scripts reviewed and run through a pipeline, and restores that are practised regularly.

**Real-world example** — restoring an Azure SQL database to a point in time, then repairing the column from that copy.

```bash
az sql db restore -g rg-shop -s shop-sql -n Shop \
  --dest-name Shop_0912 --time "2026-03-04T09:12:00Z"
```

```sql
-- The restored table was copied into the live database as repair.Customers
BEGIN TRANSACTION;

UPDATE c
SET    c.Status = r.Status
FROM   dbo.Customers c
JOIN   repair.Customers r ON r.Id = c.Id
WHERE  c.Status = 'Inactive'            -- the wrong value
  AND  r.Status <> 'Inactive'           -- it really was different before
  AND  c.ModifiedUtc <= '2026-03-04T09:13:30';

SELECT @@ROWCOUNT AS repaired;          -- compare with the expected number
-- COMMIT;  or  ROLLBACK;
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `point-in-time restore, RPO, RTO, data recovery, least privilege, blameless`

**Follow-ups:**

-   What are RPO and RTO, and what would they be here?
-   How do you let developers fix production data safely?
-   How do you test that your backups really work?

## scn-data-002 --- Two employees edit the same customer, and the second save silently overwrites the first. How do you fix it?

**question_id:** `scn-data-002`\
**topic_id:** `scn-data`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

Two employees edit the same customer, and the second save silently overwrites the first. How do you fix it?

**Answer**

**Short answer:** this is a **lost update**. Use optimistic concurrency: send a version with the data, and reject the save if the version has changed in the meantime.

1. **Add a version column** such as `rowversion` in SQL Server.
2. **Send the version to the browser** with the record.
3. **Send it back on save.** EF Core adds it to the `WHERE` clause, and zero updated rows means that somebody else was faster.
4. **Return 409 Conflict,** or 412 if you use `ETag` and `If-Match`.
5. **Help the user.** Show both versions, and let them merge or reload. "An error occurred" makes them lose their work.

**Why not lock the record?** Locks survive lunch breaks and closed browsers. Use a visible "Anna is editing this" hint if people often work on the same record.

You can also avoid many conflicts by saving only the changed fields, or with specific actions such as `ChangeAddress`.

**Real-world example** — the detail that is often wrong. You must set the **original** value to the version the user saw, otherwise EF Core compares with the value it has just loaded and never finds a conflict.

```csharp
public sealed class Customer
{
    public int Id { get; set; }
    public string Phone { get; set; } = "";
    [Timestamp] public byte[] Version { get; set; } = [];
}

app.MapPut("/customers/{id:int}", async (int id, UpdateCustomer input, CrmDb db, CancellationToken ct) =>
{
    var customer = await db.Customers.FindAsync([id], ct);
    if (customer is null) return Results.NotFound();

    db.Entry(customer).Property(c => c.Version).OriginalValue = input.Version;   // what the user saw
    customer.Phone = input.Phone;
    try
    {
        await db.SaveChangesAsync(ct);
        return Results.Ok(new { customer.Id, customer.Version });
    }
    catch (DbUpdateConcurrencyException)
    {
        return Results.Conflict("Someone else changed this customer. Reload and compare.");
    }
});
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `optimistic concurrency, RowVersion, ETag, 409 Conflict, lost update`

**Follow-ups:**

-   When is pessimistic locking the right choice?
-   How do you do this with PostgreSQL or SQLite?
-   What does an automated import do when it gets a conflict?

## scn-data-003 --- After a new feature, the log shows deadlocks several times an hour. How do you handle it?

**question_id:** `scn-data-003`\
**topic_id:** `scn-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

After a new feature, the log shows deadlocks several times an hour. How do you handle it?

**Answer**

**Short answer:** read the deadlock graph, find the two statements and the order in which they lock, then make both use the same order and hold locks for less time. Retrying is a safety net, not the fix.

1. **Get the deadlock graph.** SQL Server records it in the `system_health` session. It shows both statements, the locks and the victim.
2. **Check these causes in this order:**
   - Two code paths update the same tables in a **different order**.
   - A **missing index** makes an update scan and lock far more rows than it changes.
   - A **long transaction** includes HTTP calls or user input.
   - Readers block writers. Read committed snapshot isolation often solves this.
3. **Retry the victim.** Error 1205 means that the transaction was rolled back completely, so it is safe to run the whole thing again.

With EF Core, a retry must repeat the **whole unit of work**. If you open your own transaction, wrap it in the execution strategy.

**Real-world example** — a stock transfer that locks warehouses in a fixed order, so two opposite transfers can no longer wait for each other.

```csharp
public Task TransferAsync(int fromId, int toId, int quantity, CancellationToken ct)
{
    var strategy = _db.Database.CreateExecutionStrategy();   // EnableRetryOnFailure is configured
    return strategy.ExecuteAsync(async () =>
    {
        _db.ChangeTracker.Clear();                           // a retry must start clean
        await using var tx = await _db.Database.BeginTransactionAsync(ct);

        // Always the lowest id first, whatever the direction of the transfer
        foreach (var id in new[] { fromId, toId }.Order())
        {
            int change = id == fromId ? -quantity : quantity;
            int rows = await _db.Stock
                .Where(s => s.Id == id && s.Quantity + change >= 0)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.Quantity, x => x.Quantity + change), ct);
            if (rows == 0) throw new NotEnoughStockException(id);
        }
        await tx.CommitAsync(ct);
    });
}
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `deadlock, lock order, isolation level, execution strategy, SQL Server`

**Follow-ups:**

-   How does blocking differ from a deadlock?
-   What are the costs of read committed snapshot isolation?
-   Why is `NOLOCK` not a solution?

## scn-data-004 --- An order was saved, but the warehouse never received the message. How do you prevent this?

**question_id:** `scn-data-004`\
**topic_id:** `scn-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

An order was saved, but the warehouse never received the message. How do you prevent this?

**Answer**

**Short answer:** this is the **dual write** problem. Saving to the database and publishing to a broker are two separate actions, and the process can crash between them. Use the **transactional outbox**.

1. **In one database transaction,** save the order and a row in an `Outbox` table.
2. **A background worker** reads unsent rows, publishes them and marks them as sent.
3. **If it crashes** after publishing and before marking, the message is sent twice. So the consumer must ignore repeats.

**Wrong ideas to avoid:**
- Publishing first and then saving. Now the warehouse ships an order that does not exist.
- Publishing inside the transaction. The broker does not take part in a rollback.
- Only adding a retry. A retry does not survive a crash.

To repair the missing orders now, compare both systems and publish the messages again. Monitor the **age of the oldest unsent row**, because a stuck worker otherwise goes unnoticed.

MassTransit, NServiceBus and Wolverine have a ready-made outbox. Prefer one of them to your own.

**Real-world example** — the order and its event are saved together, or not at all.

```csharp
public async Task PlaceAsync(Order order, CancellationToken ct)
{
    _db.Orders.Add(order);
    _db.Outbox.Add(new OutboxMessage
    {
        Id = Guid.CreateVersion7(),
        Type = "order-placed",
        Payload = JsonSerializer.Serialize(new OrderPlaced(order.Id, order.Lines.Count)),
        CreatedUtc = _clock.GetUtcNow()
    });
    await _db.SaveChangesAsync(ct);      // one transaction for both
}

public async Task PublishPendingAsync(CancellationToken ct)
{
    var batch = await _db.Outbox.Where(m => m.SentUtc == null)
        .OrderBy(m => m.Id).Take(50).ToListAsync(ct);
    foreach (var m in batch)
    {
        await _sender.SendMessageAsync(
            new ServiceBusMessage(m.Payload) { MessageId = m.Id.ToString(), Subject = m.Type }, ct);
        m.SentUtc = _clock.GetUtcNow();
        await _db.SaveChangesAsync(ct);
    }
}
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `outbox pattern, dual write, at-least-once, Service Bus, consistency`

**Follow-ups:**

-   What happens if two workers read the same outbox rows?
-   How does the consumer recognise a repeated message?
-   How does change data capture solve the same problem?

## scn-data-005 --- A bug calculated the wrong VAT for a week. The bug is fixed, but what about the data?

**question_id:** `scn-data-005`\
**topic_id:** `scn-data`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

A bug calculated the wrong VAT for a week. The bug is fixed, but what about the data?

**Answer**

**Short answer:** fixing the code stops new errors. The wrong data still needs its own small project: measure, agree, correct, verify and communicate.

1. **Measure exactly** which invoices are wrong and by how much, using the time of the release and the fix.
2. **Involve finance and legal.** Invoices that were sent must usually not be edited. They are corrected with a **credit note** or a correction invoice.
3. **Write the correction as code,** with a review and a test, not as a script typed into production.
4. **Make it safe to repeat,** and give it a **dry run** that only prints the changes.
5. **Let the business check a sample** before the real run.
6. **Leave a trail:** what changed, when, why and the reference number.
7. **Check downstream copies:** accounting, the data warehouse, emails.

Correct the sum that the customers were charged as well, not only the numbers in the database.

**Real-world example** — a correction command that does nothing by default and can be started twice without harm.

```csharp
public async Task<CorrectionReport> RunAsync(bool apply, CancellationToken ct)
{
    var report = new CorrectionReport();
    var invoices = await _db.Invoices
        .Where(i => i.IssuedUtc >= BugStart && i.IssuedUtc < BugEnd && i.Country == "DE")
        .Where(i => !_db.CreditNotes.Any(c => c.InvoiceId == i.Id && c.Reason == "INC-4711"))  // repeatable
        .ToListAsync(ct);

    foreach (var invoice in invoices)
    {
        decimal correct = Math.Round(invoice.Net * 0.19m, 2, MidpointRounding.AwayFromZero);
        decimal difference = invoice.Vat - correct;
        if (difference == 0) continue;

        report.Add(invoice.Number, invoice.Vat, correct);
        if (apply) _db.CreditNotes.Add(new CreditNote(invoice.Id, difference, "INC-4711"));
    }
    if (apply) await _db.SaveChangesAsync(ct);
    return report;      // dry run: the same report, no changes
}
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `data correction, audit trail, dry run, reconciliation, stakeholder communication`

**Follow-ups:**

-   How would you have noticed the mistake on the first day?
-   What do you do if some customers have already paid?
-   Who decides whether customers are told?

## scn-data-006 --- The daily sales report shows some orders on the wrong day. What is the cause?

**question_id:** `scn-data-006`\
**topic_id:** `scn-data`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

The daily sales report shows some orders on the wrong day. What is the cause?

**Answer**

**Short answer:** most likely the report groups by the **UTC date**, while the business thinks in local days. An order placed at 00:30 in Berlin belongs to the previous day in UTC.

1. **Compare one wrong order** in the database, the API and the report.
2. **Check every step:** is the column UTC or local? Does the server use UTC, as most containers do? Did the code lose `DateTime.Kind` on the way?
3. **Agree what "a day" means.** Is it the time zone of the shop, the customer or head office? That is a business question.
4. **Convert the limits of the day to UTC** and filter with them. This is correct and can still use an index.

**Rules that avoid this:**
- Store moments in UTC.
- For **future** local events, such as an appointment at 9:00, store the local time and the time zone name. The rules for daylight saving can change.
- Use `DateOnly` for dates without a time, such as birthdays.
- Never add 24 hours to get "tomorrow". Some days have 23 or 25 hours.

**Real-world example** — calculating the limits of a business day. On 29 March 2026 the day in Berlin has only 23 hours, and the code is still right.

```csharp
public static (DateTimeOffset From, DateTimeOffset To) BusinessDay(DateOnly day, string zoneId)
{
    var zone = TimeZoneInfo.FindSystemTimeZoneById(zoneId);     // "Europe/Berlin"
    DateTimeOffset ToUtc(DateOnly d)
    {
        var local = d.ToDateTime(TimeOnly.MinValue);            // Kind = Unspecified
        return new DateTimeOffset(TimeZoneInfo.ConvertTimeToUtc(local, zone), TimeSpan.Zero);
    }
    return (ToUtc(day), ToUtc(day.AddDays(1)));
}

var (from, to) = BusinessDay(new DateOnly(2026, 3, 29), "Europe/Berlin");
Console.WriteLine((to - from).TotalHours);                      // 23
var total = await db.Orders.Where(o => o.CreatedUtc >= from && o.CreatedUtc < to).SumAsync(o => o.Total);
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `time zone, UTC, DateTimeOffset, daylight saving, TimeZoneInfo`

**Follow-ups:**

-   What happens with zones where midnight does not exist on the day of the change?
-   Why should you not call `.Date` on the column in the query?
-   How do you test code that depends on time zones?


## scn-data-incident-01 --- A backfill reports success with missing accounts

**question_id:** `scn-data-incident-01`\
**topic_id:** `scn-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A backfill reports success with missing accounts. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
done = processed == expected
```

**Answer**

**What happens.** The backfill compares the *number* of processed records with the expected number. If some accounts were processed twice (a retry after a timeout) and others were skipped, the counts can still match, and the job reports success while accounts are missing. Downstream reports then run on incomplete data.

**What to do first.** Pause the reports and jobs that depend on the backfilled data, and tell their owners (and anyone who may already have used the numbers) what is known and when the next update is. Then reconcile by *identity*, not count: `missing = expected_ids − processed_ids` and `duplicates = processed IDs seen more than once`.

**Show the outcome.** Replay only the missing IDs with an idempotent operation (upsert or a processed marker), so a repeated run can't double-apply. Re-run the reconciliation until missing and duplicates are both zero, publish that evidence, and then unpause. Afterwards, change the job to record per-ID completion and check key sets automatically at the end of every backfill.

**Real-world example** — corrected fragment

```text
missing = expected_ids - processed_ids
```

**Regression check** — Duplicate one account and omit another. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `Data Problems in Production, scenario, missing, accounts`

**Follow-ups:**

- What changes if the source changes during backfill?
- Which outcome would you revisit with the team a week later?

# TOPIC --- Integrations and Messaging
**topic_id:** `scn-integration`
**priority:** `Core`

## scn-integration-001 --- A partner API answers with 429 Too Many Requests during your nightly sync. How do you fix it?

**question_id:** `scn-integration-001`\
**topic_id:** `scn-integration`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

A partner API answers with 429 Too Many Requests during your nightly sync. How do you fix it?

**Answer**

**Short answer:** respect their limit instead of fighting it. Wait as long as they ask, send fewer requests, and spread the work over time.

1. **Read the documentation:** how many requests per minute, per key or per address? Are there bulk endpoints?
2. **Honour `Retry-After`.** Retrying immediately makes it worse, and some partners then block you.
3. **Limit yourself,** slightly below their limit, so that 429 becomes the exception.
4. **Need fewer calls:** only changed records since the last run, bulk requests, `ETag` and caching.
5. **Make the sync resumable.** Store the position, so that it continues and does not begin again.
6. **Remember all instances.** Five workers with the same key share one limit.
7. **Ask for a higher limit** if your real need is larger. This is often just an email.

**Real-world example** — a limiter on our side plus a retry that follows `Retry-After`. The standard retry strategy for HTTP handles 429 and reads this header by itself.

```csharp
builder.Services.AddHttpClient<PartnerClient>(c =>
    {
        c.BaseAddress = new("https://api.partner.example");
        c.Timeout = Timeout.InfiniteTimeSpan;           // the default 100 s would cancel waiting requests
    })
    .AddResilienceHandler("partner", p => p
        .AddRetry(new HttpRetryStrategyOptions          // handles 408, 429, 5xx and Retry-After
        {
            MaxRetryAttempts = 5,
            BackoffType = DelayBackoffType.Exponential,
            UseJitter = true,
            Delay = TimeSpan.FromSeconds(2)
        })
        .AddRateLimiter(new SlidingWindowRateLimiter(new SlidingWindowRateLimiterOptions
        {
            PermitLimit = 90,                           // the partner allows 100 per minute
            Window = TimeSpan.FromMinutes(1),
            SegmentsPerWindow = 6,
            QueueLimit = 1_000                          // wait for a free place instead of failing
        }))
        .AddTimeout(TimeSpan.FromSeconds(10)));
```

**Official documentation**

- [Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)

**Keywords:** `429, Retry-After, rate limiting, backoff, Polly, bulk API`

**Follow-ups:**

-   Why is the limiter placed inside the retry?
-   When must you not retry a request?
-   What do you do if the sync no longer finishes before morning?

## scn-integration-002 --- A payment provider sends the same webhook twice and sometimes in the wrong order. How do you process it correctly?

**question_id:** `scn-integration-002`\
**topic_id:** `scn-integration`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

A payment provider sends the same webhook twice and sometimes in the wrong order. How do you process it correctly?

**Answer**

**Short answer:** this is normal behaviour, not a fault. Check the signature, store the event once, answer quickly, and process it so that repeats and a wrong order do no harm.

1. **Check the signature** over the **raw** body, with a comparison in constant time. Otherwise anyone can send "payment received".
2. **Store the event** with its id as a unique key. A second delivery changes nothing.
3. **Answer 200 within a few seconds** and work in the background. Slow answers cause even more repeats.
4. **Do not trust the order.** Compare a version or a time, or treat the event as a hint and **ask the provider for the current state**.
5. **Allow only valid changes of state:** a refunded payment cannot become "pending" again.
6. **Compare every night** with the provider's list, because some webhooks never arrive.

**Real-world example** — signature and storage in the endpoint. The unique key decides, not a check beforehand, because two deliveries can arrive at the same moment.

```csharp
app.MapPost("/webhooks/payments", async (HttpRequest request, ShopDb db, IOptions<WebhookOptions> opt,
    CancellationToken ct) =>
{
    using var buffer = new MemoryStream();
    await request.Body.CopyToAsync(buffer, ct);
    byte[] body = buffer.ToArray();

    byte[] expected = HMACSHA256.HashData(Encoding.UTF8.GetBytes(opt.Value.Secret), body);
    byte[] received = new byte[32];
    var header = request.Headers["X-Signature"].ToString();
    if (header.Length != 64
        || Convert.FromHexString(header, received, out _, out _) != OperationStatus.Done
        || !CryptographicOperations.FixedTimeEquals(expected, received))
        return Results.Unauthorized();

    var evt = JsonSerializer.Deserialize<PaymentEvent>(body, JsonSerializerOptions.Web)!;
    db.Inbox.Add(new InboxMessage { Id = evt.Id, Payload = Encoding.UTF8.GetString(body) });
    try { await db.SaveChangesAsync(ct); }
    catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2627 or 2601 })
    {
        // Already received: confirm it, so that the provider stops repeating
    }
    return Results.Ok();      // a worker processes the inbox
});
```

**Official documentation**

- [Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)

**Keywords:** `webhook, idempotency, HMAC signature, inbox pattern, event ordering`

**Follow-ups:**

-   How do you protect against an old but valid request that is sent again?
-   How do you test webhooks on your own computer?
-   When do you delete old inbox rows?

## scn-integration-003 --- One broken message is retried forever and blocks all the messages behind it. What do you do?

**question_id:** `scn-integration-003`\
**topic_id:** `scn-integration`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

One broken message is retried forever and blocks all the messages behind it. What do you do?

**Answer**

**Short answer:** this is a **poison message**. Limit the number of attempts, move it to the dead-letter queue, set an alert, and have a way to repair and resend it.

1. **Now:** move the message aside and keep a copy, so that the others can continue.
2. **Distinguish two kinds of error:**
   - **Temporary,** such as a timeout. Retry, with growing delays.
   - **Permanent,** such as invalid JSON or an unknown customer. Retrying is useless, so move it to the dead-letter queue immediately, with a reason.
3. **Limit the attempts** with the maximum delivery count on the queue.
4. **Alert on new dead letters.** A dead-letter queue that nobody reads is a slow way to lose data.
5. **Build a resend tool** before you need it, and make the processing idempotent.
6. **If order matters,** use sessions, for example one per customer. Then a broken message blocks one customer and not everyone.

**Real-world example** — an Azure Service Bus handler that treats both kinds of error differently.

```csharp
processor.ProcessMessageAsync += async args =>
{
    try
    {
        var order = args.Message.Body.ToObjectFromJson<OrderPlaced>()
            ?? throw new JsonException("Empty message");
        await handler.HandleAsync(order, args.CancellationToken);
        await args.CompleteMessageAsync(args.Message, args.CancellationToken);
    }
    catch (Exception ex) when (ex is JsonException or ValidationException)
    {
        // Will never succeed: set it aside with a reason
        await args.DeadLetterMessageAsync(args.Message, ex.GetType().Name, ex.Message, args.CancellationToken);
    }
    // Any other error: the message is released and tried again, up to MaxDeliveryCount
};
processor.ProcessErrorAsync += args =>
{
    log.LogError(args.Exception, "Error in {Source} of {Entity}", args.ErrorSource, args.EntityPath);
    return Task.CompletedTask;
};
await processor.StartProcessingAsync(ct);
```

**Official documentation**

- [Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)

**Keywords:** `poison message, dead-letter queue, retry policy, Service Bus, alerting`

**Follow-ups:**

-   How do you wait longer between attempts with Service Bus?
-   How do you resend 10,000 dead letters without overloading the system?
-   What is different with Kafka?

## scn-integration-004 --- A nightly file import fails at row 48,000 of 100,000. How should it have been built?

**question_id:** `scn-integration-004`\
**topic_id:** `scn-integration`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

A nightly file import fails at row 48,000 of 100,000. How should it have been built?

**Answer**

**Short answer:** load the file into a staging table first, check everything, then transfer it in one step that is safe to repeat. One bad row should not stop 99,999 good ones, if the business agrees.

1. **Load the raw data** into a staging table with the file name and the row number. This is fast and changes no real data.
2. **Check all rows** and collect **all** errors, not only the first.
3. **Decide with the business:** everything or nothing, or only the good rows? For payments usually the first, for product descriptions usually the second.
4. **Transfer with an upsert** on a business key, so that a second run creates no duplicates.
5. **Recognise the file** by a hash, so that the same file is not imported twice by accident.
6. **Send a report:** 99,988 imported, 12 rejected, with row numbers and reasons.

**For tonight:** check which of the 48,000 rows are already saved before you start again.

Also expect files that are empty, incomplete, late, or in a different character set.

**Real-world example** — a stream into the staging table with `SqlBulkCopy`, followed by one repeatable transfer.

```csharp
public async Task ImportAsync(Guid runId, IDataReader rows, CancellationToken ct)
{
    await using var conn = new SqlConnection(_connectionString);
    await conn.OpenAsync(ct);

    using (var bulk = new SqlBulkCopy(conn)
           { DestinationTableName = "staging.Products", BatchSize = 5_000, EnableStreaming = true })
        await bulk.WriteToServerAsync(rows, ct);      // columns: RunId, RowNo, Sku, Name, Price, Error

    await using var cmd = conn.CreateCommand();
    cmd.Parameters.AddWithValue("@run", runId);
    cmd.CommandText = """
        SET XACT_ABORT ON;
        UPDATE staging.Products SET Error = 'Price is not valid'
        WHERE  RunId = @run AND (TRY_CONVERT(decimal(18,2), Price) IS NULL OR TRY_CONVERT(decimal(18,2), Price) < 0);

        BEGIN TRANSACTION;
        UPDATE p SET p.Name = s.Name, p.Price = CONVERT(decimal(18,2), s.Price)
        FROM   dbo.Products p JOIN staging.Products s ON s.Sku = p.Sku
        WHERE  s.RunId = @run AND s.Error IS NULL;

        INSERT dbo.Products (Sku, Name, Price)
        SELECT s.Sku, s.Name, CONVERT(decimal(18,2), s.Price)
        FROM   staging.Products s
        WHERE  s.RunId = @run AND s.Error IS NULL
          AND  NOT EXISTS (SELECT 1 FROM dbo.Products p WHERE p.Sku = s.Sku);
        COMMIT;
        """;
    await cmd.ExecuteNonQueryAsync(ct);
}
```

**Official documentation**

- [Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)

**Keywords:** `file import, staging table, batch, validation, SqlBulkCopy, resumable`

**Follow-ups:**

-   What if the same SKU appears twice in the file?
-   How do you handle products that are missing from the new file?
-   How do you notice that the file did not arrive at all?

## scn-integration-005 --- The customer has paid, but reserving the stock failed in another service. How do you handle the half-finished order?

**question_id:** `scn-integration-005`\
**topic_id:** `scn-integration`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

The customer has paid, but reserving the stock failed in another service. How do you handle the half-finished order?

**Answer**

**Short answer:** there is no shared transaction across services. Use a **saga**: a series of local steps, each with a compensating action, and a stored state that shows where the process is.

1. **Store the state:** `Placed`, `Paid`, `StockReserved`, `Completed`, `Cancelled`.
2. **On a permanent error, compensate** in reverse: refund the payment, cancel the order, inform the customer.
3. **On a temporary error, retry.** Do not give the money back because of a ten-second timeout.
4. **Make each step repeatable,** including the refund.
5. **Look for stuck processes:** an order that has been `Paid` for more than 15 minutes needs an alert.
6. **Change the order of the steps.** Reserve stock first, then **authorise** the payment, and **capture** the money only when everything is ready. A cancelled authorisation is much cheaper than a refund.

Some actions cannot be undone, such as a sent email. Put them at the end.

A compensation is a new business action, not a rollback. The customer may see both the charge and the refund.

**Real-world example** — a small state machine. The state is saved before the next command is sent through the outbox.

```csharp
public sealed class OrderSaga(ShopDb db, IOutbox outbox)
{
    public Task HandleAsync(StockReserved e, CancellationToken ct) =>
        MoveAsync(e.OrderId, from: OrderState.Placed, to: OrderState.StockReserved,
            new AuthorizePayment(e.OrderId), ct);

    public Task HandleAsync(PaymentAuthorized e, CancellationToken ct) =>
        MoveAsync(e.OrderId, OrderState.StockReserved, OrderState.Completed,
            new CapturePayment(e.OrderId), ct);

    public Task HandleAsync(PaymentDeclined e, CancellationToken ct) =>
        MoveAsync(e.OrderId, OrderState.StockReserved, OrderState.Cancelled,
            new ReleaseStock(e.OrderId), ct);          // compensation

    private async Task MoveAsync(int orderId, OrderState from, OrderState to, object command, CancellationToken ct)
    {
        var order = await db.Orders.SingleAsync(o => o.Id == orderId, ct);
        if (order.State != from) return;               // repeated or late event: ignore it
        order.State = to;
        outbox.Add(command);
        await db.SaveChangesAsync(ct);                 // state and command in one transaction
    }
}
```

**Official documentation**

- [Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)

**Keywords:** `saga, compensation, eventual consistency, state machine, refund`

**Follow-ups:**

-   What is the difference between orchestration and choreography?
-   What happens if the compensation also fails?
-   What does the customer see while the order is being processed?

## scn-integration-006 --- A slow downstream service makes your whole application slow, even pages that do not need it. How do you isolate it?

**question_id:** `scn-integration-006`\
**topic_id:** `scn-integration`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

A slow downstream service makes your whole application slow, even pages that do not need it. How do you isolate it?

**Answer**

**Short answer:** waiting requests fill up shared resources such as threads, connections and memory. Set short timeouts, limit how many requests may wait for this service, and show the page without its data.

1. **Set a timeout** that fits the user. `HttpClient` waits 100 seconds by default, and nobody waits that long for a recommendation.
2. **Limit the parallel calls** to this service. This is the **bulkhead** pattern, named after the walls in a ship. If it is slow, only this part fills up.
3. **Add a circuit breaker,** so you stop calling a service that is not answering.
4. **Make it optional.** Return the page without recommendations, and do not return an error.
5. **Be careful with retries.** If three layers each try three times, the slow service gets up to 27 requests for each click.
6. **Never hold a database transaction** while you wait for another service.

**Real-world example** — recommendations with strict limits. The product page loads in any case.

```csharp
builder.Services.AddHttpClient<RecommendationClient>(c => c.BaseAddress = new("https://recommendations"))
    .AddResilienceHandler("recommendations", p => p
        .AddConcurrencyLimiter(permitLimit: 20, queueLimit: 0)   // bulkhead: 20 at most, then reject
        .AddCircuitBreaker(new HttpCircuitBreakerStrategyOptions())
        .AddTimeout(TimeSpan.FromMilliseconds(400)));

public async Task<ProductPage> GetPageAsync(int id, CancellationToken ct)
{
    var recommendations = RecommendationsOrEmptyAsync(id, ct);   // starts now, runs in parallel
    var product = await _products.GetAsync(id, ct);              // required: errors are shown
    return new ProductPage(product, await recommendations);
}

private async Task<IReadOnlyList<ProductDto>> RecommendationsOrEmptyAsync(int id, CancellationToken ct)
{
    try { return await _recommendations.ForAsync(id, ct); }
    catch (Exception ex) when (ex is ExecutionRejectedException or HttpRequestException)
    {
        _log.LogWarning(ex, "No recommendations for product {ProductId}", id);
        return [];                                               // optional: the page still works
    }
}
```

**Official documentation**

- [Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)

**Keywords:** `bulkhead, timeout, cascading failure, concurrency limiter, resilience`

**Follow-ups:**

-   How do you choose the right timeout?
-   How do you notice that the recommendations have been missing for days?
-   How do you test this behaviour on purpose?

## scn-integration-incident-01 --- A partner changes a field without notice

**question_id:** `scn-integration-incident-01`\
**topic_id:** `scn-integration`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A partner changes a field without notice. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
amount = payload["total"]
```

**Answer**

**What happens.** The adapter reads `payload["total"]` as if the partner's schema could never change. The partner renamed or restructured the field (for example `total` became `amount.value`) without notice, so the adapter now throws, or worse, reads null and records zero amounts.

**What to do first.** Stop bad data from spreading: quarantine incompatible messages in a dead-letter or holding queue instead of failing the whole feed or importing wrong values, and alert on it. Tell the business owners which transactions are affected. Contact the partner's technical contact to confirm the change and whether it is intended, and agree on a version identifier.

**Show the outcome.** Deploy an explicit adapter per payload version (`adapters[version].amount(payload)`), with schema validation at the boundary, and replay the quarantined messages through it. Add a contract test with sample payloads from the partner, and agree a change-notification process in the integration agreement. Report how many messages were held and that all were reprocessed.

**Real-world example** — corrected fragment

```text
amount = adapters[version].amount(payload)
```

**Regression check** — Replay both versions with agreed currency examples. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)

**Keywords:** `Integrations and Messaging, scenario, without, notice`

**Follow-ups:**

- What changes if the partner cannot replay deliveries?
- Which outcome would you revisit with the team a week later?
