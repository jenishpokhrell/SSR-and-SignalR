using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.SpaServices.AngularCli;
using MySSRApp.Hubs;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddSignalR();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
    {
        policy.WithOrigins("http://localhost:4000")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();;
    });
});

builder.Services.AddSpaStaticFiles(configuration =>
{
    configuration.RootPath = "client-app/dist/client-app/browser";
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();

    app.Use(async (context, next) =>
    {
        try
        {
            await next();
        }
        catch (Exception ex)
        {
            Console.WriteLine($"ERROR: {ex.Message}");
            Console.WriteLine($"ERROR: {ex.StackTrace}");
            throw;
        }
    });
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowAngular");
app.UseWebSockets();
app.UseHttpsRedirection();

//Serve static files for angular
app.UseStaticFiles();
if (!app.Environment.IsDevelopment())
{
    app.UseSpaStaticFiles();
}


app.UseRouting();
app.UseAuthorization();

app.MapControllers();


app.MapHub<ChatHub>("/hubs/chat");
app.MapHub<NotificationHub>("/hubs/notification");

if (app.Environment.IsDevelopment())
{
    app.MapWhen(
        ctx => !ctx.Request.Path.StartsWithSegments("/api")
            && !ctx.Request.Path.StartsWithSegments("/hubs"),
        builder => builder.UseSpa(spa =>
        {
            spa.Options.SourcePath = "client-app";
            spa.Options.StartupTimeout = TimeSpan.FromSeconds(120);
            spa.UseProxyToSpaDevelopmentServer("http://localhost:4000");
        })
    );
}
else
{
    app.MapFallbackToFile("index.html");
}

app.Run();