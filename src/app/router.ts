import { createBrowserRouter } from 'react-router';

import { ErrorPage } from '@/pages/error';
import { HomePage } from '@/pages/home';
import { LoginPage } from '@/pages/login';

import { AuthLayout } from './layouts/auth-layout';
import { MainLayout } from './layouts/main-layout';
import { TransitionLayout } from './layouts/transition-layout';

export const router = createBrowserRouter([
  {
    Component: TransitionLayout,
    ErrorBoundary: ErrorPage,
    children: [
      {
        path: '/',
        Component: MainLayout,
        ErrorBoundary: ErrorPage,
        children: [{ index: true, Component: HomePage }],
      },
      {
        path: '/login',
        Component: AuthLayout,
        ErrorBoundary: ErrorPage,
        children: [{ index: true, Component: LoginPage }],
      },
      { path: '*', Component: ErrorPage },
    ],
  },
]);
