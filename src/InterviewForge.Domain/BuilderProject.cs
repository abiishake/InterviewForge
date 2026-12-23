namespace InterviewForge.Domain;

public sealed class BuilderProject
{
    public int Id { get; set; }
    public required string UserId { get; set; }
    public required string Name { get; set; }
    public required string Architecture { get; set; }
    public required string ApiStyle { get; set; }
    public int CurriculumVersion { get; set; }
    public string? DatabaseProvider { get; set; }
    public int CompletedLines { get; set; }
    public DateTime UpdatedAt { get; set; }
}
