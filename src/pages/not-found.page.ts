import { createButton, createCard } from '@/components/ui';

export function mountNotFoundPage(container: HTMLElement, onNavigateHome: () => void): () => void {
  const wrapper = document.createElement('div');
  wrapper.className = 'mx-auto flex min-h-screen max-w-md items-center justify-center px-4';

  const card = createCard('w-full space-y-4 text-center');
  const code = document.createElement('p');
  code.className = 'text-4xl font-bold text-sky-400';
  code.textContent = '404';

  const message = document.createElement('p');
  message.className = 'text-sm text-slate-400';
  message.textContent = 'The requested route does not exist.';

  const homeBtn = createButton({
    label: 'Return Home',
    variant: 'primary',
    size: 'md',
  });
  homeBtn.addEventListener('click', onNavigateHome);

  card.append(code, message, homeBtn);
  wrapper.append(card);
  container.replaceChildren(wrapper);

  return () => {
    homeBtn.removeEventListener('click', onNavigateHome);
    container.replaceChildren();
  };
}
