using InterviewForge.Application;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InterviewForge.Api;

[Authorize, ApiController, Route("api/builder")]
public sealed class BuilderController(BuilderService builder, BuilderJournal journal) : ControllerBase
{
    [HttpGet]
    public Task<IEnumerable<BuilderSummary>> List(CancellationToken ct) => builder.List(ct);

    [HttpPost]
    public Task<BuilderSummary> Start(StartBuilder input, CancellationToken ct) => builder.Start(input, ct);

    [HttpPut("{id:int}")]
    public Task<BuilderSummary> Rename(int id, RenameBuilder input, CancellationToken ct) => builder.Rename(id, input, ct);

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct) { await builder.Delete(id, ct); return NoContent(); }

    [HttpPut("{id:int}/backend/{provider}")]
    public Task<BuilderSummary> Continue(int id, string provider, CancellationToken ct) => builder.Continue(id, provider, ct);

    [HttpPut("{id:int}/sprints/{sprint:int}")]
    public Task<BuilderSummary> StartSprint(int id, int sprint, CancellationToken ct) => builder.StartSprint(id, sprint, ct);

    [HttpPut("{id:int}/lines/{line:int}")]
    public Task<BuilderSummary> Complete(int id, int line, CancellationToken ct) => builder.Complete(id, line, ct);

    [HttpGet("{id:int}/entries")]
    public Task<IEnumerable<BuilderEntryDto>> Entries(int id, CancellationToken ct) => journal.List(id, ct);

    [HttpPost("{id:int}/entries")]
    public Task<BuilderEntryDto> AddEntry(int id, NewBuilderEntry input, CancellationToken ct) => journal.Add(id, input, ct);

    [HttpPut("{id:int}/entries/{entry:int}")]
    public Task<BuilderEntryDto> EditEntry(int id, int entry, EditBuilderEntry input, CancellationToken ct) => journal.Edit(id, entry, input, ct);

    [HttpDelete("{id:int}/entries/{entry:int}")]
    public async Task<IActionResult> DeleteEntry(int id, int entry, CancellationToken ct) { await journal.Delete(id, entry, ct); return NoContent(); }
}
