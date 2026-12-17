# TOPIC --- Queue sizing
**topic_id:** `case-size-queueing`
**priority:** `Strong`

## case-size-queueing-001 --- Drain 9000 pending jobs at 80 completions per second while 50 arrive each second

**question_id:** `case-size-queueing-001`\
**topic_id:** `case-size-queueing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in seconds and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Drain 9000 pending jobs at 80 completions per second while 50 arrive each second**

**Answer**

The estimate is **300.0 seconds**. Only spare throughput drains historical work.

**Real-world example** — queue sizing worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Drain 9000 pending jobs at 80 completions per second while 50 arrive each second
estimate = 9000/(80-50)
print(round(estimate, 6), "seconds")
```

**Verification** — measure the same quantity in seconds over a representative run. Record the peak separately from the mean. If the observed value diverges from 300.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Queue sizing, queue-based-load-leveling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in seconds?
- Which simplification becomes risky under a bursty workload?

## case-size-queueing-002 --- Peak backlog after a four-minute pause at 75 arrivals per second from empty

**question_id:** `case-size-queueing-002`\
**topic_id:** `case-size-queueing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in jobs and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Peak backlog after a four-minute pause at 75 arrivals per second from empty**

**Answer**

The estimate is **18000 jobs**. During a pause the entire input accumulates.

**Real-world example** — queue sizing worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Peak backlog after a four-minute pause at 75 arrivals per second from empty
estimate = 4*60*75
print(round(estimate, 6), "jobs")
```

**Verification** — measure the same quantity in jobs over a representative run. Record the peak separately from the mean. If the observed value diverges from 18000, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Queue sizing, queue-based-load-leveling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in jobs?
- Which simplification becomes risky under a bursty workload?

## case-size-queueing-003 --- Minimum workers for 320 jobs per second at 12 jobs per worker per second and 70 percent target load

**question_id:** `case-size-queueing-003`\
**topic_id:** `case-size-queueing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in workers and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Minimum workers for 320 jobs per second at 12 jobs per worker per second and 70 percent target load**

**Answer**

The estimate is **39 workers**. Round provisioning upward after applying the utilization target.

**Real-world example** — queue sizing worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Minimum workers for 320 jobs per second at 12 jobs per worker per second and 70 percent target load
estimate = ceil(320/(12*.7))
print(round(estimate, 6), "workers")
```

**Verification** — measure the same quantity in workers over a representative run. Record the peak separately from the mean. If the observed value diverges from 39, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Queue sizing, queue-based-load-leveling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in workers?
- Which simplification becomes risky under a bursty workload?

## case-size-queueing-004 --- Messages exposed to redelivery if seven workers crash with 24 unacknowledged items each

**question_id:** `case-size-queueing-004`\
**topic_id:** `case-size-queueing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in messages and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Messages exposed to redelivery if seven workers crash with 24 unacknowledged items each**

**Answer**

The estimate is **168 messages**. Count outstanding deliveries independently of completed acknowledgments.

**Real-world example** — queue sizing worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Messages exposed to redelivery if seven workers crash with 24 unacknowledged items each
estimate = 7*24
print(round(estimate, 6), "messages")
```

**Verification** — measure the same quantity in messages over a representative run. Record the peak separately from the mean. If the observed value diverges from 168, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Queue sizing, queue-based-load-leveling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in messages?
- Which simplification becomes risky under a bursty workload?

## case-size-queueing-005 --- Extra capacity to clear 54000 items within 15 minutes above steady demand

**question_id:** `case-size-queueing-005`\
**topic_id:** `case-size-queueing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in jobs/s and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Extra capacity to clear 54000 items within 15 minutes above steady demand**

**Answer**

The estimate is **60.0 jobs/s**. Convert the recovery deadline into seconds before dividing.

**Real-world example** — queue sizing worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Extra capacity to clear 54000 items within 15 minutes above steady demand
estimate = 54000/(15*60)
print(round(estimate, 6), "jobs/s")
```

**Verification** — measure the same quantity in jobs/s over a representative run. Record the peak separately from the mean. If the observed value diverges from 60.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Queue sizing, queue-based-load-leveling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in jobs/s?
- Which simplification becomes risky under a bursty workload?

## case-size-queueing-006 --- Time to overflow a 50000 slot buffer holding 8000 jobs with 140 arrivals and 80 departures per second

**question_id:** `case-size-queueing-006`\
**topic_id:** `case-size-queueing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in seconds and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Time to overflow a 50000 slot buffer holding 8000 jobs with 140 arrivals and 80 departures per second**

**Answer**

The estimate is **700.0 seconds**. Divide remaining room by net growth.

**Real-world example** — queue sizing worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Time to overflow a 50000 slot buffer holding 8000 jobs with 140 arrivals and 80 departures per second
estimate = (50000-8000)/(140-80)
print(round(estimate, 6), "seconds")
```

**Verification** — measure the same quantity in seconds over a representative run. Record the peak separately from the mean. If the observed value diverges from 700.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Queue sizing, queue-based-load-leveling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in seconds?
- Which simplification becomes risky under a bursty workload?

## case-size-queueing-007 --- Batches for 4097 messages limited to 100 records per request

**question_id:** `case-size-queueing-007`\
**topic_id:** `case-size-queueing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in requests and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Batches for 4097 messages limited to 100 records per request**

**Answer**

The estimate is **41 requests**. Include a partially filled final call.

**Real-world example** — queue sizing worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Batches for 4097 messages limited to 100 records per request
estimate = ceil(4097/100)
print(round(estimate, 6), "requests")
```

**Verification** — measure the same quantity in requests over a representative run. Record the peak separately from the mean. If the observed value diverges from 41, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Queue sizing, queue-based-load-leveling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in requests?
- Which simplification becomes risky under a bursty workload?

## case-size-queueing-008 --- Oldest permissible wait under a 900 ms budget with 300 ms processing and 125 ms network time

**question_id:** `case-size-queueing-008`\
**topic_id:** `case-size-queueing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in ms and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Oldest permissible wait under a 900 ms budget with 300 ms processing and 125 ms network time**

**Answer**

The estimate is **475 ms**. Reserve time for work after dequeue.

**Real-world example** — queue sizing worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Oldest permissible wait under a 900 ms budget with 300 ms processing and 125 ms network time
estimate = 900-300-125
print(round(estimate, 6), "ms")
```

**Verification** — measure the same quantity in ms over a representative run. Record the peak separately from the mean. If the observed value diverges from 475, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Queue sizing, queue-based-load-leveling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in ms?
- Which simplification becomes risky under a bursty workload?

## case-size-queueing-009 --- Mean waiting population at 400 arrivals per second and 75 ms average queue delay in steady state

**question_id:** `case-size-queueing-009`\
**topic_id:** `case-size-queueing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in jobs and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Mean waiting population at 400 arrivals per second and 75 ms average queue delay in steady state**

**Answer**

The estimate is **30.0 jobs**. Use waiting time alone for queue population.

**Real-world example** — queue sizing worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Mean waiting population at 400 arrivals per second and 75 ms average queue delay in steady state
estimate = 400*.075
print(round(estimate, 6), "jobs")
```

**Verification** — measure the same quantity in jobs over a representative run. Record the peak separately from the mean. If the observed value diverges from 30.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Queue sizing, queue-based-load-leveling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in jobs?
- Which simplification becomes risky under a bursty workload?

## case-size-queueing-010 --- Consumer utilization for 30 equal partitions each taking 20 messages per second with 450 total arrivals per second

**question_id:** `case-size-queueing-010`\
**topic_id:** `case-size-queueing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in percent and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Consumer utilization for 30 equal partitions each taking 20 messages per second with 450 total arrivals per second**

**Answer**

The estimate is **75.0 percent**. Uniform partition load is essential to the pooled estimate.

**Real-world example** — queue sizing worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Consumer utilization for 30 equal partitions each taking 20 messages per second with 450 total arrivals per second
estimate = 450/(30*20)*100
print(round(estimate, 6), "percent")
```

**Verification** — measure the same quantity in percent over a representative run. Record the peak separately from the mean. If the observed value diverges from 75.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Queue sizing, queue-based-load-leveling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in percent?
- Which simplification becomes risky under a bursty workload?


## case-size-queueing-incident-01 --- A backlog grows despite extra workers

**question_id:** `case-size-queueing-incident-01`\
**topic_id:** `case-size-queueing`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A backlog grows despite extra workers. 12,000 jobs are queued. Workers finish 200 per second while 160 more arrive each second. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
seconds = 12000 / 200
```

**Answer**

200 jobs finish per second but 160 arrive each second. Use net capacity and reject nonpositive drain rates.

**Real-world example**

```python
seconds = 12000 / (200 - 160)
```

**Regression check** — Expect 300 seconds and try arrivals of 200. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [Azure Architecture Center — queue based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

**Keywords:** `Queue sizing, scenario, extra, workers`

**Follow-ups:**

- What changes if arrivals exceed 200 per second?
- How would a skewed distribution change the estimate?

# TOPIC --- Storage planning
**topic_id:** `case-size-storage`
**priority:** `Strong`

## case-size-storage-001 --- Daily raw size of 45 million events at 320 bytes each in decimal GB

**question_id:** `case-size-storage-001`\
**topic_id:** `case-size-storage`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in GB and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Daily raw size of 45 million events at 320 bytes each in decimal GB**

**Answer**

The estimate is **14.4 GB**. Multiply before converting decimal units.

**Real-world example** — storage planning worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Daily raw size of 45 million events at 320 bytes each in decimal GB
estimate = 45000000*320/1e9
print(round(estimate, 6), "GB")
```

**Verification** — measure the same quantity in GB over a representative run. Record the peak separately from the mean. If the observed value diverges from 14.4, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Storage planning, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in GB?
- Which simplification becomes risky under a bursty workload?

## case-size-storage-002 --- Replicated disk for 600 GiB logical data compressed threefold and stored four times

**question_id:** `case-size-storage-002`\
**topic_id:** `case-size-storage`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in GiB and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Replicated disk for 600 GiB logical data compressed threefold and stored four times**

**Answer**

The estimate is **800.0 GiB**. Compression applies to each full copy.

**Real-world example** — storage planning worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Replicated disk for 600 GiB logical data compressed threefold and stored four times
estimate = 600/3*4
print(round(estimate, 6), "GiB")
```

**Verification** — measure the same quantity in GiB over a representative run. Record the peak separately from the mean. If the observed value diverges from 800.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Storage planning, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in GiB?
- Which simplification becomes risky under a bursty workload?

## case-size-storage-003 --- Minimum 2 TiB shards for 17 TiB if each must remain 25 percent free

**question_id:** `case-size-storage-003`\
**topic_id:** `case-size-storage`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in shards and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Minimum 2 TiB shards for 17 TiB if each must remain 25 percent free**

**Answer**

The estimate is **12 shards**. Free space reduces usable capacity per shard.

**Real-world example** — storage planning worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Minimum 2 TiB shards for 17 TiB if each must remain 25 percent free
estimate = ceil(17/(2*.75))
print(round(estimate, 6), "shards")
```

