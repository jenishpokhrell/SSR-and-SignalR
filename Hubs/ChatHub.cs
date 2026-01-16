using Microsoft.AspNetCore.SignalR;

namespace MySSRApp.Hubs;

public class ChatHub : Hub
{
    // Static dictionary to track online users
    private static readonly Dictionary<string, string> OnlineUsers = new();

    // Called when a client connects
    public override async Task OnConnectedAsync()
    {
        var connectionId = Context.ConnectionId;
        await Clients.All.SendAsync("UserConnected", connectionId);

        Console.WriteLine($"UserConnected: {connectionId}");
        await base.OnConnectedAsync();
    }

    // Called when a client disconnects
    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var connectionId = Context.ConnectionId;

        //Remove users from online list
        if (OnlineUsers.ContainsKey(connectionId))
        {
            var username = OnlineUsers[connectionId];
            OnlineUsers.Remove(connectionId);

            await Clients.All.SendAsync("UserDisconnected", username, OnlineUsers.Values.ToList());
            Console.WriteLine($"UserDisconnected: {connectionId}");
        }

        await base.OnDisconnectedAsync(exception);
    }

    // Users join with a username
    public async Task JoinChat(string username)
    {
        var connectionId = Context.ConnectionId;
        OnlineUsers[connectionId] = username;

        await Clients.All.SendAsync("UserJoined", username, OnlineUsers.Values.ToList());

        //Console.WriteLine($"{username}, joined the chat");
    }

    public async Task SendMessage(string username, string message)
    {
        var timeStamp = DateTime.Now;

        await Clients.All.SendAsync("ReceiveMessage", new
        {
            username,
            message,
            timeStamp = timeStamp.ToString("yyyy-MM-dd HH:mm:ss"),
        });

        //Console.WriteLine($"{username}: {message}");
    }

    public async Task UserTyping(string username)
    {
        await Clients.Others.SendAsync("UserIsTyping", username);
    }

    public async Task UserStoppedTyping(string username)
    {
        await Clients.Others.SendAsync("UserStoppedTyping", username);
    }
}