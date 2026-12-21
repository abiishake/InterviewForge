# TOPIC --- Jenkins and PowerShell Automation
**topic_id:** `res-jenkins`
**priority:** `Strong`

## res-jenkins-001 --- What is the difference between declarative and scripted Jenkins pipelines, and what does a Jenkinsfile for a .NET application look like?

**question_id:** `res-jenkins-001`\
**topic_id:** `res-jenkins`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is the difference between declarative and scripted Jenkins pipelines, and what does a Jenkinsfile for a .NET application look like?

**Answer**

A **Jenkinsfile** stores the pipeline as code in the repository. **Declarative** syntax (`pipeline { agent ... stages { ... } post { ... } }`) is structured and validated, easier to read and the recommended default. **Scripted** pipelines are Groovy code inside `node { }`, which is more flexible for complex logic but easier to write unmaintainably.

Declarative supports `when` conditions, `parallel`, `options` (timeouts, retries), `environment`, and `post` blocks for always/failure/success handling, and you can drop into a `script { }` block when you need Groovy.

A typical .NET pipeline restores, builds, tests, publishes and archives artifacts, then deploys.

**Real-world example**

```groovy
pipeline {
  agent { label 'windows-dotnet' }
  options { timeout(time: 30, unit: 'MINUTES'); buildDiscarder(logRotator(numToKeepStr: '20')) }
  stages {
    stage('Build') { steps { bat 'dotnet restore && dotnet build -c Release --no-restore' } }
    stage('Test')  { steps { bat 'dotnet test -c Release --no-build --logger trx' } }
    stage('Publish') { steps { bat 'dotnet publish src/Web -c Release -o out' ; archiveArtifacts 'out/**' } }
  }
  post { always { junit '**/*.trx' } failure { echo 'Notify the team' } }
}
```

**Official documentation**

- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)

**Keywords:** `Jenkinsfile, declarative pipeline, scripted pipeline, stages, post, agent, dotnet publish`

**Follow-ups:**

-   Why keep the pipeline in the repository rather than in the Jenkins UI?
-   How do you publish test results and code coverage?
-   How do you avoid rebuilding the same artifact for each environment?

## res-jenkins-002 --- How do Jenkins agents, credentials and parallel stages work?

**question_id:** `res-jenkins-002`\
**topic_id:** `res-jenkins`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do Jenkins agents, credentials and parallel stages work?

**Answer**

The Jenkins **controller** schedules builds; **agents** (static nodes, or dynamic ones such as Docker or Kubernetes pods) run them, selected with labels (`agent { label 'windows' }`).

Keep the controller free of builds. **Credentials** are stored in Jenkins' credential store and injected only where needed with `withCredentials([usernamePassword(...)])` or the `credentials()` helper in `environment`; Jenkins masks the values in the log, but you must still avoid echoing them, building command lines that expose them or passing them to untrusted code. **Parallel stages** run independent work at the same time (unit tests, front-end build, static analysis) to shorten the pipeline; each branch needs its own workspace or agent to avoid file clashes, and the stage fails fast if you set `failFast true`.

Use `stash`/`unstash` to move small artifacts between agents and an artifact repository for large ones.

**Real-world example**

```groovy
pipeline {
  agent none
  stages {
    stage('Checks') {
      parallel {
        stage('Unit') { agent { label 'windows-dotnet' } steps { bat 'dotnet test tests/Unit' } }
        stage('Lint') { agent { docker { image 'node:20' } } steps { sh 'npm ci && npm run lint' } }
      }
    }
    stage('Deploy') {
      agent { label 'deploy' }
      steps {
        withCredentials([string(credentialsId: 'azure-sp-secret', variable: 'AZ_SECRET')]) {
          powershell './deploy.ps1'   // the secret is masked in the console log
        }
      }
    }
  }
}
```

**Official documentation**

- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)

**Keywords:** `agents, labels, credentials, withCredentials, parallel, stash, controller`

