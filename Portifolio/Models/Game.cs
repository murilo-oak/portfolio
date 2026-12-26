namespace Portifolio.Models;

/// <summary>A game I worked on. The list lives in Data/games.json, and each game gets a page of its own.</summary>
public record Game
{
    public required string Slug { get; init; }
    public required string Title { get; init; }
    public required string Engine { get; init; }
    public required string EngineDetails { get; init; }

    /// <summary>Short text for the card on the home page.</summary>
    public required string Role { get; init; }

    /// <summary>Longer text for the page of the game.</summary>
    public required string Credit { get; init; }

    public required string Summary { get; init; }
    public required string Color { get; init; }

    /// <summary>Picture at the top of the page. Audio Pong has none and shows a drawing.</summary>
    public Cover? Cover { get; init; }

    /// <summary>Describes the picture on the card, when it is not the same as the cover.</summary>
    public string? CardAlt { get; init; }

    /// <summary>A second picture, shown while the mouse is over the card.</summary>
    public bool HasHoverPicture { get; init; }

    public required List<GameLink> Links { get; init; }
    public required List<Solved> Solved { get; init; }

    /// <summary>The pictures in "What I solved" are phone screens, taller than wide.</summary>
    public bool PhoneScreens { get; init; }

    /// <summary>Shows the building that changes its paint as the page scrolls.</summary>
    public bool ShowsPaintJobs { get; init; }

    public string? ArtStationUrl => Links.FirstOrDefault(link => link.Url.Contains("artstation.com"))?.Url;
}

/// <param name="Picture">File name inside img, without the extension.</param>
/// <param name="Wide">The picture takes the full width, above the text.</param>
public record Cover(string Picture, string Alt, string? Position, string? Fit, string? Background, bool Wide = false)
{
    public string? Style => (Position, Fit) switch
    {
        ({ } position, _) => $"object-position:{position}",
        (_, { } fit) => $"object-fit:{fit};background:{Background}",
        _ => null,
    };
}

public record GameLink(string Label, string Url, bool OnCard = true);

/// <summary>A problem I solved in a game, told with one picture.</summary>
public record Solved(string Title, string Text, string Picture, string Alt, string? SoundUrl);
