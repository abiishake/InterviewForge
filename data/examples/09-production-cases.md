# Production case studies

## csharp-incident-01

Use an immutable customer ID.

```csharp
return map[key.Id];
```

Regression check — rename twice and retrieve the original entry.

## aspnet-core-incident-01

Wrap the branch with exception middleware.

```csharp
app.UseExceptionHandler("/error"); app.Map("/pay", Pay);
```

Regression check — throw before response headers and verify a sanitized 500.

## rest-incident-01

Bind If-Match to an atomic version check and return 412 for zero changes.

```sql
UPDATE Invoice SET Memo=@m, Version=Version+1 WHERE Id=@id AND Version=@v
```

Regression check — race two writes at version 4 and accept exactly one.

## ef-core-incident-01

Project before materialization.

```csharp
var names = await db.Files.Select(f => f.Name).ToListAsync(ct);
```

Regression check — inspect generated SQL for absence of Body.

## sql-incident-01

Move the payment condition into the join and count non-null IDs.

```sql
FROM Customers c LEFT JOIN Orders o ON o.CustomerId=c.Id AND o.Paid=1
```

Regression check — include one unpaid customer and expect a zero count.

## transactions-incident-01

Insert a unique operation receipt and debit inside one transaction, returning the stored result on replay.

```sql
INSERT INTO Receipts(OperationId) VALUES (@op);
```

Regression check — drop the first response and verify a single balance change.

## redis-incident-01

Compare the unique owner token inside one Lua script and fence stale writes at the destination.

```text
if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('DEL',KEYS[1]) end return 0
```

Regression check — expire A, acquire B and verify A cannot release B.

## microservices-incident-01

Persist saga state and schedule an idempotent release on confirmed rejection.

```text
if payment.rejected: enqueue_once(order.id,"release")
```

Regression check — replay a rejection and verify one release.

## messaging-incident-01

Persist an outbox record alongside the order and dispatch with an idempotent consumer.

```csharp
db.Outbox.Add(Paid(order)); await db.SaveChangesAsync(ct);
```

Regression check — restart after commit and observe one shipment.

## orleans-incident-01

Await durable state persistence before confirming and handle failed writes by reloading.

```text
state.State.Seats--; await state.WriteStateAsync(); return true;
```

Regression check — reactivate after success and check remaining seats.

## graphql-incident-01

Batch keys per request and enforce authorization in the batch query.

```csharp
return await customers.LoadAsync(order.CustomerId, ct);
```

Regression check — load 100 orders sharing three customers and inspect query count.

## frontend-incident-01

Commit only the latest generation.

```text
const mine=++generation; const data=await search(q); if(mine===generation) results=data;
```

Regression check — complete request B before A.

## azure-incident-01

Mark the storage reference as slot-specific and isolate permissions.

```text
{"name":"Storage","slotSetting":true}
```

Regression check — swap staging and verify each slot writes to its original test container.

## aws-incident-01

Renew visibility while progressing and deduplicate by export ID.

```text
sqs.change_message_visibility(QueueUrl=url,ReceiptHandle=handle,VisibilityTimeout=120)
```

Regression check — simulate a slow export and a worker crash.

## docker-incident-01

Use exec form to make the process receive container signals directly.

```text
ENTRYPOINT ["dotnet","Api.dll"]
```

Regression check — stop the container and verify the shutdown hook.

## kubernetes-incident-01

Separate readiness from local liveness checks.

```text
livenessProbe: {httpGet: {path: /live, port: 8080}}
```

Regression check — disconnect the database and check readiness fails without restart storms.

## devops-incident-01

Record the content digest in the release manifest and redeploy that digest.

```text
docker pull "registry/api@$PREVIOUS_DIGEST"
```

Regression check — move latest and confirm rollback uses the original digest.

## security-incident-01

Invalidate the security stamp on role changes and validate it against current server state before authorization.

```csharp
if (!await stamps.IsCurrentAsync(context.Principal)) context.RejectPrincipal();
```

Regression check — replay the pre-demotion cookie against an admin action.

## appsec-incident-01

Load the account by authenticated claim and copy only allowed profile fields.

```csharp
var account = await accounts.CurrentAsync(User); account.DisplayName = dto.DisplayName;
```

