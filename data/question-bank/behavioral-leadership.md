# TOPIC --- Ownership, Failure and Judgement
**topic_id:** `bhv-ownership`
**priority:** `Core`

## bhv-ownership-001 --- Tell me about a time you failed.

**question_id:** `bhv-ownership-001`\
**topic_id:** `bhv-ownership`\
**difficulty:** `Senior`\
**question_type:** `Behavioral`

**Question**

Tell me about a time you failed.

**Answer**

**What they are testing:** whether you own mistakes, and whether the lesson changed how you work.

**How to build the answer**

- Pick a real failure with real consequences, where **your** decision was part of the cause. "I worked too hard" is not a failure.
- Spend about 20% on what went wrong, 50% on what you did next and 30% on what is different today.
- Finish with evidence that the lesson stuck: a later situation where you behaved differently.

**Red flags:** blaming others, choosing a trivial mistake, or telling a story with no change at the end.

**Real-world example** — an outline to adapt with your own facts.

```prose
Situation: I led the move of our invoicing module to a new API. I estimated six weeks.

Task: I owned the plan and the cutover.

Action: I assumed the old system's rounding rules matched the spec and did not verify them. In parallel running, 3% of invoices differed by a cent or more. I told the product owner the same day, delayed the cutover and wrote characterization tests over 12 months of real invoices to expose every undocumented rule.

Result: We launched three weeks late, with zero invoice corrections afterwards.

Lesson: I now compare old and new output on production data in week one, not at the end. On the next migration that caught two hidden rules before we had estimated anything.
```

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `failure, accountability, learning, STAR`

**Follow-ups:**

-   What would you do differently if you started that project today?
-   How did you tell your manager or the customer?
-   How did the failure affect the rest of the team?

## bhv-ownership-002 --- Tell me about a time you missed a deadline, or realised you were going to.

**question_id:** `bhv-ownership-002`\
**topic_id:** `bhv-ownership`\
**difficulty:** `Senior`\
**question_type:** `Behavioral`

**Question**

Tell me about a time you missed a deadline, or realised you were going to.

**Answer**

**What they are testing:** how early you raise bad news, and whether you bring options along with it.

**How to build the answer**

- Say **when** you knew, and how quickly you told someone. Early warning is the heart of this answer.
- Present the choice you offered: cut scope, move the date or accept more risk, with your recommendation.
- Explain the cause honestly (unknown dependency, optimistic estimate, unplanned support work) and what you changed in planning.

**Red flags:** surprising people on the due date, heroic overtime as the only fix, or hiding behind "the estimate was not mine".

**Real-world example** — an outline, plus the kind of message that earns trust.

```prose
Story: Two weeks into a five-week build, the partner's sandbox was still unavailable. I worked out that integration testing could not finish in time and raised it that day.

Message: "We are at risk of missing 14 March. Cause: partner sandbox access is 10 days late.
  Option A: ship on the 14th with manual upload, automate two weeks later.
  Option B: move the date to 28 March and ship it complete.
  I recommend A, because customers get the main benefit on time. I need a decision by Friday."

Result: We shipped option A on the date, and the automation 12 days later.

Change: External access is now a listed dependency with an owner and a date before we commit.
```

**Official documentation**