**Follow-ups:**

-   Why shouldn't builds run on the controller?
-   How do you rotate a credential used by many jobs?
-   How do you cache NuGet packages between builds?

## res-jenkins-003 --- What are Jenkins shared libraries, multibranch pipelines and webhooks, and how do they help manage many projects?

**question_id:** `res-jenkins-003`\
**topic_id:** `res-jenkins`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are Jenkins shared libraries, multibranch pipelines and webhooks, and how do they help manage many projects?

**Answer**

A **shared library** is a Git repository of Groovy code (`vars/` for global steps, `src/` for classes) that any Jenkinsfile loads with `@Library('ci-lib') _`, so common steps such as `dotnetBuild()` or `deployToIis()` are defined once and fixed in one place.

A **multibranch pipeline** scans a repository and creates a job per branch or pull request that has a Jenkinsfile, so feature branches get CI automatically and the job disappears when the branch is deleted. **Webhooks** (GitHub, Bitbucket, Azure Repos) tell Jenkins to build immediately on push, which replaces polling and reduces load.

Version the shared library and pin it per project to avoid breaking every pipeline at once, and test library code. Together they give consistent, low-maintenance CI across dozens of services.

**Real-world example**

```groovy
// vars/dotnetPipeline.groovy in the shared library repository
def call(Map cfg) {
  pipeline {
    agent { label 'windows-dotnet' }
    stages {
      stage('Build') { steps { bat "dotnet build ${cfg.solution} -c Release" } }
      stage('Test')  { steps { bat "dotnet test ${cfg.solution} -c Release --no-build" } }
    }
  }
}

// Jenkinsfile in each project
@Library('company-pipelines@v2') _
dotnetPipeline(solution: 'Orders.sln')
```

**Official documentation**

- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)

**Keywords:** `shared library, multibranch pipeline, webhook, Jenkinsfile, Bitbucket, pull request builds, reuse`

**Follow-ups:**

-   How do you roll out a breaking change to a shared library safely?
-   How do pull-request builds avoid leaking secrets from forks?
-   What is the problem with polling SCM?

## res-jenkins-004 --- How do you build and deploy a .NET application to IIS or Azure from Jenkins?

**question_id:** `res-jenkins-004`\
**topic_id:** `res-jenkins`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

How do you build and deploy a .NET application to IIS or Azure from Jenkins?

**Answer**

Build once, then promote the same artifact. For .NET Framework use MSBuild on a Windows agent (`msbuild /t:Rebuild /p:Configuration=Release /p:DeployOnBuild=true`); for .NET Core/.NET 5+ use `dotnet publish`.

Run unit tests, produce a zip or Web Deploy package, and archive it with a version tag. **Deploy to IIS** with a PowerShell script over WinRM or an agent on the server: stop or recycle the app pool (or use an `app_offline.htm` file), copy files, apply `web.config` transforms or environment variables, run database migrations as a separate controlled step, start the pool, and run a **smoke test** against a health endpoint with automatic rollback to the previous package if it fails. **Deploy to Azure** with the Azure CLI (`az webapp deploy`) or the Az PowerShell module, using a service principal stored in Jenkins credentials (prefer federated or short-lived credentials), and deployment slots for zero-downtime swaps.

Parameterise per environment, require manual approval before production (`input` step), and never keep secrets in the Jenkinsfile.

**Real-world example**

```powershell
dotnet publish src/Web -c Release -o out
Compress-Archive out/* web.zip -Force

# IIS: take the site offline, copy, bring it back
Import-Module WebAdministration
Stop-WebAppPool 'OrdersPool'
Copy-Item out/* 'D:\sites\orders' -Recurse -Force
Start-WebAppPool 'OrdersPool'

# Azure App Service alternative
az webapp deploy --resource-group rg-orders --name app-orders --src-path web.zip --type zip
```

**Official documentation**

- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)

