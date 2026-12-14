using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;

namespace InterviewForge.Application.Content;

/// <summary>Splits the stored follow-ups markdown (a bullet list) into items with a stable key per item.</summary>
public static partial class FollowUps
{
    [GeneratedRegex(@"^\s*(?:[-*+]|\d+[.)])\s+")]
    private static partial Regex Bullet();

    public static IReadOnlyList<string> Parse(string? markdown)
    {
        if (string.IsNullOrWhiteSpace(markdown)) return [];
        var items = new List<string>();
        foreach (var raw in markdown.Split('\n'))
        {
            var line = raw.TrimEnd('\r');
            if (string.IsNullOrWhiteSpace(line)) continue;
            if (Bullet().IsMatch(line) || items.Count == 0) items.Add(Bullet().Replace(line, "").Trim());
            else items[^1] += " " + line.Trim(); // wrapped continuation line
        }
        return items.Where(i => i.Length > 0).ToList();
    }

    /// <summary>Stable across re-imports: hash of the whitespace-normalised, lower-cased text.</summary>
    public static string KeyFor(string text)
    {
        var norm = string.Join(' ', text.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries)).ToLowerInvariant();
        return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(norm)))[..16].ToLowerInvariant();
    }
}
