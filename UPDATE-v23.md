# InterviewForge v23 update: real microservices in Enterprise Builder

## What changed

- **The Microservices choice now builds microservices.** From sprint 3, learners build separate Identity, Orders and Work services beside Catalog and Delivery. Each service that stores data has its own database, and the browser reaches them through one YARP gateway.
- **Events between services.** From sprint 6, Orders and Catalog exchange events through RabbitMQ or Kafka, with an outbox, duplicate protection and a dead-letter queue or topic.
- **Setup screen** lists the services and previews the roadmap of the chosen architecture.
- **Progress limits** are generated from the lessons into `builder-steps.json` and embedded in the API. After editing lessons, run `node scripts/check-series.mjs --write`. CI rejects a stale file.

The modular monolith lessons are unchanged. There is no database migration.

## Existing projects

- **Modular monolith:** saved progress still applies.
- **Microservices, sprint 1 or 2:** saved progress still applies.
- **Microservices, sprint 3 or later:** the lessons are different now. Delete the project in Enterprise Builder and start it again. Deleting it does not touch source code on the learner's computer.

## Learner requirements

The microservices path needs Docker Desktop from sprint 6. RabbitMQ, Kafka, Redis and the storage and mail emulators run in local containers.

## Upgrade steps

1. Install v22 first if you have not already, and back up `./data`.
2. Copy the files listed in `CHANGED-FILES-v23.txt` over your tree. Keep your own `.env`.
3. Run `docker compose build && docker compose up -d`.
