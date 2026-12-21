# TOPIC --- Service boundary decisions
**topic_id:** `lab-patterns-edge`
**priority:** `Strong`

## lab-patterns-edge-001 --- Where should a legacy status translation live when two systems disagree on the word closed?

**question_id:** `lab-patterns-edge-001`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Where should a legacy status translation live when two systems disagree on the word closed? Use the evidence below to support your answer.

```text
claims CLOSED means paid
legacy CLOSED includes denied
new consumer requires separate outcomes
```

**Answer**

Isolate translation in an anti-corruption layer. Map unambiguous cases and request additional evidence for ambiguous rows instead of silently erasing a distinction required by the new model.

**Real-world example**

```text
Check     Feed two distinct legacy outcomes
Expected  each maps to its correct modern state or a review queue
```

**Why this test works.** If legacy codes A and B both become pending, the inverse mapping cannot reconstruct which decision was made.

**Official documentation**

- [Azure Architecture Center — Anti corruption layer](https://learn.microsoft.com/en-us/azure/architecture/patterns/anti-corruption-layer)

**Keywords:** `Azure Architecture Center, Service boundary decisions, anti corruption layer`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving anti corruption layer after deployment?

## lab-patterns-edge-002 --- What should a mobile client retain when an export outlives its connection?

**question_id:** `lab-patterns-edge-002`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

What should a mobile client retain when an export outlives its connection? Use the evidence below to support your answer.

```text
generation time 8 minutes
mobile session 90 seconds
result available for one day
```

**Answer**

Return an accepted response with a durable operation resource and polling guidance. Keep its identity stable across reconnects and distinguish pending, failed, expired and completed results.

**Real-world example**

```text
Check     Reconnect with the same operation URL
Expected  one export and the current completion status
```

**Why this test works.** The session ends 390 seconds before generation finishes. Polling the saved operation URL avoids paying for a second export.

**Official documentation**

- [Azure Architecture Center — Asynchronous request reply](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply)

**Keywords:** `Azure Architecture Center, Service boundary decisions, asynchronous request reply`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving asynchronous request reply after deployment?

## lab-patterns-edge-003 --- How can one product support a low-bandwidth watch and an analytics dashboard without conditional fields everywhere?

**question_id:** `lab-patterns-edge-003`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can one product support a low-bandwidth watch and an analytics dashboard without conditional fields everywhere? Use the evidence below to support your answer.

```text
watch needs one number
dashboard needs five panels
same domain policies
```

**Answer**

Give each experience its own backend adapter and keep authorization and financial calculations in shared domain services. Monitor redundant requests and avoid cloning business rules into both clients.

**Real-world example**

```text
Check     Request the same account from both clients
Expected  different shapes with consistent entitlement decisions
```

**Why this test works.** A phone might need a balance while a desktop needs the full ledger. Both views should agree on the balance for the same revision.

**Official documentation**

- [Azure Architecture Center — Backends for frontends](https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends)

**Keywords:** `Azure Architecture Center, Service boundary decisions, backends for frontends`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving backends for frontends after deployment?

## lab-patterns-edge-004 --- How do you stop a slow optional recommendation call from consuming checkout capacity?

**question_id:** `lab-patterns-edge-004`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How do you stop a slow optional recommendation call from consuming checkout capacity? Use the evidence below to support your answer.

```text
shared outbound pool 80
recommendations hold 76
checkout queue growing
```

**Answer**

Reserve separate concurrency budgets for optional and essential work. Fail fast or omit recommendations when their budget fills while keeping a measured reserve for the order path.

**Real-world example**

```text
Check     Exhaust recommendation workers
Expected  checkout still has an independently usable connection budget
```

**Why this test works.** Once every recommendation slot is busy, an independent checkout request should still obtain a worker.

**Official documentation**

- [Azure Architecture Center — Bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead)

**Keywords:** `Azure Architecture Center, Service boundary decisions, bulkhead`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving bulkhead after deployment?

## lab-patterns-edge-005 --- Who owns partial responses when a home page calls six services?

**question_id:** `lab-patterns-edge-005`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Who owns partial responses when a home page calls six services? Use the evidence below to support your answer.

```text
profile mandatory
offers optional
six client round trips
one service often slow
```

**Answer**

Aggregate behind one endpoint with per-dependency deadlines. Fail on a missing profile and mark omitted offers explicitly so the UI can distinguish unavailable data from an empty recommendation set.

**Real-world example**

```text
Check     Timeout only the offers dependency
Expected  profile succeeds and missing offers are explicitly marked
```

**Why this test works.** An empty offers array means a successful lookup found nothing. A timeout leaves the answer unknown.

**Official documentation**

- [Azure Architecture Center — Gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Azure Architecture Center, Service boundary decisions, gateway aggregation`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving gateway aggregation after deployment?

## lab-patterns-edge-006 --- How can a team remove duplicated compression work across independent APIs?

**question_id:** `lab-patterns-edge-006`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a team remove duplicated compression work across independent APIs? Use the evidence below to support your answer.

```text
nine services maintain separate compression settings
client compatibility diverges
```

**Answer**

Move compatible transport processing to a shared gateway with measured CPU capacity. Remove double processing downstream and retain service-specific exceptions for streams and already compressed responses.

**Real-world example**

```text
Check     Compare compressed responses
Expected  one transport encoding and matching decoded content
```

**Why this test works.** Compressing a second time spends CPU on bytes that already contain little redundancy.

**Official documentation**

- [Azure Architecture Center — Gateway offloading](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-offloading)

**Keywords:** `Azure Architecture Center, Service boundary decisions, gateway offloading`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving gateway offloading after deployment?

## lab-patterns-edge-007 --- How do you move one regional API path without requiring client releases?

**question_id:** `lab-patterns-edge-007`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How do you move one regional API path without requiring client releases? Use the evidence below to support your answer.

```text
clients use /reports
Europe moves to a new service first
other requests unchanged
```

**Answer**

Keep the public contract stable and route through a gateway using an authoritative regional mapping. Version the rules and compare response compatibility during staged cutover.

**Real-world example**

```text
Check     Move the European route
Expected  unaffected regions still use the previous backend
```

**Why this test works.** A routing change should move only the European traffic. Compare region labels on both sides of the switch.

**Official documentation**

- [Azure Architecture Center — Gateway routing](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-routing)

**Keywords:** `Azure Architecture Center, Service boundary decisions, gateway routing`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving gateway routing after deployment?

## lab-patterns-edge-008 --- Where can an older application gain transport telemetry without rebuilding its runtime?

**question_id:** `lab-patterns-edge-008`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Where can an older application gain transport telemetry without rebuilding its runtime? Use the evidence below to support your answer.

```text
vendor process immutable
all calls use one configurable outbound address
need timings
```

**Answer**

Route outbound requests through a colocated ambassador proxy. Measure the extra hop and ensure the proxy's own availability and telemetry failure behavior are explicit.

**Real-world example**

```text
Check     Stop the local proxy
Expected  the vendor process reports a bounded transport failure
```

**Why this test works.** A healthy application process can still be unreachable when every outgoing call passes through the failed proxy.

**Official documentation**

- [Azure Architecture Center — Ambassador](https://learn.microsoft.com/en-us/azure/architecture/patterns/ambassador)

**Keywords:** `Azure Architecture Center, Service boundary decisions, ambassador`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving ambassador after deployment?

## lab-patterns-edge-009 --- How can a log formatter stay coupled to one replica while shipping independently?

**question_id:** `lab-patterns-edge-009`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a log formatter stay coupled to one replica while shipping independently? Use the evidence below to support your answer.

```text
orders write local structured files
formatter changes weekly
app releases quarterly
```

**Answer**

Deploy a sidecar sharing the required log volume and lifecycle. Set resource limits and define startup and drain ordering so an overloaded companion cannot silently discard final records.

**Real-world example**

```text
Check     Pause log delivery
Expected  bounded local buffering preserves the application's processing budget
```

**Why this test works.** A slow log sink should increase queue depth before it affects request latency. Bound the queue to protect memory.

**Official documentation**

- [Azure Architecture Center — Sidecar](https://learn.microsoft.com/en-us/azure/architecture/patterns/sidecar)

**Keywords:** `Azure Architecture Center, Service boundary decisions, sidecar`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving sidecar after deployment?

## lab-patterns-edge-010 --- How can a browser upload large resumes without routing bytes through an API?

**question_id:** `lab-patterns-edge-010`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a browser upload large resumes without routing bytes through an API? Use the evidence below to support your answer.

```text
application bandwidth saturated
files go to object storage
only one destination allowed
```

**Answer**

After checking ownership, issue a short-lived write grant scoped to a server-selected object. Verify completion and validate file metadata on the server before making the upload available.

**Real-world example**

```text
Check     Try a second object name with the same upload authorization
Expected  the extra destination is outside its scope
```

**Why this test works.** A grant scoped to object A must fail for object B even when both objects share a container.

**Official documentation**

- [Azure Architecture Center — Valet key](https://learn.microsoft.com/en-us/azure/architecture/patterns/valet-key)

**Keywords:** `Azure Architecture Center, Service boundary decisions, valet key`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving valet key after deployment?

## lab-patterns-edge-011 --- Where should a documentation site serve public assets during an API outage?

**question_id:** `lab-patterns-edge-011`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Where should a documentation site serve public assets during an API outage? Use the evidence below to support your answer.

```text
public help content changes monthly
API restarts daily
page shell currently fails with API
```

**Answer**

Publish versioned static assets separately with a stable entry point. Keep private content behind authenticated services and plan cache invalidation around coherent releases.

**Real-world example**

```text
Check     Take the API offline
Expected  versioned public documentation still loads
```

**Why this test works.** A cached asset can load while a live data request fails. Show the age of any retained data.

**Official documentation**

- [Azure Architecture Center — Static content hosting](https://learn.microsoft.com/en-us/azure/architecture/patterns/static-content-hosting)

**Keywords:** `Azure Architecture Center, Service boundary decisions, static content hosting`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving static content hosting after deployment?

## lab-patterns-edge-012 --- How should a legacy replacement handle records migrating at different speeds?

**question_id:** `lab-patterns-edge-012`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How should a legacy replacement handle records migrating at different speeds? Use the evidence below to support your answer.

```text
old and new invoice engines coexist
only new invoices use the replacement
```

**Answer**

Place a routing facade before both engines and resolve ownership by a stable migration record. Keep one authoritative writer per invoice and define a rollback policy before moving existing rows.

**Real-world example**

```text
Check     Modify an invoice during cutover
Expected  exactly one engine records the update
```

**Why this test works.** An invoice copied at revision 7 and updated to 8 during migration needs that later edit before switching reads.

**Official documentation**

- [Azure Architecture Center — Strangler fig](https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig)

**Keywords:** `Azure Architecture Center, Service boundary decisions, strangler fig`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving strangler fig after deployment?

## lab-patterns-edge-013 --- How should two partners use different identity providers without duplicate local passwords?

**question_id:** `lab-patterns-edge-013`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How should two partners use different identity providers without duplicate local passwords? Use the evidence below to support your answer.

```text
partner A and B issue identical subject strings
both users need independent accounts
```

**Answer**

Federate through trusted issuers and key local identities by issuer plus subject. Treat linking two identities as a separately verified account action and keep application permissions local.

**Real-world example**

```text
Check     Authenticate equal subject IDs from two trusted issuers
Expected  two separate application identities
```

**Why this test works.** The same subject string in two issuers can identify different people. Use the issuer and subject together.

**Official documentation**

- [Azure Architecture Center — Federated identity](https://learn.microsoft.com/en-us/azure/architecture/patterns/federated-identity)

**Keywords:** `Azure Architecture Center, Service boundary decisions, federated identity`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving federated identity after deployment?

## lab-patterns-edge-014 --- How do you publish consistent configuration to workers refreshing at different times?

**question_id:** `lab-patterns-edge-014`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How do you publish consistent configuration to workers refreshing at different times? Use the evidence below to support your answer.

```text
config keys change together
partial refresh produces impossible combinations
```

**Answer**

Store a versioned configuration bundle externally and validate it as a unit before replacing the current snapshot. Retain the last known good version when refresh fails.

**Real-world example**

```text
Check     Interrupt a refresh halfway
Expected  workers retain a complete previous snapshot
```

**Why this test works.** Publishing a partially refreshed snapshot can mix yesterday’s totals with today’s details.

**Official documentation**

- [Azure Architecture Center — External configuration store](https://learn.microsoft.com/en-us/azure/architecture/patterns/external-configuration-store)

**Keywords:** `Azure Architecture Center, Service boundary decisions, external configuration store`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving external configuration store after deployment?

## lab-patterns-edge-015 --- Which check can distinguish a working process from a broken customer journey?

**question_id:** `lab-patterns-edge-015`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Which check can distinguish a working process from a broken customer journey? Use the evidence below to support your answer.

```text
process endpoint responds 200
checkout cannot read its catalog
monitor remains green
```

**Answer**

Expose a bounded readiness check for indispensable dependencies and supplement it with a synthetic transaction. Keep process liveness independent so a shared outage does not cause restart storms.

**Real-world example**

```text
Check     Disable the catalog connection
Expected  readiness fails while process liveness stays healthy
```

**Why this test works.** If a catalog outage prevents an unrelated update, the two paths still share a runtime dependency.

**Official documentation**

- [Azure Architecture Center — Health endpoint monitoring](https://learn.microsoft.com/en-us/azure/architecture/patterns/health-endpoint-monitoring)

**Keywords:** `Azure Architecture Center, Service boundary decisions, health endpoint monitoring`

**Follow-ups:**

- What new coupling does the proposed boundary introduce?
- How would you detect a regression involving health endpoint monitoring after deployment?


## lab-patterns-edge-incident-01 --- An API gateway hides failed dependencies

**question_id:** `lab-patterns-edge-incident-01`\
**topic_id:** `lab-patterns-edge`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An API gateway hides failed dependencies. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```csharp
except TimeoutError: return []
```

**Answer**

**What happens.** The gateway aggregates product, price and reviews. When the reviews service times out, it returns `[]`, so clients show "no reviews yet", which is false. Worse, if a *required* dependency (price) is handled this way, the client shows a product without a price as if that were normal. Failures are hidden from users and from monitoring.

**Safer design.** Classify each dependency. For optional data, return an explicit state, for example `{"reviews": null, "status": "unavailable"}`, so clients can show "reviews are temporarily unavailable" and still render the page. For required data, fail the whole response with a clear error (503 with problem details) rather than returning something misleading. Use timeouts per dependency, a circuit breaker, and log or emit a metric for every degraded response.

**Failure path to test.** Make the reviews service time out and assert the response has `status: "unavailable"` and not an empty list. Make the price service fail and assert a 503. Check that the degraded-response metric increments.

**Real-world example** — corrected fragment

```csharp
return {"reviews":None,"status":"unavailable"}
```

**Regression check** — Compare a healthy empty response and a timeout. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — Gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Service boundary decisions, scenario, failed, dependencies`

**Follow-ups:**

- What changes if reviews become mandatory for purchase?
- What would the caller observe during partial failure?

# TOPIC --- Data distribution decisions
**topic_id:** `lab-patterns-data`
**priority:** `Strong`

## lab-patterns-data-001 --- How can a stale lookup refill a cache immediately after invalidation?

**question_id:** `lab-patterns-data-001`\
**topic_id:** `lab-patterns-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a stale lookup refill a cache immediately after invalidation? Use the evidence below to support your answer.

```text
reader fetches revision 4
writer commits revision 5 and invalidates
reader stores revision 4
```

**Answer**

A cache-aside race permits an older read to finish late. Use version-aware publication or bound the stale window with expiration and revalidation for sensitive reads.

**Real-world example**

```text
Check     Complete a late revision-4 read
Expected  it cannot replace revision 5 as the current cache entry
```

**Why this test works.** Once revision 5 is visible, a slower revision 4 response must never move the display backwards.

**Official documentation**

- [Azure Architecture Center — Cache aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

**Keywords:** `Azure Architecture Center, Data distribution decisions, cache aside`

**Follow-ups:**

- How would an operator measure divergence and decide when repair is complete?
- How would you detect a regression involving cache aside after deployment?

## lab-patterns-data-002 --- What should a consumer do when a report is larger than its broker envelope?

**question_id:** `lab-patterns-data-002`\
**topic_id:** `lab-patterns-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

What should a consumer do when a report is larger than its broker envelope? Use the evidence below to support your answer.

```text
generated file 40 MB
message budget 256 KB
consumer retries for 24 hours
```

**Answer**

Use a claim check containing an object reference and integrity metadata. Persist the object before publishing and keep it available throughout retry and replay windows with controlled access.

**Real-world example**

```text
Check     Replay near the retention limit
Expected  the referenced bytes still match their recorded integrity value
```

**Why this test works.** A replay one second after deduplication expires can appear new. Match retention to the longest retry path.

**Official documentation**

- [Azure Architecture Center — Claim check](https://learn.microsoft.com/en-us/azure/architecture/patterns/claim-check)

**Keywords:** `Azure Architecture Center, Data distribution decisions, claim check`

**Follow-ups:**

- How would an operator measure divergence and decide when repair is complete?
- How would you detect a regression involving claim check after deployment?

## lab-patterns-data-003 --- How can order searches by phone avoid a scan of shards organized by order ID?

**question_id:** `lab-patterns-data-003`\
**topic_id:** `lab-patterns-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can order searches by phone avoid a scan of shards organized by order ID? Use the evidence below to support your answer.

```text
primary key order ID
support knows phone only
150 partitions
```

**Answer**

Maintain an index table from normalized phone to order references. Handle one-to-many matches, update on number changes and verify current ownership against the authoritative order before display.

**Real-world example**

```text
Check     Change a phone number
Expected  the old lookup cannot disclose the newly reassigned order
```

**Why this test works.** A single phone update reveals every place where a copied value must be refreshed.

**Official documentation**

- [Azure Architecture Center — Index table](https://learn.microsoft.com/en-us/azure/architecture/patterns/index-table)

**Keywords:** `Azure Architecture Center, Data distribution decisions, index table`

**Follow-ups:**

- How would an operator measure divergence and decide when repair is complete?
- How would you detect a regression involving index table after deployment?

## lab-patterns-data-004 --- Where should a frequently repeated cross-service sales projection be assembled?

**question_id:** `lab-patterns-data-004`\
**topic_id:** `lab-patterns-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Where should a frequently repeated cross-service sales projection be assembled? Use the evidence below to support your answer.

```text
daily summary joins five feeds
same result requested thousands of times
one-minute lag acceptable
```

**Answer**

Maintain a materialized view keyed by the reporting dimensions. Record its processing watermark, replay from a checkpoint and expose freshness separately from report values.

**Real-world example**

```text
Check     Replay a checkpoint
Expected  totals equal the source ledger at the same watermark
```

**Why this test works.** Reprocessing the last committed record should leave the same totals as a clean pass.

**Official documentation**

- [Azure Architecture Center — Materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Azure Architecture Center, Data distribution decisions, materialized view`

**Follow-ups:**

- How would an operator measure divergence and decide when repair is complete?
- How would you detect a regression involving materialized view after deployment?

## lab-patterns-data-005 --- How should a write-heavy command model expose an independently scaled public search index?

**question_id:** `lab-patterns-data-005`\
**topic_id:** `lab-patterns-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How should a write-heavy command model expose an independently scaled public search index? Use the evidence below to support your answer.

```text
complex transactional edits
search traffic ten times higher
ranking changes weekly
```

**Answer**

Separate command validation from read projections through CQRS. Publish committed changes reliably and make projection lag visible so users know when a recent edit becomes searchable.

**Real-world example**

```text
Check     Commit an edit while search pauses
Expected  write succeeds and search shows a measurable lag
```

**Why this test works.** The write can be durable before it becomes searchable. Measure that interval from commit to first matching search.

**Official documentation**

- [Azure Architecture Center — Cqrs](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs)

**Keywords:** `Azure Architecture Center, Data distribution decisions, cqrs`

**Follow-ups:**

- How would an operator measure divergence and decide when repair is complete?
- How would you detect a regression involving cqrs after deployment?

## lab-patterns-data-006 --- How can an event replay rebuild a state machine after its event schema changes?

**question_id:** `lab-patterns-data-006`\
**topic_id:** `lab-patterns-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can an event replay rebuild a state machine after its event schema changes? Use the evidence below to support your answer.

```text
three years of old bookings
new event fields mandatory
history immutable
```

**Answer**

Use version-aware readers or upcasters to translate old events into current semantics. Rebuild into a separate projection and compare known checkpoints before switching production reads.

**Real-world example**

```text
Check     Replay older schemas
Expected  the rebuilt projection matches known historical checkpoints
```

**Why this test works.** An old event lacks fields added later. Replay it with a documented default or a version-specific reader.

**Official documentation**

- [Azure Architecture Center — Event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Azure Architecture Center, Data distribution decisions, event sourcing`

**Follow-ups:**

- How would an operator measure divergence and decide when repair is complete?
- How would you detect a regression involving event sourcing after deployment?

## lab-patterns-data-007 --- How do you prevent a projection rebuild from sending historical emails again?

**question_id:** `lab-patterns-data-007`\
**topic_id:** `lab-patterns-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How do you prevent a projection rebuild from sending historical emails again? Use the evidence below to support your answer.

```text
event replay required
old handlers also send customer notifications
```

**Answer**

Separate pure state reconstruction from externally visible effects. Route replay through projection-only consumers and use durable effect identifiers for any operation that genuinely needs redelivery.

**Real-world example**

```text
Check     Rebuild all projections
Expected  no additional customer emails appear
```

**Why this test works.** A clean rebuild should reproduce both the counts and the identities of the original rows.

**Official documentation**

- [Azure Architecture Center — Event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Azure Architecture Center, Data distribution decisions, event sourcing`

**Follow-ups:**

- How would an operator measure divergence and decide when repair is complete?
- How would you detect a regression involving event sourcing after deployment?

## lab-patterns-data-008 --- What prevents a tenant move between shards from accepting conflicting updates?

**question_id:** `lab-patterns-data-008`\
**topic_id:** `lab-patterns-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

What prevents a tenant move between shards from accepting conflicting updates? Use the evidence below to support your answer.

```text
tenant map cached for five minutes
old and new shards online
```

**Answer**

Fence writes during handoff with a routing version or controlled pause. Copy through a known checkpoint, reconcile changes and reject stale writers before activating the new location.

**Real-world example**

```text
Check     Submit an obsolete routing generation
Expected  the former owner rejects the write
```

**Why this test works.** After a partition moves, a stale router can still reach the previous owner. Check the routing generation at the write.

**Official documentation**

- [Azure Architecture Center — Sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Azure Architecture Center, Data distribution decisions, sharding`

**Follow-ups:**

- How would an operator measure divergence and decide when repair is complete?
- How would you detect a regression involving sharding after deployment?

## lab-patterns-data-009 --- How can a very large tenant scale without resizing every other tenant deployment?

**question_id:** `lab-patterns-data-009`\
**topic_id:** `lab-patterns-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a very large tenant scale without resizing every other tenant deployment? Use the evidence below to support your answer.

```text
one customer needs ten times the usual capacity
shared upgrades affect everyone
```

**Answer**

Use independently provisioned deployment stamps and route the outlier to a dedicated stamp. Automate version tracking and configuration drift detection across all stamps.

**Real-world example**

```text
Check     Increase one stamp's capacity
Expected  unrelated tenants keep their current allocation
```

**Why this test works.** Capacity added to one deployment changes only the traffic that reaches it.

State which copy owns writes, which copies may lag and how to rebuild the derived data. Test with one delayed update and a repeated delivery before accepting the design.

**Official documentation**

- [Azure Architecture Center — Deployment stamp](https://learn.microsoft.com/en-us/azure/architecture/patterns/deployment-stamp)

**Keywords:** `Azure Architecture Center, Data distribution decisions, deployment stamp`

**Follow-ups:**

- How would an operator measure divergence and decide when repair is complete?
- How would you detect a regression involving deployment stamp after deployment?

## lab-patterns-data-010 --- How should an ingestion flow keep unreviewed files out of production search?

**question_id:** `lab-patterns-data-010`\
**topic_id:** `lab-patterns-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How should an ingestion flow keep unreviewed files out of production search? Use the evidence below to support your answer.

```text
incoming object immediately triggers indexing
validation can take minutes
```

**Answer**

Stage each object in a quarantine area and promote only a validated immutable version. Track failures separately and let search consume only approved references.

**Real-world example**

```text
Check     Change a staged object after validation
Expected  only the verified immutable version can be promoted
```

**Why this test works.** Validating version A and publishing version B defeats the check. Bind publication to the validated version.

**Official documentation**

- [Azure Architecture Center — Quarantine](https://learn.microsoft.com/en-us/azure/architecture/patterns/quarantine)

**Keywords:** `Azure Architecture Center, Data distribution decisions, quarantine`

**Follow-ups:**

- How would an operator measure divergence and decide when repair is complete?
- How would you detect a regression involving quarantine after deployment?


## lab-patterns-data-incident-01 --- A projection moves backwards after redelivery

**question_id:** `lab-patterns-data-incident-01`\
**topic_id:** `lab-patterns-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A projection moves backwards after redelivery. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
view.save(event.snapshot)
```

**Answer**

**What happens.** Events carry full snapshots, and the projection saves whatever arrives. Delivery is at-least-once and not strictly ordered, so version 5 is applied, then a redelivered version 4 arrives and overwrites it. The read model moves backwards and shows outdated data.

**Safer design.** Store the version with the projection and apply an update only if it is newer, in one atomic conditional write: `UPDATE view SET data = @snapshot, version = @v WHERE id = @id AND version < @v` (or the equivalent upsert). Older or duplicate events become no-ops. If events are deltas rather than snapshots, require `version = current + 1` and park out-of-order events until the gap is filled.

**Failure path to test.** Apply versions 3, 5, then 4, and assert the stored version is 5 with version 5's data. Apply version 5 twice and assert nothing changes the second time.

**Real-world example** — corrected fragment

```text
view.replace_if_newer(event.id,event.version,event.snapshot)
```

**Regression check** — Deliver revision 7 then 6 and keep 7. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — Materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)

**Keywords:** `Data distribution decisions, scenario, after, redelivery`

**Follow-ups:**

- What changes if events are deltas instead of snapshots?
- What would the caller observe during partial failure?

# TOPIC --- Workflow failure decisions
**topic_id:** `lab-patterns-jobs`
**priority:** `Strong`

## lab-patterns-jobs-001 --- How can a slow barcode reader preserve event order for one parcel without blocking all parcels?

**question_id:** `lab-patterns-jobs-001`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a slow barcode reader preserve event order for one parcel without blocking all parcels? Use the evidence below to support your answer.

```text
events must stay ordered per tracking number
different parcels independent
```

**Answer**

Partition the sequential convoy by parcel identity and serialize work inside each group. Handle an unprocessable event explicitly because later steps may depend on its successful completion.

**Real-world example**

```text
Check     Block one parcel's second event
Expected  other parcels still advance in order
```

**Why this test works.** Parcel B can progress while parcel A waits. Only A needs to preserve the order of its own events.

**Official documentation**

- [Azure Architecture Center — Sequential convoy](https://learn.microsoft.com/en-us/azure/architecture/patterns/sequential-convoy)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, sequential convoy`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving sequential convoy after deployment?

## lab-patterns-jobs-002 --- Why does adding a second subscriber divide invoices instead of copying them?

**question_id:** `lab-patterns-jobs-002`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does adding a second subscriber divide invoices instead of copying them? Use the evidence below to support your answer.

```text
one shared queue
two billing services require every invoice
each receives a subset
```

**Answer**

Competing consumers divide one queue's work. Use a durable subscription per independent business concern and put replicas of that concern behind its own subscription.

**Real-world example**

```text
Check     Publish one invoice
Expected  both subscription groups receive one logical copy
```

**Why this test works.** Two independent subscribers each need a copy. Two workers on one subscription would divide the work.

**Official documentation**

- [Azure Architecture Center — Publisher subscriber](https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, publisher subscriber`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving publisher subscriber after deployment?

## lab-patterns-jobs-003 --- How should a queue scale workers that can process any interchangeable job?

**question_id:** `lab-patterns-jobs-003`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How should a queue scale workers that can process any interchangeable job? Use the evidence below to support your answer.

```text
processing varies from two seconds to ten minutes
workers must share work fairly
```

**Answer**

Use competing consumers with bounded prefetch and acknowledge after durable completion. Limit long reservations so one worker does not hoard work that another could complete sooner.

**Real-world example**

```text
Check     Lose a worker with reserved work
Expected  another worker can eventually finish the unacknowledged items
```

**Why this test works.** A crash between reservation and acknowledgement leaves work invisible until the reservation expires.

**Official documentation**

- [Azure Architecture Center — Competing consumers](https://learn.microsoft.com/en-us/azure/architecture/patterns/competing-consumers)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, competing consumers`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving competing consumers after deployment?

## lab-patterns-jobs-004 --- How can a nightly traffic burst respect a database's fixed write budget?

**question_id:** `lab-patterns-jobs-004`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a nightly traffic burst respect a database's fixed write budget? Use the evidence below to support your answer.

```text
incoming 5000 jobs per second for two minutes
database sustains 500 per second
```

**Answer**

Buffer the burst and cap the drain rate. With no other traffic the backlog reaches about 540000 jobs after two minutes and needs another eighteen minutes to drain at full capacity.

**Real-world example**

```text
Check     Burst of 600000 jobs minus 60000 processed
Expected  backlog of 540000 at minute two
```

**Why this test works.** Only the excess of completions over new arrivals reduces the backlog. Equal rates leave it unchanged.

**Official documentation**

- [Azure Architecture Center — Queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, queue based load leveling`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving queue based load leveling after deployment?

## lab-patterns-jobs-005 --- How can urgent tickets bypass a backlog without making routine work wait forever?

**question_id:** `lab-patterns-jobs-005`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can urgent tickets bypass a backlog without making routine work wait forever? Use the evidence below to support your answer.

```text
urgent rate continuously high
single strict priority queue
oldest normal ticket age rising
```

**Answer**

Allocate weighted worker shares or reserve a minimum routine capacity. Track waiting time per class and age old work into a higher tier if fairness requires it.

**Real-world example**

```text
Check     Maintain urgent demand
Expected  routine jobs still complete within the agreed age budget
```

**Why this test works.** Track the oldest ordinary job. A high overall completion rate can conceal its starvation.

**Official documentation**

- [Azure Architecture Center — Priority queue](https://learn.microsoft.com/en-us/azure/architecture/patterns/priority-queue)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, priority queue`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving priority queue after deployment?

## lab-patterns-jobs-006 --- What retry policy prevents attempts from multiplying across three service layers?

**question_id:** `lab-patterns-jobs-006`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

What retry policy prevents attempts from multiplying across three service layers? Use the evidence below to support your answer.

```text
client attempts 3
gateway attempts 3
worker attempts 3
one failed operation
```

**Answer**

Independent retries can multiply into 27 downstream calls. Assign retry ownership to the layer with operation context and fit bounded attempts plus jitter inside one deadline.

**Real-world example**

```text
Check     Force one downstream outage
Expected  observed attempts stay inside the end-to-end budget
```

**Why this test works.** Count downstream attempts per original request. Retries at several layers can multiply one failure.

**Official documentation**

- [Azure Architecture Center — Retry](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, retry`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving retry after deployment?

## lab-patterns-jobs-007 --- How can a recovered dependency avoid a flood when every instance resumes traffic?

**question_id:** `lab-patterns-jobs-007`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a recovered dependency avoid a flood when every instance resumes traffic? Use the evidence below to support your answer.

```text
fifty callers open their breakers together
dependency recovers gradually
```

**Answer**

Limit concurrent probes in half-open state and stagger recovery across instances. Close only after sufficient successful evidence and reopen promptly if the dependency is still failing.

**Real-world example**

```text
Check     Recover a dependency slowly
Expected  concurrent probes stay bounded during half-open recovery
```

**Why this test works.** Releasing every waiting request on the first success can overload a recovering dependency again.

**Official documentation**

- [Azure Architecture Center — Circuit breaker](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, circuit breaker`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving circuit breaker after deployment?

## lab-patterns-jobs-008 --- How do you avoid overwriting unrelated work while reversing an interrupted reservation?

**question_id:** `lab-patterns-jobs-008`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How do you avoid overwriting unrelated work while reversing an interrupted reservation? Use the evidence below to support your answer.

```text
other shoppers update inventory after the reservation
old snapshot still available
```

**Answer**

Compensate the specific reservation with a unique release operation. Restoring the old inventory snapshot would erase intervening changes and retrying the release must not add stock twice.

**Real-world example**

```text
Check     Repeat a release after another shopper's purchase
Expected  the unrelated purchase stays committed
```

**Why this test works.** A duplicate release for reservation A must leave reservation B intact even if it now owns the same slot.

**Official documentation**

- [Azure Architecture Center — Compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, compensating transaction`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving compensating transaction after deployment?

## lab-patterns-jobs-009 --- Where should a workflow record the point after which reversal is impossible?

**question_id:** `lab-patterns-jobs-009`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Where should a workflow record the point after which reversal is impossible? Use the evidence below to support your answer.

```text
reservation reversible
carrier handoff irreversible
confirmation may fail
```

**Answer**

Treat handoff as the saga pivot and make subsequent steps retryable toward completion. Persist the handoff receipt so a restart cannot repeat the irreversible operation.

**Real-world example**

```text
Check     Fail confirmation after handoff
Expected  receipt is reused and no second handoff occurs
```

**Why this test works.** A lost confirmation leaves the outcome unknown. Look up the original operation before initiating another handoff.

**Official documentation**

- [Azure Architecture Center — Saga](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, saga`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving saga after deployment?

## lab-patterns-jobs-010 --- How can a team locate a stalled workflow without a central coordinator?

**question_id:** `lab-patterns-jobs-010`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a team locate a stalled workflow without a central coordinator? Use the evidence below to support your answer.

```text
inventory released event seen
no shipping decision
five autonomous subscribers
```

**Answer**

Carry a correlation identifier and record transitions at each participant. Define expected event deadlines and reconcile missing transitions rather than inferring success from broker delivery alone.

**Real-world example**

```text
Check     Withhold a shipping transition
Expected  the trace identifies the last completed participant
```

**Why this test works.** A missing transition should leave a visible pending shipment with a deadline for investigation.

**Official documentation**

- [Azure Architecture Center — Choreography](https://learn.microsoft.com/en-us/azure/architecture/patterns/choreography)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, choreography`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving choreography after deployment?

## lab-patterns-jobs-011 --- Who notices a workflow step left running after a worker disappears?

**question_id:** `lab-patterns-jobs-011`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Who notices a workflow step left running after a worker disappears? Use the evidence below to support your answer.

```text
scheduler persisted running
agent lost connection
no completion callback
```

**Answer**

A supervisor checks durable activity deadlines, reconciles the outcome and reschedules recoverable steps. Use a lease or attempt version so a late original agent cannot commit a second result.

**Real-world example**

```text
Check     Resume the expired agent after replacement
Expected  only the current attempt can finalize
```

**Why this test works.** An expired worker can resume after another takes ownership. The durable store must reject the stale write.

**Official documentation**

- [Azure Architecture Center — Scheduler agent supervisor](https://learn.microsoft.com/en-us/azure/architecture/patterns/scheduler-agent-supervisor)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, scheduler agent supervisor`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving scheduler agent supervisor after deployment?

## lab-patterns-jobs-012 --- How can an image processor independently scale resizing and metadata extraction?

**question_id:** `lab-patterns-jobs-012`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can an image processor independently scale resizing and metadata extraction? Use the evidence below to support your answer.

```text
thumbnail queue backed up
metadata workers idle
one monolithic processing pool
```

**Answer**

Separate the stages into filters linked by bounded channels and carry stable artifact identifiers. Scale the congested stage and propagate backpressure when the next stage cannot drain.

**Real-world example**

```text
Check     Slow the resize stage
Expected  the upstream buffer remains bounded and exposes backpressure
```

**Why this test works.** If resizing takes twice as long, work accumulates immediately upstream even while later stages sit idle.

**Official documentation**

- [Azure Architecture Center — Pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, pipes and filters`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving pipes and filters after deployment?

## lab-patterns-jobs-013 --- How do you enforce a fair request budget across several API replicas?

**question_id:** `lab-patterns-jobs-013`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How do you enforce a fair request budget across several API replicas? Use the evidence below to support your answer.

```text
tenant limit 100 per minute
four replicas each allow 100 locally
```

**Answer**

Coordinate quota accounting across replicas or allocate bounded shares whose sum respects the budget. Return retry guidance and avoid treating one noisy tenant as system-wide overload.

**Real-world example**

```text
Check     Send requests through four replicas
Expected  combined accepted traffic respects the shared allowance
```

**Why this test works.** Four independent local allowances can admit four times the intended total for a single customer.

**Official documentation**

- [Azure Architecture Center — Throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, throttling`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving throttling after deployment?

## lab-patterns-jobs-014 --- When should lightly used batch workers share a compute host?

**question_id:** `lab-patterns-jobs-014`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

When should lightly used batch workers share a compute host? Use the evidence below to support your answer.

```text
five scheduled jobs
peaks occur at different hours
independent hosts mostly idle
```

**Answer**

Consolidate compatible workers with resource boundaries and measure simultaneous peaks. Separate jobs again if fault isolation, scaling behavior or compliance requirements outweigh the savings.

**Real-world example**

```text
Check     Overlap all five schedules in a load test
Expected  capacity headroom or the first contention point is measurable
```

**Why this test works.** Add the simultaneous peak demands. A daily average hides the minute when all five schedules run.

**Official documentation**

- [Azure Architecture Center — Compute resource consolidation](https://learn.microsoft.com/en-us/azure/architecture/patterns/compute-resource-consolidation)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, compute resource consolidation`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving compute resource consolidation after deployment?

## lab-patterns-jobs-015 --- How can several workers coordinate one daily consolidation without trusting synchronized clocks?

**question_id:** `lab-patterns-jobs-015`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can several workers coordinate one daily consolidation without trusting synchronized clocks? Use the evidence below to support your answer.

```text
three replicas
one daily snapshot required
old owner may resume after a pause
```

**Answer**

Elect a coordinator using an expiring lease and fence stale writes with a monotonically increasing generation. Let the storage layer reject results from an old leader after a new owner acquires the work.

**Real-world example**

```text
Check     Resume the old coordinator
Expected  writes with its earlier generation are rejected
```

**Why this test works.** Electing a new coordinator cannot stop a paused process from resuming. Check its generation on every protected write.

**Official documentation**

- [Azure Architecture Center — Leader election](https://learn.microsoft.com/en-us/azure/architecture/patterns/leader-election)

**Keywords:** `Azure Architecture Center, Workflow failure decisions, leader election`

**Follow-ups:**

- Which durable record tells a recovering worker that the operation already finished?
- How would you detect a regression involving leader election after deployment?

## lab-patterns-jobs-incident-01 --- A failed compensation repeats a successful refund

**question_id:** `lab-patterns-jobs-incident-01`\
**topic_id:** `lab-patterns-jobs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A failed compensation repeats a successful refund. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
for step in reversed(steps): undo(step)
```

**Answer**

**What happens.** A saga failed and runs compensations in reverse. The refund succeeds, then a later compensation (for example releasing inventory) fails, and the whole loop is retried from the beginning. Because nothing recorded that the refund was already done, the customer is refunded twice.

**Safer design.** Persist the outcome of every step and every compensation durably, keyed by `(workflow_id, step_id)`. On retry, skip compensations already recorded as completed. Also make each compensating call idempotent at the external system, by sending the same operation key (for example a refund idempotency key derived from the workflow and step), so even a crash between "refund succeeded" and "recorded" doesn't refund twice.

**Failure path to test.** Make the second compensation fail after the refund succeeds, retry the workflow, and assert the payment provider received exactly one refund request (or one effective refund with a repeated idempotency key).

**Real-world example** — corrected fragment

```text
undo_once(workflow.id,step.id)
```

**Regression check** — Crash after issuing the refund before recording success. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Azure Architecture Center — compensating transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)
- [Azure Architecture Center — saga](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga)

**Keywords:** `Workflow failure decisions, scenario, successful, refund`

**Follow-ups:**

- What changes if a compensation is irreversible?
- What would the caller observe during partial failure?
