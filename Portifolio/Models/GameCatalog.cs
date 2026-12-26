using System.Text.Json;

namespace Portifolio.Models;

/// <summary>Reads the games once, when the program starts.</summary>
public class GameCatalog
{
    public IReadOnlyList<Game> Games { get; }

    public GameCatalog(IWebHostEnvironment environment)
    {
        var file = Path.Combine(environment.ContentRootPath, "Data", "games.json");
        Games = JsonSerializer.Deserialize<List<Game>>(File.ReadAllText(file), JsonSerializerOptions.Web)
            ?? throw new InvalidDataException($"{file} is empty.");
    }

    public Game? Find(string slug) => Games.FirstOrDefault(game => game.Slug == slug);
}
