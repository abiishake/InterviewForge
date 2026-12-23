# TOPIC --- Distributed Systems Algorithms
**topic_id:** `dist-algos`
**priority:** `Strong`

## dist-algos-001 --- What problem does consistent hashing solve, and why does it need virtual nodes?

**question_id:** `dist-algos-001`\
**topic_id:** `dist-algos`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

What problem does consistent hashing solve, and why does it need virtual nodes?

**Answer**

With plain `hash(key) % N`, changing N changes almost every result. Growing a cache from 4 to 5 nodes moves about 80 % of the keys, so nearly every request misses at once and falls on the database.

**Consistent hashing** places nodes and keys on the same circle of hash values. A key belongs to the first node clockwise from it. When a node joins, it takes over only the keys between itself and its predecessor, about 1/N of the total. The rest stay where they are.

**Virtual nodes.** With one point per server, the arcs have very different lengths, and a server that fails gives all its load to a single neighbour. Placing each server at 100 to 200 points evens out the arcs and spreads a failed server's keys across all the others. More points for a bigger machine also give it a larger share.

**Real-world example** — measure both approaches with 100,000 keys, growing from 4 to 5 nodes.

```csharp
using System.Buffers.Binary;
using System.Security.Cryptography;
using System.Text;

var keys = Enumerable.Range(0, 100_000).Select(i => $"user:{i}").ToArray();
string[] four = ["a", "b", "c", "d"], five = [.. four, "e"];

double Moved(Func<string, string> before, Func<string, string> after) =>
    100.0 * keys.Count(k => before(k) != after(k)) / keys.Length;

Console.WriteLine($"modulo moves about {Moved(k => Mod(four, k), k => Mod(five, k)):F0} %");

var ring4 = new HashRing(four);
var ring5 = new HashRing(five);
var moved = Moved(ring4.GetNode, ring5.GetNode);
Console.WriteLine($"ring moves less than 25 %: {moved < 25}");
Console.WriteLine($"every moved key went to e: {keys.All(k => ring4.GetNode(k) == ring5.GetNode(k) || ring5.GetNode(k) == "e")}");

static string Mod(string[] nodes, string key) => nodes[HashRing.Hash(key) % (uint)nodes.Length];

class HashRing
{
    private readonly uint[] _points;
    private readonly string[] _owners;

    public HashRing(IEnumerable<string> nodes, int virtualNodes = 200)
    {
        var ring = nodes.SelectMany(n => Enumerable.Range(0, virtualNodes).Select(i => (Point: Hash($"{n}#{i}"), Node: n)))
            .OrderBy(x => x.Point).ToArray();
        _points = [.. ring.Select(x => x.Point)];
        _owners = [.. ring.Select(x => x.Node)];
    }

    public string GetNode(string key)
    {
        var i = Array.BinarySearch(_points, Hash(key));     // O(log(nodes * virtual nodes))
        if (i < 0) i = ~i;                                  // index of the next larger point
        return _owners[i == _points.Length ? 0 : i];        // wrap around the circle
    }

    // Must be stable across processes. string.GetHashCode() is randomized per process.
    public static uint Hash(string s) => BinaryPrimitives.ReadUInt32BigEndian(SHA256.HashData(Encoding.UTF8.GetBytes(s)));
}
// Output:
// modulo moves about 80 %
// ring moves less than 25 %: True
// every moved key went to e: True
```

**Where you meet it:** Cassandra and DynamoDB partitioning, CDN and proxy routing, Orleans grain directories. Redis Cluster solves the same problem with a fixed table of 16,384 hash slots that are assigned to nodes.

**What it does not solve:** a single hot key. That key still lives on one node and needs a local cache, replication or key splitting.

**Official documentation**

- [Sharding pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)
- [Redis cluster hash slots](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/)

**Keywords:** `consistent hashing, virtual nodes, hash ring, sharding, cache cluster, hot key`

**Follow-ups:**

- How would you replicate each key to three different physical nodes?
- Why is string.GetHashCode wrong here?
- How does rendezvous hashing compare?

## dist-algos-002 --- What is a Bloom filter, and when would you use one?

**question_id:** `dist-algos-002`\
**topic_id:** `dist-algos`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is a Bloom filter, and when would you use one?

**Answer**

A Bloom filter is a compact set that answers "**definitely not** in the set" or "**probably** in the set". It is a bit array with `k` hash functions. Adding an item sets `k` bits. A lookup checks the same `k` bits: if any is 0, the item was never added.

