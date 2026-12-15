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
```

**Answer**

Merge read cursors using the highest acknowledged sequence per user and conversation.

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Unread counts rise when an old phone reconnects
Exercise    Replay a cursor of 18 after 25 and retain 25
Design      Merge read cursors using the highest acknowledged sequence per user and conversation
```

**Review question** — what should be observable during recovery? Capture a trace across `Socket gateway` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Socket gateway boundary?
- Which guarantee must survive a partial rollout?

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
```

**Answer**

Send an opaque wake-up identifier and fetch currently visible content after authentication.

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Push preview leaks a deleted message
Exercise    Delete a message while the phone is offline and inspect its lock screen
Design      Send an opaque wake-up identifier and fetch currently visible content after authentication
```

**Review question** — what should be observable during recovery? Capture a trace across `Socket gateway` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Socket gateway boundary?
- Which guarantee must survive a partial rollout?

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
```

**Answer**

Authorize history against membership intervals using the server sequence at join and leave.

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Rejoining a room exposes messages from a private interval
Exercise    Request a page that straddles both boundaries
Design      Authorize history against membership intervals using the server sequence at join and leave
```

**Review question** — what should be observable during recovery? Capture a trace across `Socket gateway` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Socket gateway boundary?
- Which guarantee must survive a partial rollout?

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
```

**Answer**

Resolve a room by tenant and stable room key before routing a socket subscription.

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Two tenants choose the same room alias
Exercise    Join general in two tenants and verify isolated streams
Design      Resolve a room by tenant and stable room key before routing a socket subscription
```

**Review question** — what should be observable during recovery? Capture a trace across `Socket gateway` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Socket gateway boundary?
- Which guarantee must survive a partial rollout?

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
```

**Answer**

Schedule bounded queues per conversation with a fair writer and resume cursors.

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A busy chat hides urgent direct messages on one socket
Exercise    Flood one room and measure delivery time for another
Design      Schedule bounded queues per conversation with a fair writer and resume cursors
```

**Review question** — what should be observable during recovery? Capture a trace across `Socket gateway` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Socket gateway boundary?
- Which guarantee must survive a partial rollout?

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
```

**Answer**

Version event envelopes and let readers advance past unknown optional records.

**Design constraint** — Keep delivery and read receipts independent. A device can accept an envelope while the conversation remains unopened.

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Old mobile clients crash on a new reaction event
Exercise    Replay a reaction between two supported text messages on an older client
Design      Version event envelopes and let readers advance past unknown optional records
```

**Review question** — what should be observable during recovery? Capture a trace across `Socket gateway` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Conversation delivery, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Socket gateway boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Ranking changes repeat items across a scrolling session
Exercise    Refresh scores between pages while keeping the original cursor
Design      Pin the ranking epoch and use a stable score plus post ID cursor within that epoch
```

**Review question** — what should be observable during recovery? Capture a trace across `Post store` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, materialized-view, architecture`

**Follow-ups:**

- What evidence would you collect at the Post store boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A muted author returns through a quoted post
Exercise    Quote a muted account from a followed account
Design      Apply mute rules to quoted origins as well as top-level authors before rendering
```

**Review question** — what should be observable during recovery? Capture a trace across `Post store` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, materialized-view, architecture`

**Follow-ups:**

- What evidence would you collect at the Post store boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Following a creator produces an empty inbox for hours
Exercise    Publish during the backfill and inspect the merged boundary
Design      Backfill a bounded recent window and merge it with live delivery by post ID
```

**Review question** — what should be observable during recovery? Capture a trace across `Post store` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, materialized-view, architecture`

**Follow-ups:**

- What evidence would you collect at the Post store boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    One news story occupies every recommendation slot
Exercise    Rank syndicated copies above all independent stories
Design      Cluster related candidates by canonical story and impose a per-cluster display limit
```

**Review question** — what should be observable during recovery? Capture a trace across `Post store` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, materialized-view, architecture`

**Follow-ups:**

