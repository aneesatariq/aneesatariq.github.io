import { detailMarkup, inixioMarkup } from './render.js';
import { qs, qsa, setHtml } from './utils.js';

export function initDialogs(content, settings) {
  if (settings.features?.detailDialogs === false) return;

  const dialog = qs('[data-detail-dialog]');
  const body = qs('[data-detail-dialog-body]');
  const inixioDialog = qs('[data-inixio-dialog]');
  const inixioBody = qs('[data-inixio-dialog-body]');

  const services = new Map((content.services?.items || []).map((item) => [item.id, item]));
  const portfolio = new Map((content.portfolio?.items || []).map((item) => [item.id, item]));

  const closeDialog = (node) => {
    if (node?.open) node.close();
  };

  const openDetail = (type, id) => {
    const item = type === 'service' ? services.get(id) : portfolio.get(id);
    if (!item || !dialog || !body) return;
    setHtml(body, detailMarkup(type, item, content.ui));
    if (!dialog.open) dialog.showModal();
    qs('[data-close-dialog]', dialog)?.focus();
  };

  qsa('[data-open-detail]').forEach((button) => {
    button.addEventListener('click', () => {
      openDetail(button.dataset.openDetail, button.dataset.detailId);
    });
  });

  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) closeDialog(dialog);
    if (event.target.closest('[data-close-dialog]')) closeDialog(dialog);
  });

  inixioDialog?.addEventListener('click', (event) => {
    if (event.target === inixioDialog) closeDialog(inixioDialog);
    if (event.target.closest('[data-close-dialog]')) closeDialog(inixioDialog);
  });

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-inixio]');
    if (!trigger || !inixioDialog || !inixioBody) return;
    setHtml(inixioBody, inixioMarkup(content.inixioProfile, content.ui));
    if (!inixioDialog.open) inixioDialog.showModal();
    qs('[data-close-dialog]', inixioDialog)?.focus();
  });
}
