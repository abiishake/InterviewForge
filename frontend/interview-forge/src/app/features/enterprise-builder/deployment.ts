import type {Course} from './course';
export function deployment({api,lesson,tickets}:Course) {
  lesson('Build an isolated delivery image','services/Delivery/Dockerfile','Use the independently deployable quote service for the first release. Keep the Identity database and API outside this stateless image. The sandbox route must remain local.',
`FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build¦Use an SDK stage to compile the service inside a reproducible Linux environment.
WORKDIR /src¦Set the working directory before copying the small project.
COPY Delivery.csproj ./¦Copy only the project descriptor to cache restore across code edits.
RUN dotnet restore¦Download dependencies in the build stage.
COPY Program.cs ./¦Include only the reviewed executable source. Do not copy local settings or credentials.
RUN dotnet publish -c Release --no-restore -o /out¦Publish optimized artifacts into a separate output directory.
FROM mcr.microsoft.com/dotnet/aspnet:10.0¦Use the smaller runtime image without the build toolchain.
WORKDIR /app¦Set a predictable runtime directory.
COPY --from=build /out ./¦Bring in published artifacts and leave compilation intermediates behind.
USER app¦Use the non-root user provided by the .NET image.
ENV ASPNETCORE_HTTP_PORTS=8080¦Listen on an unprivileged container port.
ENTRYPOINT ["dotnet","Delivery.dll"]¦Launch the published delivery assembly directly so it receives shutdown signals.`,
'From the repository root run docker build -t orderflow-delivery:v1 services/Delivery.','Use Linux containers. The project file name is case-sensitive in the build context.');
  lesson('Run blue and green locally','compose.delivery.yaml','Use two loopback ports for a reversible rollout. Both start with the same known-good image. Rebuild the green tag from the next reviewed change before cutting over.',
`services:¦Declare two independent deployment slots.
  blue:¦Keep the previous version available for immediate rollback.
    image: orderflow-delivery:v1¦Select the known-good image explicitly.
    ports: ["127.0.0.1:5191:8080"]¦Make blue available only to the local catalog.
  green:¦Define the candidate slot.
    image: orderflow-delivery:v2¦Run the separately tagged candidate without replacing blue.
    ports: ["127.0.0.1:5192:8080"]¦Expose a separate address for pre-cutover checks.`,
'Run docker build -t orderflow-delivery:v2 services/Delivery then docker compose -f compose.delivery.yaml up -d.','Use docker compose -f compose.delivery.yaml logs if either container exits. No database volume belongs in this stateless deployment.');
  lesson('Rehearse rollback','tests/rollout.ps1','Verify both versions before moving traffic. This check never changes a production deployment.',
`$ErrorActionPreference = 'Stop'¦Stop the release check at the first failed request.
foreach ($port in 5191,5192) {¦Test the current and candidate services independently.
    foreach ($qty in 1,2,50) {¦Exercise the lower bound, a normal quote and the upper bound.
        $price = Invoke-RestMethod "http://127.0.0.1:$port/v1/quote/$qty"¦Call the actual published container through its mapped port.
        if ($price -ne (200 + 25 * $qty)) { throw "Unexpected quote on $port" }¦Reject the release if the total disagrees with the business contract.
    }¦End one version’s positive checks.
    $bad = Invoke-WebRequest "http://127.0.0.1:$port/v1/quote/51" -SkipHttpErrorCheck¦Probe an invalid quantity without terminating on the expected HTTP error.
    if ($bad.StatusCode -ne 400) { throw 'Invalid quantity accepted' }¦Prevent a contract-breaking validation change.
}¦Finish comparing the two slots.
Write-Output 'Both slots passed'¦Report readiness for a manual traffic change.`,
'Run ./tests/rollout.ps1. Set DeliveryUrl to http://127.0.0.1:5192 in A and restart. Stop green and verify checkout fails without decrementing stock. Point A to 5191, restart and verify recovery. Restore the previous URL before docker compose -f compose.delivery.yaml down.','The checkout reads configuration on startup. A changed environment variable does not update an existing process.');
  lesson('Gate pull requests','.github/workflows/orderflow.yml','Create the workflow inside the learner repository only. The build tests the API, inner layer, frontend and function contract. It publishes no packages or cloud credentials.',
`name: OrderFlow verification¦Name the check reviewers see on a pull request.
on: [pull_request]¦Verify proposed changes before merging.
permissions:¦Declare the minimum repository permissions.
  contents: read¦Allow checkout without granting write access.
jobs:¦Begin the job graph.
  verify:¦Define a single ordered quality gate.
    runs-on: ubuntu-latest¦Use an isolated Linux runner to catch path casing mistakes.
    steps:¦Execute the checks in sequence.
      - uses: actions/checkout@v4¦Check out the proposed source tree.
      - uses: actions/setup-dotnet@v4¦Provision the backend SDK.
        with:¦Supply the SDK input.
          dotnet-version: '10.0.x'¦Align the build with the learner project target.
      - uses: actions/setup-node@v4¦Provision the frontend runtime.
        with:¦Supply the Node version input.
          node-version: '24'¦Use the same Angular toolchain as sprint 1.
      - run: dotnet build ${api} -c Release¦Compile the selected catalog architecture without a database connection.
      - run: dotnet test tests/Rules -c Release¦Reject changes that violate the domain invariants.
      - run: node cloud/check.cjs¦Check the function contract without cloud credentials.
      - run: npm ci --prefix frontend¦Install exactly the dependency versions in the lockfile.
      - run: npm run build --prefix frontend¦Compile Angular templates and enforce production build budgets.
      - run: docker build -t orderflow-delivery:ci services/Delivery¦Verify the delivery image builds before considering deployment.`,
'Run the commands locally. Review a deliberate failing test in a disposable branch and undo that change before committing.','This is a verification gate. Keep live deployment credentials out of pull request jobs.');
  lesson('Describe a rolling deployment','ops/delivery.yaml','Use a disposable local Kubernetes cluster only. Make the v1 image available to its nodes. No public Service or ingress is created.',
`apiVersion: apps/v1¦Use the stable Deployment API.
kind: Deployment¦Let a controller reconcile replica state and rolling updates.
metadata:¦Name the object for rollout commands.
  name: orderflow-delivery¦Use a unique development workload name.
spec:¦Describe desired state.
  replicas: 2¦Keep two independent quote processes for the failure drill.
  selector:¦Select only pods owned by this deployment.
    matchLabels: { app: orderflow-delivery }¦Match the exact application label on the pod template.
  strategy:¦Define replacement behavior.
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }¦Keep existing replicas until a replacement is ready.
  template:¦Describe the pod each replica creates.
    metadata:¦Set identifying labels.
      labels: { app: orderflow-delivery }¦Match the controller selector.
    spec:¦Configure the runtime.
      automountServiceAccountToken: false¦The stateless pricing service does not need cluster API credentials.
      containers:¦Begin the container list.
        - name: delivery¦Name the process for image updates.
          image: orderflow-delivery:v1¦Use the image already loaded into the disposable cluster.
          imagePullPolicy: Never¦Prevent an unintended registry pull during the local lab.
          ports: [{ containerPort: 8080 }]¦Document the port configured in the Dockerfile.
          readinessProbe:¦Route only to pods that can answer a quote.
            httpGet: { path: /v1/quote/1, port: 8080 }¦Probe a real read-only calculation.
          resources:¦Keep the lab resource footprint bounded.
            requests: { cpu: 50m, memory: 64Mi }¦Reserve a modest baseline for scheduling.
            limits: { cpu: 500m, memory: 256Mi }¦Bound CPU and memory use per replica.`,
'Run kubectl create --dry-run=client --validate=false -f ops/delivery.yaml -o yaml with local tooling. Review replicas, selectors and ports before applying anything.','If no Kubernetes environment is available, complete the Docker rollback exercise and review the manifest offline.');
  lesson('Practice the cluster release','','Only run these commands in a disposable kind cluster named orderflow with both image tags loaded. Install kind and kubectl to run this optional extension. Never use a shared context.',
`kind create cluster --name orderflow¦Create a dedicated local control plane and worker in Docker.
kind load docker-image orderflow-delivery:v1 orderflow-delivery:v2 --name orderflow¦Copy both local images to the lab nodes without publishing to a registry.
kubectl --context kind-orderflow apply -f ops/delivery.yaml¦Apply only the exercise manifest in the named cluster.
kubectl --context kind-orderflow rollout status deployment/orderflow-delivery --timeout=120s¦Wait for the initial two ready replicas.
kubectl --context kind-orderflow set image deployment/orderflow-delivery delivery=orderflow-delivery:v2¦Change the pod template to trigger a rolling replacement.
kubectl --context kind-orderflow rollout status deployment/orderflow-delivery --timeout=120s¦Wait for the candidate to become ready before evaluating it.
kubectl --context kind-orderflow rollout undo deployment/orderflow-delivery¦Return to the previous recorded pod template as a recovery drill.
kubectl --context kind-orderflow rollout status deployment/orderflow-delivery --timeout=120s¦Verify rollback also reaches the ready state.
kind delete cluster --name orderflow¦Remove only the disposable cluster you just created after recording results.`,
'Document time to detect failure, time to recover and the known-good tag. Commit the manifests, tests and runbook.','If kind is unavailable use the tested Compose equivalent. Do not record a cluster rollout as verified without a successful run.');
  return tickets;
}