There are **no false negatives**, but false positives happen when other items have set all of those bits. A standard filter cannot delete, because clearing a bit could remove other items.

**Sizing.** For `n` items and a false-positive rate `p`:

- bits: `m = -n · ln(p) / (ln 2)²`, about 9.6 bits per item for 1 %
- hash functions: `k = (m / n) · ln 2`, about 7 for 1 %

One million items at 1 % need about 1.2 MB, whatever the length of the items.

**Real-world example** — a filter that protects the database from lookups for users that do not exist.

```csharp
using System.Buffers.Binary;
using System.Collections;
using System.Security.Cryptography;
using System.Text;

var filter = new BloomFilter(expectedItems: 10_000, falsePositiveRate: 0.01);
for (var i = 0; i < 10_000; i++) filter.Add($"user-{i}");

Console.WriteLine($"bits: {filter.BitCount}, hashes: {filter.HashCount}");
Console.WriteLine($"missed members: {Enumerable.Range(0, 10_000).Count(i => !filter.MightContain($"user-{i}"))}");
var falsePositives = Enumerable.Range(0, 10_000).Count(i => filter.MightContain($"ghost-{i}"));
Console.WriteLine($"false positives below 2 %: {falsePositives < 200}");

class BloomFilter
{
    private readonly BitArray _bits;
    public int HashCount { get; }
    public int BitCount => _bits.Length;

    public BloomFilter(int expectedItems, double falsePositiveRate)
    {
        var m = (int)Math.Ceiling(-expectedItems * Math.Log(falsePositiveRate) / Math.Pow(Math.Log(2), 2));
        HashCount = (int)Math.Round((double)m / expectedItems * Math.Log(2));
        _bits = new BitArray(m);
    }

    public void Add(string item) { foreach (var i in Positions(item)) _bits[i] = true; }
    public bool MightContain(string item) => Positions(item).All(i => _bits[i]);

    // Double hashing: two base hashes are enough to derive all k positions
    private IEnumerable<int> Positions(string item)
    {
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(item));
        var h1 = BinaryPrimitives.ReadUInt64LittleEndian(hash);
        var h2 = BinaryPrimitives.ReadUInt64LittleEndian(hash.AsSpan(8)) | 1;
        for (var i = 0; i < HashCount; i++) yield return (int)((h1 + (ulong)i * h2) % (ulong)_bits.Length);
    }
}
// Output:
// bits: 95851, hashes: 7
// missed members: 0
// false positives below 2 %: True
```

**Use it when** most lookups are for absent items and the real check is expensive: skipping files in LSM-tree databases, avoiding cache penetration, or testing "has this URL been crawled?".

**Do not use it when** a false positive is harmful without a second check. "This username is probably taken" is fine as a hint, but the unique index must decide.

**Official documentation**

