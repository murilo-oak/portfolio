using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.StaticFiles;
using Microsoft.Extensions.WebEncoders;
using Portifolio;
using Portifolio.Models;
using System.Text.Encodings.Web;
using System.Text.Unicode;

// dotnet watch                              opens the site while I work on it
// dotnet run -- export <folder> [base]      saves every page as plain HTML, ready for GitHub Pages
var export = args is ["export", ..];

var builder = WebApplication.CreateBuilder(export ? [] : args);
builder.Services.AddRazorComponents();
builder.Services.AddLocalization(options => options.ResourcesPath = "Resources");
builder.Services.AddSingleton<GameCatalog>();
builder.Services.AddSingleton<FileVersions>();
builder.Services.AddSingleton(new SiteOptions(BasePath: export && args.Length > 2 ? args[2] : "/"));
builder.Services.Configure<WebEncoderOptions>(options =>
    options.TextEncoderSettings = new TextEncoderSettings(UnicodeRanges.All));

if (export)
{
    builder.WebHost.UseUrls("http://127.0.0.1:0");
    builder.Logging.SetMinimumLevel(LogLevel.Warning);
}

var app = builder.Build();
app.UseStaticFiles(new StaticFileOptions
{
    // ASP.NET does not know 3D models, and would answer that the file does not exist.
    ContentTypeProvider = new FileExtensionContentTypeProvider { Mappings = { [".glb"] = "model/gltf-binary" } },
});

// The address says the language: /games/heist-rush is in English and /pt/games/heist-rush in Portuguese.
var languages = Language.All.Select(language => language.Code).ToArray();
app.UseRequestLocalization(options =>
{
    options.SetDefaultCulture(Language.English.Code).AddSupportedCultures(languages).AddSupportedUICultures(languages);
    options.RequestCultureProviders =
    [
        new CustomRequestCultureProvider(context =>
            Task.FromResult<ProviderCultureResult?>(new(Language.Of(context.Request.Path).Code))),
    ];
});

app.UseAntiforgery();
app.MapRazorComponents<App>();

if (!export)
{
    app.Run();
    return;
}

await app.StartAsync();
await SiteExporter.ExportAsync(app, args.ElementAtOrDefault(1) ?? "release");
await app.StopAsync();
