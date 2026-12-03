import { announce, copyText, createToast, qs } from './utils.js';

export function initContact(content, settings) {
  const profile = content.profile;
  const contact = content.contact;
  const toastRegion = qs('[data-toast-region]');
  const statusRegion = qs('[data-status-region]');
  const limits = settings.contact?.composer || {};

  const copyBtn = qs('[data-copy-email]');
  if (settings.features?.copyEmail !== false && copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        const ok = await copyText(profile.email);
        const message = ok ? contact.emailCopied : contact.emailCopyFallback;
        createToast(toastRegion, message);
        announce(statusRegion, message);
      } catch {
        createToast(toastRegion, contact.emailCopyFallback);
      }
    });
  }

  if (settings.features?.contactComposer === false) return;

  const form = qs('[data-contact-form]');
  if (!form) return;

  const subjectError = qs('[data-subject-error]', form);
  const messageError = qs('[data-message-error]', form);
  const success = qs('[data-form-success]', form);
  const subjectMax = limits.subjectMaxLength || 160;
  const messageMax = limits.messageMaxLength || 2000;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const subject = String(data.get('subject') || '').trim();
    const message = String(data.get('message') || '').trim();

    let valid = true;
    subjectError.hidden = true;
    messageError.hidden = true;
    success.hidden = true;

    if (!subject) {
      subjectError.textContent = contact.composer.subjectRequired;
      subjectError.hidden = false;
      valid = false;
    } else if (subject.length > subjectMax) {
      subjectError.textContent = contact.composer.subjectTooLong;
      subjectError.hidden = false;
      valid = false;
    }

    if (!message) {
      messageError.textContent = contact.composer.messageRequired;
      messageError.hidden = false;
      valid = false;
    } else if (message.length > messageMax) {
      messageError.textContent = contact.composer.messageTooLong;
      messageError.hidden = false;
      valid = false;
    }

    if (!valid) return;

    const href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    window.location.href = href;
    success.textContent = contact.composer.openedMessage;
    success.hidden = false;
    createToast(toastRegion, contact.composer.fallbackMessage);
  });
}