- [Bloom filters in Redis](https://redis.io/docs/latest/develop/data-types/probabilistic/bloom-filter/)

**Keywords:** `Bloom filter, false positive, probabilistic data structure, cache penetration, bit array`

**Follow-ups:**

- What happens if you add three times more items than planned?
- How do you rebuild the filter when items are deleted?
- When would HyperLogLog or a count-min sketch be the right tool?

## dist-algos-003 --- What does R + W > N guarantee in a replicated database, and what does it not guarantee?

**question_id:** `dist-algos-003`\
**topic_id:** `dist-algos`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual`

**Question**

What does R + W > N guarantee in a replicated database, and what does it not guarantee?

**Answer**

With `N` replicas, a write waits for `W` acknowledgements and a read asks `R` replicas. If `R + W > N`, every read set overlaps every successful write set in at least one replica, so a read contacts at least one copy that has the latest acknowledged write. The version number then tells the client which answer is newest.

| N = 3 | Behaviour |
|---|---|
| W=2, R=2 | Balanced: survives one failed replica for reads and writes |
| W=3, R=1 | Fast reads, but one failed replica blocks all writes |
| W=1, R=1 | Fast and highly available, but reads can be stale |

**Real-world example** — check the overlap by trying every combination.

```csharp
const int n = 3;
foreach (var (w, r) in new[] { (2, 2), (3, 1), (1, 1), (1, 2) })
{
    var stale = Subsets(n, w).Sum(written => Subsets(n, r).Count(read => (written & read) == 0));
    Console.WriteLine($"W={w} R={r}: {stale} of {Subsets(n, w).Count() * Subsets(n, r).Count()} read/write pairs can miss the write");
}

static IEnumerable<int> Subsets(int n, int size) =>
    Enumerable.Range(0, 1 << n).Where(mask => int.PopCount(mask) == size);
// Output:
// W=2 R=2: 0 of 9 read/write pairs can miss the write
// W=3 R=1: 0 of 3 read/write pairs can miss the write
// W=1 R=1: 6 of 9 read/write pairs can miss the write
// W=1 R=2: 3 of 9 read/write pairs can miss the write
```

**What it does not guarantee:**

- **It is not linearizability.** During a write, one reader can see the new value and a later reader the old one, unless reads also repair the replicas before returning.
- **Failed writes are not rolled back.** A write that reached one replica but missed its quorum is reported as failed, and may still appear in later reads.
- **Concurrent writes still conflict.** "Last write wins" silently drops one of them, and clock differences can choose the wrong one.
- **Sloppy quorums** (writing to a substitute node during a partition) break the overlap until the data is handed back.

**In an interview,** relate it to a real product. Cosmos DB offers named consistency levels instead of R and W. Cassandra lets you choose per query, for example `LOCAL_QUORUM` for both reads and writes.

**Official documentation**

- [Cosmos DB consistency levels](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels)
- [DynamoDB read consistency](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html)

**Keywords:** `quorum, replication, R + W > N, linearizability, read repair, eventual consistency`

**Follow-ups:**

- Why is N=4 rarely better than N=3?
- How does read repair work?
- Which setting would you choose for a shopping cart, and which for a bank balance?

## dist-algos-004 --- How does Raft reach consensus, and why do clusters have three or five nodes?

**question_id:** `dist-algos-004`\
**topic_id:** `dist-algos`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual`

**Question**

How does Raft reach consensus, and why do clusters have three or five nodes?

**Answer**

Consensus lets several machines agree on one ordered log, even if some of them crash. Raft splits this into understandable parts.

1. **Leader election.** Each follower has a randomized election timeout. If it hears nothing from a leader, it increases the **term**, votes for itself and asks the others. A candidate with votes from a majority becomes leader. Randomized timeouts make split votes rare.
2. **Log replication.** Clients send commands to the leader, which appends them and sends them to the followers. An entry is **committed** once a majority has stored it. Only then is it applied and acknowledged.
3. **Safety.** A node refuses to vote for a candidate whose log is less up to date than its own. Any two majorities share a node, so a new leader always has every committed entry.

**Why odd numbers?** A cluster of `n` needs `⌊n/2⌋ + 1` votes.

**Real-world example** — the arithmetic behind the cluster size.

```csharp
Console.WriteLine("nodes majority tolerated failures");
foreach (var n in new[] { 1, 2, 3, 4, 5, 6, 7 })
{
    var majority = n / 2 + 1;
    Console.WriteLine($"{n} {majority} {n - majority}");
}
// Output:
// nodes majority tolerated failures
// 1 1 0
// 2 2 0
// 3 2 1
// 4 3 1
// 5 3 2
// 6 4 2
// 7 4 3
```

Going from 3 to 4 nodes tolerates no more failures, but every write now needs a third acknowledgement. **Two nodes are worse than one:** the loss of either stops the cluster.

**During a network split,** the side with the majority continues. An old leader on the minority side can still *accept* commands, but it cannot commit them, and it steps down when it sees a higher term. This is how "split brain" is prevented.

**Where you meet it:** etcd (and therefore Kubernetes), Consul, CockroachDB, Kafka's KRaft controllers, RabbitMQ quorum queues.

**Practical rules.** Spread three nodes over three availability zones. With only two locations, losing the one that holds the majority stops the cluster. Never use a consensus store as a general database, because every write costs a majority round trip and a disk flush.

**Official documentation**

- [Operating etcd clusters for Kubernetes](https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/)
- [RabbitMQ quorum queues](https://www.rabbitmq.com/docs/quorum-queues)

**Keywords:** `Raft, consensus, leader election, majority, term, split brain, etcd`

**Follow-ups:**

- What happens to a client whose request reached the old leader just before it lost its majority?
- Why are reads from a leader not automatically safe?
- How do you replace a failed member without risking the majority?

## dist-algos-005 --- Why can you not order events by timestamp across servers, and what do Lamport and vector clocks offer?

**question_id:** `dist-algos-005`\
**topic_id:** `dist-algos`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

Why can you not order events by timestamp across servers, and what do Lamport and vector clocks offer?

**Answer**

Clocks on different machines disagree by milliseconds, or much more when synchronisation fails, and NTP can move a clock backwards. If server B's clock is 80 ms behind, its reply can carry an *earlier* timestamp than the request that caused it.

**Lamport clock.** Every node keeps a counter. It increments the counter for each event, attaches it to messages, and on receipt sets it to `max(own, received) + 1`. If A caused B, then `L(A) < L(B)`. The reverse is not true: a smaller number does not prove causality.

**Vector clock.** Every node keeps one counter *per node*. Comparing two vectors tells you whether one event happened before the other or whether they are **concurrent**, meaning a real conflict. The price is a size that grows with the number of nodes.

**Real-world example** — two replicas edit the same document while disconnected.

```csharp
var start = new VectorClock().Tick("eu");                 // eu:1, synchronised to both regions
var euEdit = start.Tick("eu");                            // eu:2
var usEdit = start.Tick("us");                            // eu:1 us:1

Console.WriteLine($"start vs euEdit: {start.CompareTo(euEdit)}");
Console.WriteLine($"euEdit vs usEdit: {euEdit.CompareTo(usEdit)}");

var resolved = euEdit.Merge(usEdit).Tick("eu");           // the resolution has seen both edits
Console.WriteLine($"usEdit vs resolved: {usEdit.CompareTo(resolved)}");

enum Order { Before, After, Equal, Concurrent }

class VectorClock(Dictionary<string, int>? counters = null)
{
    private readonly Dictionary<string, int> _c = counters ?? [];
    private int this[string node] => _c.GetValueOrDefault(node);

    public VectorClock Tick(string node) => new(new(_c) { [node] = this[node] + 1 });

    public VectorClock Merge(VectorClock other) =>
        new(_c.Keys.Union(other._c.Keys).ToDictionary(n => n, n => Math.Max(this[n], other[n])));

    public Order CompareTo(VectorClock other)
    {
        var nodes = _c.Keys.Union(other._c.Keys).ToList();
        var less = nodes.Any(n => this[n] < other[n]);
        var greater = nodes.Any(n => this[n] > other[n]);
        return (less, greater) switch
        {
            (true, true) => Order.Concurrent,
            (true, false) => Order.Before,
            (false, true) => Order.After,
            _ => Order.Equal,
        };
    }
}
// Output:
// start vs euEdit: Before
// euEdit vs usEdit: Concurrent
// usEdit vs resolved: Before
```

"Last write wins" would have silently dropped one of the two edits.

**In everyday .NET work** you rarely implement these. The practical versions are a `rowversion` column for optimistic concurrency, a sequence number per aggregate in event streams, and a partition key that sends related events through one ordered partition. Use wall-clock time for display, not for deciding which write wins. Inside one process, measure durations with `Stopwatch.GetElapsedTime`, never by subtracting `DateTime.UtcNow` values.

**Official documentation**

- [Handling concurrency conflicts in EF Core](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)
- [TimeProvider overview](https://learn.microsoft.com/en-us/dotnet/standard/datetime/timeprovider-overview)

**Keywords:** `logical clock, Lamport clock, vector clock, clock skew, causality, last write wins`

**Follow-ups:**

- How would you order events from several services in one audit view?
- What is a hybrid logical clock?
- How do CRDTs avoid conflicts altogether?

## dist-algos-006 --- How do you make sure that only one instance runs a job, and why is a distributed lock alone not enough?

**question_id:** `dist-algos-006`\
**topic_id:** `dist-algos`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

How do you make sure that only one instance runs a job, and why is a distributed lock alone not enough?

**Answer**

A distributed lock must expire, or a crashed owner would block everyone forever. That makes it a **lease**: "you own this for 30 seconds". The danger is an owner that *believes* it still holds the lease.

1. Worker A takes the lease and then pauses (garbage collection, a frozen VM, a slow disk).
2. The lease expires and worker B takes it.
3. A wakes up and writes. Now two workers have written.

Checking the lease just before the write does not help, because the pause can happen between the check and the write.

**Fencing token.** The lock service hands out an increasing number with every lease. The *protected resource* stores the highest number it has seen and rejects older ones. This moves the decision to the one place that can make it safely.

**Real-world example** — the late write is rejected by the storage, not by the worker.

```csharp
var store = new Store();
long token = 0;
long AcquireLease() => ++token;                 // a database sequence or the lease store's version in reality

var a = AcquireLease();                         // A gets 1, then pauses
var b = AcquireLease();                         // the lease expired, B gets 2
Console.WriteLine($"B writes: {store.TryWrite("report from B", b)}");
Console.WriteLine($"A writes: {store.TryWrite("report from A", a)}");
Console.WriteLine(store.Value);

class Store
{
    private readonly Lock _gate = new();
    private long _highest;
    public string? Value { get; private set; }

    // SQL version: UPDATE Report SET Body=@body, Fence=@token WHERE Id=@id AND Fence<=@token
    public bool TryWrite(string value, long fence)
    {
        lock (_gate)
        {
            if (fence < _highest) return false;
            (_highest, Value) = (fence, value);
            return true;
        }
    }
}
// Output:
// B writes: True
// A writes: False
// report from B
```

**Choosing a mechanism:**

| Situation | Reasonable choice |
|---|---|
| One database already exists | `sp_getapplock`, or a job row claimed with `UPDATE … OUTPUT` and a `LockedUntil` column |
| Azure without a shared database | Blob lease |
| Kubernetes | A `Lease` object, or a CronJob with `concurrencyPolicy: Forbid` |
| Lock is only an optimisation (avoid double work) | Redis `SET key value NX PX 30000`, released only if the value is still yours |

**The best answer is often no lock:** make the job idempotent, so that running it twice gives the same result. A unique key such as `(JobName, RunDate)` does this for scheduled work.

**Official documentation**

- [Leader Election pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/leader-election)
- [Distributed locks with Redis](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/)
- [Kubernetes leases](https://kubernetes.io/docs/concepts/architecture/leases/)

**Keywords:** `distributed lock, lease, fencing token, leader election, idempotency, sp_getapplock`

**Follow-ups:**

- How often should the lease be renewed compared with its duration?
- Why must a Redis lock be released with a script that compares the value?
- How do you stop the work when renewal fails?

## dist-algos-incident-01 --- Adding one cache node overloads the database

**question_id:** `dist-algos-incident-01`\
**topic_id:** `dist-algos`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario / Practical`

**Question**

Adding one cache node overloads the database

A team adds a fifth Redis node during peak traffic. The hit rate falls from 95 % to about 19 %, the database CPU goes to 100 %, and requests time out. Explain the numbers and show a repair with a test.

```csharp
IDatabase NodeFor(string key) =>
    _nodes[(key.GetHashCode() & 0x7fffffff) % _nodes.Count];
```

**Answer**

**What happens.** The node depends on the number of nodes. Going from 4 to 5, a key stays in place only when `hash % 4 == hash % 5`, which is true for 4 of every 20 hash values. So 20 % of the keys are found and 80 % are looked up on the wrong node. The hit rate becomes about 0.95 × 0.20 = 19 %. The miss rate rises from 5 % to 81 %, which gives the database **16 times** its normal load.

There is a second bug. `string.GetHashCode()` is randomized per process, so every API instance uses a *different* mapping. Each instance has been filling the cache with its own copies, and entries deleted by one instance survive on the node that another instance reads.

**Fix.** Use a stable hash and a mapping that moves only about 1/N of the keys: a ring with virtual nodes, or Redis Cluster, whose client does this for you. Also protect the database, because any cache can lose a node.

**Real-world example** — corrected fragment

```csharp
// Redis Cluster: the server owns the slot table and the client follows it
var redis = await ConnectionMultiplexer.ConnectAsync("cache-1:6379,cache-2:6379,cache-3:6379");
IDatabase db = redis.GetDatabase();      // the slot is chosen from CRC16(key) % 16384

// Limit concurrent loads so that a cold cache cannot flood the database
builder.Services.AddHybridCache();
var product = await cache.GetOrCreateAsync($"product:{id}",
    async token => await repository.LoadAsync(id, token), cancellationToken: ct);
```

**Regression check** — Map 100,000 fixed keys with four nodes and with five. Assert that fewer than 25 % changed owner, and that every changed key now belongs to the new node. Run the mapping in two separate processes and assert that both give the same result. That second assertion catches the `GetHashCode` bug.

**Watch for.** `HybridCache` combines concurrent loads of the same key inside *one* instance. With 30 instances, up to 30 loads of a hot key can still reach the database at once.

**Official documentation**

- [HybridCache in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/performance/caching/hybrid)
- [String.GetHashCode remarks](https://learn.microsoft.com/en-us/dotnet/api/system.string.gethashcode)

**Keywords:** `consistent hashing, cache rebalancing, hit rate, GetHashCode, database overload`

**Follow-ups:**

- What would the hit rate be when going from 9 to 10 nodes with modulo?
- How would you add the node without any drop in the hit rate?
