# TOPIC --- Conversation delivery
**topic_id:** `case-design-chat`
**priority:** `Strong`

## case-design-chat-001 --- Unread counts rise when an old phone reconnects

**question_id:** `case-design-chat-001`\
**topic_id:** `case-design-chat`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Unread counts rise when an old phone reconnects. In a design review for conversation delivery, what would you change and how would you reproduce the failure?

**Architecture — Conversation delivery**

```architecture
Sender > Socket gateway > Chat service > Message log
Message log > Fan-out queue > Recipient gateway > Device
Fan-out queue > Push notifier > Push provider > Device
Device > Read receipt API > Read cursor store
```

**Answer**

Merge read cursors using the highest acknowledged sequence per user and conversation.

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Reproduce.** Replay a cursor of 18 after 25 and retain 25.

**Real-world example**

```text
Incident    Unread counts rise when an old phone reconnects
Exercise    Replay a cursor of 18 after 25 and retain 25
Design      Merge read cursors using the highest acknowledged sequence per user and conversation
```

**Why the design works and where it can fail** — Taking the maximum makes the cursor a grow-only value, so an old device replaying 18 cannot undo 25, and merges are order-independent. The cost is that a deliberate "mark as unread" can no longer be expressed by moving the cursor back; model it as a separate per-conversation flag. Also reject cursors above the conversation's latest server sequence, or a buggy client can mark future messages as read.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, event-sourcing, architecture`

**Follow-ups:**

- How would you implement "mark as unread" without breaking the max-merge rule?
- Where would you store per-device delivery state versus the per-user read cursor, and why keep them separate?

## case-design-chat-002 --- Push preview leaks a deleted message

**question_id:** `case-design-chat-002`\
**topic_id:** `case-design-chat`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Push preview leaks a deleted message. In a design review for conversation delivery, what would you change and how would you reproduce the failure?

**Architecture — Conversation delivery**

```architecture
Sender > Socket gateway > Chat service > Message log
Message log > Fan-out queue > Recipient gateway > Device
Fan-out queue > Push notifier > Push provider > Device
Device > Read receipt API > Read cursor store
```

**Answer**

Send an opaque wake-up identifier and fetch currently visible content after authentication.

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Reproduce.** Delete a message while the phone is offline and inspect its lock screen.

**Real-world example**

```text
Incident    Push preview leaks a deleted message
Exercise    Delete a message while the phone is offline and inspect its lock screen
Design      Send an opaque wake-up identifier and fetch currently visible content after authentication
```

**Why the design works and where it can fail** — The push payload leaves your control as soon as the push provider accepts it, so anything in it can sit on a lock screen after the message is deleted. An opaque ID costs one authenticated fetch when the notification is opened (or by a notification-service extension), and that fetch can return "message deleted". If product insists on previews, encrypt them with a device key and accept that a delete cannot recall an already-displayed preview.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, event-sourcing, architecture`

**Follow-ups:**

- What does the device show if the authenticated fetch fails because the phone is offline?
- How would you handle a user who has disabled background fetch on their phone?

## case-design-chat-003 --- Rejoining a room exposes messages from a private interval

**question_id:** `case-design-chat-003`\
**topic_id:** `case-design-chat`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Rejoining a room exposes messages from a private interval. In a design review for conversation delivery, what would you change and how would you reproduce the failure?

**Architecture — Conversation delivery**

```architecture
Sender > Socket gateway > Chat service > Message log
Message log > Fan-out queue > Recipient gateway > Device
Fan-out queue > Push notifier > Push provider > Device
Device > Read receipt API > Read cursor store
```

**Answer**

Authorize history against membership intervals using the server sequence at join and leave.

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Reproduce.** Request a page that straddles both boundaries.

**Real-world example**

```text
Incident    Rejoining a room exposes messages from a private interval
Exercise    Request a page that straddles both boundaries
Design      Authorize history against membership intervals using the server sequence at join and leave
```

**Why the design works and where it can fail** — Store membership as intervals of server sequence numbers (joined at 120, left at 340, rejoined at 500) and filter history reads against all intervals, not just current membership. Using timestamps instead of sequences breaks when clocks drift between nodes. Search indexes, push payloads and cached history pages must apply the same filter, otherwise the gap leaks through a side channel.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, event-sourcing, architecture`

**Follow-ups:**

- How do you enforce the same membership rule in a full-text search index?
- What should happen to messages a user posted during an interval they are no longer allowed to read?

## case-design-chat-004 --- Two tenants choose the same room alias

**question_id:** `case-design-chat-004`\
**topic_id:** `case-design-chat`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Two tenants choose the same room alias. In a design review for conversation delivery, what would you change and how would you reproduce the failure?

**Architecture — Conversation delivery**

```architecture
Sender > Socket gateway > Chat service > Message log
Message log > Fan-out queue > Recipient gateway > Device
Fan-out queue > Push notifier > Push provider > Device
Device > Read receipt API > Read cursor store
```

**Answer**

Resolve a room by tenant and stable room key before routing a socket subscription.

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Reproduce.** Join general in two tenants and verify isolated streams.

**Real-world example**

```text
Incident    Two tenants choose the same room alias
Exercise    Join general in two tenants and verify isolated streams
Design      Resolve a room by tenant and stable room key before routing a socket subscription
```

**Why the design works and where it can fail** — Aliases are display names; routing needs an identifier that is unique across tenants, such as (tenant ID, room ID). Resolve the alias once, inside the caller's tenant, and route sockets by the stable key, so two tenants can both own `#general`. Subscriptions keyed only by alias are a cross-tenant data leak, not just a naming bug, so add a test where two tenants use the same alias concurrently.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, event-sourcing, architecture`

**Follow-ups:**

- Where should tenant scoping be enforced: the gateway, the chat service, or both?
- How would you migrate existing subscriptions that were keyed by alias only?

## case-design-chat-005 --- A busy chat hides urgent direct messages on one socket

**question_id:** `case-design-chat-005`\
**topic_id:** `case-design-chat`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A busy chat hides urgent direct messages on one socket. In a design review for conversation delivery, what would you change and how would you reproduce the failure?

**Architecture — Conversation delivery**

```architecture
Sender > Socket gateway > Chat service > Message log
Message log > Fan-out queue > Recipient gateway > Device
Fan-out queue > Push notifier > Push provider > Device
Device > Read receipt API > Read cursor store
```

**Answer**

Schedule bounded queues per conversation with a fair writer and resume cursors.

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Reproduce.** Flood one room and measure delivery time for another.

**Real-world example**

```text
Incident    A busy chat hides urgent direct messages on one socket
Exercise    Flood one room and measure delivery time for another
Design      Schedule bounded queues per conversation with a fair writer and resume cursors
```

**Why the design works and where it can fail** — A single FIFO queue per socket lets a busy group chat starve a direct message (head-of-line blocking). Per-conversation queues with round-robin or weighted fairness bound the delay for any one conversation. Each queue still needs a size limit: when a queue overflows, drop deliveries and let the client resume from its cursor, rather than buffering without limit on the gateway.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, event-sourcing, architecture`

**Follow-ups:**

- What metric shows that fairness is working for direct messages during a busy event?
- What does the client do when the gateway tells it to resume from a cursor instead of streaming?

## case-design-chat-006 --- Old mobile clients crash on a new reaction event

**question_id:** `case-design-chat-006`\
**topic_id:** `case-design-chat`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Old mobile clients crash on a new reaction event. In a design review for conversation delivery, what would you change and how would you reproduce the failure?

**Architecture — Conversation delivery**

```architecture
Sender > Socket gateway > Chat service > Message log
Message log > Fan-out queue > Recipient gateway > Device
Fan-out queue > Push notifier > Push provider > Device
Device > Read receipt API > Read cursor store
```

**Answer**

Version event envelopes and let readers advance past unknown optional records.

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Reproduce.** Replay a reaction between two supported text messages on an older client.

**Real-world example**

```text
Incident    Old mobile clients crash on a new reaction event
Exercise    Replay a reaction between two supported text messages on an older client
Design      Version event envelopes and let readers advance past unknown optional records
```

**Why the design works and where it can fail** — Each envelope carries a type and version, and the client contract says to skip unknown optional types while advancing the cursor. Unknown required changes need a new protocol version that old clients refuse cleanly. Without this rule, one new event type can crash every old app at once and the cursor never moves past it. Test old client builds against new server events in CI.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, event-sourcing, architecture`

**Follow-ups:**

- How would you mark an event type as required versus optional in the envelope?
- How long would you support old mobile protocol versions, and how would you measure that?


## case-design-chat-incident-01 --- Chat messages reverse on different phones

**question_id:** `case-design-chat-incident-01`\
**topic_id:** `case-design-chat`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Chat messages reverse on different phones. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
sorted(messages,key=lambda x:x.client_time)
```

**Answer**

**What happens.** Each phone stamps messages with its own clock, and the clocks disagree, often by seconds or minutes. Alice's phone is 90 seconds fast, so her reply sorts before the question it answers, and different devices show different orders depending on whose timestamps they trust.

**Safer design.** The server assigns order. When a message is durably appended to the room's log, it gets the next sequence number for that room (a per-room counter or log offset), and every client sorts by that sequence. The client sends a `client_id` (a UUID) so a retried send is deduplicated (`append_once`) rather than added twice. Show the client timestamp for display only, and show unsent messages as "pending" until the server acknowledges them.

**Failure path to test.** Send A from a client with a fast clock and B from one with a slow clock, B after A, and assert every client shows A then B. Then retry A's send after a lost acknowledgement and assert it appears once.

**Real-world example** — corrected fragment

```text
seq = log.append_once(room,client_id,message)
```

**Regression check** — Skew client clocks and replay an acknowledgement. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, scenario, different, phones`

**Follow-ups:**

- What changes if a sender uses two devices?
- What would the caller observe during partial failure?

# TOPIC --- Feed ranking
**topic_id:** `case-design-feed`
**priority:** `Strong`

## case-design-feed-001 --- Ranking changes repeat items across a scrolling session

**question_id:** `case-design-feed-001`\
**topic_id:** `case-design-feed`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Ranking changes repeat items across a scrolling session. In a design review for feed ranking, what would you change and how would you reproduce the failure?

**Architecture — Feed ranking**

```architecture
Author > Post store > Fan-out workers > Inbox index
Inbox index > Visibility filter > Ranker > Reader
```

**Answer**

Pin the ranking epoch and use a stable score plus post ID cursor within that epoch.

**Design constraint** — Store post IDs in the inbox. Recheck visibility on read so a cached fan-out cannot become an authorization decision.

**Reproduce.** Refresh scores between pages while keeping the original cursor.

**Real-world example**

```text
Incident    Ranking changes repeat items across a scrolling session
Exercise    Refresh scores between pages while keeping the original cursor
Design      Pin the ranking epoch and use a stable score plus post ID cursor within that epoch
```

**Why the design works and where it can fail** — Pinning an epoch makes pages consistent within a session, but the user sees slightly stale ranking until they refresh. The cursor must encode (epoch, score, post ID) so equal scores still have a total order. Expire epochs after a bounded time and fall back to a fresh first page rather than keeping old ranking snapshots forever.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, materialized-view, architecture`

**Follow-ups:**

- How long would you keep a ranking epoch, and what happens when it expires mid-scroll?
- Why is score alone not a safe pagination cursor?

## case-design-feed-002 --- A muted author returns through a quoted post

**question_id:** `case-design-feed-002`\
**topic_id:** `case-design-feed`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A muted author returns through a quoted post. In a design review for feed ranking, what would you change and how would you reproduce the failure?

**Architecture — Feed ranking**

```architecture
Author > Post store > Fan-out workers > Inbox index
Inbox index > Visibility filter > Ranker > Reader
```

**Answer**

Apply mute rules to quoted origins as well as top-level authors before rendering.

**Design constraint** — Store post IDs in the inbox. Recheck visibility on read so a cached fan-out cannot become an authorization decision.

**Reproduce.** Quote a muted account from a followed account.

**Real-world example**

```text
Incident    A muted author returns through a quoted post
Exercise    Quote a muted account from a followed account
Design      Apply mute rules to quoted origins as well as top-level authors before rendering
```

**Why the design works and where it can fail** — Mute rules must be evaluated on every author whose content renders, including quoted, reposted and embedded origins, not just the top-level post. Doing this at read time (in the visibility filter) keeps the fan-out index simple and makes rule changes take effect immediately. The cost is extra lookups per page, so cache per-viewer mute sets with short TTLs.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, materialized-view, architecture`

**Follow-ups:**

- Where else can a muted author's content appear besides quotes?
- How would you test that a newly added mute takes effect on already-delivered inbox items?

## case-design-feed-003 --- Following a creator produces an empty inbox for hours

**question_id:** `case-design-feed-003`\
**topic_id:** `case-design-feed`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Following a creator produces an empty inbox for hours. In a design review for feed ranking, what would you change and how would you reproduce the failure?

**Architecture — Feed ranking**

```architecture
Author > Post store > Fan-out workers > Inbox index
Inbox index > Visibility filter > Ranker > Reader
```

**Answer**

Backfill a bounded recent window and merge it with live delivery by post ID.

**Design constraint** — Store post IDs in the inbox. Recheck visibility on read so a cached fan-out cannot become an authorization decision.

**Reproduce.** Publish during the backfill and inspect the merged boundary.

**Real-world example**

```text
Incident    Following a creator produces an empty inbox for hours
Exercise    Publish during the backfill and inspect the merged boundary
Design      Backfill a bounded recent window and merge it with live delivery by post ID
```