**Verification** — measure the same quantity in shards over a representative run. Record the peak separately from the mean. If the observed value diverges from 12, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Storage planning, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in shards?
- Which simplification becomes risky under a bursty workload?

## case-size-storage-004 --- Retention days for a 12 TB budget ingesting 180 GB daily with two total copies in decimal units

**question_id:** `case-size-storage-004`\
**topic_id:** `case-size-storage`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in full days and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Retention days for a 12 TB budget ingesting 180 GB daily with two total copies in decimal units**

**Answer**

The estimate is **33 full days**. Round down because a partial day violates retention.

**Real-world example** — storage planning worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Retention days for a 12 TB budget ingesting 180 GB daily with two total copies in decimal units
estimate = floor(12000/(180*2))
print(round(estimate, 6), "full days")
```

**Verification** — measure the same quantity in full days over a representative run. Record the peak separately from the mean. If the observed value diverges from 33, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Storage planning, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in full days?
- Which simplification becomes risky under a bursty workload?

## case-size-storage-005 --- Index overhead for three 24 byte entries across 20 million rows in decimal MB

**question_id:** `case-size-storage-005`\
**topic_id:** `case-size-storage`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in MB and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Index overhead for three 24 byte entries across 20 million rows in decimal MB**

**Answer**

The estimate is **1440.0 MB**. Count entries per row before estimating storage engine overhead.

**Real-world example** — storage planning worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Index overhead for three 24 byte entries across 20 million rows in decimal MB
estimate = 3*24*20000000/1e6
print(round(estimate, 6), "MB")
```

**Verification** — measure the same quantity in MB over a representative run. Record the peak separately from the mean. If the observed value diverges from 1440.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Storage planning, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in MB?
- Which simplification becomes risky under a bursty workload?

## case-size-storage-006 --- Temporary space beyond a 40 GB source for a rewrite creating a 36 GB target and 8 GB journal

**question_id:** `case-size-storage-006`\
**topic_id:** `case-size-storage`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in GB and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Temporary space beyond a 40 GB source for a rewrite creating a 36 GB target and 8 GB journal**

**Answer**

The estimate is **44 GB**. The existing source is already allocated.

**Real-world example** — storage planning worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Temporary space beyond a 40 GB source for a rewrite creating a 36 GB target and 8 GB journal
estimate = 36+8
print(round(estimate, 6), "GB")
```

**Verification** — measure the same quantity in GB over a representative run. Record the peak separately from the mean. If the observed value diverges from 44, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Storage planning, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in GB?
- Which simplification becomes risky under a bursty workload?

## case-size-storage-007 --- Backup footprint for one 900 GiB full and six 35 GiB incremental snapshots

**question_id:** `case-size-storage-007`\
**topic_id:** `case-size-storage`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in GiB and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Backup footprint for one 900 GiB full and six 35 GiB incremental snapshots**

**Answer**

The estimate is **1110 GiB**. Each incremental retains its own changed blocks.

**Real-world example** — storage planning worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Backup footprint for one 900 GiB full and six 35 GiB incremental snapshots
estimate = 900+6*35
print(round(estimate, 6), "GiB")
```

**Verification** — measure the same quantity in GiB over a representative run. Record the peak separately from the mean. If the observed value diverges from 1110, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Storage planning, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in GiB?
- Which simplification becomes risky under a bursty workload?

## case-size-storage-008 --- Time to copy 720 GiB at a sustained 128 MiB per second

**question_id:** `case-size-storage-008`\
**topic_id:** `case-size-storage`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in minutes and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Time to copy 720 GiB at a sustained 128 MiB per second**

**Answer**

The estimate is **96.0 minutes**. Use binary units for both volume and rate.

**Real-world example** — storage planning worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Time to copy 720 GiB at a sustained 128 MiB per second
estimate = 720*1024/128/60
print(round(estimate, 6), "minutes")
```

**Verification** — measure the same quantity in minutes over a representative run. Record the peak separately from the mean. If the observed value diverges from 96.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Storage planning, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in minutes?
- Which simplification becomes risky under a bursty workload?

## case-size-storage-009 --- Payload utilization in an 8192 byte page with a 192 byte header and indivisible 300 byte records

**question_id:** `case-size-storage-009`\
**topic_id:** `case-size-storage`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in percent and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Payload utilization in an 8192 byte page with a 192 byte header and indivisible 300 byte records**

**Answer**

The estimate is **95.214844 percent**. Discard unusable tail space before computing utilization.

**Real-world example** — storage planning worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Payload utilization in an 8192 byte page with a 192 byte header and indivisible 300 byte records
estimate = floor((8192-192)/300)*300/8192*100
print(round(estimate, 6), "percent")
```

**Verification** — measure the same quantity in percent over a representative run. Record the peak separately from the mean. If the observed value diverges from 95.214844, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Storage planning, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in percent?
- Which simplification becomes risky under a bursty workload?

## case-size-storage-010 --- Objects remaining after deduplicating 30 percent of 800000 uploads and retaining two physical replicas per unique object

**question_id:** `case-size-storage-010`\
**topic_id:** `case-size-storage`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in copies and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Objects remaining after deduplicating 30 percent of 800000 uploads and retaining two physical replicas per unique object**

**Answer**

The estimate is **1120000.0 copies**. Deduplicate before replicating.

**Real-world example** — storage planning worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Objects remaining after deduplicating 30 percent of 800000 uploads and retaining two physical replicas per unique object
estimate = 800000*.7*2
print(round(estimate, 6), "copies")
```

**Verification** — measure the same quantity in copies over a representative run. Record the peak separately from the mean. If the observed value diverges from 1120000.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Storage planning, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in copies?
- Which simplification becomes risky under a bursty workload?


## case-size-storage-incident-01 --- A replicated archive exhausts its disks

**question_id:** `case-size-storage-incident-01`\
**topic_id:** `case-size-storage`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A replicated archive exhausts its disks. Retain 20 GB per day for 30 days with three full copies. Ignore compression and metadata. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
gb = 20 * 30
```

**Answer**

20 GB per day retained for 30 days excludes two extra replicas. Account for three physical copies before overhead.

**Real-world example**

```python
gb = 20 * 30 * 3
```

**Regression check** — Compare 1800 GB against 1500 GB available. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Storage planning, scenario, exhausts, disks`

**Follow-ups:**

- What changes if the replicas use compression?
- How would a skewed distribution change the estimate?

# TOPIC --- Cache economics
**topic_id:** `case-size-cache`
**priority:** `Strong`

## case-size-cache-001 --- Origin reads for 9000 lookups per second at a 94 percent hit ratio

**question_id:** `case-size-cache-001`\
**topic_id:** `case-size-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in reads/s and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Origin reads for 9000 lookups per second at a 94 percent hit ratio**

**Answer**

The estimate is **540.0 reads/s**. The miss fraction alone reaches the backing store.

**Real-world example** — cache economics worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Origin reads for 9000 lookups per second at a 94 percent hit ratio
estimate = 9000*.06
print(round(estimate, 6), "reads/s")
```

**Verification** — measure the same quantity in reads/s over a representative run. Record the peak separately from the mean. If the observed value diverges from 540.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — cache aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

**Keywords:** `Cache economics, cache-aside, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in reads/s?
- Which simplification becomes risky under a bursty workload?

## case-size-cache-002 --- Average latency at 80 percent hits taking 2 ms and remaining misses taking 42 ms total

**question_id:** `case-size-cache-002`\
**topic_id:** `case-size-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in ms and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Average latency at 80 percent hits taking 2 ms and remaining misses taking 42 ms total**

**Answer**

The estimate is **10.0 ms**. Weight complete paths by traffic share.

**Real-world example** — cache economics worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Average latency at 80 percent hits taking 2 ms and remaining misses taking 42 ms total
estimate = .8*2+.2*42
print(round(estimate, 6), "ms")
```

**Verification** — measure the same quantity in ms over a representative run. Record the peak separately from the mean. If the observed value diverges from 10.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — cache aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

**Keywords:** `Cache economics, cache-aside, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in ms?
- Which simplification becomes risky under a bursty workload?

## case-size-cache-003 --- Minimum hit percentage to keep 40000 reads per second within 3000 origin reads per second

**question_id:** `case-size-cache-003`\
**topic_id:** `case-size-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in percent and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Minimum hit percentage to keep 40000 reads per second within 3000 origin reads per second**

**Answer**

The estimate is **92.5 percent**. Bound misses first then take the complement.

**Real-world example** — cache economics worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Minimum hit percentage to keep 40000 reads per second within 3000 origin reads per second
estimate = (1-3000/40000)*100
print(round(estimate, 6), "percent")
```

**Verification** — measure the same quantity in percent over a representative run. Record the peak separately from the mean. If the observed value diverges from 92.5, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — cache aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

**Keywords:** `Cache economics, cache-aside, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in percent?
- Which simplification becomes risky under a bursty workload?

## case-size-cache-004 --- Memory for 25000 entries with 800 byte values and 160 byte overhead in decimal MB

**question_id:** `case-size-cache-004`\
**topic_id:** `case-size-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in MB and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Memory for 25000 entries with 800 byte values and 160 byte overhead in decimal MB**

**Answer**

The estimate is **24.0 MB**. Metadata belongs in the per-entry budget.

**Real-world example** — cache economics worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Memory for 25000 entries with 800 byte values and 160 byte overhead in decimal MB
estimate = 25000*(800+160)/1e6
print(round(estimate, 6), "MB")
```

**Verification** — measure the same quantity in MB over a representative run. Record the peak separately from the mean. If the observed value diverges from 24.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — cache aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

**Keywords:** `Cache economics, cache-aside, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in MB?
- Which simplification becomes risky under a bursty workload?

## case-size-cache-005 --- Redundant loads prevented when a single flight combines 90 simultaneous misses into one load

**question_id:** `case-size-cache-005`\
**topic_id:** `case-size-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in loads and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Redundant loads prevented when a single flight combines 90 simultaneous misses into one load**

**Answer**

The estimate is **89 loads**. One load still has to populate the key.

**Real-world example** — cache economics worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Redundant loads prevented when a single flight combines 90 simultaneous misses into one load
estimate = 90-1
print(round(estimate, 6), "loads")
```

**Verification** — measure the same quantity in loads over a representative run. Record the peak separately from the mean. If the observed value diverges from 89, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — cache aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

**Keywords:** `Cache economics, cache-aside, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in loads?
- Which simplification becomes risky under a bursty workload?

## case-size-cache-006 --- Mean key expirations per second for 72000 keys spread uniformly across 12 minutes

**question_id:** `case-size-cache-006`\
**topic_id:** `case-size-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in expirations/s and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Mean key expirations per second for 72000 keys spread uniformly across 12 minutes**

**Answer**

The estimate is **100.0 expirations/s**. Spreading expiry smooths expected load but does not impose a hard cap.

**Real-world example** — cache economics worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Mean key expirations per second for 72000 keys spread uniformly across 12 minutes
estimate = 72000/(12*60)
print(round(estimate, 6), "expirations/s")
```

**Verification** — measure the same quantity in expirations/s over a representative run. Record the peak separately from the mean. If the observed value diverges from 100.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — cache aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