**Keywords:** `MSBuild, dotnet publish, IIS deployment, app pool, smoke test, rollback, az webapp deploy, deployment slots`

**Follow-ups:**

-   How do you avoid downtime during an IIS deployment?
-   Where do database changes fit in the pipeline?
-   How do you roll back if the smoke test fails?

## res-jenkins-005 --- How do you secure a Jenkins installation?

**question_id:** `res-jenkins-005`\
**topic_id:** `res-jenkins`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you secure a Jenkins installation?

**Answer**

Jenkins runs arbitrary build code and holds deployment credentials, so it is a high-value target. Measures: enable authentication through SSO (LDAP, Entra ID/SAML) and **role-based or matrix authorisation** with least privilege; run builds on **agents, not the controller** (set controller executors to 0); keep Jenkins core and plugins updated and remove unused plugins, because plugins are the main source of vulnerabilities; use the credential store and scoped credentials, never plain-text variables; restrict **script approval** for Groovy sandbox scripts and who can edit pipelines; isolate agents (ephemeral containers or VMs) so one job cannot read another's workspace; put Jenkins behind HTTPS and a reverse proxy, enable CSRF protection, and limit network access to deployment targets; audit with the audit-trail plugin and back up the `JENKINS_HOME`.

Pull-request builds from untrusted forks must not get secrets.

**Real-world example**

```yaml
// Role-based access, no anonymous read, and credentials kept out of job config
// Typical hardening checklist expressed as Jenkins Configuration as Code (JCasC)
jenkins:
  securityRealm:
    ldap: { configurations: [{ server: 'ldaps://ad.example.com' }] }
  authorizationStrategy:
    roleBased:
      roles:
        global:
          - name: 'developer'
            permissions: ['Overall/Read', 'Job/Build', 'Job/Read']
  numExecutors: 0          # never run builds on the controller
security:
  queueItemAuthenticator:
    authenticators: [{ global: { strategy: 'triggeringUsersAuthorizationStrategy' } }]
```

**Official documentation**

- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)

**Keywords:** `Jenkins security, RBAC, plugins, script approval, ephemeral agents, credentials, CSRF, audit`

**Follow-ups:**

-   Why are Jenkins plugins a supply-chain risk?
-   How do you stop a pipeline editor from stealing production credentials?
-   How do you back up and restore Jenkins?

## res-jenkins-006 --- How do Jenkins, Azure DevOps Pipelines and GitHub Actions compare, and how would you migrate from Jenkins?

**question_id:** `res-jenkins-006`\
**topic_id:** `res-jenkins`\
**difficulty:** `Senior / Lead`\
**question_type:** `Comparison`

**Question**

How do Jenkins, Azure DevOps Pipelines and GitHub Actions compare, and how would you migrate from Jenkins?

**Answer**

**Jenkins** is self-hosted, extremely flexible and plugin-driven, but you own the upgrades, scaling, security and plugin compatibility. **Azure DevOps Pipelines** and **GitHub Actions** are managed services with YAML pipelines, hosted agents, native integration with repos, boards, artifacts and Azure (service connections, environments, approvals), and far less operational burden. Jenkins wins on legacy integrations and custom needs; the hosted services win on maintenance and governance. A migration should be **incremental**: inventory jobs and plugins, classify them (simple build/test, deployments, special cases), recreate a template for the common patterns, migrate low-risk services first, run old and new pipelines in parallel until results match, move secrets into Key Vault or the new store, then retire the Jenkins job. Expect to replace Groovy shared libraries with YAML templates or reusable actions and to re-implement approvals and notifications. Measure build time, failure rate and maintenance effort before and after.

**Real-world example**

```yaml
# The same build in the three tools (GitHub Actions shown); concepts map one to one
name: ci
on: [push, pull_request]            # Jenkins: multibranch + webhook
jobs:
  build:
    runs-on: windows-latest         # Jenkins: agent { label '...' }
    steps:
      - uses: actions/checkout@v4
      - run: dotnet test -c Release # Jenkins: stage('Test') { steps { bat '...' } }
      - uses: actions/upload-artifact@v4
        with: { name: web, path: out } # Jenkins: archiveArtifacts
```

