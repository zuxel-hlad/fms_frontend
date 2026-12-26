import { createBrowserRouter } from 'react-router';

import { ErrorPage } from '@/pages/error';
import { HomePage } from '@/pages/home';

import { MainLayout } from './layouts/main-layout';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: MainLayout,
    ErrorBoundary: ErrorPage,
    children: [{ index: true, Component: HomePage }],
  },
]);
