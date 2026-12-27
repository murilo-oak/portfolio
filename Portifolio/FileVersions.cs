using Microsoft.AspNetCore.Components;
using System.Security.Cryptography;

namespace Portifolio;

/// <summary>
/// Adds a version to the address of each style and script, such as css/site.css?v=1a2b3c4d. It changes with the file,
/// so a browser never uses an old style that it kept with a new page.
/// </summary>
public class FileVersions(IWebHostEnvironment environment)
{
    public string AddressOf(string file)
    {
        var hash = SHA256.HashData(File.ReadAllBytes(Path.Combine(environment.WebRootPath, file)));
        return $"{file}?v={Convert.ToHexStringLower(hash)[..8]}";
    }

    /// <summary>Tells the browser the address of the scripts that other scripts import.</summary>
    public ImportMapDefinition Scripts => new(
        Directory.EnumerateFiles(Path.Combine(environment.WebRootPath, "js"), "*.js")
            .Select(path => $"js/{Path.GetFileName(path)}")
            .Order(StringComparer.Ordinal)
            .ToDictionary(file => $"./{file}", file => $"./{AddressOf(file)}"),
        scopes: null,
        integrity: null);
}