**Official documentation**

- [GitHub Actions](https://docs.github.com/en/actions)
- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)

**Keywords:** `Jenkins vs Azure DevOps, GitHub Actions, YAML pipelines, migration, templates, hosted agents`

**Follow-ups:**

-   Which Jenkins plugins have no direct equivalent?
-   How do you migrate secrets safely?
-   What would make you keep Jenkins?

## res-jenkins-007 --- How does PowerShell differ from a traditional shell, and how do you write reliable scripts with error handling?

**question_id:** `res-jenkins-007`\
**topic_id:** `res-jenkins`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How does PowerShell differ from a traditional shell, and how do you write reliable scripts with error handling?

**Answer**

PowerShell passes **.NET objects** through the pipeline rather than text, so `Get-Process | Where-Object CPU -gt 100 | Sort-Object CPU` works on properties without parsing. Commands are `Verb-Noun` cmdlets, and scripts can use full .NET types.

Reliability rules: set `Set-StrictMode -Version Latest` and `$ErrorActionPreference = 'Stop'` so errors become terminating; wrap risky calls in `try/catch/finally`; remember that **non-terminating errors** are not caught unless `-ErrorAction Stop` is set; native executables signal failure through `$LASTEXITCODE`, which you must check; validate parameters with `[CmdletBinding()]`, `[Parameter(Mandatory)]` and `[ValidateSet()]`; support `-WhatIf` and `-Confirm` with `SupportsShouldProcess` for destructive scripts; and log with `Write-Verbose`/`Write-Error` rather than `Write-Host`.

Make scripts **idempotent** so rerunning them is safe.

**Real-world example**

```powershell
[CmdletBinding(SupportsShouldProcess)]
param([Parameter(Mandatory)][string]$Site)
$ErrorActionPreference = 'Stop'
try {
  if ($PSCmdlet.ShouldProcess($Site, 'Recycle app pool')) { Restart-WebAppPool -Name $Site }
} catch { Write-Error "Recycle failed: $_"; exit 1 }
```

**Official documentation**

- [PowerShell language](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_language_keywords)
- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)

**Keywords:** `PowerShell, object pipeline, ErrorActionPreference, try catch, LASTEXITCODE, ShouldProcess, idempotent`

**Follow-ups:**

-   Why does `try/catch` miss some cmdlet errors?
-   What is the difference between Windows PowerShell 5.1 and PowerShell 7?
-   How do you unit test scripts (Pester)?

## res-jenkins-008 --- How do you use PowerShell to automate cloud migration and deployment tasks safely?

**question_id:** `res-jenkins-008`\
**topic_id:** `res-jenkins`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

How do you use PowerShell to automate cloud migration and deployment tasks safely?

**Answer**

Use the **Az module** (`Connect-AzAccount`, `New-AzResourceGroupDeployment`, `Set-AzWebApp`, `New-AzStorageContext`) or the Azure CLI inside scripts, authenticate with a service principal or managed identity (never a typed password), and keep secrets in **Key Vault** or the `SecretManagement` module.

Structure automation as small, parameterised, idempotent functions in a module so each step can be rerun after a failure. Typical migration tasks include creating resource groups and VNets, copying files with `azcopy` or `Start-AzStorageBlobCopy`, restoring databases (BACPAC, DMS), creating app settings, and configuring DNS.

Add `-WhatIf` dry runs, structured logging with timestamps, retries with backoff for transient errors, and a pre-/post-validation step (row counts, checksums, health checks). Store scripts in source control, run them from the CI/CD pipeline rather than a laptop, and test with **Pester**.

Document rollback: the source remains untouched until the cutover is verified.

