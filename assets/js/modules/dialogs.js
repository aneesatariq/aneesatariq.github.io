import { detailMarkup, inixioMarkup } from './render.js';
import { qs, qsa, setHtml } from './utils.js';

export function initDialogs(content, settings, version = {}) {
  if (settings.features?.detailDialogs === false) return;

  const root = document.documentElement;
  const dialog = qs('[data-detail-dialog]');
  const body = qs('[data-detail-dialog-body]');
  const inixioDialog = qs('[data-inixio-dialog]');
  const inixioBody = qs('[data-inixio-dialog-body]');

  const services = new Map((content.services?.items || []).map((item) => [item.id, item]));
  const portfolio = new Map((content.portfolio?.items || []).map((item) => [item.id, item]));

  let opener = null;

  const open = (node) => {
    opener = document.activeElement;
    root.classList.add('is-locked');
    node.showModal();
    qs('[data-close-dialog]', node)?.focus({ preventScroll: true });
  };

  const bind = (node) => {
    if (!node) return;
    let navigating = false;
    node.addEventListener('click', (event) => {
      const closer = event.target.closest('[data-close-dialog]');
      if (event.target === node || closer) {
        navigating = Boolean(closer?.matches('a[href]'));
        node.close();
      }
    });
    node.addEventListener('close', () => {
      root.classList.remove('is-locked');
      if (!navigating && opener && document.contains(opener)) opener.focus({ preventScroll: true });
      navigating = false;
    });
  };

  bind(dialog);
  bind(inixioDialog);

  qsa('[data-open-detail]').forEach((button) => {
    button.addEventListener('click', () => {
      const { openDetail: type, detailId: id } = button.dataset;
      const item = type === 'service' ? services.get(id) : portfolio.get(id);
      if (!item || !dialog || !body) return;
      setHtml(body, detailMarkup(type, item, content.ui));
      open(dialog);
    });
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-open-inixio]') || !inixioDialog || !inixioBody) return;
    setHtml(inixioBody, inixioMarkup(content.inixioProfile, content.ui, version));
    open(inixioDialog);
  });
}
