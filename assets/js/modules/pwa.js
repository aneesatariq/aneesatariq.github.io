import { createToast, escapeHtml, qs, setHtml } from './utils.js';

function isSecureContext() {
  return window.isSecureContext || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
}

function isIos() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function initPwa(content, settings, version) {
  if (settings.features?.pwa === false || settings.pwa?.enabled === false) return;

  const ui = content.ui?.pwa || {};
  const toastRegion = qs('[data-toast-region]');
  const installBanner = qs('[data-pwa-install]');
  const updateBanner = qs('[data-pwa-update]');
  let deferredPrompt = null;
  let waitingWorker = null;

  const hide = (el) => {
    if (el) el.hidden = true;
  };

  const showInstallHelp = () => {
    let message = ui.installHelp || '';
    if (!isSecureContext()) message = ui.secureContextHelp || message;
    else if (isIos()) message = ui.iosHelp || message;
    else message = ui.desktopHelp || message;
    createToast(toastRegion, message);
  };

  const renderInstall = () => {
    if (!installBanner || settings.pwa?.install?.enabled === false) return;
    setHtml(
      installBanner,
      `
        <h2>${escapeHtml(ui.installLabel || 'Install')}</h2>
        <p>${escapeHtml(ui.installDescription || '')}</p>
        <div class="pwa-banner__actions">
          <button class="btn btn--primary btn--small" type="button" data-pwa-install-action>${escapeHtml(ui.installAction || 'Install')}</button>
          <button class="btn btn--ghost btn--small" type="button" data-pwa-install-help>${escapeHtml(ui.installHelpLabel || 'Install options')}</button>
          <button class="btn btn--ghost btn--small" type="button" data-pwa-install-dismiss>${escapeHtml(ui.installDismiss || 'Not now')}</button>
        </div>
      `
    );
    installBanner.hidden = false;
  };

  const renderUpdate = () => {
    if (!updateBanner || settings.pwa?.update?.enabled === false) return;
    setHtml(
      updateBanner,
      `
        <h2>${escapeHtml(ui.updateTitle || 'Update ready')}</h2>
        <p>${escapeHtml(ui.updateDescription || '')}</p>
        <div class="pwa-banner__actions">
          <button class="btn btn--primary btn--small" type="button" data-pwa-update-action>${escapeHtml(ui.updateAction || 'Update and reload')}</button>
          <button class="btn btn--ghost btn--small" type="button" data-pwa-update-dismiss>${escapeHtml(ui.updateDismiss || 'Later')}</button>
        </div>
      `
    );
    updateBanner.hidden = false;
  };

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    renderInstall();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    hide(installBanner);
    createToast(toastRegion, ui.installedMessage || 'Installed.');
  });

  document.addEventListener('click', async (event) => {
    if (event.target.closest('[data-pwa-install-dismiss]')) {
      hide(installBanner);
      return;
    }
    if (event.target.closest('[data-pwa-install-help]')) {
      showInstallHelp();
      return;
    }
    if (event.target.closest('[data-pwa-install-action]')) {
      if (!deferredPrompt) {
        createToast(toastRegion, ui.installUnavailable || 'Install prompt unavailable.');
        showInstallHelp();
        return;
      }
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      deferredPrompt = null;
      hide(installBanner);
      if (choice?.outcome === 'accepted') {
        createToast(toastRegion, ui.installAcceptedMessage || 'Installation requested.');
      }
      return;
    }
    if (event.target.closest('[data-pwa-update-dismiss]')) {
      hide(updateBanner);
      return;
    }
    if (event.target.closest('[data-pwa-update-action]')) {
      if (!waitingWorker) {
        createToast(toastRegion, ui.updateError || 'Update could not be applied.');
        return;
      }
      waitingWorker.postMessage({ type: 'ACTIVATE_UPDATE' });
      hide(updateBanner);
    }
  });

  window.addEventListener('online', () => createToast(toastRegion, ui.onlineMessage || "You're back online."));
  window.addEventListener('offline', () => createToast(toastRegion, ui.offlineMessage || "You're offline."));

  if (!('serviceWorker' in navigator) || !isSecureContext()) return;

  const swUrl = new URL('sw.js', document.baseURI);
  swUrl.searchParams.set('v', version?.version || '1.0.0');

  navigator.serviceWorker
    .register(swUrl.href)
    .then((registration) => {
      if (registration.waiting) {
        waitingWorker = registration.waiting;
        renderUpdate();
      }

      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            waitingWorker = registration.waiting || worker;
            if (settings.pwa?.update?.requireConfirmation) renderUpdate();
            else waitingWorker?.postMessage({ type: 'ACTIVATE_UPDATE' });
          }
        });
      });
    })
    .catch(() => {
      // Registration can fail on file:// or unsupported hosts; portfolio still works.
    });

  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    if (settings.pwa?.update?.reloadAfterActivation === false) return;
    refreshing = true;
    window.location.reload();
  });
}