- What evidence would you collect at the Post store boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Sponsored insertions shift organic pagination
Exercise    Change the ad frequency between successive page requests
Design      Advance the organic cursor only for consumed organic records and track ad slots separately
```

**Review question** — what should be observable during recovery? Capture a trace across `Post store` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, materialized-view, architecture`

**Follow-ups:**

- What evidence would you collect at the Post store boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A ranking experiment pollutes another cohort's cache
Exercise    Compare two cohort requests for the same account snapshot
Design      Include the experiment assignment and ranking model revision in cached ranking keys
```

**Review question** — what should be observable during recovery? Capture a trace across `Post store` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Feed ranking, materialized-view, architecture`

**Follow-ups:**

- What evidence would you collect at the Post store boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A remote cursor drifts after a paragraph insertion
Exercise    Insert a paragraph before an active remote selection
Design      Anchor presence to stable character identifiers and resolve positions against the current document
```

**Review question** — what should be observable during recovery? Capture a trace across `Session server` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Session server boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Undo removes text typed by a collaborator
Exercise    Interleave local and remote insertions before undo
Design      Record operation authorship and generate an inverse for the local contribution in the current revision
```

**Review question** — what should be observable during recovery? Capture a trace across `Session server` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Session server boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A stale offline edit references compacted tombstones
Exercise    Reconnect a client older than the compaction horizon
Design      Require a snapshot refresh below a retention watermark and surface unmappable edits for reconciliation
```

**Review question** — what should be observable during recovery? Capture a trace across `Session server` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Session server boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A deleted document reappears when an offline tab reconnects
Exercise    Recreate a file with the same display name before reconnecting
Design      Persist a deletion epoch and reject operations belonging to an older document incarnation
```

**Review question** — what should be observable during recovery? Capture a trace across `Session server` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Session server boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Two live tabs issue identical edit sequence numbers
Exercise    Edit concurrently in two tabs belonging to one user
Design      Namespace counters by replica identity and persist the replica key with pending operations
```

**Review question** — what should be observable during recovery? Capture a trace across `Session server` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Session server boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A reviewer sees comments attached to unrelated replacement text
Exercise    Replace an entire annotated section and reopen the review
Design      Preserve range identities and mark a thread orphaned if both anchors disappear
```

**Review question** — what should be observable during recovery? Capture a trace across `Session server` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Collaborative editing, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Session server boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Converted journal lines leave a one-cent residual
Exercise    Split a converted payment across three beneficiaries
Design      Balance each currency independently with explicit exchange and rounding accounts
```

**Review question** — what should be observable during recovery? Capture a trace across `Ledger service` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Ledger service boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Partial refunds collectively exceed the captured payment
Exercise    Race two refunds each worth sixty percent of the capture
Design      Reserve refundable value atomically against the capture including pending refunds
```

**Review question** — what should be observable during recovery? Capture a trace across `Ledger service` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Ledger service boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A settlement file arrives after the accounting period closes
Exercise    Import a late settlement after locking last month
Design      Post an adjustment in the open period and preserve the original effective date for reporting
```

**Review question** — what should be observable during recovery? Capture a trace across `Ledger service` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Ledger service boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A card authorization expires during capture
Exercise    Deliver expiry and provider confirmation in both orders
Design      Serialize release and capture on the hold state and reconcile ambiguous provider outcomes before freeing funds
```

**Review question** — what should be observable during recovery? Capture a trace across `Ledger service` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Ledger service boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    The same banking reference appears in two provider accounts
Exercise    Import equal transaction references from different accounts
Design      Scope reconciliation keys by institution and source account plus the provider transaction identifier
```

**Review question** — what should be observable during recovery? Capture a trace across `Ledger service` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Ledger service boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A finance export mixes journal positions across pages
Exercise    Append a correction halfway through an export
Design      Bound the export by a committed journal watermark and paginate by immutable posting key
```

**Review question** — what should be observable during recovery? Capture a trace across `Ledger service` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Ledger reconciliation, event-sourcing, architecture`

**Follow-ups:**

- What evidence would you collect at the Ledger service boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A webhook URL changes while customer data is queued
Exercise    Change the destination during an outage
Design      Suspend pending deliveries until the new destination is verified and reauthorize any replay
```

