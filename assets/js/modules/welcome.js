import { qs, setHtml, escapeHtml } from './utils.js';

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
    return;
  } catch {
    if (fallbackMode === 'session-only') {
      try {
        window.sessionStorage.setItem(key, value);
      } catch {
        // Ignore storage failures; popup can still show once per page load.
      }
    }
  }
}

export function initWelcome(content, settings) {
  if (settings.features?.welcomePopup === false) return;
  const config = settings.welcomePopup || {};
  if (config.enabled === false) return;

  const root = qs('[data-welcome]');
  if (!root) return;

  const key = `${config.storageKey || 'aneesa-shell:v1'}:welcome-dismissed`;
  if (config.display === 'first-visit' && readStore(key, config.storageFailureBehavior)) return;

  const ui = content.ui?.welcome || {};
  setHtml(
    root,
    `
      <h2>${escapeHtml(ui.title || 'Welcome')}</h2>
      <p>${escapeHtml(ui.message || '')}</p>
      <div class="welcome__actions">
        <a class="btn btn--primary btn--small" href="${escapeHtml(ui.actionHref || '#services')}" data-welcome-action>${escapeHtml(ui.actionLabel || 'Explore')}</a>
        <button class="btn btn--ghost btn--small" type="button" data-welcome-dismiss>${escapeHtml(ui.dismissLabel || 'Dismiss')}</button>
      </div>
    `
  );

  const show = () => {
    root.hidden = false;
  };

  const dismiss = () => {
    root.hidden = true;
    writeStore(key, '1', config.storageFailureBehavior);
  };

  root.addEventListener('click', (event) => {
    if (event.target.closest('[data-welcome-dismiss], [data-welcome-action]')) dismiss();
  });

  window.setTimeout(show, config.delayMs || 1800);
}
