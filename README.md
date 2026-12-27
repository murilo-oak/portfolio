# Murilo Carvalho | Portfolio

**[murilo-oak.github.io/portfolio](https://murilo-oak.github.io/portfolio/)**

My games, my services and my wood carvings, in English and Portuguese. The street at the top comes from my game Heist &amp; Rush. I modeled it, and it runs live in the browser.

Built with .NET 10, Razor components and Three.js.

## Optimizing the street

| Per frame | Before | Now |
|---|---|---|
| Triangles | 43,488 | 9,764 |
| Draw calls | 35 | 1 |

Same scene, shadows included, on a 1366 × 768 window.

- Buildings, poles, pigeons and motorbike share one mesh and one texture.
- The camera never turns, so the triangles it can't see are gone and the shadows are baked.
- When nothing moves, nothing is drawn.

The code is in [`home-scenes.js`](Portfolio/wwwroot/js/home-scenes.js).

## No .NET in the browser

It started as Blazor WebAssembly, but nobody should download a runtime to read a page. ASP.NET Core now runs only at build time, and [`SiteExporter.cs`](Portfolio/SiteExporter.cs) saves each page as HTML.

## Run

With the .NET 10 SDK, from the `Portfolio` folder:

```bash
dotnet watch                      # develop
dotnet run -- export ../release   # save the static site
```

A push to `master` publishes it.

## License

I made the 3D models, and they can't be sold or used commercially without my written permission. See the [license](Portfolio/wwwroot/models/LICENSE.txt).
