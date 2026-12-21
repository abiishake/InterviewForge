# TOPIC --- Blob Storage operations
**topic_id:** `lab-blob`
**priority:** `Strong`

## lab-blob-001 --- Why did a blob edit return 412 after an otherwise successful download?

**question_id:** `lab-blob-001`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a blob edit return 412 after an otherwise successful download? Use the evidence below to support your answer.

```text
download ETag A
another writer committed B
upload condition If-Match A
```

**Answer**

The version condition protected a newer write. Fetch the current version and apply a domain merge or surface a conflict rather than retrying the stale replacement unconditionally.

**Real-world example**

```text
Check     Retry with a stale ETag
Expected  412 and the newer bytes remain intact
```

**Why this test works.** The stored revision changes after the first read. A stale conditional write must leave the newer bytes intact.

**Official documentation**

- [Azure — Concurrency manage](https://learn.microsoft.com/en-us/azure/storage/blobs/concurrency-manage)

**Keywords:** `Azure, Blob Storage operations, concurrency manage`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving concurrency manage after deployment?

## lab-blob-002 --- Why is a client unable to replace a blob despite matching its current ETag?

**question_id:** `lab-blob-002`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a client unable to replace a blob despite matching its current ETag? Use the evidence below to support your answer.

```text
active lease present
ETag correct
lease identifier omitted
```

**Answer**

A lease adds an independent write requirement. Coordinate through the lease owner and include its valid identifier when writing rather than assuming a matching revision is sufficient.

**Real-world example**

```text
Check     Compare valid and missing lease identifiers
Expected  only the current lease holder can replace the leased blob
```

**Why this test works.** A matching revision proves freshness. A lease separately determines who may write.

**Official documentation**

- [Azure — Concurrency manage](https://learn.microsoft.com/en-us/azure/storage/blobs/concurrency-manage)

**Keywords:** `Azure, Blob Storage operations, concurrency manage`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving concurrency manage after deployment?

## lab-blob-003 --- Why does a storage account keep growing after nightly overwrites of one name?

**question_id:** `lab-blob-003`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a storage account keep growing after nightly overwrites of one name? Use the evidence below to support your answer.

```text
versioning enabled
current object stable at 20 MB
historical versions growing
```

**Answer**

Each replacement can preserve an earlier version. Review retained versions separately from current objects and define lifecycle handling aligned with recovery requirements.

**Real-world example**

```text
Check     Compare current-only versus versions-inclusive listings
Expected  historical bytes explain the difference
```

**Why this test works.** A current-only listing can show one name while several historical versions still consume storage.

**Official documentation**

- [Azure — Versioning overview](https://learn.microsoft.com/en-us/azure/storage/blobs/versioning-overview)

**Keywords:** `Azure, Blob Storage operations, versioning overview`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving versioning overview after deployment?

## lab-blob-004 --- Can an earlier blob version be made current without editing its contents?

**question_id:** `lab-blob-004`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Can an earlier blob version be made current without editing its contents? Use the evidence below to support your answer.

```text
latest version contains a bad export
previous version verified correct
```

**Answer**

Copy the selected immutable version to the base blob as a new current version. Confirm the destination did not change concurrently and retain the previous revision for investigation.

**Real-world example**

```text
Check     Restore a verified old revision
Expected  a new current version appears with matching contents
```

**Why this test works.** The restored data should have the old contents and a new current revision identifier.

**Official documentation**

- [Azure — Versioning overview](https://learn.microsoft.com/en-us/azure/storage/blobs/versioning-overview)

**Keywords:** `Azure, Blob Storage operations, versioning overview`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving versioning overview after deployment?

## lab-blob-005 --- Why is a recently deleted blob missing from the normal inventory but still billed?

**question_id:** `lab-blob-005`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a recently deleted blob missing from the normal inventory but still billed? Use the evidence below to support your answer.

```text
soft delete retention active
ordinary list omits the name
capacity unchanged
```

**Answer**

Soft deletion hides the object from standard listings while retaining recovery data. Include deleted entries in the recovery inventory and distinguish retention from permanent removal.

**Real-world example**

```text
Check     Include recoverable objects in inventory
Expected  the deleted name appears within retention
```

**Why this test works.** Absence from an ordinary listing only proves the item is hidden. Check the recovery inventory before declaring data loss.

**Official documentation**

- [Azure — Soft delete blob overview](https://learn.microsoft.com/en-us/azure/storage/blobs/soft-delete-blob-overview)

**Keywords:** `Azure, Blob Storage operations, soft delete blob overview`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving soft delete blob overview after deployment?

## lab-blob-006 --- Why does an archived export still fail interactive reads after a tier request?

**question_id:** `lab-blob-006`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does an archived export still fail interactive reads after a tier request? Use the evidence below to support your answer.

```text
archive to hot accepted
rehydration pending
consumer reads immediately
```

**Answer**

Rehydration is asynchronous. Wait for completion or react to the appropriate notification before advertising availability and keep frequently accessed material in an online tier.

**Real-world example**

```text
Check     Wait for completed tier transition
Expected  online read now returns the content
```

**Why this test works.** An accepted tier change can still be pending. Record when a read actually succeeds.

**Official documentation**

- [Azure — Archive rehydrate overview](https://learn.microsoft.com/en-us/azure/storage/blobs/archive-rehydrate-overview)

**Keywords:** `Azure, Blob Storage operations, archive rehydrate overview`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving archive rehydrate overview after deployment?

## lab-blob-007 --- How can a team restore an archive while retaining the archival source?

**question_id:** `lab-blob-007`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a team restore an archive while retaining the archival source? Use the evidence below to support your answer.

```text
historical object must stay archived
auditor needs a temporary online copy
```

**Answer**

Rehydrate by copying to an eligible online destination and track the asynchronous copy separately. Account for both stored copies and apply retention to the temporary destination.

**Real-world example**

```text
Check     Compare source and destination tiers
Expected  source remains archived and copy becomes readable
```

**Why this test works.** The destination may exist before copying finishes. Compare contents only after the copy reaches a terminal state.

**Official documentation**

- [Azure — Archive rehydrate overview](https://learn.microsoft.com/en-us/azure/storage/blobs/archive-rehydrate-overview)

**Keywords:** `Azure, Blob Storage operations, archive rehydrate overview`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving archive rehydrate overview after deployment?

## lab-blob-008 --- Why did changing the default access tier leave a specific blob unchanged?

**question_id:** `lab-blob-008`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did changing the default access tier leave a specific blob unchanged? Use the evidence below to support your answer.

```text
account default changed
blob has explicit tier
reported tier unchanged
```

**Answer**

An explicit object tier overrides inheritance from the account. Inspect the inferred-tier flag before deciding whether a separate object-level transition is required.

**Real-world example**

```text
Check     Contrast inherited and explicit tiers
Expected  only the inherited object follows the new account default
```

**Why this test works.** Two objects written to the same account can behave differently if one has an explicit tier.

**Official documentation**

- [Azure — Access tiers overview](https://learn.microsoft.com/en-us/azure/storage/blobs/access-tiers-overview)

**Keywords:** `Azure, Blob Storage operations, access tiers overview`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving access tiers overview after deployment?

## lab-blob-009 --- Why does deleting cold data early still incur storage charges?

**question_id:** `lab-blob-009`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does deleting cold data early still incur storage charges? Use the evidence below to support your answer.

```text
short-lived export
moved immediately to a low-cost offline tier
removed after a week
```

**Answer**

Minimum retention charges can outweigh capacity savings on short-lived data. Model expected lifetime, retrieval and transition costs before moving frequently replaced exports.

**Real-world example**

```text
Check     Model one week of use
Expected  include early deletion charges in total storage cost
```

**Why this test works.** A lower storage price can be offset by repeated retrieval charges. Count reads as well as stored bytes.

**Official documentation**

- [Azure — Access tiers overview](https://learn.microsoft.com/en-us/azure/storage/blobs/access-tiers-overview)

**Keywords:** `Azure, Blob Storage operations, access tiers overview`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving access tiers overview after deployment?

## lab-blob-010 --- Why did an object miss an age-based lifecycle rule after a metadata update?

**question_id:** `lab-blob-010`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did an object miss an age-based lifecycle rule after a metadata update? Use the evidence below to support your answer.

```text
age measured from last modification
metadata edited yesterday
file originally uploaded last year
```

**Answer**

The selected condition uses modification time and the metadata edit can reset that clock. Choose an age basis matching the retention policy and allow for asynchronous evaluation.

**Real-world example**

```text
Check     Compare last modification with the rule threshold
Expected  age starts at the recent edit
```

**Why this test works.** Reading an object need not modify its contents. An age rule based on writes can select frequently read objects.

**Official documentation**

- [Azure — Lifecycle management overview](https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview)

**Keywords:** `Azure, Blob Storage operations, lifecycle management overview`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving lifecycle management overview after deployment?

## lab-blob-011 --- Why do a blob listing and an index-tag query disagree immediately after ingestion?

**question_id:** `lab-blob-011`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why do a blob listing and an index-tag query disagree immediately after ingestion? Use the evidence below to support your answer.

```text
object available by name
tags recently written
search temporarily empty
```

**Answer**

Tag indexing can lag direct object access. Use the known object identifier for confirmation and tolerate delayed search visibility without uploading a second copy.

**Real-world example**

```text
Check     Read object tags directly
Expected  indexed discovery eventually returns the same identifier
```

**Why this test works.** The tag may be present on the object before a search index exposes it.

Reproduce with a disposable object and inspect the operation response, revision metadata and storage metrics. Compare the result with a control read from the primary endpoint.

**Official documentation**

- [Azure — Storage blob tags](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blob-tags)

**Keywords:** `Azure, Blob Storage operations, storage blob tags`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving storage blob tags after deployment?

## lab-blob-012 --- Why are a team's custom metadata fields unavailable in blob tag search?

**question_id:** `lab-blob-012`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why are a team's custom metadata fields unavailable in blob tag search? Use the evidence below to support your answer.

```text
metadata includes department
index tag collection empty
```

**Answer**

User metadata and indexed tags are different stores. Populate the searchable dimension explicitly as an index tag and preserve existing tags when replacing the tag set.

**Real-world example**

```text
Check     Write the dedicated index tag
Expected  search can find the record after indexing
```

**Why this test works.** A metadata field with the same spelling as a tag still belongs to a separate lookup mechanism.

**Official documentation**

- [Azure — Storage blob tags](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blob-tags)

**Keywords:** `Azure, Blob Storage operations, storage blob tags`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving storage blob tags after deployment?

## lab-blob-013 --- Why does a static site return a missing page only for mixed-case paths?

**question_id:** `lab-blob-013`\
**topic_id:** `lab-blob`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Why does a static site return a missing page only for mixed-case paths? Use the evidence below to support your answer.

```text
file name Help.html
request /help.html
development machine served both
```

**Answer**

Blob names on the website endpoint are case sensitive. Normalize generated links and test the exact deployed paths including client-side deep links.

**Real-world example**

```text
Check     Request the exact deployed casing
Expected  the static endpoint resolves Help.html
```

**Why this test works.** Object names that differ only in case can refer to different objects. Check the exact deployed path.

Reproduce with a disposable object and inspect the operation response, revision metadata and storage metrics. Compare the result with a control read from the primary endpoint.

**Official documentation**

- [Azure — Storage blob static website](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blob-static-website)

**Keywords:** `Azure, Blob Storage operations, storage blob static website`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving storage blob static website after deployment?

## lab-blob-014 --- Can the destination of object replication serve as a synchronous confirmation of a write?

**question_id:** `lab-blob-014`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Can the destination of object replication serve as a synchronous confirmation of a write? Use the evidence below to support your answer.

```text
source write complete
destination still older
replication policy active
```

**Answer**

Object replication propagates asynchronously. Acknowledge the source operation independently and track destination replication state when downstream processing requires a confirmed copy.

**Real-world example**

```text
Check     Check the destination revision after replication
Expected  it reaches the recorded source revision
```

**Why this test works.** A repeated notification can refer to an older revision. Compare its version with the destination before copying.

**Official documentation**

- [Azure — Object replication overview](https://learn.microsoft.com/en-us/azure/storage/blobs/object-replication-overview)

**Keywords:** `Azure, Blob Storage operations, object replication overview`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving object replication overview after deployment?

## lab-blob-015 --- Why can a secondary-region read return an older storage revision?

**question_id:** `lab-blob-015`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why can a secondary-region read return an older storage revision? Use the evidence below to support your answer.

```text
read-access geo redundancy
primary shows version 8
secondary shows 7
```

**Answer**

Cross-region replication is asynchronous. Route immediate confirmation to the primary and design degraded reads to show a known freshness boundary rather than promising identical revisions.

**Real-world example**

```text
Check     Compare primary and secondary versions over time
Expected  secondary catches up after replication
```

**Why this test works.** A new write can reach the primary before the secondary. A stale secondary read alone does not establish data loss.

**Official documentation**

- [Azure — Storage redundancy](https://learn.microsoft.com/en-us/azure/storage/common/storage-redundancy)

**Keywords:** `Azure, Blob Storage operations, storage redundancy`

**Follow-ups:**

- What changes if another client writes during this operation?
- How would you detect a regression involving storage redundancy after deployment?


## lab-blob-incident-01 --- An interrupted import publishes a partial manifest

**question_id:** `lab-blob-incident-01`\
**topic_id:** `lab-blob`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An interrupted import publishes a partial manifest. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```csharp
await manifest.UploadAsync(data,true);
```

**Answer**

**What happens.** The import writes the manifest (the list of data files) and the parts in an order that lets readers see the manifest first. If the import is interrupted, or simply still running, consumers read a manifest that references blobs that don't exist yet or are half-written, and process an incomplete dataset. First evidence: 404s on referenced blobs, or manifests whose last-modified time is earlier than their parts.

**Fix.** Write immutable parts under a new version prefix (`imports/2026-12-21T10/part-0001`), verify that all of them exist (and their sizes or checksums), and publish the manifest *last*, or atomically switch a small "current version" pointer. Readers only ever see a complete version.

**Watch for.** Don't overwrite parts in place, because a reader of the previous version could get mixed data. Clean up old versions with a lifecycle policy, and orphaned parts from failed imports too. The verification: kill the import after half the parts and assert readers still see the previous complete version.

**Real-world example** — corrected fragment

```csharp
await UploadParts(version,ct); await PublishManifest(version,ct);
```

**Regression check** — Fail the final part and check readers retain the old manifest. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Azure Storage — conditional headers and concurrency](https://learn.microsoft.com/en-us/azure/storage/blobs/concurrency-manage)

**Keywords:** `Blob Storage operations, scenario, partial, manifest`

**Follow-ups:**

- What changes if the manifest update races another version?
- How would you detect configuration drift between two environments?

# TOPIC --- Azure messaging incidents
**topic_id:** `lab-bus`
**priority:** `Strong`

## lab-bus-001 --- Why was the same message delivered after its database insert succeeded?

**question_id:** `lab-bus-001`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why was the same message delivered after its database insert succeeded? Use the evidence below to support your answer.

```text
commit completed
Complete failed during disconnect
delivery count increased
```

**Answer**

The broker cannot infer the database outcome. Record the business message ID with the database effect and recognize an already applied message before settling a redelivery.

**Real-world example**

```text
Check     Replay the same message
Expected  one database effect and a successful settlement
```

**Why this test works.** Deliver twice and count durable business changes. One recorded delivery attempt is different from one applied change.

**Official documentation**

- [Azure — Message transfers locks settlement](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement)

**Keywords:** `Azure, Azure messaging incidents, message transfers locks settlement`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving message transfers locks settlement after deployment?

## lab-bus-002 --- Why does a worker lose message locks before processing starts?

**question_id:** `lab-bus-002`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a worker lose message locks before processing starts? Use the evidence below to support your answer.

```text
prefetched 200 messages
one slow handler
short lock duration
```

**Answer**

Locked prefetched messages consume their lock budget while waiting locally. Reduce prefetch or increase safe parallelism and compare oldest buffered age with available lock time.

**Real-world example**

```text
Check     Lower prefetch
Expected  the oldest waiting message reaches a handler before lock expiry
```

**Why this test works.** Waiting in a local buffer consumes lock time before processing begins. Measure the remaining lock at handler entry.

**Official documentation**

- [Azure — Message transfers locks settlement](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement)

**Keywords:** `Azure, Azure messaging incidents, message transfers locks settlement`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving message transfers locks settlement after deployment?

## lab-bus-003 --- Why did a failed receive leave no work for a replacement consumer?

**question_id:** `lab-bus-003`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a failed receive leave no work for a replacement consumer? Use the evidence below to support your answer.

```text
ReceiveAndDelete selected
worker exits before saving
queue empty
```

**Answer**

Receive-and-delete transfers responsibility before processing succeeds. Use peek-lock and explicit settlement when losing an item after a crash is unacceptable.

**Real-world example**

```text
Check     Stop the consumer before settling in peek-lock mode
Expected  work becomes available again
```

**Why this test works.** If the write commits before settlement, redelivery can encounter an already completed business operation.

**Official documentation**

- [Azure — Message transfers locks settlement](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement)

**Keywords:** `Azure, Azure messaging incidents, message transfers locks settlement`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving message transfers locks settlement after deployment?

## lab-bus-004 --- Why do additional session receivers remain idle while one session is overloaded?

**question_id:** `lab-bus-004`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why do additional session receivers remain idle while one session is overloaded? Use the evidence below to support your answer.

```text
all messages SessionId=global
twenty receiver slots
one active session
```

**Answer**

A session has exclusive ownership at a time. Choose a business key that preserves required ordering without placing unrelated work behind one global session.

**Real-world example**

```text
Check     Use independent session keys
Expected  several sessions advance while each retains order
```

**Why this test works.** Independent session keys allow two orders to progress concurrently while preserving order within each one.

**Official documentation**

- [Azure — Message sessions](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sessions)

**Keywords:** `Azure, Azure messaging incidents, message sessions`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving message sessions after deployment?

## lab-bus-005 --- Where can a replacement processor find a small conversation checkpoint?

**question_id:** `lab-bus-005`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Where can a replacement processor find a small conversation checkpoint? Use the evidence below to support your answer.

```text
sessions enabled
processor replaced between steps
last completed stage needed
```

**Answer**

Persist bounded session state for the conversation or a pointer to an external record. Reconcile it with durable effects and clear obsolete state when the workflow ends.

**Real-world example**

```text
Check     Replace the active receiver
Expected  the next owner recovers the persisted stage
```

**Why this test works.** A replacement receiver has fresh process memory. Read durable progress before resuming the session.

**Official documentation**

- [Azure — Message sessions](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sessions)

**Keywords:** `Azure, Azure messaging incidents, message sessions`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving message sessions after deployment?

## lab-bus-006 --- Why did a corrected invoice never reach consumers after a quick resend?

**question_id:** `lab-bus-006`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a corrected invoice never reach consumers after a quick resend? Use the evidence below to support your answer.

```text
duplicate detection enabled
body changed
MessageId unchanged
```

**Answer**

Duplicate detection uses message identity within its configured window rather than comparing payload bytes. Give a genuine revision a distinct identity while keeping transport retries stable.

**Real-world example**

```text
Check     Resend an identical business operation
Expected  the duplicate creates no extra delivery within the window
```

**Why this test works.** A new transport identifier can make a repeated business operation look like a new message.

**Official documentation**

- [Azure — Duplicate detection](https://learn.microsoft.com/en-us/azure/service-bus-messaging/duplicate-detection)

**Keywords:** `Azure, Azure messaging incidents, duplicate detection`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving duplicate detection after deployment?

## lab-bus-007 --- Why did a batch publish accept a repeated message ID from another partition?

**question_id:** `lab-bus-007`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a batch publish accept a repeated message ID from another partition? Use the evidence below to support your answer.

```text
partitioned entity
same MessageId
different PartitionKey values
duplicate detection enabled
```

**Answer**

Partitioned duplicate detection considers the message identifier and partition key together. Keep both stable for retries of one logical operation and verify the intended partition routing at the producer.

**Real-world example**

```text
Check     Repeat the original partition key and ID
Expected  the duplicate check sees the same identity
```

**Why this test works.** Reusing an identifier on a different partition can change the scope of duplicate detection.

**Official documentation**

- [Azure — Duplicate detection](https://learn.microsoft.com/en-us/azure/service-bus-messaging/duplicate-detection)

**Keywords:** `Azure, Azure messaging incidents, duplicate detection`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving duplicate detection after deployment?

## lab-bus-008 --- Why do expired items remain in a dead-letter subqueue indefinitely?

**question_id:** `lab-bus-008`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why do expired items remain in a dead-letter subqueue indefinitely? Use the evidence below to support your answer.

```text
dead-letter depth rising
original time to live elapsed
normal consumer idle
```

**Answer**

The dead-letter subqueue needs an explicit processing path. Classify reasons, repair recoverable inputs and settle successfully handled entries instead of depending on ordinary expiration.

**Real-world example**

```text
Check     Inspect the dead-letter subqueue directly
Expected  expired original lifetime has not cleared the entry
```

**Why this test works.** A zero active count can coexist with undelivered messages. Inspect the dead-letter reason before replay.

**Official documentation**

- [Azure — Service bus dead letter queues](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-dead-letter-queues)

**Keywords:** `Azure, Azure messaging incidents, service bus dead letter queues`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving service bus dead letter queues after deployment?

## lab-bus-009 --- What causes a forwarded message to enter a transfer dead-letter path?

**question_id:** `lab-bus-009`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

What causes a forwarded message to enter a transfer dead-letter path? Use the evidence below to support your answer.

```text
forward target disabled
source still receives
transfer failures increasing
```

**Answer**

Auto-forwarding depends on a viable destination. Restore the target and examine transfer dead letters separately from normal receiver failures before replaying affected items.

**Real-world example**

```text
Check     Restore forwarding and send a fresh item
Expected  destination receives it and prior failures remain auditable
```

**Why this test works.** A newly delivered message proves routing has recovered. It says nothing about the fate of previously failed messages.

**Official documentation**

- [Azure — Service bus auto forwarding](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-auto-forwarding)

**Keywords:** `Azure, Azure messaging incidents, service bus auto forwarding`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving service bus auto forwarding after deployment?

## lab-bus-010 --- Why can consumers see sequence gaps even when no business order is missing?

**question_id:** `lab-bus-010`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why can consumers see sequence gaps even when no business order is missing? Use the evidence below to support your answer.

```text
scheduled sends mixed with immediate sends
SequenceNumber gaps
all expected order IDs present
```

**Answer**

Broker sequence numbers describe broker operations and scheduled activation can assign a new number. Use a separate application sequence when business continuity must be checked.

**Real-world example**

```text
Check     Compare sequence gaps with business IDs
Expected  no missing order in the business ledger
```

**Why this test works.** A gap in a sequence is only an observation. Correlate it with settlement and delivery records before claiming loss.

**Official documentation**

- [Azure — Message sequencing](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sequencing)

**Keywords:** `Azure, Azure messaging incidents, message sequencing`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving message sequencing after deployment?

## lab-bus-011 --- Why did a cancelled scheduled reminder still appear at the receiver?

**question_id:** `lab-bus-011`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a cancelled scheduled reminder still appear at the receiver? Use the evidence below to support your answer.

```text
activation and cancellation issued together
receiver observed one active item
```

**Answer**

Activation can race cancellation. Recheck the reminder's durable state and revision at delivery time so a late activation does not trigger an obsolete notification.

**Real-world example**

```text
Check     Process an already cancelled reminder
Expected  handler records a skip and sends nothing
```

**Why this test works.** A delayed command can arrive after cancellation. Read current state before applying the requested transition.

**Official documentation**

- [Azure — Message sequencing](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sequencing)

**Keywords:** `Azure, Azure messaging incidents, message sequencing`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving message sequencing after deployment?

## lab-bus-012 --- Why does a subscriber sometimes observe a newer event before an older retry?

**question_id:** `lab-bus-012`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a subscriber sometimes observe a newer event before an older retry? Use the evidence below to support your answer.

```text
Event Grid subscription
first delivery timed out
second event processed successfully
```

**Answer**

Delivery retries do not establish total ordering. Include entity revisions and ignore obsolete updates or reconcile against the authoritative current record.

**Real-world example**

```text
Check     Deliver revision 9 before 8
Expected  the stored revision never moves backward
```

**Why this test works.** Once revision 9 is visible, revision 8 must not restore an obsolete state.

Trace the message identifier, delivery count, acknowledgement and business effect in a test namespace. Simulate one interrupted attempt and verify whether the receiver can safely resume.

**Official documentation**

- [Azure — Delivery and retry](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry)

**Keywords:** `Azure, Azure messaging incidents, delivery and retry`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving delivery and retry after deployment?

## lab-bus-013 --- How can a subscription avoid waking a function for unrelated storage events?

**question_id:** `lab-bus-013`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a subscription avoid waking a function for unrelated storage events? Use the evidence below to support your answer.

```text
only inbound CSV creations needed
all object events currently delivered
```

**Answer**

Combine event type selection with subject prefix and suffix filters at the subscription. Keep payload validation at the consumer because routing metadata alone cannot establish validity.

**Real-world example**

```text
Check     Upload a PDF and a CSV to the same path
Expected  only the matching creation reaches the consumer
```

**Why this test works.** Use the same container and change only the suffix. This isolates the event filter from the destination handler.

**Official documentation**

- [Azure — Event filtering](https://learn.microsoft.com/en-us/azure/event-grid/event-filtering)

**Keywords:** `Azure, Azure messaging incidents, event filtering`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving event filtering after deployment?

## lab-bus-014 --- Why does adding event processors beyond the partition count stop improving throughput?

**question_id:** `lab-bus-014`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does adding event processors beyond the partition count stop improving throughput? Use the evidence below to support your answer.

```text
four Event Hub partitions
one consumer group
twelve processor instances
```

**Answer**

Within a coordinated processor group partition ownership limits parallel readers. Measure skew and processing cost before increasing partitioning or changing the workload split.

**Real-world example**

```text
Check     Add a fifth instance to four partitions
Expected  no fifth independent partition owner
```

**Why this test works.** Four partitions give one consumer group at most four simultaneous partition owners. A fifth process can remain idle.

**Official documentation**

- [Azure — Event hubs features](https://learn.microsoft.com/en-us/azure/event-hubs/event-hubs-features)

**Keywords:** `Azure, Azure messaging incidents, event hubs features`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving event hubs features after deployment?

## lab-bus-015 --- Why do capture files appear before the configured capture interval ends?

**question_id:** `lab-bus-015`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why do capture files appear before the configured capture interval ends? Use the evidence below to support your answer.

```text
high ingress volume
capture size threshold reached
time threshold still pending
```

**Answer**

Event Hubs Capture closes a window when its time or size condition is met. Downstream readers should discover finalized output instead of assuming a fixed file schedule.

**Real-world example**

```text
Check     Reduce event volume
Expected  the time threshold closes a file before its size threshold
```

**Why this test works.** A quiet partition can make a batch wait for a time limit even when high-volume tests fill it immediately.

**Official documentation**

- [Azure — Event hubs capture overview](https://learn.microsoft.com/en-us/azure/event-hubs/event-hubs-capture-overview)

**Keywords:** `Azure, Azure messaging incidents, event hubs capture overview`

**Follow-ups:**

- Which identifier should survive replay and which belongs to just one delivery?
- How would you detect a regression involving event hubs capture overview after deployment?


## lab-bus-incident-01 --- Poison messages consume every retry

**question_id:** `lab-bus-incident-01`\
**topic_id:** `lab-bus`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Poison messages consume every retry. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```csharp
await receiver.AbandonMessageAsync(message);
```

**Answer**

**What happens.** A message with an invalid schema fails validation, the handler calls `AbandonMessageAsync`, and Service Bus redelivers it immediately, again and again until `MaxDeliveryCount` (default 10) is reached. The message will never become valid, so those retries only waste processing time, block ordered sessions and fill logs. First evidence: the same message ID with a rising delivery count and a constant validation error.

**Fix.** Separate permanent failures from transient ones. For deterministic errors (bad schema, unknown type, failed business validation) dead-letter immediately with a reason and a safe description: `DeadLetterMessageAsync(message, "InvalidSchema", "Missing field orderId")`. Abandon (or throw) only for transient errors such as timeouts.

**Watch for.** Don't put sensitive payload data in the dead-letter description. Monitor dead-letter queue depth and have a process to inspect, fix and resubmit messages. The verification: send an invalid message and assert it is dead-lettered after one delivery with the expected reason.

**Real-world example** — corrected fragment

```csharp
await receiver.DeadLetterMessageAsync(message,"InvalidSchema");
```

**Regression check** — Send malformed input and inspect one dead-letter entry. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Azure — Service bus dead letter queues](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-dead-letter-queues)

**Keywords:** `Azure messaging incidents, scenario, every, retry`

**Follow-ups:**

- What changes if the schema is valid but temporarily unsupported?
- How would you detect configuration drift between two environments?

# TOPIC --- Cosmos DB data modeling
**topic_id:** `lab-cosmos`
**priority:** `Strong`

## lab-cosmos-001 --- Why can a paged query return no items even though more results exist?

**question_id:** `lab-cosmos-001`\
**topic_id:** `lab-cosmos`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Why can a paged query return no items even though more results exist? Use the evidence below to support your answer.

```text
response items 0
continuation token present
caller stops
```

**Answer**

A page is an execution slice and can be empty. Continue until the continuation is exhausted instead of interpreting an empty result as the end of the query.

**Real-world example**

```text
Check     Process an empty page with continuation
Expected  the next request still runs
```

**Why this test works.** A continuation token means more work may remain even if this page returned zero items.

Run a bounded fixture against an isolated container. Compare returned items, request charges, continuation state and the partition keys involved before interpreting the result.

**Official documentation**

- [Azure — Pagination](https://learn.microsoft.com/en-us/cosmos-db/query/pagination)

**Keywords:** `Azure, Cosmos DB data modeling, pagination`

**Follow-ups:**

- Which assumption depends on the logical partition boundary?
- How would you detect a regression involving pagination after deployment?

## lab-cosmos-002 --- Why did MaxItemCount fail to deliver a full page to the UI?

**question_id:** `lab-cosmos-002`\
**topic_id:** `lab-cosmos`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did MaxItemCount fail to deliver a full page to the UI? Use the evidence below to support your answer.

```text
requested 50
returned 18
continuation present
```

**Answer**

The setting is an upper bound. Accumulate additional service pages within a latency budget and preserve the next continuation state without skipping buffered records.

**Real-world example**

```text
Check     Collect service pages of 18 and 32 rows
Expected  one UI page of 50 without skipping an item
```

**Why this test works.** Count the accumulated items across responses. A requested page size is an upper bound for each response.

**Official documentation**

- [Azure — Pagination](https://learn.microsoft.com/en-us/cosmos-db/query/pagination)

**Keywords:** `Azure, Cosmos DB data modeling, pagination`

**Follow-ups:**

- Which assumption depends on the logical partition boundary?
- How would you detect a regression involving pagination after deployment?

## lab-cosmos-003 --- Why does the second request for a document lose read-your-writes after a service hop?

**question_id:** `lab-cosmos-003`\
**topic_id:** `lab-cosmos`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does the second request for a document lose read-your-writes after a service hop? Use the evidence below to support your answer.

```text
session consistency
writer and reader use different clients
no shared session context
```

**Answer**

Carry the relevant session token or preserve the client session across the read path. A separate client cannot infer another client's most recent write from session consistency alone.

**Real-world example**

```text
Check     Carry the write session to a second client
Expected  the read observes at least the required version
```

**Why this test works.** A fresh client can lack the previous client’s session context. Compare reads with and without the session token.

**Official documentation**

- [Azure — Consistency levels](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels)

**Keywords:** `Azure, Cosmos DB data modeling, consistency levels`

**Follow-ups:**

- Which assumption depends on the logical partition boundary?
- How would you detect a regression involving consistency levels after deployment?

## lab-cosmos-004 --- Why is reading by document ID alone more expensive than a point read?

**question_id:** `lab-cosmos-004`\
**topic_id:** `lab-cosmos`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is reading by document ID alone more expensive than a point read? Use the evidence below to support your answer.

```text
query predicate id only
partition key customerId
many partitions contacted
```

**Answer**

A point read needs both item ID and logical partition key. Preserve that pair in links or maintain a separate routing lookup when callers know only the public identifier.

**Real-world example**

```text
Check     Compare one point read and an ID-only query
Expected  record partitions contacted and request charges
```

**Why this test works.** Providing both keys lets the service address one item directly. A query can spend more request units returning the same document.

**Official documentation**

- [Azure — Partitioning overview](https://learn.microsoft.com/en-us/azure/cosmos-db/partitioning)

**Keywords:** `Azure, Cosmos DB data modeling, partitioning overview`

**Follow-ups:**

- Which assumption depends on the logical partition boundary?
- How would you detect a regression involving partitioning overview after deployment?

## lab-cosmos-005 --- Why does a small response still consume many request units?

**question_id:** `lab-cosmos-005`\
**topic_id:** `lab-cosmos`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a small response still consume many request units? Use the evidence below to support your answer.

```text
returned one item
query scanned many documents
large retrieved count
```

**Answer**

Request charges reflect execution work rather than just response length. Inspect query metrics, index coverage and partition fan-out before trimming the response further.

**Real-world example**

```text
Check     Compare retrieved and returned counts
Expected  confirm that reduced scanning lowers measured cost
```

**Why this test works.** Many retrieved documents for a small output indicate work that a final result count hides.

**Official documentation**

- [Azure — Request units](https://learn.microsoft.com/en-us/azure/cosmos-db/request-units)

**Keywords:** `Azure, Cosmos DB data modeling, request units`

**Follow-ups:**

- Which assumption depends on the logical partition boundary?
- How would you detect a regression involving request units after deployment?

## lab-cosmos-006 --- Why did a new two-column ORDER BY query require an index change?

**question_id:** `lab-cosmos-006`\
**topic_id:** `lab-cosmos`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a new two-column ORDER BY query require an index change? Use the evidence below to support your answer.

```text
single-path range indexes present
ORDER BY region ASC, total DESC
```

**Answer**

Configure a matching composite index with the intended path sequence and sort directions. Verify transformation completion before measuring the new query in production.

**Real-world example**

```text
Check     Finish index transformation
Expected  the two-field ordering returns the expected sequence
```

**Why this test works.** During an index change, compare the same query only after checking transformation progress.

**Official documentation**

- [Azure — Index policy](https://learn.microsoft.com/en-us/azure/cosmos-db/index-policy)

**Keywords:** `Azure, Cosmos DB data modeling, index policy`

**Follow-ups:**

- Which assumption depends on the logical partition boundary?
- How would you detect a regression involving index policy after deployment?

## lab-cosmos-007 --- How can a write-heavy document avoid indexing a large opaque payload?

**question_id:** `lab-cosmos-007`\
**topic_id:** `lab-cosmos`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a write-heavy document avoid indexing a large opaque payload? Use the evidence below to support your answer.

```text
queries use status and tenant only
payload nested and frequently replaced
```

**Answer**

Exclude unqueried payload paths while keeping required lookup and sort paths indexed. Compare write charges against future query requirements using representative documents.

**Real-world example**

```text
Check     Replay writes with the narrower policy
Expected  compare charges and required query results
```

**Why this test works.** Measure the cost of identical writes before and after changing indexed paths. Each maintained path adds work.

**Official documentation**

- [Azure — Index policy](https://learn.microsoft.com/en-us/azure/cosmos-db/index-policy)

**Keywords:** `Azure, Cosmos DB data modeling, index policy`

**Follow-ups:**

- Which assumption depends on the logical partition boundary?
- How would you detect a regression involving index policy after deployment?

## lab-cosmos-008 --- Why did a change feed consumer repeat the last successful batch after a crash?

**question_id:** `lab-cosmos-008`\
**topic_id:** `lab-cosmos`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a change feed consumer repeat the last successful batch after a crash? Use the evidence below to support your answer.

```text
delegate partially committed
exception before completion
lease resumed
```

**Answer**

Checkpointing follows successful batch processing. Make individual effects replay-safe or commit a batch atomically where possible before allowing the delegate to return successfully.

**Real-world example**

```text
Check     Restart after a partially processed batch
Expected  each record has one effective business outcome
```

**Why this test works.** A restart can replay items processed before the last checkpoint. Use stable identifiers for projection writes.

**Official documentation**

- [Azure — Change feed processor](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor)

**Keywords:** `Azure, Cosmos DB data modeling, change feed processor`

**Follow-ups:**

- Which assumption depends on the logical partition boundary?
- How would you detect a regression involving change feed processor after deployment?

## lab-cosmos-009 --- Why do two change feed applications split events instead of receiving independent copies?

**question_id:** `lab-cosmos-009`\
**topic_id:** `lab-cosmos`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why do two change feed applications split events instead of receiving independent copies? Use the evidence below to support your answer.

```text
same lease container and processor name
different business outputs
```

**Answer**

A shared processor identity coordinates one consumer fleet. Use distinct lease namespaces or processor names for independent projections and scale each fleet separately.

**Real-world example**

```text
Check     Give each projection a separate processor identity
Expected  both observe the new document
```

**Why this test works.** Sharing a checkpoint can let one projection advance past data the other has yet to process.

**Official documentation**

- [Azure — Change feed processor](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor)

**Keywords:** `Azure, Cosmos DB data modeling, change feed processor`

**Follow-ups:**

- Which assumption depends on the logical partition boundary?
- How would you detect a regression involving change feed processor after deployment?

## lab-cosmos-010 --- How can an index replacement avoid a temporary query regression?

**question_id:** `lab-cosmos-010`\
**topic_id:** `lab-cosmos`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can an index replacement avoid a temporary query regression? Use the evidence below to support your answer.

```text
old composite index in use
new filter planned
index transformation running
```

**Answer**

Add the replacement first, wait for transformation to complete and measure affected queries before removing the old definition. Keep the intermediate policy compatible with both app versions.

**Real-world example**

```text
Check     Exercise both query shapes during migration
Expected  old and new readers remain functional
```

**Why this test works.** An index that helps one filter may do little for a different sort. Compare both query plans and request charges.

**Official documentation**

- [Azure — How to manage indexing policy](https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-manage-indexing-policy)

**Keywords:** `Azure, Cosmos DB data modeling, how to manage indexing policy`

**Follow-ups:**

- Which assumption depends on the logical partition boundary?
- How would you detect a regression involving how to manage indexing policy after deployment?


## lab-cosmos-incident-01 --- A transactional batch rejects sibling records

**question_id:** `lab-cosmos-incident-01`\
**topic_id:** `lab-cosmos`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A transactional batch rejects sibling records. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
container.CreateTransactionalBatch(new PartitionKey(orderId))
```

**Answer**

**What happens.** A Cosmos DB transactional batch runs all its operations atomically *within one logical partition*. The batch is created for `PartitionKey(orderId)`, but the records use `customerId` as their partition key, so the operations target a different partition and the whole batch fails (400 / partition key mismatch). First evidence: the batch response status and the container's partition key path.

**Fix.** Create the batch with the partition key the items actually use: `CreateTransactionalBatch(new PartitionKey(customerId))`, and make sure every item in the batch belongs to that customer. If the workflow needs atomic changes across partitions, redesign it: co-locate the data, or use a saga or change-feed-driven process instead of a transaction.

**Watch for.** Batches are limited to 100 operations and 2 MB. Check `response.IsSuccessStatusCode` because a failed batch doesn't throw by default. The verification: execute the batch with the corrected key and assert success, then add an item from another customer and assert the batch fails as a whole.

**Real-world example** — corrected fragment

```text
container.CreateTransactionalBatch(new PartitionKey(customerId))
```

**Regression check** — Fail a second operation and confirm the first rolls back. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Azure Cosmos DB — transactional batch](https://learn.microsoft.com/en-us/azure/cosmos-db/nosql/transactional-batch)

**Keywords:** `Cosmos DB data modeling, scenario, sibling, records`

**Follow-ups:**

- What changes if operations span two customers?
- How would you detect configuration drift between two environments?

# TOPIC --- Azure runtime diagnostics
**topic_id:** `lab-azruntime`
**priority:** `Strong`

## lab-azruntime-001 --- How can a release validate production configuration before switching App Service traffic?

**question_id:** `lab-azruntime-001`\
**topic_id:** `lab-azruntime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a release validate production configuration before switching App Service traffic? Use the evidence below to support your answer.

```text
staging code ready
production settings required for validation
no public traffic switch yet
```

**Answer**

Use swap with preview on a supported app. The first phase applies target settings to the source for validation before completing or cancelling the swap. Isolate background tasks so the preview cannot duplicate production work.

**Real-world example**

```text
Check     Cancel a preview before completion
Expected  production traffic remains on the original application
```

**Why this test works.** Check production traffic after cancellation. A warmed staging process alone cannot prove that routing switched.

**Official documentation**

- [Azure — Deploy staging slots](https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots)

**Keywords:** `Azure, Azure runtime diagnostics, deploy staging slots`

**Follow-ups:**

- Which observation would distinguish a routing issue from a startup failure?
- How would you detect a regression involving deploy staging slots after deployment?

## lab-azruntime-002 --- Why can a slot swap succeed even when the first real customer request is slow?

**question_id:** `lab-azruntime-002`\
**topic_id:** `lab-azruntime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why can a slot swap succeed even when the first real customer request is slow? Use the evidence below to support your answer.

```text
warmup endpoint returns immediately
first application query initializes a large model
```

**Answer**

Point warmup at a bounded path exercising the critical initialization and verify accepted status codes. A responding process alone cannot prove every lazy application dependency is warm.

**Real-world example**

```text
Check     Compare warmup and first real requests
Expected  the expensive initialization runs before traffic switches
```

**Why this test works.** Measure the first real request independently. A shallow warmup can leave expensive initialization deferred.

**Official documentation**

- [Azure — Deploy staging slots](https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots)

**Keywords:** `Azure, Azure runtime diagnostics, deploy staging slots`

**Follow-ups:**

- Which observation would distinguish a routing issue from a startup failure?
- How would you detect a regression involving deploy staging slots after deployment?

## lab-azruntime-003 --- Why is a healthy App Service instance removed after a redirect change?

**question_id:** `lab-azruntime-003`\
**topic_id:** `lab-azruntime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a healthy App Service instance removed after a redirect change? Use the evidence below to support your answer.

```text
health endpoint now redirects to a login page
monitor sees 302
```

**Answer**

Configure a dedicated health path that returns a direct successful response when ready. A redirect is not proof that the selected worker can serve the application.

**Real-world example**

```text
Check     Request the health URL without following redirects
Expected  direct success from a ready instance
```

**Why this test works.** An endpoint requiring a user session can reject a healthy platform probe before it reaches the health logic.

**Official documentation**

- [Azure — Monitor instances health check](https://learn.microsoft.com/en-us/azure/app-service/monitor-instances-health-check)

**Keywords:** `Azure, Azure runtime diagnostics, monitor instances health check`

**Follow-ups:**

- Which observation would distinguish a routing issue from a startup failure?
- How would you detect a regression involving monitor instances health check after deployment?

## lab-azruntime-004 --- Why did an App Service configuration edit interrupt long-running requests?

**question_id:** `lab-azruntime-004`\
**topic_id:** `lab-azruntime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did an App Service configuration edit interrupt long-running requests? Use the evidence below to support your answer.

```text
setting changed in portal
process identifiers changed
active exports interrupted
```

**Answer**

Application settings changes can restart the application. Schedule changes deliberately and move durable long-running work to resumable jobs so process recycling does not lose the export.

**Real-world example**

```text
Check     Restart mid-export
Expected  the persisted checkpoint allows another worker to resume
```

**Why this test works.** Process memory disappears on restart. A durable job identifier lets the next worker find unfinished work.

**Official documentation**

- [Azure — Configure common](https://learn.microsoft.com/en-us/azure/app-service/configure-common)

**Keywords:** `Azure, Azure runtime diagnostics, configure common`

**Follow-ups:**

- Which observation would distinguish a routing issue from a startup failure?
- How would you detect a regression involving configure common after deployment?

## lab-azruntime-005 --- Why did a revision rollout stop serving the previous Container Apps version?

**question_id:** `lab-azruntime-005`\
**topic_id:** `lab-azruntime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a revision rollout stop serving the previous Container Apps version? Use the evidence below to support your answer.

```text
revision mode single
new revision ready
old one inactive
```

**Answer**

Single revision mode transfers service to the ready revision. Use multiple active revisions for deliberate traffic splitting and verify the selected mode before planning a canary.

**Real-world example**

```text
Check     Activate two revisions in multiple mode
Expected  each revision can receive its configured share
```

**Why this test works.** A revision can be active while receiving no ordinary traffic. Check routing weights separately.

**Official documentation**

- [Azure — Revisions](https://learn.microsoft.com/en-us/azure/container-apps/revisions)

**Keywords:** `Azure, Azure runtime diagnostics, revisions`

**Follow-ups:**

- Which observation would distinguish a routing issue from a startup failure?
- How would you detect a regression involving revisions after deployment?

## lab-azruntime-006 --- How can testers reach a candidate revision without assigning it general traffic?

**question_id:** `lab-azruntime-006`\
**topic_id:** `lab-azruntime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can testers reach a candidate revision without assigning it general traffic? Use the evidence below to support your answer.

```text
candidate active
production weight zero
QA needs a stable address
```

**Answer**

Use a revision label with its own address and move that label deliberately between candidate revisions. Traffic weights for the ordinary app endpoint can remain unchanged.

**Real-world example**

```text
Check     Send a request to the QA label
Expected  candidate answers with ordinary traffic still on production
```

**Why this test works.** A label can reach a specific revision even if its ordinary traffic weight is zero.

**Official documentation**

- [Azure — Traffic splitting](https://learn.microsoft.com/en-us/azure/container-apps/traffic-splitting)

**Keywords:** `Azure, Azure runtime diagnostics, traffic splitting`

**Follow-ups:**

- Which observation would distinguish a routing issue from a startup failure?
- How would you detect a regression involving traffic splitting after deployment?

## lab-azruntime-007 --- Why does the first request after a quiet period take far longer?

**question_id:** `lab-azruntime-007`\
**topic_id:** `lab-azruntime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does the first request after a quiet period take far longer? Use the evidence below to support your answer.

```text
minimum replicas zero
no active replicas overnight
first call waits for startup
```

**Answer**

Scale-to-zero trades idle capacity for activation delay. Measure startup and readiness time and retain minimum warm capacity when the latency objective requires it.

**Real-world example**

```text
Check     Compare first-request latency with one warm replica
Expected  activation delay is isolated
```

**Why this test works.** After idle time, compare startup latency with the second request to the same instance.

**Official documentation**

- [Azure — Scale app](https://learn.microsoft.com/en-us/azure/container-apps/scale-app)

**Keywords:** `Azure, Azure runtime diagnostics, scale app`

**Follow-ups:**

- Which observation would distinguish a routing issue from a startup failure?
- How would you detect a regression involving scale app after deployment?

## lab-azruntime-008 --- Why does a queue-driven app stay idle despite an available CPU scaling rule?

**question_id:** `lab-azruntime-008`\
**topic_id:** `lab-azruntime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a queue-driven app stay idle despite an available CPU scaling rule? Use the evidence below to support your answer.

```text
minimum replicas zero
CPU trigger only
messages waiting
```

**Answer**

CPU metrics need running replicas to produce observations. Configure an event source capable of activation or maintain a nonzero minimum for workloads relying on resource metrics.

**Real-world example**

```text
Check     Publish a queue item while idle
Expected  the event scaler starts a worker without CPU observations
```

**Why this test works.** At zero replicas there is no application process to poll. An external trigger must observe the queued work.

**Official documentation**

- [Azure — Scale app](https://learn.microsoft.com/en-us/azure/container-apps/scale-app)

**Keywords:** `Azure, Azure runtime diagnostics, scale app`

**Follow-ups:**

- Which observation would distinguish a routing issue from a startup failure?
- How would you detect a regression involving scale app after deployment?

## lab-azruntime-009 --- Should a scheduled import keep an HTTP replica alive between runs?

**question_id:** `lab-azruntime-009`\
**topic_id:** `lab-azruntime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Should a scheduled import keep an HTTP replica alive between runs? Use the evidence below to support your answer.

```text
one nightly batch
process exits when finished
no request traffic
```

**Answer**

Use a scheduled Container Apps job with explicit completion, retry and timeout settings. Track execution status separately from service availability and protect repeated runs with an import key.

**Real-world example**

```text
Check     Allow the scheduled run to finish
Expected  job status records completion without an idle service
```

**Why this test works.** A scheduled job that finishes successfully can exit. A continuously running service has a different lifecycle.

**Official documentation**

- [Azure — Jobs](https://learn.microsoft.com/en-us/azure/container-apps/jobs)

**Keywords:** `Azure, Azure runtime diagnostics, jobs`

**Follow-ups:**

- Which observation would distinguish a routing issue from a startup failure?
- How would you detect a regression involving jobs after deployment?

## lab-azruntime-010 --- Why can percentage traffic allocation look uneven in a small sample?

**question_id:** `lab-azruntime-010`\
**topic_id:** `lab-azruntime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why can percentage traffic allocation look uneven in a small sample? Use the evidence below to support your answer.

```text
configured 90 and 10
twenty requests
candidate seen once
```

**Answer**

Weights express a traffic distribution rather than an exact count for every short interval. Observe sufficient independent requests and compare revision-level metrics before concluding the rule failed.

**Real-world example**

```text
Check     Increase the independent request count
Expected  measured share trends toward configured weight
```

**Why this test works.** A busy instance can be limited by concurrency before CPU reaches saturation. Track waiting requests too.

**Official documentation**

- [Azure — Traffic splitting](https://learn.microsoft.com/en-us/azure/container-apps/traffic-splitting)

**Keywords:** `Azure, Azure runtime diagnostics, traffic splitting`

**Follow-ups:**

- Which observation would distinguish a routing issue from a startup failure?
- How would you detect a regression involving traffic splitting after deployment?

## lab-azruntime-incident-01 --- A cloud setting overrides the wrong property

**question_id:** `lab-azruntime-incident-01`\
**topic_id:** `lab-azruntime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A cloud setting overrides the wrong property. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
Payments.Timeout=12
```

**Answer**

**What happens.** The setting was added as `Payments.Timeout`. The .NET configuration system uses `:` for hierarchy, and environment variables (which App Service settings become on Linux) map `__` to `:`. A dot is just part of a flat key name, so `Payments.Timeout` doesn't bind to `PaymentsOptions.Timeout`, and the app keeps its default, or in this case a different property happens to match. First evidence: dump the effective configuration keys at startup (without secret values) and compare.

**Fix.** Use `Payments__Timeout=12`, which maps to `Payments:Timeout`. Validate bound options at startup (`ValidateOnStart`) so a missing or out-of-range value fails the deployment rather than running with defaults.

**Watch for.** On Windows App Service, `:` works in setting names too, but `__` works everywhere, so use it consistently. Mark environment-specific settings as deployment slot settings so a swap doesn't move them. The verification: deploy to a slot, call a diagnostic endpoint or check the startup log, and confirm the timeout is 12.

**Real-world example** — corrected fragment

```text
Payments__Timeout=12
```

**Regression check** — Inspect the bound numeric value without logging secrets. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Configure an App Service app: app settings](https://learn.microsoft.com/en-us/azure/app-service/configure-common#configure-app-settings)
- [Options pattern: validation](https://learn.microsoft.com/en-us/dotnet/core/extensions/options#options-validation)

**Keywords:** `Azure runtime diagnostics, scenario, wrong, property`

**Follow-ups:**

- What changes if a later configuration provider supplies the key?
- How would you detect configuration drift between two environments?
