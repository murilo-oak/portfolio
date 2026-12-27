# Murilo Carvalho | Portfolio

.NET / C# developer with a background in computer graphics and technical art.

This is the source code of my portfolio website. The pages are Razor components, and a small C# exporter saves each one as plain HTML.

## Why static pages

The first version ran on Blazor WebAssembly. A portfolio is mostly text and pictures, so visitors would wait for the .NET runtime to download before reading anything. Now .NET does its work once, at build time, and visitors get ready-made HTML.

JavaScript runs only where the page needs it: the 3D scenes (Three.js), the before and after dividers, the example with data and the pigeons.

## Two languages

Every page exists in English and in Portuguese (`/pt/`). The code has the texts in English, and `Resources/Texts.pt-BR.resx` translates them through `IStringLocalizer`. A small script in `App.razor` opens the Portuguese page when the browser is in Portuguese, unless the visitor has chosen a language in the header.

## Run locally

Requires the [.NET 10 SDK](https://dotnet.microsoft.com/download). From the `Portifolio` folder:

```bash
dotnet watch
```

To save the site as static files, in a new folder:

```bash
dotnet run -- export ../release
```

## Where things are

| Folder | What it has |
|---|---|
| `Data/games.json` | The games. Each one becomes a card on the home page and a page of its own |
| `Pages`, `Components`, `Layout` | The Razor components |
| `Resources` | The Portuguese texts |
| `Models` | The game, its links, the languages and the icons |
| `SiteExporter.cs` | Saves every page as HTML |
| `wwwroot` | Styles, scripts, pictures and 3D models |

Each push to `main` or `master` publishes the site on GitHub Pages.

## 3D models

I created the 3D models in this repository. They may not be sold or distributed commercially, on their own or as part of another product, without my written permission. See [their license](Portifolio/wwwroot/models/LICENSE.txt).

## Contact

- [LinkedIn](https://www.linkedin.com/in/murilo-carvalho/)
- [ArtStation](https://www.artstation.com/murilo_oak)
