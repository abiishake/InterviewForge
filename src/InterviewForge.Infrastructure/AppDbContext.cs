using InterviewForge.Application;
using InterviewForge.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.EntityFrameworkCore.Storage;

namespace InterviewForge.Infrastructure;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options), IAppDbContext
{
    public DbSet<BuilderProject> BuilderProjects => Set<BuilderProject>();
    public DbSet<BuilderEntry> BuilderEntries => Set<BuilderEntry>();
    public DbSet<Section> Sections => Set<Section>();
    public DbSet<Topic> Topics => Set<Topic>();
    public DbSet<Question> Questions => Set<Question>();
    public DbSet<Answer> Answers => Set<Answer>();
    public DbSet<Tag> Tags => Set<Tag>();
    public DbSet<QuestionTag> QuestionTags => Set<QuestionTag>();
    public DbSet<QuestionTopic> QuestionTopics => Set<QuestionTopic>();
    public DbSet<QuestionReference> QuestionReferences => Set<QuestionReference>();
    public DbSet<UserProgress> UserProgress => Set<UserProgress>();
    public DbSet<UserNote> UserNotes => Set<UserNote>();
    public DbSet<UserFollowUpAnswer> UserFollowUpAnswers => Set<UserFollowUpAnswer>();
    public DbSet<ActivityLog> ActivityLogs => Set<ActivityLog>();
    public DbSet<Plan> Plans => Set<Plan>();
    public DbSet<PlanDay> PlanDays => Set<PlanDay>();
    public DbSet<PlanItem> PlanItems => Set<PlanItem>();
    public DbSet<Algorithm> Algorithms => Set<Algorithm>();
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<AccountRole> AccountRoles => Set<AccountRole>();
    public DbSet<ContentFeedback> Feedback => Set<ContentFeedback>();
    public DbSet<DeletedSeed> DeletedSeeds => Set<DeletedSeed>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<AppSetting> AppSettings => Set<AppSetting>();
    public DbSet<Resume> Resumes => Set<Resume>();
    public DbSet<ResumeSkill> ResumeSkills => Set<ResumeSkill>();
    public DbSet<MissingTopicRequest> MissingTopicRequests => Set<MissingTopicRequest>();

