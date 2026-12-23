# Enterprise Builder V11

Open Enterprise Builder from Learn or the dashboard after signing in. Create a project and choose modular monolith or microservices, then Minimal API or controllers. The microservices path starts with one independently runnable catalog service.

## Upgrading

Stop the application and back up your source and SQLite data. Merge the archive at the repository root, preserving local edits. Rebuild and restart using your existing README deployment method. The normal application startup migration adds BuilderProjects with an account foreign key and index. No database replacement, reseeding or new InterviewForge dependencies are needed.

## First milestone

Use a separate empty folder for OrderFlow. The ten tickets use PowerShell 7, .NET 10 SDK, Git, Node 24 LTS with npm, and an editor. Package installation requires internet access. The local API listens on 5088 and the Angular development server on 4200. SQLite keeps this sprint independent of Docker and cloud accounts.

Mark a line done after typing it in the specified file or running the command. Confirm the acceptance check at the end of each ticket. The saved position is the next unfinished line. Select a previous ticket to review it without changing saved progress. Completion is self-reported. InterviewForge does not access local source or execute learner code.

The sprint ends with a read-only catalog screen, a PowerShell contract test and a local Git commit. Authentication for OrderFlow, additional services, brokers and cloud deployment are future material.

## Maintainer checks

Run dotnet test InterviewForge.sln and npm run build in frontend/interview-forge (after npm ci). From the repository root, node scripts/check-builder.mjs generates the four API variants in a fresh temporary directory, runs the lesson contract against each on port 5088 and scaffolds and builds the shared Angular screen. It prints the temporary directory for inspection. Keep published curriculum version 1 step order stable when adding later versions.