**Keywords:** `Cache economics, cache-aside, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in expirations/s?
- Which simplification becomes risky under a bursty workload?

## case-size-cache-007 --- Warm-up duration for 480000 keys read in batches of 80 at 30 batches per second

**question_id:** `case-size-cache-007`\
**topic_id:** `case-size-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in seconds and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Warm-up duration for 480000 keys read in batches of 80 at 30 batches per second**

**Answer**

The estimate is **200.0 seconds**. Batch size converts request throughput to key throughput.

**Real-world example** — cache economics worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Warm-up duration for 480000 keys read in batches of 80 at 30 batches per second
estimate = 480000/(80*30)
print(round(estimate, 6), "seconds")
```

**Verification** — measure the same quantity in seconds over a representative run. Record the peak separately from the mean. If the observed value diverges from 200.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — cache aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

**Keywords:** `Cache economics, cache-aside, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in seconds?
- Which simplification becomes risky under a bursty workload?

## case-size-cache-008 --- Maximum age served with a 120 second freshness limit followed by 45 seconds of permitted stale use

**question_id:** `case-size-cache-008`\
**topic_id:** `case-size-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in seconds and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Maximum age served with a 120 second freshness limit followed by 45 seconds of permitted stale use**

**Answer**

The estimate is **165 seconds**. The stale allowance starts at freshness expiry.

**Real-world example** — cache economics worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Maximum age served with a 120 second freshness limit followed by 45 seconds of permitted stale use
estimate = 120+45
print(round(estimate, 6), "seconds")
```

**Verification** — measure the same quantity in seconds over a representative run. Record the peak separately from the mean. If the observed value diverges from 165, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — cache aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

**Keywords:** `Cache economics, cache-aside, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in seconds?
- Which simplification becomes risky under a bursty workload?

## case-size-cache-009 --- Combined hit percentage when L1 serves 60 percent and L2 serves 75 percent of remaining requests

**question_id:** `case-size-cache-009`\
**topic_id:** `case-size-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in percent and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Combined hit percentage when L1 serves 60 percent and L2 serves 75 percent of remaining requests**

**Answer**

The estimate is **90.0 percent**. The second ratio is conditional on a first-level miss.

**Real-world example** — cache economics worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Combined hit percentage when L1 serves 60 percent and L2 serves 75 percent of remaining requests
estimate = 100*(.6+.4*.75)
print(round(estimate, 6), "percent")
```

**Verification** — measure the same quantity in percent over a representative run. Record the peak separately from the mean. If the observed value diverges from 90.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — cache aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

**Keywords:** `Cache economics, cache-aside, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in percent?
- Which simplification becomes risky under a bursty workload?

## case-size-cache-010 --- Invalidation deliveries for 250 writes per second across 18 independent local caches receiving every write

**question_id:** `case-size-cache-010`\
**topic_id:** `case-size-cache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in deliveries/s and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Invalidation deliveries for 250 writes per second across 18 independent local caches receiving every write**

**Answer**

The estimate is **4500 deliveries/s**. Broadcast multiplies updates by subscriber count.

**Real-world example** — cache economics worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Invalidation deliveries for 250 writes per second across 18 independent local caches receiving every write
estimate = 250*18
print(round(estimate, 6), "deliveries/s")
```

**Verification** — measure the same quantity in deliveries/s over a representative run. Record the peak separately from the mean. If the observed value diverges from 4500, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — cache aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

**Keywords:** `Cache economics, cache-aside, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in deliveries/s?
- Which simplification becomes risky under a bursty workload?


## case-size-cache-incident-01 --- An origin fails during cache warmup

**question_id:** `case-size-cache-incident-01`\
**topic_id:** `case-size-cache`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An origin fails during cache warmup. A cache receives 8,000 requests per second. Hit rate drops from 95% to 25% after restart. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
origin = 8000 * 0.05
```

**Answer**

The steady hit rate is 95 percent but the cold hit rate is 25 percent. Plan for cold misses or throttle warmup.

**Real-world example**

```python
origin = 8000 * (1 - .25)
```

**Regression check** — Check 6000 requests per second against a 1000 request limit. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [Azure Architecture Center — cache aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)

**Keywords:** `Cache economics, scenario, cache, warmup`

**Follow-ups:**

- What changes if half the misses share one key?
- How would a skewed distribution change the estimate?

# TOPIC --- Failure budgets
**topic_id:** `case-size-retrying`
**priority:** `Strong`

## case-size-retrying-001 --- Upper bound on downstream attempts from three nested layers each allowing two retries beyond the first

**question_id:** `case-size-retrying-001`\
**topic_id:** `case-size-retrying`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in attempts and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Upper bound on downstream attempts from three nested layers each allowing two retries beyond the first**

**Answer**

The estimate is **27 attempts**. Each layer may repeat every inner attempt.

**Real-world example** — failure budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Upper bound on downstream attempts from three nested layers each allowing two retries beyond the first
estimate = 3**3
print(round(estimate, 6), "attempts")
```

**Verification** — measure the same quantity in attempts over a representative run. Record the peak separately from the mean. If the observed value diverges from 27, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — retry](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Failure budgets, retry, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in attempts?
- Which simplification becomes risky under a bursty workload?

## case-size-retrying-002 --- Total sleep for four exponential retry waits starting at 125 ms and doubling

**question_id:** `case-size-retrying-002`\
**topic_id:** `case-size-retrying`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in ms and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Total sleep for four exponential retry waits starting at 125 ms and doubling**

**Answer**

The estimate is **1875 ms**. Count delays between calls separately from request time.

**Real-world example** — failure budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Total sleep for four exponential retry waits starting at 125 ms and doubling
estimate = 125+250+500+1000
print(round(estimate, 6), "ms")
```