**Review question** — what should be observable during recovery? Capture a trace across `Outbox` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, queue-based-load-leveling, architecture`

**Follow-ups:**

- What evidence would you collect at the Outbox boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Historical webhook replay triggers live billing
Exercise    Replay a paid event into a sandbox and check production counters
Design      Isolate replay credentials and endpoints from side-effecting production handlers
```

**Review question** — what should be observable during recovery? Capture a trace across `Outbox` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, queue-based-load-leveling, architecture`

**Follow-ups:**

- What evidence would you collect at the Outbox boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A receiver rejects signed payloads after pretty printing
Exercise    Change whitespace without changing the parsed object
Design      Verify the signature against the exact transmitted bytes before parsing JSON
```

**Review question** — what should be observable during recovery? Capture a trace across `Outbox` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, queue-based-load-leveling, architecture`

**Follow-ups:**

- What evidence would you collect at the Outbox boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A slow tenant blocks all outgoing callbacks
Exercise    Delay one receiver while tracking unrelated queue age
Design      Limit in-flight calls per destination and rotate among eligible tenants
```

**Review question** — what should be observable during recovery? Capture a trace across `Outbox` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, queue-based-load-leveling, architecture`

**Follow-ups:**

- What evidence would you collect at the Outbox boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A webhook subscription is disabled with retries outstanding
Exercise    Disable then re-enable before a scheduled retry fires
Design      Check subscription generation at dispatch and cancel jobs for retired generations
```

**Review question** — what should be observable during recovery? Capture a trace across `Outbox` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, queue-based-load-leveling, architecture`

**Follow-ups:**

- What evidence would you collect at the Outbox boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    New subscribers receive events created before enrollment
Exercise    Delay queue processing until after a new subscription is created
Design      Record an activation watermark and evaluate eligibility against original event position
```

**Review question** — what should be observable during recovery? Capture a trace across `Outbox` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Webhook operations, queue-based-load-leveling, architecture`

**Follow-ups:**

- What evidence would you collect at the Outbox boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A local recurring job runs twice when daylight saving ends
Exercise    Simulate both occurrences of the repeated hour
Design      Define whether the occurrence key represents wall time or an instant and persist the chosen offset
```

**Review question** — what should be observable during recovery? Capture a trace across `Due scan` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scheduler-agent-supervisor, architecture`

**Follow-ups:**

- What evidence would you collect at the Due scan boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A monthly schedule skips short months unintentionally
Exercise    Advance January 31 through February into March
Design      Define a last-day policy and derive each date from the original anchor day
```

**Review question** — what should be observable during recovery? Capture a trace across `Due scan` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scheduler-agent-supervisor, architecture`

**Follow-ups:**

- What evidence would you collect at the Due scan boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A scheduler restart floods a downstream provider with missed runs
Exercise    Restore service after missing a full day of hourly work
Design      Classify schedules as catch-up or coalescing and throttle replay against a separate budget
```

**Review question** — what should be observable during recovery? Capture a trace across `Due scan` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scheduler-agent-supervisor, architecture`

**Follow-ups:**

- What evidence would you collect at the Due scan boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A schedule edit mutates parameters of already running tasks
Exercise    Change a template while an earlier run is retrying
Design      Capture an immutable definition revision and arguments when creating each run
```

**Review question** — what should be observable during recovery? Capture a trace across `Due scan` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scheduler-agent-supervisor, architecture`

**Follow-ups:**

- What evidence would you collect at the Due scan boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    An obsolete worker publishes after a lease transfer
Exercise    Pause the first worker until a successor commits
Design      Require a monotonically increasing fencing token at the result store
```

**Review question** — what should be observable during recovery? Capture a trace across `Due scan` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scheduler-agent-supervisor, architecture`

**Follow-ups:**

- What evidence would you collect at the Due scan boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A scheduled report starts before all partitions close
Exercise    Delay one partition beyond the nominal start time
Design      Gate dispatch on per-partition completion markers for the reporting interval
```

