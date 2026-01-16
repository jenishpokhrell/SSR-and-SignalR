using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using MySSRApp.Hubs;

namespace MySSRApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class NotificationController : ControllerBase
{
    private readonly IHubContext<NotificationHub> _notificationHub;

    public NotificationController(IHubContext<NotificationHub> notificationHub)
    {
        _notificationHub = notificationHub;
    }

    [HttpPost("send")]
    public async Task<IActionResult> SendNotification([FromBody] NotificationRequest request)
    {
        await _notificationHub.Clients.All.SendAsync("ReceiveNoification", new
        {
            message = request.Message,
            timeStamp = DateTime.UtcNow,
            type = request.Type ?? "info"
        });

        return Ok(new { success = true, message = "Notification sent" });
    }

    [HttpGet("test")]
    public async Task<IActionResult> SendTestNotification()
    {
        var messages = new[]{
            "New product launched! 🚀",
            "System maintenance in 10 minutes ⚠️",
            "You have a new message 📧",
            "Special offer: 50% off! 🎉",
            "Your order has been shipped! 📦",
            "Someone liked your post! ❤️",
            "You have 3 unread messages 💬",
            "Weekly report is ready! 📊"
        };

        var randomMessage = messages[Random.Shared.Next(messages.Length)];

        Console.WriteLine($"📤 Broadcasting notification: {randomMessage}");

        await _notificationHub.Clients.All.SendAsync("ReceiveNotification", new
        {
            message = randomMessage,
            timeStamp = DateTime.UtcNow,
            type = "info"
        });

        return Ok(new {success = true, message = randomMessage});
    }
}

public record NotificationRequest(string Message, string? Type);
