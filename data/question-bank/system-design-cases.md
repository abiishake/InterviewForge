# TOPIC --- Messaging, Feeds and Collaboration
**topic_id:** `sdc-social`
**priority:** `Core`

## sdc-social-001 --- Design a chat application such as WhatsApp or Slack.

**question_id:** `sdc-social-001`\
**topic_id:** `sdc-social`\
**difficulty:** `Senior / Lead`\
**question_type:** `Design / Scenario`

**Question**

Design a chat application such as WhatsApp or Slack.

**Answer**

**Architecture — Conversation delivery**

```architecture
Sender > Socket gateway > Chat service > Message log
Message log > Fan-out queue > Recipient gateway > Device
Fan-out queue > Push notifier > Push provider > Device
Device > Read receipt API > Read cursor store
```

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Clarify first:** one-to-one and group chat, delivery and read receipts, history on several devices, maximum group size. Assume 10 million daily users sending 40 messages each.

**Estimate:** 400 million messages a day is about 4,600 per second on average and roughly 15,000 at peak. At 200 bytes each, that is about 80 GB a day before replication and indexes. Connections are the harder number: 3 million concurrent sockets at 50,000 per server needs about 60 gateway servers.

**Design**

1. Clients hold a WebSocket to a **gateway**. A session registry (Redis) maps each user and device to a gateway.
2. Send: the gateway passes the message to the chat service, which **stores it first** and then acknowledges the sender ("sent").
3. A queue fans out to recipients. Online devices get a push through their gateway, and offline devices get a mobile notification.
4. Messages are partitioned by `ConversationId` and sorted by a sequence number, so loading recent history reads one partition.

**The hard part: ordering and duplicates.** Clocks on phones are wrong, so the server assigns a sequence **per conversation**. A global order is unnecessary and expensive. The client creates a `ClientMessageId`, so a retry after a lost acknowledgement does not create a second message. On reconnect a device sends its last sequence and receives the gap.

**Trade-offs:** small groups are copied to each member's inbox (fast reads). Very large channels store once and are read on demand. Presence is approximate: use heartbeats with an expiry, and publish changes only to people who are looking.

**Failure:** if a gateway dies, clients reconnect with random delay to avoid a stampede. Nothing is lost, because messages were stored before they were acknowledged.

**Real-world example** — assigning the sequence and rejecting duplicates in one transaction.

```sql
CREATE TABLE Conversation (Id BIGINT PRIMARY KEY, LastSeq BIGINT NOT NULL DEFAULT 0);
CREATE TABLE Message (
    ConversationId  BIGINT NOT NULL,
    Seq             BIGINT NOT NULL,
    SenderId        BIGINT NOT NULL,
    ClientMessageId UNIQUEIDENTIFIER NOT NULL,
    Body            NVARCHAR(4000) NOT NULL,
    CONSTRAINT PK_Message PRIMARY KEY (ConversationId, Seq),
    CONSTRAINT UQ_Message_Client UNIQUE (ConversationId, SenderId, ClientMessageId)  -- a retry fails here
);
GO
CREATE PROCEDURE SendMessage @ConversationId BIGINT, @SenderId BIGINT, @ClientMessageId UNIQUEIDENTIFIER, @Body NVARCHAR(4000)
AS
BEGIN
    SET XACT_ABORT ON;
    BEGIN TRAN;
    DECLARE @Seq BIGINT;
    -- The row lock serialises one conversation only. Other conversations are not affected.
    UPDATE Conversation SET @Seq = LastSeq = LastSeq + 1 WHERE Id = @ConversationId;
    INSERT Message VALUES (@ConversationId, @Seq, @SenderId, @ClientMessageId, @Body);
    COMMIT;
    SELECT @Seq AS Seq;
END
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `system design, chat, WebSocket, message ordering, delivery, presence`

**Follow-ups:**

-   How would you support end-to-end encryption, and which features does it make harder?
-   How does a device that was offline for a month catch up?
-   How would you deploy new gateway servers without dropping every connection at once?

## sdc-social-002 --- Design a social news feed.

**question_id:** `sdc-social-002`\
**topic_id:** `sdc-social`\
**difficulty:** `Senior / Lead`\
**question_type:** `Design / Scenario`

**Question**

Design a social news feed.

**Answer**

**Architecture — Feed ranking**

```architecture
Author > Post store > Fan-out workers > Inbox index
Inbox index > Visibility filter > Ranker > Reader
```

**Design constraint** — Store post IDs in the inbox. Recheck visibility on read so a cached fan-out cannot become an authorization decision.

**Clarify first:** following rather than mutual friends, newest first or ranked, media included, how fresh it must be. Assume 50 million daily users who open the feed 10 times a day, and 10 million new posts a day.

**Estimate:** 500 million feed reads a day is about 5,800 per second. Posts arrive at about 115 per second. Reads beat writes by roughly 50 to 1, so do work at write time. With an average of 200 followers, fan-out means about 23,000 inserts per second.

**Design**

- **Post service** stores the post and publishes `PostCreated`.
- **Fan-out workers** add the post id to each follower's timeline: a Redis sorted set holding only ids, trimmed to about 800.
- **Feed service** reads ids from the timeline, loads the posts and authors in one batch from a cache, filters blocked or deleted content, then ranks.
- Media is uploaded directly to object storage and served by a CDN.

**The hard part: celebrities.** One post by an account with 50 million followers would mean 50 million writes. Use a **hybrid**: push for normal accounts, and for accounts above a threshold (say 100,000 followers) store nothing. At read time merge the timeline with recent posts from the few celebrities the reader follows.

**Trade-offs**

| | Fan-out on write | Fan-out on read |
|---|---|---|
| Read cost | Very low | High, merges many authors |
| Write cost | High for popular authors | Low |
| Wasted work | Yes, for inactive users | None |

Skip fan-out for users who have been inactive for a month, and rebuild their timeline when they return. Use a **cursor** rather than page numbers, because new posts shift every page.

**Real-world example** — merging a precomputed timeline with celebrity posts, using a cursor.

```csharp
var timeline = new List<Post> { new(105, "ana"), new(101, "ben"), new(98, "ana") };        // pushed at write time
var celebrity = new List<Post> { new(104, "star"), new(99, "star") };                      // pulled at read time