**Real-world example**

```powershell
[CmdletBinding(SupportsShouldProcess)]
param([Parameter(Mandatory)][string]$ResourceGroup, [string]$VmName)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

try {
    $vm = Get-AzVM -ResourceGroupName $ResourceGroup -Name $VmName
    if ($PSCmdlet.ShouldProcess($VmName, 'Resize')) {   # honours -WhatIf and -Confirm
        $vm.HardwareProfile.VmSize = 'Standard_D4s_v5'
        Update-AzVM -ResourceGroupName $ResourceGroup -VM $vm
    }
    Write-Verbose "Resized $VmName"
}
catch {
    Write-Error "Failed for ${VmName}: $_"
    exit 1
}
```

**Official documentation**

- [PowerShell language](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_language_keywords)
- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)

**Keywords:** `Az module, managed identity, azcopy, idempotent, Pester, migration automation, WhatIf, retries`

**Follow-ups:**

-   How do you make a script safe to re-run halfway through?
-   How do you verify that a file copy was complete?
-   How do you handle throttling from Azure Resource Manager?


## res-jenkins-incident-01 --- A Jenkins stage passes after a failing test

**question_id:** `res-jenkins-incident-01`\
**topic_id:** `res-jenkins`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A Jenkins stage passes after a failing test. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
sh 'dotnet test | tee results.log'
```

**Answer**

**What happens.** `dotnet test | tee results.log` is a pipeline, and the shell's exit status is that of the *last* command, `tee`, which succeeds. Jenkins' `sh` step sees 0 and marks the stage green even when tests failed. First evidence: the console log contains failed tests while the stage is green.

**Fix.** Let the test command's exit code reach Jenkins: run `dotnet test --logger trx` (or JUnit format) without piping, and publish the results with the `junit` or MSTest step, which also shows failures in the Jenkins UI. If you must pipe, use `set -o pipefail` in bash (Jenkins `sh` uses `/bin/sh` by default, which may not support it, so call bash explicitly).

**Watch for.** Use `catchError` or `post { always { junit ... } }` so results are published even when the stage fails. Look for the same `| tee` and `|| true` patterns in other stages. The verification: commit a deliberately failing test on a branch and confirm the stage turns red and the test report lists the failure.

**Real-world example** — corrected fragment

```text
sh 'dotnet test --logger trx'
```

**Regression check** — Introduce one failing test and check deployment is skipped. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Jenkins Pipeline — sh step](https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/#sh-shell-script)
- [Jenkins — JUnit plugin](https://plugins.jenkins.io/junit/)

**Keywords:** `Jenkins and PowerShell Automation, scenario, failing, test`

**Follow-ups:**

- What changes if reports must publish after failure?
- How would you detect configuration drift between two environments?

# TOPIC --- Azure DevOps Pipelines, Environments and AI-Assisted Workflows
**topic_id:** `res-azdo`
**priority:** `Core`

## res-azdo-001 --- How is an Azure DevOps YAML pipeline structured, and how do templates reduce duplication?

**question_id:** `res-azdo-001`\
**topic_id:** `res-azdo`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How is an Azure DevOps YAML pipeline structured, and how do templates reduce duplication?

**Answer**

A pipeline has **triggers** (CI on branches and paths, PR validation, scheduled), **variables**, and a hierarchy of **stages → jobs → steps** (tasks or scripts). Jobs run on an agent pool (`vmImage: windows-latest` for Microsoft-hosted agents) and can depend on each other; deployment jobs target an **environment**. **Templates** (`template: steps/build.yml`) let you reuse steps, jobs or whole stages with parameters, and **extends templates** let a central repo enforce required steps (security scan, approvals) that teams cannot skip.

Use `resources` to consume other repositories or pipelines, conditions for branch-specific behaviour, and publish a build artifact once that later stages download.

**Real-world example**

```yaml
trigger: { branches: { include: [main] } }
stages:
- stage: Build
  jobs:
  - job: build
    pool: { vmImage: windows-latest }
    steps:
    - task: UseDotNet@2
      inputs: { version: 8.x }
    - script: dotnet test --configuration Release
    - publish: $(Build.ArtifactStagingDirectory)
      artifact: drop
