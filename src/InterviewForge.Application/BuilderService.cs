using System.Text.Json;
using InterviewForge.Application.Common;
using InterviewForge.Domain;
using Microsoft.EntityFrameworkCore;

namespace InterviewForge.Application;

public record StartBuilder(string Name, string Architecture, string ApiStyle);
public record RenameBuilder(string Name);
public record BuilderSummary(int Id, string Name, string Architecture, string ApiStyle, int CurriculumVersion, int CompletedLines, string? DatabaseProvider)
{
    public static BuilderSummary From(BuilderProject p) =>
        new(p.Id, p.Name, p.Architecture, p.ApiStyle, p.CurriculumVersion, p.CompletedLines, p.DatabaseProvider);
}

public sealed class BuilderService(IAppDbContext db, ICurrentUser user, IClock clock)
{
    internal static readonly SemaphoreSlim Writes = new(1, 1);
    private IQueryable<BuilderProject> Mine => db.BuilderProjects.Where(p => p.UserId == user.UserId);

    public async Task<IEnumerable<BuilderSummary>> List(CancellationToken ct) =>
        (await Mine.AsNoTracking().OrderByDescending(p => p.UpdatedAt).ToListAsync(ct)).Select(BuilderSummary.From);

    public async Task<BuilderSummary> Start(StartBuilder input, CancellationToken ct)
    {
        var name = ValidName(input.Name);
        if (input.Architecture is not ("modular" or "services") || input.ApiStyle is not ("minimal" or "controllers"))
            throw new ValidationException("stack", "Choose a supported OrderFlow stack.");

        await Writes.WaitAsync(ct);
        try
        {
            var project = new BuilderProject
            {
                UserId = user.UserId, Name = name, Architecture = input.Architecture,
                ApiStyle = input.ApiStyle, UpdatedAt = clock.UtcNow, CurriculumVersion = 1
            };
            db.BuilderProjects.Add(project);
            await db.SaveChangesAsync(ct);
            return BuilderSummary.From(project);
        }
        finally { Writes.Release(); }
    }

    public Task<BuilderSummary> Rename(int id, RenameBuilder input, CancellationToken ct)
    {
        var name = ValidName(input.Name);
        return Update(id, project => project.Name = name, ct);
    }

    /// <summary>Removes the saved project and its progress. The learner's local source is never touched.</summary>
    public async Task Delete(int id, CancellationToken ct)
    {
        await Writes.WaitAsync(ct);
        try
        {
            if (await Mine.Where(p => p.Id == id).ExecuteDeleteAsync(ct) == 0)
                throw NotFoundException.For("Project", id);
        }
        finally { Writes.Release(); }
    }

    private static string ValidName(string? name)
    {
        if (string.IsNullOrWhiteSpace(name) || name.Trim().Length > 80)
            throw new ValidationException("name", "Choose a project name of up to 80 characters.");
        return name.Trim();
    }

    // Generated from the lessons by "node scripts/check-series.mjs --write"; CI rejects a stale file.
    private static readonly Dictionary<string, int[]> SprintSteps = LoadSprintSteps();

    private static Dictionary<string, int[]> LoadSprintSteps()
    {
        using var file = typeof(BuilderService).Assembly.GetManifestResourceStream("builder-steps.json")!;
        return JsonSerializer.Deserialize<Dictionary<string, int[]>>(file)!;
    }

    /// <summary>Steps in each sprint. The database is chosen after sprint 1, whose length does not depend on it.</summary>
    internal static int[] Steps(BuilderProject p) => SprintSteps[$"{p.Architecture}/{p.ApiStyle}/{p.DatabaseProvider ?? "sqlite"}"];

    private static int Limit(BuilderProject p) => Steps(p).Take(p.CurriculumVersion).Sum();

    public Task<BuilderSummary> StartSprint(int id, int sprint, CancellationToken ct) =>
        Update(id, project =>
        {
            if (sprint < 3 || sprint > Steps(project).Length || project.DatabaseProvider is null ||
                sprint != project.CurriculumVersion + 1 || project.CompletedLines != Limit(project))
                throw new ConflictException("BUILDER_SPRINT", "Finish the current sprint before starting the next one.");
            project.CurriculumVersion = sprint;
        }, ct);

    public Task<BuilderSummary> Continue(int id, string provider, CancellationToken ct) =>
        Update(id, project =>
        {
            if (provider is not ("sqlite" or "postgres" or "sqlserver"))
                throw new ValidationException("provider", "Select an available database.");
            if (project.CompletedLines != Limit(project) || project.DatabaseProvider is not null)
                throw new ConflictException("BUILDER_SPRINT", "Finish the inventory sprint and choose a database once.");
            project.DatabaseProvider = provider;
            project.CurriculumVersion = 2;
        }, ct);

    public Task<BuilderSummary> Complete(int id, int line, CancellationToken ct) =>
        Update(id, project =>
        {
            if (line != project.CompletedLines)
                throw new ConflictException("BUILDER_PROGRESS", "Reload to resume the latest saved line.");
            if (line >= Limit(project))
                throw new ValidationException("line", "This sprint is already complete.");
            project.CompletedLines++;
        }, ct);

    private async Task<BuilderSummary> Update(int id, Action<BuilderProject> change, CancellationToken ct)
    {
        await Writes.WaitAsync(ct);
        try
        {
            var project = await Mine.SingleOrDefaultAsync(p => p.Id == id, ct)
                ?? throw NotFoundException.For("Project", id);
            change(project);
            project.UpdatedAt = clock.UtcNow;
            await db.SaveChangesAsync(ct);
            return BuilderSummary.From(project);
        }
        finally { Writes.Release(); }
    }
}