**Verification** — measure the same quantity in ms over a representative run. Record the peak separately from the mean. If the observed value diverges from 1875, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — retry](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Failure budgets, retry, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in ms?
- Which simplification becomes risky under a bursty workload?

## case-size-retrying-003 --- Remaining time per equal attempt for three calls inside 1500 ms with two 150 ms waits

**question_id:** `case-size-retrying-003`\
**topic_id:** `case-size-retrying`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in ms and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Remaining time per equal attempt for three calls inside 1500 ms with two 150 ms waits**

**Answer**

The estimate is **400.0 ms**. Subtract all scheduled waits before splitting the deadline.

**Real-world example** — failure budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Remaining time per equal attempt for three calls inside 1500 ms with two 150 ms waits
estimate = (1500-2*150)/3
print(round(estimate, 6), "ms")
```

**Verification** — measure the same quantity in ms over a representative run. Record the peak separately from the mean. If the observed value diverges from 400.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — retry](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Failure budgets, retry, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in ms?
- Which simplification becomes risky under a bursty workload?

## case-size-retrying-004 --- Chance both attempts fail at independent failure probability 0.2 each

**question_id:** `case-size-retrying-004`\
**topic_id:** `case-size-retrying`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in percent and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Chance both attempts fail at independent failure probability 0.2 each**

**Answer**

The estimate is **4.0 percent**. Joint failure multiplies independent probabilities.

**Real-world example** — failure budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Chance both attempts fail at independent failure probability 0.2 each
estimate = 100*.2**2
print(round(estimate, 6), "percent")
```

**Verification** — measure the same quantity in percent over a representative run. Record the peak separately from the mean. If the observed value diverges from 4.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — retry](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Failure budgets, retry, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in percent?
- Which simplification becomes risky under a bursty workload?

## case-size-retrying-005 --- Expected calls per operation with one retry on failure and 8 percent initial failures

**question_id:** `case-size-retrying-005`\
**topic_id:** `case-size-retrying`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in calls and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Expected calls per operation with one retry on failure and 8 percent initial failures**

**Answer**

The estimate is **1.08 calls**. Every operation pays for its first call.

**Real-world example** — failure budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Expected calls per operation with one retry on failure and 8 percent initial failures
estimate = 1+.08
print(round(estimate, 6), "calls")
```

**Verification** — measure the same quantity in calls over a representative run. Record the peak separately from the mean. If the observed value diverges from 1.08, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — retry](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Failure budgets, retry, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in calls?
- Which simplification becomes risky under a bursty workload?

## case-size-retrying-006 --- Retry allowance per minute at 5 percent of 2400 original calls per minute

**question_id:** `case-size-retrying-006`\
**topic_id:** `case-size-retrying`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in retries/min and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Retry allowance per minute at 5 percent of 2400 original calls per minute**

**Answer**

The estimate is **120.0 retries/min**. Use original calls as the denominator.

**Real-world example** — failure budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Retry allowance per minute at 5 percent of 2400 original calls per minute
estimate = 2400*.05
print(round(estimate, 6), "retries/min")
```

**Verification** — measure the same quantity in retries/min over a representative run. Record the peak separately from the mean. If the observed value diverges from 120.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — retry](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Failure budgets, retry, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in retries/min?
- Which simplification becomes risky under a bursty workload?

## case-size-retrying-007 --- Retry amplification percentage over baseline for 11000 attempts on 8000 logical requests

**question_id:** `case-size-retrying-007`\
**topic_id:** `case-size-retrying`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in percent and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Retry amplification percentage over baseline for 11000 attempts on 8000 logical requests**

**Answer**

The estimate is **37.5 percent**. Only excess attempts count toward overhead.

**Real-world example** — failure budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Retry amplification percentage over baseline for 11000 attempts on 8000 logical requests
estimate = (11000-8000)/8000*100
print(round(estimate, 6), "percent")
```

**Verification** — measure the same quantity in percent over a representative run. Record the peak separately from the mean. If the observed value diverges from 37.5, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — retry](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Failure budgets, retry, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in percent?
- Which simplification becomes risky under a bursty workload?

## case-size-retrying-008 --- Mean randomized delay distributed uniformly from 100 to 700 milliseconds

**question_id:** `case-size-retrying-008`\
**topic_id:** `case-size-retrying`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in ms and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Mean randomized delay distributed uniformly from 100 to 700 milliseconds**

**Answer**

The estimate is **400.0 ms**. The uniform mean lies midway between the endpoints.

**Real-world example** — failure budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Mean randomized delay distributed uniformly from 100 to 700 milliseconds
estimate = (100+700)/2
print(round(estimate, 6), "ms")
```

**Verification** — measure the same quantity in ms over a representative run. Record the peak separately from the mean. If the observed value diverges from 400.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — retry](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Failure budgets, retry, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in ms?
- Which simplification becomes risky under a bursty workload?

## case-size-retrying-009 --- Maximum complete 250 ms attempts with 100 ms gaps inside 1300 ms

**question_id:** `case-size-retrying-009`\
**topic_id:** `case-size-retrying`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in attempts and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Maximum complete 250 ms attempts with 100 ms gaps inside 1300 ms**

**Answer**

The estimate is **4 attempts**. No gap follows the last attempt.

**Real-world example** — failure budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Maximum complete 250 ms attempts with 100 ms gaps inside 1300 ms
estimate = floor((1300+100)/(250+100))
print(round(estimate, 6), "attempts")
```

**Verification** — measure the same quantity in attempts over a representative run. Record the peak separately from the mean. If the observed value diverges from 4, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — retry](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Failure budgets, retry, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in attempts?
- Which simplification becomes risky under a bursty workload?

## case-size-retrying-010 --- Backoff total for five waits starting at 1 second doubling with a 5 second cap

**question_id:** `case-size-retrying-010`\
**topic_id:** `case-size-retrying`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in seconds and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Backoff total for five waits starting at 1 second doubling with a 5 second cap**

**Answer**

The estimate is **17 seconds**. Apply the cap individually before summing.

**Real-world example** — failure budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Backoff total for five waits starting at 1 second doubling with a 5 second cap
estimate = 1+2+4+5+5
print(round(estimate, 6), "seconds")
```

**Verification** — measure the same quantity in seconds over a representative run. Record the peak separately from the mean. If the observed value diverges from 17, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — retry](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Failure budgets, retry, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in seconds?
- Which simplification becomes risky under a bursty workload?


## case-size-retrying-incident-01 --- Nested retries overwhelm checkout

**question_id:** `case-size-retrying-incident-01`\
**topic_id:** `case-size-retrying`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Nested retries overwhelm checkout. The outer layer allows three attempts and the inner layer allows four per invocation. Every attempt fails. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
max_calls = 3 + 4
```

**Answer**

Each of three outer attempts invokes up to four inner attempts. Multiply total attempts for a persistent fault and consolidate retry ownership.

**Real-world example**

```python
max_calls = 3 * 4
```

**Regression check** — Inject continuous timeouts and count twelve calls before consolidation. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [Azure Architecture Center — retry](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Failure budgets, scenario, overwhelm, checkout`

**Follow-ups:**

- What changes if the outer call has a strict deadline?
- How would a skewed distribution change the estimate?

# TOPIC --- Rate budgets
**topic_id:** `case-size-limits`
**priority:** `Strong`

## case-size-limits-001 --- Burst duration from a full 200 token bucket refilling at 20 per second under 70 requests per second at one token each

**question_id:** `case-size-limits-001`\
**topic_id:** `case-size-limits`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in seconds and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Burst duration from a full 200 token bucket refilling at 20 per second under 70 requests per second at one token each**

**Answer**

The estimate is **4.0 seconds**. Refill offsets part of demand during the burst.

**Real-world example** — rate budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Burst duration from a full 200 token bucket refilling at 20 per second under 70 requests per second at one token each
estimate = 200/(70-20)
print(round(estimate, 6), "seconds")
```

**Verification** — measure the same quantity in seconds over a representative run. Record the peak separately from the mean. If the observed value diverges from 4.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Rate budgets, throttling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in seconds?
- Which simplification becomes risky under a bursty workload?

## case-size-limits-002 --- Full exports possible at 17 credits each with a fixed 300 credit balance

**question_id:** `case-size-limits-002`\
**topic_id:** `case-size-limits`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in exports and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Full exports possible at 17 credits each with a fixed 300 credit balance**

**Answer**

The estimate is **17 exports**. An incomplete allowance cannot fund another export.

**Real-world example** — rate budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Full exports possible at 17 credits each with a fixed 300 credit balance
estimate = floor(300/17)
print(round(estimate, 6), "exports")
```

**Verification** — measure the same quantity in exports over a representative run. Record the peak separately from the mean. If the observed value diverges from 17, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Rate budgets, throttling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in exports?
- Which simplification becomes risky under a bursty workload?

## case-size-limits-003 --- Maximum immediate boundary burst across two adjacent fixed windows of 90 each

**question_id:** `case-size-limits-003`\
**topic_id:** `case-size-limits`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in requests and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Maximum immediate boundary burst across two adjacent fixed windows of 90 each**

**Answer**

The estimate is **180 requests**. Both windows can spend their entire budgets around one boundary.

**Real-world example** — rate budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Maximum immediate boundary burst across two adjacent fixed windows of 90 each
estimate = 2*90
print(round(estimate, 6), "requests")
```

**Verification** — measure the same quantity in requests over a representative run. Record the peak separately from the mean. If the observed value diverges from 180, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Rate budgets, throttling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in requests?
- Which simplification becomes risky under a bursty workload?

## case-size-limits-004 --- Per-client fair share of 6000 calls per minute across 25 continuously active equal clients

**question_id:** `case-size-limits-004`\
**topic_id:** `case-size-limits`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in calls/min and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Per-client fair share of 6000 calls per minute across 25 continuously active equal clients**

**Answer**

The estimate is **240.0 calls/min**. Equal weights divide capacity evenly.

**Real-world example** — rate budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Per-client fair share of 6000 calls per minute across 25 continuously active equal clients
estimate = 6000/25
print(round(estimate, 6), "calls/min")
```

**Verification** — measure the same quantity in calls/min over a representative run. Record the peak separately from the mean. If the observed value diverges from 240.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Rate budgets, throttling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in calls/min?
- Which simplification becomes risky under a bursty workload?

## case-size-limits-005 --- Reserved interactive throughput from 1200 requests per second with background traffic capped at 35 percent

**question_id:** `case-size-limits-005`\
**topic_id:** `case-size-limits`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in requests/s and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Reserved interactive throughput from 1200 requests per second with background traffic capped at 35 percent**

**Answer**

The estimate is **780.0 requests/s**. Reserve the complement of the background cap.

**Real-world example** — rate budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Reserved interactive throughput from 1200 requests per second with background traffic capped at 35 percent
estimate = 1200*.65
print(round(estimate, 6), "requests/s")
```

**Verification** — measure the same quantity in requests/s over a representative run. Record the peak separately from the mean. If the observed value diverges from 780.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Rate budgets, throttling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in requests/s?
- Which simplification becomes risky under a bursty workload?

## case-size-limits-006 --- Time until a 50 token request fits with 14 tokens available and refill of 6 per second without competing calls

**question_id:** `case-size-limits-006`\
**topic_id:** `case-size-limits`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in seconds and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Time until a 50 token request fits with 14 tokens available and refill of 6 per second without competing calls**

**Answer**

The estimate is **6.0 seconds**. Only the deficit needs to refill.

**Real-world example** — rate budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Time until a 50 token request fits with 14 tokens available and refill of 6 per second without competing calls
estimate = (50-14)/6
print(round(estimate, 6), "seconds")
```

**Verification** — measure the same quantity in seconds over a representative run. Record the peak separately from the mean. If the observed value diverges from 6.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Rate budgets, throttling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in seconds?
- Which simplification becomes risky under a bursty workload?

## case-size-limits-007 --- Global overshoot when five independent gateways each allow 200 calls against a shared budget of 600

**question_id:** `case-size-limits-007`\
**topic_id:** `case-size-limits`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in calls and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Global overshoot when five independent gateways each allow 200 calls against a shared budget of 600**

**Answer**

The estimate is **400 calls**. Local maxima add before comparison with the contract.

**Real-world example** — rate budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Global overshoot when five independent gateways each allow 200 calls against a shared budget of 600
estimate = 5*200-600
print(round(estimate, 6), "calls")
```

**Verification** — measure the same quantity in calls over a representative run. Record the peak separately from the mean. If the observed value diverges from 400, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Rate budgets, throttling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in calls?
- Which simplification becomes risky under a bursty workload?

## case-size-limits-008 --- Daily calls permitted by 25 per second subject also to a cap of 1 million per day

**question_id:** `case-size-limits-008`\
**topic_id:** `case-size-limits`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in calls and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Daily calls permitted by 25 per second subject also to a cap of 1 million per day**

**Answer**

The estimate is **1000000 calls**. The tighter constraint controls the result.

**Real-world example** — rate budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Daily calls permitted by 25 per second subject also to a cap of 1 million per day
estimate = min(25*86400,1000000)
print(round(estimate, 6), "calls")
```

**Verification** — measure the same quantity in calls over a representative run. Record the peak separately from the mean. If the observed value diverges from 1000000, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Rate budgets, throttling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in calls?
- Which simplification becomes risky under a bursty workload?

## case-size-limits-009 --- Requests refused out of 750 calls when 180 slots already count against a fixed window of 600

**question_id:** `case-size-limits-009`\
**topic_id:** `case-size-limits`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in requests and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Requests refused out of 750 calls when 180 slots already count against a fixed window of 600**

**Answer**

The estimate is **330 requests**. Subtract occupied quota before admitting new work.

**Real-world example** — rate budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Requests refused out of 750 calls when 180 slots already count against a fixed window of 600
estimate = 750-(600-180)
print(round(estimate, 6), "requests")
```

**Verification** — measure the same quantity in requests over a representative run. Record the peak separately from the mean. If the observed value diverges from 330, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Rate budgets, throttling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in requests?
- Which simplification becomes risky under a bursty workload?

## case-size-limits-010 --- Remaining 5000 unit allocation after 120 reads costing two and 85 writes costing seven

**question_id:** `case-size-limits-010`\
**topic_id:** `case-size-limits`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in units and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Remaining 5000 unit allocation after 120 reads costing two and 85 writes costing seven**

**Answer**

The estimate is **4165 units**. Account for operation weights separately.

**Real-world example** — rate budgets worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Remaining 5000 unit allocation after 120 reads costing two and 85 writes costing seven
estimate = 5000-120*2-85*7
print(round(estimate, 6), "units")
```

**Verification** — measure the same quantity in units over a representative run. Record the peak separately from the mean. If the observed value diverges from 4165, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Rate budgets, throttling, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in units?
- Which simplification becomes risky under a bursty workload?


## case-size-limits-incident-01 --- A per-process limiter exceeds a tenant budget

**question_id:** `case-size-limits-incident-01`\
**topic_id:** `case-size-limits`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A per-process limiter exceeds a tenant budget. Six independent replicas share a hard limit of 600 requests per tenant per minute. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
limit_per_node = 600
```

**Answer**

Six independent replicas each admit 600 requests per minute. Split a fixed budget conservatively or use a shared atomic counter for uneven traffic.

**Real-world example**

```python
limit_per_node = 600 // 6
```

**Regression check** — Saturate all six replicas and count 600 admissions. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [Azure Architecture Center — throttling](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling)

**Keywords:** `Rate budgets, scenario, tenant, budget`

**Follow-ups:**

- What changes if two replicas receive all the traffic?
- How would a skewed distribution change the estimate?

# TOPIC --- Worker isolation
**topic_id:** `case-size-workers`
**priority:** `Strong`

## case-size-workers-001 --- Database connections left for foreground work with a pool of 120 and 14 workers holding three each

**question_id:** `case-size-workers-001`\
**topic_id:** `case-size-workers`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in connections and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Database connections left for foreground work with a pool of 120 and 14 workers holding three each**

**Answer**

The estimate is **78 connections**. Count simultaneous holdings against the shared pool.

**Real-world example** — worker isolation worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Database connections left for foreground work with a pool of 120 and 14 workers holding three each
estimate = 120-14*3
print(round(estimate, 6), "connections")
```

**Verification** — measure the same quantity in connections over a representative run. Record the peak separately from the mean. If the observed value diverges from 78, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead)