var page1 = Feed.Read(timeline, [celebrity], before: long.MaxValue, take: 3);
var page2 = Feed.Read(timeline, [celebrity], before: page1[^1].Id, take: 3);
Console.WriteLine(string.Join(", ", page1.Select(p => $"{p.Id}:{p.Author}")));
Console.WriteLine(string.Join(", ", page2.Select(p => $"{p.Id}:{p.Author}")));

record Post(long Id, string Author);   // ids are time-ordered, so a higher id is newer

static class Feed
{
    public static List<Post> Read(IEnumerable<Post> pushed, IEnumerable<IEnumerable<Post>> pulled, long before, int take) =>
        pulled.Append(pushed)
              .SelectMany(source => source.Where(p => p.Id < before).Take(take))   // each source is already newest first
              .DistinctBy(p => p.Id)
              .OrderByDescending(p => p.Id)
              .Take(take)
              .ToList();
}
```

```text
105:ana, 104:star, 101:ben
99:star, 98:ana
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `system design, news feed, fan-out, caching, celebrity problem, pagination`

**Follow-ups:**

-   What happens to timelines when a user unfollows someone or deletes a post?
-   How would you add ranking without making each read slow?
-   How do you choose the celebrity threshold?

## sdc-social-003 --- Design a collaborative document editor such as Google Docs.

**question_id:** `sdc-social-003`\
**topic_id:** `sdc-social`\
**difficulty:** `Senior / Lead`\
**question_type:** `Design / Scenario`

**Question**

Design a collaborative document editor such as Google Docs.

**Answer**

**Architecture — Collaborative editing**

```architecture
Editor > Session server > Operation log > Snapshot builder
Operation log > Broadcast hub > Peer editors
```

**Design constraint** — Track a durable edit position separately from transient presence. Losing a cursor update is acceptable while losing an acknowledged edit is not.

**Clarify first:** plain or rich text, number of people editing at once, offline editing, history, comments. Assume up to 50 simultaneous editors per document, with remote edits visible within 200 ms.

**The hard part comes first: conflicting edits.** Two people type at the same time, so positions sent by one are wrong for the other. Locking the document removes the point of the product, and last-write-wins loses text.

| | Operational transformation (OT) | CRDT |
|---|---|---|
| Idea | A server orders operations and shifts their positions | Every character has a unique id, so merges give the same result in any order |
| Server | Needs one ordering point per document | Can work peer to peer |
| Offline | Harder | Natural |
| Cost | Transform rules are hard to get right | Extra metadata per character |

For an online-first product with a server, OT is reasonable. For offline-first, use an existing CRDT library such as Yjs. In an interview, choose one and defend it. In production, use a library rather than writing your own.

**Design**

1. Clients connect over WebSocket. Consistent hashing routes **all editors of one document to the same server**, which orders the operations. An Orleans grain per document fits this well in .NET.
2. Clients apply their own edits immediately and send them with the **revision** they were based on.
3. The server transforms each one against newer operations, appends it to an operation log and broadcasts it.
4. A snapshot is saved every few hundred operations. Opening a document loads the snapshot and replays the rest.

Cursors and presence are temporary. Send them on a separate channel and do not store them.

**Failure:** if the server dies, another loads the snapshot and log. Clients resend unacknowledged operations, and operation ids remove duplicates.

**Real-world example** — the core of OT for two simultaneous inserts.

```csharp
const string start = "cat";
var a = new Insert(0, "the ", Site: 1);   // Ana types at the start
var b = new Insert(3, "s", Site: 2);      // Ben types at the end, at the same moment

// Each side applies its own edit first, then the other edit transformed against it.
string ana = b.After(a).Apply(a.Apply(start));
string ben = a.After(b).Apply(b.Apply(start));
Console.WriteLine($"{ana} | {ben} | same: {ana == ben}");

record Insert(int Position, string Text, int Site)
{
    public string Apply(string document) => document.Insert(Position, Text);

    // Shift right when the other insert landed before this one. The site id breaks ties the same way everywhere.
    public Insert After(Insert other) =>
        other.Position < Position || (other.Position == Position && other.Site < Site)
            ? this with { Position = Position + other.Text.Length }
            : this;
}
```

