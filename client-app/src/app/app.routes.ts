import { Routes } from '@angular/router';
import { Chat } from './components/chat/chat';
import { Notification } from './components/notification/notification';
import { App } from './app';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/home/home').then(m => m.Home)
    },
    // {
    //     path: '',
    //     component: App
    // },
    {
        path: 'chat',
        component: Chat
    },
      {
        path: 'notification',
        component: Notification
      }
];
