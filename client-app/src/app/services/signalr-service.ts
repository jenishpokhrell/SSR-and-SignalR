import { Injectable } from '@angular/core';
import { ChatModel } from '../models/ChatModel';
import { BehaviorSubject } from 'rxjs';
import * as signalR from '@microsoft/signalR'; 
import { NotificationModel } from '../models/NotificationModel';

@Injectable({
  providedIn: 'root',
})
export class SignalrService {
  private chatConnection: signalR.HubConnection | null = null;
  private notificationConnection: signalR.HubConnection | null = null;

  // Observables for chat
  private messageSubject = new BehaviorSubject<ChatModel[]>([]);
  public messages$ = this.messageSubject.asObservable();

  private onlineUsersSubject = new BehaviorSubject<string[]>([]);
  public onlineUsers$ = this.onlineUsersSubject.asObservable();

  private typingUserSubject = new BehaviorSubject<string[]>([]);
  public typingUser$ = this.typingUserSubject.asObservable();

  private joinedUserSubject = new BehaviorSubject<string[]>([]);
  public joinedUser$ = this.joinedUserSubject.asObservable();

  // private leftUserSubject = new BehaviorSubject<string[]>([]);
  // public leftUser$ = this.joinedUserSubject.asObservable();

  // Observables for notifications
  private notificationsSubject = new BehaviorSubject<NotificationModel[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();

  //Connection Statuc
  private chatConnectedSubject = new BehaviorSubject<boolean>(false)
  public chatConnected$ = this.chatConnectedSubject.asObservable();

  constructor(){}

  // CHAT METHODS

  async startChatConnection(username: string): Promise<void>{
    this.chatConnection= new signalR.HubConnectionBuilder()
    .withUrl('http://localhost:5012/hubs/chat', {
      skipNegotiation: true,
      transport: signalR.HttpTransportType.WebSockets
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build();


    // Listen for incoming messages

    this.chatConnection.on('ReceiveMessage', (data: ChatModel) => {
      const messages = this.messageSubject.value;
      this.messageSubject.next([...messages, data]);
    });

    // =============== listen for users joined ===============

    this.chatConnection.on('UserJoined', (username: string, onlineUsers: string[]) => {
      this.onlineUsersSubject.next(onlineUsers);
      console.log(`${username} joined. Online users: `, onlineUsers);
    });

    // ================== listen for users left ==============
    this.chatConnection.on('UserLeft', (username: string, onlineUsers: string[]) => {
      this.onlineUsersSubject.next(onlineUsers);
      console.log(`${username} joined. Online Users: `, onlineUsers);
    });

    // ================= listen for user is typing ===================
    this.chatConnection.on('UserIsTyping', (username: string) => {
      const typing = this.typingUserSubject.value;
      if(!typing.includes(username))
        this.typingUserSubject.next([...typing, username]);
    });

    // ================= listen for stopped typing ===================
    this.chatConnection.on('UserStoppedTyping', (username: string) => {
      const typing = this.typingUserSubject.value;
      this.typingUserSubject.next(typing.filter(u => u !== username));
    });

    // =================== Reconnection handlers ================
    this.chatConnection.onreconnecting(() => {
      console.log('Reconnecting to chat...');
      this.chatConnectedSubject.next(false);
    });

    this.chatConnection.onreconnected(() => {
      console.log('Reconnected to chat...');
      this.chatConnectedSubject.next(true);
    });

    this.chatConnection.onclose(() => {
      console.log('Chat connection closed');
      this.chatConnectedSubject.next(false);
    });

    try{
      await this.chatConnection.start();
      this.chatConnectedSubject.next(true);
      console.log('Chat connection started.');

      await this.chatConnection.invoke('JoinChat', username);
    }
    catch(err){
      console.log('Error establishing connection: ', err);
      this.chatConnectedSubject.next(false);
    }
  }

  async sendMessage(username: string, message: string): Promise<void>{
    if(this.chatConnection?.state === signalR.HubConnectionState.Connected){
      try{
        await this.chatConnection.invoke('SendMessage', username, message)
      }catch(err){
        console.error('Error sending message:', err);
      }
    }
  }

  async sendTypingIndicator(username: string): Promise<void>{
    if(this.chatConnection?.state === signalR.HubConnectionState.Connected){
      await this.chatConnection.invoke('UserTyping', username);
    }
  }

  async sendUserJoinedMessage(username: string): Promise<void>{
    if(this.chatConnection?.state === signalR.HubConnectionState.Connected){
      await this.chatConnection.invoke('UserJoined', username);
    }
  }

  async sendStoppedTypingIndicator(username: string): Promise<void>{
    if(this.chatConnection?.state === signalR.HubConnectionState.Connected){
      await this.chatConnection.invoke('UserStoppedTyping', username);
    }
  }

  async stopChatConnection(): Promise<void>{
    if(this.chatConnection){
      await this.chatConnection.stop();
      this.chatConnectedSubject.next(false);
    }
  }


  // ============= NOTIFICATIONS METHOD ================

  async startNotificationConnection(): Promise<void>{
    this.notificationConnection = new signalR.HubConnectionBuilder()
    .withUrl('http://localhost:5012/hubs/notification', {
      skipNegotiation: true,
      transport: signalR.HttpTransportType.WebSockets
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build();


    this.notificationConnection.on('ReceiveNotification', (notification: NotificationModel) => {
      const notifications = this.notificationsSubject.value;
      this.notificationsSubject.next([notification, ...notifications]);
      console.log('Notification received:', notification);
    })

      // Connection event handlers
    this.notificationConnection.onreconnecting(() => {
      console.log('Reconnecting to notifications...');
    });

    this.notificationConnection.onreconnected(() => {
      console.log('Reconnected to notifications!');
    });

    this.notificationConnection.onclose((error) => {
      if (error) {
        console.error('❌ Notification connection closed with error:', error);
      } else {
        console.log('👋 Notification connection closed cleanly');
      }
    });

    try {
      await this.notificationConnection.start();
      console.log('Notification connection started')
    } catch (err) {
      console.log('Error establishing notification connection: ', err)
    }
  }

  async stopNotificationConnection(): Promise<void>{
    if(this.notificationConnection){
      await this.notificationConnection.stop()
    }
  }

  clearNotifications(): void{
    this.notificationsSubject.next([])
  }
}
