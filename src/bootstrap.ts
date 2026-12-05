import { createApp, nextTick } from 'vue';
import App from '@/App.vue';
import '@/atlas/styles/atlas.css';

createApp(App).mount('#app');

// Let the first Vue render finish before revealing the page beneath the entrance.
void nextTick(() => {
  const entrance = document.getElementById('sky-entrance');
  const app = document.getElementById('app');
  if (!entrance) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delay = reduced ? 0 : Math.max(0, 1100 - performance.now());
  window.setTimeout(() => {
    app?.removeAttribute('aria-busy');
    entrance.setAttribute('aria-hidden', 'true');
    entrance.classList.add('is-leaving');
    const remove = () => entrance.remove();
    entrance.addEventListener('transitionend', remove, { once: true });
    window.setTimeout(remove, reduced ? 0 : 900);
  }, delay);
});
