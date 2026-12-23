using InterviewForge.Application.Common;
using InterviewForge.Domain;
using Microsoft.EntityFrameworkCore;

namespace InterviewForge.Application;

public record NewBuilderEntry(int Ticket, string Kind, string? Title, string? Body, string? Code);
public record EditBuilderEntry(string? Title, string? Body, string? Code, bool Done);
public record BuilderEntryDto(int Id, int Ticket, string Kind, string Title, string Body, string Code, bool Done, DateTime CreatedAt)
{
    public static BuilderEntryDto From(BuilderEntry e) => new(e.Id, e.Ticket, e.Kind, e.Title, e.Body, e.Code, e.Done, e.CreatedAt);
}

/// <summary>Private notes and extra steps. They never count toward guided progress.</summary>
public sealed class BuilderJournal(IAppDbContext db, ICurrentUser user, IClock clock)
{
    public const int MaxEntries = 500, MaxTitle = 120, MaxText = 8000;

    private IQueryable<BuilderProject> Mine => db.BuilderProjects.Where(p => p.UserId == user.UserId);
    private IQueryable<BuilderEntry> Entries(int project) =>
        db.BuilderEntries.Where(e => e.ProjectId == project && Mine.Any(p => p.Id == e.ProjectId));

    public async Task<IEnumerable<BuilderEntryDto>> List(int project, CancellationToken ct)
    {
        await RequireProject(project, ct);
        return (await Entries(project).AsNoTracking().OrderBy(e => e.Ticket).ThenBy(e => e.Id).ToListAsync(ct)).Select(BuilderEntryDto.From);
    }

    public Task<BuilderEntryDto> Add(int project, NewBuilderEntry input, CancellationToken ct) => Write(async () =>
    {
        await RequireProject(project, ct);
        if (input.Kind is not (BuilderEntry.Note or BuilderEntry.Step))
            throw new ValidationException("kind", "Add a note or a step.");
        if (input.Ticket is < 1 or > 9999)
            throw new ValidationException("ticket", "Choose a ticket from the roadmap.");
        if (await Entries(project).CountAsync(ct) >= MaxEntries)
            throw new ValidationException("entries", $"A project can hold up to {MaxEntries} notes and steps.");
        var entry = new BuilderEntry { ProjectId = project, Ticket = input.Ticket, Kind = input.Kind, CreatedAt = clock.UtcNow };
        Fill(entry, input.Title, input.Body, input.Code);
        db.BuilderEntries.Add(entry);
        await db.SaveChangesAsync(ct);
        return BuilderEntryDto.From(entry);
    }, ct);

    public Task<BuilderEntryDto> Edit(int project, int id, EditBuilderEntry input, CancellationToken ct) => Write(async () =>
    {
        var entry = await Entries(project).SingleOrDefaultAsync(e => e.Id == id, ct) ?? throw NotFoundException.For("Entry", id);
        Fill(entry, input.Title, input.Body, input.Code);
        entry.Done = entry.Kind == BuilderEntry.Step && input.Done;
        await db.SaveChangesAsync(ct);
        return BuilderEntryDto.From(entry);
    }, ct);

    public Task Delete(int project, int id, CancellationToken ct) => Write(async () =>
        await Entries(project).Where(e => e.Id == id).ExecuteDeleteAsync(ct) == 0 ? throw NotFoundException.For("Entry", id) : true, ct);

    private void Fill(BuilderEntry entry, string? title, string? body, string? code)
    {
        var step = entry.Kind == BuilderEntry.Step;
        entry.Title = step ? (title ?? "").Trim() : "";
        entry.Body = (body ?? "").Trim();
        entry.Code = step ? (code ?? "").TrimEnd() : "";
        if (step && entry.Title.Length is 0 or > MaxTitle)
            throw new ValidationException("title", $"Give the step a title of up to {MaxTitle} characters.");
        if (!step && entry.Body.Length == 0)
            throw new ValidationException("body", "Write something in the note first.");
        if (entry.Body.Length > MaxText || entry.Code.Length > MaxText)
            throw new ValidationException("body", $"Keep text and code under {MaxText} characters each.");
        entry.UpdatedAt = clock.UtcNow;
    }

    private async Task RequireProject(int project, CancellationToken ct)
    {
        if (!await Mine.AnyAsync(p => p.Id == project, ct)) throw NotFoundException.For("Project", project);
    }

    private static async Task<T> Write<T>(Func<Task<T>> change, CancellationToken ct)
    {
        await BuilderService.Writes.WaitAsync(ct);
        try { return await change(); }
        finally { BuilderService.Writes.Release(); }
    }
}
