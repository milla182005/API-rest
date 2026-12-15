import { createBrowserRouter } from 'react-router';
import { CataloguePage } from '../pages/CataloguePage';
import { PageErreur } from './PageErreur';
import { RootLayout } from './RootLayout';

// Le catalogue est chargé tout de suite, les autres pages à la demande.
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <PageErreur />,
    HydrateFallback: () => null,
    children: [
      { path: '/', element: <CataloguePage /> },
      { path: '/reservations', lazy: async () => ({ Component: (await import('../pages/ReservationsPage')).ReservationsPage }) },
      { path: '/compte', lazy: async () => ({ Component: (await import('../pages/ComptePage')).ComptePage }) },
      { path: '/guichet/:code?', lazy: async () => ({ Component: (await import('../pages/GuichetPage')).GuichetPage }) },
      { path: '*', lazy: async () => ({ Component: (await import('../pages/NotFoundPage')).NotFoundPage }) },
    ],
  },
]);