**Keywords:** `Worker isolation, bulkhead, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in connections?
- Which simplification becomes risky under a bursty workload?

## case-size-workers-002 --- Minimum isolated threads for 180 blocking operations per second occupying a thread for 50 ms at 75 percent target utilization

**question_id:** `case-size-workers-002`\
**topic_id:** `case-size-workers`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in threads and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Minimum isolated threads for 180 blocking operations per second occupying a thread for 50 ms at 75 percent target utilization**

**Answer**

The estimate is **12 threads**. Convert service time to average occupied threads first.

**Real-world example** — worker isolation worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Minimum isolated threads for 180 blocking operations per second occupying a thread for 50 ms at 75 percent target utilization
estimate = ceil(180*.05/.75)
print(round(estimate, 6), "threads")
```

**Verification** — measure the same quantity in threads over a representative run. Record the peak separately from the mean. If the observed value diverges from 12, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead)

**Keywords:** `Worker isolation, bulkhead, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in threads?
- Which simplification becomes risky under a bursty workload?

## case-size-workers-003 --- Memory-limited parallel decoders on a 4096 MiB host reserving 700 MiB with 180 MiB per decoder

**question_id:** `case-size-workers-003`\
**topic_id:** `case-size-workers`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in decoders and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Memory-limited parallel decoders on a 4096 MiB host reserving 700 MiB with 180 MiB per decoder**

**Answer**

The estimate is **18 decoders**. Protect the host reserve before allocating workers.

**Real-world example** — worker isolation worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Memory-limited parallel decoders on a 4096 MiB host reserving 700 MiB with 180 MiB per decoder
estimate = floor((4096-700)/180)
print(round(estimate, 6), "decoders")
```

**Verification** — measure the same quantity in decoders over a representative run. Record the peak separately from the mean. If the observed value diverges from 18, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead)

**Keywords:** `Worker isolation, bulkhead, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in decoders?
- Which simplification becomes risky under a bursty workload?

## case-size-workers-004 --- Number of 12-way execution waves for 145 equal tasks starting together

**question_id:** `case-size-workers-004`\
**topic_id:** `case-size-workers`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in waves and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Number of 12-way execution waves for 145 equal tasks starting together**

**Answer**

The estimate is **13 waves**. Even a single tail task needs another wave.

**Real-world example** — worker isolation worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Number of 12-way execution waves for 145 equal tasks starting together
estimate = ceil(145/12)
print(round(estimate, 6), "waves")
```

**Verification** — measure the same quantity in waves over a representative run. Record the peak separately from the mean. If the observed value diverges from 13, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead)

**Keywords:** `Worker isolation, bulkhead, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in waves?
- Which simplification becomes risky under a bursty workload?

## case-size-workers-005 --- Worst slots lost if one of four independent partitions with 32 slots each fails

**question_id:** `case-size-workers-005`\
**topic_id:** `case-size-workers`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in percent and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Worst slots lost if one of four independent partitions with 32 slots each fails**

**Answer**

The estimate is **25.0 percent**. A single partition determines the isolated failure radius.

**Real-world example** — worker isolation worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Worst slots lost if one of four independent partitions with 32 slots each fails
estimate = 32/(4*32)*100
print(round(estimate, 6), "percent")
```

**Verification** — measure the same quantity in percent over a representative run. Record the peak separately from the mean. If the observed value diverges from 25.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead)

**Keywords:** `Worker isolation, bulkhead, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in percent?
- Which simplification becomes risky under a bursty workload?

## case-size-workers-006 --- Maximum simultaneous reports for 24 database slots and 18 render slots if each report holds three database and two render slots

**question_id:** `case-size-workers-006`\
**topic_id:** `case-size-workers`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in reports and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Maximum simultaneous reports for 24 database slots and 18 render slots if each report holds three database and two render slots**

**Answer**

The estimate is **8.0 reports**. The scarcest required resource bounds concurrency.

**Real-world example** — worker isolation worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Maximum simultaneous reports for 24 database slots and 18 render slots if each report holds three database and two render slots
estimate = min(24/3,18/2)
print(round(estimate, 6), "reports")
```

**Verification** — measure the same quantity in reports over a representative run. Record the peak separately from the mean. If the observed value diverges from 8.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead)

**Keywords:** `Worker isolation, bulkhead, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in reports?
- Which simplification becomes risky under a bursty workload?

## case-size-workers-007 --- Idle capacity stranded when two dedicated pools of 20 face simultaneous demand of 32 and 9

**question_id:** `case-size-workers-007`\
**topic_id:** `case-size-workers`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in slots and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Idle capacity stranded when two dedicated pools of 20 face simultaneous demand of 32 and 9**

**Answer**

The estimate is **11 slots**. Idle slots cannot cross the fixed boundary.

**Real-world example** — worker isolation worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Idle capacity stranded when two dedicated pools of 20 face simultaneous demand of 32 and 9
estimate = max(20-32,0)+max(20-9,0)
print(round(estimate, 6), "slots")
```

**Verification** — measure the same quantity in slots over a representative run. Record the peak separately from the mean. If the observed value diverges from 11, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead)

**Keywords:** `Worker isolation, bulkhead, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in slots?
- Which simplification becomes risky under a bursty workload?

## case-size-workers-008 --- Additional servers to survive one failure with 950 sessions and five servers supporting 200 sessions each

**question_id:** `case-size-workers-008`\
**topic_id:** `case-size-workers`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in servers and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Additional servers to survive one failure with 950 sessions and five servers supporting 200 sessions each**

**Answer**

The estimate is **1 servers**. First cover steady capacity then add one spare.

**Real-world example** — worker isolation worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Additional servers to survive one failure with 950 sessions and five servers supporting 200 sessions each
estimate = ceil(950/200)+1-5
print(round(estimate, 6), "servers")
```

**Verification** — measure the same quantity in servers over a representative run. Record the peak separately from the mean. If the observed value diverges from 1, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead)

**Keywords:** `Worker isolation, bulkhead, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in servers?
- Which simplification becomes risky under a bursty workload?

## case-size-workers-009 --- Average CPU cores consumed at 800 requests per second requiring 2.5 milliseconds of CPU each

**question_id:** `case-size-workers-009`\
**topic_id:** `case-size-workers`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in cores and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Average CPU cores consumed at 800 requests per second requiring 2.5 milliseconds of CPU each**

**Answer**

The estimate is **2.0 cores**. CPU time excludes time awaiting remote work.

**Real-world example** — worker isolation worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Average CPU cores consumed at 800 requests per second requiring 2.5 milliseconds of CPU each
estimate = 800*.0025
print(round(estimate, 6), "cores")
```

**Verification** — measure the same quantity in cores over a representative run. Record the peak separately from the mean. If the observed value diverges from 2.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead)

**Keywords:** `Worker isolation, bulkhead, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in cores?
- Which simplification becomes risky under a bursty workload?

## case-size-workers-010 --- Useful work fraction for a worker spending 40 ms processing then 10 ms coordinating each job

**question_id:** `case-size-workers-010`\
**topic_id:** `case-size-workers`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in percent and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Useful work fraction for a worker spending 40 ms processing then 10 ms coordinating each job**

**Answer**

The estimate is **80.0 percent**. Include coordination in the complete cycle.

**Real-world example** — worker isolation worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Useful work fraction for a worker spending 40 ms processing then 10 ms coordinating each job
estimate = 40/(40+10)*100
print(round(estimate, 6), "percent")
```

**Verification** — measure the same quantity in percent over a representative run. Record the peak separately from the mean. If the observed value diverges from 80.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead)

**Keywords:** `Worker isolation, bulkhead, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in percent?
- Which simplification becomes risky under a bursty workload?


## case-size-workers-incident-01 --- A pool runs at saturation after launch

**question_id:** `case-size-workers-incident-01`\
**topic_id:** `case-size-workers`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A pool runs at saturation after launch. Traffic averages 120 requests per second at 250 ms each. Target 75% worker utilization. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
workers = 120 * .25
```

**Answer**

120 requests per second at 250 ms occupy 30 slots on average, leaving no headroom. Target 75 percent utilization for this estimate.

**Real-world example**

```python
import math
workers = math.ceil(120 * .25 / .75)
```

**Regression check** — Check 40 slots at steady load before burst testing. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [Azure Architecture Center — bulkhead](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead)

**Keywords:** `Worker isolation, scenario, after, launch`

**Follow-ups:**

- What changes if mean duration doubles?
- How would a skewed distribution change the estimate?

# TOPIC --- Gateway estimates
**topic_id:** `case-size-routing`
**priority:** `Strong`

## case-size-routing-001 --- Parallel aggregate response time for independent calls taking 15, 70 and 40 ms plus 8 ms merge time

**question_id:** `case-size-routing-001`\
**topic_id:** `case-size-routing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in ms and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Parallel aggregate response time for independent calls taking 15, 70 and 40 ms plus 8 ms merge time**

**Answer**

The estimate is **78 ms**. The slowest required branch blocks the merge.

**Real-world example** — gateway estimates worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Parallel aggregate response time for independent calls taking 15, 70 and 40 ms plus 8 ms merge time
estimate = max(15,70,40)+8
print(round(estimate, 6), "ms")
```

**Verification** — measure the same quantity in ms over a representative run. Record the peak separately from the mean. If the observed value diverges from 78, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Gateway estimates, gateway-aggregation, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in ms?
- Which simplification becomes risky under a bursty workload?

## case-size-routing-002 --- Latency saved by parallelizing three serial reads of 10, 25 and 50 ms with no extra cost

**question_id:** `case-size-routing-002`\
**topic_id:** `case-size-routing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in ms and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Latency saved by parallelizing three serial reads of 10, 25 and 50 ms with no extra cost**

**Answer**

The estimate is **35 ms**. Compare the sum of serial work with the critical path.

**Real-world example** — gateway estimates worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Latency saved by parallelizing three serial reads of 10, 25 and 50 ms with no extra cost
estimate = 10+25+50-50
print(round(estimate, 6), "ms")
```

**Verification** — measure the same quantity in ms over a representative run. Record the peak separately from the mean. If the observed value diverges from 35, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Gateway estimates, gateway-aggregation, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in ms?
- Which simplification becomes risky under a bursty workload?

## case-size-routing-003 --- Merged payload size for four 120 KB responses after removing 30 percent redundant content and adding 6 KB metadata

**question_id:** `case-size-routing-003`\
**topic_id:** `case-size-routing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in KB and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Merged payload size for four 120 KB responses after removing 30 percent redundant content and adding 6 KB metadata**

**Answer**

The estimate is **342.0 KB**. Apply reduction before adding the envelope.

**Real-world example** — gateway estimates worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Merged payload size for four 120 KB responses after removing 30 percent redundant content and adding 6 KB metadata
estimate = 4*120*.7+6
print(round(estimate, 6), "KB")
```

**Verification** — measure the same quantity in KB over a representative run. Record the peak separately from the mean. If the observed value diverges from 342.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Gateway estimates, gateway-aggregation, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in KB?
- Which simplification becomes risky under a bursty workload?

## case-size-routing-004 --- Downstream traffic when 600 requests per second each call three services and half also call a fourth

