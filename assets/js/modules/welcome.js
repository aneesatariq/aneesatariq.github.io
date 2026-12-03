import { escapeHtml as esc, icon, pictureMarkup, qs } from './utils.js';

function readStore(key, fallbackMode) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    if (fallbackMode === 'session-only') {
      try {
        return window.sessionStorage.getItem(key);
      } catch {
        return null;
      }
    }
    return null;
  }
}

function writeStore(key, value, fallbackMode) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    if (fallbackMode === 'session-only') {
      try {
        window.sessionStorage.setItem(key, value);
      } catch {
        // Storage unavailable; the popup simply shows once per page load.
      }
    }
  }
}

export function initWelcome(content, settings) {
  if (settings.features?.welcomePopup === false) return;
  const config = settings.welcomePopup || {};
  if (config.enabled === false) return;

  const dialog = qs('[data-welcome-dialog]');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const key = `${config.storageKey || 'aneesa-shell:v1'}:welcome-dismissed`;
  if (config.display === 'first-visit' && readStore(key, config.storageFailureBehavior)) return;

  const ui = content.ui?.welcome || {};
  const hero = settings.assets?.images?.hero;

  dialog.innerHTML = `
    <button class="welcome-close" type="button" data-welcome-dismiss aria-label="${esc(ui.dismissLabel || 'Dismiss welcome')}">${icon('close')}</button>
    <div class="welcome-layout">
      <div class="welcome-media" aria-hidden="true">
        ${pictureMarkup(hero ? { ...hero, alt: '' } : null)}
        <div class="welcome-media-copy"><strong>${esc(ui.mediaTitle || 'Welcome')}</strong><span>${esc(ui.mediaTag || '')}</span></div>
      </div>
      <div class="welcome-body">
        <p class="welcome-kicker">${esc(ui.kicker || '')}</p>
        <h2 id="welcome-title">${esc(ui.title || 'Welcome')}</h2>
        <p>${esc(ui.message || '')}</p>
        <div class="welcome-actions">
          <a class="btn btn--gold btn--small" href="${esc(ui.actionHref || '#services')}" data-welcome-go>${esc(ui.actionLabel || 'Explore')}${icon('arrow', 'icon-arrow')}</a>
          <a class="btn btn--ghost btn--small" href="${esc(ui.secondaryHref || '#contact')}" data-welcome-go>${esc(ui.secondaryLabel || "Let's talk")}</a>
        </div>
        <button class="welcome-later" type="button" data-welcome-dismiss>${esc(ui.laterLabel || 'Maybe later')}</button>
      </div>
    </div>`;

  const root = document.documentElement;
  let opener = null;

  const close = () => {
    if (dialog.open) dialog.close();
  };

  dialog.addEventListener('close', () => {
    root.classList.remove('is-locked');
    writeStore(key, '1', config.storageFailureBehavior);
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
    else if (event.target.closest('[data-welcome-dismiss], [data-welcome-go]')) close();
  });

  window.setTimeout(() => {
    // Skip if another dialog is already open or the visitor is mid-interaction.
    if (qs('dialog[open]')) return;
    opener = document.activeElement;
    root.classList.add('is-locked');
    dialog.showModal();
    qs('.welcome-actions .btn', dialog)?.focus({ preventScroll: true });
  }, config.delayMs ?? 3000);
}