- [Retrospectives](https://www.atlassian.com/team-playbook/plays/retrospective)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `deadline, communication, scope, risk, estimation`

**Follow-ups:**

-   How do you estimate work that contains unknowns?
-   When would you choose to move the date rather than cut scope?
-   What do you do if the deadline is fixed by law or contract?

## bhv-ownership-003 --- Describe a decision you had to make without enough information.

**question_id:** `bhv-ownership-003`\
**topic_id:** `bhv-ownership`\
**difficulty:** `Senior / Lead`\
**question_type:** `Behavioral`

**Question**

Describe a decision you had to make without enough information.

**Answer**

**What they are testing:** judgement under uncertainty. They want to see neither paralysis nor guessing.

**How to build the answer**

- State what you did not know, and why waiting had a cost.
- Classify the decision. A **reversible** one should be made quickly and corrected later. An **expensive-to-reverse** one deserves a spike, a prototype or a second opinion.
- Name the cheapest experiment you ran to remove the biggest unknown.
- Say what signal would have made you change course, and who was watching it.

**Red flags:** "I went with my gut", or a story where you waited until someone else decided.

**Real-world example** — choosing a message broker before the traffic was known.

```prose
Unknown: Expected event volume: product said "somewhere between 50 and 5,000 per second".

Cost: Three teams were blocked until we picked a broker.

Reasoning: The expensive part to reverse was our message contracts, not the broker itself.

Action: I put publishing behind a small interface, agreed versioned contracts, and ran a two-day load test of the managed service we already operated. It held 8,000/s.

Guardrail: Alert at 60% of tested throughput, with a review date three months later.

Result: Teams were unblocked in a week. Real traffic settled near 400/s, so no change was needed.
```

**Official documentation**

- [DACI decision framework](https://www.atlassian.com/team-playbook/plays/daci)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `ambiguity, decision making, reversible decisions, risk, spike`

**Follow-ups:**

-   How do you decide whether a decision is reversible?
-   Tell me about a time the decision turned out to be wrong.
-   How do you record assumptions so others can challenge them later?

## bhv-ownership-004 --- Tell me about a technical decision you made that you later realised was wrong.

**question_id:** `bhv-ownership-004`\
**topic_id:** `bhv-ownership`\
**difficulty:** `Senior / Lead`\
**question_type:** `Behavioral`

**Question**

Tell me about a technical decision you made that you later realised was wrong.

**Answer**

**What they are testing:** intellectual honesty, and whether you can drop your own idea when the evidence changes.

**How to build the answer**

- Explain why the choice was **reasonable at the time**, then what evidence contradicted it.
- Show that you raised it yourself instead of waiting to be caught.
- Describe how you reversed it safely, and what it cost.
- Close with how you now test that kind of assumption earlier.

**Red flags:** a decision that was "wrong" only because other people failed to follow it, or a long defence of the original choice.

**Real-world example** — splitting out a service too early.

```prose
Decision: I split pricing into its own service because we expected a separate team to own it.

Reality: The team never formed. Every pricing change needed two pull requests, two deployments and a contract change. Lead time for pricing work went from 2 days to 6.

Action: I brought those numbers to our design review and said my call had been wrong. We folded pricing back in as a module with the same interface, behind a flag, over two sprints.

Result: Lead time returned to 2 days, and p95 latency dropped because a network hop went away.

Lesson: I now write an "extract when..." condition in the decision record and wait for it.
```

**Official documentation**

- [Retrospectives](https://www.atlassian.com/team-playbook/plays/retrospective)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `technical decision, humility, sunk cost, ADR, reversal`

**Follow-ups:**

-   How did your team react when you said you were wrong?
-   How do you avoid sunk-cost thinking in architecture?
-   What makes a decision record useful a year later?

## bhv-ownership-005 --- Tell me about critical feedback you received and what you did with it.

**question_id:** `bhv-ownership-005`\
**topic_id:** `bhv-ownership`\
**difficulty:** `Mid`\
**question_type:** `Behavioral`

**Question**

Tell me about critical feedback you received and what you did with it.

**Answer**

**What they are testing:** self-awareness and coachability, which suggest how you will behave after being hired.

**How to build the answer**

- Choose feedback that was **fair and slightly uncomfortable**, such as communication, delegation or review style.
- Admit your first reaction briefly. It makes the story believable.
- Describe a specific habit you changed, not just "I improved".
- Show how you checked that it worked, ideally by going back to the person who gave the feedback.

**Red flags:** disguised praise ("I care too much about quality"), arguing that the feedback was unfair, or no follow-up.

**Real-world example** — feedback about code review tone.

```prose
Feedback: My lead told me newer developers dreaded my reviews: 30 comments, no priorities.

Reaction: I was defensive at first, because each comment was technically correct.

Action: I reread my last ten reviews and saw that most comments were about style. I moved style rules into the formatter and analyzers, started labelling comments "blocking", "suggestion" or "question", and offered a call when there were more than five.

Check: After six weeks I asked two of those developers directly. Both said reviews were now useful, and average time to merge had dropped from three days to one and a half.
```

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `feedback, growth, self-awareness, communication`

**Follow-ups:**

-   What feedback have you received more than once?
-   How do you ask for feedback when nobody offers it?
-   Tell me about feedback you disagreed with.

## bhv-ownership-006 --- Tell me about a time you improved something nobody asked you to fix.

**question_id:** `bhv-ownership-006`\
**topic_id:** `bhv-ownership`\
**difficulty:** `Mid`\
**question_type:** `Behavioral`

**Question**

Tell me about a time you improved something nobody asked you to fix.

**Answer**

**What they are testing:** initiative with judgement. The best stories combine a problem you noticed, evidence that it mattered, and agreement before you spent much time on it.

**How to build the answer**

- Quantify the pain first: minutes lost, incidents, support tickets.
- Show that you checked with someone and did not neglect your committed work.
- Start small, prove it, then spread it.
- Explain how it kept working after you moved on.

**Red flags:** an unrequested rewrite, secret work that surprised your team, or an improvement only you could maintain.

**Real-world example** — a slow build that everyone had accepted.

```prose
Noticed: Our CI build took 34 minutes, so people batched changes into large pull requests.

Evidence: I took one week of build logs. 40% of the time went on restoring packages and on integration tests that ran one after another.

Agreement: I showed my lead the numbers and asked for two days.

Action: Cached packages, split tests into parallel jobs, quarantined two flaky tests with tickets.

Result: 34 minutes became 11. Median pull request size fell by about a third.

Handover: The pipeline is documented, and a weekly check warns if it goes over 15 minutes.
```

**Official documentation**

- [Retrospectives](https://www.atlassian.com/team-playbook/plays/retrospective)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `initiative, ownership, developer experience, impact`

**Follow-ups:**

-   How do you decide that an improvement is worth doing?
-   What do you do if your manager says no?
-   How do you keep side improvements from delaying your main work?


## bhv-ownership-incident-01 --- A customer incident has no handoff owner

**question_id:** `bhv-ownership-incident-01`\
**topic_id:** `bhv-ownership`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A customer incident has no handoff owner. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
ticket.close("sent to vendor")
```

**Answer**

**What happens.** The ticket was closed with "sent to vendor", but the customer is still affected. Escalating to a vendor transfers the technical work, not the responsibility, so nobody is now tracking the impact or updating the customer, and the incident looks resolved in every report.

**What to do first.** Reopen it and name one internal incident owner (you, until handed over explicitly). Tell the customer and support what is known, what the workaround is and when the next update will come, then keep to that schedule. Track the vendor ticket number, chase the vendor on a set cadence, and escalate through the account manager if it stalls.

**Show the outcome.** Close only when the customer confirms it works and monitoring shows the service healthy. Then run a short review: why the ticket could be closed with impact remaining, and change the process, for example a required "customer verified" field or a rule that vendor escalations stay open. A good answer gives a concrete timeline and who was told at each step.

**Real-world example** — corrected fragment

```text
if customer_verified and healthy: ticket.close()
```

**Regression check** — Simulate an unavailable vendor and identify the next escalation. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `Ownership, Failure and Judgement, scenario, handoff, owner`

**Follow-ups:**

- What changes if the vendor misses the response deadline?
- Which outcome would you revisit with the team a week later?

# TOPIC --- Conflict, Influence and Stakeholders
**topic_id:** `bhv-conflict`
**priority:** `Core`

## bhv-conflict-001 --- Tell me about a conflict with a teammate and how you resolved it.

**question_id:** `bhv-conflict-001`\
**topic_id:** `bhv-conflict`\
**difficulty:** `Senior`\
**question_type:** `Behavioral`

**Question**

Tell me about a conflict with a teammate and how you resolved it.

**Answer**

**What they are testing:** whether you can separate the person from the problem and repair a working relationship.

**How to build the answer**

- Choose a conflict about work, with a capable person who had a legitimate view.
- Describe **their** position fairly, in words they would agree with.
- Show that you talked privately and early, and asked before you argued.
- End with both the decision and the state of the relationship afterwards.

**Red flags:** "I have never had a conflict", winning by escalation, or describing the other person as difficult.

**Real-world example** — a disagreement about testing standards.

```prose
Conflict: A colleague merged features with few tests. I kept blocking the pull requests, and our comments became short and cold.

Action: I stopped commenting and asked for a 20-minute call. My first question was "what makes tests hard here?" They were covering two products, and our test setup took 15 minutes to run locally. My standard was fine; the cost of meeting it was not.

Agreement: I built shared fixtures that cut local runs to 2 minutes. We agreed that tests are required for pricing and permissions, and optional for admin screens.

Result: Review cycles fell from about four rounds to two, and we later presented the fixtures to the other teams together.
```

**Official documentation**

- [Working agreements](https://www.atlassian.com/team-playbook/plays/working-agreements)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `conflict, collaboration, empathy, communication`

**Follow-ups:**

-   What would the other person say about how you handled it?
-   When would you involve a manager?
-   What if the two of you had not reached agreement?

## bhv-conflict-002 --- How have you influenced a decision without having authority over the people involved?

**question_id:** `bhv-conflict-002`\
**topic_id:** `bhv-conflict`\
**difficulty:** `Senior / Lead`\
**question_type:** `Behavioral`

**Question**

How have you influenced a decision without having authority over the people involved?

**Answer**

**What they are testing:** a core skill of senior and lead engineers: getting other teams to move when you cannot tell them to.

**How to build the answer**

- Explain what each group cared about, because each one needs a different reason to agree.
- Talk to key people **one to one** before the big meeting, so objections surface early.
- Lower the cost of saying yes: a working example, a migration script, an offer to do the first one yourself.
- Give credit to the teams that adopted it.

**Red flags:** "I convinced them because I was right", or using a senior leader's name as the only lever.

**Real-world example** — getting five teams to propagate trace ids.

```prose
Goal: Incidents took hours because logs from five teams' services could not be joined.

Obstacle: No team had it on their roadmap, and I managed none of them.

Action:
  1. Took one painful incident and showed that 2 of its 3 hours went on matching logs.
  2. Asked each lead what would stop them. The answer was time, not disagreement.
  3. Built a NuGet package that needed two lines in Program.cs, and opened the pull request for the first two teams myself.
  4. Posted a dashboard showing which services could be traced end to end.

Result: All five teams adopted it in seven weeks. The next cross-service incident was located in 20 minutes, and one team extended the package to our message consumers.
```

**Official documentation**

- [DACI decision framework](https://www.atlassian.com/team-playbook/plays/daci)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `influence, stakeholders, cross-team, adoption, trust`

**Follow-ups:**

-   What did you do about the team that resisted longest?
-   How do you keep momentum once the excitement fades?
-   When is it right to escalate instead of persuading?

## bhv-conflict-003 --- Tell me about a time you pushed back on a product requirement.

**question_id:** `bhv-conflict-003`\
**topic_id:** `bhv-conflict`\
**difficulty:** `Senior`\
**question_type:** `Behavioral`

**Question**

Tell me about a time you pushed back on a product requirement.

**Answer**

**What they are testing:** whether you protect the outcome, rather than just saying no or just doing what you are told.

**How to build the answer**

- Start with the **goal** behind the request. Ask "what problem does this solve?" before you object.
- Put the objection in business terms: cost, delay, risk, support load.
- Offer an alternative that reaches most of the value for a fraction of the effort.
- Say what you would have done if they had still wanted the original.

**Red flags:** "it was technically impossible" when it was really expensive, or going over the product owner's head.

**Real-world example** — a request for real-time reporting.

```prose
Request: "Dashboards must update in real time." My estimate was 8 to 10 weeks.

Question: I asked who uses them and when. Managers open them at 8:30 and before a weekly meeting.

Pushback: "Real time costs about nine weeks and a streaming pipeline to operate. Refreshing every five minutes costs four days. Would anyone act differently on newer data?"

Alternative: Five-minute refresh, a visible "last updated" time and a manual refresh button.

Result: Accepted, and shipped within the sprint. Usage data showed that 90% of views came before 9:30. Nobody asked for real time again.
```

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `pushback, product, trade-offs, scope, customer value`

**Follow-ups:**

-   What if the product owner had insisted?
-   How do you tell an expensive requirement from a bad one?
-   Tell me about a time pushing back was a mistake.

## bhv-conflict-004 --- How do you handle a stakeholder whose requirements keep changing?

**question_id:** `bhv-conflict-004`\
**topic_id:** `bhv-conflict`\
**difficulty:** `Senior`\
**question_type:** `Behavioral`

**Question**

How do you handle a stakeholder whose requirements keep changing?

**Answer**

**What they are testing:** calm structure. Change is normal, so the question is whether its cost is visible.

**How to build the answer**

- Find out **why** it keeps changing. Common reasons: the real decision maker is not in the room, the goal was never written down, or people only react once they see something working.
- Shorten the feedback loop: show a click-through or a thin slice every week.
- Make trade-offs explicit. New work goes in and something else comes out, and the stakeholder chooses which.
- Keep a short decision log so the same question is not reopened each week.

**Red flags:** complaining about the stakeholder, silently absorbing every change, or hiding behind a signed specification.

**Real-world example** — an approval workflow that changed every week.

```prose
Pattern: Four changes in four weeks to one approval workflow.

Cause: Our contact was passing on opinions from three regional managers who had never met to agree on the rules.

Action: I ran one 45-minute session with all three and a clickable prototype. We listed nine rules and found that only two really differed by region, so those became configuration. After that, every new request got one question: "which item in this sprint moves out?"

Result: Two changes in the next two months, both handled by configuration without a release.
```

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `requirements, change management, prioritisation, stakeholders, agile`

**Follow-ups:**

-   How do you write requirements so that ambiguity shows up early?
-   When do you make something configurable, and when do you refuse?
-   How do you protect the team's morale during constant change?

## bhv-conflict-005 --- A code review discussion has become heated. What do you do?

**question_id:** `bhv-conflict-005`\
**topic_id:** `bhv-conflict`\
**difficulty:** `Mid`\
**question_type:** `Behavioral / Situational`

**Question**

A code review discussion has become heated. What do you do?

**Answer**

**What they are testing:** whether you can lower the temperature and still reach a good technical result.

**How to build the answer**

- Move from text to a conversation after about two rounds. Tone gets lost in comments.
- Sort the disagreement: is it a **defect**, a **team standard** or a **preference**? Only the first two should block a merge.
- If it is a preference, the author decides. If it is a standard nobody has written down, agree on it separately and automate it.
- Write the outcome back in the pull request so others can learn from it.

**Red flags:** appealing to seniority, merging over an unresolved objection, or letting the request sit for a week.

**Real-world example** — a dispute over exceptions versus result types.

```prose
Thread: 23 comments on whether validation should throw or return a Result type.

Me: "We both want callers to handle failures. Can we take 15 minutes on a call?"

On call: We found it was not a defect in this change. It was a standard we had never written.

Now: The change merged using the style already present in that module.

Later: I wrote a one-page proposal, and the team chose Result for expected failures and exceptions for unexpected ones. We added two examples to the repository guide.

Comment: "Summary of our call: merging as is. The general rule is in the new guide, section 4."
```

**Official documentation**

- [Code review guidance](https://google.github.io/eng-practices/review/reviewer/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `code review, conflict, standards, de-escalation`

**Follow-ups:**

-   Which review comments should block a merge?
-   How would you handle it if you were the one being too harsh?
-   How do you review code written by someone more senior than you?

## bhv-conflict-006 --- Tell me about working in a team spread across time zones.

**question_id:** `bhv-conflict-006`\
**topic_id:** `bhv-conflict`\
**difficulty:** `Mid`\
**question_type:** `Behavioral`

**Question**

Tell me about working in a team spread across time zones.

**Answer**

**What they are testing:** whether work keeps moving when people are not online together.

**How to build the answer**

- Name the overlap you had and what you reserved it for: decisions and unblocking, not status updates.
- Show written habits: decisions in documents, pull requests that explain themselves, questions with enough context to be answered in one reply.
- Mention fairness, such as rotating inconvenient meeting times.
- Give an example of something going wrong because of distance, and the fix.

**Red flags:** "we just had a lot of meetings", or expecting the other location to always adjust.

**Real-world example** — two hours of overlap between two offices.

```prose
Problem: With 2 hours of overlap, one unclear question cost a whole day. Reviews took 2.5 days.

Changes:
  - Status moved into a written daily note. Overlap time was kept for blockers only.
  - Question template: context, what I tried, options, my default if I hear nothing.
  - Each pull request had a reviewer in both locations, so one was usually online.
  - The weekly planning call alternated between an early slot and a late slot.

Result: Review time fell to under a day. "Default if I hear nothing" unblocked most questions without waiting, and no default we applied had to be rolled back.
```

**Official documentation**

- [Working agreements](https://www.atlassian.com/team-playbook/plays/working-agreements)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `remote work, async communication, time zones, documentation, handover`

**Follow-ups:**

-   What belongs in a meeting, and what belongs in a document?
-   How do you build trust with people you have never met?
-   How do you run an incident that crosses a shift change?


## bhv-conflict-incident-01 --- Two engineers disagree on a caching rewrite

**question_id:** `bhv-conflict-incident-01`\
**topic_id:** `bhv-conflict`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Two engineers disagree on a caching rewrite. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
choose(fastest_demo)
```

**Answer**

**What happens.** Two engineers disagree, and the decision is about to be made on whoever has the fastest demo. A demo on warm data hides the hard parts of caching: invalidation, stale reads after writes, memory use and behaviour on a cold start or failover. The losing engineer feels overruled rather than convinced.

**What to do first.** Turn the opinion into criteria both agree on *before* testing: for example p95 latency under 200 ms, zero stale reads after a write in the consistency test, memory under budget and an acceptable rollback path. Then run both options against the same recorded production traffic and the same failure scenarios.

**Show the outcome.** Share the results with both engineers and the people who own the service, decide against the agreed criteria, and record the decision and its reasoning in an ADR. Give the other engineer real credit for the risks they raised. If the data is close, choose the simpler option. In an interview, describe how you kept the relationship intact as well as which option won.

**Real-world example** — corrected fragment

```text
eligible = p95_ms < 200 and stale_reads == 0
```

**Regression check** — Replay updates during reads and discuss the trade-off if neither option qualifies. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Working agreements](https://www.atlassian.com/team-playbook/plays/working-agreements)

**Keywords:** `Conflict, Influence and Stakeholders, scenario, caching, rewrite`

**Follow-ups:**

- What changes if one design wins on latency but doubles cloud costs?
- Which outcome would you revisit with the team a week later?

# TOPIC --- Leading People, Hiring and Delegation
**topic_id:** `bhv-leading`
**priority:** `Strong`

## bhv-leading-001 --- Tell me about someone you helped grow.

**question_id:** `bhv-leading-001`\
**topic_id:** `bhv-leading`\
**difficulty:** `Senior / Lead`\
**question_type:** `Behavioral`

**Question**

Tell me about someone you helped grow.

**Answer**

**What they are testing:** whether you make other people better on purpose, rather than by accident.

**How to build the answer**

- Describe where the person started, and the goal **they** wanted.
- Show a progression: you do it and they watch, you do it together, they do it with support, they own it.
- Mention one moment when you let them struggle safely instead of taking over.
- Measure the result through what they can now do without you.

**Red flags:** a story that is mostly about how much you know, or one where they still depend on you.

**Real-world example** — helping a mid-level developer own a service.

```prose
Start: Strong coder, quiet in design discussions, and wanted to reach senior level.

Plan: We picked one gap: leading a design from problem to production.

Month 1: I wrote a design document while they questioned every decision.

Month 2: They wrote the next one. I only asked questions and did not edit it.

Month 3: They presented to the other teams. A reviewer found a real gap in the retry logic. I stayed silent, and they handled it and revised the design.

Result: They ran the launch and the on-call handover. Two months later they mentored a new starter on the same process, and they were promoted in the next cycle.
```

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `mentoring, coaching, growth, delegation, promotion`

**Follow-ups:**

-   How do you mentor someone who does not want to be mentored?
-   How do you balance mentoring with your own delivery?
-   What did you learn from the person you mentored?

## bhv-leading-002 --- You are interviewing a candidate. How do you evaluate them fairly?

**question_id:** `bhv-leading-002`\
**topic_id:** `bhv-leading`\
**difficulty:** `Senior / Lead`\
**question_type:** `Behavioral / Situational`

**Question**

You are interviewing a candidate. How do you evaluate them fairly?

**Answer**

**What they are testing:** whether you can be trusted to protect the hiring bar without relying on instinct.

**How to build the answer**

- Define the skills, and the **evidence** for each level, before meeting anyone.
- Ask every candidate the same core questions, and go deeper with follow-ups.
- Write notes with facts ("found the race condition after one hint"), not impressions ("seemed smart").
- Submit your score **before** reading other interviewers' feedback, so you do not anchor on it.
- Treat the candidate well. People you reject are also future customers and colleagues.

**Red flags:** trick questions, "culture fit" without a definition, or hiring people who resemble you.

**Real-world example** — part of a scoring rubric for a debugging exercise.

```prose
Skill: diagnosing a slow endpoint (30 minutes, same code for everyone)

1: Changes code at random and has no hypothesis

2: Finds the cause when guided step by step

3: Forms a hypothesis, checks it with the data provided and fixes the N+1 query <- mid level

4: Also explains how to prove the fix and how to stop it coming back <- senior

5: Also prioritises: says what to ship tonight and what to schedule <- lead

Evidence: "Asked for query counts before reading the code. Suggested a projection, then a test asserting the number of queries. Needed no hints." Score: 4
```

**Official documentation**

- [Structured interviews](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `hiring, interviewing, bias, rubric, calibration`

**Follow-ups:**

-   What do you do when interviewers disagree strongly?
-   How do you assess someone who is very nervous?
-   Tell me about a hiring decision you got wrong.

## bhv-leading-003 --- How do you onboard a new developer so they become productive quickly?

**question_id:** `bhv-leading-003`\
**topic_id:** `bhv-leading`\
**difficulty:** `Senior`\
**question_type:** `Behavioral / Situational`

**Question**

How do you onboard a new developer so they become productive quickly?

**Answer**

**What they are testing:** whether you think about systems and people together.

**How to build the answer**

- Aim for a small **production change in the first week**. It proves that access, build, review and deployment all work.
- Give context before detail: who the users are, how the company makes money, then the architecture.
- Assign a buddy and schedule time for questions, so asking never feels like an interruption.
- Ask the newcomer to fix the documentation as they go. They are the best person to see the gaps.
- Agree on expectations for 30, 60 and 90 days.

**Red flags:** "read the wiki", assigning the bug nobody wants, or no check-in for a month.

**Real-world example** — a first-month plan.

```prose
Before day 1: Accounts, laptop and repository access ready. One good first task chosen.

Day 1: Product demo from a user's view. Run the app locally: one command, under 30 minutes.

Day 2-5: Pair on a small change, then ship it. Fix one wrong line in the setup guide.

Week 2: Own a small ticket from start to finish. Shadow a support or on-call session.

Week 3-4: Own a feature slice and join design review. Draw the architecture back to the team.

Check-ins: 10 minutes daily in week 1, then weekly: "What was confusing? What slowed you down?"

Measure: Time to first merged change, and setup problems found per new starter.
```

**Official documentation**

- [Working agreements](https://www.atlassian.com/team-playbook/plays/working-agreements)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `onboarding, documentation, buddy, first week, developer experience`

**Follow-ups:**

-   How does this change for a senior hire?
-   How do you onboard someone who is fully remote?
-   What do you do if someone is still struggling after 60 days?

## bhv-leading-004 --- How do you decide what to delegate, and how do you avoid micromanaging?

**question_id:** `bhv-leading-004`\
**topic_id:** `bhv-leading`\
**difficulty:** `Senior / Lead`\
**question_type:** `Behavioral`

**Question**

How do you decide what to delegate, and how do you avoid micromanaging?

**Answer**

**What they are testing:** the move from strong individual contributor to lead.

**How to build the answer**

- Delegate **outcomes** rather than steps: the goal, the constraints, and how you will both know it is done.
- Match freedom to risk and experience. A reversible task for an experienced person needs almost no checkpoints.
- Agree checkpoints at the start, so asking for progress is expected and never feels like a surprise inspection.
- Keep the work only you can do, and give away some interesting work, not just chores.
- Accept a different solution from your own when it meets the goal.

**Red flags:** rewriting people's work, delegating responsibility without authority, or disappearing until the deadline.

**Real-world example** — handing over a migration.

```prose
Delegated: "Move file storage to blob storage by the end of May."

Constraints: No downtime over 5 minutes, rollback possible for 14 days, monthly cost under budget.

Authority: You choose the design and the order. You can ask the platform team for time directly.

Checkpoints: Design on the 5th, first 1% of traffic on the 15th. Otherwise I only need to hear about risks to the date, the data or the cost.

What I did: At the design review I would have used a queue, and they chose a scheduled copy job. It met every constraint and was simpler, so I said so and left it alone.

Result: Finished a week early. They now lead our storage work.
```

**Official documentation**

- [DACI decision framework](https://www.atlassian.com/team-playbook/plays/daci)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `delegation, trust, micromanagement, leadership, risk`

**Follow-ups:**

-   What do you never delegate?
-   A delegated task is going badly. When do you step in?
-   How do you delegate to someone with more experience than you?

## bhv-leading-005 --- How did you keep a team motivated through a difficult period?

**question_id:** `bhv-leading-005`\
**topic_id:** `bhv-leading`\
**difficulty:** `Senior / Lead`\
**question_type:** `Behavioral`

**Question**

How did you keep a team motivated through a difficult period?

**Answer**

**What they are testing:** steadiness and honesty when things are hard: layoffs, a cancelled project, a long run of incidents.

**How to build the answer**

- Be specific about what made it difficult, and how you noticed the effect on people.
- Say what you told the team, including **what you did not know**. Honesty builds more trust than optimism.
- Reduce the load: stop work that no longer matters, and protect time to recover.
- Create visible progress, because small finished things restore energy.

**Red flags:** pizza and slogans, pretending all was well, or talking only about your own stress.

**Real-world example** — after a cancelled project.

```prose
Situation: Nine months of work was cancelled after a change in strategy. Two people went quiet in meetings, and one told me they were looking elsewhere.

Action:
  - Told the team the same day: the reason, what was decided and what was still open.
  - Met everyone individually and asked what they wanted from the next six months.
  - Listed what we could reuse. The import engine became a feature in another product.
  - Cancelled two recurring meetings and chose a two-week project with a visible result.

Result: We shipped that project to customers in 15 days. Nobody left in the following year, and the person who had been looking chose to lead the import feature.
```

**Official documentation**

- [Retrospectives](https://www.atlassian.com/team-playbook/plays/retrospective)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `motivation, morale, change, transparency, burnout`

**Follow-ups:**

-   How do you notice burnout before someone tells you?
-   What can you say when you are not allowed to share everything?
-   How do you look after yourself in that situation?

## bhv-leading-006 --- Three teams need your team's help this sprint and you can serve one. What do you do?

**question_id:** `bhv-leading-006`\
**topic_id:** `bhv-leading`\
**difficulty:** `Senior / Lead`\
**question_type:** `Behavioral / Situational`

**Question**

Three teams need your team's help this sprint and you can serve one. What do you do?

**Answer**

**What they are testing:** transparent prioritisation, and saying no without burning bridges.

**How to build the answer**

- Understand each request: what happens if it waits two weeks, who is affected, and is the deadline real?
- Compare them on the **same scale**, such as cost of delay against effort.
- Look for cheaper help: documentation, an hour of pairing, or letting them make the change with your review.
- If the choice is really between business goals, take the comparison and your recommendation to whoever owns those goals.
- Tell the teams you cannot help quickly, with the reason and a date.

**Red flags:** helping whoever shouts loudest, promising all three, or escalating with no recommendation.

**Real-world example** — the comparison I would share.

| Request | If it waits 2 weeks | Effort | Decision |
|---|---|---|---|
| A: tax rule change | Legal deadline, fines | 6 days | Do it this sprint |
| B: new export for sales | One deal slips by a month | 5 days | Next sprint, date confirmed |
| C: faster search for support | About 2 hours lost per week | 4 days | They build it, we review |

```prose
Message to B: "We are doing the tax change first because of a legal date on the 30th. Yours starts on the 2nd and I have reserved the time. If the customer needs something sooner, we can give them a one-off file on Thursday. Would that keep the deal moving?"
```

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `prioritisation, stakeholders, trade-offs, cost of delay, communication`

**Follow-ups:**

-   What if two requests have equal value?
-   How do you handle a team that goes around you to your manager?
-   How do you stop this from happening every sprint?


## bhv-leading-incident-01 --- A junior developer waits days for review

**question_id:** `bhv-leading-incident-01`\
**topic_id:** `bhv-leading`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A junior developer waits days for review. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
assign(all_changes,lead)
```

**Answer**

**What happens.** All changes are assigned to the lead, so the lead is a bottleneck. The junior developer waits days, loses context, batches up bigger PRs (which are even slower to review) and learns only from written comments long after the fact. The lead also becomes the only person who understands the codebase.

**What to do first.** Talk to the junior developer about what is blocking them, then change the system. Rotate routine reviews across the team, agree a review turnaround target (for example within one working day), and keep PRs small. Pair live on high-risk or unfamiliar changes, which teaches far more than comments.

**Show the outcome.** Track review wait time and PR size before and after, and check in after a few weeks with the junior developer and the team. A strong answer mentions growing other reviewers so the lead isn't needed for everything, and keeping the lead on only the risky areas (security, data migrations) without becoming the default.

**Real-world example** — corrected fragment

```text
reviewer = rotation.next_available()
```

**Regression check** — Compare review wait and escaped defects over two iterations. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)

**Keywords:** `Leading People, Hiring and Delegation, scenario, days, review`

**Follow-ups:**

- What changes if the only specialist is on leave?
- Which outcome would you revisit with the team a week later?

# TOPIC --- Career Story, Salary and Closing Questions
**topic_id:** `bhv-career`
**priority:** `Core`

## bhv-career-001 --- Tell me about yourself.

**question_id:** `bhv-career-001`\
**topic_id:** `bhv-career`\
**difficulty:** `Mid`\
**question_type:** `Behavioral`

**Question**

Tell me about yourself.

**Answer**

**What they are testing:** whether you can summarise and choose what is relevant. Your answer also steers the rest of the interview, because people ask about what you mention.

**How to build the answer:** about 90 seconds, in three parts.

1. **Present:** your role, the kind of system you work on, and its scale.
2. **Past:** one or two steps that explain how you got here, each with a result.
3. **Future:** why this role is the logical next step.

Mention two topics you would **love** to be asked about, and leave out anything you cannot discuss in depth.

**Red flags:** reciting the whole resume, personal history, or going past two minutes.

**Real-world example** — a pitch for a senior .NET role.

```prose
Present: "I'm a senior .NET developer on a claims platform used by about 4,000 case workers. I own the document service: ASP.NET Core, SQL Server and Azure Service Bus.

Past: I started on a Web Forms product, where I learned how legacy systems really behave, and then led its move to ASP.NET Core. We did it module by module and went from monthly to weekly releases. For the last two years I have focused on reliability, and we cut failed document jobs from around 2% to under 0.1%.

Future: I'm looking for a role where I can do that on a larger scale and influence design across teams. That is why your platform team caught my attention."

Hooks planted: the gradual migration, and the reliability work.
```

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `introduction, pitch, career story, relevance`

**Follow-ups:**

-   What are you most proud of in that story?
-   Why did you move from one role to the next?
-   How would you shorten this to 30 seconds?

## bhv-career-002 --- Why are you leaving your current job?

**question_id:** `bhv-career-002`\
**topic_id:** `bhv-career`\
**difficulty:** `Mid`\
**question_type:** `Behavioral`

**Question**

Why are you leaving your current job?

**Answer**

**What they are testing:** your motivation, your professionalism, and whether the same problem would exist here.

**How to build the answer**

- Talk about what you are moving **towards**. Keep it true, short and free of complaints.
- If the reason is negative, turn it into a need: "no career path" becomes "I want wider design responsibility, and my team is too small to offer it".
- For a layoff, say so in one plain sentence. It is common and needs no defence.
- For a short stay, name what you learned and what you now check before joining a company.
- Make sure the reason matches the role you are applying for.

**Red flags:** criticising your manager, sharing confidential details, or giving money as the only reason.

**Real-world example** — short answers for common situations.

```prose
Growth: "I've owned this service for four years and it's stable. I want to work on systems at a larger scale, and there isn't one where I am now."

Layoff: "My division was closed in September, along with about 60 roles. I'm proud of the work we shipped, and I'm using the time to be selective about what comes next."

Short stay: "The role turned out to be mostly maintenance, while we had both expected a rebuild. I finished the support handover I'd promised. I now ask to see the roadmap, so could I ask you about yours?"

Technology: "We're staying on .NET Framework for the next few years, which is reasonable for that business. I want to keep working with modern .NET."
```

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `motivation, job change, professionalism`

**Follow-ups:**

-   What would have made you stay?
-   What would your current manager say about you?
-   What are you looking for that you do not have today?

## bhv-career-003 --- Why do you want to work here?

**question_id:** `bhv-career-003`\
**topic_id:** `bhv-career`\
**difficulty:** `Mid`\
**question_type:** `Behavioral`

**Question**

Why do you want to work here?

**Answer**

**What they are testing:** real interest. Many candidates give an answer that would fit any company.

**How to build the answer:** connect three things.

1. Something **specific** about the company: the product, an engineering article, a recent launch, a customer problem.
2. Something you have done that is relevant to it.
3. What you want to learn or contribute next.

Spend 30 minutes on research: use the product if you can, read the job description twice, and look up your interviewers' public work. Then try swapping in a competitor's name. If the answer still works, it is too generic.

**Red flags:** only perks, only the technology list, or facts copied from the home page.

**Real-world example** — a generic answer and a specific one.

```prose
Generic: "You're a market leader with a great culture and a modern tech stack."

Specific: "Two things. I tried your scheduling product, and I noticed it keeps working offline and syncs later. I spent last year on exactly that problem for field inspectors, where conflict handling was the hard part, so I'd like to see how you approached it. Second, the job description mentions moving from a monolith to modules rather than straight to microservices. I've led a migration like that, and I think it's the right order. I'd like to help with it."

Research notes to prepare: product tried, one engineering post read, one question about each.
```

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `motivation, company research, fit`

**Follow-ups:**

-   What do you think our biggest technical challenge is?
-   What would you improve in our product?
-   Where else are you interviewing, and what are you comparing?

## bhv-career-004 --- What are your strengths, and what is your biggest weakness?

**question_id:** `bhv-career-004`\
**topic_id:** `bhv-career`\
**difficulty:** `Mid`\
**question_type:** `Behavioral`

**Question**

What are your strengths, and what is your biggest weakness?

**Answer**

**What they are testing:** honest self-assessment, and what you do about the gap.

**Strengths:** choose one or two that matter for this job and **prove** each with a short fact. A claim without evidence is easily ignored.

**Weakness:** choose one that is

- real and recognisable to people who work with you,
- not essential to the role (do not say "SQL" for a data-heavy job),
- already being managed with a specific habit, plus a sign that it is working.

**Red flags:** "I'm a perfectionist", "I have none", or a weakness with no action.

**Real-world example** — one of each.

```prose
Strength: "I'm good at finding the cause of production problems. Last year I ran the investigation for our three largest incidents, and each ended in a permanent fix rather than a restart. My habit is to write down the hypothesis and the evidence as I go, so others can challenge it."

Weakness: "I tend to go quiet when I'm deep in a problem, and people don't know where I am. A project manager told me it made them nervous. I now post a two-line update at the end of each day, even when the update is 'no progress, trying X tomorrow'. I have done it for a year, and it came up as a positive in my last review."
```

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `strengths, weakness, self-awareness, improvement`

**Follow-ups:**

-   What would your last manager say is your weakness?
-   Which strength becomes a problem when you overuse it?
-   What skill are you working on right now?

## bhv-career-005 --- What are your salary expectations?

**question_id:** `bhv-career-005`\
**topic_id:** `bhv-career`\
**difficulty:** `Senior`\
**question_type:** `Behavioral / Negotiation`

**Question**

What are your salary expectations?

**Answer**

**What they are testing:** whether you fit the budget, and whether you can discuss money calmly.

**How to approach it**

- Research first: several sources for your level, location and company size, plus your own walk-away number.
- Early in the process, **ask for their range**. In some places employers must publish it.
- If you must answer, give a researched range whose bottom you would genuinely accept, and refer to total compensation.
- You can decline to share your current salary, and in some regions employers may not ask. Never invent a number or a competing offer.
- Negotiate after you have an offer, politely, with a reason and one clear request. Salary may be fixed while a signing bonus, leave, level or start date is not.

**Red flags:** an apology, an ultimatum you do not mean, or accepting on the phone in the first minute.

**Real-world example** — wording for each stage.

```prose
Early: "I'd like to understand the role's scope first. Do you have a range budgeted for it?"

Pressed: "For senior roles with this scope here, I'm seeing X to Y in base salary. I'm flexible on the mix if the total package is right."

Offer: "Thank you, I'm excited about this. Could I have until Thursday to review it properly?"

Counter: "I'd like to accept. Based on the on-call duties and the lead responsibilities we discussed, could we bring the base to Z? If the base is fixed, would a signing bonus or an extra week of leave be possible?"

Closing: "That works for me. Could you send the updated offer in writing so I can sign it?"
```

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `salary, negotiation, offer, total compensation, market range`

**Follow-ups:**

-   How do you compare two offers with different structures?
-   What would you do if the offer were below your minimum?
-   What matters to you besides salary?

## bhv-career-006 --- What questions do you have for us?

**question_id:** `bhv-career-006`\
**topic_id:** `bhv-career`\
**difficulty:** `Mid`\
**question_type:** `Behavioral`

**Question**

What questions do you have for us?

**Answer**

**What they are testing:** curiosity and judgement. "No, I think you covered everything" wastes your best chance to check whether you want the job.

**How to prepare:** bring six to eight questions, expect to ask two or three, and match them to the person.

- **Recruiter:** process, timeline, level, working arrangements.
- **Engineer:** daily work, code quality, on-call, deployments.
- **Manager:** expectations, growth, how decisions are made.
- **Executive:** strategy, and the biggest risk to it.

Ask for **examples**, because "how is work-life balance?" usually gets the answer "great". Save pay and benefits for the recruiter.

**Red flags:** questions answered on the home page, or only questions about what you will get.

**Real-world example** — questions that reveal how a team really works.

```prose
Delivery: "How did your last production change get from a merged pull request to customers?"

Quality: "What part of the codebase do people avoid, and is there a plan for it?"

On-call: "When was the last out-of-hours page, and what changed because of it?"

Decisions: "Tell me about a recent technical disagreement. How was it settled?"

Expectations: "If I joined, what would make you say after six months that this was a great hire?"

People: "Why is this position open?"

Closing: "Is there anything about my background that gives you doubts? I'd like to address it."
```

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `questions to ask, due diligence, team health, role clarity`

**Follow-ups:**

-   Which answers would make you turn down an offer?
-   How do you tactfully follow up on a vague answer?
-   What would you ask a future peer rather than a manager?

## bhv-career-007 --- Where do you see yourself in five years: technical expert or manager?

**question_id:** `bhv-career-007`\
**topic_id:** `bhv-career`\
**difficulty:** `Senior`\
**question_type:** `Behavioral`

**Question**

Where do you see yourself in five years: technical expert or manager?

**Answer**

**What they are testing:** whether this role leads somewhere you want to go, and whether you understand the difference between the two paths.

**How to build the answer**

- Describe the **kind of problems and influence** you want, rather than a job title.
- Show you understand the paths. A staff or principal engineer leads through technical direction across teams. A manager is accountable for people, hiring and delivery. At many companies they are parallel tracks, so neither is a promotion from the other.
- Being undecided is fine if you say how you plan to find out.
- Connect it to what this role offers in the next year or two.

**Red flags:** "your job", a plan this company cannot support, or "I don't plan that far ahead".

**Real-world example** — three honest versions.

```prose
Technical: "I want to be the person several teams trust with hard design problems. The next step is leading a design that crosses team boundaries, which this role includes in year one."

Management: "I've mentored three developers and enjoyed it more than I expected. I'd like to lead a team within a few years, starting with formal lead duties while I'm still close to the code."

Undecided: "I'm choosing between staff engineer and management. This year I'm testing both: I lead our architecture group and I manage an intern. What paths have people on this team taken?"
```

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `career goals, staff engineer, engineering manager, growth`

**Follow-ups:**

-   What have you done this year to move towards that?
-   What part of management would you dislike?
-   How do you keep your technical skills current?

## bhv-career-incident-01 --- A promotion story claims a speedup without evidence

**question_id:** `bhv-career-incident-01`\
**topic_id:** `bhv-career`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A promotion story claims a speedup without evidence. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
gain = old_max - new_avg
```

**Answer**

**What happens.** The story claims "we made it 80 % faster", but the number compares the old *maximum* with the new *average*. Those are different statistics, so the improvement is inflated, and an interviewer or promotion panel who asks "measured how?" will find it. It also says "we" without saying what *you* did.

**What to do first.** Recompute like for like: the same percentile (p50 and p95) under comparable load, before and after, from the same monitoring source and time window. State the baseline, the change and the result, for example "p95 checkout latency went from 1.8 s to 0.9 s at 400 rps". If you can't recover the data, say the claim is approximate rather than inventing precision.

**Show the outcome.** Separate your contribution ("I profiled it, found the N+1 query and designed the batching") from the team's, and name collaborators. Add the business effect if you have evidence (conversion, support tickets, cost). A credible, smaller number beats an impressive one that falls apart under one follow-up question.

**Real-world example** — corrected fragment

```text
gain_pct = 100*(old_p95-new_p95)/old_p95
```

**Regression check** — Compare 800 ms with 500 ms and explain the 37.5 percent reduction. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `Career Story, Salary and Closing Questions, scenario, without, evidence`

**Follow-ups:**

- What changes if traffic tripled between measurements?
- Which outcome would you revisit with the team a week later?
