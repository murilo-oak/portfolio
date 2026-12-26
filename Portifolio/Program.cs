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
builder.Services.AddSingleton<GameCatalog>();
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
