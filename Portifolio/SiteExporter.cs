using Portifolio.Models;

namespace Portifolio;

/// <summary>
/// Saves the site as plain files. Visitors get ready-made HTML, so they never wait for .NET to download.
/// </summary>
public static class SiteExporter
{
    public static async Task ExportAsync(WebApplication app, string folder)
    {
        var games = app.Services.GetRequiredService<GameCatalog>().Games;
        var pages = new Dictionary<string, string>
        {
            ["not-found"] = "404.html",// GitHub Pages shows this file when an address does not exist
        };
        foreach (var language in Language.All)
        {
            pages[language.Folder] = $"{language.Folder}index.html";
            foreach (var game in games)
                pages[$"{language.Folder}games/{game.Slug}"] = $"{language.Folder}games/{game.Slug}/index.html";
        }

        if (Directory.Exists(folder) && Directory.EnumerateFileSystemEntries(folder).Any())
            throw new IOException($"{folder} is not empty. Choose a new folder.");
        CopyFolder(app.Environment.WebRootPath, folder);

        using var http = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };
        foreach (var (address, file) in pages)
        {
            var path = Path.Combine(folder, file);
            Directory.CreateDirectory(Path.GetDirectoryName(path)!);
            await File.WriteAllTextAsync(path, await http.GetStringAsync(address));
            Console.WriteLine(file);
        }
    }

    private static void CopyFolder(string from, string to)
    {
        foreach (var file in Directory.EnumerateFiles(from, "*", SearchOption.AllDirectories))
        {
            var copy = Path.Combine(to, Path.GetRelativePath(from, file));
            Directory.CreateDirectory(Path.GetDirectoryName(copy)!);
            File.Copy(file, copy);
        }
    }
}
