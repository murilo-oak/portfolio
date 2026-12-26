namespace Portifolio.Models;

/// <summary>A website I link to, with its name and icon.</summary>
public record Website(string Name, string Icon)
{
    /// <summary>Finds the website from the address of a link.</summary>
    public static Website For(string url) => new Uri(url).Host switch
    {
        var host when host.EndsWith("itch.io") => new("itch.io", IconShapes.ItchIo),
        var host when host.EndsWith("steampowered.com") => new("Steam", IconShapes.Steam),
        var host when host.EndsWith("gamejolt.com") => new("Game Jolt", IconShapes.GameJolt),
        var host when host.EndsWith("artstation.com") => new("ArtStation", IconShapes.ArtStation),
        "youtu.be" => new("YouTube", IconShapes.YouTube),
        "repositorio.unesp.br" => new("UNESP", IconShapes.Thesis),
        var host => throw new ArgumentException($"No icon for {host}. Add it to {nameof(Website)}.", nameof(url)),
    };
}
