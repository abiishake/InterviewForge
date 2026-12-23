import type { Course } from '../course';
import { deployment as deliveryRollout } from '../deployment';

export function deployment(course: Course) {
  const { api, lesson, tickets, provider, stack } = course;
  const db = stack.databaseProvider;
  const connection = (name: string) => db === 'postgres' ? `Host=db;Database=orderflow_${name};Username=postgres;Password=\${DB_PASSWORD}`
    : db === 'sqlserver' ? `Server=db;Database=orderflow_${name};User Id=sa;Password=\${DB_PASSWORD};TrustServerCertificate=true`
    : `Data Source=/data/${name}.db`;
  const database = db === 'postgres' ? `  db:¦Run one PostgreSQL server with a separate database per service.
    image: postgres:17-alpine¦Use the same major version as your local server.
    environment: { POSTGRES_PASSWORD: "\${DB_PASSWORD:?Set DB_PASSWORD}" }¦Refuse to start without a password from your terminal.
    volumes: ["db:/var/lib/postgresql/data"]¦Keep the data when the container is replaced.
    healthcheck: { test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres"], interval: 3s, retries: 30 }¦Report ready only when the server accepts connections.
` : db === 'sqlserver' ? `  db:¦Run one SQL Server with a separate database per service. LocalDB is not reachable from Linux containers.
    image: mcr.microsoft.com/mssql/server:2022-latest¦Use the Linux image. Read its license terms before you accept them.
    environment: { ACCEPT_EULA: "Y", MSSQL_SA_PASSWORD: "\${DB_PASSWORD:?Set DB_PASSWORD}" }¦Accept the license and require a password from your terminal.
    volumes: ["db:/var/opt/mssql"]¦Keep the data when the container is replaced.
    healthcheck: { test: ["CMD-SHELL", "/opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -P \\"$$MSSQL_SA_PASSWORD\\" -Q 'SELECT 1'"], interval: 5s, retries: 30 }¦Report ready only when the server answers a query.
` : '';
  deliveryRollout(course);
  lesson('Build the other services in CI','.github/workflows/orderflow.yml','The workflow already builds Catalog. Add the rest, so a change to Defaults cannot break a service unnoticed.',
`      - run: dotnet build services/Identity -c Release¦Check the token issuer.
      - run: dotnet build services/Orders -c Release¦Check Orders and the messaging code.
      - run: dotnet build services/Edge -c Release¦Check the gateway.
      - run: dotnet test tests/Stock -c Release¦Reject changes that take or return stock twice.`,
'Mature teams build only what changed. Explain when a change to Defaults must rebuild everything.','Keep the indentation of the existing steps.','- run: dotnet test tests/Rules');
  lesson('Add a migration command','services/Defaults/Migrations.cs','Containers have no EF tools. Let each service update its own database with a one-time command that runs before the release, not at every start.',
`using Microsoft.AspNetCore.Builder;¦Extend the application.
using Microsoft.EntityFrameworkCore;¦Apply migrations from code.
using Microsoft.Extensions.DependencyInjection;¦Create a scope outside a request.
namespace Defaults;¦Keep it with the other plumbing.
public static class Migrations¦Group the release command.
{¦Open the release command.
    public static async Task<bool> MigrateOnly<TDb>(this WebApplication app, string[] args) where TDb : DbContext¦Return true when the process should exit.
    {¦Open the command.
        if (!args.Contains("--migrate")) return false;¦Start normally without the flag.
        using var scope = app.Services.CreateScope();¦Create a lifetime for the context.
        await scope.ServiceProvider.GetRequiredService<TDb>().Database.MigrateAsync();¦Create the database if needed and apply pending migrations.
        return true;¦Tell the host to stop.
    }¦Finish the command.
}¦Close the release command.`,
'Explain what could go wrong if three copies of a service migrated at startup.','MigrateAsync needs the committed migration files.');
  for (const [name, context, path] of [['Identity','IdentityDb','services/Identity'],['Catalog','CatalogDb',api],['Orders','OrdersDb','services/Orders']])
    lesson('Support migration in '+name,path+'/Program.cs','Add one line before the web pipeline.',
`if (await app.MigrateOnly<${context}>(args)) return;¦Update only the ${name} database and exit when asked.`,
'Run dotnet build '+path+'.','Insert it after Build and before UseDefaults.',`app.UseDefaults<${context}>();`);
  lesson('Leave local files out of images','services/.dockerignore','Docker sends the whole folder to the build. Exclude output and local data first.',
`**/bin¦Leave out compiled Windows files.
**/obj¦Leave out intermediate files.
**/*.db*¦Never copy a local database into an image.`,
'The file is inside the services folder.','The name starts with a dot and has no extension.');
  lesson('Build one image per service','services/Dockerfile','Every service builds in the same way, so one file with a parameter is enough. Delivery keeps its own smaller file.',
`FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build¦Compile inside a clean Linux image.
ARG SERVICE¦Choose the project at build time.
WORKDIR /src¦Use a fixed source folder.
COPY . .¦Copy all services, because they share Defaults.
RUN dotnet publish "$SERVICE" -c Release -o /out¦Publish only the chosen service and its references.
FROM mcr.microsoft.com/dotnet/aspnet:10.0¦Continue in a smaller image without the compiler.
ARG SERVICE¦Repeat the parameter, because each stage starts empty.
ENV SERVICE=$SERVICE ASPNETCORE_HTTP_PORTS=8080¦Remember the name and listen on an unprivileged port.
RUN mkdir /data && chown app /data¦Prepare a folder for data that must survive.
WORKDIR /app¦Use a fixed application folder.
COPY --from=build /out ./¦Take only the published files.
USER app¦Run without root rights.
ENTRYPOINT ["sh", "-c", "exec dotnet \\"$SERVICE.dll\\" \\"$@\\"", "--"]¦Start the chosen service and pass on commands such as --migrate.`,
'Run docker build --build-arg SERVICE=Edge -t orderflow-edge services.','The build context is the services folder, not the repository root.');
  lesson('Describe the whole system','compose.yaml','Run every service and dependency on a private network. Only Edge and the test mailbox are reachable from your computer. This file uses RabbitMQ. Kafka needs extra listener settings inside a container network.',
`name: orderflow¦Group all containers under one project.
x-settings: &settings¦Define settings once and reuse them below.
  IdentityUrl: http://identity:8080¦Use service names as host names inside the network.
  DeliveryUrl: http://delivery:8080¦Tell Orders where pricing runs.
  Broker: Rabbit¦Select the RabbitMQ implementation.
  BrokerHost: broker¦Point it to the broker container.
services:¦List every process in the system.
  edge:¦Run the only public entry point.
    build: { context: services, args: { SERVICE: Edge } }¦Build Edge with the shared file.
    ports: ["127.0.0.1:5090:8080"]¦Publish it on the port Angular already uses.
    environment: { Services__identity: "http://identity:8080/", Services__catalog: "http://catalog:8080/", Services__orders: "http://orders:8080/" }¦Replace the loopback addresses in the route table.
    restart: on-failure¦Start again after a crash.
  identity:¦Run the account service.
    build: { context: services, args: { SERVICE: Identity } }¦Build Identity with the shared file.
    environment: { <<: *settings, SigningKeyPath: /data/signing.pem, ConnectionStrings__Identity: "${connection('identity')}" }¦Give it the signing key and its own database.
    volumes: ["identity:/data"]¦Keep the key, so replacing the container does not sign everyone out.
    restart: on-failure¦Start again after a crash.
  catalog:¦Run the product and stock service.
    build: { context: services, args: { SERVICE: Catalog } }¦Build Catalog with the shared file.
    environment: { <<: *settings, ConnectionStrings__Catalog: "${connection('catalog')}" }¦Give it only its own connection string.
    volumes: ["catalog:/data"]¦Keep its files separate from the other services.
    restart: on-failure¦Start again after a crash.
  orders:¦Run the order service.
    build: { context: services, args: { SERVICE: Orders } }¦Build Orders with the shared file.
    environment: { <<: *settings, RedisHost: cache, MailHost: mail, ReceiptStorage: "UseDevelopmentStorage=true;DevelopmentStorageProxyUri=http://blob", ConnectionStrings__Orders: "${connection('orders')}" }¦Connect it to the cache, mailbox, storage emulator and its own database.
    volumes: ["orders:/data"]¦Keep its files separate too.
    restart: on-failure¦Start again after a crash.
  delivery:¦Run the stateless pricing service.
    build: services/Delivery¦Use its own smaller Dockerfile.
    restart: on-failure¦Start again after a crash.
  broker: { image: "rabbitmq:4-alpine", hostname: broker, volumes: ["broker:/var/lib/rabbitmq"] }¦Keep queued events across restarts. The fixed host name lets RabbitMQ find its data again.
  cache: { image: "redis:7-alpine" }¦Run Redis without a volume, because losing it is harmless.
  blob: { image: "mcr.microsoft.com/azure-storage/azurite:3.35.0", volumes: ["blob:/data"] }¦Keep receipts in the storage emulator.
  mail: { image: "axllent/mailpit:v1.24", ports: ["127.0.0.1:8026:8025"] }¦Show captured email on port 8026, so it does not clash with your earlier container.
${database}volumes: { identity: , catalog: , orders: , broker: , blob: ${db === 'sqlite' ? '' : ', db: '}}¦Declare the named volumes. Removing one deletes that service's data.`,
'Run docker compose config -q and expect no output. Confirm that no service receives the connection string of another service.','Indentation matters in YAML. Line up the service names.'+(db === 'sqlite' ? '' : ' Set $env:DB_PASSWORD to a strong local password first.'));
  lesson('Release in the right order','release.ps1','Update the databases first, then replace the services. New code must never meet an old schema.',
`$ErrorActionPreference = 'Stop'¦Stop at the first failed step.
$PSNativeCommandUseErrorActionPreference = $true¦Treat a failing docker command as an error too.
docker compose build¦Build every image before changing anything that runs.
docker compose up -d --wait broker${db === 'sqlite' ? '' : ' db'}¦Start the dependencies that hold data.
foreach ($name in 'identity','catalog','orders') {¦Update one database at a time.
    docker compose run --rm $name --migrate¦Run the migration command in a temporary container.
}¦Finish the migrations.
docker compose up -d --wait¦Start or replace the services.
Write-Output 'Release complete'¦Report success only after every step.`,
'Read the script and say what happens if the Orders migration fails.','Run it from the repository root with Docker running.');
  lesson('Run the released system','','Stop start.ps1 first, because both use port 5090. The containers start with empty databases, so create a new manager.',
`./release.ps1¦Build, migrate and start the system.
$env:ORDERFLOW_SETUP = Read-Host -MaskInput 'Container warehouse password'¦Ask for a password for this environment.
try { docker compose run --rm -e ORDERFLOW_SETUP identity --setup-manager } finally { Remove-Item Env:ORDERFLOW_SETUP }¦Create the manager in the Identity container and forget the password.
docker compose stop catalog¦Rehearse an outage. Reserve an item in the browser and see it stay Placed.
docker compose start catalog¦Bring Catalog back and see the order become Pending.
docker compose down¦Stop everything and keep the data. Adding --volumes would delete it.
git add .github compose* release.ps1 ops services tests¦Stage the deployment files.
git commit -m "build: release every service with compose"¦Save the working checkpoint.`,
'Angular works without changes, because Edge kept its address.','Use docker compose logs with a service name to find a failure.');
  return tickets;
}