**Why the design works and where it can fail** — A new follow only affects future fan-out, so the inbox stays empty until the creator posts again. Backfilling a bounded window (for example the last 20 posts or 7 days) gives immediate content without a large write burst, and merging by post ID avoids duplicates when live fan-out catches up. Large creators may need pull-on-read instead of push fan-out.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, materialized-view, architecture`

**Follow-ups:**

- When would you switch from fan-out-on-write to fan-out-on-read for a creator?
- How do you remove backfilled posts when the user unfollows?

## case-design-feed-004 --- One news story occupies every recommendation slot

**question_id:** `case-design-feed-004`\
**topic_id:** `case-design-feed`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

One news story occupies every recommendation slot. In a design review for feed ranking, what would you change and how would you reproduce the failure?

**Architecture — Feed ranking**

```architecture
Author > Post store > Fan-out workers > Inbox index
Inbox index > Visibility filter > Ranker > Reader
```

**Answer**

Cluster related candidates by canonical story and impose a per-cluster display limit.

**Design constraint** — Store post IDs in the inbox. Recheck visibility on read so a cached fan-out cannot become an authorization decision.

**Reproduce.** Rank syndicated copies above all independent stories.

**Real-world example**

```text
Incident    One news story occupies every recommendation slot
Exercise    Rank syndicated copies above all independent stories
Design      Cluster related candidates by canonical story and impose a per-cluster display limit
```

**Why the design works and where it can fail** — Diversity rules belong after scoring: group candidates by canonical story (a URL or a clustering ID) and cap each group per page. The trade-off is slightly lower predicted engagement for a page that users perceive as less repetitive. Keep the cap configurable and measure its effect in an experiment, not by intuition.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, materialized-view, architecture`

**Follow-ups:**

- How would you build the canonical story ID for posts that link to different URLs?
- What metric would show the diversity cap is too strict?

## case-design-feed-005 --- Sponsored insertions shift organic pagination

**question_id:** `case-design-feed-005`\
**topic_id:** `case-design-feed`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Sponsored insertions shift organic pagination. In a design review for feed ranking, what would you change and how would you reproduce the failure?

**Architecture — Feed ranking**

```architecture
Author > Post store > Fan-out workers > Inbox index
Inbox index > Visibility filter > Ranker > Reader
```

**Answer**

Advance the organic cursor only for consumed organic records and track ad slots separately.

**Design constraint** — Store post IDs in the inbox. Recheck visibility on read so a cached fan-out cannot become an authorization decision.

**Reproduce.** Change the ad frequency between successive page requests.

**Real-world example**

```text
Incident    Sponsored insertions shift organic pagination
Exercise    Change the ad frequency between successive page requests
Design      Advance the organic cursor only for consumed organic records and track ad slots separately
```

**Why the design works and where it can fail** — Organic and sponsored content need separate cursors: the organic cursor advances only past organic items actually shown, and ad slots are filled by an independent ad decision. Mixing them shifts organic results every time ad density changes, which causes duplicates or gaps. Also make sure an ad is never counted as an impression on a page the client discarded.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, materialized-view, architecture`

**Follow-ups:**

- How do you prevent the same ad appearing twice in one scrolling session?
- What happens to pagination if an ad request times out?

## case-design-feed-006 --- A ranking experiment pollutes another cohort's cache

**question_id:** `case-design-feed-006`\
**topic_id:** `case-design-feed`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A ranking experiment pollutes another cohort's cache. In a design review for feed ranking, what would you change and how would you reproduce the failure?

**Architecture — Feed ranking**

```architecture
Author > Post store > Fan-out workers > Inbox index
Inbox index > Visibility filter > Ranker > Reader
```

**Answer**

Include the experiment assignment and ranking model revision in cached ranking keys.

**Design constraint** — Store post IDs in the inbox. Recheck visibility on read so a cached fan-out cannot become an authorization decision.

**Reproduce.** Compare two cohort requests for the same account snapshot.

**Real-world example**

```text
Incident    A ranking experiment pollutes another cohort's cache
Exercise    Compare two cohort requests for the same account snapshot
Design      Include the experiment assignment and ranking model revision in cached ranking keys
```

**Why the design works and where it can fail** — Cached rankings are valid only for the inputs that produced them, so the cache key must include experiment arm and model revision, not just user and page. The cost is lower hit rate during experiments. Alternatively cache candidate generation (shared) and rank per request. Never let an experiment arm read another arm's cached output, or the experiment's results are invalid.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, materialized-view, architecture`

**Follow-ups:**

- Which parts of the ranking pipeline are safe to share between experiment arms?
- How would you detect cross-arm cache contamination after the fact?


## case-design-feed-incident-01 --- A celebrity post stalls publishing

**question_id:** `case-design-feed-incident-01`\
**topic_id:** `case-design-feed`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A celebrity post stalls publishing. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
for user in followers: push(user,post)
```

**Answer**

**What happens.** Publishing a post loops over all followers and pushes it into each inbox synchronously. For a normal user that is a few hundred writes. For an account with 20 million followers the request runs for minutes, times out, blocks other publishes and may write some inboxes but not others.

**Safer design.** A hybrid push/pull model. Publishing writes the post once and enqueues fanout work, which workers process in batches. For high-fanout authors (above a follower threshold), skip fanout entirely: store their posts in a per-author list and merge them into the reader's feed at read time (`merge_by_time(inbox, hot_author_posts)`), with caching. Most feeds stay precomputed while celebrity posts cost one read per viewer instead of millions of writes.

**Failure path to test.** Publish from an author above the threshold and assert the publish call returns quickly with no per-follower writes, while a follower's feed still contains the post. Kill a fanout worker mid-batch and assert retries don't duplicate posts in inboxes.

**Real-world example** — corrected fragment

```text
feed = merge_by_time(inbox,hot_author_posts)
```

**Regression check** — Measure publish latency and deduplicate merged IDs. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, scenario, stalls, publishing`

**Follow-ups:**

- What changes if an author deletes an already distributed post?
- What would the caller observe during partial failure?

# TOPIC --- Collaborative editing
**topic_id:** `case-design-editor`
**priority:** `Strong`

## case-design-editor-001 --- A remote cursor drifts after a paragraph insertion

**question_id:** `case-design-editor-001`\
**topic_id:** `case-design-editor`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A remote cursor drifts after a paragraph insertion. In a design review for collaborative editing, what would you change and how would you reproduce the failure?

**Architecture — Collaborative editing**

```architecture
Editor > Session server > Operation log > Snapshot builder
Operation log > Broadcast hub > Peer editors
```

**Answer**

Anchor presence to stable character identifiers and resolve positions against the current document.

**Design constraint** — Track a durable edit position separately from transient presence. Losing a cursor update is acceptable while losing an acknowledged edit is not.

**Reproduce.** Insert a paragraph before an active remote selection.

**Real-world example**

```text
Incident    A remote cursor drifts after a paragraph insertion
Exercise    Insert a paragraph before an active remote selection
Design      Anchor presence to stable character identifiers and resolve positions against the current document
```

**Why the design works and where it can fail** — Integer offsets become wrong as soon as a remote insert lands before the cursor. Anchoring to the ID of the neighbouring character (as CRDTs and most OT implementations do) lets each peer recompute the position against its current document. Presence updates are ephemeral, so send them at a capped rate and never persist them with edits.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, event-sourcing, architecture`

**Follow-ups:**

- What should a remote cursor do when the character it is anchored to is deleted?
- Why should presence and edit operations use different delivery guarantees?

## case-design-editor-002 --- Undo removes text typed by a collaborator

**question_id:** `case-design-editor-002`\
**topic_id:** `case-design-editor`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Undo removes text typed by a collaborator. In a design review for collaborative editing, what would you change and how would you reproduce the failure?

**Architecture — Collaborative editing**

```architecture
Editor > Session server > Operation log > Snapshot builder
Operation log > Broadcast hub > Peer editors
```

**Answer**

Record operation authorship and generate an inverse for the local contribution in the current revision.

**Design constraint** — Track a durable edit position separately from transient presence. Losing a cursor update is acceptable while losing an acknowledged edit is not.

**Reproduce.** Interleave local and remote insertions before undo.

**Real-world example**

```text
Incident    Undo removes text typed by a collaborator
Exercise    Interleave local and remote insertions before undo
Design      Record operation authorship and generate an inverse for the local contribution in the current revision
```

**Why the design works and where it can fail** — Collaborative undo should reverse only the local user's own operations, transformed against everything applied since. A global undo stack removes a colleague's work and feels like data loss. Selective undo can fail when later edits depend on the text being undone; in that case skip or partially apply, and tell the user, rather than corrupting the document.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, event-sourcing, architecture`

**Follow-ups:**

- What should undo do when a collaborator has edited inside the text you are undoing?
- How would you test undo behaviour with three concurrent editors?

## case-design-editor-003 --- A stale offline edit references compacted tombstones

**question_id:** `case-design-editor-003`\
**topic_id:** `case-design-editor`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A stale offline edit references compacted tombstones. In a design review for collaborative editing, what would you change and how would you reproduce the failure?

**Architecture — Collaborative editing**

```architecture
Editor > Session server > Operation log > Snapshot builder
Operation log > Broadcast hub > Peer editors
```

**Answer**

Require a snapshot refresh below a retention watermark and surface unmappable edits for reconciliation.

**Design constraint** — Track a durable edit position separately from transient presence. Losing a cursor update is acceptable while losing an acknowledged edit is not.

**Reproduce.** Reconnect a client older than the compaction horizon.

**Real-world example**

```text
Incident    A stale offline edit references compacted tombstones
Exercise    Reconnect a client older than the compaction horizon
Design      Require a snapshot refresh below a retention watermark and surface unmappable edits for reconciliation
```

**Why the design works and where it can fail** — Compaction removes tombstones that old offline edits may still reference. Keep a retention watermark: edits based on a revision above it are transformed normally, and edits below it force the client to fetch a snapshot and replay what it can. Edits that cannot be mapped are shown to the user for manual merge rather than silently dropped. A longer retention window means fewer conflicts but more storage.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, event-sourcing, architecture`

**Follow-ups:**

- How long would you retain tombstones, and what drives that number?
- How would you present unmappable offline edits to the user?

## case-design-editor-004 --- A deleted document reappears when an offline tab reconnects

**question_id:** `case-design-editor-004`\
**topic_id:** `case-design-editor`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A deleted document reappears when an offline tab reconnects. In a design review for collaborative editing, what would you change and how would you reproduce the failure?

**Architecture — Collaborative editing**

```architecture
Editor > Session server > Operation log > Snapshot builder
Operation log > Broadcast hub > Peer editors
```

**Answer**

Persist a deletion epoch and reject operations belonging to an older document incarnation.

**Design constraint** — Track a durable edit position separately from transient presence. Losing a cursor update is acceptable while losing an acknowledged edit is not.

**Reproduce.** Recreate a file with the same display name before reconnecting.

**Real-world example**

```text
Incident    A deleted document reappears when an offline tab reconnects
Exercise    Recreate a file with the same display name before reconnecting
Design      Persist a deletion epoch and reject operations belonging to an older document incarnation
```

**Why the design works and where it can fail** — Deleting and recreating a document with the same ID lets an old tab's operations resurrect content. A deletion epoch (incarnation number) stored with the document lets the server reject operations from an older incarnation. The reconnecting tab should then show "this document was deleted" and offer to export its local copy instead of failing silently.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, event-sourcing, architecture`

**Follow-ups:**

- Should a deleted document's ID ever be reused? Why or why not?
- What should the offline tab offer the user when its operations are rejected?

## case-design-editor-005 --- Two live tabs issue identical edit sequence numbers

**question_id:** `case-design-editor-005`\
**topic_id:** `case-design-editor`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Two live tabs issue identical edit sequence numbers. In a design review for collaborative editing, what would you change and how would you reproduce the failure?

**Architecture — Collaborative editing**

```architecture
Editor > Session server > Operation log > Snapshot builder
Operation log > Broadcast hub > Peer editors
```

**Answer**

Namespace counters by replica identity and persist the replica key with pending operations.

**Design constraint** — Track a durable edit position separately from transient presence. Losing a cursor update is acceptable while losing an acknowledged edit is not.

**Reproduce.** Edit concurrently in two tabs belonging to one user.

**Real-world example**

```text
Incident    Two live tabs issue identical edit sequence numbers
Exercise    Edit concurrently in two tabs belonging to one user
Design      Namespace counters by replica identity and persist the replica key with pending operations
```

**Why the design works and where it can fail** — Two tabs in the same browser can share a user ID, so (user, counter) is not unique. Give each tab or replica its own random ID and persist it with pending operations, so a reload continues the same sequence. Operation IDs become (replica ID, counter), which is what CRDT algorithms such as RGA or Yjs assume.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, event-sourcing, architecture`

**Follow-ups:**

- How do you keep a replica ID stable across a page reload but unique across duplicated tabs?
- What breaks if two replicas ever share an ID?

## case-design-editor-006 --- A reviewer sees comments attached to unrelated replacement text

**question_id:** `case-design-editor-006`\
**topic_id:** `case-design-editor`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A reviewer sees comments attached to unrelated replacement text. In a design review for collaborative editing, what would you change and how would you reproduce the failure?

**Architecture — Collaborative editing**

```architecture
Editor > Session server > Operation log > Snapshot builder
Operation log > Broadcast hub > Peer editors
```

**Answer**

Preserve range identities and mark a thread orphaned if both anchors disappear.

**Design constraint** — Track a durable edit position separately from transient presence. Losing a cursor update is acceptable while losing an acknowledged edit is not.

**Reproduce.** Replace an entire annotated section and reopen the review.

**Real-world example**

```text
Incident    A reviewer sees comments attached to unrelated replacement text
Exercise    Replace an entire annotated section and reopen the review
Design      Preserve range identities and mark a thread orphaned if both anchors disappear
```

**Why the design works and where it can fail** — Comments anchored by offsets drift onto replacement text. Anchor each end of the comment to stable character or range IDs, and when both anchors are deleted, mark the thread orphaned and show it in a side panel instead of reattaching it to nearby text. Reattaching heuristically is convenient but can put a reviewer's remark on content they never saw.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, event-sourcing, architecture`

**Follow-ups:**

- When is it acceptable to reattach a comment automatically?
- How should an orphaned comment appear in exported documents?


## case-design-editor-incident-01 --- An offline edit overwrites a newer paragraph