**Review question** — what should be observable during recovery? Capture a trace across `Due scan` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Scheduler recovery, scheduler-agent-supervisor, architecture`

**Follow-ups:**

- What evidence would you collect at the Due scan boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Chunk cleanup deletes part of an unfinished upload
Exercise    Run cleanup between the last chunk and manifest publication
Design      Lease staged chunks until manifest commit or session expiry and recheck references before deletion
```

**Review question** — what should be observable during recovery? Capture a trace across `Chunk upload` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `File synchronization, valet-key, architecture`

**Follow-ups:**

- What evidence would you collect at the Chunk upload boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A case-only rename breaks synchronization across operating systems
Exercise    Rename Notes to notes on a case-sensitive client
Design      Compare normalized names under a declared portability policy and preserve display spelling separately
```

**Review question** — what should be observable during recovery? Capture a trace across `Chunk upload` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `File synchronization, valet-key, architecture`

**Follow-ups:**

- What evidence would you collect at the Chunk upload boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    An interrupted folder move duplicates a subtree
Exercise    Disconnect while descendants are still syncing
Design      Represent the move as a parent change on a stable folder ID with a revision precondition
```

**Review question** — what should be observable during recovery? Capture a trace across `Chunk upload` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `File synchronization, valet-key, architecture`

**Follow-ups:**

- What evidence would you collect at the Chunk upload boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Deduplicated storage charges the wrong customer
Exercise    Upload identical files from two accounts and delete one copy
Design      Keep tenant-level logical usage separate from physical chunk reference counts
```

**Review question** — what should be observable during recovery? Capture a trace across `Chunk upload` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `File synchronization, valet-key, architecture`

**Follow-ups:**

- What evidence would you collect at the Chunk upload boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A shared file link survives an ownership transfer
Exercise    Follow a previously issued link after the transfer
Design      Bind grants to an ownership epoch and require fresh authorization after transfer
```

**Review question** — what should be observable during recovery? Capture a trace across `Chunk upload` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `File synchronization, valet-key, architecture`

**Follow-ups:**

- What evidence would you collect at the Chunk upload boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A sync client misses changes while taking its initial snapshot
Exercise    Delete a file while the client is midway through initial enumeration
Design      Capture a stable snapshot cursor and replay later changes before entering live mode
```

**Review question** — what should be observable during recovery? Capture a trace across `Chunk upload` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `File synchronization, valet-key, architecture`

**Follow-ups:**

- What evidence would you collect at the Chunk upload boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Adaptive playback jumps when quality changes
Exercise    Switch bitrate at every available boundary
Design      Align segment boundaries and keyframes across renditions on a common timeline
```

**Review question** — what should be observable during recovery? Capture a trace across `Source bucket` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, pipes-and-filters, architecture`

**Follow-ups:**

- What evidence would you collect at the Source bucket boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A corrected subtitle track stays stale at the edge
Exercise    Replace one cue with an already warm cache
Design      Version subtitle URLs and publish a manifest that points to the new revision
```

**Review question** — what should be observable during recovery? Capture a trace across `Source bucket` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, pipes-and-filters, architecture`

**Follow-ups:**

- What evidence would you collect at the Source bucket boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Video thumbnails expose content before moderation
Exercise    Delay moderation while requesting a thumbnail
Design      Keep derivatives private until a publication decision covers the corresponding source revision
```

**Review question** — what should be observable during recovery? Capture a trace across `Source bucket` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, pipes-and-filters, architecture`

**Follow-ups:**

- What evidence would you collect at the Source bucket boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A late encoder replaces a newer video upload
Exercise    Complete a slow earlier encode after its replacement
Design      Condition manifest publication on the active source generation
```

**Review question** — what should be observable during recovery? Capture a trace across `Source bucket` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, pipes-and-filters, architecture`

**Follow-ups:**

- What evidence would you collect at the Source bucket boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    The first minute plays but viewers cannot seek
Exercise    Seek into the final third from an empty client cache
Design      Validate segment indexes and byte-range support through the actual distribution path
```