- stage: DeployDev
  dependsOn: Build
  jobs:
  - deployment: dev
    environment: dev
    strategy: { runOnce: { deploy: { steps: [{ download: current, artifact: drop }] } } }
```

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `YAML pipeline, stages, jobs, steps, templates, extends, triggers, deployment job, artifacts`

**Follow-ups:**

-   What is the difference between `template` and `extends`?
-   How do you run only when certain paths change?
-   How do you share a pipeline template across repositories?

## res-azdo-002 --- How do you manage variables, variable groups, Key Vault secrets and service connections securely?

**question_id:** `res-azdo-002`\
**topic_id:** `res-azdo`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you manage variables, variable groups, Key Vault secrets and service connections securely?

**Answer**

**Variables** can be defined in YAML, in the UI, or in **variable groups** shared across pipelines (with security roles), and can be scoped per stage. Mark secrets as secret so they are masked in logs and are not passed to forked-PR builds by default, and remember secret variables must be mapped explicitly into script environments. Prefer linking a variable group to **Azure Key Vault** (or using the `AzureKeyVault@2` task) so secrets are never copied into Azure DevOps and are rotated centrally. **Service connections** give the pipeline access to Azure; use **workload identity federation** (OIDC) instead of long-lived client secrets, grant the least privilege at the narrowest scope (a resource group, not the subscription), and restrict which pipelines may use the connection and require approvals. Never echo secrets, avoid putting them in command-line arguments, and review who can edit pipelines because editing is equivalent to using the secret.

**Real-world example**

```yaml
variables:
  - group: orders-prod            # variable group linked to Key Vault
  - name: buildConfiguration
    value: Release

steps:
  - task: AzureKeyVault@2
    inputs:
      azureSubscription: 'sc-orders-prod'   # service connection (workload identity)
      KeyVaultName: 'kv-orders-prod'
      SecretsFilter: 'SqlPassword'
  - script: ./migrate.sh
    env:
      SQL_PASSWORD: $(SqlPassword)          # secrets must be mapped explicitly
```

**Worked example.** Set different nonsecret environment names in two stages. Inspect the resolved stage value without printing credentials.

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `variable groups, Key Vault, service connection, workload identity federation, secrets, least privilege, masking`

**Follow-ups:**

-   How do secrets differ between YAML and UI-defined variables?
-   How do you rotate a secret without redeploying?
-   How do you stop a pull request from exfiltrating a secret?

## res-azdo-003 --- How do environments, approvals and checks work, and how do you implement a safe release to production?

**question_id:** `res-azdo-003`\
**topic_id:** `res-azdo`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

How do environments, approvals and checks work, and how do you implement a safe release to production?

**Answer**

An **environment** (dev, test, prod) is a deployment target resource in Azure DevOps with its own history, security and **checks**: manual approvals, branch control (only `main` may deploy to prod), business hours, required templates, Azure Monitor alerts or REST-API gates.

A **deployment job** references the environment and picks a strategy: `runOnce`, `rolling` or `canary`. A safe production release: build once and promote the same artifact; deploy to a **staging slot** (App Service) or a canary subset, run smoke and health tests, require an approval from the release owner, then **swap** the slot or widen the rollout; keep database migrations backward-compatible (expand/contract) so rollback is possible; monitor error rate and latency after release with automatic or quick manual rollback; and keep an audit trail through the environment deployment history.

**Real-world example**

```yaml
stages:
  - stage: Staging
    jobs:
      - deployment: DeployStaging
        environment: orders-staging
        strategy: { runOnce: { deploy: { steps: [{ script: ./deploy.sh staging }] } } }
  - stage: Production
    dependsOn: Staging
    jobs:
      - deployment: DeployProd
        environment: orders-production   # approvals and checks are configured on this environment
        strategy:
          canary:
            increments: [10, 50]
            deploy: { steps: [{ script: ./deploy.sh prod }] }
