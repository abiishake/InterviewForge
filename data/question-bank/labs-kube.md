# TOPIC --- Workload rollouts
**topic_id:** `lab-pod-release`
**priority:** `Strong`

## lab-pod-release-001 --- Why did changing a Deployment annotation leave the old pods running?

**question_id:** `lab-pod-release-001`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did changing a Deployment annotation leave the old pods running? Use the evidence below to support your answer.

```text
metadata.annotations.release: v3
spec.template.metadata.annotations.release: v2
new ReplicaSets: 0
```

**Answer**

Only a change to the pod template initiates a new Deployment revision. Put the rollout marker under template metadata when replacing the pods is intentional.

**Real-world example**

```text
Check     Change only spec.template metadata
Expected  new pod-template-hash and ReplicaSet
```

**Why this test works.** A Deployment label outside the template changes the parent object. A template annotation changes what new pods inherit.

**Official documentation**

- [Kubernetes — Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)

**Keywords:** `Kubernetes, Workload rollouts, deployment`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving deployment after deployment?

## lab-pod-release-002 --- Why can a one-replica rollout stall on a full node?

**question_id:** `lab-pod-release-002`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why can a one-replica rollout stall on a full node? Use the evidence below to support your answer.

```text
replicas: 1
maxSurge: 1
maxUnavailable: 0
event: Insufficient cpu
```

**Answer**

The old Pod must stay available while the surge Pod has nowhere to run. Provide temporary capacity or accept a controlled availability gap where the service permits one.

**Real-world example**

```text
Check     Reserve one extra pod request
Expected  new pod reaches Ready before old pod stops
```

**Why this test works.** With one healthy pod and zero permitted outages, the old pod cannot leave first. The new pod needs space alongside it.

**Official documentation**

- [Kubernetes — Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)

**Keywords:** `Kubernetes, Workload rollouts, deployment`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving deployment after deployment?

## lab-pod-release-003 --- Does a missed rollout progress deadline restore a previous image?

**question_id:** `lab-pod-release-003`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Does a missed rollout progress deadline restore a previous image? Use the evidence below to support your answer.

```text
Progressing=False
reason=ProgressDeadlineExceeded
image=build-42
```

**Answer**

The condition reports stalled progress and does not perform a rollback. A deployment pipeline should surface the failure and use an explicit tested recovery policy.

**Real-world example**

```text
Check     Pause deployment automation
Expected  deadline condition alone leaves build-42 selected
```

**Why this test works.** Compare desired replicas across consecutive reconciliations. An external writer can undo a manual change.

**Official documentation**

- [Kubernetes — Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)

**Keywords:** `Kubernetes, Workload rollouts, deployment`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving deployment after deployment?

## lab-pod-release-004 --- Why did a scaling change fail to create a rollback revision?

**question_id:** `lab-pod-release-004`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a scaling change fail to create a rollback revision? Use the evidence below to support your answer.

```text
replicas: 3 -> 9
pod template hash: unchanged
revision: 12
```

**Answer**

Scaling alters the desired replica count without changing the pod template. Track capacity changes in deployment configuration history separately from image revisions.

**Real-world example**

```text
Check     Change only desired replicas
Expected  revision history remains at revision 12
```

**Why this test works.** Scaling from two to four replicas can reuse the existing ReplicaSet because all four pods share a template.

**Official documentation**

- [Kubernetes — Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)

**Keywords:** `Kubernetes, Workload rollouts, deployment`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving deployment after deployment?

## lab-pod-release-005 --- Why are rollout history entries missing despite many releases?

**question_id:** `lab-pod-release-005`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why are rollout history entries missing despite many releases? Use the evidence below to support your answer.

```text
revisionHistoryLimit: 1
completed rollouts: 12
old ReplicaSets retained: 1
```

**Answer**

Completed rollouts clean up older ReplicaSets according to the configured history limit. Preserve release manifests and image digests independently when longer recovery history is required.

**Real-world example**

```text
Check     Keep two rollback revisions
Expected  inspect retained ReplicaSets after three completed upgrades
```

**Why this test works.** After cleanup, distinguish the currently active set from the retained historical sets used for rollback.

**Official documentation**

- [Kubernetes — Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)

**Keywords:** `Kubernetes, Workload rollouts, deployment`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving deployment after deployment?

## lab-pod-release-006 --- Why does a StatefulSet stop creating replicas after its first unhealthy member?

**question_id:** `lab-pod-release-006`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a StatefulSet stop creating replicas after its first unhealthy member? Use the evidence below to support your answer.

```text
podManagementPolicy: OrderedReady
db-0: Running, Ready=False
db-1: absent
```

**Answer**

Ordered creation waits for each predecessor to become ready. Fix the bootstrap dependency if the first member expects a peer that the controller cannot yet create.

**Real-world example**

```text
Check     Make initial readiness independent of peers
Expected  db-1 can start after db-0
```

**Why this test works.** If every pod waits for peers to become ready before announcing readiness, the first pod can never proceed.

**Official documentation**

- [Kubernetes — Statefulset](https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/)

**Keywords:** `Kubernetes, Workload rollouts, statefulset`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving statefulset after deployment?

## lab-pod-release-007 --- How can an operator keep the first two StatefulSet members on the old version?

**question_id:** `lab-pod-release-007`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can an operator keep the first two StatefulSet members on the old version? Use the evidence below to support your answer.

```text
replicas: 5
rollingUpdate.partition: 2
ordinals: 0,1,2,3,4
```

**Answer**

A partition of two restricts rolling updates to ordinals two and above. Verify both groups before reducing the partition and allowing the remaining members to advance.

**Real-world example**

```text
Check     Partition at ordinal 2
Expected  db-0 and db-1 keep their old revision labels
```

**Why this test works.** With partition 2, ordinals 0 and 1 remain on the earlier revision during the staged update.

**Official documentation**

- [Kubernetes — Statefulset](https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/)

**Keywords:** `Kubernetes, Workload rollouts, statefulset`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving statefulset after deployment?

## lab-pod-release-008 --- Why does a DaemonSet need a matching node before its pod can appear?

**question_id:** `lab-pod-release-008`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a DaemonSet need a matching node before its pod can appear? Use the evidence below to support your answer.

```text
desired agents 8 for 10 nodes
required affinity matches only Linux nodes
two workers run Windows
```

