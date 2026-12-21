# TOPIC --- Container builds
**topic_id:** `lab-image`
**priority:** `Strong`

## lab-image-001 --- Why does a source-only change restore every NuGet package again?

**question_id:** `lab-image-001`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a source-only change restore every NuGet package again? Use the evidence below to support your answer.

```text
COPY . .
RUN dotnet restore
changed file: HomeController.cs
```

**Answer**

Copy project files, central package settings and restore inputs first, then restore before copying frequently changing source. This keeps unrelated source edits outside the restore layer's cache key.

**Real-world example**

```text
Check     Edit only a controller
Expected  restore cache hit and application compilation reruns
```

**Why this test works.** A source edit changes compilation inputs. It should leave the dependency layer reusable when manifests stay identical.

**Official documentation**

- [Docker — Optimize](https://docs.docker.com/build/cache/optimize/)

**Keywords:** `Docker, Container builds, optimize`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving optimize after deployment?

## lab-image-002 --- Why did touching a copied file fail to invalidate the cached layer?

**question_id:** `lab-image-002`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did touching a copied file fail to invalidate the cached layer? Use the evidence below to support your answer.

```text
source bytes unchanged
only modification time changed
COPY result: CACHED
```

**Answer**

Modification time alone does not invalidate Docker's COPY cache. Track content or an explicit build argument when a rebuild must follow an independent release signal.

**Real-world example**

```text
Check     Touch the file without changing bytes
Expected  the COPY result stays reusable
```

**Why this test works.** A timestamp change alone supplies no new file contents to compile.

Compare the build output for a clean build and a second build changing only the indicated input. Check the final image contents and runtime behavior independently of intermediate stages.

**Official documentation**

- [Docker — Invalidation](https://docs.docker.com/build/cache/invalidation/)

**Keywords:** `Docker, Container builds, invalidation`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving invalidation after deployment?

## lab-image-003 --- Why are fresh package versions missing from a successful image rebuild?

**question_id:** `lab-image-003`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why are fresh package versions missing from a successful image rebuild? Use the evidence below to support your answer.

```text
RUN package-manager update
step: CACHED
remote repository updated
```

**Answer**

A cached RUN instruction does not automatically consult the remote repository. Use a deliberate refresh policy and combine metadata refresh with installation when those steps must stay consistent.

**Real-world example**

```text
Check     Refresh only the package installation stage
Expected  inspect installed versions in the new image
```

**Why this test works.** A cached installation step never contacts the package source. Invalidate that step when checking for updated packages.

**Official documentation**

- [Docker — Invalidation](https://docs.docker.com/build/cache/invalidation/)

**Keywords:** `Docker, Container builds, invalidation`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving invalidation after deployment?

## lab-image-004 --- Why does a build work from the repository root but fail from a service directory?

**question_id:** `lab-image-004`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a build work from the repository root but fail from a service directory? Use the evidence below to support your answer.

```text
context: services/api
COPY shared/ shared/
shared lives at repository root
```

**Answer**

The Dockerfile location and the build context are independent. Set the context to the common root and identify the service Dockerfile separately so shared inputs are available.

**Real-world example**

```text
Check     Build from the common root
Expected  both service and shared sources appear in context
```

**Why this test works.** A sibling project outside the build context is invisible to COPY even when the path works on the host.

**Official documentation**

- [Docker — Context](https://docs.docker.com/build/concepts/context/)

**Keywords:** `Docker, Container builds, context`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving context after deployment?

## lab-image-005 --- Why did a test fixture vanish from the build context?

**question_id:** `lab-image-005`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a test fixture vanish from the build context? Use the evidence below to support your answer.

```text
.dockerignore: **/samples
COPY tests/samples tests/samples
```

**Answer**

Ignored files are removed before the builder receives the context. Narrow the exclusion or supply the required fixture explicitly while keeping unrelated local data out of the build.

**Real-world example**

```text
Check     Include the required fixture
Expected  the test stage can open that file
```

**Why this test works.** A file can exist in the checkout and still be missing from the archive sent to the builder.

**Official documentation**

- [Docker — Context](https://docs.docker.com/build/concepts/context/)

**Keywords:** `Docker, Container builds, context`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving context after deployment?

## lab-image-006 --- Why does a global build argument expand in FROM but disappear in RUN?

**question_id:** `lab-image-006`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a global build argument expand in FROM but disappear in RUN? Use the evidence below to support your answer.

```text
ARG VERSION=10.0
FROM sdk:${VERSION}
RUN echo "$VERSION"
```

**Answer**

Redeclare the argument inside the stage to consume the global value there. Visibility before the first FROM does not automatically extend into stage instructions.

**Real-world example**

```text
Check     Redeclare VERSION after FROM
Expected  build output reports the intended version
```

**Why this test works.** A global argument can choose the base image while remaining out of scope for commands inside the stage.

**Official documentation**

- [Docker — Variables](https://docs.docker.com/build/building/variables/)

**Keywords:** `Docker, Container builds, variables`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving variables after deployment?

## lab-image-007 --- Why is a build setting still visible to a running process?

**question_id:** `lab-image-007`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a build setting still visible to a running process? Use the evidence below to support your answer.

```text
ENV FEATURE=preview
runtime environment contains FEATURE
```

**Answer**

ENV creates image configuration inherited by containers. Use a scoped build argument for nonsecret build-only choices and supply runtime choices through the deployment environment.

**Real-world example**

```text
Check     Inspect runtime configuration
Expected  the build-only feature switch is absent
```

**Why this test works.** Compare the value seen during compilation with the environment of the running process. They have different lifetimes.

**Official documentation**

- [Docker — Variables](https://docs.docker.com/build/building/variables/)

**Keywords:** `Docker, Container builds, variables`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving variables after deployment?

## lab-image-008 --- Why did a file created in the compile stage disappear from the runtime image?

**question_id:** `lab-image-008`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a file created in the compile stage disappear from the runtime image? Use the evidence below to support your answer.

```text
FROM sdk AS compile
output: /out/app.dll
FROM runtime
working directory: /app
```

**Answer**

Each unrelated FROM starts a separate filesystem. Explicitly copy the required published output from the named compile stage and verify that all runtime dependencies accompany it.

**Real-world example**

```text
Check     List the runtime publish directory
Expected  app DLL and required dependencies are present
```

**Why this test works.** Copying the publish directory transfers its output without carrying the entire SDK into the runtime image.

**Official documentation**

- [Docker — Multi stage](https://docs.docker.com/build/building/multi-stage/)

**Keywords:** `Docker, Container builds, multi stage`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving multi stage after deployment?

## lab-image-009 --- Why did the builder skip the test stage during a production image build?

**question_id:** `lab-image-009`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did the builder skip the test stage during a production image build? Use the evidence below to support your answer.

```text
stages: build -> test and build -> runtime
target: runtime
test stage absent from log
```

**Answer**

BuildKit processes the dependency graph for the requested target. Require a separate successful test target in CI or establish an actual dependency instead of relying on textual stage order.

**Real-world example**

```text
Check     Force a failing test target
Expected  delivery stops even if the runtime target builds
```

**Why this test works.** A stage that the final target never depends on may be skipped. A successful image build alone cannot prove tests ran.

**Official documentation**

- [Docker — Multi stage](https://docs.docker.com/build/building/multi-stage/)

**Keywords:** `Docker, Container builds, multi stage`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving multi stage after deployment?

## lab-image-010 --- Why does an ARM deployment reject a binary copied from a build stage?

**question_id:** `lab-image-010`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does an ARM deployment reject a binary copied from a build stage? Use the evidence below to support your answer.

```text
build CPU: amd64
target CPU: arm64
published app: linux-x64
```

**Answer**

The builder's architecture can differ from the output platform. Cross-publish for the intended target or use a native builder and verify the executable and base-image platform together.

**Real-world example**

```text
Check     Run an ARM smoke test
Expected  the published binary starts on the target worker
```

**Why this test works.** A successful cross-build can still package a native dependency for the wrong processor.

**Official documentation**

- [Docker — Multi platform](https://docs.docker.com/build/building/multi-platform/)

**Keywords:** `Docker, Container builds, multi platform`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving multi platform after deployment?

## lab-image-011 --- How can a release reproduce a base environment when a tag moves?

**question_id:** `lab-image-011`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a release reproduce a base environment when a tag moves? Use the evidence below to support your answer.

```text
yesterday sdk:10 resolved A
today sdk:10 resolves B
```

**Answer**

Pin the reviewed digest for reproducibility and maintain an explicit update process. An immutable reference fixes the base bytes but also requires intentional adoption of later fixes.

**Real-world example**

```text
Check     Rebuild after the tag moves
Expected  the selected base digest stays fixed
```

**Why this test works.** Two builds with the same tag can resolve different bytes. Compare the image digest recorded for each build.

**Official documentation**

- [Docker — Best practices](https://docs.docker.com/build/building/best-practices/)

**Keywords:** `Docker, Container builds, best practices`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving best practices after deployment?

## lab-image-012 --- Why is a shell variable printed literally from a JSON-form command?

**question_id:** `lab-image-012`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a shell variable printed literally from a JSON-form command? Use the evidence below to support your answer.

```text
CMD ["echo","$PORT"]
output: $PORT
```

**Answer**

Exec form passes argument strings directly to the executable. Move expansion into application logic or deliberately invoke a shell with the required quoting and process behavior.

**Real-world example**

```text
Check     Pass port configuration through application settings
Expected  listener sees a numeric value
```

**Why this test works.** Changing the runtime port should affect the listening process without recompiling the application.

**Official documentation**

- [Docker — Dockerfile](https://docs.docker.com/reference/dockerfile/)

**Keywords:** `Docker, Container builds, dockerfile`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving dockerfile after deployment?

## lab-image-013 --- Why did runtime arguments erase the default startup arguments?

**question_id:** `lab-image-013`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did runtime arguments erase the default startup arguments? Use the evidence below to support your answer.

```text
ENTRYPOINT ["dotnet","Api.dll"]
CMD ["--urls","http://+:8080"]
run arguments: --help
```

**Answer**

Arguments supplied at startup replace CMD and append to an exec-form entrypoint. Keep mandatory executable components in the entrypoint and overridable defaults in CMD.

**Real-world example**

```text
Check     Override with --help
Expected  executable stays fixed and default arguments disappear
```

**Why this test works.** An argument override should preserve the executable when that executable is the entry point.

**Official documentation**

- [Docker — Dockerfile](https://docs.docker.com/reference/dockerfile/)

**Keywords:** `Docker, Container builds, dockerfile`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving dockerfile after deployment?

## lab-image-014 --- Why does a relative working directory change after upgrading a base image?

**question_id:** `lab-image-014`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a relative working directory change after upgrading a base image? Use the evidence below to support your answer.

```text
old base WORKDIR /
new base WORKDIR /service
child WORKDIR app
```

**Answer**

A relative WORKDIR resolves against the preceding working directory, including an inherited one. Use an absolute path when build and launch scripts require a stable location.

**Real-world example**

```text
Check     Use an absolute WORKDIR
Expected  base upgrade does not move the launch directory
```

**Why this test works.** A relative work directory inherits the previous base directory. An upstream image change can therefore move every later file.

**Official documentation**

- [Docker — Dockerfile](https://docs.docker.com/reference/dockerfile/)

**Keywords:** `Docker, Container builds, dockerfile`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving dockerfile after deployment?

## lab-image-015 --- Why does copying a directory omit the directory name itself?

**question_id:** `lab-image-015`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does copying a directory omit the directory name itself? Use the evidence below to support your answer.

```text
COPY assets /app/
observed: /app/icon.svg
wanted: /app/assets/icon.svg
```

**Answer**

Directory copy transfers the contents of the source. Include the intended subdirectory in the destination instead of expecting Docker to reconstruct the source directory name.

**Real-world example**

```text
Check     Copy assets into /app/assets/
Expected  icon.svg resolves beneath that directory
```

**Why this test works.** Check the path of one known asset inside the image. A duplicated directory level can break lookup even when copying succeeds.

**Official documentation**

- [Docker — Dockerfile](https://docs.docker.com/reference/dockerfile/)

**Keywords:** `Docker, Container builds, dockerfile`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving dockerfile after deployment?

## lab-image-016 --- Why do downloaded dependencies survive a cache miss on the restore instruction?

**question_id:** `lab-image-016`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why do downloaded dependencies survive a cache miss on the restore instruction? Use the evidence below to support your answer.

```text
RUN --mount=type=cache,target=/root/.nuget/packages dotnet restore
layer rebuilt, network usage low
```

**Answer**

A cache mount can retain downloaded artifacts across builds separately from cached layers. The build must still work with an empty mount and publish all runtime files explicitly.

**Real-world example**

```text
Check     Start with an empty restore cache
Expected  the build still publishes a working artifact
```

**Why this test works.** An empty cache must affect speed only. A build that needs a populated cache is missing a declared input.

**Official documentation**

- [Docker — Optimize](https://docs.docker.com/build/cache/optimize/)

**Keywords:** `Docker, Container builds, optimize`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving optimize after deployment?

## lab-image-017 --- Why does removing a large archive in a later instruction leave the image large?

**question_id:** `lab-image-017`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does removing a large archive in a later instruction leave the image large? Use the evidence below to support your answer.

```text
layer 1: add 800 MB archive
layer 2: extract and remove archive
large transfer persists
```

**Answer**

Deleting an inherited file hides it in later layers but the earlier bytes remain in image history. Use a separate build stage and copy only the extracted artifacts.

**Real-world example**

```text
Check     Inspect the final image layers
Expected  the source archive is absent from the published stage
```

**Why this test works.** Deleting a file in a later layer hides it in the merged view while leaving the earlier layer intact.

**Official documentation**

- [Docker — Multi stage](https://docs.docker.com/build/building/multi-stage/)

**Keywords:** `Docker, Container builds, multi stage`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving multi stage after deployment?

## lab-image-018 --- How can an operator distinguish a build record from an inventory of packaged software?

**question_id:** `lab-image-018`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can an operator distinguish a build record from an inventory of packaged software? Use the evidence below to support your answer.

```text
required evidence: source revision and dependencies
published output: image digest only
```

**Answer**

Attach provenance for how the image was built and a software bill of materials for package inventory. Preserve attestations with the registry artifact and inspect them for the deployed digest.

**Real-world example**

```text
Check     Look up the deployed digest
Expected  both provenance and inventory refer to that digest
```

**Why this test works.** Compare the running image identifier with the release record. A tag lookup today may point to a later release.

**Official documentation**

- [Docker — Attestations](https://docs.docker.com/build/metadata/attestations/)

**Keywords:** `Docker, Container builds, attestations`

**Follow-ups:**

- Which build step should be the first observed cache miss?
- How would you detect a regression involving attestations after deployment?


## lab-image-incident-01 --- A one-line source edit triggers package restore

**question_id:** `lab-image-incident-01`\
**topic_id:** `lab-image`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A one-line source edit triggers package restore. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
COPY . .
RUN dotnet restore
```

**Answer**

**What happens.** Docker caches each layer and reuses it only if the instruction *and its inputs* are unchanged. `COPY . .` before `RUN dotnet restore` makes the restore layer depend on every source file, so changing one line of code invalidates the cache and every build restores all NuGet packages again, adding minutes per build. First evidence: build logs show the restore step running instead of "CACHED".

**Fix.** Copy only the files that determine dependencies first: the `.csproj` (plus `Directory.Build.props`, `Directory.Packages.props`, `NuGet.config` and the `.sln` for multi-project builds), run `dotnet restore`, and only then `COPY . .` and `dotnet publish --no-restore`. The restore layer is reused until dependencies change.

**Watch for.** Use a `.dockerignore` (exclude `bin/`, `obj/`, `.git`) so the build context is small and local build output doesn't leak in. BuildKit cache mounts (`--mount=type=cache,target=/root/.nuget/packages`) speed up restores further. The verification: build twice, change a `.cs` file, rebuild, and confirm the restore step shows as cached.

**Real-world example** — corrected fragment

```text
COPY Api.csproj ./
RUN dotnet restore
COPY . .
```

**Regression check** — Edit a controller and check the restore layer is cached. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Docker — Optimize](https://docs.docker.com/build/cache/optimize/)

**Keywords:** `Container builds, scenario, package, restore`

**Follow-ups:**

- What changes if the project uses central package versions?
- How would you detect configuration drift between two environments?

# TOPIC --- Compose troubleshooting
**topic_id:** `lab-compose`
**priority:** `Strong`

## lab-compose-001 --- Why does an API fail its first database call despite depends_on?

**question_id:** `lab-compose-001`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does an API fail its first database call despite depends_on? Use the evidence below to support your answer.

```text
db state: running
db health: starting
api starts immediately
```

**Answer**

Short dependency syntax orders startup but does not wait for the database to become ready. Define a meaningful health check and use the service_healthy condition while retaining reconnect handling.

**Real-world example**

```text
Check     Hold the database in starting state
Expected  API waits until the health transition
```

**Why this test works.** Starting the database process precedes its ability to answer queries. Exercise a real readiness check.

**Official documentation**

- [Docker — Startup order](https://docs.docker.com/compose/how-tos/startup-order/)

**Keywords:** `Docker, Compose troubleshooting, startup order`

**Follow-ups:**

- What would you inspect in the merged configuration before restarting anything?
- How would you detect a regression involving startup order after deployment?

## lab-compose-002 --- How should an app wait for a one-shot migration container?

**question_id:** `lab-compose-002`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How should an app wait for a one-shot migration container? Use the evidence below to support your answer.

```text
migrate exits 0 after 12s
app requires updated schema
```

**Answer**

Use service_completed_successfully for the migration dependency so the app waits for a successful exit. A long-running health prerequisite would be inappropriate for a completed job.

**Real-world example**

```text
Check     Force a migration failure
Expected  dependent startup remains blocked
```

**Why this test works.** A failed schema change leaves a database that can accept connections but cannot yet serve the new application.

**Official documentation**

- [Docker — Startup order](https://docs.docker.com/compose/how-tos/startup-order/)

**Keywords:** `Docker, Compose troubleshooting, startup order`

**Follow-ups:**

- What would you inspect in the merged configuration before restarting anything?
- How would you detect a regression involving startup order after deployment?

## lab-compose-003 --- Why does localhost reach the API itself instead of a sibling container?

**question_id:** `lab-compose-003`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does localhost reach the API itself instead of a sibling container? Use the evidence below to support your answer.

```text
service: api
database service: db
published mapping: 15432:5432
connection: localhost:15432
```

**Answer**

Each container has its own loopback interface. Use the service name and internal listening port from peers on the Compose network and the published port from the host.

**Real-world example**

```text
Check     Connect from api to db:5432
Expected  no dependency on the host port mapping
```

**Why this test works.** Inside the API container, localhost names the API container itself. The database has a separate network identity.

**Official documentation**

- [Docker — Networking](https://docs.docker.com/compose/how-tos/networking/)

**Keywords:** `Docker, Compose troubleshooting, networking`

**Follow-ups:**

- What would you inspect in the merged configuration before restarting anything?
- How would you detect a regression involving networking after deployment?

## lab-compose-004 --- Why does a cached container IP stop working after recreation?

**question_id:** `lab-compose-004`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a cached container IP stop working after recreation? Use the evidence below to support your answer.

```text
service name unchanged
old endpoint cached by client
container IP changed
```

**Answer**

Compose preserves the service name when replacing a container but addresses can change. Reconnect using service discovery and retire stale connections after failures.

**Real-world example**

```text
Check     Recreate the database container
Expected  the client reconnects through the same service name
```

**Why this test works.** After recreation the address may change while the service name stays stable. Open a fresh connection to test resolution.

**Official documentation**

- [Docker — Networking](https://docs.docker.com/compose/how-tos/networking/)

**Keywords:** `Docker, Compose troubleshooting, networking`

**Follow-ups:**

- What would you inspect in the merged configuration before restarting anything?
- How would you detect a regression involving networking after deployment?

## lab-compose-005 --- Why does a shell variable override the value from the project environment file?

**question_id:** `lab-compose-005`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a shell variable override the value from the project environment file? Use the evidence below to support your answer.

```text
shell TAG=rc
.env TAG=stable
image uses ${TAG}
```

**Answer**

Compose interpolation reads the caller environment with higher priority than the default environment file. Inspect the interpolation inputs of the process that launched Compose.

**Real-world example**

```text
Check     Unset the shell override in a test shell
Expected  interpolation selects the file value
```

**Why this test works.** Render the configuration twice with and without the shell value. The difference isolates interpolation precedence.

**Official documentation**

- [Docker — Variable interpolation](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/)

**Keywords:** `Docker, Compose troubleshooting, variable interpolation`

**Follow-ups:**

- What would you inspect in the merged configuration before restarting anything?
- How would you detect a regression involving variable interpolation after deployment?

## lab-compose-006 --- Why is a value available during Compose interpolation but absent inside the container?

**question_id:** `lab-compose-006`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a value available during Compose interpolation but absent inside the container? Use the evidence below to support your answer.

```text
.env contains REGION
environment mapping absent
application sees no REGION
```

**Answer**

An interpolation source supplies values for Compose configuration. Explicitly forward the selected variable using environment or an appropriate env_file when the application needs it.

**Real-world example**

```text
Check     Forward REGION explicitly
Expected  the process sees the selected environment name
```

**Why this test works.** A value available to the Compose parser is not automatically present in the application process.

**Official documentation**

- [Docker — Variable interpolation](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/)

**Keywords:** `Docker, Compose troubleshooting, variable interpolation`

**Follow-ups:**

- What would you inspect in the merged configuration before restarting anything?
- How would you detect a regression involving variable interpolation after deployment?

## lab-compose-007 --- Why does an inline environment entry replace the same key in env_file?

**question_id:** `lab-compose-007`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does an inline environment entry replace the same key in env_file? Use the evidence below to support your answer.

```text
env_file sets MODE=debug
environment sets MODE=release
```

**Answer**

Service environment values take precedence over env_file values. Check command-line overrides as well before treating the image default as the effective configuration.

**Real-world example**

```text
Check     Remove the inline MODE key
Expected  the env_file value becomes visible
```

**Why this test works.** Read the value from the final process environment. Several configuration sources can supply the same name.

**Official documentation**

- [Docker — Envvars precedence](https://docs.docker.com/compose/how-tos/environment-variables/envvars-precedence/)

**Keywords:** `Docker, Compose troubleshooting, envvars precedence`

**Follow-ups:**

- What would you inspect in the merged configuration before restarting anything?
- How would you detect a regression involving envvars precedence after deployment?

## lab-compose-008 --- Why did an override unexpectedly publish two host ports?

**question_id:** `lab-compose-008`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did an override unexpectedly publish two host ports? Use the evidence below to support your answer.

```text
base: 8080:80
override: 8081:80
effective ports: both
```

**Answer**

Distinct published ports can survive a Compose merge as separate entries. Review the merged model and explicitly replace the list when the override is meant to remove the original binding.

**Real-world example**

```text
Check     Inspect the merged ports array
Expected  exactly the intended binding remains
```

**Why this test works.** Two distinct host bindings can survive a merge. Inspect the rendered list before attributing a conflict to the daemon.

**Official documentation**

- [Docker — Merge](https://docs.docker.com/compose/how-tos/multiple-compose-files/merge/)

**Keywords:** `Docker, Compose troubleshooting, merge`

**Follow-ups:**

- What would you inspect in the merged configuration before restarting anything?
- How would you detect a regression involving merge after deployment?

## lab-compose-009 --- Why does an override file resolve a relative mount against the wrong folder?

**question_id:** `lab-compose-009`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does an override file resolve a relative mount against the wrong folder? Use the evidence below to support your answer.

```text
base: repo/compose.yaml
override: repo/dev/compose.yaml
relative source: ./settings
```

**Answer**

Compose resolves paths against the base project file when merging multiple files. Write the mount path relative to the base instead of the overlay directory.

**Real-world example**

```text
Check     Render both files together
Expected  relative path resolves under the base project
```

**Why this test works.** Relative paths need a common base. Verify the resolved host location in the merged configuration.

**Official documentation**

- [Docker — Merge](https://docs.docker.com/compose/how-tos/multiple-compose-files/merge/)

**Keywords:** `Docker, Compose troubleshooting, merge`

**Follow-ups:**

- What would you inspect in the merged configuration before restarting anything?
- How would you detect a regression involving merge after deployment?

## lab-compose-010 --- Why did a maintenance tool start even though its profile was inactive?

**question_id:** `lab-compose-010`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a maintenance tool start even though its profile was inactive? Use the evidence below to support your answer.

```text
profiles: tools
explicit target: maintenance
regular services unchanged
```

**Answer**

Explicitly targeting a profiled service can activate it and its dependencies without starting all services sharing that profile. Confirm the requested target set in automation.

**Real-world example**

```text
Check     Request only the maintenance target
Expected  unrelated profile peers remain stopped
```

**Why this test works.** Check which dependencies start automatically and which unrelated services stay stopped.

**Official documentation**

- [Docker — Profiles](https://docs.docker.com/compose/how-tos/profiles/)

**Keywords:** `Docker, Compose troubleshooting, profiles`

**Follow-ups:**

- What would you inspect in the merged configuration before restarting anything?
- How would you detect a regression involving profiles after deployment?

## lab-compose-011 --- Why do two checkouts interfere with each other's development containers?

**question_id:** `lab-compose-011`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why do two checkouts interfere with each other's development containers? Use the evidence below to support your answer.

```text
directory basename: api in both worktrees
same Compose project name
```

**Answer**

Resource names are scoped by the project name. Set distinct project names for concurrent checkouts and avoid explicit global resource names that defeat project isolation.

**Real-world example**

```text
Check     Set project names api-a and api-b
Expected  resource identities no longer coincide
```

**Why this test works.** Two projects can reuse internal service names. Fixed host ports can still collide across projects.

**Official documentation**

- [Docker — Project name](https://docs.docker.com/compose/how-tos/project-name/)

**Keywords:** `Docker, Compose troubleshooting, project name`

**Follow-ups:**

- What would you inspect in the merged configuration before restarting anything?
- How would you detect a regression involving project name after deployment?

## lab-compose-012 --- Why is changing a dependency manifest insufficient with source sync enabled?

**question_id:** `lab-compose-012`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is changing a dependency manifest insufficient with source sync enabled? Use the evidence below to support your answer.

```text
watch action: sync
changed: package-lock.json
installed modules unchanged
```

**Answer**

File synchronization copies changed content but does not run dependency installation. Configure a rebuild rule for dependency inputs and a separate sync rule for live source edits.

**Real-world example**

```text
Check     Edit the lockfile
Expected  dependencies rebuild before the service restarts
```

**Why this test works.** A changed dependency graph requires a new installation. Copying source into a running container alone can leave old packages active.

**Official documentation**

- [Docker — File watch](https://docs.docker.com/compose/how-tos/file-watch/)

**Keywords:** `Docker, Compose troubleshooting, file watch`

**Follow-ups:**

- What would you inspect in the merged configuration before restarting anything?
- How would you detect a regression involving file watch after deployment?


## lab-compose-incident-01 --- A container tries to reach its own database port

**question_id:** `lab-compose-incident-01`\
**topic_id:** `lab-compose`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A container tries to reach its own database port. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
Host=localhost;Port=5432
```

**Answer**

**What happens.** Each container has its own network namespace, so `localhost` inside the API container means the API container itself, where nothing listens on port 5432. The connection is refused. First evidence: the error says "connection refused" to `127.0.0.1:5432`, and `docker compose ps` shows the database running in a different container.

**Fix.** Use the Compose service name as the host name: `Host=db;Port=5432`. Compose puts the services on a shared network with DNS for service names. Use the *container* port (5432), not a host-published one. Add `depends_on` with `condition: service_healthy` and a database healthcheck so the API doesn't start before the database accepts connections, and retry connections on startup anyway.

**Watch for.** Publishing the database port to the host (`ports:`) isn't needed for container-to-container traffic, so leave it out unless you need local access. Keep the connection string in environment-specific configuration. The verification: `docker compose exec api` and resolve `db`, then confirm the API's health endpoint reports the database as reachable.

**Real-world example** — corrected fragment

```text
Host=db;Port=5432
```

**Regression check** — Recreate db with a different IP and reconnect by name. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Docker — Startup order](https://docs.docker.com/compose/how-tos/startup-order/)

**Keywords:** `Compose troubleshooting, scenario, database, port`

**Follow-ups:**

- What changes if the database is reachable but initializing?
- How would you detect configuration drift between two environments?

# TOPIC --- Container runtime diagnosis
**topic_id:** `lab-container`
**priority:** `Strong`

## lab-container-001 --- Why are preinstalled dependencies invisible after mounting the source folder?

**question_id:** `lab-container-001`\
**topic_id:** `lab-container`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why are preinstalled dependencies invisible after mounting the source folder? Use the evidence below to support your answer.

```text
image /app/node_modules populated
bind mount host project -> /app
module resolution fails
```

**Answer**

A bind mount obscures existing files under its destination. Mount only the edited source subtree or give dependencies a separate managed location with an explicit initialization step.

**Real-world example**

```text
Check     Compare image files before mounting
Expected  node_modules exists before the host path obscures it
```

**Why this test works.** A mount hides the pre-existing directory at that location. Inspect an unmounted instance of the same image to distinguish masking from deletion.

**Official documentation**

- [Docker — Bind mounts](https://docs.docker.com/engine/storage/bind-mounts/)

**Keywords:** `Docker, Container runtime diagnosis, bind mounts`

**Follow-ups:**

- What would differ between restarting the existing container and creating a fresh one?
- How would you detect a regression involving bind mounts after deployment?

## lab-container-002 --- Why did a newly allocated volume start with existing configuration files?

**question_id:** `lab-container-002`\
**topic_id:** `lab-container`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a newly allocated volume start with existing configuration files? Use the evidence below to support your answer.

```text
empty named volume -> /app/defaults
image already contains defaults
files visible immediately
```

**Answer**

An empty volume mounted over populated image content can receive a copy of that content. Use the no-copy option when the volume must begin empty and initialize it explicitly.

**Real-world example**

```text
Check     Attach an empty no-copy volume
Expected  the mounted directory starts empty
```

**Why this test works.** An empty volume with copying disabled stays empty even when the image contains seed files.

**Official documentation**

- [Docker — Volumes](https://docs.docker.com/engine/storage/volumes/)

**Keywords:** `Docker, Container runtime diagnosis, volumes`

**Follow-ups:**

- What would differ between restarting the existing container and creating a fresh one?
- How would you detect a regression involving volumes after deployment?

## lab-container-003 --- Why do updated image defaults fail to appear in a reused volume?

**question_id:** `lab-container-003`\
**topic_id:** `lab-container`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why do updated image defaults fail to appear in a reused volume? Use the evidence below to support your answer.

```text
existing volume populated by v1
v2 image contains new defaults
running configuration unchanged
```

**Answer**

A nonempty volume retains its own contents across container replacement. Apply a versioned migration or explicit configuration merge while preserving existing user-managed values.

**Real-world example**

```text
Check     Compare an existing volume and a fresh volume
Expected  only the latter initializes from v2
```

**Why this test works.** An existing volume may preserve an older configuration through an image upgrade.

**Official documentation**

- [Docker — Volumes](https://docs.docker.com/engine/storage/volumes/)

**Keywords:** `Docker, Container runtime diagnosis, volumes`

**Follow-ups:**

- What would differ between restarting the existing container and creating a fresh one?
- How would you detect a regression involving volumes after deployment?

## lab-container-004 --- Why does a remote Docker engine fail to see a local workstation path?

**question_id:** `lab-container-004`\
**topic_id:** `lab-container`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a remote Docker engine fail to see a local workstation path? Use the evidence below to support your answer.

```text
CLI machine has /work/source
daemon runs on remote host
bind source missing
```

**Answer**

Bind sources resolve on the daemon host. Stage files on that host through the approved deployment process or include the required application files in the image.

**Real-world example**

```text
Check     Inspect the daemon host path
Expected  the source exists where the daemon runs
```

**Why this test works.** With a remote daemon, a path on the developer workstation may have no counterpart on the machine running containers.

**Official documentation**

- [Docker — Bind mounts](https://docs.docker.com/engine/storage/bind-mounts/)

**Keywords:** `Docker, Container runtime diagnosis, bind mounts`

**Follow-ups:**

- What would differ between restarting the existing container and creating a fresh one?
- How would you detect a regression involving bind mounts after deployment?

## lab-container-005 --- Why is a process reachable inside its own container but unreachable through a published port?

**question_id:** `lab-container-005`\
**topic_id:** `lab-container`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a process reachable inside its own container but unreachable through a published port? Use the evidence below to support your answer.

```text
published: 8080:80
process bound to 127.0.0.1:80 inside container
```

**Answer**

Publishing forwards traffic to the container interface. Configure the app to listen on the intended container interface and restrict the host binding to the required scope.

**Real-world example**

```text
Check     Test the published port from the intended client
Expected  request reaches the configured listener
```

**Why this test works.** A service that answers inside the container may still be unreachable through the host mapping.

**Official documentation**

- [Docker — Port publishing](https://docs.docker.com/engine/network/port-publishing/)

**Keywords:** `Docker, Container runtime diagnosis, port publishing`

**Follow-ups:**

- What would differ between restarting the existing container and creating a fresh one?
- How would you detect a regression involving port publishing after deployment?

## lab-container-006 --- Why did EXPOSE fail to provide a host endpoint?

**question_id:** `lab-container-006`\
**topic_id:** `lab-container`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did EXPOSE fail to provide a host endpoint? Use the evidence below to support your answer.

```text
Dockerfile EXPOSE 8080
runtime published ports: none
```

**Answer**

EXPOSE documents an intended listener and publishing is a separate runtime choice. Add an explicit host mapping only when clients outside the container network require one.

**Real-world example**

```text
Check     Inspect runtime port mappings
Expected  the requested host port has an explicit destination
```

**Why this test works.** An exposed port in image metadata does not allocate a listening host port.

**Official documentation**

- [Docker — Dockerfile](https://docs.docker.com/reference/dockerfile/)

**Keywords:** `Docker, Container runtime diagnosis, dockerfile`

**Follow-ups:**

- What would differ between restarting the existing container and creating a fresh one?
- How would you detect a regression involving dockerfile after deployment?

## lab-container-007 --- Why can peer names resolve on a custom bridge but fail on the default bridge?

**question_id:** `lab-container-007`\
**topic_id:** `lab-container`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why can peer names resolve on a custom bridge but fail on the default bridge? Use the evidence below to support your answer.

```text
user-defined bridge: name lookup works
default bridge: IP only
```

**Answer**

User-defined bridges provide automatic DNS resolution between connected containers. Place related services on an explicit shared network and use stable names.

**Real-world example**

```text
Check     Resolve a peer on the custom network
Expected  its service name resolves without a static address
```

**Why this test works.** Try resolving the service name from a peer on the same network and then from an isolated network.

**Official documentation**

- [Docker — Bridge](https://docs.docker.com/engine/network/drivers/bridge/)

**Keywords:** `Docker, Container runtime diagnosis, bridge`

**Follow-ups:**

- What would differ between restarting the existing container and creating a fresh one?
- How would you detect a regression involving bridge after deployment?

## lab-container-008 --- Why does a worker exit cleanly without coming back?

**question_id:** `lab-container-008`\
**topic_id:** `lab-container`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a worker exit cleanly without coming back? Use the evidence below to support your answer.

```text
restart policy: on-failure
exit code: 0
worker stopped
```

**Answer**

The on-failure policy responds to a failing process exit. Treat a finite job as complete or choose lifecycle semantics appropriate for an intentionally continuous service.

**Real-world example**

```text
Check     Exit successfully with on-failure
Expected  restart count does not increase
```

**Why this test works.** A zero exit code signals success. A policy limited to failures should leave the process stopped.

**Official documentation**

- [Docker — Start containers automatically](https://docs.docker.com/engine/containers/start-containers-automatically/)

**Keywords:** `Docker, Container runtime diagnosis, start containers automatically`

**Follow-ups:**

- What would differ between restarting the existing container and creating a fresh one?
- How would you detect a regression involving start containers automatically after deployment?

## lab-container-009 --- Why are new logging retention settings absent from old containers?

**question_id:** `lab-container-009`\
**topic_id:** `lab-container`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why are new logging retention settings absent from old containers? Use the evidence below to support your answer.

```text
daemon log options updated
new containers rotate
existing containers retain previous settings
```

**Answer**

Daemon defaults apply at creation time. Roll out replacement containers deliberately and preserve required historical logs before retiring existing instances.

**Real-world example**

```text
Check     Compare new and old container logging configuration
Expected  only the new one inherits the default
```

**Why this test works.** Changing a container definition cannot rewrite the environment of an already running process.

**Official documentation**

- [Docker — Configure](https://docs.docker.com/engine/logging/configure/)

**Keywords:** `Docker, Container runtime diagnosis, configure`

**Follow-ups:**

- What would differ between restarting the existing container and creating a fresh one?
- How would you detect a regression involving configure after deployment?

## lab-container-010 --- How can a busy container use idle CPU despite a low shares setting?

**question_id:** `lab-container-010`\
**topic_id:** `lab-container`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a busy container use idle CPU despite a low shares setting? Use the evidence below to support your answer.

```text
cpu shares: 256
other workloads idle
usage: more than one core
```

**Answer**

Shares influence relative access under contention rather than setting a hard ceiling. Use a CPU quota when a maximum is required and benchmark under realistic competing load.

**Real-world example**

```text
Check     Load two competing processes
Expected  relative CPU allocation changes under contention
```

**Why this test works.** Compare CPU allocation under contention and at idle. Relative weights matter when processes compete.

**Official documentation**

- [Docker — Resource_constraints](https://docs.docker.com/engine/containers/resource_constraints/)

**Keywords:** `Docker, Container runtime diagnosis, resource_constraints`

**Follow-ups:**

- What would differ between restarting the existing container and creating a fresh one?
- How would you detect a regression involving resource_constraints after deployment?

## lab-container-incident-01 --- A mapped port refuses connections

**question_id:** `lab-container-incident-01`\
**topic_id:** `lab-container`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A mapped port refuses connections. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
ASPNETCORE_URLS=http://localhost:8080
```

**Answer**

**What happens.** `ASPNETCORE_URLS=http://localhost:8080` makes Kestrel listen only on the container's loopback interface. Docker's port mapping forwards traffic to the container's network interface, not its loopback, so connections from the host are refused even though the app is running. First evidence: from inside the container `curl localhost:8080` works, and from the host it doesn't.

**Fix.** Listen on all interfaces inside the container: `http://+:8080` (or `http://0.0.0.0:8080`). .NET 8+ images already default to port 8080 on all interfaces via `ASPNETCORE_HTTP_PORTS=8080`. Control exposure at the Docker level: publish as `127.0.0.1:8080:8080` if only the host should reach it.

**Watch for.** Listening on all interfaces inside the container is normal and safe, because the container's network is isolated. The security boundary is which ports you publish and to which host address. The verification: run the container with `-p 8080:8080` and get a 200 from the health endpoint on the host.

**Real-world example** — corrected fragment

```text
ASPNETCORE_URLS=http://+:8080
```

**Regression check** — Probe the mapped port from the host. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Docker — Port publishing](https://docs.docker.com/engine/network/port-publishing/)

**Keywords:** `Container runtime diagnosis, scenario, refuses, connections`

**Follow-ups:**

- What changes if the host must accept only local clients?
- How would you detect configuration drift between two environments?
