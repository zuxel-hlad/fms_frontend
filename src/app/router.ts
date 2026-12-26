import { createBrowserRouter } from 'react-router';

import { ErrorPage } from '@/pages/error';
import { HomePage } from '@/pages/home';

export const router = createBrowserRouter([{ path: '/', Component: HomePage, ErrorBoundary: ErrorPage }]);