Regression check — submit an extra role field and verify membership is unchanged.

## observability-incident-01

Use bounded operation labels and correlate individual calls through traces.

```text
counter.Add(1, new KeyValuePair<string,object?>("operation", "export"));
```

Regression check — send 1000 unique users and check series count stays flat.

## testing-incident-01

Inject TimeProvider and freeze the instant in the test.

```csharp
var today = clock.GetUtcNow().UtcDateTime.Date;
```

Regression check — advance a fake clock one second across midnight.

## architecture-incident-01

Return a domain event and dispatch through an adapter after durable commit.

```text
events.append(ReceiptRequested(order.id))
```

Regression check — exercise the decision with no network.

## ddd-incident-01

Enforce positive quantity and available capacity before mutation.

```text
if not 0 < requested <= available: raise ValueError()
```

Regression check — try negative and excessive quantities and verify unchanged state.

## system-design-incident-01

Use a unique key and retry collisions with a bounded attempt budget.

```text
if not insert_unique(code,target): retry_with_new_code()
```

Regression check — force a repeated code and preserve the original link.

## performance-incident-01

Stream lines into a buffered writer.

```text
foreach (var r in rows) await writer.WriteAsync(r.Line);
```

Regression check — double the rows and compare allocations and exact output.

## resilience-incident-01

Choose one retry owner with jitter, transient filtering and an overall deadline.

```csharp
await pipeline.ExecuteAsync(token => SendAsync(token), ct);
```

Regression check — simulate persistent 503s and count bounded attempts.

## background-incident-01

Await the work within a fresh scope per batch.

```csharp
await using var scope = factory.CreateAsyncScope(); await Process(scope);
```

Regression check — pause the query and verify disposal follows completion.

## legacy-incident-01

Choose one authoritative writer and replicate committed operations by stable ID.

```text
replica.upsert(tx.id,tx.version,tx.data)
```

Regression check — interrupt replication and reconcile IDs and totals.

## enterprise-incident-01

Version the external money contract and include currency and agreed minor units.

```text
send({"minor":1299,"currency":"USD","version":2})
```

Regression check — round-trip 12.99 USD through both adapters.

## ai-incident-01

Retrieve approved policy passages and abstain when evidence is insufficient.

```text
answer = grounded(question, hits) if verified(hits) else escalate()
```

Regression check — ask about a discontinued policy and check citations.

## iis-incident-01

Generate a local URL relative to the application base.

```csharp
return LocalRedirect("~/login");
```

Regression check — host under /portal and check the Location header.

## leadership-incident-01

Name the release owner, gather dissent and agree measurable stop conditions before rollout.

```text
ship = owner_approved and rollback_tested and error_budget_ok
```

Regression check — rehearse a failed rollback and document who pauses the release.

## comparisons-incident-01

Give each business capability its own durable subscription.

```text
subscribe("paid","billing"); subscribe("paid","shipping")
```

Regression check — publish one event and verify both independently acknowledge.

## scenarios-incident-01

Deploy a version-aware consumer before enabling new producers.

```text
decoders[message.version](message.body)
```

Regression check — replay mixed versions with the rollback candidate.

## modern-dotnet-incident-01

Keep one awaited loop and dispose the timer on shutdown.

```csharp
using var timer = new PeriodicTimer(TimeSpan.FromSeconds(1)); while (await timer.WaitForNextTickAsync(ct)) await Run();
```

Regression check — block one iteration across two ticks and track peak concurrency.

## data-stores-incident-01

Read from the primary until a replica has caught up to the commit marker.

```text
source = replica if applied >= commit else primary
```

Regression check — hold replication and verify the writer sees the new order.

## behavioral-incident-01

Facilitate a factual timeline and assign preventive work with owners and dates.

```text
actions.append(("add contract test",owner,due_date))
```

Regression check — replay the incident fixture in CI and report the outcome at the next review.

## lld-coding-incident-01

Use a queue for single-consumer FIFO work.

```csharp
var job = queue.Dequeue();
```

Regression check — drain a large queue and assert insertion order.

## rapid-fire-incident-01

Make absence explicit.

```text
int? match = ids.Where(x => x == target).Cast<int?>().FirstOrDefault();
```

Regression check — compare a missing target with a real zero.