**Review question** — what should be observable during recovery? Capture a trace across `Source bucket` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, pipes-and-filters, architecture`

**Follow-ups:**

- What evidence would you collect at the Source bucket boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A live stream ends while viewers are behind the live edge
Exercise    End a stream with viewers five minutes behind
Design      Retain a final playlist and segments through the promised catch-up period
```

**Review question** — what should be observable during recovery? Capture a trace across `Source bucket` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Video delivery, pipes-and-filters, architecture`

**Follow-ups:**

- What evidence would you collect at the Source bucket boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    An earlier autocomplete response replaces a longer query
Exercise    Return results for ca after results for cat
Design      Tag requests with a monotonically increasing input revision and render only the current one
```

**Review question** — what should be observable during recovery? Capture a trace across `Change stream` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, materialized-view, architecture`

**Follow-ups:**

- What evidence would you collect at the Change stream boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Accent folding collapses two different catalog products
Exercise    Index two products that differ only by an accent
Design      Map normalized text to a set of product IDs and preserve exact spelling as a ranking feature
```

**Review question** — what should be observable during recovery? Capture a trace across `Change stream` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, materialized-view, architecture`

**Follow-ups:**

- What evidence would you collect at the Change stream boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    An empty prefix overloads the suggestion index
Exercise    Clear the search box across many concurrent sessions
Design      Serve a bounded curated list for blank input and enforce a minimum search length for broad prefixes
```

**Review question** — what should be observable during recovery? Capture a trace across `Change stream` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, materialized-view, architecture`

**Follow-ups:**

- What evidence would you collect at the Change stream boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A single automated client poisons trending suggestions
Exercise    Replay one query thousands of times from one session
Design      Limit contributions per source and aggregate distinct eligible sessions before promotion
```

**Review question** — what should be observable during recovery? Capture a trace across `Change stream` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, materialized-view, architecture`

**Follow-ups:**

- What evidence would you collect at the Change stream boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Localized suggestions appear under the wrong language
Exercise    Alternate languages for an identical prefix
Design      Partition candidate caches by locale and use a deterministic fallback chain
```

**Review question** — what should be observable during recovery? Capture a trace across `Change stream` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, materialized-view, architecture`

**Follow-ups:**

- What evidence would you collect at the Change stream boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A product removal never reaches a rebuilt suggestion index
Exercise    Remove an item while a full rebuild is in progress
Design      Replay deletions from the snapshot watermark before switching the index alias
```

**Review question** — what should be observable during recovery? Capture a trace across `Change stream` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Search suggestions, materialized-view, architecture`

**Follow-ups:**

- What evidence would you collect at the Change stream boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A costly report consumes the same quota as a cheap lookup
Exercise    Mix long reports and cheap lookups under one budget
Design      Assign weighted costs and reserve enough tokens atomically before execution
```

**Review question** — what should be observable during recovery? Capture a trace across `Gateway` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, throttling, architecture`

**Follow-ups:**

- What evidence would you collect at the Gateway boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Failed quota checks debit one of two nested budgets
Exercise    Exhaust one budget while leaving the other available
Design      Evaluate global and tenant budgets in one atomic decision or compensate partial reservations
```

**Review question** — what should be observable during recovery? Capture a trace across `Gateway` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, throttling, architecture`

**Follow-ups:**

- What evidence would you collect at the Gateway boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Autoscaling increases traffic beyond a partner allowance
Exercise    Double the gateway count under continuous load
Design      Allocate bounded regional shares from the partner contract and reconcile outstanding allocations on scale-in
```

**Review question** — what should be observable during recovery? Capture a trace across `Gateway` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, throttling, architecture`

**Follow-ups:**

- What evidence would you collect at the Gateway boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Every waiting client retries at the same reset instant
Exercise    Chart attempts around a synchronized window boundary
Design      Return an explicit retry delay and add bounded client jitter after the minimum wait
```

**Review question** — what should be observable during recovery? Capture a trace across `Gateway` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, throttling, architecture`

**Follow-ups:**

- What evidence would you collect at the Gateway boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    User identity changes midway through a checkout session
Exercise    Sign in immediately after consuming guest allowance
Design      Define a transition from anonymous to authenticated accounting without resetting the abuse budget
```

