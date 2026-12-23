import { backend } from './backend';
import { course, releases, type ProjectStack } from './course';
import { identity } from './identity';
import { orders } from './orders';
import { services } from './services';
import { events } from './events';
import { integrations } from './integrations';
import { cloud } from './cloud';
import { quality } from './quality';
import { deployment } from './deployment';
import { capstone } from './capstone';
import { sso } from './sso';
import { roadmap } from './roadmap';
import { identity as identityService } from './microservices/identity';
import { orders as ordersService } from './microservices/orders';
import { delivery as deliveryService } from './microservices/delivery';
import { events as serviceEvents } from './microservices/events';
import { integrations as serviceIntegrations } from './microservices/integrations';
import { quality as serviceQuality } from './microservices/quality';
import { deployment as serviceDeployment } from './microservices/deployment';
import { capstone as serviceCapstone } from './microservices/capstone';

const workshops = {
  modular: [identity, orders, services, events, integrations, cloud, quality, deployment, capstone, sso],
  services: [identityService, ordersService, deliveryService, serviceEvents, serviceIntegrations, cloud, serviceQuality, serviceDeployment, serviceCapstone, sso]
};
const serviceReleases: Record<number, string> = {
  2: 'Identity, Edge and Angular', 3: 'Orders service', 4: 'Delivery service', 5: 'Events and caching'
};
const serviceGoals: Record<number, string> = {
  2: 'Give accounts their own service and database. Sign sessions that every service can check, and route the browser through a YARP gateway.',
  3: 'Build an Orders service with its own database. Reserve stock in Catalog over HTTP, with safe retries and compensation.',
  4: 'Price shipping in a stateless service. Call it with a time limit and rehearse an outage.',
  5: 'Choose RabbitMQ or Kafka. Replace the stock call with events, an outbox and an inbox, and read order status through Redis.',
  8: 'Test the stock rules, trace requests across services and check every service from the outside.',
  9: 'Containerize every service, migrate each database before a release, and rehearse rollouts and rollbacks.',
  10: 'Add a Work service for ServiceDesk and WorkSphere with its own database and a React client. Finish an independent extension.'
};
const goals = [
  'Start with an empty directory. Build and commit a working catalog and Angular inventory screen.',
  'Introduce Clean Architecture, EF migrations and a full set of product operations.',
  'Secure the existing API with ASP.NET Core Identity, role policies, session cookies and a guarded Angular client.',
  'Reserve inventory, simulate payment, ship, cancel and return purchases across separate buyer and manager sessions.',
  'Extract delivery pricing, wire a bounded HTTP client and route the storefront through a YARP gateway.',
  'Choose RabbitMQ or Kafka. Persist events with the order, relay them to the broker and project state into Redis.',
  'Call a payment simulator, save receipts in Azurite, capture local email and deliver SignalR notifications.',
  'Implement one pricing rule for AWS Lambda and Azure Functions. Run the local contract tests without a cloud account.',
  'Add domain tests, permission regression checks, readiness probes, traces and metrics.',
  'Containerize delivery, compare blue and green slots, prepare pull request checks and rehearse a Kubernetes rollback.',
  'Apply the workflow to ServiceDesk and WorkSphere using React and TypeScript. Finish an independent extension.',
  'Let people sign in with Keycloak, Microsoft Entra ID or Google through OAuth 2.0 and OpenID Connect.'
];

export function curriculum(stack:ProjectStack) {
  const service = stack.architecture === 'services';
  let start = 0;
  let number = 0;
  return [roadmap(stack), backend(stack, stack.databaseProvider), ...workshops[stack.architecture].map(make=>make(course(stack)))]
    .map((items,i) => {
      const first = start;
      const tickets = items.map(t => {
        const ticket = {...t, start, number: ++number, sprint:i+1};
        start += t.lines.length;
        return ticket;
      });
      return { title:(service && serviceReleases[i]) || releases[i], goal:(service && serviceGoals[i]) || goals[i], version:i+1, tickets, first, end:start };
    });
}
