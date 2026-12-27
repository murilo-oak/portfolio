namespace Portifolio;

/// <param name="BasePath">Where the site lives. GitHub Pages serves project sites from /repository-name/.</param>
public record SiteOptions(string BasePath)
{
    /// <summary>Search engines need full addresses to know that a page also exists in another language.</summary>
    public string Address => $"https://murilo-oak.github.io{BasePath}";
}
