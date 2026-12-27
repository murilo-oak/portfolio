using System.Globalization;

namespace Portifolio.Models;

/// <summary>A language of the site. English lives at the root, and each other language in a folder of its own.</summary>
/// <param name="Code">The culture, also used in the lang attribute.</param>
/// <param name="Folder">Start of the address of every page in this language.</param>
public record Language(string Code, string Name, string ShortName, string Folder)
{
    public static readonly Language English = new("en", "English", "EN", "");
    public static readonly Language Portuguese = new("pt-BR", "Português", "PT", "pt/");
    public static readonly Language[] All = [English, Portuguese];

    /// <summary>The language of the page being rendered.</summary>
    public static Language Current => All.First(language => language.Code == CultureInfo.CurrentUICulture.Name);

    public Language Other => this == English ? Portuguese : English;

    /// <summary>Finds the language of an address, such as pt/games/heist-rush.</summary>
    public static Language Of(string address) =>
        $"{address.Trim('/')}/".StartsWith(Portuguese.Folder) ? Portuguese : English;

    /// <summary>The address of the same page in this language. A page that does not exist leads to the home page.</summary>
    public string AddressOf(string address)
    {
        var page = $"{address.Trim('/')}/"[Of(address).Folder.Length..].TrimStart('/');
        return page == "not-found/" ? Folder : Folder + page;
    }
}
