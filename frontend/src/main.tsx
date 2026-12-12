import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

// Two pages, each with its own styles (only the one opened is loaded):
//   /      the studio site, the original design, kept as it is
//   /get   the smart link: every app and game with its download buttons
const isGet = /^\/get\/?$/.test(location.pathname);
const pages: Record<'get' | 'studio', () => Promise<{ default: ComponentType }>> = {
  get: () => import('./get/App'),
  studio: () => import('./studio/App'),
};
const page = pages[isGet ? 'get' : 'studio']();

page.then(({ default: Page }) => {
  if (isGet) document.title = 'fidigital · apps and games';
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Page />
    </StrictMode>,
  );
});
