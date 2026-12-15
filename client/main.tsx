import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/newsreader';
import '@fontsource/anton';
import '@fontsource/caveat-brush';
import './styles/variables.css';
import './styles/base.css';
import { router } from './app/router';
import { signaler } from './lib/signaler';

// Erreurs hors de l'affichage, que PageErreur ne voit pas
window.addEventListener('error', (e) => signaler(e.error ?? e.message));
window.addEventListener('unhandledrejection', (e) => signaler(e.reason));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