**Review question** — what should be observable during recovery? Capture a trace across `Gateway` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, throttling, architecture`

**Follow-ups:**

- What evidence would you collect at the Gateway boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A quota reset removes counters for in-flight work
Exercise    Hold a slow request across the window boundary
Design      Track concurrency leases separately from time-window request counts
```

**Review question** — what should be observable during recovery? Capture a trace across `Gateway` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Quota enforcement, throttling, architecture`

**Follow-ups:**

- What evidence would you collect at the Gateway boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A driver accepts an offer after the rider cancels
Exercise    Deliver acceptance immediately after cancellation
Design      Condition assignment on an open request revision and release reservations when cancellation wins
```

**Review question** — what should be observable during recovery? Capture a trace across `Location index` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, compensating-transaction, architecture`

**Follow-ups:**

- What evidence would you collect at the Location index boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Stale GPS points move a driver backwards on the map
Exercise    Deliver a buffered older sample after a newer one
Design      Apply position updates by device session and monotonic sample sequence
```

**Review question** — what should be observable during recovery? Capture a trace across `Location index` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, compensating-transaction, architecture`

**Follow-ups:**

- What evidence would you collect at the Location index boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    The closest driver is across an impassable river
Exercise    Compare nearby drivers on opposite sides of a bridge
Design      Use geospatial distance for shortlisting and road travel time for final ranking
```

**Review question** — what should be observable during recovery? Capture a trace across `Location index` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, compensating-transaction, architecture`

**Follow-ups:**

- What evidence would you collect at the Location index boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Drivers near a tile boundary receive too few offers
Exercise    Place a rider and driver on opposite edges of adjacent cells
Design      Search intersecting neighbors and deduplicate candidates by stable driver ID
```

**Review question** — what should be observable during recovery? Capture a trace across `Location index` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, compensating-transaction, architecture`

**Follow-ups:**

- What evidence would you collect at the Location index boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A ride estimate changes while the user confirms
Exercise    Submit a quote just after expiration
Design      Issue a time-limited quote ID and require explicit acceptance of any replacement price
```

**Review question** — what should be observable during recovery? Capture a trace across `Location index` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, compensating-transaction, architecture`

**Follow-ups:**

- What evidence would you collect at the Location index boundary?
- Which guarantee must survive a partial rollout?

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

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Driver location remains visible after trip completion
Exercise    Keep the rider app open while the driver begins another trip
Design      Terminate trip-scoped location grants and detach subscriptions at the terminal transition
```

**Review question** — what should be observable during recovery? Capture a trace across `Location index` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Dispatch coordination, compensating-transaction, architecture`

**Follow-ups:**

- What evidence would you collect at the Location index boundary?
- Which guarantee must survive a partial rollout?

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
Applications > Collector > Partitioned log > Rollups
Dashboard > Query service > Time-series store
```

**Answer**

Merge compatible histogram buckets and derive the requested quantile from combined counts.

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A fleet latency chart averages instance percentiles
Exercise    Compare a busy fast instance with a quiet slow instance
Design      Merge compatible histogram buckets and derive the requested quantile from combined counts
```

**Review question** — what should be observable during recovery? Capture a trace across `Collector` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, pipes-and-filters, architecture`

**Follow-ups:**

- What evidence would you collect at the Collector boundary?
- Which guarantee must survive a partial rollout?

## case-design-metrics-002 --- A restarted process produces a negative request rate

**question_id:** `case-design-metrics-002`\
**topic_id:** `case-design-metrics`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A restarted process produces a negative request rate. In a design review for telemetry aggregation, what would you change and how would you reproduce the failure?

**Architecture — Telemetry aggregation**

```architecture
Applications > Collector > Partitioned log > Rollups
Dashboard > Query service > Time-series store
```

**Answer**

Detect counter resets per process before aggregating positive deltas.

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A restarted process produces a negative request rate
Exercise    Restart one replica during a measurement window
Design      Detect counter resets per process before aggregating positive deltas
```

**Review question** — what should be observable during recovery? Capture a trace across `Collector` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, pipes-and-filters, architecture`

**Follow-ups:**