```text
the cats | the cats | same: True
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `system design, real-time collaboration, operational transformation, CRDT, WebSocket, versioning`

**Follow-ups:**

-   How does undo work when other people have edited since?
-   How would you check permissions when access is removed during a session?
-   How would you test that all clients end up with the same document?


## sdc-social-incident-01 --- A blocked author remains visible in cached feeds

**question_id:** `sdc-social-incident-01`\
**topic_id:** `sdc-social`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A blocked author remains visible in cached feeds. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```csharp
return cache[user]
```

**Answer**

**What happens.** Feeds are precomputed and cached per user as a list of post IDs. When the user blocks an author, the cached feed still contains that author's posts until it expires, so the user keeps seeing content from someone they just blocked. For a block (often a safety feature) that delay is unacceptable.

**Safer design.** Two layers. At serving time, filter the cached IDs against the *current* relationship state (`visible(user, post)` checks blocks, mutes, deletions and privacy changes) before returning them. That check is cheap if block lists are cached per user and invalidated on change. Also, on a block event, invalidate or rebuild the affected user's cached feed pages so the stored data catches up. Filtering may leave a short page, so fetch a little extra to fill it.

**Failure path to test.** Build a feed containing author X's post, block X, and request the feed immediately without waiting for expiry. Assert X's post is absent. Also unblock and assert it can return.

**Real-world example** — corrected fragment

```csharp
return [p for p in cache[user] if visible(user,p)]
```

**Regression check** — Block after cache fill and request the same page. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `Messaging, Feeds and Collaboration, scenario, cached, feeds`

**Follow-ups:**

- What changes if the author is unblocked minutes later?
- What would the caller observe during partial failure?

# TOPIC --- Payments, Webhooks and Scheduling
**topic_id:** `sdc-money`
**priority:** `Core`

## sdc-money-001 --- Design a payment ledger or digital wallet.

**question_id:** `sdc-money-001`\
**topic_id:** `sdc-money`\
**difficulty:** `Senior / Lead`\
**question_type:** `Design / Scenario`

**Question**

Design a payment ledger or digital wallet.

**Answer**

**Architecture — Ledger reconciliation**

```architecture
Payment command > Ledger service > Balanced journal
Balanced journal > Projection worker > Balance view
```

**Design constraint** — Treat a displayed balance as a projection with a journal watermark. Enforce spending decisions against authoritative state within the posting transaction.

**Clarify first:** top up, transfer and withdraw, which currencies, external card processor or bank, audit rules. Correctness beats speed here. State that early.

**Principles**

- **Double entry:** every movement has at least two entries that add up to zero. Money is never created or lost inside the system.
- **Append only:** entries are never updated or deleted. A refund is a new, opposite transaction.
- **Integers:** store minor units (cents) as `BIGINT`, with a currency code. Never use floating point.
- **Idempotency:** each request has a key with a unique constraint.

**Design**

1. The API receives a transfer with an idempotency key.
2. One database transaction locks the accounts **in a fixed order**, checks the balance, writes the entries and updates a cached balance.
3. An **outbox** row is written in the same transaction and later published for receipts and analytics.
4. For external processors, record `Pending` **before** calling them, then complete or fail it from the response or webhook. A timeout means "unknown", never "failed": query the processor using the same key.

**The hard part is agreeing with the outside world.** A daily **reconciliation** job compares the ledger with the processor's settlement file and raises every difference. A second job checks that all entries sum to zero and that cached balances match their entries.

**Scaling:** partition by account. A hot account, such as a merchant receiving thousands of payments a second, can be split into sub-accounts whose balances are added together. Transfers across shards need a saga with a clearing account.

**Real-world example** — a transfer that cannot overdraw, run twice or lose money.

```sql
CREATE TABLE Account (Id INT PRIMARY KEY, Balance BIGINT NOT NULL CHECK (Balance >= 0));      -- minor units
CREATE TABLE LedgerTx (Id BIGINT IDENTITY PRIMARY KEY, IdempotencyKey UNIQUEIDENTIFIER NOT NULL UNIQUE, CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME());
CREATE TABLE LedgerEntry (TxId BIGINT NOT NULL REFERENCES LedgerTx(Id), AccountId INT NOT NULL REFERENCES Account(Id), Amount BIGINT NOT NULL,
                          PRIMARY KEY (TxId, AccountId));
GO
CREATE PROCEDURE Transfer @From INT, @To INT, @Amount BIGINT, @Key UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    IF @Amount <= 0 OR @From = @To THROW 50001, 'Invalid transfer', 1;
    BEGIN TRAN;
    -- Both rows in one statement. Either the whole transfer is applied or the CHECK constraint rejects it.
    INSERT LedgerTx (IdempotencyKey) VALUES (@Key);               -- a repeated key fails before any money moves
    DECLARE @Tx BIGINT = SCOPE_IDENTITY();
    UPDATE Account SET Balance += CASE WHEN Id = @From THEN -@Amount ELSE @Amount END WHERE Id IN (@From, @To);
    IF @@ROWCOUNT <> 2 THROW 50002, 'Unknown account', 1;
    INSERT LedgerEntry VALUES (@Tx, @From, -@Amount), (@Tx, @To, @Amount);
    COMMIT;
END
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `system design, ledger, double entry, idempotency, reconciliation, consistency`

**Follow-ups:**

-   What should the API return when the same idempotency key arrives again?
-   How would you support several currencies and exchange rates?
-   The reconciliation job finds a difference of one cent. What happens next?

## sdc-money-002 --- Design a system that delivers webhooks to customers reliably.

**question_id:** `sdc-money-002`\
**topic_id:** `sdc-money`\
**difficulty:** `Senior / Lead`\
**question_type:** `Design / Scenario`

**Question**

Design a system that delivers webhooks to customers reliably.

**Answer**

**Architecture — Webhook operations**

```architecture
Domain transaction > Outbox > Delivery queue > HTTP worker
HTTP worker > Attempt history > Retry scheduler > Delivery queue
```

**Design constraint** — Persist the destination revision with each attempt. A retry must follow an explicit policy if ownership or credentials have changed.

**Clarify first:** how many customers and events, how long to retry, whether order matters, whether customers can replay. Promise **at-least-once** delivery and say so in the documentation. Exactly once is not possible over HTTP, because a lost response looks the same as a lost request.

**Design**

1. Business services write events through an **outbox**, so an event exists if and only if the change was committed.
2. A dispatcher creates one **delivery** per event and subscribed endpoint.
3. Workers send an HTTP POST with a short timeout (about 10 seconds). Any 2xx means delivered.
4. On failure, retry with exponential backoff and jitter: for example 1 minute, 5 minutes, 30 minutes, 2 hours, then every 6 hours for 3 days. After that, mark it dead, notify the customer and offer a replay button.

**The hard part: one slow customer must not delay the others.** If everyone shares a queue, a customer whose server times out will occupy every worker. Limit concurrency per endpoint, and after repeated failures open a circuit breaker and move that endpoint to a slower queue.

**Security**

- Sign the timestamp and body with HMAC-SHA256 and a secret per endpoint. The timestamp limits replay.
- Customer URLs are untrusted. Block private and link-local addresses **after DNS resolution**, and do not follow redirects, or the sender becomes an SSRF tool.
- Support two active secrets so customers can rotate without downtime.

**For customers:** include a unique event id so they can ignore duplicates, a version, and a page that shows each attempt with its status code.

**Real-world example** — signing, and verifying in constant time.