**question_id:** `case-size-routing-004`\
**topic_id:** `case-size-routing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in calls/s and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Downstream traffic when 600 requests per second each call three services and half also call a fourth**

**Answer**

The estimate is **2100.0 calls/s**. Weight the optional branch by its invocation probability.

**Real-world example** — gateway estimates worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Downstream traffic when 600 requests per second each call three services and half also call a fourth
estimate = 600*3+600*.5
print(round(estimate, 6), "calls/s")
```

**Verification** — measure the same quantity in calls/s over a representative run. Record the peak separately from the mean. If the observed value diverges from 2100.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Gateway estimates, gateway-aggregation, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in calls/s?
- Which simplification becomes risky under a bursty workload?

## case-size-routing-005 --- Probability all four required independent services succeed at 99 percent success each

**question_id:** `case-size-routing-005`\
**topic_id:** `case-size-routing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in percent and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Probability all four required independent services succeed at 99 percent success each**

**Answer**

The estimate is **96.059601 percent**. The aggregate requires every required branch to succeed.

**Real-world example** — gateway estimates worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Probability all four required independent services succeed at 99 percent success each
estimate = 100*.99**4
print(round(estimate, 6), "percent")
```

**Verification** — measure the same quantity in percent over a representative run. Record the peak separately from the mean. If the observed value diverges from 96.059601, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Gateway estimates, gateway-aggregation, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in percent?
- Which simplification becomes risky under a bursty workload?

## case-size-routing-006 --- Client round trips removed by replacing nine calls with one composite request

**question_id:** `case-size-routing-006`\
**topic_id:** `case-size-routing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in round trips and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Client round trips removed by replacing nine calls with one composite request**

**Answer**

The estimate is **8 round trips**. Count only exchanges across the client boundary.

**Real-world example** — gateway estimates worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Client round trips removed by replacing nine calls with one composite request
estimate = 9-1
print(round(estimate, 6), "round trips")
```

**Verification** — measure the same quantity in round trips over a representative run. Record the peak separately from the mean. If the observed value diverges from 8, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Gateway estimates, gateway-aggregation, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in round trips?
- Which simplification becomes risky under a bursty workload?

## case-size-routing-007 --- Longest path when a 30 ms identity lookup gates two parallel calls of 50 and 45 ms followed by 4 ms serialization

**question_id:** `case-size-routing-007`\
**topic_id:** `case-size-routing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in ms and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Longest path when a 30 ms identity lookup gates two parallel calls of 50 and 45 ms followed by 4 ms serialization**

**Answer**

The estimate is **84 ms**. The prerequisite cannot overlap its dependents.

**Real-world example** — gateway estimates worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Longest path when a 30 ms identity lookup gates two parallel calls of 50 and 45 ms followed by 4 ms serialization
estimate = 30+max(50,45)+4
print(round(estimate, 6), "ms")
```

**Verification** — measure the same quantity in ms over a representative run. Record the peak separately from the mean. If the observed value diverges from 84, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Gateway estimates, gateway-aggregation, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in ms?
- Which simplification becomes risky under a bursty workload?

## case-size-routing-008 --- Deadline for an optional branch within 400 ms reserving 80 ms for ingress and 65 ms for fallback

**question_id:** `case-size-routing-008`\
**topic_id:** `case-size-routing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in ms and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Deadline for an optional branch within 400 ms reserving 80 ms for ingress and 65 ms for fallback**

**Answer**

The estimate is **255 ms**. A fallback needs time after the optional branch times out.

**Real-world example** — gateway estimates worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Deadline for an optional branch within 400 ms reserving 80 ms for ingress and 65 ms for fallback
estimate = 400-80-65
print(round(estimate, 6), "ms")
```

**Verification** — measure the same quantity in ms over a representative run. Record the peak separately from the mean. If the observed value diverges from 255, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Gateway estimates, gateway-aggregation, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in ms?
- Which simplification becomes risky under a bursty workload?

## case-size-routing-009 --- Batch lookup calls to enrich 160 rows containing 45 distinct IDs with up to 20 unique IDs per lookup

**question_id:** `case-size-routing-009`\
**topic_id:** `case-size-routing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in calls and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Batch lookup calls to enrich 160 rows containing 45 distinct IDs with up to 20 unique IDs per lookup**

**Answer**

The estimate is **3 calls**. Deduplicate identifiers before constructing batches.

**Real-world example** — gateway estimates worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Batch lookup calls to enrich 160 rows containing 45 distinct IDs with up to 20 unique IDs per lookup
estimate = ceil(45/20)
print(round(estimate, 6), "calls")
```

**Verification** — measure the same quantity in calls over a representative run. Record the peak separately from the mean. If the observed value diverges from 3, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Gateway estimates, gateway-aggregation, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in calls?
- Which simplification becomes risky under a bursty workload?

## case-size-routing-010 --- Bandwidth in decimal Mbps for 2500 aggregate responses per second carrying 16 KB each

**question_id:** `case-size-routing-010`\
**topic_id:** `case-size-routing`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in Mbps and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Bandwidth in decimal Mbps for 2500 aggregate responses per second carrying 16 KB each**

**Answer**

The estimate is **320.0 Mbps**. Convert response bytes to bits before reporting wire demand.

**Real-world example** — gateway estimates worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Bandwidth in decimal Mbps for 2500 aggregate responses per second carrying 16 KB each
estimate = 2500*16000*8/1e6
print(round(estimate, 6), "Mbps")
```

**Verification** — measure the same quantity in Mbps over a representative run. Record the peak separately from the mean. If the observed value diverges from 320.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Gateway estimates, gateway-aggregation, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in Mbps?
- Which simplification becomes risky under a bursty workload?


## case-size-routing-incident-01 --- Failover saturates a healthy region

**question_id:** `case-size-routing-incident-01`\
**topic_id:** `case-size-routing`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Failover saturates a healthy region. Three regions normally share 9,000 requests per second. One goes offline. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
rps = 9000 / 3
```

**Answer**

Three regions normally share traffic but one is unavailable. Size the two surviving regions for equal redistribution.

**Real-world example**

```python
rps = 9000 / 2
```

**Regression check** — Remove one region and verify 4500 requests per second per survivor. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [Azure Architecture Center — gateway aggregation](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)

**Keywords:** `Gateway estimates, scenario, healthy, region`

**Follow-ups:**

- What changes if traffic cannot cross a regional boundary?
- How would a skewed distribution change the estimate?

# TOPIC --- Event sourcing costs
**topic_id:** `case-size-events`
**priority:** `Strong`

## case-size-events-001 --- Maximum replay events with a snapshot every 250 events taken immediately at each boundary

**question_id:** `case-size-events-001`\
**topic_id:** `case-size-events`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in events and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Maximum replay events with a snapshot every 250 events taken immediately at each boundary**

**Answer**

The estimate is **249 events**. The boundary event is already represented in its snapshot.

**Real-world example** — event sourcing costs worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Maximum replay events with a snapshot every 250 events taken immediately at each boundary
estimate = 250-1
print(round(estimate, 6), "events")
```

**Verification** — measure the same quantity in events over a representative run. Record the peak separately from the mean. If the observed value diverges from 249, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Event sourcing costs, event-sourcing, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in events?
- Which simplification becomes risky under a bursty workload?

## case-size-events-002 --- Replay time for 180000 changes at 3000 changes per second after 2 seconds loading a snapshot

**question_id:** `case-size-events-002`\
**topic_id:** `case-size-events`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in seconds and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Replay time for 180000 changes at 3000 changes per second after 2 seconds loading a snapshot**

**Answer**

The estimate is **62.0 seconds**. Snapshot initialization precedes applying the tail.

**Real-world example** — event sourcing costs worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Replay time for 180000 changes at 3000 changes per second after 2 seconds loading a snapshot
estimate = 180000/3000+2
print(round(estimate, 6), "seconds")
```

**Verification** — measure the same quantity in seconds over a representative run. Record the peak separately from the mean. If the observed value diverges from 62.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Event sourcing costs, event-sourcing, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in seconds?
- Which simplification becomes risky under a bursty workload?

## case-size-events-003 --- Number of complete snapshots across 12499 events at an interval of 500 without an initial snapshot

**question_id:** `case-size-events-003`\
**topic_id:** `case-size-events`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in snapshots and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Number of complete snapshots across 12499 events at an interval of 500 without an initial snapshot**

**Answer**

The estimate is **24 snapshots**. Only completed intervals produce snapshots.

**Real-world example** — event sourcing costs worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Number of complete snapshots across 12499 events at an interval of 500 without an initial snapshot
estimate = floor(12499/500)
print(round(estimate, 6), "snapshots")
```

**Verification** — measure the same quantity in snapshots over a representative run. Record the peak separately from the mean. If the observed value diverges from 24, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Event sourcing costs, event-sourcing, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in snapshots?
- Which simplification becomes risky under a bursty workload?

## case-size-events-004 --- Projection position gap between committed offset 14020 and processed offset 13873 in a contiguous log

**question_id:** `case-size-events-004`\
**topic_id:** `case-size-events`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in events and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Projection position gap between committed offset 14020 and processed offset 13873 in a contiguous log**

**Answer**

The estimate is **147 events**. Both positions identify the last completed event.

**Real-world example** — event sourcing costs worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Projection position gap between committed offset 14020 and processed offset 13873 in a contiguous log
estimate = 14020-13873
print(round(estimate, 6), "events")
```

**Verification** — measure the same quantity in events over a representative run. Record the peak separately from the mean. If the observed value diverges from 147, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Event sourcing costs, event-sourcing, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in events?
- Which simplification becomes risky under a bursty workload?

## case-size-events-005 --- Event write throughput from 750 commands per second with two events normally and five for 20 percent of commands

**question_id:** `case-size-events-005`\
**topic_id:** `case-size-events`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in events/s and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Event write throughput from 750 commands per second with two events normally and five for 20 percent of commands**

**Answer**

The estimate is **1950.0 events/s**. Use a weighted count per command.

**Real-world example** — event sourcing costs worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Event write throughput from 750 commands per second with two events normally and five for 20 percent of commands
estimate = 750*(.8*2+.2*5)
print(round(estimate, 6), "events/s")
```

**Verification** — measure the same quantity in events/s over a representative run. Record the peak separately from the mean. If the observed value diverges from 1950.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Event sourcing costs, event-sourcing, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in events/s?
- Which simplification becomes risky under a bursty workload?

## case-size-events-006 --- Logical history size for 30000 streams averaging 140 events of 500 bytes in decimal GB

**question_id:** `case-size-events-006`\
**topic_id:** `case-size-events`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in GB and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Logical history size for 30000 streams averaging 140 events of 500 bytes in decimal GB**

**Answer**

The estimate is **2.1 GB**. Estimate the stream population before adding indexes.

**Real-world example** — event sourcing costs worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Logical history size for 30000 streams averaging 140 events of 500 bytes in decimal GB
estimate = 30000*140*500/1e9
print(round(estimate, 6), "GB")
```

**Verification** — measure the same quantity in GB over a representative run. Record the peak separately from the mean. If the observed value diverges from 2.1, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Event sourcing costs, event-sourcing, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in GB?
- Which simplification becomes risky under a bursty workload?

