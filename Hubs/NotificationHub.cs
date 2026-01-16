using Microsoft.AspNetCore.SignalR;

namespace MySSRApp.Hubs;

public class NotificationHub : Hub
{
    // Send notification to a specific user
    public async Task SendNotificationToUser(string username, string message)
    {
        await Clients.User(username).SendAsync("ReceiveNotification", new
        {
            message,
            timeStamp = DateTime.UtcNow,
            type = "info"
        });
    }

    // Broadcast notification to all users
    public async Task BroadcastNotification(string message, string type)
    {
        await Clients.All.SendAsync("ReceiveNotification", new
        {
            message,
            timeStamp = DateTime.UtcNow,
            type
        });
    }

    public override async Task OnConnectedAsync()
    {
        Console.WriteLine($"Notification hub - User Connected: {Context.ConnectionId}");
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        if (exception != null)
        {
            Console.WriteLine($"❌ Client disconnected with error: {Context.ConnectionId}");
            Console.WriteLine($"   Error: {exception.Message}");
        }
        else
        {
            Console.WriteLine($"👋 Client disconnected cleanly: {Context.ConnectionId}");
        }
        await base.OnDisconnectedAsync(exception);
    }
}