**Answer**

A DaemonSet targets eligible nodes. Provide a separate compatible Windows agent and a matching placement policy rather than broadening the selector for an incompatible binary.

**Real-world example**

```text
Check     Add a Windows-specific agent
Expected  eight Linux and two Windows placements
```

**Why this test works.** Check the operating system of each eligible node. A Linux-only agent cannot cover Windows workloads.

**Official documentation**

- [Kubernetes — Daemonset](https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/)

**Keywords:** `Kubernetes, Workload rollouts, daemonset`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving daemonset after deployment?

## lab-pod-release-009 --- Why are twelve batch partitions processed only three at a time?

**question_id:** `lab-pod-release-009`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why are twelve batch partitions processed only three at a time? Use the evidence below to support your answer.

```text
Job completions: 12
parallelism: 3
active: 3
```

**Answer**

Completions specifies the amount of successful work while parallelism caps concurrent workers. Increase the latter only after checking queue and database capacity.

**Real-world example**

```text
Check     Finish one of three active jobs
Expected  one more work slot becomes available
```

**Why this test works.** A completed task frees a parallelism slot. The controller can start another task before the entire job finishes.

**Official documentation**

- [Kubernetes — Job](https://kubernetes.io/docs/concepts/workloads/controllers/job/)

**Keywords:** `Kubernetes, Workload rollouts, job`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving job after deployment?

## lab-pod-release-010 --- How can identical workers identify distinct batch partitions without a central allocator?

**question_id:** `lab-pod-release-010`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can identical workers identify distinct batch partitions without a central allocator? Use the evidence below to support your answer.

```text
completionMode: Indexed
completions: 8
worker input: eight independent shards
```

**Answer**

Use the completion index as the shard number and persist results using that index. Replacement pods can repeat a shard, so protect the output against duplicate completion attempts.

**Real-world example**

```text
Check     Restart the worker for shard 3
Expected  only one committed shard-3 result
```

**Why this test works.** Use the shard index as the work identifier. A retry may have a different pod name for the same shard.

**Official documentation**

- [Kubernetes — Job](https://kubernetes.io/docs/concepts/workloads/controllers/job/)

**Keywords:** `Kubernetes, Workload rollouts, job`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving job after deployment?

## lab-pod-release-011 --- Why did a batch stop retrying before its backoff limit?

**question_id:** `lab-pod-release-011`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a batch stop retrying before its backoff limit? Use the evidence below to support your answer.

```text
activeDeadlineSeconds: 60
backoffLimit: 8
elapsed: 61s
reason: DeadlineExceeded
```

**Answer**

The job deadline limits total active duration and can end processing even when retry attempts remain. Size it against total processing and retry time instead of one attempt.

**Real-world example**

```text
Check     Simulate retries exceeding 60 seconds
Expected  job ends before eight retries
```

**Why this test works.** A deadline measures elapsed time across attempts. A fresh attempt cannot restart the whole job clock.

**Official documentation**

- [Kubernetes — Job](https://kubernetes.io/docs/concepts/workloads/controllers/job/)

**Keywords:** `Kubernetes, Workload rollouts, job`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving job after deployment?

## lab-pod-release-012 --- Why does a scheduled report skip runs during a slow export?

**question_id:** `lab-pod-release-012`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a scheduled report skip runs during a slow export? Use the evidence below to support your answer.

```text
schedule: every 5 minutes
concurrencyPolicy: Forbid
execution: 12 minutes
```

**Answer**

Forbid prevents overlapping jobs from that CronJob and a blocked schedule can count as missed. Account for missed-run deadlines or queue reports explicitly when every interval matters.

**Real-world example**

```text
Check     Start a long run at minute zero
Expected  no concurrent starts at minutes five and ten
```

**Why this test works.** At the next scheduled instant, check whether the previous run still exists before interpreting a missing run.

**Official documentation**

- [Kubernetes — Cron jobs](https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/)

**Keywords:** `Kubernetes, Workload rollouts, cron jobs`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving cron jobs after deployment?

## lab-pod-release-013 --- Why did a resumed CronJob start one catch-up job immediately?

**question_id:** `lab-pod-release-013`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a suspended CronJob start a job immediately after it was resumed, and why did it not run all four missed intervals? Use the evidence below to support your answer.

```text
suspend: true -> false
missed intervals: 4
startingDeadlineSeconds: unset
```

**Answer**

Runs that fall due while a CronJob is suspended count as missed. When `suspend` returns to `false` and no `startingDeadlineSeconds` is set, the controller treats the most recent missed schedule as still eligible and starts one job for it straight away.

It does not backfill every missed interval: it creates a job only for the latest unmet schedule time. That job may therefore start outside business hours, or process a period someone assumed was skipped.

Set a start deadline shorter than the schedule interval if stale runs must be dropped. If every period matters, have the job compute which periods are still unprocessed.

**Real-world example**

```yaml
spec:
  schedule: "*/15 * * * *"
  startingDeadlineSeconds: 300   # a run more than 5 minutes late is skipped
  concurrencyPolicy: Forbid
  suspend: false
```

Resume in a staging namespace and run `kubectl get jobs --watch`. With the deadline set, no catch-up job should appear for a schedule more than five minutes old. Without it, exactly one job should appear for the latest missed time.

Make the job idempotent per period, for example by keying output on the scheduled time, so a catch-up run cannot duplicate business output.

**Official documentation**

- [Kubernetes — Cron jobs](https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/)

**Keywords:** `Kubernetes, CronJob, suspend, startingDeadlineSeconds, missed schedules`

**Follow-ups:**

- How would you backfill several missed reporting periods safely after a long suspension?
- What happens when a CronJob has missed more than 100 schedules?

## lab-pod-release-014 --- How can one CronJob follow a regional business clock across seasonal changes?

**question_id:** `lab-pod-release-014`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can one CronJob follow a regional business clock across seasonal changes? Use the evidence below to support your answer.

```text
schedule: 0 9 * * *
controller clock: UTC
business region: Europe/Paris
```

**Answer**

Set the timeZone field to the intended IANA region and test both seasonal offsets. A fixed UTC expression cannot guarantee nine in the morning throughout the year.

**Real-world example**

```text
Check     Compare winter and summer runs
Expected  both show 09:00 in Europe/Paris
```

**Why this test works.** The same local hour can map to different UTC instants across daylight saving changes.

Check the controller conditions, replica counts and recent events in a staging namespace. During a second rollout, observe each intermediate state instead of relying only on the final replica count.

**Official documentation**

- [Kubernetes — Cron jobs](https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/)

**Keywords:** `Kubernetes, Workload rollouts, cron jobs`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving cron jobs after deployment?

## lab-pod-release-015 --- Why are replacement pods stuck before any application logs appear?

**question_id:** `lab-pod-release-015`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why are replacement pods stuck before any application logs appear? Use the evidence below to support your answer.

```text
phase: Pending
Init:CrashLoopBackOff
application container: Waiting
```

**Answer**

Regular init containers must complete successfully in order before the application starts. Inspect the failing initializer's logs and make repeated initialization safe.

**Real-world example**

```text
Check     Recover the initializer dependency
Expected  init exits zero and app starts
```

**Why this test works.** The main process cannot begin until initialization succeeds. Inspect the initializer’s exit state first.

**Official documentation**

- [Kubernetes — Init containers](https://kubernetes.io/docs/concepts/workloads/pods/init-containers/)

**Keywords:** `Kubernetes, Workload rollouts, init containers`

**Follow-ups:**

- Which controller condition would confirm the diagnosis?
- How would you detect a regression involving init containers after deployment?


## lab-pod-release-incident-01 --- A rollout temporarily removes the only replica

**question_id:** `lab-pod-release-incident-01`\
**topic_id:** `lab-pod-release`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A rollout temporarily removes the only replica. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
maxUnavailable: 1
```

**Answer**

**What happens.** With one replica, `maxUnavailable: 1` lets the Deployment controller take the old pod down before the new one is ready. During every rollout the service has zero ready pods, so requests fail for as long as the new pod takes to start and pass readiness. First evidence: `kubectl rollout status` and Service endpoint events show a window with no ready endpoints.

**Fix.** Set `maxUnavailable: 0` and `maxSurge: 1`. The controller starts the new pod first, waits until its readiness probe passes, and only then terminates the old one. Make sure the readiness probe reflects real readiness (dependencies reachable, warm-up done), not just "process started".

**Watch for.** Surge needs spare capacity for one extra pod, or the new pod stays Pending and the rollout stalls. Add a `preStop` delay or graceful shutdown so in-flight requests finish when the old pod stops. One replica is still a single point of failure for node maintenance, so run two if the service matters. The verification: run a continuous request loop during `kubectl rollout restart` and assert zero failed requests.

**Real-world example** — corrected fragment

```text
maxUnavailable: 0
maxSurge: 1
```

**Regression check** — Delay readiness and observe the old replica serving. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Kubernetes — Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)

**Keywords:** `Workload rollouts, scenario, only, replica`

**Follow-ups:**

- What changes if the cluster lacks surge capacity?
- How would you detect configuration drift between two environments?

# TOPIC --- Scheduling and capacity
**topic_id:** `lab-pod-schedule`
**priority:** `Strong`

## lab-pod-schedule-001 --- Why is a pod pending when host CPU usage is low?

**question_id:** `lab-pod-schedule-001`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a pod pending when host CPU usage is low? Use the evidence below to support your answer.

```text
allocatable: 4 cores
requests already scheduled: 3800m
new request: 500m
live use: 15%
```

**Answer**

Placement uses requested resources rather than momentary utilization. Adjust inaccurate requests using representative measurements or provide another eligible node.

**Real-world example**

```text
Check     Compare requested headroom
Expected  200m available is 300m short for this pod
```

**Why this test works.** A node with low live utilization may already have most of its capacity reserved by requests.

Reproduce with a disposable workload using the same requests, labels and scheduling rules. Compare the scheduler's events with allocatable resources and the admitted pod specification.

**Official documentation**

- [Kubernetes — Manage resources containers](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)

**Keywords:** `Kubernetes, Scheduling and capacity, manage resources containers`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving manage resources containers after deployment?

## lab-pod-schedule-002 --- Why does a service show latency spikes without any restarts?

**question_id:** `lab-pod-schedule-002`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a service show latency spikes without any restarts? Use the evidence below to support your answer.

```text
cpu limit: 250m
cpu demand: 900m
throttled periods: rising
```

**Answer**

A CPU limit can throttle runnable work without terminating the container. Correlate throttling with request latency and compare a suitably sized limit under the same load.

**Real-world example**

```text
Check     Raise the limit in a load test
Expected  compare throttled seconds and tail latency
```

**Why this test works.** A higher CPU ceiling can reduce throttling while leaving scheduling requests unchanged.

**Official documentation**

- [Kubernetes — Manage resources containers](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)

**Keywords:** `Kubernetes, Scheduling and capacity, manage resources containers`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving manage resources containers after deployment?

## lab-pod-schedule-003 --- Why did a pod within its memory budget get evicted during a disk spike?

**question_id:** `lab-pod-schedule-003`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a pod within its memory budget get evicted during a disk spike? Use the evidence below to support your answer.

```text
node condition DiskPressure
pod phase Failed, reason Evicted
memory consumption within limit
```

**Answer**

Node pressure can trigger eviction for filesystem space or inode scarcity independently of a container memory limit. Inspect node storage signals, log growth and local ephemeral usage before changing memory requests.

**Real-world example**

```text
Check     Reclaim disk space
Expected  DiskPressure clears without a memory limit change
```

**Why this test works.** Freeing disk space can relieve node pressure even when CPU and memory were already available.

**Official documentation**

- [Kubernetes — Node pressure eviction](https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/)

**Keywords:** `Kubernetes, Scheduling and capacity, node pressure eviction`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving node pressure eviction after deployment?

## lab-pod-schedule-004 --- Why is a configured memory request unexpectedly large after admission?

**question_id:** `lab-pod-schedule-004`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a configured memory request unexpectedly large after admission? Use the evidence below to support your answer.

```text
submitted memory limit: 1Gi
submitted request: absent
admitted request: 1Gi
```

**Answer**

When a limit exists without a request and no admission default overrides it, Kubernetes can copy the limit into the request. Set both deliberately and inspect the admitted object.

**Real-world example**

```text
Check     Set requests explicitly to 512Mi
Expected  admitted request no longer mirrors the 1Gi limit
```

**Why this test works.** After admission, compare effective resource requests with the manifest. Defaults can alter scheduling decisions.

**Official documentation**

- [Kubernetes — Manage resources containers](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)

**Keywords:** `Kubernetes, Scheduling and capacity, manage resources containers`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving manage resources containers after deployment?

## lab-pod-schedule-005 --- Why do two app containers and a large initializer block placement?

**question_id:** `lab-pod-schedule-005`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why do two app containers and a large initializer block placement? Use the evidence below to support your answer.

```text
init requests: 3 CPU
app requests: 1 CPU each
eligible node free: 2500m
```

**Answer**

For ordinary sequential init containers the effective requirement includes the larger of the largest init request and the sum of concurrent application requests. Here the initializer needs three cores.

**Real-world example**

```text
Check     Test the 2500m node
Expected  500m short of the init container requirement
```

**Why this test works.** Compare the entire pod request with 2500m on this one node. Spare CPU on separate nodes cannot be pooled for a single pod.

**Official documentation**

- [Kubernetes — Init containers](https://kubernetes.io/docs/concepts/workloads/pods/init-containers/)

**Keywords:** `Kubernetes, Scheduling and capacity, init containers`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving init containers after deployment?

## lab-pod-schedule-006 --- Why does a toleration alone fail to place work on a dedicated pool?

**question_id:** `lab-pod-schedule-006`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a toleration alone fail to place work on a dedicated pool? Use the evidence below to support your answer.

```text
dedicated=reports:NoSchedule tolerated
worker scheduled on general node
```

**Answer**

A toleration permits the dedicated node but expresses no placement preference. Combine it with node selection or required node affinity when the workload must run there.

**Real-world example**

```text
Check     Add required pool affinity
Expected  no placement outside the dedicated pool
```

**Why this test works.** A toleration removes a prohibition. Required affinity supplies a positive placement constraint.

**Official documentation**

- [Kubernetes — Taint and toleration](https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/)

**Keywords:** `Kubernetes, Scheduling and capacity, taint and toleration`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving taint and toleration after deployment?

## lab-pod-schedule-007 --- Will adding a NoSchedule taint remove current workloads?

**question_id:** `lab-pod-schedule-007`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Will adding a NoSchedule taint remove current workloads? Use the evidence below to support your answer.

```text
taint added: maintenance=yes:NoSchedule
existing pods still running
```

**Answer**

NoSchedule blocks new placements without evicting existing workloads. Plan maintenance using controlled displacement and availability checks instead of assuming the taint moves current replicas.

**Real-world example**

```text
Check     Schedule a new untolerating pod
Expected  existing workload stays and new pod is excluded
```

**Why this test works.** Compare an existing pod with a newly scheduled one. A scheduling restriction need not evict the existing occupant.

**Official documentation**

- [Kubernetes — Taint and toleration](https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/)

**Keywords:** `Kubernetes, Scheduling and capacity, taint and toleration`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving taint and toleration after deployment?

## lab-pod-schedule-008 --- Why does a strict zone preference leave the final replica pending?

**question_id:** `lab-pod-schedule-008`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a strict zone preference leave the final replica pending? Use the evidence below to support your answer.

```text
maxSkew: 1
whenUnsatisfiable: DoNotSchedule
zone b: no remaining capacity
```

**Answer**

A hard topology rule can prohibit placement even with free capacity elsewhere. Restore capacity in the constrained domain or reassess whether a soft preference meets availability goals.

**Real-world example**

```text
Check     Restore capacity in zone b
Expected  next placement satisfies the skew bound
```

**Why this test works.** A recovered zone provides a placement option for new pods. Already running pods may stay where they are.

**Official documentation**

- [Kubernetes — Pod topology spread constraints](https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/)

**Keywords:** `Kubernetes, Scheduling and capacity, pod topology spread constraints`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving pod topology spread constraints after deployment?

## lab-pod-schedule-009 --- Why does selecting two node labels unexpectedly match no hosts?

**question_id:** `lab-pod-schedule-009`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does selecting two node labels unexpectedly match no hosts? Use the evidence below to support your answer.

```text
nodeSelector: region=west,disk=ssd
west nodes: hdd
east nodes: ssd
```

**Answer**

Node selector requirements are conjunctive so two different nodes cannot jointly satisfy them. Use separate node affinity terms if either capacity pool is acceptable.

**Real-world example**

```text
Check     List nodes matching both labels
Expected  zero eligible nodes
```

**Why this test works.** Intersect the two sets of matching nodes. Separate nodes each satisfying one requirement may leave no eligible placement.

**Official documentation**

- [Kubernetes — Assign pod node](https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/)

**Keywords:** `Kubernetes, Scheduling and capacity, assign pod node`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving assign pod node after deployment?

## lab-pod-schedule-010 --- Why does a pod remain on a node after its required label changes?

**question_id:** `lab-pod-schedule-010`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a pod remain on a node after its required label changes? Use the evidence below to support your answer.

```text
affinity: requiredDuringSchedulingIgnoredDuringExecution
label removed after placement
```

**Answer**

The requirement is evaluated at scheduling time and later label changes do not automatically evict a running pod. Enforce continuing placement through an explicit reconciliation policy.

**Real-world example**

```text
Check     Recreate the pod after relabeling
Expected  placement is evaluated against current labels
```

**Why this test works.** Some placement rules apply at scheduling time only. The replacement pod forces a fresh evaluation.

**Official documentation**

- [Kubernetes — Assign pod node](https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/)

**Keywords:** `Kubernetes, Scheduling and capacity, assign pod node`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving assign pod node after deployment?

## lab-pod-schedule-011 --- Why can a high-priority pending pod fail to displace lower-priority work?

**question_id:** `lab-pod-schedule-011`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Why can a high-priority pending pod fail to displace lower-priority work? Use the evidence below to support your answer.

```text
preemptionPolicy: Never
priority: 100000
all matching nodes full
```

**Answer**

Nonpreempting priority affects queue order without removing running pods. The workload still waits until appropriate resources become free.

**Real-world example**

```text
Check     Free one matching slot
Expected  high-priority pod schedules without displacing another
```

**Why this test works.** A pod can remain pending even when there is free CPU if every suitable topology slot is occupied.

Reproduce with a disposable workload using the same requests, labels and scheduling rules. Compare the scheduler's events with allocatable resources and the admitted pod specification.

**Official documentation**

- [Kubernetes — Pod priority preemption](https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/)

**Keywords:** `Kubernetes, Scheduling and capacity, pod priority preemption`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving pod priority preemption after deployment?

## lab-pod-schedule-012 --- Why did a disruption budget allow no voluntary evictions?

**question_id:** `lab-pod-schedule-012`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Why did a disruption budget allow no voluntary evictions? Use the evidence below to support your answer.

```text
replicas: 3
minAvailable: 2
ready: 2
disruptionsAllowed: 0
```

**Answer**

One unhealthy replica has consumed the availability margin. Restore readiness or add healthy capacity before attempting another voluntary disruption.

**Real-world example**

```text
Check     Restore third healthy replica
Expected  one voluntary disruption can fit the budget
```

**Why this test works.** With a minimum of two available, a third healthy replica provides room for one voluntary disruption.

Reproduce with a disposable workload using the same requests, labels and scheduling rules. Compare the scheduler's events with allocatable resources and the admitted pod specification.

**Official documentation**

- [Kubernetes — Disruptions](https://kubernetes.io/docs/concepts/workloads/pods/disruptions/)

**Keywords:** `Kubernetes, Scheduling and capacity, disruptions`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving disruptions after deployment?

## lab-pod-schedule-013 --- Why does a deployment exist while every pod creation is refused?

**question_id:** `lab-pod-schedule-013`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a deployment exist while every pod creation is refused? Use the evidence below to support your answer.

```text
ReplicaSet event: exceeded quota
namespace requests.cpu used: 4
hard: 4
```

**Answer**

A parent controller can exist even when admission rejects its children. Compare aggregate namespace requests with the quota and free or provision capacity through the normal change process.

**Real-world example**

```text
Check     Free 500m of quota
Expected  a 500m request can pass the CPU quota check
```

**Why this test works.** Check admission before scheduler events. A quota rejection can prevent the pod object from existing at all.

**Official documentation**

- [Kubernetes — Resource quotas](https://kubernetes.io/docs/concepts/policy/resource-quotas/)

**Keywords:** `Kubernetes, Scheduling and capacity, resource quotas`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving resource quotas after deployment?

## lab-pod-schedule-014 --- Where did a default per-container memory limit originate?

**question_id:** `lab-pod-schedule-014`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Where did a default per-container memory limit originate? Use the evidence below to support your answer.

```text
manifest limits: absent
admitted memory limit: 512Mi
namespace LimitRange default: 512Mi
```

**Answer**

A LimitRange can inject defaults during admission. Inspect the live resource and namespace policy before blaming the application image or scheduler.

**Real-world example**

```text
Check     Compare submitted and admitted pod specs
Expected  default limit appears only after admission
```

**Why this test works.** The stored object shows defaults applied during admission. Resource accounting uses those effective values.

**Official documentation**

- [Kubernetes — Limit range](https://kubernetes.io/docs/concepts/policy/limit-range/)

**Keywords:** `Kubernetes, Scheduling and capacity, limit range`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving limit range after deployment?

## lab-pod-schedule-015 --- Why did jobs spread unevenly despite a preferred node affinity rule?

**question_id:** `lab-pod-schedule-015`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Why did jobs spread unevenly despite a preferred node affinity rule? Use the evidence below to support your answer.

```text
preferred weight: 100
matching nodes fully requested
other nodes free
```

**Answer**

A preference influences scoring only after feasibility checks. It cannot manufacture capacity or override mandatory scheduling constraints.

**Real-world example**

```text
Check     Free room on the preferred host
Expected  compare scoring with the previous feasible hosts
```

**Why this test works.** A preference changes placement scores among eligible nodes. It cannot override a hard constraint.

Reproduce with a disposable workload using the same requests, labels and scheduling rules. Compare the scheduler's events with allocatable resources and the admitted pod specification.

**Official documentation**

- [Kubernetes — Assign pod node](https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/)

**Keywords:** `Kubernetes, Scheduling and capacity, assign pod node`

**Follow-ups:**

- Which node or namespace property would invalidate your proposed fix?
- How would you detect a regression involving assign pod node after deployment?


## lab-pod-schedule-incident-01 --- A small workload stays Pending

**question_id:** `lab-pod-schedule-incident-01`\
**topic_id:** `lab-pod-schedule`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A small workload stays Pending. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
requests: {cpu: "4"}
```

**Answer**

**What happens.** The scheduler places a pod only on a node whose *allocatable* resources minus the *requests* of pods already there can fit the new pod's requests. Requesting 4 CPUs means no node can take it (for example on 4-core nodes where system reservations leave about 3.8 allocatable), so it stays Pending forever, even if actual usage on the nodes is low. First evidence: `kubectl describe pod` shows `FailedScheduling: 0/3 nodes are available: 3 Insufficient cpu`.

**Fix.** Right-size the request from measured usage (`kubectl top`, Prometheus, or VPA recommendations): requests should reflect what the workload normally needs, not its peak. If it truly needs 4 cores, add a node pool with bigger nodes, and the cluster autoscaler can then scale it.

**Watch for.** Taints, node selectors, affinity rules and PVC zone constraints also cause Pending, and the event message says which. Setting requests too low causes CPU throttling and evictions under memory pressure. The verification: after the change, the pod schedules and the events show `Scheduled` on a node.

**Real-world example** — corrected fragment

```text
kubectl describe pod reports
```

**Regression check** — Compare requested CPU with available capacity on eligible nodes. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Kubernetes — resource management for pods and containers](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)
- [Kubernetes — debug pods (Pending)](https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/)

**Keywords:** `Scheduling and capacity, scenario, stays, pending`

**Follow-ups:**

- What changes if node affinity rules also exclude free nodes?
- How would you detect configuration drift between two environments?

# TOPIC --- Service routing and storage
**topic_id:** `lab-pod-network`
**priority:** `Strong`

## lab-pod-network-001 --- Why does a Service have no endpoints after a label refactor?

**question_id:** `lab-pod-network-001`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Why does a Service have no endpoints after a label refactor? Use the evidence below to support your answer.

```text
selector: role=web
pod labels: app=web
EndpointSlices: empty
```

**Answer**

Service selectors match keys as well as values. Align the pod template and service selector and verify ready endpoints before moving traffic.

**Real-world example**

```text
Check     Compare selector with pod labels
Expected  at least one ready endpoint after alignment
```

**Why this test works.** A matching Service name cannot compensate for a selector that finds zero pods.

Inspect the live resource, its selectors and the objects it references. Compare a working replica with an affected replica and repeat the observation after a controlled configuration change.

**Official documentation**

- [Kubernetes — Service](https://kubernetes.io/docs/concepts/services-networking/service/)

**Keywords:** `Kubernetes, Service routing and storage, service`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving service after deployment?

## lab-pod-network-002 --- Why does a Service resolve but connect to a closed backend port?

**question_id:** `lab-pod-network-002`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Why does a Service resolve but connect to a closed backend port? Use the evidence below to support your answer.

```text
port: 80
targetPort: 8080
application listening: 5000
```

**Answer**

The service port is client-facing and targetPort determines the backend destination. Align the listener and target or reference a named container port.

**Real-world example**

```text
Check     Test the corrected target on port 5000
Expected  service port 80 reaches the app
```

**Why this test works.** Test the actual listening port on the pod. The Service port can be different.

Inspect the live resource, its selectors and the objects it references. Compare a working replica with an affected replica and repeat the observation after a controlled configuration change.

**Official documentation**

- [Kubernetes — Service](https://kubernetes.io/docs/concepts/services-networking/service/)

**Keywords:** `Kubernetes, Service routing and storage, service`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving service after deployment?

## lab-pod-network-003 --- How can an old and new backend listen on different numeric ports behind one Service?

**question_id:** `lab-pod-network-003`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

How can an old and new backend listen on different numeric ports behind one Service? Use the evidence below to support your answer.

```text
targetPort: http
old pod port http: 5000
new pod port http: 8080
```

**Answer**

A named target resolves independently against each backing pod so both versions can coexist during rollout when they expose the same port name.

**Real-world example**

```text
Check     Check mixed-version EndpointSlices
Expected  each port group reaches its own listener
```

**Why this test works.** Compare resolved ports across both revisions. A named port can map to different numbers during rollout.

Inspect the live resource, its selectors and the objects it references. Compare a working replica with an affected replica and repeat the observation after a controlled configuration change.

**Official documentation**

- [Kubernetes — Service](https://kubernetes.io/docs/concepts/services-networking/service/)

**Keywords:** `Kubernetes, Service routing and storage, service`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving service after deployment?

## lab-pod-network-004 --- Why is a headless database service returning several IP addresses?

**question_id:** `lab-pod-network-004`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Why is a headless database service returning several IP addresses? Use the evidence below to support your answer.

```text
clusterIP: None
three ready database pods
DNS answers: three
```

**Answer**

Headless services expose endpoint addresses rather than a virtual service IP. The client must select endpoints and refresh its view when membership changes.

**Real-world example**

```text
Check     Fail one database replica
Expected  re-resolve the headless name and observe the remaining members
```

**Why this test works.** A running database process can fail readiness. Check whether it still appears as a ready endpoint.

**Official documentation**

- [Kubernetes — Dns pod service](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/)

**Keywords:** `Kubernetes, Service routing and storage, dns pod service`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving dns pod service after deployment?

## lab-pod-network-005 --- Why does a short service hostname work only in one namespace?

**question_id:** `lab-pod-network-005`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Why does a short service hostname work only in one namespace? Use the evidence below to support your answer.

```text
caller namespace: reports
database namespace: shared
host: db
```

**Answer**

A bare name uses the caller's search namespace. Use db.shared or the full service DNS name when crossing namespaces and confirm the cluster DNS suffix.

**Real-world example**

```text
Check     Query db.shared from reports
Expected  same service as db from shared
```

**Why this test works.** A short name normally searches the caller’s namespace first. Adding the namespace disambiguates the destination.

Inspect the live resource, its selectors and the objects it references. Compare a working replica with an affected replica and repeat the observation after a controlled configuration change.

**Official documentation**

- [Kubernetes — Dns pod service](https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/)

**Keywords:** `Kubernetes, Service routing and storage, dns pod service`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving dns pod service after deployment?

## lab-pod-network-006 --- Why does an endpoint inventory stop at the first hundred backends?

**question_id:** `lab-pod-network-006`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Why does an endpoint inventory stop at the first hundred backends? Use the evidence below to support your answer.

```text
ready pods: 243
EndpointSlice objects: 3
dashboard shows: 100
```

**Answer**

A service can span multiple EndpointSlices. Select every slice carrying the service-name label and merge endpoint identities while respecting readiness.

**Real-world example**

```text
Check     Deduplicate addresses from all three slices
Expected  inventory covers 243 ready pods
```

**Why this test works.** Count unique endpoint addresses so temporary overlap between slices does not inflate the backend pool.

**Official documentation**

- [Kubernetes — Endpoint slices](https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/)

**Keywords:** `Kubernetes, Service routing and storage, endpoint slices`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving endpoint slices after deployment?

## lab-pod-network-007 --- Why does a URL prefix rule match a nested path but skip a similar product name?

**question_id:** `lab-pod-network-007`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Why does a URL prefix rule match a nested path but skip a similar product name? Use the evidence below to support your answer.

```text
pathType: Prefix
path: /shop
requests: /shop/books and /shopping
```

**Answer**

Prefix matching operates on path elements, so a complete shop segment qualifies and shopping does not. Test a trailing slash and sibling prefix explicitly.

**Real-world example**

```text
Check     Send /shop/books and /shopping
Expected  only the complete segment matches
```

**Why this test works.** A path segment boundary separates shop from shopping. A plain character prefix would match both.

Inspect the live resource, its selectors and the objects it references. Compare a working replica with an affected replica and repeat the observation after a controlled configuration change.

**Official documentation**

- [Kubernetes — Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/)

**Keywords:** `Kubernetes, Service routing and storage, ingress`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving ingress after deployment?

## lab-pod-network-008 --- Why does a submitted Ingress never acquire an address?

**question_id:** `lab-pod-network-008`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Why does a submitted Ingress never acquire an address? Use the evidence below to support your answer.

```text
Ingress created
ingressClassName: external
installed controller class: internal
```

**Answer**

An Ingress requires a controller that handles its class. Confirm class ownership and controller events before debugging application routing.

**Real-world example**

```text
Check     Assign the installed controller class
Expected  inspect reconciliation events and assigned address
```

**Why this test works.** Creating a route object alone cannot serve requests. A controller must claim and reconcile it.

Inspect the live resource, its selectors and the objects it references. Compare a working replica with an affected replica and repeat the observation after a controlled configuration change.

**Official documentation**

- [Kubernetes — Ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/)

**Keywords:** `Kubernetes, Service routing and storage, ingress`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving ingress after deployment?

## lab-pod-network-009 --- Why does a settings update fail before reaching any mounted volume?

**question_id:** `lab-pod-network-009`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a settings update fail before reaching any mounted volume? Use the evidence below to support your answer.

```text
immutable: true
data change rejected
pods still read the old release
```

**Answer**

Publish a newly versioned ConfigMap and change the pod template reference in a controlled rollout. Keep the previous object available for older replicas until rollback is no longer required.

**Real-world example**

```text
Check     Roll template to configuration v2
Expected  new pods read v2 while old replicas can still use v1
```

**Why this test works.** A running process keeps its original environment. A replacement pod reads the new configuration.

**Official documentation**

- [Kubernetes — Configmap](https://kubernetes.io/docs/concepts/configuration/configmap/)

**Keywords:** `Kubernetes, Service routing and storage, configmap`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving configmap after deployment?

## lab-pod-network-010 --- Why is a single mounted configuration file stale while a directory mount refreshes?

**question_id:** `lab-pod-network-010`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a single mounted configuration file stale while a directory mount refreshes? Use the evidence below to support your answer.

```text
volumeMounts.subPath: app.json
ConfigMap content updated
file still old
```

**Answer**

A ConfigMap mounted through subPath does not receive subsequent updates. Mount a directory where practical or replace the pod as part of the configuration rollout.

**Real-world example**

```text
Check     Compare a directory mount after propagation
Expected  the subPath file keeps its earlier content
```

**Why this test works.** A projected directory can receive refreshed files while a process continues using values cached at startup.

**Official documentation**

- [Kubernetes — Configmap](https://kubernetes.io/docs/concepts/configuration/configmap/)

**Keywords:** `Kubernetes, Service routing and storage, configmap`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving configmap after deployment?

## lab-pod-network-011 --- Why is a PersistentVolumeClaim waiting until a consumer exists?

**question_id:** `lab-pod-network-011`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a PersistentVolumeClaim waiting until a consumer exists? Use the evidence below to support your answer.

```text
binding mode: WaitForFirstConsumer
claim: Pending
consuming pods: 0
```

**Answer**

Delayed binding lets scheduling account for storage topology. Create the intended consumer and inspect its placement constraints before treating Pending as failed provisioning.

**Real-world example**

```text
Check     Introduce an eligible consumer
Expected  binding follows the chosen storage topology
```

**Why this test works.** Delaying provisioning lets placement constraints influence which storage zone is chosen.

**Official documentation**

- [Kubernetes — Storage classes](https://kubernetes.io/docs/concepts/storage/storage-classes/)

**Keywords:** `Kubernetes, Service routing and storage, storage classes`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving storage classes after deployment?

## lab-pod-network-012 --- Can two pods on one node share a ReadWriteOnce volume?

**question_id:** `lab-pod-network-012`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Can two pods on one node share a ReadWriteOnce volume? Use the evidence below to support your answer.

```text
accessModes: ReadWriteOnce
two pods on node A
both mounts successful
```

**Answer**

ReadWriteOnce constrains writable mounting by node. A supported ReadWriteOncePod volume is the stronger choice when a single pod must own the mount.

**Real-world example**

```text
Check     Check node names of both writers
Expected  both mounts belong to node A
```

**Why this test works.** Two pods on the same node can share a node-scoped writable attachment. Check placement before assuming exclusivity.

Inspect the live resource, its selectors and the objects it references. Compare a working replica with an affected replica and repeat the observation after a controlled configuration change.

**Official documentation**

- [Kubernetes — Persistent volumes](https://kubernetes.io/docs/concepts/storage/persistent-volumes/)

**Keywords:** `Kubernetes, Service routing and storage, persistent volumes`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving persistent volumes after deployment?

## lab-pod-network-013 --- Why are scratch files still present after a container restart?

**question_id:** `lab-pod-network-013`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why are scratch files still present after a container restart? Use the evidence below to support your answer.

```text
volume: emptyDir
pod UID unchanged
container restart count: 2
```

**Answer**

An emptyDir follows the lifetime of the pod and survives restarts of its containers. Replacing the pod discards those files so it cannot hold durable records.

**Real-world example**

```text
Check     Compare replacement pod UIDs
Expected  a new emptyDir starts without the old scratch file
```

**Why this test works.** A container restart preserves the pod identity. Replacing the pod creates a new lifetime for temporary storage.

**Official documentation**

- [Kubernetes — Volumes](https://kubernetes.io/docs/concepts/storage/volumes/)

**Keywords:** `Kubernetes, Service routing and storage, volumes`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving volumes after deployment?

## lab-pod-network-014 --- Why did a memory-backed scratch volume contribute to memory pressure?

**question_id:** `lab-pod-network-014`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a memory-backed scratch volume contribute to memory pressure? Use the evidence below to support your answer.

```text
emptyDir.medium: Memory
large temporary report
container memory increased
```

**Answer**

A memory-backed volume uses tmpfs and its writes count against memory resources. Bound temporary data and plan memory headroom for both processing and scratch files.

**Real-world example**

```text
Check     Write a bounded fixture
Expected  compare memory use before and after clearing scratch data
```

**Why this test works.** Measure actual volume use as data accumulates. A configured upper limit does not reserve that space in advance.

**Official documentation**

- [Kubernetes — Volumes](https://kubernetes.io/docs/concepts/storage/volumes/)

**Keywords:** `Kubernetes, Service routing and storage, volumes`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving volumes after deployment?

## lab-pod-network-015 --- What protects a bound volume from immediate deletion while a claim still uses it?

**question_id:** `lab-pod-network-015`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

What protects a bound volume from immediate deletion while a claim still uses it? Use the evidence below to support your answer.

```text
PV phase: Terminating
finalizer: kubernetes.io/pv-protection
claim still bound
```

**Answer**

Storage object protection postpones removal while the binding remains active. Review the consuming workload and retention policy instead of stripping finalizers.

**Real-world example**

```text
Check     Inspect claim ownership
Expected  finalization waits while the active binding remains
```

**Why this test works.** Check both the claim and backing volume before assuming that removal of a workload deletes its data.

**Official documentation**

- [Kubernetes — Persistent volumes](https://kubernetes.io/docs/concepts/storage/persistent-volumes/)

**Keywords:** `Kubernetes, Service routing and storage, persistent volumes`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving persistent volumes after deployment?

## lab-pod-network-016 --- Where should a long build provenance URL live on a pod?

**question_id:** `lab-pod-network-016`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Where should a long build provenance URL live on a pod? Use the evidence below to support your answer.

```text
release URL length: 162
requirement: display in tooling without selection
```

**Answer**

Store the URL as an annotation and reserve labels for short selectable properties. Annotations support descriptive strings that do not fit label value restrictions.

**Real-world example**

```text
Check     Read annotation with tooling
Expected  long URL survives without affecting label membership
```

**Why this test works.** Annotations carry descriptive values without making them part of label selection.

**Official documentation**

- [Kubernetes — Annotations](https://kubernetes.io/docs/concepts/overview/working-with-objects/annotations/)

**Keywords:** `Kubernetes, Service routing and storage, annotations`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving annotations after deployment?

## lab-pod-network-017 --- Why does the previous container log omit an older failure?

**question_id:** `lab-pod-network-017`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does the previous container log omit an older failure? Use the evidence below to support your answer.

```text
restart count: 6
previous log contains only attempt five
```

**Answer**

The node normally retains logs for the previous container instance. Use centralized retention when an incident requires earlier restarts or logs from replaced pods.

**Real-world example**

```text
Check     Compare previous-container logs to retained records
Expected  earlier attempts exist only in the log store
```

**Why this test works.** A new container can appear healthy even when the previous instance failed. Compare logs across restart boundaries.

**Official documentation**

- [Kubernetes — Logging](https://kubernetes.io/docs/concepts/cluster-administration/logging/)

**Keywords:** `Kubernetes, Service routing and storage, logging`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving logging after deployment?

## lab-pod-network-018 --- Why does a running pod remain unready after every container becomes ready?

**question_id:** `lab-pod-network-018`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a running pod remain unready after every container becomes ready? Use the evidence below to support your answer.

```text
containersReady=True
custom readiness gate example.com/registered absent
Ready=False
```

**Answer**

A missing custom readiness condition is treated as false. Check whether the controller responsible for reporting registration has reconciled this pod and set its condition before expecting traffic.

**Real-world example**

```text
Check     Publish the missing gate condition as true
Expected  Pod readiness can follow container readiness
```

**Why this test works.** Even when every container is ready, a missing registration condition keeps the pod out of ordinary ready endpoint selection.

**Official documentation**

- [Kubernetes — Pod lifecycle](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/)

**Keywords:** `Kubernetes, Service routing and storage, pod lifecycle`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving pod lifecycle after deployment?

## lab-pod-network-019 --- Why do slow-starting services restart before they finish warming up?

**question_id:** `lab-pod-network-019`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why do slow-starting services restart before they finish warming up? Use the evidence below to support your answer.

```text
warmup: 90s
liveness starts immediately
startup probe: absent
```

**Answer**

A startup probe postpones other probe evaluation until initial success. Size its failure budget for observed initialization time while keeping runtime health checks responsive.

**Real-world example**

```text
Check     Set a startup window beyond 90 seconds
Expected  startup can finish before liveness evaluation
```

**Why this test works.** A startup window shorter than initialization can repeatedly terminate a process just before it becomes ready.

**Official documentation**

- [Kubernetes — Probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/)

**Keywords:** `Kubernetes, Service routing and storage, probes`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving probes after deployment?

## lab-pod-network-020 --- Why did an initializer complete while its logging companion stayed alive?

**question_id:** `lab-pod-network-020`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did an initializer complete while its logging companion stayed alive? Use the evidence below to support your answer.

```text
init container restartPolicy: Always
application containers started
log forwarder running
```

**Answer**

A restartable sidecar declared under initContainers can remain alive alongside application containers. Distinguish its readiness from the one-shot initializer completion rule.

**Real-world example**

```text
Check     Compare container states
Expected  log companion stays running while the main job executes
```

**Why this test works.** A pod-level phase can hide a failed sidecar. Compare each container’s ready state and restart count.

**Official documentation**

- [Kubernetes — Sidecar containers](https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/)

**Keywords:** `Kubernetes, Service routing and storage, sidecar containers`

**Follow-ups:**

- Which observation would rule out the configuration mismatch?
- How would you detect a regression involving sidecar containers after deployment?

## lab-pod-network-incident-01 --- A service routes to an unopened port

**question_id:** `lab-pod-network-incident-01`\
**topic_id:** `lab-pod-network`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A service routes to an unopened port. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
ports: [{port: 80,targetPort: 80}]
```

**Answer**

**What happens.** A Service's `port` is what clients connect to, and `targetPort` is where traffic is forwarded on the pod. The container listens on 8080, but `targetPort: 80` sends traffic to port 80 where nothing listens, so connections are refused. The Service has endpoints and the pods are Ready, which makes it confusing. First evidence: `kubectl get endpointslices` shows the pod IPs with port 80, and `kubectl exec` + `curl localhost:8080` in the pod works.

**Fix.** Keep the public port and correct the target: `port: 80, targetPort: 8080`. Better, name the container port (`ports: [{name: http, containerPort: 8080}]`) and use `targetPort: http`, so changing the container port later only needs one edit.

**Watch for.** The readiness probe should hit the same port the Service targets. Otherwise pods can be Ready while serving nothing on the target port. .NET 8+ container images listen on 8080 by default, which is a common source of this mismatch after an upgrade. The verification: from another pod, `curl http://<service>:80/health` returns 200.

**Real-world example** — corrected fragment

```text
ports: [{port: 80,targetPort: 8080}]
```

**Regression check** — Compare a direct pod probe with the service response. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Kubernetes — Service](https://kubernetes.io/docs/concepts/services-networking/service/)

**Keywords:** `Service routing and storage, scenario, unopened, port`

**Follow-ups:**

- What changes if the pod listens only on loopback?
- How would you detect configuration drift between two environments?
