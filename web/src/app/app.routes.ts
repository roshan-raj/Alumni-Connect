import type { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/guards';

// Each page is loaded on demand, so the first visit only downloads what it needs.
export const routes: Routes = [
  { path: '', title: 'Alumni Connect', loadComponent: () => import('./pages/home/home').then((m) => m.HomePage) },
  {
    path: 'login',
    title: 'Log in · Alumni Connect',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    title: 'Join · Alumni Connect',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/register/register').then((m) => m.RegisterPage),
  },
  {
    path: 'feed',
    title: 'Feed · Alumni Connect',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/feed/feed').then((m) => m.FeedPage),
  },
  {
    path: 'profile',
    title: 'My profile · Alumni Connect',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/profile/profile').then((m) => m.ProfilePage),
  },
  {
    path: 'admin',
    title: 'Admin · Alumni Connect',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/admin').then((m) => m.AdminPage),
  },
  {
    path: 'contact',
    title: 'Contact us · Alumni Connect',
    loadComponent: () => import('./pages/contact/contact').then((m) => m.ContactPage),
  },
  {
    path: 'about',
    title: 'About · Alumni Connect',
    loadComponent: () => import('./pages/about/about').then((m) => m.AboutPage),
  },
  // Old links from the first version of the site.
  { path: 'user', redirectTo: 'feed' },
  { path: 'mainscreen', redirectTo: '' },
  { path: 'contact-us', redirectTo: 'contact' },
  { path: 'about-us', redirectTo: 'about' },
  { path: 'admin-login', redirectTo: 'login' },
  { path: '**', redirectTo: '' },
];