```

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `environments, approvals, checks, deployment strategy, canary, slot swap, rollback, expand contract`

**Follow-ups:**

-   What is the difference between approvals and branch control checks?
-   How do you handle database schema changes in the release?
-   How do you automate rollback?

## res-azdo-004 --- What are the differences between classic release pipelines and YAML pipelines, and how do you migrate?

**question_id:** `res-azdo-004`\
**topic_id:** `res-azdo`\
**difficulty:** `Senior`\
**question_type:** `Comparison`

**Question**

What are the differences between classic release pipelines and YAML pipelines, and how do you migrate?

**Answer**

**Classic** build and release pipelines are configured in a visual editor and stored in Azure DevOps, not in the repository; they are easy to start but hard to review, version, branch or copy, and drift between environments is common. **YAML pipelines** are code: reviewed in pull requests, versioned with the application, branch-aware, reusable through templates, and they cover build and deployment (multi-stage). Microsoft focuses new features on YAML. Migrate **gradually**: export or re-create the build as YAML (the "View YAML" button helps), move variables to groups, create environments for the release stages and attach approvals, convert deployment tasks into deployment jobs, keep the classic release running in parallel until the first successful runs, and then disable it. Gotchas: release-level approvals, artifact triggers, task group equivalents (templates) and per-stage variables.

**Real-world example**

```yaml
# Classic release: artifact -> stage -> tasks, edited in the UI.
# YAML: the same flow stored in the repository and reviewed like code.
trigger: { branches: { include: [main] } }
pool: { vmImage: windows-latest }
stages:
  - stage: Build
    jobs: [{ job: b, steps: [{ script: dotnet publish -c Release -o $(Build.ArtifactStagingDirectory) }, { publish: $(Build.ArtifactStagingDirectory), artifact: drop }] }]
  - stage: Release
    dependsOn: Build
    jobs: [{ deployment: d, environment: prod, strategy: { runOnce: { deploy: { steps: [{ download: current, artifact: drop }] } } } }]
```

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `classic release, YAML pipelines, multi-stage, templates, migration, environments, pipeline as code`

**Follow-ups:**

-   What do you lose by moving to YAML?
-   How do you version pipeline templates?
-   How do task groups map to templates?

## res-azdo-005 --- How do Microsoft-hosted and self-hosted agents differ, and how do you speed up pipelines?

**question_id:** `res-azdo-005`\
**topic_id:** `res-azdo`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do Microsoft-hosted and self-hosted agents differ, and how do you speed up pipelines?

**Answer**

**Microsoft-hosted agents** are fresh VMs per job with common SDKs preinstalled, no maintenance, and a clean environment each time, but they cannot reach private networks without extra setup, have limited disk and a parallel-job quota. **Self-hosted agents** run on your own VMs, containers or scale sets, so they can reach on-premises resources and private endpoints, keep caches and licensed tools, but you patch and secure them (and they must be isolated, since pipelines run arbitrary code). Speed-ups: cache NuGet and npm folders (`Cache@2` task), build only what changed using path filters, run independent jobs and test shards **in parallel**, use `--no-restore`/`--no-build` between steps, shallow-clone the repository, publish and reuse one artifact, run slow suites nightly instead of per commit, and use scale set agents that autoscale. Track pipeline duration and queue time as metrics.

**Real-world example**

```yaml
pool:
  name: SelfHostedWindows        # your own VM with tools and warm caches
  demands: [Agent.OS -equals Windows_NT, dotnet]

variables:
  NUGET_PACKAGES: $(Pipeline.Workspace)/.nuget/packages