```csharp
using System.Security.Cryptography;
using System.Text;

var secret = "whsec_demo"; var body = """{"id":"evt_42","type":"invoice.paid"}""";
long now = 1_760_000_000;
string signature = WebhookSignature.Sign(secret, now, body);

Console.WriteLine(WebhookSignature.Verify(secret, now, body, signature, now + 30));          // genuine
Console.WriteLine(WebhookSignature.Verify(secret, now, body + " ", signature, now + 30));    // body changed
Console.WriteLine(WebhookSignature.Verify(secret, now, body, signature, now + 3600));        // replayed an hour later

static class WebhookSignature
{
    public static string Sign(string secret, long unixTime, string body) =>
        Convert.ToHexString(HMACSHA256.HashData(Encoding.UTF8.GetBytes(secret), Encoding.UTF8.GetBytes($"{unixTime}.{body}")));

    public static bool Verify(string secret, long unixTime, string body, string signature, long nowUnix, int toleranceSeconds = 300) =>
        Math.Abs(nowUnix - unixTime) <= toleranceSeconds &&
        CryptographicOperations.FixedTimeEquals(                       // == would leak how many characters matched
            Encoding.ASCII.GetBytes(Sign(secret, unixTime, body)), Encoding.ASCII.GetBytes(signature));
}
```

```text
True
False
False
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `system design, webhooks, retries, HMAC, dead letter, idempotency, SSRF`

**Follow-ups:**

-   What would you change if a customer needs events in order?
-   How do you replay 2 million failed deliveries without overwhelming the customer?
-   Which metrics tell you that the system is healthy?

## sdc-money-003 --- Design a distributed job scheduler.

**question_id:** `sdc-money-003`\
**topic_id:** `sdc-money`\
**difficulty:** `Senior / Lead`\
**question_type:** `Design / Scenario`

**Question**

Design a distributed job scheduler.

**Answer**

**Architecture — Scheduler recovery**

```architecture
Schedule store > Due scan > Run queue > Worker
Worker > Run history > Reconciler > Run queue
```

**Design constraint** — Separate a recurring definition from its individual executions. Retrying a run should retain the scheduled occurrence identity.

**Clarify first:** one-off and recurring jobs, how precise the timing must be, job duration, what to do about missed runs. Assume 10 million scheduled jobs, 2,000 starting per second at peak, accurate to a few seconds.

**First say whether to build it.** Hangfire, Quartz.NET, Azure Functions timers or Temporal cover most needs. Build only when scale, isolation between customers or workflow rules demand it.

**Design**

- **API and store:** `Job` (schedule, time zone, payload, retry policy) and `JobRun` (one row per execution, for history).
- **Scheduler:** polls for jobs due in the next few seconds, using an index on `NextRunAt`. It claims a batch, pushes work to a queue and calculates the next run. Split jobs into shards so several schedulers work in parallel.
- **Workers:** take from the queue, run the job and report the result. They scale on queue length, separately from the scheduler.

**The hard part: running once when machines fail.** A worker may pause or crash halfway, and nobody can tell which. So:

1. A claim is a **lease** with an expiry, which the worker extends with a heartbeat.
2. If it expires, another worker may start the same job. Delivery is therefore **at least once**, and handlers must be idempotent.
3. A worker that wakes up after its lease expired must not overwrite newer results. Give each claim an increasing **fencing token**, and reject writes that carry an old one.

**Details that earn points**

- **Missed runs** after an outage: run once, run all or skip. Make it a setting per job.
- **Daylight saving:** 02:30 happens twice or not at all. Store the time zone id, not only an offset.
- **Midnight peaks:** everyone schedules at 00:00, so add a little jitter.

**Real-world example** — claiming due jobs with a lease and a fencing token.

```sql
CREATE TABLE Job (
    Id INT PRIMARY KEY, Payload NVARCHAR(200) NOT NULL, NextRunAt DATETIME2 NOT NULL,
    LeaseOwner SYSNAME NULL, LeaseUntil DATETIME2 NULL, FencingToken BIGINT NOT NULL DEFAULT 0,
    INDEX IX_Job_Due (NextRunAt));
GO
CREATE PROCEDURE ClaimJobs @Worker SYSNAME, @Batch INT AS
    UPDATE TOP (@Batch) j
    SET LeaseOwner = @Worker, LeaseUntil = DATEADD(SECOND, 60, SYSUTCDATETIME()), FencingToken += 1
    OUTPUT inserted.Id, inserted.Payload, inserted.FencingToken
    FROM Job j WITH (ROWLOCK, READPAST, UPDLOCK)                       -- skip rows another scheduler is claiming
    WHERE NextRunAt <= SYSUTCDATETIME() AND (LeaseUntil IS NULL OR LeaseUntil < SYSUTCDATETIME());
GO
CREATE PROCEDURE CompleteJob @Id INT, @Token BIGINT, @Next DATETIME2 AS
    UPDATE Job SET LeaseOwner = NULL, LeaseUntil = NULL, NextRunAt = @Next
    WHERE Id = @Id AND FencingToken = @Token;                          -- 0 rows: the lease was lost, discard the result
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `system design, scheduler, cron, lease, fencing token, idempotency, at-least-once`

**Follow-ups:**

-   How would you support jobs that depend on other jobs?
-   How do you stop one customer's jobs from starving everyone else's?
-   What happens if a worker's clock is five minutes wrong?


## sdc-money-incident-01 --- A refund race exceeds the captured amount