- What evidence would you collect at the Collector boundary?
- Which guarantee must survive a partial rollout?

## case-design-metrics-003 --- Missing samples make an unavailable service look healthy

**question_id:** `case-design-metrics-003`\
**topic_id:** `case-design-metrics`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Missing samples make an unavailable service look healthy. In a design review for telemetry aggregation, what would you change and how would you reproduce the failure?

**Architecture — Telemetry aggregation**

```architecture
Applications > Collector > Partitioned log > Rollups
Dashboard > Query service > Time-series store
```

**Answer**

Track freshness and surface an explicit unknown state alongside the last measured value.

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Missing samples make an unavailable service look healthy
Exercise    Stop the exporter without changing the application
Design      Track freshness and surface an explicit unknown state alongside the last measured value
```

**Review question** — what should be observable during recovery? Capture a trace across `Collector` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, pipes-and-filters, architecture`

**Follow-ups:**

- What evidence would you collect at the Collector boundary?
- Which guarantee must survive a partial rollout?

## case-design-metrics-004 --- A dashboard double counts during a resolution switch

**question_id:** `case-design-metrics-004`\
**topic_id:** `case-design-metrics`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A dashboard double counts during a resolution switch. In a design review for telemetry aggregation, what would you change and how would you reproduce the failure?

**Architecture — Telemetry aggregation**

```architecture
Applications > Collector > Partitioned log > Rollups
Dashboard > Query service > Time-series store
```

**Answer**

Use nonoverlapping half-open ranges for recent samples and completed rollups.

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A dashboard double counts during a resolution switch
Exercise    Request a range centered exactly on a rollup boundary
Design      Use nonoverlapping half-open ranges for recent samples and completed rollups
```

**Review question** — what should be observable during recovery? Capture a trace across `Collector` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, pipes-and-filters, architecture`

**Follow-ups:**

- What evidence would you collect at the Collector boundary?
- Which guarantee must survive a partial rollout?

## case-design-metrics-005 --- Late telemetry rewrites a closed billing interval

**question_id:** `case-design-metrics-005`\
**topic_id:** `case-design-metrics`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Late telemetry rewrites a closed billing interval. In a design review for telemetry aggregation, what would you change and how would you reproduce the failure?

**Architecture — Telemetry aggregation**

```architecture
Applications > Collector > Partitioned log > Rollups
Dashboard > Query service > Time-series store
```

**Answer**

Define a lateness watermark and record subsequent financial changes as auditable adjustments.

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    Late telemetry rewrites a closed billing interval
Exercise    Deliver delayed usage after invoice generation
Design      Define a lateness watermark and record subsequent financial changes as auditable adjustments
```

**Review question** — what should be observable during recovery? Capture a trace across `Collector` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, pipes-and-filters, architecture`

**Follow-ups:**

- What evidence would you collect at the Collector boundary?
- Which guarantee must survive a partial rollout?

## case-design-metrics-006 --- A new label makes old and new series incomparable

**question_id:** `case-design-metrics-006`\
**topic_id:** `case-design-metrics`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

A new label makes old and new series incomparable. In a design review for telemetry aggregation, what would you change and how would you reproduce the failure?

**Architecture — Telemetry aggregation**

```architecture
Applications > Collector > Partitioned log > Rollups
Dashboard > Query service > Time-series store
```

**Answer**

Publish a versioned metric definition and aggregate both shapes to shared dimensions during migration.

**Design constraint** — Write completed rollups to the time-series store with an interval and resolution. Queries must avoid counting both a rollup and its source samples.

**Real-world example** — run a targeted failure test before changing the rollout percentage.

```text
Incident    A new label makes old and new series incomparable
Exercise    Roll out the new instrumentation to half the fleet
Design      Publish a versioned metric definition and aggregate both shapes to shared dimensions during migration
```

**Review question** — what should be observable during recovery? Capture a trace across `Collector` and its downstream dependency. Compare the visible outcome against the expected state after all delayed work completes.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Telemetry aggregation, pipes-and-filters, architecture`

**Follow-ups:**

- What evidence would you collect at the Collector boundary?
- Which guarantee must survive a partial rollout?