**question_id:** `case-design-editor-incident-01`\
**topic_id:** `case-design-editor`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An offline edit overwrites a newer paragraph. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
save(doc_id,text)
```

**Answer**

**What happens.** A user edits offline from revision 5. Meanwhile a colleague saves revision 6 with a new paragraph. When the offline client reconnects it sends its whole document, and `save(doc_id, text)` overwrites revision 6, so the colleague's paragraph disappears without anyone being told.

**Safer design.** Every save carries the base revision it was edited from, and the server replaces the document only if the stored revision still equals that base, in one atomic compare-and-set. If not, it rejects the save, and the client fetches the latest version and merges: automatically for non-overlapping changes, or by asking the user. For real-time collaborative editing, send operations rather than snapshots, using OT or CRDTs, so concurrent edits merge by design.

**Failure path to test.** Load revision 5 in two clients, save from client A, then save from client B with base 5, and assert B is rejected with a conflict and A's text is still there.

**Real-world example** — corrected fragment

```text
if not replace_if_revision(doc_id,base,text): request_merge()
```

**Regression check** — Reconnect two editors from revision 8. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, scenario, newer, paragraph`

**Follow-ups:**

- What changes if both editors change unrelated paragraphs?
- What would the caller observe during partial failure?

# TOPIC --- Ledger reconciliation
**topic_id:** `case-design-ledger`
**priority:** `Strong`

## case-design-ledger-001 --- Converted journal lines leave a one-cent residual

**question_id:** `case-design-ledger-001`\
**topic_id:** `case-design-ledger`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Converted journal lines leave a one-cent residual. In a design review for ledger reconciliation, what would you change and how would you reproduce the failure?

**Architecture — Ledger reconciliation**

```architecture
Payment command > Ledger service > Balanced journal
Balanced journal > Projection worker > Balance view
```

**Answer**

Balance each currency independently with explicit exchange and rounding accounts.

**Design constraint** — Treat a displayed balance as a projection with a journal watermark. Enforce spending decisions against authoritative state within the posting transaction.

**Reproduce.** Split a converted payment across three beneficiaries.

**Real-world example**

```text
Incident    Converted journal lines leave a one-cent residual
Exercise    Split a converted payment across three beneficiaries
Design      Balance each currency independently with explicit exchange and rounding accounts
```

**Why the design works and where it can fail** — A journal entry must balance in each currency separately. Converting lines individually and rounding each produces residuals that do not sum to zero. Post an explicit FX conversion pair (debit in one currency, credit in the other through an FX clearing account) and send the rounding difference to a dedicated rounding account, so the residual is visible and auditable rather than hidden in a customer balance.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, event-sourcing, architecture`

**Follow-ups:**

- How would you choose and record the exchange rate used for a posting?
- Who reviews the rounding account, and what threshold triggers an investigation?

## case-design-ledger-002 --- Partial refunds collectively exceed the captured payment

**question_id:** `case-design-ledger-002`\
**topic_id:** `case-design-ledger`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Partial refunds collectively exceed the captured payment. In a design review for ledger reconciliation, what would you change and how would you reproduce the failure?

**Architecture — Ledger reconciliation**

```architecture
Payment command > Ledger service > Balanced journal
Balanced journal > Projection worker > Balance view
```

**Answer**

Reserve refundable value atomically against the capture including pending refunds.

**Design constraint** — Treat a displayed balance as a projection with a journal watermark. Enforce spending decisions against authoritative state within the posting transaction.

**Reproduce.** Race two refunds each worth sixty percent of the capture.

**Real-world example**

```text
Incident    Partial refunds collectively exceed the captured payment
Exercise    Race two refunds each worth sixty percent of the capture
Design      Reserve refundable value atomically against the capture including pending refunds
```

**Why the design works and where it can fail** — Concurrent partial refunds can each pass a check against the captured amount and together exceed it. Make the check and reservation one atomic step on the capture (a conditional update or a row lock), counting pending refunds as already used. Release reservations when the provider rejects a refund. This trades a little contention on hot payments for a guarantee finance relies on.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, event-sourcing, architecture`

**Follow-ups:**

- How would you handle a refund whose provider result is unknown after a timeout?
- What isolation level or locking strategy would you use for the reservation?

## case-design-ledger-003 --- A settlement file arrives after the accounting period closes

**question_id:** `case-design-ledger-003`\
**topic_id:** `case-design-ledger`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A settlement file arrives after the accounting period closes. In a design review for ledger reconciliation, what would you change and how would you reproduce the failure?

**Architecture — Ledger reconciliation**

```architecture
Payment command > Ledger service > Balanced journal
Balanced journal > Projection worker > Balance view
```

**Answer**

Post an adjustment in the open period and preserve the original effective date for reporting.

**Design constraint** — Treat a displayed balance as a projection with a journal watermark. Enforce spending decisions against authoritative state within the posting transaction.

**Reproduce.** Import a late settlement after locking last month.

**Real-world example**

```text
Incident    A settlement file arrives after the accounting period closes
Exercise    Import a late settlement after locking last month
Design      Post an adjustment in the open period and preserve the original effective date for reporting
```

**Why the design works and where it can fail** — Closed periods are immutable once reported, so late items are posted into the current open period as an adjustment that keeps the original effective date and a reference to the source file. Reports then show both what was booked when, and what it related to. Reopening a closed period instead breaks previously filed figures.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, event-sourcing, architecture`

**Follow-ups:**

- Which reports should use posting date and which should use effective date?
- How would you alert finance when adjustments to a closed period exceed a threshold?

## case-design-ledger-004 --- A card authorization expires during capture

**question_id:** `case-design-ledger-004`\
**topic_id:** `case-design-ledger`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A card authorization expires during capture. In a design review for ledger reconciliation, what would you change and how would you reproduce the failure?

**Architecture — Ledger reconciliation**

```architecture
Payment command > Ledger service > Balanced journal
Balanced journal > Projection worker > Balance view
```

**Answer**

Serialize release and capture on the hold state and reconcile ambiguous provider outcomes before freeing funds.

**Design constraint** — Treat a displayed balance as a projection with a journal watermark. Enforce spending decisions against authoritative state within the posting transaction.

**Reproduce.** Deliver expiry and provider confirmation in both orders.

**Real-world example**

```text
Incident    A card authorization expires during capture
Exercise    Deliver expiry and provider confirmation in both orders
Design      Serialize release and capture on the hold state and reconcile ambiguous provider outcomes before freeing funds
```

**Why the design works and where it can fail** — Capture and expiry release race on the same hold. Make the hold a small state machine (held, capturing, captured, released) and allow only one transition with a conditional update. If a capture call times out, mark the hold ambiguous and reconcile with the provider before releasing funds, or the customer can be charged while the system believes the money is free.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, event-sourcing, architecture`

**Follow-ups:**

- What states would your hold state machine have, and which transitions are allowed?
- How often would you reconcile ambiguous holds with the provider?

## case-design-ledger-005 --- The same banking reference appears in two provider accounts

**question_id:** `case-design-ledger-005`\
**topic_id:** `case-design-ledger`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

The same banking reference appears in two provider accounts. In a design review for ledger reconciliation, what would you change and how would you reproduce the failure?

**Architecture — Ledger reconciliation**

```architecture
Payment command > Ledger service > Balanced journal
Balanced journal > Projection worker > Balance view
```

**Answer**

Scope reconciliation keys by institution and source account plus the provider transaction identifier.

**Design constraint** — Treat a displayed balance as a projection with a journal watermark. Enforce spending decisions against authoritative state within the posting transaction.

**Reproduce.** Import equal transaction references from different accounts.

**Real-world example**

```text
Incident    The same banking reference appears in two provider accounts
Exercise    Import equal transaction references from different accounts
Design      Scope reconciliation keys by institution and source account plus the provider transaction identifier
```

**Why the design works and where it can fail** — Provider references are unique only inside one institution account. Reconciliation keys must include institution, source account and provider transaction ID, or two unrelated payments can be matched as duplicates and one dropped. Add a uniqueness constraint on the full key so the database rejects accidental collisions.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, event-sourcing, architecture`

**Follow-ups:**

- How would you reconcile when a provider changes its transaction ID format?
- What unique constraint would you add, and on which table?

## case-design-ledger-006 --- A finance export mixes journal positions across pages

**question_id:** `case-design-ledger-006`\
**topic_id:** `case-design-ledger`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A finance export mixes journal positions across pages. In a design review for ledger reconciliation, what would you change and how would you reproduce the failure?

**Architecture — Ledger reconciliation**

```architecture
Payment command > Ledger service > Balanced journal
Balanced journal > Projection worker > Balance view
```

**Answer**

Bound the export by a committed journal watermark and paginate by immutable posting key.

**Design constraint** — Treat a displayed balance as a projection with a journal watermark. Enforce spending decisions against authoritative state within the posting transaction.

**Reproduce.** Append a correction halfway through an export.

**Real-world example**

```text
Incident    A finance export mixes journal positions across pages
Exercise    Append a correction halfway through an export
Design      Bound the export by a committed journal watermark and paginate by immutable posting key
```

**Why the design works and where it can fail** — Paging with OFFSET over a table that is still receiving postings shifts rows between pages. Fix the export to a committed watermark (the highest posting ID or LSN at export start) and page by the immutable posting key after that watermark. The export is then reproducible: running it again with the same watermark returns the same rows.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, event-sourcing, architecture`

**Follow-ups:**

- How would you let finance re-run yesterday's export exactly?
- Why is OFFSET pagination unsafe for a table that receives inserts?


## case-design-ledger-incident-01 --- A transfer posts only the debit

**question_id:** `case-design-ledger-incident-01`\
**topic_id:** `case-design-ledger`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A transfer posts only the debit. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
debit(a,n); credit(b,n)
```

**Answer**

**What happens.** The transfer runs `debit(a)` and `credit(b)` as two separate commits. If the process crashes, times out or deploys between them, money has left A but never arrived at B. Retrying the whole transfer then debits A a second time.

**Safer design.** Model the transfer as one ledger posting: a single database transaction writes balanced entries (−n for A, +n for B, summing to zero) together with a unique transfer reference. Either everything commits or nothing does. The unique reference makes retries idempotent: a repeated request finds the existing posting and returns it. Balances are derived from (or updated in the same transaction as) the entries. If the accounts live in different systems, use a saga with a pending state and compensating entries, never a silent half-transfer.

**Failure path to test.** Inject a failure after the debit write and assert neither entry is visible. Submit the same transfer reference twice and assert one posting, and that the sum of all entries is zero.

**Real-world example** — corrected fragment

```text
ledger.post_once(ref,[(a,-n),(b,n)])
```

**Regression check** — Fail the credit insert and assert the sum and both balances are unchanged. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, scenario, only, debit`

**Follow-ups:**

- What changes if the transfer involves different currencies?
- What would the caller observe during partial failure?

# TOPIC --- Webhook operations
**topic_id:** `case-design-hooks`
**priority:** `Strong`

## case-design-hooks-001 --- A webhook URL changes while customer data is queued

**question_id:** `case-design-hooks-001`\
**topic_id:** `case-design-hooks`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A webhook URL changes while customer data is queued. In a design review for webhook operations, what would you change and how would you reproduce the failure?

**Architecture — Webhook operations**

```architecture
Domain transaction > Outbox > Delivery queue > HTTP worker
HTTP worker > Attempt history > Retry scheduler > Delivery queue
```

**Answer**

Suspend pending deliveries until the new destination is verified and reauthorize any replay.

**Design constraint** — Persist the destination revision with each attempt. A retry must follow an explicit policy if ownership or credentials have changed.

**Reproduce.** Change the destination during an outage.

**Real-world example**

```text
Incident    A webhook URL changes while customer data is queued
Exercise    Change the destination during an outage
Design      Suspend pending deliveries until the new destination is verified and reauthorize any replay
```

**Why the design works and where it can fail** — Queued deliveries were authorized for the old URL. When the destination changes, pause pending deliveries for that subscription, verify the new endpoint (for example with a challenge request), and require explicit approval before replaying data that was queued for the old owner. Recording the destination revision on each attempt makes the rule enforceable.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, queue-based-load-leveling, architecture`

**Follow-ups:**

- How would you verify that the new endpoint belongs to the same customer?
- What should happen to deliveries that were already in flight when the URL changed?

## case-design-hooks-002 --- Historical webhook replay triggers live billing

**question_id:** `case-design-hooks-002`\
**topic_id:** `case-design-hooks`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Historical webhook replay triggers live billing. In a design review for webhook operations, what would you change and how would you reproduce the failure?

**Architecture — Webhook operations**

```architecture
Domain transaction > Outbox > Delivery queue > HTTP worker
HTTP worker > Attempt history > Retry scheduler > Delivery queue
```

**Answer**

Isolate replay credentials and endpoints from side-effecting production handlers.

**Design constraint** — Persist the destination revision with each attempt. A retry must follow an explicit policy if ownership or credentials have changed.

**Reproduce.** Replay a paid event into a sandbox and check production counters.

**Real-world example**

```text
Incident    Historical webhook replay triggers live billing
Exercise    Replay a paid event into a sandbox and check production counters
Design      Isolate replay credentials and endpoints from side-effecting production handlers
```

**Why the design works and where it can fail** — Replays must be distinguishable from live events: send them with a replay flag, a separate signing secret or a dedicated endpoint, and design receivers to treat event IDs idempotently. Otherwise a support engineer's replay can charge customers twice. The cost is extra configuration for customers, which is cheaper than a billing incident.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, queue-based-load-leveling, architecture`

**Follow-ups:**

- How do receivers deduplicate events across live delivery and replay?
- Who is allowed to trigger a replay, and how is it audited?

## case-design-hooks-003 --- A receiver rejects signed payloads after pretty printing

**question_id:** `case-design-hooks-003`\
**topic_id:** `case-design-hooks`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A receiver rejects signed payloads after pretty printing. In a design review for webhook operations, what would you change and how would you reproduce the failure?

**Architecture — Webhook operations**

```architecture
Domain transaction > Outbox > Delivery queue > HTTP worker
HTTP worker > Attempt history > Retry scheduler > Delivery queue
```

**Answer**

Verify the signature against the exact transmitted bytes before parsing JSON.

**Design constraint** — Persist the destination revision with each attempt. A retry must follow an explicit policy if ownership or credentials have changed.

