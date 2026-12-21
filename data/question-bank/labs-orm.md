# TOPIC --- EF Core model design
**topic_id:** `lab-orm-model`
**priority:** `Strong`

## lab-orm-model-001 --- Map invoices to the billing schema without renaming their CLR type

**question_id:** `lab-orm-model-001`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Map invoices to the billing schema without renaming their CLR type. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Separating the table and schema from the CLR name allows a refactor to keep the existing physical table on providers with schema support.

**Real-world example**

```csharp
modelBuilder.Entity<Invoice>().ToTable("invoices","billing");
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Example walkthrough.** Compare the CLR type name with the table named in the generated SELECT. Changing the mapping need not rename the CLR type.

**Official documentation**

- [EF Core — Entity types](https://learn.microsoft.com/en-us/ef/core/modeling/entity-types)

**Keywords:** `EF Core, EF Core model design, entity types`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving entity types after deployment?

## lab-orm-model-002 --- Read a table owned by another context without generating migrations for it

**question_id:** `lab-orm-model-002`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Read a table owned by another context without generating migrations for it. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Exclusion delegates schema ownership while retaining normal query mapping and the other context must provision the table before use.

**Real-world example**

```csharp
modelBuilder.Entity<Country>().ToTable("Countries",t=>t.ExcludeFromMigrations());
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Example walkthrough.** Inspect a generated migration and a SELECT separately. Removing schema ownership from this context still allows reads.

**Official documentation**