## case-size-events-007 --- Read operations when restoring 14 aggregates with one snapshot read and two tail pages each

**question_id:** `case-size-events-007`\
**topic_id:** `case-size-events`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in reads and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Read operations when restoring 14 aggregates with one snapshot read and two tail pages each**

**Answer**

The estimate is **42 reads**. Snapshot reads are separate from history page reads.

**Real-world example** — event sourcing costs worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Read operations when restoring 14 aggregates with one snapshot read and two tail pages each
estimate = 14*(1+2)
print(round(estimate, 6), "reads")
```

**Verification** — measure the same quantity in reads over a representative run. Record the peak separately from the mean. If the observed value diverges from 42, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Event sourcing costs, event-sourcing, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in reads?
- Which simplification becomes risky under a bursty workload?

## case-size-events-008 --- Write amplification counting one appended event plus updates to five independent views

**question_id:** `case-size-events-008`\
**topic_id:** `case-size-events`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in writes/event and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Write amplification counting one appended event plus updates to five independent views**

**Answer**

The estimate is **6 writes/event**. Include the original append alongside derived writes.

**Real-world example** — event sourcing costs worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Write amplification counting one appended event plus updates to five independent views
estimate = 1+5
print(round(estimate, 6), "writes/event")
```

**Verification** — measure the same quantity in writes/event over a representative run. Record the peak separately from the mean. If the observed value diverges from 6, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Event sourcing costs, event-sourcing, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in writes/event?
- Which simplification becomes risky under a bursty workload?

## case-size-events-009 --- History entries after 2500 original postings and reversal entries for 3 percent of them

**question_id:** `case-size-events-009`\
**topic_id:** `case-size-events`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in entries and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**History entries after 2500 original postings and reversal entries for 3 percent of them**

**Answer**

The estimate is **2575.0 entries**. Corrections append records without removing originals.

**Real-world example** — event sourcing costs worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# History entries after 2500 original postings and reversal entries for 3 percent of them
estimate = 2500*1.03
print(round(estimate, 6), "entries")
```

**Verification** — measure the same quantity in entries over a representative run. Record the peak separately from the mean. If the observed value diverges from 2575.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Event sourcing costs, event-sourcing, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in entries?
- Which simplification becomes risky under a bursty workload?

## case-size-events-010 --- Mean events between checkpoints for 12000 events evenly split over 8 partitions each completing 15 checkpoint intervals

**question_id:** `case-size-events-010`\
**topic_id:** `case-size-events`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in events and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Mean events between checkpoints for 12000 events evenly split over 8 partitions each completing 15 checkpoint intervals**

**Answer**

The estimate is **100.0 events**. Normalize across partitions and intervals.

**Real-world example** — event sourcing costs worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Mean events between checkpoints for 12000 events evenly split over 8 partitions each completing 15 checkpoint intervals
estimate = 12000/(8*15)
print(round(estimate, 6), "events")
```

**Verification** — measure the same quantity in events over a representative run. Record the peak separately from the mean. If the observed value diverges from 100.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Event sourcing costs, event-sourcing, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in events?
- Which simplification becomes risky under a bursty workload?


## case-size-events-incident-01 --- A fanout estimate misses subscriber traffic

**question_id:** `case-size-events-incident-01`\
**topic_id:** `case-size-events`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A fanout estimate misses subscriber traffic. Five independent subscriptions each receive all 2,400 events per second. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
deliveries = 2400
```

**Answer**

Each event reaches five independent subscriptions. Multiply publications per second by subscribers before retries.

**Real-world example**

```python
deliveries = 2400 * 5
```

**Regression check** — Count 12000 deliveries per second with five active subscriptions. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [Azure Architecture Center — event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)

**Keywords:** `Event sourcing costs, scenario, subscriber, traffic`

**Follow-ups:**

- What changes if one subscription is paused?
- How would a skewed distribution change the estimate?

# TOPIC --- Pipeline throughput
**topic_id:** `case-size-pipelines`
**priority:** `Strong`

## case-size-pipelines-001 --- Steady output of a full serial pipeline with stages rated 80, 55 and 120 records per second

**question_id:** `case-size-pipelines-001`\
**topic_id:** `case-size-pipelines`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in records/s and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Steady output of a full serial pipeline with stages rated 80, 55 and 120 records per second**

**Answer**

The estimate is **55 records/s**. Steady throughput follows the bottleneck.

**Real-world example** — pipeline throughput worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Steady output of a full serial pipeline with stages rated 80, 55 and 120 records per second
estimate = min(80,55,120)
print(round(estimate, 6), "records/s")
```

**Verification** — measure the same quantity in records/s over a representative run. Record the peak separately from the mean. If the observed value diverges from 55, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Pipeline throughput, pipes-and-filters, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in records/s?
- Which simplification becomes risky under a bursty workload?

## case-size-pipelines-002 --- Latency of the first record through three empty sequential stages taking 8, 21 and 5 ms

**question_id:** `case-size-pipelines-002`\
**topic_id:** `case-size-pipelines`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in ms and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Latency of the first record through three empty sequential stages taking 8, 21 and 5 ms**

**Answer**

The estimate is **34 ms**. A single record must traverse every stage.

**Real-world example** — pipeline throughput worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Latency of the first record through three empty sequential stages taking 8, 21 and 5 ms
estimate = 8+21+5
print(round(estimate, 6), "ms")
```

**Verification** — measure the same quantity in ms over a representative run. Record the peak separately from the mean. If the observed value diverges from 34, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Pipeline throughput, pipes-and-filters, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in ms?
- Which simplification becomes risky under a bursty workload?

## case-size-pipelines-003 --- Time to finish 50 records on three balanced stages of 10 ms each with one worker per stage

**question_id:** `case-size-pipelines-003`\
**topic_id:** `case-size-pipelines`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in ms and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Time to finish 50 records on three balanced stages of 10 ms each with one worker per stage**

**Answer**

The estimate is **520 ms**. After filling the pipeline each additional result takes one cycle.

**Real-world example** — pipeline throughput worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Time to finish 50 records on three balanced stages of 10 ms each with one worker per stage
estimate = 3*10+49*10
print(round(estimate, 6), "ms")
```

**Verification** — measure the same quantity in ms over a representative run. Record the peak separately from the mean. If the observed value diverges from 520, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Pipeline throughput, pipes-and-filters, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in ms?
- Which simplification becomes risky under a bursty workload?

## case-size-pipelines-004 --- Input required for 540 outputs per minute after independent filters retaining 80 and then 75 percent

**question_id:** `case-size-pipelines-004`\
**topic_id:** `case-size-pipelines`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in records/min and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Input required for 540 outputs per minute after independent filters retaining 80 and then 75 percent**

**Answer**

The estimate is **900.0 records/min**. Divide desired output by combined yield.

**Real-world example** — pipeline throughput worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Input required for 540 outputs per minute after independent filters retaining 80 and then 75 percent
estimate = 540/(.8*.75)
print(round(estimate, 6), "records/min")
```

**Verification** — measure the same quantity in records/min over a representative run. Record the peak separately from the mean. If the observed value diverges from 900.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Pipeline throughput, pipes-and-filters, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in records/min?
- Which simplification becomes risky under a bursty workload?

## case-size-pipelines-005 --- Intermediate spill volume for 4000 records expanded to 8 KB each then filtered to 25 percent before writing

**question_id:** `case-size-pipelines-005`\
**topic_id:** `case-size-pipelines`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in KB and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Intermediate spill volume for 4000 records expanded to 8 KB each then filtered to 25 percent before writing**

**Answer**

The estimate is **8000.0 KB**. Only surviving expanded records reach spill storage.

**Real-world example** — pipeline throughput worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Intermediate spill volume for 4000 records expanded to 8 KB each then filtered to 25 percent before writing
estimate = 4000*8*.25
print(round(estimate, 6), "KB")
```

**Verification** — measure the same quantity in KB over a representative run. Record the peak separately from the mean. If the observed value diverges from 8000.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Pipeline throughput, pipes-and-filters, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in KB?
- Which simplification becomes risky under a bursty workload?

## case-size-pipelines-006 --- Replication factor for a transform processing 35 records per second per replica behind a 150 record per second input

**question_id:** `case-size-pipelines-006`\
**topic_id:** `case-size-pipelines`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in replicas and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Replication factor for a transform processing 35 records per second per replica behind a 150 record per second input**

**Answer**

The estimate is **5 replicas**. Provision an integer number of parallel transforms.

**Real-world example** — pipeline throughput worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Replication factor for a transform processing 35 records per second per replica behind a 150 record per second input
estimate = ceil(150/35)
print(round(estimate, 6), "replicas")
```

**Verification** — measure the same quantity in replicas over a representative run. Record the peak separately from the mean. If the observed value diverges from 5, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Pipeline throughput, pipes-and-filters, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in replicas?
- Which simplification becomes risky under a bursty workload?

## case-size-pipelines-007 --- End to end success percentage across independent stage failure rates of 1, 2 and 4 percent

**question_id:** `case-size-pipelines-007`\
**topic_id:** `case-size-pipelines`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in percent and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**End to end success percentage across independent stage failure rates of 1, 2 and 4 percent**

**Answer**

The estimate is **93.1392 percent**. Multiply success fractions after converting from failure rates.

**Real-world example** — pipeline throughput worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# End to end success percentage across independent stage failure rates of 1, 2 and 4 percent
estimate = 100*.99*.98*.96
print(round(estimate, 6), "percent")
```

**Verification** — measure the same quantity in percent over a representative run. Record the peak separately from the mean. If the observed value diverges from 93.1392, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Pipeline throughput, pipes-and-filters, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in percent?
- Which simplification becomes risky under a bursty workload?

## case-size-pipelines-008 --- Records reprocessed after a crash at record 893 with durable progress every 100 records

**question_id:** `case-size-pipelines-008`\
**topic_id:** `case-size-pipelines`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in records and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Records reprocessed after a crash at record 893 with durable progress every 100 records**

**Answer**

The estimate is **93 records**. Only the tail after the last completed checkpoint repeats.

**Real-world example** — pipeline throughput worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Records reprocessed after a crash at record 893 with durable progress every 100 records
estimate = 893%100
print(round(estimate, 6), "records")
```

**Verification** — measure the same quantity in records over a representative run. Record the peak separately from the mean. If the observed value diverges from 93, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Pipeline throughput, pipes-and-filters, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in records?
- Which simplification becomes risky under a bursty workload?

## case-size-pipelines-009 --- Net pipeline speedup when a 60 ms transform drops to 15 ms but the other serial work remains 30 ms

**question_id:** `case-size-pipelines-009`\
**topic_id:** `case-size-pipelines`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in times and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Net pipeline speedup when a 60 ms transform drops to 15 ms but the other serial work remains 30 ms**

**Answer**

The estimate is **2.0 times**. Compare complete elapsed times for a single item.

**Real-world example** — pipeline throughput worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Net pipeline speedup when a 60 ms transform drops to 15 ms but the other serial work remains 30 ms
estimate = (60+30)/(15+30)
print(round(estimate, 6), "times")
```