**Reproduce.** Change whitespace without changing the parsed object.

**Real-world example**

```text
Incident    A receiver rejects signed payloads after pretty printing
Exercise    Change whitespace without changing the parsed object
Design      Verify the signature against the exact transmitted bytes before parsing JSON
```

**Why the design works and where it can fail** — An HMAC signature covers bytes, not JSON meaning. If the receiver parses and re-serializes the body before verifying, whitespace or key order changes and the check fails. Verify against the raw request body first, then parse. Include a timestamp in the signed content and reject old timestamps to block replays.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, queue-based-load-leveling, architecture`

**Follow-ups:**

- How does a timestamp in the signature protect against replay attacks?
- How would you rotate webhook signing secrets without failed deliveries?

## case-design-hooks-004 --- A slow tenant blocks all outgoing callbacks

**question_id:** `case-design-hooks-004`\
**topic_id:** `case-design-hooks`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A slow tenant blocks all outgoing callbacks. In a design review for webhook operations, what would you change and how would you reproduce the failure?

**Architecture — Webhook operations**

```architecture
Domain transaction > Outbox > Delivery queue > HTTP worker
HTTP worker > Attempt history > Retry scheduler > Delivery queue
```

**Answer**

Limit in-flight calls per destination and rotate among eligible tenants.

**Design constraint** — Persist the destination revision with each attempt. A retry must follow an explicit policy if ownership or credentials have changed.

**Reproduce.** Delay one receiver while tracking unrelated queue age.

**Real-world example**

```text
Incident    A slow tenant blocks all outgoing callbacks
Exercise    Delay one receiver while tracking unrelated queue age
Design      Limit in-flight calls per destination and rotate among eligible tenants
```

**Why the design works and where it can fail** — One slow receiver can occupy every worker if concurrency is global. Cap in-flight requests per destination, apply short timeouts, and schedule across tenants fairly so the slow one only delays itself. When a destination keeps failing, open a circuit for it and back off, rather than retrying it at full rate.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, queue-based-load-leveling, architecture`

**Follow-ups:**

- What timeout would you choose for webhook calls, and why?
- How do you report a persistently failing endpoint to the customer?

## case-design-hooks-005 --- A webhook subscription is disabled with retries outstanding

**question_id:** `case-design-hooks-005`\
**topic_id:** `case-design-hooks`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A webhook subscription is disabled with retries outstanding. In a design review for webhook operations, what would you change and how would you reproduce the failure?

**Architecture — Webhook operations**

```architecture
Domain transaction > Outbox > Delivery queue > HTTP worker
HTTP worker > Attempt history > Retry scheduler > Delivery queue
```

**Answer**

Check subscription generation at dispatch and cancel jobs for retired generations.

**Design constraint** — Persist the destination revision with each attempt. A retry must follow an explicit policy if ownership or credentials have changed.

**Reproduce.** Disable then re-enable before a scheduled retry fires.

**Real-world example**

```text
Incident    A webhook subscription is disabled with retries outstanding
Exercise    Disable then re-enable before a scheduled retry fires
Design      Check subscription generation at dispatch and cancel jobs for retired generations
```

**Why the design works and where it can fail** — Disabling a subscription should stop retries, but queued jobs were created earlier. Store a generation number on the subscription and on each job, and drop jobs whose generation no longer matches at dispatch. Re-enabling creates a new generation, so old retries cannot suddenly resume. Keep the dropped attempts in history for support.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, queue-based-load-leveling, architecture`

**Follow-ups:**

- Should re-enabling a subscription redeliver events missed while it was disabled?
- How would support see which deliveries were cancelled by the disable?

## case-design-hooks-006 --- New subscribers receive events created before enrollment

**question_id:** `case-design-hooks-006`\
**topic_id:** `case-design-hooks`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

New subscribers receive events created before enrollment. In a design review for webhook operations, what would you change and how would you reproduce the failure?

**Architecture — Webhook operations**

```architecture
Domain transaction > Outbox > Delivery queue > HTTP worker
HTTP worker > Attempt history > Retry scheduler > Delivery queue
```

**Answer**

Record an activation watermark and evaluate eligibility against original event position.

**Design constraint** — Persist the destination revision with each attempt. A retry must follow an explicit policy if ownership or credentials have changed.

**Reproduce.** Delay queue processing until after a new subscription is created.

**Real-world example**

```text
Incident    New subscribers receive events created before enrollment
Exercise    Delay queue processing until after a new subscription is created
Design      Record an activation watermark and evaluate eligibility against original event position
```

**Why the design works and where it can fail** — A new subscriber should receive events that happen after activation, not the backlog. Record the event-log position at activation and compare each event's original position (not its retry time) against it. Offer backfill as an explicit, separately authorized action if customers need history.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, queue-based-load-leveling, architecture`

**Follow-ups:**

- How would you offer historical backfill safely to a new subscriber?
- Why compare the original event position rather than the delivery time?


## case-design-hooks-incident-01 --- One failing webhook blocks all subscribers

**question_id:** `case-design-hooks-incident-01`\
**topic_id:** `case-design-hooks`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

One failing webhook blocks all subscribers. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
for url in subscribers: deliver(url,event)
```

**Answer**

**What happens.** Events are delivered by looping over subscribers in order. One subscriber's endpoint hangs for 30 seconds or keeps failing, so every subscriber after it waits, and retries for the broken one delay everyone. One customer's outage becomes everyone's delay.

**Safer design.** Persist the event once, then enqueue a separate delivery job per `(subscriber, event)` pair with a unique delivery ID. Each subscriber has its own retry schedule (exponential backoff with jitter), a short timeout, a maximum number of attempts, and a dead-letter state. A per-subscriber circuit breaker or concurrency limit stops one failing endpoint from consuming all workers. Include the delivery ID and a signature in each request so subscribers can deduplicate and verify.

**Failure path to test.** Configure three subscribers where the second times out. Assert the first and third receive the event promptly, the second is retried with backoff and eventually dead-lettered, and redelivery uses the same delivery ID.

**Real-world example** — corrected fragment

```text
enqueue_once((subscriber.id,event.id),payload)
```

**Regression check** — Stall one destination while observing other deliveries. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, scenario, blocks, subscribers`

**Follow-ups:**

- What changes if the subscriber rotates its endpoint?
- What would the caller observe during partial failure?

# TOPIC --- Scheduler recovery
**topic_id:** `case-design-jobs`
**priority:** `Strong`

## case-design-jobs-001 --- A local recurring job runs twice when daylight saving ends

**question_id:** `case-design-jobs-001`\
**topic_id:** `case-design-jobs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A local recurring job runs twice when daylight saving ends. In a design review for scheduler recovery, what would you change and how would you reproduce the failure?

**Architecture — Scheduler recovery**

```architecture
Schedule store > Due scan > Run queue > Worker
Worker > Run history > Reconciler > Run queue
```

**Answer**

Define whether the occurrence key represents wall time or an instant and persist the chosen offset.

**Design constraint** — Separate a recurring definition from its individual executions. Retrying a run should retain the scheduled occurrence identity.

**Reproduce.** Simulate both occurrences of the repeated hour.

**Real-world example**

```text
Incident    A local recurring job runs twice when daylight saving ends
Exercise    Simulate both occurrences of the repeated hour
Design      Define whether the occurrence key represents wall time or an instant and persist the chosen offset
```

**Why the design works and where it can fail** — When clocks fall back, 01:30 local time happens twice. Decide whether the schedule means a wall-clock time (run once, at the first or second occurrence) or a fixed instant in UTC, and store the resolved offset in the occurrence key so a restart cannot run it again. Spring-forward gaps need the opposite rule: skip or shift the missing time.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scheduler-agent-supervisor, architecture`

**Follow-ups:**

- What should a 02:30 daily job do on the night clocks spring forward?
- Why store the resolved UTC offset in the occurrence key?

## case-design-jobs-002 --- A monthly schedule skips short months unintentionally

**question_id:** `case-design-jobs-002`\
**topic_id:** `case-design-jobs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A monthly schedule skips short months unintentionally. In a design review for scheduler recovery, what would you change and how would you reproduce the failure?

**Architecture — Scheduler recovery**

```architecture
Schedule store > Due scan > Run queue > Worker
Worker > Run history > Reconciler > Run queue
```

**Answer**

Define a last-day policy and derive each date from the original anchor day.

**Design constraint** — Separate a recurring definition from its individual executions. Retrying a run should retain the scheduled occurrence identity.

**Reproduce.** Advance January 31 through February into March.

**Real-world example**

```text
Incident    A monthly schedule skips short months unintentionally
Exercise    Advance January 31 through February into March
Design      Define a last-day policy and derive each date from the original anchor day
```

**Why the design works and where it can fail** — Adding one month repeatedly drifts (Jan 31 to Feb 28 to Mar 28). Store the anchor day and compute each month from it, clamping to the month's last day when needed, so March returns to the 31st. Make the policy explicit ("last day" versus "day 31 or skip") because finance and HR schedules often need different rules.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scheduler-agent-supervisor, architecture`

**Follow-ups:**

- How would you express "last business day of the month" in this model?
- What test dates would you include for monthly schedules?

## case-design-jobs-003 --- A scheduler restart floods a downstream provider with missed runs

**question_id:** `case-design-jobs-003`\
**topic_id:** `case-design-jobs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A scheduler restart floods a downstream provider with missed runs. In a design review for scheduler recovery, what would you change and how would you reproduce the failure?

**Architecture — Scheduler recovery**

```architecture
Schedule store > Due scan > Run queue > Worker
Worker > Run history > Reconciler > Run queue
```

**Answer**

Classify schedules as catch-up or coalescing and throttle replay against a separate budget.

**Design constraint** — Separate a recurring definition from its individual executions. Retrying a run should retain the scheduled occurrence identity.

**Reproduce.** Restore service after missing a full day of hourly work.

**Real-world example**

```text
Incident    A scheduler restart floods a downstream provider with missed runs
Exercise    Restore service after missing a full day of hourly work
Design      Classify schedules as catch-up or coalescing and throttle replay against a separate budget
```

**Why the design works and where it can fail** — After an outage, a catch-up schedule needs every missed run while a coalescing one needs only the latest. Classify each schedule, then replay missed runs through a rate limit that respects the downstream provider's capacity rather than releasing them all at once. Coalescing loses history but protects partners; catch-up preserves data but takes longer to recover.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scheduler-agent-supervisor, architecture`

**Follow-ups:**

- Which kinds of jobs should coalesce, and which must catch up?
- How would you size the replay rate limit?

## case-design-jobs-004 --- A schedule edit mutates parameters of already running tasks

**question_id:** `case-design-jobs-004`\
**topic_id:** `case-design-jobs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A schedule edit mutates parameters of already running tasks. In a design review for scheduler recovery, what would you change and how would you reproduce the failure?

**Architecture — Scheduler recovery**

```architecture
Schedule store > Due scan > Run queue > Worker
Worker > Run history > Reconciler > Run queue
```

**Answer**

Capture an immutable definition revision and arguments when creating each run.

**Design constraint** — Separate a recurring definition from its individual executions. Retrying a run should retain the scheduled occurrence identity.

**Reproduce.** Change a template while an earlier run is retrying.

**Real-world example**

```text
Incident    A schedule edit mutates parameters of already running tasks
Exercise    Change a template while an earlier run is retrying
Design      Capture an immutable definition revision and arguments when creating each run
```

**Why the design works and where it can fail** — Runs must use the definition that existed when they were created. Store an immutable revision ID and the resolved arguments on each run, so editing the schedule affects only future runs. Running tasks read their own snapshot and are never mutated in place, which also makes run history auditable.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scheduler-agent-supervisor, architecture`

**Follow-ups:**

- How would you let an operator deliberately apply a fix to runs already queued?
- What should the UI show when a run used an older definition revision?

## case-design-jobs-005 --- An obsolete worker publishes after a lease transfer

**question_id:** `case-design-jobs-005`\
**topic_id:** `case-design-jobs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

An obsolete worker publishes after a lease transfer. In a design review for scheduler recovery, what would you change and how would you reproduce the failure?

**Architecture — Scheduler recovery**

```architecture
Schedule store > Due scan > Run queue > Worker
Worker > Run history > Reconciler > Run queue
```

**Answer**

Require a monotonically increasing fencing token at the result store.

**Design constraint** — Separate a recurring definition from its individual executions. Retrying a run should retain the scheduled occurrence identity.

**Reproduce.** Pause the first worker until a successor commits.

**Real-world example**

```text
Incident    An obsolete worker publishes after a lease transfer
Exercise    Pause the first worker until a successor commits
Design      Require a monotonically increasing fencing token at the result store
```

**Why the design works and where it can fail** — A paused worker can wake up after its lease expired and write a stale result. Issue a fencing token that increases with every lease grant and make the result store reject writes with a token lower than the last accepted one. Leases alone are not enough, because the old worker cannot know it was paused.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scheduler-agent-supervisor, architecture`

**Follow-ups:**

- Which component must check the fencing token, and why not the worker itself?
- How would you generate a monotonically increasing token across restarts?

## case-design-jobs-006 --- A scheduled report starts before all partitions close

**question_id:** `case-design-jobs-006`\
**topic_id:** `case-design-jobs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A scheduled report starts before all partitions close. In a design review for scheduler recovery, what would you change and how would you reproduce the failure?

**Architecture — Scheduler recovery**

```architecture
Schedule store > Due scan > Run queue > Worker
Worker > Run history > Reconciler > Run queue
```

**Answer**

Gate dispatch on per-partition completion markers for the reporting interval.

**Design constraint** — Separate a recurring definition from its individual executions. Retrying a run should retain the scheduled occurrence identity.

**Reproduce.** Delay one partition beyond the nominal start time.

**Real-world example**

```text
Incident    A scheduled report starts before all partitions close
Exercise    Delay one partition beyond the nominal start time
Design      Gate dispatch on per-partition completion markers for the reporting interval
```

**Why the design works and where it can fail** — A schedule time is not evidence that the data is ready. Gate the report on completion markers for every partition in the interval, with a deadline: if a partition is still open after the deadline, either publish with a visible "incomplete" flag or alert, depending on the report's purpose.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scheduler-agent-supervisor, architecture`