**question_id:** `sdc-money-incident-01`\
**topic_id:** `sdc-money`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A refund race exceeds the captured amount. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
if amount<=remaining: refund(amount)
```

**Answer**

**What happens.** A payment of 100 has 30 refundable remaining. Two refund requests of 30 arrive at once. Both read "remaining = 30", both pass the check, both call the payment provider, and the customer gets 60 back. The check and the action aren't atomic, so concurrent requests see the same state.

**Safer design.** Reserve refund capacity atomically *before* calling the provider: `UPDATE payments SET refunded = refunded + @amt WHERE id = @id AND refunded + @amt <= captured`, and proceed only if one row was updated. Record the refund with a unique idempotency key and pass the same key to the provider, so a retry doesn't refund twice. If the provider call times out, mark the refund "uncertain" and reconcile with the provider rather than releasing the reservation or retrying blindly.

**Failure path to test.** Send two concurrent refunds that each fit but together exceed the remaining amount. Assert exactly one succeeds and the refunded total never exceeds the captured amount. Repeat a request with the same idempotency key and assert a single provider call.

**Real-world example** — corrected fragment

```text
reserve_refund_once(payment,idempotency_key,amount)
```

**Regression check** — Race two refunds of 70 against a capture of 100. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `Payments, Webhooks and Scheduling, scenario, captured, amount`

**Follow-ups:**

- What changes if a provider times out after accepting the refund?
- What would the caller observe during partial failure?

# TOPIC --- Storage, Media and Search
**topic_id:** `sdc-storage`
**priority:** `Core`

## sdc-storage-001 --- Design a file storage and sync service such as Dropbox.

**question_id:** `sdc-storage-001`\
**topic_id:** `sdc-storage`\
**difficulty:** `Senior / Lead`\
**question_type:** `Design / Scenario`

**Question**

Design a file storage and sync service such as Dropbox.

**Answer**

**Architecture — File synchronization**

```architecture
Client > Chunk upload > Object store
Client > Manifest service > Revision store > Change stream
```

**Design constraint** — Publish a manifest only after every referenced chunk is durable. Garbage collection must respect in-progress uploads and retained historical versions.

**Clarify first:** file size limit, number of devices, sharing, version history, offline edits. Assume 50 million users with 10 GB each, which is 500 PB before deduplication. That rules out storing files in a database.

**Separate the two kinds of data**

- **Content:** files are split into chunks of about 4 MB, named by their SHA-256 hash and kept in object storage.
- **Metadata:** file name, folder, version and the ordered list of chunk hashes, in a relational database partitioned by user.

**Upload**

1. The client hashes its chunks and sends the list to the metadata service.
2. The service replies with the hashes it does **not** have for this user.
3. The client uploads only those, directly to object storage using short-lived signed URLs, so bytes never pass through your API.
4. The client commits a new version. The commit succeeds only if the file is still at the version the client started from.

**Sync:** each user has an increasing change number. Devices hold a long poll or WebSocket that only says "something changed", then ask for changes after their last number. A missed notification is harmless.

**The hard part: conflicts.** Two devices edit the same file offline. The second commit fails the version check, and the service keeps both by saving a "conflicted copy". Losing a user's work silently is worse than asking them to choose.

**Trade-offs:** fixed-size chunks are simple, but inserting one byte at the start changes every later chunk. Content-defined chunking avoids that for more CPU. Deduplicating **across** users saves space, but it can reveal whether someone else already stored a file, so many systems limit it to one account.

**Clean-up:** a chunk may belong to many versions. Delete unreferenced chunks with a background job and a delay, so an upload in progress is not broken.

**Real-world example** — finding which chunks need uploading after an edit.

```csharp
using System.Security.Cryptography;

byte[] original = new byte[12]; Random.Shared.NextBytes(original);
byte[] edited = [.. original]; edited[5] ^= 0xFF;                    // one byte changes in the second chunk

var stored = Chunker.Hash(original).ToHashSet();                     // what the server already has
var wanted = Chunker.Hash(edited);
var missing = wanted.Select((hash, i) => (hash, i)).Where(x => !stored.Contains(x.hash)).ToList();
Console.WriteLine($"{wanted.Count} chunks, upload {missing.Count}: index {missing[0].i}");

static class Chunker
{
    const int Size = 4;                                              // 4 bytes for the demo, about 4 MB in reality
    public static List<string> Hash(byte[] file) =>
        file.Chunk(Size).Select(chunk => Convert.ToHexString(SHA256.HashData(chunk))).ToList();
}
```

```text
3 chunks, upload 1: index 1
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `system design, file sync, chunking, deduplication, object storage, conflict`

**Follow-ups:**

-   How would you share a folder with another user?
-   How does the design change if files are encrypted on the client?
-   How do you resume a 20 GB upload after the network drops?

## sdc-storage-002 --- Design a video upload and streaming platform such as YouTube.

**question_id:** `sdc-storage-002`\
**topic_id:** `sdc-storage`\
**difficulty:** `Senior / Lead`\
**question_type:** `Design / Scenario`

**Question**

Design a video upload and streaming platform such as YouTube.

**Answer**

**Architecture — Video delivery**

```architecture
Upload > Source bucket > Transcode queue > Rendition store
Rendition store > Manifest publisher > CDN > Player
```

**Design constraint** — Advertise a rendition only when the segments referenced by its manifest are available. A completed encoding job alone cannot prove playback readiness.

**Clarify first:** upload and playback only or also live, maximum length, devices, how soon a video must be available. Assume 100,000 uploads and 50 million views a day, with an average view of 5 minutes at 3 Mbps.

**Estimate:** one view is 3 Mbps x 300 s / 8, about 110 MB. 50 million views is about 5.6 PB a day, or roughly 520 Gbps on average. Delivery cost dominates everything, so the **CDN** is the centre of the design.

**Upload and processing**

1. The client uploads directly to object storage in parts that can be resumed.
2. The "upload complete" event starts a workflow: check the file, split it into segments of a few seconds, **transcode segments in parallel** into several resolutions, create thumbnails, then publish.
3. Each step writes its result under a predictable name, so repeating a step is harmless. A failed segment is retried alone, not the whole film.
4. Publish the low resolutions first, so the video is watchable within a minute or two.

**Playback:** use adaptive streaming (HLS or DASH). The player downloads a playlist, measures its own bandwidth and picks a quality for each segment. Servers stay simple, because they only serve static files.

**The hard part: cost and popularity.** A small share of videos gets most of the views. Keep those in the CDN at every quality. Rarely watched videos stay in cheaper storage with fewer versions. Newer codecs such as AV1 save bandwidth but cost far more CPU to encode, so use them only for popular videos.

**View counts** go through a stream and are added up asynchronously. Approximate and slightly late is fine on the page. Anything used to pay creators needs a separate, deduplicated and audited calculation.

**Private videos:** signed, short-lived URLs or cookies checked by the CDN.

