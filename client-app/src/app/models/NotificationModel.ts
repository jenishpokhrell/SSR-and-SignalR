export interface NotificationModel {
    message: string;
    timeStamp: Date;
    type: 'info' | 'success' | 'warning' | 'error';
}