**Follow-ups:**

- What should happen if one partition never closes?
- How would consumers know a report was published as incomplete?


## case-design-jobs-incident-01 --- Two schedulers run the same nightly report

**question_id:** `case-design-jobs-incident-01`\
**topic_id:** `case-design-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Two schedulers run the same nightly report. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
if due(job): run(job)
```

**Answer**

**What happens.** Two scheduler instances (for high availability, or after a scale-out) both check `due(job)` at the same moment, both see it as due, and both run it. The nightly report is generated and emailed twice. The check and the claim are separate steps, so there's a race between them.

**Safer design.** Make claiming atomic and durable. Insert a row keyed by `(job_id, scheduled_at)` with a unique constraint, or do a conditional update on a lease column. The instance whose insert succeeds runs the job, and the other gets a key violation and skips it. Give the claim a lease with an expiry and heartbeat, so if the claiming instance crashes the run can be reclaimed. Make the job itself idempotent for the time slot, since a reclaimed run may repeat partial work.

**Failure path to test.** Run two schedulers against the same database at the same tick and assert exactly one run record. Kill the claimer mid-run and assert another instance takes over after the lease expires.

**Real-world example** — corrected fragment

```text
if claim(job.id,scheduled_at): run_once(job,scheduled_at)
```

**Regression check** — Release two schedulers simultaneously. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scenario, nightly, report`

**Follow-ups:**

- What changes if the winning scheduler dies after claiming?
- What would the caller observe during partial failure?

# TOPIC --- File synchronization
**topic_id:** `case-design-sync`
**priority:** `Strong`

## case-design-sync-001 --- Chunk cleanup deletes part of an unfinished upload

**question_id:** `case-design-sync-001`\
**topic_id:** `case-design-sync`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Chunk cleanup deletes part of an unfinished upload. In a design review for file synchronization, what would you change and how would you reproduce the failure?

**Architecture — File synchronization**

```architecture
Client > Chunk upload > Object store
Client > Manifest service > Revision store > Change stream
```

**Answer**

Lease staged chunks until manifest commit or session expiry and recheck references before deletion.

**Design constraint** — Publish a manifest only after every referenced chunk is durable. Garbage collection must respect in-progress uploads and retained historical versions.

**Reproduce.** Run cleanup between the last chunk and manifest publication.

**Real-world example**

```text
Incident    Chunk cleanup deletes part of an unfinished upload
Exercise    Run cleanup between the last chunk and manifest publication
Design      Lease staged chunks until manifest commit or session expiry and recheck references before deletion
```

**Why the design works and where it can fail** — Chunks uploaded before the manifest commits look unreferenced. Give staged chunks a lease tied to the upload session; garbage collection deletes only chunks with no live lease and no manifest reference, rechecking references just before deletion. A long-running upload must renew its lease.

**Official documentation**

- [Azure Architecture Center — valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `File synchronization, valet-key, architecture`

**Follow-ups:**

- How long should a staged chunk lease last?
- Why recheck references immediately before deleting a chunk?

## case-design-sync-002 --- A case-only rename breaks synchronization across operating systems

**question_id:** `case-design-sync-002`\
**topic_id:** `case-design-sync`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A case-only rename breaks synchronization across operating systems. In a design review for file synchronization, what would you change and how would you reproduce the failure?

**Architecture — File synchronization**

```architecture
Client > Chunk upload > Object store
Client > Manifest service > Revision store > Change stream
```

**Answer**

Compare normalized names under a declared portability policy and preserve display spelling separately.

**Design constraint** — Publish a manifest only after every referenced chunk is durable. Garbage collection must respect in-progress uploads and retained historical versions.

**Reproduce.** Rename Notes to notes on a case-sensitive client.

**Real-world example**

```text
Incident    A case-only rename breaks synchronization across operating systems
Exercise    Rename Notes to notes on a case-sensitive client
Design      Compare normalized names under a declared portability policy and preserve display spelling separately
```

**Why the design works and where it can fail** — Linux treats `Report.txt` and `report.txt` as different files, while Windows and default macOS file systems do not. Choose a portability policy (for example reject case-only conflicts within a folder) and compare normalized names (case-folded and Unicode-normalized) when checking conflicts, while keeping the user's spelling for display.

**Official documentation**

- [Azure Architecture Center — valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `File synchronization, valet-key, architecture`

**Follow-ups:**

- How should the client handle a folder that already contains a case-only conflict from Linux?
- Which Unicode normalization form would you use for comparison, and why?

## case-design-sync-003 --- An interrupted folder move duplicates a subtree

**question_id:** `case-design-sync-003`\
**topic_id:** `case-design-sync`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

An interrupted folder move duplicates a subtree. In a design review for file synchronization, what would you change and how would you reproduce the failure?

**Architecture — File synchronization**

```architecture
Client > Chunk upload > Object store
Client > Manifest service > Revision store > Change stream
```

**Answer**

Represent the move as a parent change on a stable folder ID with a revision precondition.

**Design constraint** — Publish a manifest only after every referenced chunk is durable. Garbage collection must respect in-progress uploads and retained historical versions.

**Reproduce.** Disconnect while descendants are still syncing.

**Real-world example**

```text
Incident    An interrupted folder move duplicates a subtree
Exercise    Disconnect while descendants are still syncing
Design      Represent the move as a parent change on a stable folder ID with a revision precondition
```

**Why the design works and where it can fail** — Implementing a move as copy plus delete duplicates the subtree if the process stops halfway. Model folders with stable IDs and make a move a single update of the parent ID, guarded by the folder's current revision so a concurrent move is detected instead of overwritten. Clients then apply one change instead of thousands.

**Official documentation**

- [Azure Architecture Center — valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `File synchronization, valet-key, architecture`

**Follow-ups:**

- How do you prevent a move that would place a folder inside its own descendant?
- What does a client do when its move fails the revision check?

## case-design-sync-004 --- Deduplicated storage charges the wrong customer

**question_id:** `case-design-sync-004`\
**topic_id:** `case-design-sync`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Deduplicated storage charges the wrong customer. In a design review for file synchronization, what would you change and how would you reproduce the failure?

**Architecture — File synchronization**

```architecture
Client > Chunk upload > Object store
Client > Manifest service > Revision store > Change stream
```

**Answer**

Keep tenant-level logical usage separate from physical chunk reference counts.

**Design constraint** — Publish a manifest only after every referenced chunk is durable. Garbage collection must respect in-progress uploads and retained historical versions.

**Reproduce.** Upload identical files from two accounts and delete one copy.

**Real-world example**

```text
Incident    Deduplicated storage charges the wrong customer
Exercise    Upload identical files from two accounts and delete one copy
Design      Keep tenant-level logical usage separate from physical chunk reference counts
```

**Why the design works and where it can fail** — Deduplication shares physical chunks, so billing by physical bytes charges whoever uploaded first. Track logical usage per tenant (every file's full size) separately from physical reference counts, and bill on logical usage. Keep cross-tenant deduplication off for sensitive data, because it can reveal whether another tenant holds the same file.

**Official documentation**

- [Azure Architecture Center — valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `File synchronization, valet-key, architecture`

**Follow-ups:**

- What privacy risk does cross-tenant deduplication create?
- How would you reconcile logical usage totals with physical storage?

## case-design-sync-005 --- A shared file link survives an ownership transfer

**question_id:** `case-design-sync-005`\
**topic_id:** `case-design-sync`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A shared file link survives an ownership transfer. In a design review for file synchronization, what would you change and how would you reproduce the failure?

**Architecture — File synchronization**

```architecture
Client > Chunk upload > Object store
Client > Manifest service > Revision store > Change stream
```

**Answer**

Bind grants to an ownership epoch and require fresh authorization after transfer.

**Design constraint** — Publish a manifest only after every referenced chunk is durable. Garbage collection must respect in-progress uploads and retained historical versions.

**Reproduce.** Follow a previously issued link after the transfer.

**Real-world example**

```text
Incident    A shared file link survives an ownership transfer
Exercise    Follow a previously issued link after the transfer
Design      Bind grants to an ownership epoch and require fresh authorization after transfer
```

**Why the design works and where it can fail** — Share links created by the previous owner should not silently outlive an ownership transfer. Bind each grant to an ownership epoch; after transfer, old grants either expire or need the new owner's confirmation. This may break some links users expect to work, so notify both owners.

**Official documentation**

- [Azure Architecture Center — valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `File synchronization, valet-key, architecture`

**Follow-ups:**

- Should existing share links survive a transfer by default? Argue both sides.
- How would you audit which links were revoked by a transfer?

## case-design-sync-006 --- A sync client misses changes while taking its initial snapshot

**question_id:** `case-design-sync-006`\
**topic_id:** `case-design-sync`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A sync client misses changes while taking its initial snapshot. In a design review for file synchronization, what would you change and how would you reproduce the failure?

**Architecture — File synchronization**

```architecture
Client > Chunk upload > Object store
Client > Manifest service > Revision store > Change stream
```

**Answer**

Capture a stable snapshot cursor and replay later changes before entering live mode.

**Design constraint** — Publish a manifest only after every referenced chunk is durable. Garbage collection must respect in-progress uploads and retained historical versions.

**Reproduce.** Delete a file while the client is midway through initial enumeration.

**Real-world example**

```text
Incident    A sync client misses changes while taking its initial snapshot
Exercise    Delete a file while the client is midway through initial enumeration
Design      Capture a stable snapshot cursor and replay later changes before entering live mode
```

**Why the design works and where it can fail** — Changes made while the snapshot is being read are lost if the client switches straight to live mode. Record the change-stream position before starting the snapshot, then replay changes from that position after the snapshot completes, applying them idempotently. Only then switch to live updates.

**Official documentation**

- [Azure Architecture Center — valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `File synchronization, valet-key, architecture`

**Follow-ups:**

- Why record the cursor before the snapshot rather than after?
- How do you make replayed changes idempotent on the client?


## case-design-sync-incident-01 --- Deleted contacts reappear after offline sync

**question_id:** `case-design-sync-incident-01`\
**topic_id:** `case-design-sync`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Deleted contacts reappear after offline sync. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
del contacts[id]
```

**Answer**

**What happens.** The server deletes the contact row. A phone that was offline still has the contact and its sync asks "what changed since revision 40?". A physical delete leaves no record, so the server reports nothing. On the next upload the phone sends the contact as if it were new or modified, and it is recreated.

**Safer design.** Record deletions as tombstones: a change entry `(id, revision, "deleted")` in the same versioned change feed as updates. Clients apply tombstones during sync and stop re-uploading the item. Keep tombstones at least as long as the longest supported offline period. A client that has been offline longer must do a full resync rather than an incremental one. Purge old tombstones in a background job once that window has passed.

**Failure path to test.** Sync a client, take it offline, delete the contact on the server, bring the client back with its local copy, and assert the contact is deleted on the client and not recreated on the server.

**Real-world example** — corrected fragment

```text
changes.append((id,revision,"deleted"))
```

**Regression check** — Reconnect a client with a stale update. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `File synchronization, scenario, offline, sync`

**Follow-ups:**

- What changes if the offline window is exceeded?
- What would the caller observe during partial failure?

# TOPIC --- Video delivery
**topic_id:** `case-design-video`
**priority:** `Strong`

## case-design-video-001 --- Adaptive playback jumps when quality changes

**question_id:** `case-design-video-001`\
**topic_id:** `case-design-video`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Adaptive playback jumps when quality changes. In a design review for video delivery, what would you change and how would you reproduce the failure?

**Architecture — Video delivery**

```architecture
Upload > Source bucket > Transcode queue > Rendition store
Rendition store > Manifest publisher > CDN > Player
```

**Answer**

Align segment boundaries and keyframes across renditions on a common timeline.

**Design constraint** — Advertise a rendition only when the segments referenced by its manifest are available. A completed encoding job alone cannot prove playback readiness.

**Reproduce.** Switch bitrate at every available boundary.

**Real-world example**

```text
Incident    Adaptive playback jumps when quality changes
Exercise    Switch bitrate at every available boundary
Design      Align segment boundaries and keyframes across renditions on a common timeline
```

**Why the design works and where it can fail** — Adaptive bitrate switching works cleanly only when every rendition has keyframes and segment boundaries at the same timestamps. Encode with a fixed GOP size aligned to the segment duration across all renditions. Otherwise the player has to decode partial segments or jumps in time when it changes quality.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, pipes-and-filters, architecture`

**Follow-ups:**

- How would you choose the segment duration, and what does it trade off?
- How would you test alignment across renditions automatically?

## case-design-video-002 --- A corrected subtitle track stays stale at the edge

**question_id:** `case-design-video-002`\
**topic_id:** `case-design-video`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A corrected subtitle track stays stale at the edge. In a design review for video delivery, what would you change and how would you reproduce the failure?

**Architecture — Video delivery**

```architecture
Upload > Source bucket > Transcode queue > Rendition store
Rendition store > Manifest publisher > CDN > Player
```

**Answer**

Version subtitle URLs and publish a manifest that points to the new revision.

**Design constraint** — Advertise a rendition only when the segments referenced by its manifest are available. A completed encoding job alone cannot prove playback readiness.

**Reproduce.** Replace one cue with an already warm cache.

**Real-world example**

```text
Incident    A corrected subtitle track stays stale at the edge
Exercise    Replace one cue with an already warm cache
Design      Version subtitle URLs and publish a manifest that points to the new revision
```

**Why the design works and where it can fail** — CDNs cache by URL, so overwriting a subtitle file in place leaves stale copies at the edge for up to its TTL. Publish each revision under a new URL and update the manifest, which has a short TTL. Purge requests are a backup, not the primary mechanism, because they are slow and not always complete.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, pipes-and-filters, architecture`

**Follow-ups:**

- What TTL would you give manifests versus segments?
- When would you still use an explicit CDN purge?

## case-design-video-003 --- Video thumbnails expose content before moderation

