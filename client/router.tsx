import { createBrowserRouter } from 'react-router';
import { RootLayout } from './layouts/RootLayout';
import { CataloguePage } from './pages/CataloguePage';
import { ComptePage } from './pages/ComptePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ReservationsPage } from './pages/ReservationsPage';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <CataloguePage /> },
      { path: '/reservations', element: <ReservationsPage /> },
      { path: '/compte', element: <ComptePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
