import { mountHomePage } from '@/pages/home.page';
import { mountNotFoundPage } from '@/pages/not-found.page';

export function bootstrapApp(root: HTMLElement): () => void {
  let unmountCurrent: (() => void) | null = null;

  const renderRoute = (): void => {
    unmountCurrent?.();
    const path = window.location.pathname;
    if (path === '/' || path === '/index.html') {
      unmountCurrent = mountHomePage(root);
      return;
    }

    unmountCurrent = mountNotFoundPage(root, () => {
      window.history.pushState({}, '', '/');
      renderRoute();
    });
  };

  window.addEventListener('popstate', renderRoute);
  renderRoute();

  return () => {
    window.removeEventListener('popstate', renderRoute);
    unmountCurrent?.();
  };
}