**Real-world example** — an HLS master playlist, which is all the player needs to switch quality.

```text
#EXTM3U
#EXT-X-VERSION:6
#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360,CODECS="avc1.4d401e,mp4a.40.2"
360p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720,CODECS="avc1.4d401f,mp4a.40.2"
720p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080,CODECS="avc1.640028,mp4a.40.2"
1080p/index.m3u8
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `system design, video, transcoding, CDN, adaptive bitrate, HLS, pipeline`

**Follow-ups:**

-   What changes for live streaming?
-   How would you resume playback on another device at the same position?
-   How would you detect copied or forbidden content?

## sdc-storage-003 --- Design search autocomplete.

**question_id:** `sdc-storage-003`\
**topic_id:** `sdc-storage`\
**difficulty:** `Senior`\
**question_type:** `Design / Scenario`

**Question**

Design search autocomplete.

**Answer**

**Architecture — Search suggestions**

```architecture
Catalog > Change stream > Prefix index
Query > Suggestion API > Prefix index > Ranked results
```

**Design constraint** — Normalize on both ingestion and lookup. Preserve original display text and use stable item identifiers when combining aliases.

**Clarify first:** suggestions from popular queries or from a catalogue, how many to show, personalised or not, languages. Assume 5 suggestions, under 100 ms, and 20 million searches a day.

**Estimate:** at about 6 requests per search, that is 120 million requests a day, or 1,400 per second, with peaks near 5,000. Most of them share a small number of short prefixes, which makes caching very effective.

**Design: prepare answers in advance**

1. Search logs flow into a stream. A job counts queries hourly or daily and gives recent ones more weight.
2. A builder calculates the **top 5 for each prefix** and publishes a new, read-only version.
3. The service holds it in memory and answers with one lookup. It then switches to the next version in a single step.
4. The client waits about 150 ms after a key press, cancels outdated requests and caches answers. Responses for popular prefixes are also cached at the CDN for a few minutes.

**The hard part: the cost of short prefixes.** Finding the top 5 under "a" by walking a trie visits a huge subtree. Storing the top 5 **at every node** makes a lookup cost only the length of the prefix, for more memory and a slower build. That is a good trade, because the build runs offline.

**Alternatives:** Elasticsearch or Azure AI Search suggesters are the right choice when results come from a catalogue, need typo tolerance or must respect permissions. A SQL `LIKE 'abc%'` with an index is enough for a few million rows.

**Do not forget:** remove offensive or private queries before publishing, only suggest queries made by many different users, and ignore results that arrive after newer ones. Trends need a second, fast-updating list merged at read time.

**Real-world example** — precomputed top suggestions per prefix.

```csharp
var index = new SuggestionIndex(new() { ["dotnet aspire"] = 50, ["dotnet"] = 90, ["docker"] = 120, ["docker compose"] = 70, ["dog"] = 10 }, top: 3);
Console.WriteLine(string.Join(" | ", index.Suggest("do")));
Console.WriteLine(string.Join(" | ", index.Suggest("DOT")));
Console.WriteLine(index.Suggest("xyz").Count);

sealed class SuggestionIndex
{
    private readonly Dictionary<string, List<string>> _byPrefix = new(StringComparer.OrdinalIgnoreCase);

    public SuggestionIndex(Dictionary<string, int> counts, int top)
    {
        foreach (var (query, _) in counts.OrderByDescending(x => x.Value))      // most popular first, so lists fill in order
            for (int length = 1; length <= query.Length; length++)
            {
                var prefix = query[..length];
                if (!_byPrefix.TryGetValue(prefix, out var list)) _byPrefix[prefix] = list = new(top);
                if (list.Count < top) list.Add(query);
            }
    }

    public IReadOnlyList<string> Suggest(string prefix) => _byPrefix.GetValueOrDefault(prefix) ?? [];   // one lookup
}
```

```text
docker | dotnet | docker compose
dotnet | dotnet aspire
0
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `system design, autocomplete, typeahead, trie, top-k, caching, debounce`

**Follow-ups:**

-   How would you handle spelling mistakes?
-   How would you personalise suggestions without storing a list per user?
-   How do you measure whether the suggestions are good?


## sdc-storage-incident-01 --- Two uploads with the same filename collide

