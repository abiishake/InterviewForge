using System.Net;
using System.Net.Http.Json;
using InterviewForge.Application;
using InterviewForge.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.EntityFrameworkCore;

namespace InterviewForge.IntegrationTests;

public class BuilderTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private async Task<HttpClient> Member()
    {
        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-InterviewForge", "1");
        (await client.PostAsJsonAsync("/api/auth/register", new {
            username = "b" + Guid.NewGuid().ToString("N")[..16], name = "Builder",
            email = Guid.NewGuid() + "@example.test", password = "Test-only-member-pass-123"
        })).EnsureSuccessStatusCode();
        return client;
    }

    [Theory]
    [InlineData("minimal", "postgres", 119, 295)]
    [InlineData("controllers", "sqlserver", 123, 305)]
    [InlineData("minimal", "sqlite", 119, 292)]
    [InlineData("controllers", "sqlite", 123, 302)]
    public async Task Backend_requires_completed_inventory_and_locks_provider(string style, string provider, int boundary, int end)
    {
        var a = await Member();
        var b = await Member();
        var start = await a.PostAsJsonAsync("/api/builder", new StartBuilder("Shop", "modular", style));
        var project = await start.Content.ReadFromJsonAsync<BuilderSummary>();
        var path = $"/api/builder/{project!.Id}";
        var next = $"{path}/backend/{provider}";
        Assert.Equal(HttpStatusCode.Conflict, (await a.PutAsync(next, null)).StatusCode);
        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var row = db.BuilderProjects.Where(p => p.Id == project.Id);
        await row.ExecuteUpdateAsync(update => update.SetProperty(p => p.CompletedLines, boundary));
        Assert.Equal(HttpStatusCode.BadRequest, (await a.PutAsync($"{path}/lines/{boundary}", null)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await b.PutAsync(next, null)).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await a.PutAsync($"{path}/backend/unknown", null)).StatusCode);
        var saved = await (await a.PutAsync(next, null)).Content.ReadFromJsonAsync<BuilderSummary>();
        Assert.Equal(boundary, saved!.CompletedLines);
        Assert.Equal(2, saved.CurriculumVersion);
        Assert.Equal(HttpStatusCode.Conflict, (await a.PutAsync($"{path}/backend/sqlite", null)).StatusCode);
        (await a.PutAsync($"{path}/lines/{boundary}", null)).EnsureSuccessStatusCode();
        var resumed = Assert.Single((await a.GetFromJsonAsync<BuilderSummary[]>("/api/builder"))!);
        Assert.Equal(provider, resumed.DatabaseProvider);
        Assert.Equal(boundary + 1, resumed.CompletedLines);
        await row.ExecuteUpdateAsync(update => update.SetProperty(p => p.CompletedLines, end-1));
        (await a.PutAsync($"{path}/lines/{end-1}", null)).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.BadRequest, (await a.PutAsync($"{path}/lines/{end}", null)).StatusCode);
    }

    [Theory]
    [InlineData("modular", 288)]
    [InlineData("services", 432)]
    public async Task Later_sprints_preserve_progress_and_require_sequential_owner_transitions(string architecture, int identitySteps)
    {
        var owner = await Member();
        var other = await Member();
        var start = await owner.PostAsJsonAsync("/api/builder", new StartBuilder("Series", architecture, "controllers"));
        var project = await start.Content.ReadFromJsonAsync<BuilderSummary>();
        var path = $"/api/builder/{project!.Id}";
        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var row = db.BuilderProjects.Where(p => p.Id == project.Id);
        Assert.Equal(HttpStatusCode.Conflict, (await owner.PutAsync($"{path}/sprints/3", null)).StatusCode);
        await row.ExecuteUpdateAsync(u => u.SetProperty(p => p.CompletedLines, 123));
        (await owner.PutAsync($"{path}/backend/postgres", null)).EnsureSuccessStatusCode();
        var end = 305;
        var counts = BuilderService.Steps(new() { UserId = "", Name = "", Architecture = architecture, ApiStyle = "controllers", DatabaseProvider = "postgres" })[2..];
        Assert.Equal(10, counts.Length);
        Assert.Equal(identitySteps, counts[0]);
        for (var i = 0; i < counts.Length; i++)
        {
            var url = $"{path}/sprints/{i+3}";
            Assert.Equal(HttpStatusCode.Conflict, (await owner.PutAsync(url, null)).StatusCode);
            await row.ExecuteUpdateAsync(u => u.SetProperty(p => p.CompletedLines, end));
            Assert.Equal(HttpStatusCode.NotFound, (await other.PutAsync(url, null)).StatusCode);
            Assert.Equal(HttpStatusCode.Conflict, (await owner.PutAsync($"{path}/sprints/{i+4}", null)).StatusCode);
            var requests = await Task.WhenAll(owner.PutAsync(url, null), owner.PutAsync(url, null));
            var saved = await Assert.Single(requests.Where(x => x.IsSuccessStatusCode)).Content.ReadFromJsonAsync<BuilderSummary>();
            Assert.Equal(i+3, saved!.CurriculumVersion);
            Assert.Equal("postgres", saved.DatabaseProvider);
            Assert.Equal(end, saved.CompletedLines);
            (await owner.PutAsync($"{path}/lines/{end}", null)).EnsureSuccessStatusCode();
            end += counts[i];
        }
        await row.ExecuteUpdateAsync(u => u.SetProperty(p => p.CompletedLines, end-1));
        (await owner.PutAsync($"{path}/lines/{end-1}", null)).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.BadRequest, (await owner.PutAsync($"{path}/lines/{end}", null)).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await owner.PutAsync($"{path}/sprints/12", null)).StatusCode);
    }

    [Fact]
    public async Task Only_the_owner_can_rename_or_delete_a_project()
    {
        var owner = await Member();
        var other = await Member();
        var start = await owner.PostAsJsonAsync("/api/builder", new StartBuilder("Shop", "modular", "minimal"));
        var project = await start.Content.ReadFromJsonAsync<BuilderSummary>();
        var url = $"/api/builder/{project!.Id}";
        (await owner.PutAsync(url + "/lines/0", null)).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.NotFound, (await other.PutAsJsonAsync(url, new RenameBuilder("Taken"))).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await other.DeleteAsync(url)).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await owner.PutAsJsonAsync(url, new RenameBuilder("  "))).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await owner.PutAsJsonAsync(url, new RenameBuilder(new string('x', 81)))).StatusCode);
        (await owner.PutAsJsonAsync(url, new RenameBuilder("  Warehouse  "))).EnsureSuccessStatusCode();
        var renamed = Assert.Single((await owner.GetFromJsonAsync<BuilderSummary[]>("/api/builder"))!);
        Assert.Equal("Warehouse", renamed.Name);
        Assert.Equal(1, renamed.CompletedLines);
        Assert.Equal(HttpStatusCode.NoContent, (await owner.DeleteAsync(url)).StatusCode);
        Assert.Empty((await owner.GetFromJsonAsync<BuilderSummary[]>("/api/builder"))!);
        Assert.Equal(HttpStatusCode.NotFound, (await owner.DeleteAsync(url)).StatusCode);
    }

    [Fact]
    public async Task Progress_is_ordered_private_and_durable()
    {
        const string url = "/api/builder";
        Assert.Equal(HttpStatusCode.Unauthorized, (await factory.CreateClient().GetAsync(url)).StatusCode);
        var a = await Member();
        var b = await Member();
        Assert.Equal(HttpStatusCode.BadRequest, (await a.PostAsJsonAsync(url, new StartBuilder("Test", "invalid", "minimal"))).StatusCode);
        var response = await a.PostAsJsonAsync(url, new { name = "Shop", architecture = "services", apiStyle = "controllers", userId = "admin" });
        var p = await response.Content.ReadFromJsonAsync<BuilderSummary>();
        var line = $"{url}/{p!.Id}/lines/";
        Assert.Empty((await b.GetFromJsonAsync<BuilderSummary[]>(url))!);
        Assert.Equal(HttpStatusCode.NotFound, (await b.PutAsync(line + 0, null)).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await a.PutAsync(line + 2, null)).StatusCode);
        var writes = await Task.WhenAll(a.PutAsync(line + 0, null), a.PutAsync(line + 0, null));
        Assert.Single(writes.Where(r => r.IsSuccessStatusCode));
        Assert.Equal(1, Assert.Single((await a.GetFromJsonAsync<BuilderSummary[]>(url))!).CompletedLines);
    }
}
