import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { SignalrService } from '../../services/signalr-service';
import { ChatModel } from '../../models/ChatModel';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class Chat implements OnInit, OnDestroy {
  private signalRService = inject(SignalrService);

  username: string = '';
  usernameInput: string = ''
  messageInput: string = ''
  joinedUser: string = ''
  messages: ChatModel[] = []
  onlineUsers: string[] = []
  typingUsers: string[] = []
  isConnected: boolean = false

  private typingTimeout: any

  ngOnInit(){
    this.signalRService.messages$.subscribe(messages => {
      this.messages = messages;
      setTimeout(() => this.scrollToBottom(), 100)
    })

    this.signalRService.onlineUsers$.subscribe(users => {
      this.onlineUsers = users
    })

    this.signalRService.typingUser$.subscribe(users => {
      this.typingUsers = users;
    })

    // this.signalRService.joinedUser$.subscribe(users => {
    //   this.joinedUser = users
    // })

    this.signalRService.chatConnected$.subscribe(connected => {
      this.isConnected = connected
    })
  }

  async joinChat(){
    if(this.usernameInput.trim()){
      this.username = this.usernameInput.trim()
      await this.signalRService.startChatConnection(this.username)
      this.joinedUser = this.username
    }
  }

  async sendMessage(){
    if(this.messageInput.trim() && this.username){
      await this.signalRService.sendMessage(this.username, this.messageInput.trim())
      this.messageInput = ''
      await this.signalRService.sendStoppedTypingIndicator(this.username)
    }
  }

  onTyping(){
    if(this.username){
      this.signalRService.sendTypingIndicator(this.username)

      if(this.typingTimeout)
        clearTimeout(this.typingTimeout)

      this.typingTimeout = setTimeout(() => {
        this.signalRService.sendStoppedTypingIndicator(this.username)
      }, 1000)
    }
  }

  // getJoinedUser(): string{
  //   if()
  // }

  getTypingText(): string{
    if (this.typingUsers.length === 1) {
      return `${this.typingUsers[0]} is typing...`;
    } else if (this.typingUsers.length === 2) {
      return `${this.typingUsers[0]} and ${this.typingUsers[1]} are typing...`;
    } else {
      return `${this.typingUsers.length} people are typing...`;
    }
  }

  scrollToBottom(){
    const container = document.querySelector('.messages')
    if(container)
      container.scrollTop = container.scrollHeight;
  }

  async ngOnDestroy(){
    await this.signalRService.stopChatConnection()
  }
}
