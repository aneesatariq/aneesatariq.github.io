import { announce, copyText, createToast, qs, qsa } from './utils.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initContact(content, settings) {
  const profile = content.profile;
  const contact = content.contact;
  const composer = contact.composer || {};
  const toastRegion = qs('[data-toast-region]');
  const statusRegion = qs('[data-status-region]');
  const limits = settings.contact?.composer || {};
  const subjectMax = limits.subjectMaxLength || 160;
  const messageMax = limits.messageMaxLength || 2000;

  if (settings.features?.copyEmail !== false) {
    qsa('[data-copy-email]').forEach((button) => {
      button.addEventListener('click', async () => {
        let message = contact.emailCopyFallback;
        try {
          if (await copyText(profile.email)) message = contact.emailCopied;
        } catch {
          // fall through to the fallback message
        }
        createToast(toastRegion, message);
        announce(statusRegion, message);
      });
    });
  }

  if (settings.features?.contactComposer === false) return;

  const form = qs('[data-contact-form]');
  if (!form) return;

  const status = qs('[data-form-status]', form);
  const fields = {
    name: form.elements.name,
    email: form.elements.email,
    subject: form.elements.subject,
    message: form.elements.message
  };

  const rules = {
    name: (value) => (value ? '' : composer.nameRequired),
    email: (value) => (!value ? composer.emailRequired : EMAIL_PATTERN.test(value) ? '' : composer.emailInvalid),
    subject: (value) => (value.length > subjectMax ? composer.subjectTooLong : ''),
    message: (value) =>
      value.length < 10 ? composer.messageTooShort : value.length > messageMax ? composer.messageTooLong : ''
  };

  const setError = (name, text) => {
    const field = fields[name];
    const slot = qs(`[data-err="${name}"]`, form);
    if (!field || !slot) return;
    slot.textContent = text || '';
    slot.hidden = !text;
    field.setAttribute('aria-invalid', text ? 'true' : 'false');
  };

  const validate = (name) => {
    const text = rules[name](fields[name].value.trim());
    setError(name, text);
    return !text;
  };

  Object.keys(fields).forEach((name) => {
    fields[name].addEventListener('blur', () => validate(name));
    fields[name].addEventListener('input', () => {
      if (fields[name].getAttribute('aria-invalid') === 'true') validate(name);
    });
  });

  const showStatus = (text, isError = false) => {
    if (!status) return;
    status.textContent = text;
    status.hidden = !text;
    status.classList.toggle('is-error', isError);
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    showStatus('');

    const results = Object.keys(fields).map((name) => [name, validate(name)]);
    const firstInvalid = results.find(([, ok]) => !ok);
    if (firstInvalid) {
      fields[firstInvalid[0]].focus();
      return;
    }

    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const subject = fields.subject.value.trim() || `Business development enquiry from ${name}`;
    const message = fields.message.value.trim();
    const body = `${message}\n\n— ${name}\n${email}`;
    const href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    if (href.length > 1900) {
      showStatus(composer.messageTooLong, true);
      return;
    }

    window.location.href = href;
    showStatus(composer.openedMessage);
    createToast(toastRegion, composer.fallbackMessage);
    announce(statusRegion, composer.openedMessage);
  });
}