**question_id:** `case-design-video-003`\
**topic_id:** `case-design-video`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Video thumbnails expose content before moderation. In a design review for video delivery, what would you change and how would you reproduce the failure?

**Architecture — Video delivery**

```architecture
Upload > Source bucket > Transcode queue > Rendition store
Rendition store > Manifest publisher > CDN > Player
```

**Answer**

Keep derivatives private until a publication decision covers the corresponding source revision.

**Design constraint** — Advertise a rendition only when the segments referenced by its manifest are available. A completed encoding job alone cannot prove playback readiness.

**Reproduce.** Delay moderation while requesting a thumbnail.

**Real-world example**

```text
Incident    Video thumbnails expose content before moderation
Exercise    Delay moderation while requesting a thumbnail
Design      Keep derivatives private until a publication decision covers the corresponding source revision
```

**Why the design works and where it can fail** — Thumbnails, previews and transcodes are derived from unmoderated content. Keep all derivatives in a private location and publish them only after the moderation decision for that exact source revision. If a new revision is uploaded, the previous approval must not apply to it.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, pipes-and-filters, architecture`

**Follow-ups:**

- How do you prevent a cached thumbnail from staying public after a takedown?
- What should the player show while moderation is pending?

## case-design-video-004 --- A late encoder replaces a newer video upload

**question_id:** `case-design-video-004`\
**topic_id:** `case-design-video`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A late encoder replaces a newer video upload. In a design review for video delivery, what would you change and how would you reproduce the failure?

**Architecture — Video delivery**

```architecture
Upload > Source bucket > Transcode queue > Rendition store
Rendition store > Manifest publisher > CDN > Player
```

**Answer**

Condition manifest publication on the active source generation.

**Design constraint** — Advertise a rendition only when the segments referenced by its manifest are available. A completed encoding job alone cannot prove playback readiness.

**Reproduce.** Complete a slow earlier encode after its replacement.

**Real-world example**

```text
Incident    A late encoder replaces a newer video upload
Exercise    Complete a slow earlier encode after its replacement
Design      Condition manifest publication on the active source generation
```

**Why the design works and where it can fail** — Encoding jobs can finish out of order. Store a source generation number with each upload and publish a manifest only if it matches the video's current generation, using a conditional update. A late job for an older upload then fails cleanly instead of replacing newer content.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, pipes-and-filters, architecture`

**Follow-ups:**

- What happens to renditions produced by an obsolete encoding job?
- How would you implement the conditional publish in your storage layer?

## case-design-video-005 --- The first minute plays but viewers cannot seek

**question_id:** `case-design-video-005`\
**topic_id:** `case-design-video`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

The first minute plays but viewers cannot seek. In a design review for video delivery, what would you change and how would you reproduce the failure?

**Architecture — Video delivery**

```architecture
Upload > Source bucket > Transcode queue > Rendition store
Rendition store > Manifest publisher > CDN > Player
```

**Answer**

Validate segment indexes and byte-range support through the actual distribution path.

**Design constraint** — Advertise a rendition only when the segments referenced by its manifest are available. A completed encoding job alone cannot prove playback readiness.

**Reproduce.** Seek into the final third from an empty client cache.

**Real-world example**

```text
Incident    The first minute plays but viewers cannot seek
Exercise    Seek into the final third from an empty client cache
Design      Validate segment indexes and byte-range support through the actual distribution path
```

**Why the design works and where it can fail** — Seeking needs correct segment indexes and, for single-file renditions, HTTP range requests that work through the CDN. A test from the origin can pass while the CDN strips `Range` or misreports length. Validate playback, including seeks, from outside the CDN, in the same way a viewer would.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, pipes-and-filters, architecture`

**Follow-ups:**

- Which HTTP headers must the CDN preserve for seeking to work?
- How would you monitor seek failures in production players?

## case-design-video-006 --- A live stream ends while viewers are behind the live edge

**question_id:** `case-design-video-006`\
**topic_id:** `case-design-video`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A live stream ends while viewers are behind the live edge. In a design review for video delivery, what would you change and how would you reproduce the failure?

**Architecture — Video delivery**

```architecture
Upload > Source bucket > Transcode queue > Rendition store
Rendition store > Manifest publisher > CDN > Player
```

**Answer**

Retain a final playlist and segments through the promised catch-up period.

**Design constraint** — Advertise a rendition only when the segments referenced by its manifest are available. A completed encoding job alone cannot prove playback readiness.

**Reproduce.** End a stream with viewers five minutes behind.

**Real-world example**

```text
Incident    A live stream ends while viewers are behind the live edge
Exercise    End a stream with viewers five minutes behind
Design      Retain a final playlist and segments through the promised catch-up period
```

**Why the design works and where it can fail** — When a live stream ends, viewers behind the live edge still need the remaining segments. Keep the final playlist (with an end marker) and its segments available for at least the advertised catch-up window, and convert to VOD afterwards if needed. Deleting segments at stream end cuts off the last minutes for anyone watching with a delay.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, pipes-and-filters, architecture`

**Follow-ups:**

- How do you signal to players that the stream has ended?
- How long would you retain live segments after the end?


## case-design-video-incident-01 --- A player receives a playlist with missing segments

**question_id:** `case-design-video-incident-01`\
**topic_id:** `case-design-video`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A player receives a playlist with missing segments. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
publish(playlist); encode(video)
```

**Answer**

**What happens.** The pipeline publishes the HLS/DASH playlist before (or while) the segments are encoded and uploaded. Players fetch the playlist, request segment URLs that don't exist yet, get 404s and stall or skip. CDN caching can make it worse by caching the 404.

**Safer design.** Order the steps. Encode and upload segments first, under immutable, content-addressed or versioned names. Verify that every segment the playlist references exists (and its size or checksum matches), then publish or atomically switch the playlist to the new version. For live streams, append a segment to the playlist only after its upload is confirmed. Since segments are immutable they can be cached for a long time, and the playlist gets a short TTL.

**Failure path to test.** Make one segment upload fail and assert the playlist is not published (or still points to the previous version). Then retry the upload and assert the playlist appears with every referenced segment returning 200.

**Real-world example** — corrected fragment

```text
if all_uploaded(segments): publish(playlist)
```

**Regression check** — Interrupt encoding before the final segment. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, scenario, missing, segments`

**Follow-ups:**

- What changes if a CDN caches the previous manifest?
- What would the caller observe during partial failure?

# TOPIC --- Search suggestions
**topic_id:** `case-design-suggest`
**priority:** `Strong`

## case-design-suggest-001 --- An earlier autocomplete response replaces a longer query

**question_id:** `case-design-suggest-001`\
**topic_id:** `case-design-suggest`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

An earlier autocomplete response replaces a longer query. In a design review for search suggestions, what would you change and how would you reproduce the failure?

**Architecture — Search suggestions**

```architecture
Catalog > Change stream > Prefix index
Query > Suggestion API > Prefix index > Ranked results
```

**Answer**

Tag requests with a monotonically increasing input revision and render only the current one.

**Design constraint** — Normalize on both ingestion and lookup. Preserve original display text and use stable item identifiers when combining aliases.

**Reproduce.** Return results for ca after results for cat.

**Real-world example**

```text
Incident    An earlier autocomplete response replaces a longer query
Exercise    Return results for ca after results for cat
Design      Tag requests with a monotonically increasing input revision and render only the current one
```

**Why the design works and where it can fail** — Responses for "lap" and "laptop" can arrive out of order. Tag each request with an increasing input revision and render only the response for the latest revision; cancel in-flight requests where the client supports it. Debouncing reduces load but does not fix ordering on its own.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, materialized-view, architecture`

**Follow-ups:**

- How does debouncing interact with this revision check?
- Should the server ever know about the client's input revision?

## case-design-suggest-002 --- Accent folding collapses two different catalog products

**question_id:** `case-design-suggest-002`\
**topic_id:** `case-design-suggest`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Accent folding collapses two different catalog products. In a design review for search suggestions, what would you change and how would you reproduce the failure?

**Architecture — Search suggestions**

```architecture
Catalog > Change stream > Prefix index
Query > Suggestion API > Prefix index > Ranked results
```

**Answer**

Map normalized text to a set of product IDs and preserve exact spelling as a ranking feature.

**Design constraint** — Normalize on both ingestion and lookup. Preserve original display text and use stable item identifiers when combining aliases.

**Reproduce.** Index two products that differ only by an accent.

**Real-world example**

```text
Incident    Accent folding collapses two different catalog products
Exercise    Index two products that differ only by an accent
Design      Map normalized text to a set of product IDs and preserve exact spelling as a ranking feature
```

**Why the design works and where it can fail** — Accent folding is useful for matching but should not merge different products. Map each normalized key to a set of product IDs, display the original spelling, and use an exact-accent match as a ranking boost. That keeps "resume" finding "résumé" without collapsing two distinct items into one suggestion.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, materialized-view, architecture`

**Follow-ups:**

- Which normalization steps would you apply besides accent folding?
- How would you evaluate whether normalization changes improve results?

## case-design-suggest-003 --- An empty prefix overloads the suggestion index

**question_id:** `case-design-suggest-003`\
**topic_id:** `case-design-suggest`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

An empty prefix overloads the suggestion index. In a design review for search suggestions, what would you change and how would you reproduce the failure?

**Architecture — Search suggestions**

```architecture
Catalog > Change stream > Prefix index
Query > Suggestion API > Prefix index > Ranked results
```

**Answer**

Serve a bounded curated list for blank input and enforce a minimum search length for broad prefixes.

**Design constraint** — Normalize on both ingestion and lookup. Preserve original display text and use stable item identifiers when combining aliases.

**Reproduce.** Clear the search box across many concurrent sessions.

**Real-world example**

```text
Incident    An empty prefix overloads the suggestion index
Exercise    Clear the search box across many concurrent sessions
Design      Serve a bounded curated list for blank input and enforce a minimum search length for broad prefixes
```

**Why the design works and where it can fail** — An empty or one-character prefix matches most of the index. Serve a small curated or popular list for empty input from cache, and require a minimum length (often two or three characters) before querying the index. This limits load while keeping the box useful at first focus.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, materialized-view, architecture`

**Follow-ups:**

- How would you choose the minimum prefix length per language?
- What would you show for an empty prefix to a logged-out user?

## case-design-suggest-004 --- A single automated client poisons trending suggestions

**question_id:** `case-design-suggest-004`\
**topic_id:** `case-design-suggest`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A single automated client poisons trending suggestions. In a design review for search suggestions, what would you change and how would you reproduce the failure?

**Architecture — Search suggestions**

```architecture
Catalog > Change stream > Prefix index
Query > Suggestion API > Prefix index > Ranked results
```

**Answer**

Limit contributions per source and aggregate distinct eligible sessions before promotion.

**Design constraint** — Normalize on both ingestion and lookup. Preserve original display text and use stable item identifiers when combining aliases.

**Reproduce.** Replay one query thousands of times from one session.

**Real-world example**

```text
Incident    A single automated client poisons trending suggestions
Exercise    Replay one query thousands of times from one session
Design      Limit contributions per source and aggregate distinct eligible sessions before promotion
```

**Why the design works and where it can fail** — Trending lists can be gamed by a single client repeating a query. Count distinct eligible sessions or users per term, cap the contribution from one source, and require a minimum number of distinct sources before a term is promoted. Add a moderation list for terms that must never trend.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, materialized-view, architecture`

**Follow-ups:**

- What signals would you use to detect coordinated manipulation?
- How quickly should a term be allowed to rise into trending?

## case-design-suggest-005 --- Localized suggestions appear under the wrong language

**question_id:** `case-design-suggest-005`\
**topic_id:** `case-design-suggest`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Localized suggestions appear under the wrong language. In a design review for search suggestions, what would you change and how would you reproduce the failure?

**Architecture — Search suggestions**

```architecture
Catalog > Change stream > Prefix index
Query > Suggestion API > Prefix index > Ranked results
```

**Answer**

Partition candidate caches by locale and use a deterministic fallback chain.

**Design constraint** — Normalize on both ingestion and lookup. Preserve original display text and use stable item identifiers when combining aliases.

**Reproduce.** Alternate languages for an identical prefix.

**Real-world example**

```text
Incident    Localized suggestions appear under the wrong language
Exercise    Alternate languages for an identical prefix
Design      Partition candidate caches by locale and use a deterministic fallback chain
```

**Why the design works and where it can fail** — Caches keyed only by prefix mix languages. Include locale in the cache key and candidate selection, and define a deterministic fallback (for example `fr-CA` to `fr` to `en`) so missing translations behave the same way every time.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, materialized-view, architecture`

**Follow-ups:**

- How do you handle users whose browser locale differs from their account setting?
- What should happen for a locale with very little catalog data?

## case-design-suggest-006 --- A product removal never reaches a rebuilt suggestion index

**question_id:** `case-design-suggest-006`\
**topic_id:** `case-design-suggest`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A product removal never reaches a rebuilt suggestion index. In a design review for search suggestions, what would you change and how would you reproduce the failure?

**Architecture — Search suggestions**

```architecture
Catalog > Change stream > Prefix index
Query > Suggestion API > Prefix index > Ranked results
```

**Answer**

Replay deletions from the snapshot watermark before switching the index alias.

**Design constraint** — Normalize on both ingestion and lookup. Preserve original display text and use stable item identifiers when combining aliases.

**Reproduce.** Remove an item while a full rebuild is in progress.

**Real-world example**

```text
Incident    A product removal never reaches a rebuilt suggestion index
Exercise    Remove an item while a full rebuild is in progress
Design      Replay deletions from the snapshot watermark before switching the index alias
```

**Why the design works and where it can fail** — A rebuild from a snapshot misses deletes that happened after the snapshot was taken. Record the change-stream position at snapshot time, replay all changes, including deletions, from that point into the new index, then switch the alias. Validate that a sample of recently deleted items is absent before the switch.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, materialized-view, architecture`

**Follow-ups:**

- How would you roll back if the new index is worse after the alias switch?
- Why replay deletions specifically, not just inserts and updates?


## case-design-suggest-incident-01 --- Autocomplete returns stale results after a locale switch

