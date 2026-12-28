import { createBrowserRouter, replace } from 'react-router';

import { redirectAuthorized, requireAdmin } from '@/app/auth/guards';
import { AuthLayout } from '@/app/layouts/auth-layout';
import { LoadingScreen } from '@/app/layouts/loading-screen';
import { MainLayout } from '@/app/layouts/main-layout';
import { TransitionLayout } from '@/app/layouts/transition-layout';
import { ChangePasswordPage } from '@/pages/change-password';
import { ErrorContent, ErrorPage } from '@/pages/error';
import { LoginPage } from '@/pages/login';
import { ProfilePage } from '@/pages/profile';
import { RegisterPage } from '@/pages/register';
import { ResetPage } from '@/pages/reset';
import { SessionExpiredPage } from '@/pages/session-expired';

import { adminRoutes } from './admin-routes';
import type { PageHandle } from './types';

const profileHandle: PageHandle = { titleKey: 'profile.title' };

const redirectToOrders = (): Response => replace('/orders');

export const router = createBrowserRouter([
  {
    Component: TransitionLayout,
    HydrateFallback: LoadingScreen,
    ErrorBoundary: ErrorPage,
    children: [
      {
        path: '/',
        Component: MainLayout,
        middleware: [requireAdmin],
        ErrorBoundary: ErrorPage,
        children: [
          { index: true, loader: redirectToOrders, Component: LoadingScreen },
          {
            ErrorBoundary: ErrorContent,
            children: [...adminRoutes, { path: '/profile', Component: ProfilePage, handle: profileHandle }],
          },
        ],
      },
      {
        Component: AuthLayout,
        middleware: [requireAdmin],
        ErrorBoundary: ErrorPage,
        children: [{ path: '/profile/password', Component: ChangePasswordPage }],
      },
      {
        Component: AuthLayout,
        middleware: [redirectAuthorized],
        ErrorBoundary: ErrorPage,
        children: [
          { path: '/login', Component: LoginPage },
          { path: '/register', Component: RegisterPage },
          { path: '/reset', Component: ResetPage },
          { path: '/session-expired', Component: SessionExpiredPage },
        ],
      },
      { path: '*', Component: ErrorPage },
    ],
  },
]);