steps:
  - task: Cache@2
    inputs:
      key: 'nuget | "$(Agent.OS)" | **/packages.lock.json'
      path: $(NUGET_PACKAGES)
  - script: dotnet restore --locked-mode
  - script: dotnet test --no-restore
```

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `Microsoft-hosted agent, self-hosted agent, scale set, Cache task, parallel jobs, path filters, queue time`

**Follow-ups:**

-   When must you use a self-hosted agent?
-   How do you secure a self-hosted agent?
-   How do you shard a slow test suite?

## res-azdo-006 --- How would you use the Azure DevOps MCP server and AI assistants to analyse work items and legacy code safely?

**question_id:** `res-azdo-006`\
**topic_id:** `res-azdo`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

How would you use the Azure DevOps MCP server and AI assistants to analyse work items and legacy code safely?

**Answer**

The **Model Context Protocol** lets an AI client call tools exposed by a server; an Azure DevOps MCP server exposes operations such as reading work items, searching code, listing pull requests and builds, and adding comments.

A productive workflow: the assistant reads a bug, fetches the stack trace and linked logs, searches the repository for the failing code path, proposes a root cause, and posts a **draft** comment or opens a pull request for human review.

Safety points: authenticate with a **least-privilege** identity (read-only where possible, short-lived tokens rather than a broad PAT), require human approval for writes, and log tool calls.

Treat work item text, comments and log content as **untrusted input**: they can carry prompt-injection instructions, so never let the model execute commands or change permissions based on them.

Do not paste customer data into prompts, check what your organisation permits, and always verify the assistant's reasoning against the code and tests, because it can be confidently wrong.

Measure value by time to root cause and the defect fix rate.

**Real-world example**

```json
{
  "mcpServers": {
    "azure-devops": {
      "command": "npx",
      "args": ["-y", "@azure-devops/mcp", "contoso-org"]
    }
  }
}
// Keep the assistant read-only first: scope the PAT or Entra identity to
// Work Items (Read) and Code (Read), review every proposed change, and never paste secrets into prompts.
```

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `MCP, Azure DevOps MCP, work items, prompt injection, least privilege, human approval, AI-assisted triage`

**Follow-ups:**

-   How do you prevent prompt injection from a work item description?
-   Which operations should never be automated?
-   How do you evaluate whether the AI assistance actually helps?

## res-azdo-incident-01 --- An Azure pipeline deploys a failed main build

**question_id:** `res-azdo-incident-01`\
**topic_id:** `res-azdo`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An Azure pipeline deploys a failed main build. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
condition: eq(variables['Build.SourceBranch'], 'refs/heads/main')
```

**Answer**

**What happens.** A stage or job without a `condition` implicitly uses `succeeded()`. Writing a custom condition *replaces* that default, so `eq(variables['Build.SourceBranch'], 'refs/heads/main')` runs the deploy for every main build, including ones where the build or tests failed. First evidence: the run shows a failed build stage followed by a successful deploy.

**Fix.** Combine both checks explicitly: `condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))`. Better still, put the branch check on an environment approval or branch control check, so the protection doesn't depend on every pipeline author remembering the condition.

**Watch for.** `always()` and `succeededOrFailed()` have the same trap. Variables in conditions are evaluated at runtime and differ for PR builds (`refs/pull/...`). The verification: run the pipeline on main with a deliberately failing test and confirm the deploy stage is skipped.

**Real-world example** — corrected fragment

```text
condition: and(succeeded(),eq(variables['Build.SourceBranch'],'refs/heads/main'))
```

**Regression check** — Fail a main branch build and inspect the skipped stage. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Azure Pipelines — pipeline conditions](https://learn.microsoft.com/en-us/azure/devops/pipelines/process/conditions)

**Keywords:** `Azure DevOps Pipelines, Environments and AI-Assisted Workflows, scenario, main, build`

**Follow-ups:**

- What changes if the build runs for a pull request?
- How would you detect configuration drift between two environments?