**question_id:** `case-design-suggest-incident-01`\
**topic_id:** `case-design-suggest`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Autocomplete returns stale results after a locale switch. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
cache[prefix]
```

**Answer**

**What happens.** Suggestions are cached by prefix only. After the user switches from English to German, typing "ba" returns the cached English results. The same prefix maps to different dictionaries, and the cache key doesn't distinguish them. A dictionary update has the same problem: old suggestions persist until the cache expires.

**Safer design.** Include everything that changes the answer in the key: `(locale, dictionary_revision, prefix)`, plus tenant or personalisation scope if results differ per user. Bump the revision when the dictionary is rebuilt, so old entries are simply no longer read and can expire naturally. On the client, cancel or ignore responses for an outdated locale or prefix so a slow old response can't overwrite a new one.

**Failure path to test.** Query "ba" in `en`, switch to `de`, query "ba" again, and assert German results and a cache miss on the first `de` query. Then bump the revision and assert a new lookup happens.

**Real-world example** — corrected fragment

```text
cache[(locale,revision,prefix)]
```

**Regression check** — Query the same prefix in two languages. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, scenario, locale, switch`

**Follow-ups:**

- What changes if dictionary revisions change during a request?
- What would the caller observe during partial failure?

# TOPIC --- Quota enforcement
**topic_id:** `case-design-limit`
**priority:** `Strong`

## case-design-limit-001 --- A costly report consumes the same quota as a cheap lookup

**question_id:** `case-design-limit-001`\
**topic_id:** `case-design-limit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A costly report consumes the same quota as a cheap lookup. In a design review for quota enforcement, what would you change and how would you reproduce the failure?

**Architecture — Quota enforcement**

```architecture
Client > Gateway > Quota check > Service
Quota check > Atomic counter store > Expiry
```

**Answer**

Assign weighted costs and reserve enough tokens atomically before execution.

**Design constraint** — Choose a quota key that represents the resource owner. Many independent callers can share an address and one caller can rotate addresses.

**Reproduce.** Mix long reports and cheap lookups under one budget.

**Real-world example**

```text
Incident    A costly report consumes the same quota as a cheap lookup
Exercise    Mix long reports and cheap lookups under one budget
Design      Assign weighted costs and reserve enough tokens atomically before execution
```

**Why the design works and where it can fail** — Counting requests treats a heavy report like a cheap lookup. Assign each operation a cost (for example from measured database time) and reserve that many tokens before running it. The tricky part is choosing costs: publish them so clients can plan, and refund unused tokens if the work turns out to be cheaper.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, throttling, architecture`

**Follow-ups:**

- How would you derive cost weights from production measurements?
- Should failed requests be refunded? Why or why not?

## case-design-limit-002 --- Failed quota checks debit one of two nested budgets

**question_id:** `case-design-limit-002`\
**topic_id:** `case-design-limit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Failed quota checks debit one of two nested budgets. In a design review for quota enforcement, what would you change and how would you reproduce the failure?

**Architecture — Quota enforcement**

```architecture
Client > Gateway > Quota check > Service
Quota check > Atomic counter store > Expiry
```

**Answer**

Evaluate global and tenant budgets in one atomic decision or compensate partial reservations.

**Design constraint** — Choose a quota key that represents the resource owner. Many independent callers can share an address and one caller can rotate addresses.

**Reproduce.** Exhaust one budget while leaving the other available.

**Real-world example**

```text
Incident    Failed quota checks debit one of two nested budgets
Exercise    Exhaust one budget while leaving the other available
Design      Evaluate global and tenant budgets in one atomic decision or compensate partial reservations
```

**Why the design works and where it can fail** — Checking a global budget and a tenant budget separately can debit one and then fail the other, leaking quota. Evaluate both in one atomic operation (for example a single Lua script in Redis or one conditional transaction), or reserve and compensate if the second check fails.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, throttling, architecture`

**Follow-ups:**

- How would you implement the combined check in Redis?
- What happens to correctness if the counter store is briefly unavailable?

## case-design-limit-003 --- Autoscaling increases traffic beyond a partner allowance

**question_id:** `case-design-limit-003`\
**topic_id:** `case-design-limit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Autoscaling increases traffic beyond a partner allowance. In a design review for quota enforcement, what would you change and how would you reproduce the failure?

**Architecture — Quota enforcement**

```architecture
Client > Gateway > Quota check > Service
Quota check > Atomic counter store > Expiry
```

**Answer**

Allocate bounded regional shares from the partner contract and reconcile outstanding allocations on scale-in.

**Design constraint** — Choose a quota key that represents the resource owner. Many independent callers can share an address and one caller can rotate addresses.

**Reproduce.** Double the gateway count under continuous load.

**Real-world example**

```text
Incident    Autoscaling increases traffic beyond a partner allowance
Exercise    Double the gateway count under continuous load
Design      Allocate bounded regional shares from the partner contract and reconcile outstanding allocations on scale-in
```

**Why the design works and where it can fail** — Each new instance applying the full partner limit multiplies the real call rate. Allocate shares of the partner allowance to regions or instances from a central budget, and return the share when an instance scales in. Alternatively route partner calls through one rate-limited egress component.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, throttling, architecture`

**Follow-ups:**

- How would you redistribute shares when one region is idle?
- What happens if an instance crashes without returning its share?

## case-design-limit-004 --- Every waiting client retries at the same reset instant

**question_id:** `case-design-limit-004`\
**topic_id:** `case-design-limit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Every waiting client retries at the same reset instant. In a design review for quota enforcement, what would you change and how would you reproduce the failure?

**Architecture — Quota enforcement**

```architecture
Client > Gateway > Quota check > Service
Quota check > Atomic counter store > Expiry
```

**Answer**

Return an explicit retry delay and add bounded client jitter after the minimum wait.

**Design constraint** — Choose a quota key that represents the resource owner. Many independent callers can share an address and one caller can rotate addresses.

**Reproduce.** Chart attempts around a synchronized window boundary.

**Real-world example**

```text
Incident    Every waiting client retries at the same reset instant
Exercise    Chart attempts around a synchronized window boundary
Design      Return an explicit retry delay and add bounded client jitter after the minimum wait
```

**Why the design works and where it can fail** — A fixed reset time makes every rejected client retry at the same instant, causing a new spike. Return `Retry-After` (or rate-limit headers) and ask clients to add random jitter after the minimum wait. Sliding windows or token buckets also spread load better than fixed windows.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, throttling, architecture`

**Follow-ups:**

- Which rate-limit headers would you return to clients?
- Why do token buckets reduce synchronized retries compared with fixed windows?

## case-design-limit-005 --- User identity changes midway through a checkout session

**question_id:** `case-design-limit-005`\
**topic_id:** `case-design-limit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

User identity changes midway through a checkout session. In a design review for quota enforcement, what would you change and how would you reproduce the failure?

**Architecture — Quota enforcement**

```architecture
Client > Gateway > Quota check > Service
Quota check > Atomic counter store > Expiry
```

**Answer**

Define a transition from anonymous to authenticated accounting without resetting the abuse budget.

**Design constraint** — Choose a quota key that represents the resource owner. Many independent callers can share an address and one caller can rotate addresses.

**Reproduce.** Sign in immediately after consuming guest allowance.

**Real-world example**

```text
Incident    User identity changes midway through a checkout session
Exercise    Sign in immediately after consuming guest allowance
Design      Define a transition from anonymous to authenticated accounting without resetting the abuse budget
```

**Why the design works and where it can fail** — Switching the quota key from IP or anonymous session to user ID at login can give an abuser a fresh budget. Carry the anonymous usage into the authenticated key for the rest of the session (or charge both keys), so logging in does not reset limits.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, throttling, architecture`

**Follow-ups:**

- What quota key would you use for an anonymous user behind a shared corporate IP address?
- How would you stop attackers creating many accounts to get fresh budgets?

## case-design-limit-006 --- A quota reset removes counters for in-flight work

**question_id:** `case-design-limit-006`\
**topic_id:** `case-design-limit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A quota reset removes counters for in-flight work. In a design review for quota enforcement, what would you change and how would you reproduce the failure?

**Architecture — Quota enforcement**

```architecture
Client > Gateway > Quota check > Service
Quota check > Atomic counter store > Expiry
```

**Answer**

Track concurrency leases separately from time-window request counts.

**Design constraint** — Choose a quota key that represents the resource owner. Many independent callers can share an address and one caller can rotate addresses.

**Reproduce.** Hold a slow request across the window boundary.

**Real-world example**

```text
Incident    A quota reset removes counters for in-flight work
Exercise    Hold a slow request across the window boundary
Design      Track concurrency leases separately from time-window request counts
```

**Why the design works and where it can fail** — Time-window counters reset regardless of what is still running. Track concurrency separately as leases: acquire on start, release on completion, with an expiry for crashed workers. Rate limits then control how often work starts, and concurrency limits control how much runs at once.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, throttling, architecture`

**Follow-ups:**

- How do you release a concurrency lease when a worker crashes?
- When would you use a concurrency limit instead of a rate limit?


## case-design-limit-incident-01 --- A fixed window allows twice the expected burst

**question_id:** `case-design-limit-incident-01`\
**topic_id:** `case-design-limit`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A fixed window allows twice the expected burst. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
bucket = timestamp // 60
```

**Answer**

**What happens.** A fixed window counts requests per calendar minute (`timestamp // 60`). A client can send the full limit at 12:00:59 and the full limit again at 12:01:00, which is twice the limit within two seconds, because the counter resets at the boundary.

**Safer design.** For a strict rolling quota, use a sliding-window log: store accepted request timestamps per key and admit a request only if fewer than `limit` fall in `(now − 60 s, now]`, checking and inserting atomically (for example a Redis sorted set in a Lua script). That is exact but stores one entry per request. A sliding-window counter (weighted previous and current window) or a token bucket is cheaper and close enough for most APIs, and the token bucket also allows a controlled burst.

**Failure path to test.** With a limit of 100 per minute, send 100 requests at 00:59 and 100 at 01:00, and assert the second batch is rejected under the sliding window. Run concurrent requests at the limit and assert none get through above it.

**Real-world example** — corrected fragment

```text
admit_if_below(key,now-60,now,limit)
```

**Regression check** — Submit the full quota at second 59 and retry at 61. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, scenario, expected, burst`

**Follow-ups:**

- What changes if clients connect through multiple regions?
- What would the caller observe during partial failure?

# TOPIC --- Dispatch coordination
**topic_id:** `case-design-ride`
**priority:** `Strong`

## case-design-ride-001 --- A driver accepts an offer after the rider cancels

**question_id:** `case-design-ride-001`\
**topic_id:** `case-design-ride`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A driver accepts an offer after the rider cancels. In a design review for dispatch coordination, what would you change and how would you reproduce the failure?

**Architecture — Dispatch coordination**

```architecture
Driver updates > Location index > Candidate search
Candidate search > Offer service > Assignment store > Rider
```

**Answer**

Condition assignment on an open request revision and release reservations when cancellation wins.

**Design constraint** — Treat the proximity index as a hint. Revalidate driver availability when accepting the offer and enforce one active assignment per driver.

**Reproduce.** Deliver acceptance immediately after cancellation.

**Real-world example**

```text
Incident    A driver accepts an offer after the rider cancels
Exercise    Deliver acceptance immediately after cancellation
Design      Condition assignment on an open request revision and release reservations when cancellation wins
```

**Why the design works and where it can fail** — The offer and the cancellation race on the same request. Make assignment a conditional write that succeeds only if the request is still open at the revision the offer was based on; if cancellation wins, release the driver reservation immediately. The driver app must handle "offer no longer available" gracefully.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, compensating-transaction, architecture`

**Follow-ups:**

- What does the driver see when their acceptance loses the race?
- How would you test this race deterministically?

## case-design-ride-002 --- Stale GPS points move a driver backwards on the map

**question_id:** `case-design-ride-002`\
**topic_id:** `case-design-ride`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Stale GPS points move a driver backwards on the map. In a design review for dispatch coordination, what would you change and how would you reproduce the failure?

**Architecture — Dispatch coordination**

```architecture
Driver updates > Location index > Candidate search
Candidate search > Offer service > Assignment store > Rider
```

**Answer**

Apply position updates by device session and monotonic sample sequence.

**Design constraint** — Treat the proximity index as a hint. Revalidate driver availability when accepting the offer and enforce one active assignment per driver.

**Reproduce.** Deliver a buffered older sample after a newer one.

**Real-world example**

```text
Incident    Stale GPS points move a driver backwards on the map
Exercise    Deliver a buffered older sample after a newer one
Design      Apply position updates by device session and monotonic sample sequence
```

**Why the design works and where it can fail** — Mobile networks deliver GPS samples out of order. Each device session sends a monotonic sequence number, and the location index ignores samples older than the latest accepted one. A new session (app restart) starts a new sequence, so include the session ID in the comparison.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, compensating-transaction, architecture`

**Follow-ups:**

- Why is the device timestamp alone not reliable for ordering?
- How would you smooth jitter on the map without hiding real movement?

## case-design-ride-003 --- The closest driver is across an impassable river

**question_id:** `case-design-ride-003`\
**topic_id:** `case-design-ride`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

The closest driver is across an impassable river. In a design review for dispatch coordination, what would you change and how would you reproduce the failure?

**Architecture — Dispatch coordination**

```architecture
Driver updates > Location index > Candidate search
Candidate search > Offer service > Assignment store > Rider
```

**Answer**

Use geospatial distance for shortlisting and road travel time for final ranking.

**Design constraint** — Treat the proximity index as a hint. Revalidate driver availability when accepting the offer and enforce one active assignment per driver.

**Reproduce.** Compare nearby drivers on opposite sides of a bridge.

**Real-world example**

```text
Incident    The closest driver is across an impassable river
Exercise    Compare nearby drivers on opposite sides of a bridge
Design      Use geospatial distance for shortlisting and road travel time for final ranking
```

**Why the design works and where it can fail** — Straight-line distance is fast and good for shortlisting, but ignores rivers, highways and one-way streets. Shortlist by geospatial distance, then rank the shortlist by estimated travel time from a routing service. The routing call adds latency, so limit the shortlist size and cache travel times briefly.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, compensating-transaction, architecture`

