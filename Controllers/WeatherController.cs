using Microsoft.AspNetCore.Mvc;
using MySSRApp.Models;

namespace MySSRApp.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class WeatherController : ControllerBase
    {
        private static readonly string[] Summaries = new[]
        {
            "Freezing", "Bracing", "Chilly", "Cool", "Mild",
            "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
        };

        [HttpGet]
        public IActionResult Get()
        {
            try
            {
                var forecasts = Enumerable.Range(1, 5).Select(index =>
                {
                    var tempC = Random.Shared.Next(-20, 55);
                    return new WeatherForecast
                    {
                        Date = DateTime.Now.AddDays(index),
                        TemperatureC = tempC,
                        TemperatureF = 32 + (int)(tempC * 1.8),
                        Summary = Summaries[Random.Shared.Next(Summaries.Length)]
                    };
                })
                .ToArray();

                return Ok(forecasts);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"ERROR: {ex.Message}");
                return StatusCode(500, new { error = ex.Message });
            }
        }
    }
}