**question_id:** `sdc-storage-incident-01`\
**topic_id:** `sdc-storage`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Two uploads with the same filename collide. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
key = filename
```

**Answer**

**What happens.** Uploads are stored under the file name the user provided. Two users (or two tenants) upload `invoice.pdf`, and the second overwrites the first. One user can then download the other's file, which is both data loss and a data leak. User-supplied names can also contain `../` or characters the storage rejects.

**Safer design.** Generate the storage key yourself: an opaque, unique ID scoped by tenant, such as `{tenant_id}/{uuid}`. Store the original file name, content type, size, owner and tenant as metadata in the database. Downloads look up the record, check that the current user is authorised for it, and then stream the object (or issue a short-lived signed URL). Use create-only writes (`If-None-Match: *`) so an ID collision fails instead of overwriting.

**Failure path to test.** Two tenants upload files with the same name. Assert both files survive with different keys, and that tenant B requesting tenant A's file ID gets 404 (not 403, to avoid confirming it exists).

**Real-world example** — corrected fragment

```text
key = (tenant_id,new_id())
```

**Regression check** — Upload two reports named May and verify separate retrieval. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `Storage, Media and Search, scenario, filename, collide`

**Follow-ups:**

- What changes if two uploads contain identical bytes?
- What would the caller observe during partial failure?

# TOPIC --- Traffic, Location and Telemetry
**topic_id:** `sdc-infra`
**priority:** `Strong`

## sdc-infra-001 --- Design a rate limiter shared by many API servers.

**question_id:** `sdc-infra-001`\
**topic_id:** `sdc-infra`\
**difficulty:** `Senior / Lead`\
**question_type:** `Design / Scenario`

**Question**

Design a rate limiter shared by many API servers.

**Answer**

**Architecture — Quota enforcement**

```architecture
Client > Gateway > Quota check > Service
Quota check > Atomic counter store > Expiry
```

**Design constraint** — Choose a quota key that represents the resource owner. Many independent callers can share an address and one caller can rotate addresses.

**Clarify first:** limit by user, API key or IP address, one limit or several, whether short bursts are allowed, and how exact it must be. Assume 50 servers, 100,000 requests per second, and no more than 2 ms of added latency.

**Where it goes:** at the gateway, before expensive work. ASP.NET Core has rate limiting middleware, but it counts **per process**. With 50 servers, a limit of 100 could become 5,000.

**Choose an algorithm**

| Algorithm | Good | Bad |
|---|---|---|
| Fixed window | One counter, very simple | Allows double the limit around the window edge |
| Sliding log | Exact | Stores every request |
| Sliding window counter | Small and close to exact | Assumes even traffic in the last window |
| **Token bucket** | Small, allows controlled bursts | Two settings to explain |

**The hard part: the race between reading and writing.** Two servers both read "1 token left" and both accept. Do the check and the update **atomically in Redis** with a Lua script, and use the Redis clock so that servers with different times agree.

**Scaling:** partition by key across a Redis Cluster. A single very hot key stays on one node, so add a local limit in each server to stop most of the abuse before it reaches Redis. If small errors are acceptable, servers can take tokens in batches of 10 and cut Redis traffic by about 90%.

**When Redis is down:** decide on purpose. **Fail open** with a local limit for normal APIs, since an outage of the limiter should not become an outage of the product. **Fail closed** for login attempts or paid quotas.

**Response:** status 429 with `Retry-After`, so good clients slow down.

**Real-world example** — an atomic token bucket in Redis.

```lua
-- KEYS[1] = "rl:{customer-42}"   ARGV = capacity, refill per second, cost
local capacity, rate, cost = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
local t = redis.call('TIME')                                  -- one clock for every server
local now = tonumber(t[1]) + tonumber(t[2]) / 1000000

local state  = redis.call('HMGET', KEYS[1], 'tokens', 'at')
local tokens = tonumber(state[1]) or capacity
local at     = tonumber(state[2]) or now
tokens = math.min(capacity, tokens + math.max(0, now - at) * rate)

local allowed = tokens >= cost
if allowed then tokens = tokens - cost end
redis.call('HSET', KEYS[1], 'tokens', tostring(tokens), 'at', tostring(now))
redis.call('EXPIRE', KEYS[1], math.ceil(capacity / rate) * 2)  -- idle customers cost no memory

local retryAfter = allowed and 0 or math.ceil((cost - tokens) / rate)
return { allowed and 1 or 0, math.floor(tokens), retryAfter }
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `system design, rate limiting, Redis, token bucket, Lua, distributed, fail open`

**Follow-ups:**

-   How would you apply a limit per second and a limit per day together?
-   How do you roll out a new limit without blocking good customers?
-   How would the design change across three regions?

## sdc-infra-002 --- Design the matching system of a ride-hailing app such as Uber.

**question_id:** `sdc-infra-002`\
**topic_id:** `sdc-infra`\
**difficulty:** `Senior / Lead`\
**question_type:** `Design / Scenario`

**Question**

Design the matching system of a ride-hailing app such as Uber.

**Answer**

**Architecture — Dispatch coordination**

```architecture
Driver updates > Location index > Candidate search
Candidate search > Offer service > Assignment store > Rider
```

**Design constraint** — Treat the proximity index as a hint. Revalidate driver availability when accepting the offer and enforce one active assignment per driver.

**Clarify first:** focus on finding a driver, and leave pricing, payment and maps as separate services. Assume 1 million drivers online, each sending a location every 4 seconds, and 500 ride requests per second.

**Estimate:** 250,000 location updates per second against 500 searches. Almost all of the load is **writing positions that are useless a few seconds later**, so a relational database is the wrong place for them.

**Design**

1. Drivers send their position over a persistent connection to the location service.
2. The latest position is kept **in memory** (Redis or sharded services) with an expiry of about 15 seconds. A driver who stops sending disappears without any clean-up.
3. The full history goes to a stream for trip records and analytics.
4. The matching service finds nearby drivers, asks a routing service for the travel time, ranks them and offers the ride.

**The hard part, 1: "nearby".** Comparing latitude and longitude for a million drivers is too slow. Divide the map into **cells** (geohash, S2 or H3) and keep a set of drivers per cell. A search reads the customer's cell **and its neighbours**, because the nearest driver may be just across a border. Widen the ring if there are too few results. Rank by travel time, not straight-line distance, since a river can make a close driver far away.

**The hard part, 2: one driver, two customers.** Claim the driver atomically with a short expiry (`SET driver:17:offer ride-9 NX EX 15`). Only one matcher succeeds. If the driver declines or does nothing, the claim expires and the next one is tried.

**Trade-offs:** offering each ride immediately is simple. Collecting requests for 2 seconds and matching them together reduces the total waiting time, but makes every customer wait slightly longer.

**Failure:** cities are independent, so partition by city. The trip itself is a state machine in a durable database, because it must survive a restart.

**Real-world example** — searching a cell and its neighbours.