**Follow-ups:**

- How large should the shortlist be?
- What would you do if the routing service is down?

## case-design-ride-004 --- Drivers near a tile boundary receive too few offers

**question_id:** `case-design-ride-004`\
**topic_id:** `case-design-ride`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Drivers near a tile boundary receive too few offers. In a design review for dispatch coordination, what would you change and how would you reproduce the failure?

**Architecture — Dispatch coordination**

```architecture
Driver updates > Location index > Candidate search
Candidate search > Offer service > Assignment store > Rider
```

**Answer**

Search intersecting neighbors and deduplicate candidates by stable driver ID.

**Design constraint** — Treat the proximity index as a hint. Revalidate driver availability when accepting the offer and enforce one active assignment per driver.

**Reproduce.** Place a rider and driver on opposite edges of adjacent cells.

**Real-world example**

```text
Incident    Drivers near a tile boundary receive too few offers
Exercise    Place a rider and driver on opposite edges of adjacent cells
Design      Search intersecting neighbors and deduplicate candidates by stable driver ID
```

**Why the design works and where it can fail** — A rider near a tile edge is close to drivers in neighbouring tiles. Query the rider's tile plus all intersecting neighbours (or use a radius query on the index), then deduplicate drivers by ID, since a moving driver can appear in two tiles during an update.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, compensating-transaction, architecture`

**Follow-ups:**

- How would you choose the tile size?
- What index structure would you use for driver locations, and why?

## case-design-ride-005 --- A ride estimate changes while the user confirms

**question_id:** `case-design-ride-005`\
**topic_id:** `case-design-ride`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A ride estimate changes while the user confirms. In a design review for dispatch coordination, what would you change and how would you reproduce the failure?

**Architecture — Dispatch coordination**

```architecture
Driver updates > Location index > Candidate search
Candidate search > Offer service > Assignment store > Rider
```

**Answer**

Issue a time-limited quote ID and require explicit acceptance of any replacement price.

**Design constraint** — Treat the proximity index as a hint. Revalidate driver availability when accepting the offer and enforce one active assignment per driver.

**Reproduce.** Submit a quote just after expiration.

**Real-world example**

```text
Incident    A ride estimate changes while the user confirms
Exercise    Submit a quote just after expiration
Design      Issue a time-limited quote ID and require explicit acceptance of any replacement price
```

**Why the design works and where it can fail** — Prices change with demand, so the confirmed price must be the one the user saw. Issue a quote with an ID and expiry; booking must reference a valid quote, and if it expired, the new price must be shown and explicitly accepted. Never silently substitute a higher price at booking time.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, compensating-transaction, architecture`

**Follow-ups:**

- How long should a quote be valid?
- How do you prevent clients from forging or reusing quotes?

## case-design-ride-006 --- Driver location remains visible after trip completion

**question_id:** `case-design-ride-006`\
**topic_id:** `case-design-ride`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Driver location remains visible after trip completion. In a design review for dispatch coordination, what would you change and how would you reproduce the failure?

**Architecture — Dispatch coordination**

```architecture
Driver updates > Location index > Candidate search
Candidate search > Offer service > Assignment store > Rider
```

**Answer**

Terminate trip-scoped location grants and detach subscriptions at the terminal transition.

**Design constraint** — Treat the proximity index as a hint. Revalidate driver availability when accepting the offer and enforce one active assignment per driver.

**Reproduce.** Keep the rider app open while the driver begins another trip.

**Real-world example**

```text
Incident    Driver location remains visible after trip completion
Exercise    Keep the rider app open while the driver begins another trip
Design      Terminate trip-scoped location grants and detach subscriptions at the terminal transition
```

**Why the design works and where it can fail** — Location sharing should be scoped to the trip. On the transition to completed or cancelled, revoke the rider's location grant and close subscriptions server-side, rather than relying on the client to stop polling. Keep trip location history only as long as your retention policy allows.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, compensating-transaction, architecture`

**Follow-ups:**

- Which components hold subscriptions that must be closed at trip end?
- How long would you retain trip location history, and who can access it?


## case-design-ride-incident-01 --- Two drivers accept a single ride

**question_id:** `case-design-ride-incident-01`\
**topic_id:** `case-design-ride`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Two drivers accept a single ride. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
ride.driver = driver
```

**Answer**

**What happens.** Two drivers tap Accept within milliseconds. Both requests read the ride as `pending`, both set `ride.driver`, and both saves succeed. The last write wins in the database, but both drivers were told they got the ride and both start driving.

**Safer design.** Make the assignment a single conditional write: `UPDATE rides SET driver = @d, status = 'assigned' WHERE id = @id AND status = 'pending'`, and check the affected-row count. Exactly one request changes the row, and the other gets 0 rows and is told the ride was taken. The same idea works with an ETag or version check, or a compare-and-swap in a key-value store. Send the confirmation to the driver only after the write succeeds.

**Failure path to test.** Fire two accept requests concurrently (with a barrier so they really overlap) and assert one success, one "already assigned" response, and exactly one driver stored.

**Real-world example** — corrected fragment

```text
assigned = compare_exchange(ride.id,"pending",driver)
```

**Regression check** — Race two accepts and emit one confirmation. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, scenario, single, ride`

**Follow-ups:**

- What changes if the winning driver immediately disconnects?
- What would the caller observe during partial failure?

# TOPIC --- Telemetry aggregation
**topic_id:** `case-design-metrics`
**priority:** `Strong`

## case-design-metrics-001 --- A fleet latency chart averages instance percentiles

**question_id:** `case-design-metrics-001`\
**topic_id:** `case-design-metrics`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A fleet latency chart averages instance percentiles. In a design review for telemetry aggregation, what would you change and how would you reproduce the failure?

**Architecture — Telemetry aggregation**

```architecture
Applications > Collector > Partitioned log > Rollups > Time-series store
Dashboard > Query service > Time-series store
```

**Answer**

Merge compatible histogram buckets and derive the requested quantile from combined counts.

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Reproduce.** Compare a busy fast instance with a quiet slow instance.

**Real-world example**

```text
Incident    A fleet latency chart averages instance percentiles
Exercise    Compare a busy fast instance with a quiet slow instance
Design      Merge compatible histogram buckets and derive the requested quantile from combined counts
```

**Why the design works and where it can fail** — Averaging per-instance p99 values is mathematically wrong and usually understates the fleet tail. Collect histograms with compatible bucket boundaries, sum the buckets across instances, then compute the quantile from the merged counts. This needs agreement on bucket layouts across services.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, pipes-and-filters, architecture`

**Follow-ups:**

- What happens if two services use different histogram buckets?
- When is an average of percentiles misleading in practice? Give an example.

## case-design-metrics-002 --- A restarted process produces a negative request rate

**question_id:** `case-design-metrics-002`\
**topic_id:** `case-design-metrics`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A restarted process produces a negative request rate. In a design review for telemetry aggregation, what would you change and how would you reproduce the failure?

**Architecture — Telemetry aggregation**

```architecture
Applications > Collector > Partitioned log > Rollups > Time-series store
Dashboard > Query service > Time-series store
```

**Answer**

Detect counter resets per process before aggregating positive deltas.

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Reproduce.** Restart one replica during a measurement window.

**Real-world example**

```text
Incident    A restarted process produces a negative request rate
Exercise    Restart one replica during a measurement window
Design      Detect counter resets per process before aggregating positive deltas
```

**Why the design works and where it can fail** — Counters restart at zero when a process restarts, so a naive delta goes negative. Detect resets per process (a value lower than the previous sample) and treat the new value as the delta, as Prometheus `rate()` does, before summing across processes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, pipes-and-filters, architecture`

**Follow-ups:**

- Why must reset detection happen before aggregating across processes?
- How do you handle a counter that wraps around at its maximum value?

## case-design-metrics-003 --- Missing samples make an unavailable service look healthy

**question_id:** `case-design-metrics-003`\
**topic_id:** `case-design-metrics`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Missing samples make an unavailable service look healthy. In a design review for telemetry aggregation, what would you change and how would you reproduce the failure?

**Architecture — Telemetry aggregation**

```architecture
Applications > Collector > Partitioned log > Rollups > Time-series store
Dashboard > Query service > Time-series store
```

**Answer**

Track freshness and surface an explicit unknown state alongside the last measured value.

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Reproduce.** Stop the exporter without changing the application.

**Real-world example**

```text
Incident    Missing samples make an unavailable service look healthy
Exercise    Stop the exporter without changing the application
Design      Track freshness and surface an explicit unknown state alongside the last measured value
```

**Why the design works and where it can fail** — Missing data is not "healthy". Track sample freshness and show an explicit "no data" or "stale" state when it exceeds a threshold. Alerts should fire on absence (for example Prometheus `absent()` or a heartbeat metric) as well as on bad values.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, pipes-and-filters, architecture`

**Follow-ups:**

- How would you alert on a service that stops sending metrics?
- What freshness threshold would you use for a dashboard tile?

## case-design-metrics-004 --- A dashboard double counts during a resolution switch

**question_id:** `case-design-metrics-004`\
**topic_id:** `case-design-metrics`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A dashboard double counts during a resolution switch. In a design review for telemetry aggregation, what would you change and how would you reproduce the failure?

**Architecture — Telemetry aggregation**

```architecture
Applications > Collector > Partitioned log > Rollups > Time-series store
Dashboard > Query service > Time-series store
```

**Answer**

Use nonoverlapping half-open ranges for recent samples and completed rollups.

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Reproduce.** Request a range centered exactly on a rollup boundary.

**Real-world example**

```text
Incident    A dashboard double counts during a resolution switch
Exercise    Request a range centered exactly on a rollup boundary
Design      Use nonoverlapping half-open ranges for recent samples and completed rollups
```

**Why the design works and where it can fail** — When a dashboard combines raw recent samples with older rollups, overlapping ranges are counted twice. Use half-open intervals, `[start, end)`: raw data covers from the last completed rollup boundary onwards and rollups cover everything before it. The boundary is defined by rollup completion, not by wall-clock time.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, pipes-and-filters, architecture`

**Follow-ups:**

- Why half-open intervals instead of closed ones?
- How does the query service know which rollups are complete?

## case-design-metrics-005 --- Late telemetry rewrites a closed billing interval

**question_id:** `case-design-metrics-005`\
**topic_id:** `case-design-metrics`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Late telemetry rewrites a closed billing interval. In a design review for telemetry aggregation, what would you change and how would you reproduce the failure?

**Architecture — Telemetry aggregation**

```architecture
Applications > Collector > Partitioned log > Rollups > Time-series store
Dashboard > Query service > Time-series store
```

**Answer**

Define a lateness watermark and record subsequent financial changes as auditable adjustments.

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Reproduce.** Deliver delayed usage after invoice generation.

**Real-world example**

```text
Incident    Late telemetry rewrites a closed billing interval
Exercise    Deliver delayed usage after invoice generation
Design      Define a lateness watermark and record subsequent financial changes as auditable adjustments
```

**Why the design works and where it can fail** — Billing totals must not change silently after an invoice is issued. Define a lateness watermark: data arriving before it updates the open interval, and data after it is recorded as an explicit, auditable adjustment in a later period. Telemetry dashboards can still show the corrected history.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, pipes-and-filters, architecture`

**Follow-ups:**

- How would you choose the lateness watermark for billing?
- How do billing adjustments appear on the customer's next invoice?

## case-design-metrics-006 --- A new label makes old and new series incomparable

**question_id:** `case-design-metrics-006`\
**topic_id:** `case-design-metrics`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A new label makes old and new series incomparable. In a design review for telemetry aggregation, what would you change and how would you reproduce the failure?

**Architecture — Telemetry aggregation**

```architecture
Applications > Collector > Partitioned log > Rollups > Time-series store
Dashboard > Query service > Time-series store
```

**Answer**

Publish a versioned metric definition and aggregate both shapes to shared dimensions during migration.

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Reproduce.** Roll out the new instrumentation to half the fleet.

**Real-world example**

```text
Incident    A new label makes old and new series incomparable
Exercise    Roll out the new instrumentation to half the fleet
Design      Publish a versioned metric definition and aggregate both shapes to shared dimensions during migration
```

**Why the design works and where it can fail** — Adding a label splits one series into many, so before/after comparisons break. Version the metric definition, and during migration aggregate both shapes to the shared label set so dashboards show a continuous line. Watch cardinality: a new label with high variety (like user ID) can overload the time-series store.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, pipes-and-filters, architecture`

**Follow-ups:**

- How would you review new labels for cardinality risk?
- How long would you keep emitting the old metric shape?

## case-design-metrics-incident-01 --- A fleet dashboard averages incompatible percentiles

**question_id:** `case-design-metrics-incident-01`\
**topic_id:** `case-design-metrics`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A fleet dashboard averages incompatible percentiles. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
mean(node_p99)
```

**Answer**

**What happens.** The dashboard averages each node's p99 to get a "fleet p99". Percentiles don't combine that way. A node handling 10 requests with a p99 of 5 s weighs the same as one handling a million requests, and the true fleet p99 depends on the full distribution, so the result can be far from reality in either direction.

**Safer design.** Have each node export histograms with the same bucket boundaries (Prometheus histograms, OpenTelemetry explicit or exponential buckets) or mergeable sketches such as t-digest or DDSketch. Sum the bucket counts across nodes and estimate the quantile from the merged histogram. Show request counts alongside, and keep per-node p99 as its own view for finding a bad node.

**Failure path to test.** Two nodes: one with 1,000 fast requests and one with 10 slow ones. Assert the merged p99 reflects the request-weighted distribution and differs from the mean of the two node p99s.

**Real-world example** — corrected fragment

```text
p99 = quantile(merge(histograms),.99)
```

**Regression check** — Compare a busy fast node and a quiet slow node against raw samples. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, scenario, incompatible, percentiles`

**Follow-ups:**

- What changes if the histograms have incompatible buckets?
- What would the caller observe during partial failure?
