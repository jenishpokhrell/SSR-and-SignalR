import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { SignalrService } from '../../services/signalr-service';
import { HttpClient } from '@angular/common/http';
import { NotificationModel } from '../../models/NotificationModel';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-notification',
  imports: [CommonModule],
  templateUrl: './notification.html',
  styleUrl: './notification.css',
})
export class Notification implements OnInit, OnDestroy {
  private signalRService = inject(SignalrService);
  private http = inject(HttpClient);

  notifications: NotificationModel[] = [];

  connectionStatus: string = 'Connecting...';

  async ngOnInit() {
    console.log('🔔 Notifications component initialized');

    // Start notification connection
    try {
      await this.signalRService.startNotificationConnection();
      this.connectionStatus = 'Connected ✅';
    } catch (error) {
      console.error('Failed to connect:', error);
      this.connectionStatus = 'Failed ❌';
    }

    // Subscribe to notifications
    this.signalRService.notifications$.subscribe((notifications) => {
      console.log('📬 Notifications updated:', notifications);
      this.notifications = notifications;
    });
  }

  async sendTestNotification() {
    console.log('📤 Sending test notification...');
    try {
      const result = this.http.get('/api/notification/test', {});
      console.log('✅ Test notification sent:', result);
    } catch (error) {
      console.error('❌ Error sending test notification:', error);
    }
  }

  clearNotifications() {
    this.signalRService.clearNotifications();
  }

  removeNotification(index: number) {
    this.notifications.splice(index, 1);
  }

  getIcon(type: string): string {
    const icons: Record<string, string> = {
      info: 'ℹ️',
      success: '✅',
      warning: '⚠️',
      error: '❌',
    };
    return icons[type] || 'ℹ️';
  }

  async ngOnDestroy() {
    await this.signalRService.stopNotificationConnection();
  }
}
