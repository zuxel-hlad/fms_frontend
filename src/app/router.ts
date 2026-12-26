import { createBrowserRouter } from 'react-router';

import { ErrorPage } from '@/pages/error';
import { HomePage } from '@/pages/home';
import { LoginPage } from '@/pages/login';
import { RegisterPage } from '@/pages/register';
import { ResetPage } from '@/pages/reset';
import { SessionExpiredPage } from '@/pages/session-expired';

import { redirectAuthorized, requireAdmin } from './auth/guards';
import { AuthLayout } from './layouts/auth-layout';
import { LoadingScreen } from './layouts/loading-screen';
import { MainLayout } from './layouts/main-layout';
import { TransitionLayout } from './layouts/transition-layout';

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
        children: [{ index: true, Component: HomePage }],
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
