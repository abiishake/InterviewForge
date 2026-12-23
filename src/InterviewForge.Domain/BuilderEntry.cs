namespace InterviewForge.Domain;

/// <summary>A learner's own note or extra step, attached to a ticket of a saved builder project.</summary>
public sealed class BuilderEntry
{
    public const string Note = "note";
    public const string Step = "step";

    public int Id { get; set; }
    public int ProjectId { get; set; }
    public int Ticket { get; set; }
    public required string Kind { get; set; }
    public string Title { get; set; } = "";
    public string Body { get; set; } = "";
    public string Code { get; set; } = "";
    public bool Done { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