- [EF Core — Entity types](https://learn.microsoft.com/en-us/ef/core/modeling/entity-types)

**Keywords:** `EF Core, EF Core model design, entity types`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving entity types after deployment?

## lab-orm-model-003 --- Keep a convenience type discovered through navigation out of the persistent model

**question_id:** `lab-orm-model-003`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Keep a convenience type discovered through navigation out of the persistent model. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A public navigation can bring a type into the model by convention and explicit exclusion prevents the preview from becoming an independent mapped entity.

**Real-world example**

```csharp
modelBuilder.Ignore<Preview>();
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Worked example.** Inspect the finalized model. Preview should have no entity metadata even if a navigation led conventions to it.

**Official documentation**

- [EF Core — Entity types](https://learn.microsoft.com/en-us/ef/core/modeling/entity-types)

**Keywords:** `EF Core, EF Core model design, entity types`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving entity types after deployment?

## lab-orm-model-004 --- Enforce uniqueness of a line number within its own purchase order

**question_id:** `lab-orm-model-004`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Enforce uniqueness of a line number within its own purchase order. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A composite primary key permits the same line number on different orders while making the combination the tracked identity.

**Real-world example**

```csharp
modelBuilder.Entity<Line>().HasKey(l=>new { l.OrderId,l.Number });
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Example walkthrough.** If order 40 already has line 1, order 41 can still have line 1. A second (40, 1) would collide because both key components match.

**Official documentation**

- [EF Core — Keys](https://learn.microsoft.com/en-us/ef/core/modeling/keys)

**Keywords:** `EF Core, EF Core model design, keys`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving keys after deployment?

## lab-orm-model-005 --- Use a stable public product code as a relationship target while keeping a numeric primary key

**question_id:** `lab-orm-model-005`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Use a stable public product code as a relationship target while keeping a numeric primary key. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

An alternate key provides a unique principal identifier for relationships and should remain stable because EF treats it as a key.

**Real-world example**

```csharp
modelBuilder.Entity<Product>().HasAlternateKey(p=>p.Code);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Example walkthrough.** A product can keep an internal integer ID while another table references its stable code. Reusing that code would make the relationship ambiguous.

**Official documentation**

- [EF Core — Keys](https://learn.microsoft.com/en-us/ef/core/modeling/keys)

**Keywords:** `EF Core, EF Core model design, keys`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving keys after deployment?

## lab-orm-model-006 --- Prevent an externally assigned import ID from being treated as generated

**question_id:** `lab-orm-model-006`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Prevent an externally assigned import ID from being treated as generated. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The import pipeline supplies the identifier and disabling generation prevents EF from relying on a database-generated value for a new row.

**Real-world example**

```csharp
modelBuilder.Entity<Import>().Property(x=>x.Id).ValueGeneratedNever();
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Example walkthrough.** Supply the identifier before adding the entity. The insert cannot rely on the database to fill an omitted key.

**Official documentation**

- [EF Core — Generated properties](https://learn.microsoft.com/en-us/ef/core/modeling/generated-properties)

**Keywords:** `EF Core, EF Core model design, generated properties`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving generated properties after deployment?

## lab-orm-model-007 --- Give new records a database-generated UTC creation time on SQL Server

**question_id:** `lab-orm-model-007`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Give new records a database-generated UTC creation time on SQL Server. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A server expression runs when the insert omits the column and a default does not automatically refresh the value on subsequent updates.

**Real-world example**

```csharp
modelBuilder.Entity<Job>().Property(j=>j.Created).HasDefaultValueSql("SYSUTCDATETIME()");
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context.

**Example walkthrough.** Omit the value during insertion and then reload the row. The database expression runs during the insert, independently of the application clock.

**Official documentation**

- [EF Core — Generated properties](https://learn.microsoft.com/en-us/ef/core/modeling/generated-properties)

**Keywords:** `EF Core, EF Core model design, generated properties`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving generated properties after deployment?

## lab-orm-model-008 --- Materialize a computed subtotal in SQL Server storage

**question_id:** `lab-orm-model-008`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Materialize a computed subtotal in SQL Server storage. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A persisted computed column trades storage and write work for a ready-to-read value maintained by the database when its inputs change.

**Real-world example**

```csharp
modelBuilder.Entity<Line>().Property(l=>l.Total).HasComputedColumnSql("[Qty] * [Price]",stored:true);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context.

**Example walkthrough.** Change one input and reload the row. The computed value follows its inputs without an extra application assignment.

**Official documentation**

- [EF Core — Generated properties](https://learn.microsoft.com/en-us/ef/core/modeling/generated-properties)

**Keywords:** `EF Core, EF Core model design, generated properties`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving generated properties after deployment?

## lab-orm-model-009 --- Allow an explicit false on a column whose server default is true

**question_id:** `lab-orm-model-009`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Allow an explicit false on a column whose server default is true. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A true sentinel tells EF that false is a supplied value. Initialize the CLR property to true when an untouched instance should use the default.

**Real-world example**

```csharp
modelBuilder.Entity<Item>().Property(i=>i.Enabled).HasDefaultValue(true).HasSentinel(true);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context.

**Example walkthrough.** Compare an unset property with an explicitly supplied zero. Only the designated sentinel should ask the database to choose a default.

**Official documentation**

- [EF Core — Generated properties](https://learn.microsoft.com/en-us/ef/core/modeling/generated-properties)

**Keywords:** `EF Core, EF Core model design, generated properties`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving generated properties after deployment?

## lab-orm-model-010 --- Retain a legacy column name after changing a property name

**question_id:** `lab-orm-model-010`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Retain a legacy column name after changing a property name. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

An explicit column mapping avoids interpreting a purely application-level rename as a drop and re-create operation on existing data.

**Real-world example**

```csharp
modelBuilder.Entity<User>().Property(u=>u.DisplayName).HasColumnName("full_name");
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Worked example.** Rename the CLR property and inspect the generated SELECT. The database should still see the legacy column.

**Official documentation**

- [EF Core — Entity properties](https://learn.microsoft.com/en-us/ef/core/modeling/entity-properties)

**Keywords:** `EF Core, EF Core model design, entity properties`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving entity properties after deployment?

## lab-orm-model-011 --- Keep currency conversion rates to six fractional places

**question_id:** `lab-orm-model-011`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Keep currency conversion rates to six fractional places. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Precision limits total decimal digits and scale reserves six fractional positions so the integer part can use at most twelve digits on SQL Server.

**Real-world example**

```csharp
modelBuilder.Entity<Rate>().Property(r=>r.Value).HasPrecision(18,6);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Example walkthrough.** With precision 8 and scale 2, six digits remain before the decimal point. Try the largest fitting amount and the next whole number.

**Official documentation**

- [EF Core — Entity properties](https://learn.microsoft.com/en-us/ef/core/modeling/entity-properties)

**Keywords:** `EF Core, EF Core model design, entity properties`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving entity properties after deployment?

## lab-orm-model-012 --- Restrict a SQL Server catalog code to a short non-Unicode column

**question_id:** `lab-orm-model-012`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Restrict a SQL Server catalog code to a short non-Unicode column. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The facets influence the provider's column choice and do not replace application validation of allowed characters or encoded byte length.

**Real-world example**

```csharp
modelBuilder.Entity<Product>().Property(p=>p.Code).IsUnicode(false).HasMaxLength(24);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context.

**Example walkthrough.** Check a value exactly at the limit and another one character longer. Enforcement depends on the generated column and provider.

**Official documentation**

- [EF Core — Entity properties](https://learn.microsoft.com/en-us/ef/core/modeling/entity-properties)

**Keywords:** `EF Core, EF Core model design, entity properties`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving entity properties after deployment?

## lab-orm-model-013 --- Persist a required business name despite a nullable transport model

**question_id:** `lab-orm-model-013`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Persist a required business name despite a nullable transport model. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A required mapped property becomes nonnullable at the database layer and existing missing values need a backfill before enforcement.

**Real-world example**

```csharp
modelBuilder.Entity<Company>().Property(c=>c.Name).IsRequired();
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Worked example.** Try storing null and an empty string separately. A non-null column rejects the former but does not establish a meaningful name.

**Official documentation**

- [EF Core — Entity properties](https://learn.microsoft.com/en-us/ef/core/modeling/entity-properties)

**Keywords:** `EF Core, EF Core model design, entity properties`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving entity properties after deployment?

## lab-orm-model-014 --- Make a unique email index cover only active SQL Server records

**question_id:** `lab-orm-model-014`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Make a unique email index cover only active SQL Server records. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A filtered unique index allows reuse after archival and the database remains the authority when simultaneous inserts compete for the same active email.

**Real-world example**

```csharp
modelBuilder.Entity<Member>().HasIndex(m=>m.Email).IsUnique().HasFilter("[Archived] = 0");
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context.

**Example walkthrough.** Inspect the index predicate. A row outside it never enters the index and therefore cannot conflict with an indexed row through that index.

**Official documentation**

- [EF Core — Indexes](https://learn.microsoft.com/en-us/ef/core/modeling/indexes)

**Keywords:** `EF Core, EF Core model design, indexes`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving indexes after deployment?

## lab-orm-model-015 --- Optimize tenant-first lookups ordered by newest activity

**question_id:** `lab-orm-model-015`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Optimize tenant-first lookups ordered by newest activity. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The first key supports equality by tenant and the second supports descending time order without sorting a complete tenant history.

**Real-world example**

```csharp
modelBuilder.Entity<Visit>().HasIndex(v=>new {v.TenantId,v.At}).IsDescending(false,true);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context.

**Example walkthrough.** Reverse the second sort direction while keeping the first fixed. A backward scan reverses both columns together.

**Official documentation**

- [EF Core — Indexes](https://learn.microsoft.com/en-us/ef/core/modeling/indexes)

**Keywords:** `EF Core, EF Core model design, indexes`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving indexes after deployment?

## lab-orm-model-016 --- Cover a customer lookup with a description that should not affect key order

**question_id:** `lab-orm-model-016`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Cover a customer lookup with a description that should not affect key order. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

SQL Server can carry the projected name at the index leaf without making it a search key or changing code uniqueness.

**Real-world example**

```csharp
modelBuilder.Entity<Customer>().HasIndex(c=>c.Code).IncludeProperties(c=>c.Name);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Example walkthrough.** An included column can supply the selected value from the index. It does not become an additional search key.

**Official documentation**

- [EF Core — Indexes](https://learn.microsoft.com/en-us/ef/core/modeling/indexes)

**Keywords:** `EF Core, EF Core model design, indexes`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving indexes after deployment?

## lab-orm-model-017 --- Give a reporting index a predictable operational name

**question_id:** `lab-orm-model-017`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Give a reporting index a predictable operational name. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A stable physical name helps operations teams correlate plans and deployment scripts even when application naming conventions change.

**Real-world example**

```csharp
modelBuilder.Entity<Report>().HasIndex(r=>r.Created).HasDatabaseName("IX_Report_Created");
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context.

**Example walkthrough.** Compare the migration with the query plan. The name helps identify the index while its key columns determine usable ordering.

**Official documentation**

- [EF Core — Indexes](https://learn.microsoft.com/en-us/ef/core/modeling/indexes)

**Keywords:** `EF Core, EF Core model design, indexes`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving indexes after deployment?

## lab-orm-model-018 --- Model optional ownership when the dependent has no navigation back to its parent

**question_id:** `lab-orm-model-018`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Model optional ownership when the dependent has no navigation back to its parent. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

An empty inverse navigation configuration declares a unidirectional relationship and the nullable foreign key allows unassigned tasks.

**Real-world example**

```csharp
modelBuilder.Entity<Team>().HasMany(t=>t.Tasks).WithOne().HasForeignKey(t=>t.TeamId).IsRequired(false);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context.

**Example walkthrough.** Two dependents can reference the same principal in a one-to-many relationship. Removing the principal tests the separate deletion policy.

**Official documentation**

- [EF Core — One to many](https://learn.microsoft.com/en-us/ef/core/modeling/relationships/one-to-many)

**Keywords:** `EF Core, EF Core model design, one to many`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving one to many after deployment?

## lab-orm-model-019 --- Bind a profile to a user through a shared primary key

**question_id:** `lab-orm-model-019`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Bind a profile to a user through a shared primary key. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Naming Profile as the dependent resolves ambiguity and reusing its key restricts each user to at most one profile.

**Real-world example**

```csharp
modelBuilder.Entity<User>().HasOne(u=>u.Profile).WithOne(p=>p.User).HasForeignKey<Profile>(p=>p.Id);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Example walkthrough.** Two dependents can reference the same principal in a one-to-many relationship. Removing the principal tests the separate deletion policy.

**Official documentation**

- [EF Core — One to one](https://learn.microsoft.com/en-us/ef/core/modeling/relationships/one-to-one)

**Keywords:** `EF Core, EF Core model design, one to one`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving one to one after deployment?

## lab-orm-model-020 --- Track an enrollment timestamp on a many-to-many relationship

**question_id:** `lab-orm-model-020`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Track an enrollment timestamp on a many-to-many relationship. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A named join entity can carry EnrolledAt alongside convention-mapped foreign keys and lets the application query the association itself.

**Real-world example**

```csharp
modelBuilder.Entity<Student>().HasMany(s=>s.Courses).WithMany(c=>c.Students).UsingEntity<Enrollment>();
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context.

**Worked example.** One student can join two courses on different dates. The timestamp therefore belongs to the enrollment pair.

**Official documentation**

- [EF Core — Many to many](https://learn.microsoft.com/en-us/ef/core/modeling/relationships/many-to-many)

**Keywords:** `EF Core, EF Core model design, many to many`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving many to many after deployment?

## lab-orm-model-021 --- Reuse an Address value type for both billing and delivery

**question_id:** `lab-orm-model-021`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Reuse an Address value type for both billing and delivery. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Each defining navigation gives its owned instance a separate identity within the owner so the two address roles can be configured independently.

**Real-world example**

```csharp
var e=modelBuilder.Entity<Order>(); e.OwnsOne(o=>o.Billing); e.OwnsOne(o=>o.Delivery);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context.

**Worked example.** Change only the billing city and reload both addresses. Their identical CLR types must not merge their values.

**Official documentation**

- [EF Core — Owned entities](https://learn.microsoft.com/en-us/ef/core/modeling/owned-entities)

**Keywords:** `EF Core, EF Core model design, owned entities`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving owned entities after deployment?

## lab-orm-model-022 --- Store owned contact details in a dedicated table

**question_id:** `lab-orm-model-022`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Store owned contact details in a dedicated table. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Physical separation changes the storage layout while ownership still ties the contact lifecycle to the client.

**Real-world example**

```csharp
modelBuilder.Entity<Client>().OwnsOne(c=>c.Contact,a=>a.ToTable("ClientContacts"));
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Example walkthrough.** Compare the CLR type name with the table named in the generated SELECT. Changing the mapping need not rename the CLR type.

**Official documentation**

- [EF Core — Owned entities](https://learn.microsoft.com/en-us/ef/core/modeling/owned-entities)

**Keywords:** `EF Core, EF Core model design, owned entities`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving owned entities after deployment?

## lab-orm-model-023 --- Assign human-readable discriminator values to a hierarchy

**question_id:** `lab-orm-model-023`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Assign human-readable discriminator values to a hierarchy. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A table-per-hierarchy query relies on the discriminator to materialize each concrete subtype and stable values keep existing rows readable after CLR renames.

**Real-world example**

```csharp
modelBuilder.Entity<Document>().HasDiscriminator<string>("kind").HasValue<Memo>("memo").HasValue<Letter>("letter");
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context.

**Worked example.** Inspect one stored row per subtype. Each discriminator must map back to exactly one concrete type.

**Official documentation**

- [EF Core — Inheritance](https://learn.microsoft.com/en-us/ef/core/modeling/inheritance)

**Keywords:** `EF Core, EF Core model design, inheritance`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving inheritance after deployment?

## lab-orm-model-024 --- Query a hierarchy when a shared table includes unknown legacy discriminator values

**question_id:** `lab-orm-model-024`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Query a hierarchy when a shared table includes unknown legacy discriminator values. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Marking the mapping incomplete adds a discriminator filter even for base queries so rows with unmapped kinds remain outside this model.

**Real-world example**

```csharp
modelBuilder.Entity<Document>().HasDiscriminator<string>("kind").IsComplete(false);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Worked example.** Include an unrelated discriminator in the shared table. The generated query should exclude it before materialization.

**Official documentation**

- [EF Core — Inheritance](https://learn.microsoft.com/en-us/ef/core/modeling/inheritance)

**Keywords:** `EF Core, EF Core model design, inheritance`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving inheritance after deployment?

## lab-orm-model-025 --- Select table-per-concrete-type for a read-heavy document hierarchy

**question_id:** `lab-orm-model-025`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Select table-per-concrete-type for a read-heavy document hierarchy. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Each concrete table stores inherited columns too, which avoids a base join for a single subtype but usually requires a union for polymorphic reads.

**Real-world example**

```csharp
modelBuilder.Entity<Document>().UseTpcMappingStrategy();
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Worked example.** Query the base type and inspect the union across concrete tables. A single subtype query needs only its own table.

**Official documentation**

- [EF Core — Inheritance](https://learn.microsoft.com/en-us/ef/core/modeling/inheritance)

**Keywords:** `EF Core, EF Core model design, inheritance`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving inheritance after deployment?

## lab-orm-model-026 --- Map a single customer entity across a main table and a details table

**question_id:** `lab-orm-model-026`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Map a single customer entity across a main table and a details table. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Entity splitting joins the fragments by identity and requires a corresponding fragment for every entity instance.

**Real-world example**

```csharp
modelBuilder.Entity<Customer>().SplitToTable("Details",t=>{t.Property(c=>c.Id);t.Property(c=>c.Bio);});
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Example walkthrough.** Compare the CLR type name with the table named in the generated SELECT. Changing the mapping need not rename the CLR type.

**Official documentation**

- [EF Core — Table splitting](https://learn.microsoft.com/en-us/ef/core/modeling/table-splitting)

**Keywords:** `EF Core, EF Core model design, table splitting`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving table splitting after deployment?

## lab-orm-model-027 --- Write through a private field during materialization but use the setter for later edits

**question_id:** `lab-orm-model-027`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Write through a private field during materialization but use the setter for later edits. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The access mode avoids triggering edit-only logic during hydration while preserving application behavior on later property assignments.

**Real-world example**

```csharp
modelBuilder.Entity<Account>().Property(a=>a.Name).HasField("_name").UsePropertyAccessMode(PropertyAccessMode.FieldDuringConstruction);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context.

**Example walkthrough.** Put a breakpoint in the setter during materialization. A field write can populate the object without invoking setter logic.

**Official documentation**

- [EF Core — Backing field](https://learn.microsoft.com/en-us/ef/core/modeling/backing-field)

**Keywords:** `EF Core, EF Core model design, backing field`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving backing field after deployment?

## lab-orm-model-028 --- Map a read-only monthly summary view with no stable identifier

**question_id:** `lab-orm-model-028`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Map a read-only monthly summary view with no stable identifier. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Keyless result types can be projected from a view without inventing an identity and EF does not track them for normal updates.

**Real-world example**

```csharp
modelBuilder.Entity<Monthly>().HasNoKey().ToView("MonthlyTotals");
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Example walkthrough.** Query the same report row twice. Without an identity key EF cannot use its change tracker to turn an edit into an update of one specific row.

**Official documentation**

- [EF Core — Keyless entity types](https://learn.microsoft.com/en-us/ef/core/modeling/keyless-entity-types)

**Keywords:** `EF Core, EF Core model design, keyless entity types`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving keyless entity types after deployment?

## lab-orm-model-029 --- Start a shared invoice number sequence at ten thousand with a step of five

**question_id:** `lab-orm-model-029`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Start a shared invoice number sequence at ten thousand with a step of five. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

This creates the sequence definition on a supporting provider and a column default or explicit request must still consume its values.

**Real-world example**

```csharp
modelBuilder.HasSequence<long>("InvoiceNumbers").StartsAt(10000).IncrementsBy(5);
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Worked example.** Generate two consecutive invoice numbers and compare the difference with the configured increment. Rollbacks can leave gaps.

**Official documentation**

- [EF Core — Sequences](https://learn.microsoft.com/en-us/ef/core/modeling/sequences)

**Keywords:** `EF Core, EF Core model design, sequences`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving sequences after deployment?

## lab-orm-model-030 --- Store an enum using readable names instead of numeric ordinals

**question_id:** `lab-orm-model-030`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Store an enum using readable names instead of numeric ordinals. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

String conversion makes rows legible but renaming enum members becomes a data compatibility issue that needs a migration or stable custom mapping.

**Real-world example**

```csharp
modelBuilder.Entity<Job>().Property(j=>j.State).HasConversion<string>();
```

Inspect the finalized model and the migration SQL on the target provider. Then insert a representative record and read it back through a new context. Compare that result with a control case where the original behavior should remain unchanged.

**Worked example.** Read a stored row directly. Renaming an enum member can require a data migration when its spelling is persisted.

**Official documentation**

- [EF Core — Value conversions](https://learn.microsoft.com/en-us/ef/core/modeling/value-conversions)

**Keywords:** `EF Core, EF Core model design, value conversions`

**Follow-ups:**

- Which database constraint or column should the migration create?
- How would you detect a regression involving value conversions after deployment?


## lab-orm-model-incident-01 --- A required relationship deletes audit history

**question_id:** `lab-orm-model-incident-01`\
**topic_id:** `lab-orm-model`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A required relationship deletes audit history. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```text
builder.HasOne(x=>x.User).WithMany().IsRequired();
```

**Answer**

**What happens.** For a required relationship, EF Core's convention is `DeleteBehavior.Cascade`. Deleting a user (for example a GDPR deletion or cleaning up test accounts) also deletes every audit row that references that user, both in the database (the migration creates `ON DELETE CASCADE`) and for tracked entities. Audit history that should be retained disappears. Data that exposes it: a user with audit rows, then a delete.

**Fix.** Make the relationship restrict deletion: `.OnDelete(DeleteBehavior.Restrict)` (or `NoAction`), so deleting a referenced user fails until the retention workflow has dealt with the audit rows. That workflow might anonymise the user (keep the row, remove personal data) rather than delete it, or make the FK optional and set it to null with a stored display name.

**Watch for.** Changing delete behaviour needs a migration that alters the foreign key constraint. Review cascade conventions across the model for other history tables. The verification: delete a user with audit records and assert the delete fails (or the user is anonymised) and the audit row count is unchanged.

**Real-world example** — corrected fragment

```text
builder.HasOne(x=>x.User).WithMany().OnDelete(DeleteBehavior.Restrict);
```

**Regression check** — Attempt deleting a referenced user in a relational test database. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [EF Core — cascade delete](https://learn.microsoft.com/en-us/ef/core/saving/cascade-delete)

**Keywords:** `EF Core model design, scenario, audit, history`

**Follow-ups:**

- What changes if the auditor requires anonymization?
- How would you measure the cost on production-sized data?

# TOPIC --- EF Core query behavior
**topic_id:** `lab-orm-query`
**priority:** `Strong`

## lab-orm-query-001 --- Avoid allocating duplicate parent objects in a detached graph

**question_id:** `lab-orm-query-001`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Avoid allocating duplicate parent objects in a detached graph. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A temporary identity map coalesces repeated keys during materialization and is discarded after enumeration without adding the entities to the context tracker.

**Real-world example**

```csharp
var rows=await db.Posts.Include(p=>p.Blog).AsNoTrackingWithIdentityResolution().ToListAsync();
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture.

**Example walkthrough.** If two results point to customer 7, they can share one customer object inside this result while leaving the context free of tracked entries.

**Official documentation**

- [EF Core — Tracking](https://learn.microsoft.com/en-us/ef/core/querying/tracking)

**Keywords:** `EF Core, EF Core query behavior, tracking`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving tracking after deployment?

## lab-orm-query-002 --- Explain why an anonymous projection still tracks entities

**question_id:** `lab-orm-query-002`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Explain why an anonymous projection still tracks entities. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The projected object contains an actual entity instance, so default tracking still applies to that member even though the outer shape is anonymous.

**Real-world example**

```csharp
var q=db.Blogs.Select(b=>new {Entity=b,Count=b.Posts.Count});
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture.

**Worked example.** The anonymous wrapper has no tracked identity, but its Blog property still refers to a materialized entity.

**Official documentation**

- [EF Core — Tracking](https://learn.microsoft.com/en-us/ef/core/querying/tracking)

**Keywords:** `EF Core, EF Core query behavior, tracking`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving tracking after deployment?

## lab-orm-query-003 --- Make tracking opt-in for one reporting context

**question_id:** `lab-orm-query-003`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Make tracking opt-in for one reporting context. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The context default governs ordinary queries and the explicit per-query override enables edits for this selected query.

**Real-world example**

```csharp
db.ChangeTracker.QueryTrackingBehavior=QueryTrackingBehavior.NoTracking; var q=db.Blogs.AsTracking();
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture.

**Example walkthrough.** Read the same key twice in one context and compare references. A previously tracked object may retain local changes.

**Official documentation**

- [EF Core — Tracking](https://learn.microsoft.com/en-us/ef/core/querying/tracking)

**Keywords:** `EF Core, EF Core query behavior, tracking`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving tracking after deployment?

## lab-orm-query-004 --- Load a related collection only when an editor is expanded

**question_id:** `lab-orm-query-004`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Load a related collection only when an editor is expanded. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Explicit loading defers the command until requested and attaches related objects to the existing tracked graph on the same context.

**Real-world example**

```csharp
await db.Entry(blog).Collection(b=>b.Posts).LoadAsync();
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture. Compare that result with a control case where the original behavior should remain unchanged.

**Worked example.** Compare command counts before opening the editor and afterward. The related collection should load only on demand.

**Official documentation**

- [EF Core — Explicit](https://learn.microsoft.com/en-us/ef/core/querying/related-data/explicit)

**Keywords:** `EF Core, EF Core query behavior, explicit`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving explicit after deployment?

## lab-orm-query-005 --- Count related records without materializing an entire navigation

**question_id:** `lab-orm-query-005`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Count related records without materializing an entire navigation. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The navigation query exposes the relationship predicate for composition so the server can return a scalar count without loading all posts.

**Real-world example**

```csharp
var n=await db.Entry(blog).Collection(b=>b.Posts).Query().CountAsync();
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture.

**Worked example.** Count a blog with 500 posts. The database can return one scalar without constructing 500 post objects.

**Official documentation**

- [EF Core — Explicit](https://learn.microsoft.com/en-us/ef/core/querying/related-data/explicit)

**Keywords:** `EF Core, EF Core query behavior, explicit`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving explicit after deployment?

## lab-orm-query-006 --- Resume a feed after a cursor whose timestamp is not unique

**question_id:** `lab-orm-query-006`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Resume a feed after a cursor whose timestamp is not unique. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A unique secondary key distinguishes rows sharing the boundary timestamp and the cursor predicate must mirror both sort columns.

**Real-world example**

```csharp
var page=await db.Posts.Where(p=>p.At>at || (p.At==at && p.Id>id)).OrderBy(p=>p.At).ThenBy(p=>p.Id).Take(20).ToListAsync();
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture.

**Example walkthrough.** This is where the composed query is enumerated. Inspect the generated SQL to see which filters ran before materialization.

**Official documentation**

- [EF Core — Pagination](https://learn.microsoft.com/en-us/ef/core/querying/pagination)

**Keywords:** `EF Core, EF Core query behavior, pagination`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving pagination after deployment?

## lab-orm-query-007 --- Compose a minimum price filter on a parameterized table-valued SQL function

**question_id:** `lab-orm-query-007`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Compose a minimum price filter on a parameterized table-valued SQL function. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The interpolated value becomes a parameter and the composable SELECT can be wrapped as a subquery by the relational provider.

**Real-world example**

```csharp
var q=db.Products.FromSql($"SELECT * FROM dbo.ByCategory({category})").Where(p=>p.Price>=min);
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture.

**Worked example.** Inspect the SQL for both the category parameter and price predicate. Filtering after enumeration would transfer the lower prices too.

**Official documentation**

- [EF Core — Sql queries](https://learn.microsoft.com/en-us/ef/core/querying/sql-queries)

**Keywords:** `EF Core, EF Core query behavior, sql queries`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving sql queries after deployment?

## lab-orm-query-008 --- Project a scalar raw SQL query and filter it with LINQ

**question_id:** `lab-orm-query-008`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Project a scalar raw SQL query and filter it with LINQ. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Naming the single output Value gives the generated outer query a stable column to reference during composition.

**Real-world example**

```csharp
var q=db.Database.SqlQuery<int>($"SELECT Id AS Value FROM Posts").Where(v=>v>10);
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture. Compare that result with a control case where the original behavior should remain unchanged.

**Worked example.** The outer query needs a stable name for the scalar column. Inspect how the generated predicate references Value.

**Official documentation**

- [EF Core — Sql queries](https://learn.microsoft.com/en-us/ef/core/querying/sql-queries)

**Keywords:** `EF Core, EF Core query behavior, sql queries`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving sql queries after deployment?

## lab-orm-query-009 --- Call a SQL Server stored procedure without composing invalid SQL over it

**question_id:** `lab-orm-query-009`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Call a SQL Server stored procedure without composing invalid SQL over it. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The enumerable boundary moves the later operation to the client because SQL Server cannot treat EXEC as a composable derived table.

**Real-world example**

```csharp
var rows=db.Products.FromSql($"EXEC dbo.BySku {sku}").AsEnumerable().Take(1);
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture.

**Example walkthrough.** The operations before this boundary can be translated by the provider. Later filters run in the process as rows arrive. Enumeration still triggers the read.

**Official documentation**

- [EF Core — Sql queries](https://learn.microsoft.com/en-us/ef/core/querying/sql-queries)

**Keywords:** `EF Core, EF Core query behavior, sql queries`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving sql queries after deployment?

## lab-orm-query-010 --- Retain parents when an inner collection has no matching child

**question_id:** `lab-orm-query-010`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Retain parents when an inner collection has no matching child. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A correlated Where plus DefaultIfEmpty commonly translates to a left join and the projection allows missing child values.

**Real-world example**

```csharp
var q=from b in db.Blogs from p in db.Posts.Where(p=>p.BlogId==b.Id).DefaultIfEmpty() select new {b.Id,Title=p==null?null:p.Title};
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture.

**Example walkthrough.** A parent with no matching children now contributes one placeholder row. A later filter on a child column can accidentally remove it.

**Official documentation**

- [EF Core — Complex query operators](https://learn.microsoft.com/en-us/ef/core/querying/complex-query-operators)

**Keywords:** `EF Core, EF Core query behavior, complex query operators`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving complex query operators after deployment?

## lab-orm-query-011 --- Diagnose an APPLY translation that works on SQL Server but fails on SQLite

**question_id:** `lab-orm-query-011`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Diagnose an APPLY translation that works on SQL Server but fails on SQLite. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Referencing the outer variable in an inner projection can require CROSS APPLY. Project after a regular cross join when the inner source itself is independent.

**Real-world example**

```csharp
var q=from b in db.Blogs from s in db.Posts.Select(p=>b.Name+p.Title) select s;
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture.

**Worked example.** Run the query on the actual provider. A correlated projection can require a database operator absent from SQLite.

**Official documentation**

- [EF Core — Complex query operators](https://learn.microsoft.com/en-us/ef/core/querying/complex-query-operators)

**Keywords:** `EF Core, EF Core query behavior, complex query operators`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving complex query operators after deployment?

## lab-orm-query-012 --- Push a minimum group size into a server-side HAVING predicate

**question_id:** `lab-orm-query-012`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Push a minimum group size into a server-side HAVING predicate. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A scalar grouping key and aggregate-only output can translate to GROUP BY with HAVING without materializing individual grouping objects.

**Real-world example**

```csharp
var q=db.Posts.GroupBy(p=>p.BlogId).Where(g=>g.Count()>=5).Select(g=>new {g.Key,Total=g.Count()});
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture.

**Worked example.** A group of four should disappear and a group of five survive. The threshold applies after grouping.

**Official documentation**

- [EF Core — Complex query operators](https://learn.microsoft.com/en-us/ef/core/querying/complex-query-operators)

**Keywords:** `EF Core, EF Core query behavior, complex query operators`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving complex query operators after deployment?

## lab-orm-query-013 --- Stream a large read-only export without building an application list

**question_id:** `lab-orm-query-013`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Stream a large read-only export without building an application list. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Async enumeration processes projected rows incrementally although some provider settings and retry strategies can still buffer internally.

**Real-world example**

```csharp
await foreach(var row in db.Orders.Select(o=>new {o.Id,o.Total}).AsAsyncEnumerable().WithCancellation(ct)) await writer.WriteLineAsync(row.Id.ToString());
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture.

**Worked example.** Process the first row before the last arrives. Keep the context alive until enumeration finishes.

**Official documentation**

- [EF Core — Efficient querying](https://learn.microsoft.com/en-us/ef/core/performance/efficient-querying)

**Keywords:** `EF Core, EF Core query behavior, efficient querying`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving efficient querying after deployment?

## lab-orm-query-014 --- Avoid reading a large binary column in a read-only attachment list

**question_id:** `lab-orm-query-014`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Avoid reading a large binary column in a read-only attachment list. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Projection limits the returned column set before materialization and reduces transfer even when the query selects exactly the same row keys.

**Real-world example**

```csharp
var rows=await db.Files.Select(f=>new {f.Id,f.Name,f.Length}).ToListAsync();
```

Use the relational provider from production. Capture generated SQL or command logs and assert both returned keys and the number of executed commands on a small fixture.

**Example walkthrough.** This is where the composed query is enumerated. Inspect the generated SQL to see which filters ran before materialization.

**Official documentation**

- [EF Core — Efficient querying](https://learn.microsoft.com/en-us/ef/core/performance/efficient-querying)

**Keywords:** `EF Core, EF Core query behavior, efficient querying`

**Follow-ups:**

- What result would change if another entity with the same key were already tracked?
- How would you detect a regression involving efficient querying after deployment?


## lab-orm-query-incident-01 --- A dashboard multiplies sibling collections

**question_id:** `lab-orm-query-incident-01`\
**topic_id:** `lab-orm-query`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A dashboard multiplies sibling collections. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```csharp
db.Orders.Include(o=>o.Items).Include(o=>o.Payments)
```

**Answer**

**What happens.** Including two sibling collections in a single query makes EF Core generate one SQL query with joins to both `Items` and `Payments`. The database returns one row per *combination*: an order with 50 items and 10 payments produces 500 rows, each repeating all the order columns. This "cartesian explosion" makes the dashboard slow and memory-hungry. Data that exposes it: orders with many items *and* many payments.

**Fix.** Use `.AsSplitQuery()` (or set it as the default with `UseQuerySplittingBehavior`). EF then runs one query for orders, one for items and one for payments, and stitches them together, so rows grow additively (1 + 50 + 10) instead of multiplicatively.

**Watch for.** Split queries are multiple round trips and aren't guaranteed to see one consistent snapshot unless run in a serializable or snapshot transaction. Ordering must be stable for paging. For a dashboard, projecting only the needed aggregates (`Select(o => new { o.Id, ItemCount = o.Items.Count() ... })`) is often better than loading collections at all. The verification: log the SQL and assert three queries, with result row counts matching the entity counts.

**Real-world example** — corrected fragment

```csharp
db.Orders.Include(o=>o.Items).Include(o=>o.Payments).AsSplitQuery()
```

**Regression check** — Compare transferred rows for ten items and four payments. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [EF Core — single vs. split queries](https://learn.microsoft.com/en-us/ef/core/querying/single-split-queries)

**Keywords:** `EF Core query behavior, scenario, sibling, collections`

**Follow-ups:**

- What changes if a payment changes between reads?
- How would you measure the cost on production-sized data?

# TOPIC --- EF Core change tracking exercises
**topic_id:** `lab-orm-state`
**priority:** `Strong`

## lab-orm-state-001 --- Detect a new entity before attaching a disconnected graph

**question_id:** `lab-orm-state-001`\
**topic_id:** `lab-orm-state`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Detect a new entity before attaching a disconnected graph. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

For generated keys, an unassigned key can indicate a new object. Inspect before tracking because attaching can supply temporary keys and change the answer.

**Real-world example**

```csharp
bool isNew=!db.Entry(item).IsKeySet;
```

Inspect entry states before SaveChanges and issue a fresh query afterward. Run the test in a disposable relational database so provider behavior and generated values are visible.

**Worked example.** Inspect the generated key before attaching. Tracking can assign temporary values and change the evidence.

**Official documentation**

- [EF Core — Disconnected entities](https://learn.microsoft.com/en-us/ef/core/saving/disconnected-entities)

**Keywords:** `EF Core, EF Core change tracking exercises, disconnected entities`

**Follow-ups:**

- Which original and current values should appear in the change tracker?
- How would you detect a regression involving disconnected entities after deployment?

## lab-orm-state-002 --- Mark one authorized field as modified on a key-only stub

**question_id:** `lab-orm-state-002`\
**topic_id:** `lab-orm-state`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Mark one authorized field as modified on a key-only stub. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Attaching begins with unchanged state and the explicit flag limits the write to that field. Resolve ownership and concurrency tokens separately before using a stub.

**Real-world example**

```csharp
db.Attach(stub); db.Entry(stub).Property(p=>p.Title).IsModified=true;
```

Inspect entry states before SaveChanges and issue a fresh query afterward. Run the test in a disposable relational database so provider behavior and generated values are visible.

**Worked example.** Check that the UPDATE includes the title but excludes omitted properties such as the body.

**Official documentation**

- [EF Core — Explicit tracking](https://learn.microsoft.com/en-us/ef/core/change-tracking/explicit-tracking)

**Keywords:** `EF Core, EF Core change tracking exercises, explicit tracking`

**Follow-ups:**

- Which original and current values should appear in the change tracker?
- How would you detect a regression involving explicit tracking after deployment?

## lab-orm-state-003 --- Observe pending changes made through a plain CLR collection

**question_id:** `lab-orm-state-003`\
**topic_id:** `lab-orm-state`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Observe pending changes made through a plain CLR collection. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Snapshot change detection reconciles ordinary CLR mutations with tracked state and reading a debug view by itself does not trigger a full scan.

**Real-world example**

```csharp
db.ChangeTracker.DetectChanges(); var view=db.ChangeTracker.DebugView.LongView;
```

Inspect entry states before SaveChanges and issue a fresh query afterward. Run the test in a disposable relational database so provider behavior and generated values are visible.

**Example walkthrough.** Inspect the entry before and after detection. Comparing current properties with the original snapshot can reveal an edit made without a notification.

**Official documentation**

- [EF Core — Debug views](https://learn.microsoft.com/en-us/ef/core/change-tracking/debug-views)

**Keywords:** `EF Core, EF Core change tracking exercises, debug views`

**Follow-ups:**

- Which original and current values should appear in the change tracker?
- How would you detect a regression involving debug views after deployment?

## lab-orm-state-004 --- Avoid repeated detection scans while inspecting a large tracked batch

**question_id:** `lab-orm-state-004`\
**topic_id:** `lab-orm-state`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Avoid repeated detection scans while inspecting a large tracked batch. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Disabling automatic scans can help after measurement, but the previous setting must be restored and any mutations reconciled before relying on state.

**Real-world example**

```csharp
var prior=db.ChangeTracker.AutoDetectChangesEnabled; try { db.ChangeTracker.AutoDetectChangesEnabled=false; Inspect(db.ChangeTracker.Entries()); } finally { db.ChangeTracker.AutoDetectChangesEnabled=prior; }
```

Inspect entry states before SaveChanges and issue a fresh query afterward. Run the test in a disposable relational database so provider behavior and generated values are visible.

**Example walkthrough.** Inspect the entry before and after detection. Comparing current properties with the original snapshot can reveal an edit made without a notification.

**Official documentation**

- [EF Core — Change detection](https://learn.microsoft.com/en-us/ef/core/change-tracking/change-detection)

**Keywords:** `EF Core, EF Core change tracking exercises, change detection`

**Follow-ups:**

- Which original and current values should appear in the change tracker?
- How would you detect a regression involving change detection after deployment?

## lab-orm-state-005 --- Delay acceptance of tracked changes until an external commit succeeds

**question_id:** `lab-orm-state-005`\
**topic_id:** `lab-orm-state`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Delay acceptance of tracked changes until an external commit succeeds. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Delaying acceptance keeps the original snapshots available until the transaction outcome is known and a failed commit still requires a deliberate recovery policy.

**Real-world example**

```csharp
await db.SaveChangesAsync(acceptAllChangesOnSuccess:false); await tx.CommitAsync(); db.ChangeTracker.AcceptAllChanges();
```

Inspect entry states before SaveChanges and issue a fresh query afterward. Run the test in a disposable relational database so provider behavior and generated values are visible.

**Example walkthrough.** Check entity states before and after acceptance. Accepting changes resets the tracking baseline and does not itself commit a database transaction.

**Official documentation**

- [EF Core — Basic](https://learn.microsoft.com/en-us/ef/core/saving/basic)

**Keywords:** `EF Core, EF Core change tracking exercises, basic`

**Follow-ups:**

- Which original and current values should appear in the change tracker?
- How would you detect a regression involving basic after deployment?

## lab-orm-state-006 --- Distinguish a deleted record from a conflicting edit during conflict resolution

**question_id:** `lab-orm-state-006`\
**topic_id:** `lab-orm-state`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Distinguish a deleted record from a conflicting edit during conflict resolution. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

An absent database snapshot means the row cannot be merged and a present one can be compared against both original and proposed values.

**Real-world example**

```csharp
var current=await entry.GetDatabaseValuesAsync(); if(current==null) HandleDeleted();
```

Inspect entry states before SaveChanges and issue a fresh query afterward. Run the test in a disposable relational database so provider behavior and generated values are visible.

**Example walkthrough.** Compare the originally read version, the proposed edit and the latest stored value. A conflict requires deciding which fields can safely be merged.

**Official documentation**

- [EF Core — Concurrency](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)

**Keywords:** `EF Core, EF Core change tracking exercises, concurrency`

**Follow-ups:**

- Which original and current values should appear in the change tracker?
- How would you detect a regression involving concurrency after deployment?

## lab-orm-state-007 --- Regenerate an application-managed version only for meaningful edits

**question_id:** `lab-orm-state-007`\
**topic_id:** `lab-orm-state`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Regenerate an application-managed version only for meaningful edits. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Configure Version as a concurrency token. Selective regeneration lets the application distinguish business edits from writes to unrelated metadata on providers without automatic version columns.

**Real-world example**

```csharp
if(contentChanged) document.Version=Guid.NewGuid();
```

Inspect entry states before SaveChanges and issue a fresh query afterward. Run the test in a disposable relational database so provider behavior and generated values are visible.

**Worked example.** Save once with unchanged content and once after editing. Only the protected edit should replace the token.

**Official documentation**

- [EF Core — Concurrency](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)

**Keywords:** `EF Core, EF Core change tracking exercises, concurrency`

**Follow-ups:**

- Which original and current values should appear in the change tracker?
- How would you detect a regression involving concurrency after deployment?

## lab-orm-state-008 --- Persist a new parent and dependent in one graph operation

**question_id:** `lab-orm-state-008`\
**topic_id:** `lab-orm-state`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Persist a new parent and dependent in one graph operation. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Adding an untracked new graph marks reachable new entities for insertion and relationship fixup propagates the stored parent key to the child.

**Real-world example**

```csharp
blog.Posts.Add(new Post {Title="Welcome"}); db.Add(blog); await db.SaveChangesAsync();
```

Inspect entry states before SaveChanges and issue a fresh query afterward. Run the test in a disposable relational database so provider behavior and generated values are visible.

**Example walkthrough.** An entity can be visible in the local tracker before any database write. Read it through a new context after commit to verify persistence.

**Official documentation**

- [EF Core — Related data](https://learn.microsoft.com/en-us/ef/core/saving/related-data)

**Keywords:** `EF Core, EF Core change tracking exercises, related data`

**Follow-ups:**

- Which original and current values should appear in the change tracker?
- How would you detect a regression involving related data after deployment?


## lab-orm-state-incident-01 --- A patch erases omitted customer fields

**question_id:** `lab-orm-state-incident-01`\
**topic_id:** `lab-orm-state`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A patch erases omitted customer fields. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```text
db.Update(partial);
```

**Answer**

**What happens.** The PATCH body is deserialized into a new `Customer` object containing only the fields the client sent, and `db.Update(partial)` attaches it with *every* property marked modified. EF writes all columns, so fields the client didn't send are saved as null or default values. The customer's email or address is erased. Data that exposes it: a patch that sends only `Name` for a fully populated customer.

**Fix.** Load the existing entity (scoped to what the user is allowed to edit), copy only the allowed fields that were actually provided, and save: `customer.Name = patch.Name; await db.SaveChangesAsync(ct);`. EF's change tracking then updates only the changed columns. Use a dedicated patch DTO, not the entity, so clients can't set fields like `Id`, `TenantId` or `IsAdmin`.

**Watch for.** Distinguishing "not sent" from "set to null" needs nullable wrappers or JSON Merge Patch handling. Add a concurrency token so two patches don't overwrite each other. The verification: patch only the name and assert the email and address are unchanged in the database.

**Real-world example** — corrected fragment

```text
customer.Name=patch.Name; await db.SaveChangesAsync(ct);
```

**Regression check** — Leave phone absent and verify it survives. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [EF Core — Disconnected entities](https://learn.microsoft.com/en-us/ef/core/saving/disconnected-entities)

**Keywords:** `EF Core change tracking exercises, scenario, customer, fields`

**Follow-ups:**

- What changes if the patch explicitly clears the phone number?
- How would you measure the cost on production-sized data?

# TOPIC --- EF Core delivery and diagnostics
**topic_id:** `lab-orm-delivery`
**priority:** `Strong`

## lab-orm-delivery-001 --- Generate a deployment script starting after a named baseline

**question_id:** `lab-orm-delivery-001`\
**topic_id:** `lab-orm-delivery`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Generate a deployment script starting after a named baseline. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The start migration is treated as already applied and the end migration is included so the script depends on the target history matching the baseline.

**Real-world example**

```bash
dotnet ef migrations script Baseline AddIndex --output review.sql
```

Rehearse against a disposable copy at the expected schema version. Record the migration history and inspect generated operations before approving a change for a persistent database.

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [EF Core — Applying](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/applying)

**Keywords:** `EF Core, EF Core delivery and diagnostics, applying`

**Follow-ups:**

- Which check would distinguish a schema mismatch from a deployment configuration issue?
- How would you detect a regression involving applying after deployment?

## lab-orm-delivery-002 --- Fail a build when a model changed without an accompanying migration

**question_id:** `lab-orm-delivery-002`\
**topic_id:** `lab-orm-delivery`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Fail a build when a model changed without an accompanying migration. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The command compares the current model with its snapshot and signals drift in source control without proving the running database is at the latest version.

**Real-world example**

```bash
dotnet ef migrations has-pending-model-changes
```

Rehearse against a disposable copy at the expected schema version. Record the migration history and inspect generated operations before approving a change for a persistent database.

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [EF Core — Managing](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/managing)

**Keywords:** `EF Core, EF Core delivery and diagnostics, managing`

**Follow-ups:**

- Which check would distinguish a schema mismatch from a deployment configuration issue?
- How would you detect a regression involving managing after deployment?

## lab-orm-delivery-003 --- Build a Linux migration runner for an environment without the SDK

**question_id:** `lab-orm-delivery-003`\
**topic_id:** `lab-orm-delivery`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a Linux migration runner for an environment without the SDK. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The bundle packages a migration executable for the chosen runtime while the target still needs compatible configuration and authorized database access.

**Real-world example**

```bash
dotnet ef migrations bundle --self-contained -r linux-x64
```

Rehearse against a disposable copy at the expected schema version. Record the migration history and inspect generated operations before approving a change for a persistent database.

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [EF Core — Applying](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/applying)

**Keywords:** `EF Core, EF Core delivery and diagnostics, applying`

**Follow-ups:**

- Which check would distinguish a schema mismatch from a deployment configuration issue?
- How would you detect a regression involving applying after deployment?

## lab-orm-delivery-004 --- Separate the startup assembly from the project holding migrations

**question_id:** `lab-orm-delivery-004`\
**topic_id:** `lab-orm-delivery`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Separate the startup assembly from the project holding migrations. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The target project receives generated files while the startup project supplies design-time configuration and must reference the migrations assembly.

**Real-world example**

```bash
dotnet ef migrations add AddIndex --project Store.Migrations --startup-project Store.Api
```

Rehearse against a disposable copy at the expected schema version. Record the migration history and inspect generated operations before approving a change for a persistent database.

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [EF Core — Projects](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/projects)

**Keywords:** `EF Core, EF Core delivery and diagnostics, projects`

**Follow-ups:**

- Which check would distinguish a schema mismatch from a deployment configuration issue?
- How would you detect a regression involving projects after deployment?


## lab-orm-delivery-incident-01 --- A rolling schema upgrade breaks old replicas

**question_id:** `lab-orm-delivery-incident-01`\
**topic_id:** `lab-orm-delivery`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A rolling schema upgrade breaks old replicas. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```text
ALTER TABLE Orders DROP COLUMN LegacyCode;
```

**Answer**

**What happens.** During a rolling deployment, old and new versions of the app run at the same time against one database. The migration drops `LegacyCode` while old replicas are still running and still select it, so their queries fail with "invalid column name" until the rollout finishes, or permanently if the rollout is paused or rolled back. Data that exposes it: any query from an old replica after the migration runs.

**Fix.** Use expand–contract (parallel change). First *expand*: add the new nullable column, deploy code that writes both columns and reads the new one with a fallback, and backfill existing rows. Only when no running version reads the old column, *contract*: drop it in a later release. Each step stays compatible with the version before it.

**Watch for.** EF Core migrations generated from model changes don't do this for you, so split them by hand. Renames are drops plus adds too. Keep rollback in mind: the previous version must still work after each migration. The verification: run old and new app versions against the migrated schema in a test, and assert both pass their smoke tests.

**Real-world example** — corrected fragment

```text
ALTER TABLE Orders ADD NewCode nvarchar(64) NULL;
```

**Regression check** — Run old and new clients against the expanded schema. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [EF Core — applying migrations](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/applying)
- [Martin Fowler — Parallel change](https://martinfowler.com/bliki/ParallelChange.html)

**Keywords:** `EF Core delivery and diagnostics, scenario, breaks, replicas`

**Follow-ups:**

- What changes if the backfill runs alongside new writes?
- How would you measure the cost on production-sized data?

# TOPIC --- EF Core instrumentation
**topic_id:** `lab-orm-tools`
**priority:** `Strong`

## lab-orm-tools-001 --- Limit development log output to relational command events

**question_id:** `lab-orm-tools-001`\
**topic_id:** `lab-orm-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Limit development log output to relational command events. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Category filtering targets database commands before output and avoids flooding diagnostics with unrelated model and state events.

**Real-world example**

```csharp
options.LogTo(Console.WriteLine,new[]{DbLoggerCategory.Database.Command.Name});
```

Test with a local context and a controlled fixture. Inspect diagnostics without enabling sensitive parameter values and compare the behavior of two independently created contexts.

**Worked example.** Execute a command and a tracking operation. The category filter should retain the former without the tracking noise.

**Official documentation**

- [EF Core — Simple logging](https://learn.microsoft.com/en-us/ef/core/logging-events-diagnostics/simple-logging)

**Keywords:** `EF Core, EF Core instrumentation, simple logging`

**Follow-ups:**

- Which part of the configuration is shared between contexts?
- How would you detect a regression involving simple logging after deployment?

## lab-orm-tools-002 --- Attach a command interceptor to one context configuration

**question_id:** `lab-orm-tools-002`\
**topic_id:** `lab-orm-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Attach a command interceptor to one context configuration. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

An interceptor can observe command execution through a dedicated callback and should keep concurrent operation state separate when an instance is reused.

**Real-world example**

```csharp
options.AddInterceptors(new CommandTimingInterceptor());
```

Test with a local context and a controlled fixture. Inspect diagnostics without enabling sensitive parameter values and compare the behavior of two independently created contexts.

**Worked example.** Execute through two differently configured contexts. Only the instrumented context should report the timing.

**Official documentation**

- [EF Core — Interceptors](https://learn.microsoft.com/en-us/ef/core/logging-events-diagnostics/interceptors)

**Keywords:** `EF Core, EF Core instrumentation, interceptors`

**Follow-ups:**

- Which part of the configuration is shared between contexts?
- How would you detect a regression involving interceptors after deployment?

## lab-orm-tools-003 --- Create an independent context for a second operation in a long-lived UI scope

**question_id:** `lab-orm-tools-003`\
**topic_id:** `lab-orm-tools`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Create an independent context for a second operation in a long-lived UI scope. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A factory-created context gives the operation an independent unit of work and the caller owns disposal even when the factory came from dependency injection.

**Real-world example**

```csharp
await using var db=await factory.CreateDbContextAsync(ct);
```

Test with a local context and a controlled fixture. Inspect diagnostics without enabling sensitive parameter values and compare the behavior of two independently created contexts.

**Example walkthrough.** Two concurrent operations need independent contexts. Each keeps a separate tracker and must be disposed after its operation.

**Official documentation**

- [EF Core — Dbcontext configuration](https://learn.microsoft.com/en-us/ef/core/dbcontext-configuration)

**Keywords:** `EF Core, EF Core instrumentation, dbcontext configuration`

**Follow-ups:**

- Which part of the configuration is shared between contexts?
- How would you detect a regression involving dbcontext configuration after deployment?

## lab-orm-tools-004 --- Exercise provider-specific SQL in an integration test

**question_id:** `lab-orm-tools-004`\
**topic_id:** `lab-orm-tools`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Exercise provider-specific SQL in an integration test. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A test on the production provider catches dialect and collation differences that a substitute provider cannot reliably reproduce. Use isolated test data rather than a live production connection.

**Real-world example**

```csharp
options.UseSqlServer(testConnectionString);
```

Test with a local context and a controlled fixture. Inspect diagnostics without enabling sensitive parameter values and compare the behavior of two independently created contexts.

**Example walkthrough.** Try two strings that differ only in case. The database collation can produce a different comparison from an in-memory substitute.

**Official documentation**

- [EF Core — Choosing a testing strategy](https://learn.microsoft.com/en-us/ef/core/testing/choosing-a-testing-strategy)

**Keywords:** `EF Core, EF Core instrumentation, choosing a testing strategy`

**Follow-ups:**

- Which part of the configuration is shared between contexts?
- How would you detect a regression involving choosing a testing strategy after deployment?

## lab-orm-tools-incident-01 --- SQL logging exposes customer parameters

**question_id:** `lab-orm-tools-incident-01`\
**topic_id:** `lab-orm-tools`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

SQL logging exposes customer parameters. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```csharp
options.EnableSensitiveDataLogging();
```

**Answer**

**What happens.** `EnableSensitiveDataLogging()` makes EF Core include parameter *values* in log messages and exception text. In production those logs go to a shared system, so customer names, emails and payment details end up in log storage that many people can read and that is retained much longer than the data itself. Data that exposes it: any query with personal data in its parameters.

**Fix.** Enable sensitive data logging only in local development (guard it with `builder.Environment.IsDevelopment()`). To correlate slow queries without values, tag queries with `TagWith("RecentOrders")`, which adds a comment to the SQL so you can find it in logs and query stores by shape.

**Watch for.** Exceptions such as constraint violations can also include values when this is on. Review existing logs and purge data that was logged. Also consider `EnableDetailedErrors` separately: it helps debugging and doesn't log parameter values. The verification: run a query in a production-like configuration and assert the captured log contains the SQL with parameter placeholders but not the parameter values.

**Real-world example** — corrected fragment

```csharp
db.Orders.TagWith("RecentOrders").Take(20)
```

**Regression check** — Capture test logs and assert a sentinel email is absent. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [EF Core — simple logging: sensitive data](https://learn.microsoft.com/en-us/ef/core/logging-events-diagnostics/simple-logging#sensitive-data)
- [EF Core — query tags](https://learn.microsoft.com/en-us/ef/core/querying/tags)

**Keywords:** `EF Core instrumentation, scenario, customer, parameters`

**Follow-ups:**

- What changes if the query tag contains a user ID?
- How would you measure the cost on production-sized data?