```csharp
var map = new DriverMap(cellDegrees: 0.01);                        // about 1.1 km from north to south
map.Update("near",   52.5199, 13.4101);                           // in the next cell, but very close
map.Update("same",   52.5101, 13.4001);                           // same cell, further away
map.Update("far",    52.6000, 13.6000);
Console.WriteLine(string.Join(", ", map.Nearby(52.5195, 13.4098)));

sealed class DriverMap(double cellDegrees)
{
    private readonly Dictionary<(int, int), Dictionary<string, (double Lat, double Lon)>> _cells = new();
    private readonly Dictionary<string, (int, int)> _driverCell = new();

    private (int X, int Y) Cell(double lat, double lon) => ((int)Math.Floor(lat / cellDegrees), (int)Math.Floor(lon / cellDegrees));

    public void Update(string driver, double lat, double lon)
    {
        var cell = Cell(lat, lon);
        if (_driverCell.TryGetValue(driver, out var old) && old != cell) _cells[old].Remove(driver);
        if (!_cells.TryGetValue(cell, out var drivers)) _cells[cell] = drivers = new();
        drivers[driver] = (lat, lon); _driverCell[driver] = cell;
    }

    public List<string> Nearby(double lat, double lon)
    {
        var (x, y) = Cell(lat, lon);
        var found = new List<(string Driver, double Distance)>();
        for (int dx = -1; dx <= 1; dx++)                           // 9 cells, so borders do not hide anyone
            for (int dy = -1; dy <= 1; dy++)
                if (_cells.TryGetValue((x + dx, y + dy), out var drivers))
                    foreach (var (driver, p) in drivers)
                    {
                        double north = p.Lat - lat, east = (p.Lon - lon) * Math.Cos(lat * Math.PI / 180);
                        found.Add((driver, north * north + east * east));
                    }
        return found.OrderBy(f => f.Distance).Select(f => f.Driver).ToList();
    }
}
```

```text
near, same
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `system design, geospatial, geohash, H3, matching, location updates, concurrency`

**Follow-ups:**

-   How would you handle a stadium where 5,000 people request a ride at once?
-   What should the app show while the customer's connection is lost?
-   How would you estimate demand for dynamic pricing?

## sdc-infra-003 --- Design a metrics and monitoring platform.

**question_id:** `sdc-infra-003`\
**topic_id:** `sdc-infra`\
**difficulty:** `Senior / Lead`\
**question_type:** `Design / Scenario`

**Question**

Design a metrics and monitoring platform.

**Answer**

**Architecture — Telemetry aggregation**

```architecture
Applications > Collector > Partitioned log > Rollups > Time-series store
Dashboard > Query service > Time-series store
```

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Clarify first:** metrics only or also logs and traces, how long to keep data, how fast alerts must fire. Assume 10,000 servers, each sending 500 series every 10 seconds.

**Estimate:** 5 million active series and 500,000 points per second. A raw point is 16 bytes (timestamp and value), which is about 690 GB a day. Time series compress very well: at roughly 1.5 bytes per point it is about 65 GB a day.

**Design**

1. An agent on each server collects and batches metrics. Pulling (Prometheus) makes it obvious when a target is down. Pushing (OpenTelemetry) suits short-lived jobs and closed networks.
2. A queue absorbs spikes, so a slow database does not lose data.
3. Storage nodes are partitioned by series. Recent data is in memory with a write-ahead log, and older data is in compressed, read-only blocks.
4. Keep 10-second data for 2 weeks, 5-minute data for 3 months and hourly data for 2 years.
5. Dashboards and the alerting service use the same query API.

**The hard part, 1: cardinality.** Each combination of labels is a separate series. Adding `user_id` with a million values multiplies everything by a million and can take the system down. Enforce a limit per team, reject dangerous labels at the edge, and send per-user detail to logs or traces.

**The hard part, 2: percentiles do not average.** You cannot combine p99 values from two servers. Store **histograms**, add up their buckets and then calculate the percentile.

**Alerting:** require the condition to hold for a few minutes, group related alerts, and alert on user-visible symptoms. The monitoring system also needs an **independent** check, because it cannot report its own death.

**Trade-off:** choose availability over exactness. Losing a few points is acceptable, but losing visibility during an incident is not.

**Real-world example** — averaging p99 gives the wrong answer, and merging histograms gives the right one.

```csharp
int[] upperBoundMs = [10, 50, 100, 500, 1000];
long[] busy  = [9000, 900, 95, 5, 0];          // 10,000 requests, healthy
long[] quiet = [0, 0, 10, 40, 50];             // 100 requests, in trouble

long[] merged = busy.Zip(quiet, (a, b) => a + b).ToArray();
Console.WriteLine($"p99 busy={P99(busy)} quiet={P99(quiet)}");
Console.WriteLine($"average of p99s={(P99(busy) + P99(quiet)) / 2}  real p99={P99(merged)}");

int P99(long[] buckets)
{
    long rank = (long)Math.Ceiling(buckets.Sum() * 0.99), seen = 0;
    for (int i = 0; i < buckets.Length; i++)
        if ((seen += buckets[i]) >= rank) return upperBoundMs[i];   // upper bound of the bucket holding the 99th percentile
    return upperBoundMs[^1];
}
```

```text
p99 busy=50 quiet=1000
average of p99s=525  real p99=100
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `system design, metrics, time series, cardinality, percentiles, downsampling, alerting`

**Follow-ups:**

-   How would you find which team caused a cardinality explosion?
-   How do you move 2 years of data to a new storage engine?
-   How would you add logs and traces so people can move between all three?

## sdc-infra-incident-01 --- A regional failover leaves two active writers

**question_id:** `sdc-infra-incident-01`\
**topic_id:** `sdc-infra`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A regional failover leaves two active writers. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
if peer_timeout: promote()
```

**Answer**

**What happens.** Each region promotes itself to primary if it can't reach its peer. During a network partition, both regions are healthy but can't see each other, so both promote themselves. Now two writers accept conflicting writes (split brain), and reconciling them later loses data.

**Safer design.** Decide leadership by quorum, not by timeouts alone: a consensus service or lease (etcd, ZooKeeper, a cloud lock, or a third witness region) grants leadership to at most one region, and a region that loses quorum steps down. Each leadership term has an increasing *epoch* number, and storage rejects writes from older epochs (*fencing*: `write_if_current(epoch, change)`), so even a former leader that hasn't noticed it was replaced can't corrupt data.

**Failure path to test.** In a test environment, cut the network between regions (chaos tooling) and assert that only one region accepts writes. Then let the old primary attempt a write with its old epoch and assert it's rejected. Restore the network and assert no conflicting writes exist.

**Real-world example** — corrected fragment

```text
storage.write_if_current(epoch,change)
```

**Regression check** — Partition the old primary and reject its stale writes. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `Traffic, Location and Telemetry, scenario, active, writers`

**Follow-ups:**

- What changes if a quorum cannot be reached?
- What would the caller observe during partial failure?