    public async Task<IAppTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default)
    {
        // Nested calls (e.g. service inside an outer transaction) reuse the ambient transaction.
        if (Database.CurrentTransaction is not null) return new NoopTransaction();
        return new EfTransaction(await Database.BeginTransactionAsync(cancellationToken));
    }

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Account>(e => { e.HasKey(x => x.Id); e.HasIndex(x => x.Email).IsUnique(); e.HasIndex(x => x.Username).IsUnique(); e.Property(x => x.Username).HasMaxLength(32); e.Property(x => x.Email).HasMaxLength(254); e.Property(x => x.SecurityStamp).HasMaxLength(64); e.Property(x => x.TimeZone).HasMaxLength(64); });
        b.Entity<AuditLog>(e => { e.HasKey(x => x.Id); e.Property(x => x.Action).HasMaxLength(64); e.Property(x => x.Detail).HasMaxLength(2048); e.HasIndex(x => x.At); e.HasIndex(x => new { x.TargetId, x.At }); });
        b.Entity<AppSetting>(e => { e.HasKey(x => x.Key); e.Property(x => x.Key).HasMaxLength(64); e.Property(x => x.Value).HasMaxLength(512);
            e.HasData(new AppSetting { Key = "Registration", Value = "Open", UpdatedAt = new DateTime(2026, 11, 1, 0, 0, 0, DateTimeKind.Utc) }); });
        b.Entity<AccountRole>(e => { e.HasKey(x => new { x.AccountId, x.Role }); e.HasOne<Account>().WithMany().HasForeignKey(x => x.AccountId).OnDelete(DeleteBehavior.Cascade); });
        b.Entity<ContentFeedback>(e => { e.HasIndex(x => new { x.UserId, x.Status }); e.HasOne<Account>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict); });
        b.Entity<DeletedSeed>().HasKey(x => new { x.Kind, x.Key });
        b.Entity<Section>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(200).IsRequired();
            e.Property(x => x.Slug).HasMaxLength(120);
            e.HasIndex(x => x.SourceKey).IsUnique();
            e.HasIndex(x => x.SortOrder);
        });
        b.Entity<Topic>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(200).IsRequired();
            e.Property(x => x.Slug).HasMaxLength(120);
            e.HasIndex(x => x.SourceKey).IsUnique();
            e.HasIndex(x => new { x.SectionId, x.SortOrder });
            e.HasOne(x => x.Section).WithMany(s => s.Topics).HasForeignKey(x => x.SectionId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<Question>(e =>
        {
            e.Property(x => x.Text).HasMaxLength(4000).IsRequired();
            e.Property(x => x.ExternalId).HasMaxLength(100);
            e.Property(x => x.ContentHash).HasMaxLength(64);
            e.HasIndex(x => x.ExternalId).IsUnique();
            e.HasIndex(x => x.ContentHash);
            e.HasIndex(x => new { x.TopicId, x.SortOrder });
            e.HasIndex(x => x.IsUserCreated);
            e.HasOne(x => x.Topic).WithMany(t => t.Questions).HasForeignKey(x => x.TopicId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Answer).WithOne(a => a.Question).HasForeignKey<Answer>(a => a.QuestionId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<Answer>(e => e.HasIndex(x => x.QuestionId).IsUnique());
        b.Entity<Tag>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(60).UseCollation("NOCASE");
            e.HasIndex(x => x.Name).IsUnique();
        });
        b.Entity<QuestionTag>(e =>
        {
            e.HasKey(x => new { x.QuestionId, x.TagId });
            e.HasOne(x => x.Question).WithMany(q => q.Tags).HasForeignKey(x => x.QuestionId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Tag).WithMany(t => t.Questions).HasForeignKey(x => x.TagId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<QuestionTopic>(e =>
        {
            e.HasKey(x => new { x.QuestionId, x.TopicId });
            e.HasOne(x => x.Question).WithMany(q => q.AdditionalTopics).HasForeignKey(x => x.QuestionId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Topic).WithMany(t => t.RelatedQuestions).HasForeignKey(x => x.TopicId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<QuestionReference>(e =>
        {
            e.Property(x => x.Url).HasMaxLength(2000);
            e.Property(x => x.Title).HasMaxLength(200);
            e.HasOne(x => x.Question).WithMany(q => q.References).HasForeignKey(x => x.QuestionId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<UserProgress>(e =>
        {
            e.Property(x => x.UserId).HasMaxLength(100);
            e.HasIndex(x => new { x.UserId, x.QuestionId }).IsUnique();
            e.HasIndex(x => new { x.UserId, x.Status });
            e.HasIndex(x => new { x.UserId, x.NextReviewAt });
            e.HasOne(x => x.Question).WithMany().HasForeignKey(x => x.QuestionId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<UserNote>(e =>
        {
            e.Property(x => x.UserId).HasMaxLength(100);
            e.HasIndex(x => new { x.UserId, x.QuestionId }).IsUnique();
            e.HasOne(x => x.Question).WithMany().HasForeignKey(x => x.QuestionId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<UserFollowUpAnswer>(e =>
        {
            e.Property(x => x.UserId).HasMaxLength(100);
            e.Property(x => x.Key).HasMaxLength(32);
            e.HasIndex(x => new { x.UserId, x.QuestionId, x.Key }).IsUnique();
            e.HasOne(x => x.Question).WithMany().HasForeignKey(x => x.QuestionId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<ActivityLog>(e =>
        {
            e.Property(x => x.UserId).HasMaxLength(100);
            e.HasIndex(x => new { x.UserId, x.OccurredAt });
            e.HasOne<Question>().WithMany().HasForeignKey(x => x.QuestionId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<Plan>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(200);
            e.Property(x => x.UserId).HasMaxLength(100);
            e.HasIndex(x => new { x.UserId, x.IsCurrent });
        });
        b.Entity<PlanDay>(e =>
        {
            e.HasIndex(x => new { x.PlanId, x.DayNumber }).IsUnique();
            e.HasOne(x => x.Plan).WithMany(p => p.Days).HasForeignKey(x => x.PlanId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<PlanItem>(e =>
        {
            e.HasIndex(x => new { x.PlanDayId, x.SortOrder });
            e.HasIndex(x => x.QuestionId);
            e.HasOne(x => x.PlanDay).WithMany(d => d.Items).HasForeignKey(x => x.PlanDayId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Question).WithMany().HasForeignKey(x => x.QuestionId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<Algorithm>(e =>
        {
            e.HasIndex(x => x.Slug).IsUnique();
            e.HasIndex(x => new { x.Category, x.SortOrder });
        });
        b.Entity<BuilderProject>(e =>
        {
            e.HasIndex(x => new { x.UserId, x.UpdatedAt });
            e.HasOne<Account>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<BuilderEntry>(e =>
        {
            e.Property(x => x.Kind).HasMaxLength(8);
            e.Property(x => x.Title).HasMaxLength(120);
            e.HasIndex(x => new { x.ProjectId, x.Ticket });
            e.HasOne<BuilderProject>().WithMany().HasForeignKey(x => x.ProjectId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<Resume>(e =>
        {
            e.Property(x => x.UserId).HasMaxLength(100);
            e.Property(x => x.Title).HasMaxLength(200);
            e.Property(x => x.FileName).HasMaxLength(260);
            e.Property(x => x.FileKind).HasMaxLength(8);
            e.HasIndex(x => new { x.UserId, x.UploadedAt });
            e.HasOne<Account>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<ResumeSkill>(e =>
        {
            e.Property(x => x.Key).HasMaxLength(80);
            e.Property(x => x.DisplayName).HasMaxLength(80);
            e.HasIndex(x => new { x.ResumeId, x.Key }).IsUnique();
            e.HasOne(x => x.Resume).WithMany(r => r.Skills).HasForeignKey(x => x.ResumeId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<MissingTopicRequest>(e =>
        {
            e.Property(x => x.Key).HasMaxLength(80);
            e.Property(x => x.DisplayName).HasMaxLength(80);
            e.Property(x => x.ResolvedBy).HasMaxLength(200);
            e.HasIndex(x => x.Key).IsUnique();
            e.HasIndex(x => new { x.Status, x.LastRequestedAt });
        });
    }

    private sealed class EfTransaction(IDbContextTransaction tx) : IAppTransaction
    {
        public Task CommitAsync(CancellationToken cancellationToken = default) => tx.CommitAsync(cancellationToken);
        public ValueTask DisposeAsync() => tx.DisposeAsync();
    }

    private sealed class NoopTransaction : IAppTransaction
    {
        public Task CommitAsync(CancellationToken cancellationToken = default) => Task.CompletedTask;
        public ValueTask DisposeAsync() => ValueTask.CompletedTask;
    }
}

/// <summary>Used by `dotnet ef` at design time.</summary>
public sealed class DesignTimeFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<AppDbContext>().UseSqlite("Data Source=design.db").Options);
}