**Verification** — measure the same quantity in times over a representative run. Record the peak separately from the mean. If the observed value diverges from 2.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Pipeline throughput, pipes-and-filters, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in times?
- Which simplification becomes risky under a bursty workload?

## case-size-pipelines-010 --- Buffer memory for two interstage queues holding 150 and 220 items at 32 KiB each

**question_id:** `case-size-pipelines-010`\
**topic_id:** `case-size-pipelines`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in KiB and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Buffer memory for two interstage queues holding 150 and 220 items at 32 KiB each**

**Answer**

The estimate is **11840 KiB**. Both queues can fill simultaneously.

**Real-world example** — pipeline throughput worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Buffer memory for two interstage queues holding 150 and 220 items at 32 KiB each
estimate = (150+220)*32
print(round(estimate, 6), "KiB")
```

**Verification** — measure the same quantity in KiB over a representative run. Record the peak separately from the mean. If the observed value diverges from 11840, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Pipeline throughput, pipes-and-filters, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in KiB?
- Which simplification becomes risky under a bursty workload?


## case-size-pipelines-incident-01 --- A parallel pipeline misses its throughput goal

**question_id:** `case-size-pipelines-incident-01`\
**topic_id:** `case-size-pipelines`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A parallel pipeline misses its throughput goal. Each item crosses three stages sustaining 400, 180 and 300 items per second respectively. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
rate = 400 + 180 + 300
```

**Answer**

Each item crosses all three stages and the slow stage fills its upstream buffer. Use the bottleneck service rate for sustained throughput.

**Real-world example**

```python
rate = min(400,180,300)
```

**Regression check** — Feed 220 items per second and observe backlog growth of 40 per second. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [Azure Architecture Center — pipes and filters](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters)

**Keywords:** `Pipeline throughput, scenario, throughput, goal`

**Follow-ups:**

- What changes if the middle stage gains a second worker?
- How would a skewed distribution change the estimate?

# TOPIC --- Partition skew
**topic_id:** `case-size-partition`
**priority:** `Strong`

## case-size-partition-001 --- Requests on the hottest shard receiving 42 percent of 15000 operations per second

**question_id:** `case-size-partition-001`\
**topic_id:** `case-size-partition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in operations/s and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Requests on the hottest shard receiving 42 percent of 15000 operations per second**

**Answer**

The estimate is **6300.0 operations/s**. Measure the largest share separately from the average.

**Real-world example** — partition skew worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Requests on the hottest shard receiving 42 percent of 15000 operations per second
estimate = 15000*.42
print(round(estimate, 6), "operations/s")
```

**Verification** — measure the same quantity in operations/s over a representative run. Record the peak separately from the mean. If the observed value diverges from 6300.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Partition skew, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in operations/s?
- Which simplification becomes risky under a bursty workload?

## case-size-partition-002 --- Skew factor for a shard carrying 35 percent of traffic in a ten shard system

**question_id:** `case-size-partition-002`\
**topic_id:** `case-size-partition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in times average and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Skew factor for a shard carrying 35 percent of traffic in a ten shard system**

**Answer**

The estimate is **3.5 times average**. Uniform load gives the comparison baseline.

**Real-world example** — partition skew worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Skew factor for a shard carrying 35 percent of traffic in a ten shard system
estimate = .35/(1/10)
print(round(estimate, 6), "times average")
```

**Verification** — measure the same quantity in times average over a representative run. Record the peak separately from the mean. If the observed value diverges from 3.5, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Partition skew, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in times average?
- Which simplification becomes risky under a bursty workload?

## case-size-partition-003 --- Virtual buckets per server with 4096 evenly distributed buckets and 32 servers

**question_id:** `case-size-partition-003`\
**topic_id:** `case-size-partition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in buckets and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Virtual buckets per server with 4096 evenly distributed buckets and 32 servers**

**Answer**

The estimate is **128.0 buckets**. Divide logical ownership by physical server count.

**Real-world example** — partition skew worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Virtual buckets per server with 4096 evenly distributed buckets and 32 servers
estimate = 4096/32
print(round(estimate, 6), "buckets")
```

**Verification** — measure the same quantity in buckets over a representative run. Record the peak separately from the mean. If the observed value diverges from 128.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Partition skew, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in buckets?
- Which simplification becomes risky under a bursty workload?

## case-size-partition-004 --- Minimum buckets moved to a new fifth node when balancing 1000 equally weighted buckets from four equal nodes

**question_id:** `case-size-partition-004`\
**topic_id:** `case-size-partition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in buckets and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Minimum buckets moved to a new fifth node when balancing 1000 equally weighted buckets from four equal nodes**

**Answer**

The estimate is **200.0 buckets**. The incoming node begins with no ownership.

**Real-world example** — partition skew worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Minimum buckets moved to a new fifth node when balancing 1000 equally weighted buckets from four equal nodes
estimate = 1000/5
print(round(estimate, 6), "buckets")
```

**Verification** — measure the same quantity in buckets over a representative run. Record the peak separately from the mean. If the observed value diverges from 200.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Partition skew, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in buckets?
- Which simplification becomes risky under a bursty workload?

## case-size-partition-005 --- Fan-out query calls for 70 reports each scanning 16 partitions

**question_id:** `case-size-partition-005`\
**topic_id:** `case-size-partition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in calls and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Fan-out query calls for 70 reports each scanning 16 partitions**

**Answer**

The estimate is **1120 calls**. Every report visits every partition.

**Real-world example** — partition skew worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Fan-out query calls for 70 reports each scanning 16 partitions
estimate = 70*16
print(round(estimate, 6), "calls")
```

**Verification** — measure the same quantity in calls over a representative run. Record the peak separately from the mean. If the observed value diverges from 1120, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Partition skew, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in calls?
- Which simplification becomes risky under a bursty workload?

## case-size-partition-006 --- Cross-partition transfers per second if 85 percent of 2400 transfers are local

**question_id:** `case-size-partition-006`\
**topic_id:** `case-size-partition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in transfers/s and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Cross-partition transfers per second if 85 percent of 2400 transfers are local**

**Answer**

The estimate is **360.0 transfers/s**. Use the complement of the local share.

**Real-world example** — partition skew worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Cross-partition transfers per second if 85 percent of 2400 transfers are local
estimate = 2400*.15
print(round(estimate, 6), "transfers/s")
```

**Verification** — measure the same quantity in transfers/s over a representative run. Record the peak separately from the mean. If the observed value diverges from 360.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Partition skew, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in transfers/s?
- Which simplification becomes risky under a bursty workload?

## case-size-partition-007 --- Maximum system throughput with one fixed hot key receiving 25 percent of traffic and a dedicated limit of 900 writes per second assuming no other bottleneck

**question_id:** `case-size-partition-007`\
**topic_id:** `case-size-partition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in writes/s and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Maximum system throughput with one fixed hot key receiving 25 percent of traffic and a dedicated limit of 900 writes per second assuming no other bottleneck**

**Answer**

The estimate is **3600.0 writes/s**. Adding unrelated shards cannot split the fixed key.

**Real-world example** — partition skew worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Maximum system throughput with one fixed hot key receiving 25 percent of traffic and a dedicated limit of 900 writes per second assuming no other bottleneck
estimate = 900/.25
print(round(estimate, 6), "writes/s")
```

**Verification** — measure the same quantity in writes/s over a representative run. Record the peak separately from the mean. If the observed value diverges from 3600.0, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Partition skew, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in writes/s?
- Which simplification becomes risky under a bursty workload?

## case-size-partition-008 --- Remaining free disk on a 2 TB shard storing 1.45 TB after receiving another 250 decimal GB

**question_id:** `case-size-partition-008`\
**topic_id:** `case-size-partition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in GB and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Remaining free disk on a 2 TB shard storing 1.45 TB after receiving another 250 decimal GB**

**Answer**

The estimate is **300 GB**. Convert all operands into the same units.

**Real-world example** — partition skew worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Remaining free disk on a 2 TB shard storing 1.45 TB after receiving another 250 decimal GB
estimate = 2000-1450-250
print(round(estimate, 6), "GB")
```

**Verification** — measure the same quantity in GB over a representative run. Record the peak separately from the mean. If the observed value diverges from 300, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Partition skew, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in GB?
- Which simplification becomes risky under a bursty workload?

## case-size-partition-009 --- New partitions to split six oversized partitions into three children each replacing their parents

**question_id:** `case-size-partition-009`\
**topic_id:** `case-size-partition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in net additions and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**New partitions to split six oversized partitions into three children each replacing their parents**

**Answer**

The estimate is **12 net additions**. Subtract retired parent partitions from child count.

**Real-world example** — partition skew worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# New partitions to split six oversized partitions into three children each replacing their parents
estimate = 6*(3-1)
print(round(estimate, 6), "net additions")
```

**Verification** — measure the same quantity in net additions over a representative run. Record the peak separately from the mean. If the observed value diverges from 12, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Partition skew, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in net additions?
- Which simplification becomes risky under a bursty workload?

## case-size-partition-010 --- Rows scanned to merge top 25 candidates from each of 12 full partition responses before final trimming

**question_id:** `case-size-partition-010`\
**topic_id:** `case-size-partition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Estimate the following quantity for a system design review. State the answer in rows and explain the limiting assumption. Assume constant rates, no unrelated overhead and sufficient capacity elsewhere.

**Rows scanned to merge top 25 candidates from each of 12 full partition responses before final trimming**

**Answer**

The estimate is **300 rows**. The coordinator sees all local candidates before global selection.

**Real-world example** — partition skew worksheet. Use this calculation to check a proposed deployment against its workload assumptions.

```python
from math import ceil, floor

# Rows scanned to merge top 25 candidates from each of 12 full partition responses before final trimming
estimate = 25*12
print(round(estimate, 6), "rows")
```

**Verification** — measure the same quantity in rows over a representative run. Record the peak separately from the mean. If the observed value diverges from 300, check which input changed before scaling the entire deployment.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Partition skew, sharding, capacity`

**Follow-ups:**

- What telemetry would you use to verify the estimate in rows?
- Which simplification becomes risky under a bursty workload?

## case-size-partition-incident-01 --- A hot partition throttles a quiet cluster

**question_id:** `case-size-partition-incident-01`\
**topic_id:** `case-size-partition`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A hot partition throttles a quiet cluster. A single key receives 30% of 10,000 writes per second across 20 partitions. Estimate a lower bound for the busiest partition. State the units and compute the corrected estimate. Which workload assumption matters most?

```python
peak = 10000 / 20
```

**Answer**

One tenant accounts for 30 percent of writes and uses a single key. Use its contribution as a lower bound on the busiest partition.

**Real-world example**

```python
peak_lower_bound = 10000 * .30
```

**Regression check** — Compare 3000 writes per second to a 1000 partition limit. Check the units on both sides of the calculation. Treat the result as a planning estimate and compare it with a measured interval under the same workload before changing capacity.

**Official documentation**

- [Azure Architecture Center — sharding](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

**Keywords:** `Partition skew, scenario, quiet, cluster`

**Follow-ups:**

- What changes if one key cannot be split?
- How would a skewed distribution change the estimate?
