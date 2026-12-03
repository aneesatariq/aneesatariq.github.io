export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function assetUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) return path;
  const clean = String(path).replace(/^\.\//, '').replace(/^\//, '');
  return new URL(clean, document.baseURI).href;
}

export function icon(id, className = '') {
  return `<svg class="icon ${className}" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;
}

export function setText(el, value) {
  if (!el) return;
  el.textContent = value ?? '';
}

export function setHtml(el, value) {
  if (!el) return;
  el.innerHTML = value ?? '';
}

export function pictureMarkup(image, { eager = false, className = '' } = {}) {
  if (!image) return '';
  const webp = (image.sources?.webp || [])
    .map((item) => `${assetUrl(item.src)} ${item.width}w`)
    .join(', ');
  const jpeg = (image.sources?.jpeg || [])
    .map((item) => `${assetUrl(item.src)} ${item.width}w`)
    .join(', ');
  const sizes = '(max-width: 760px) 90vw, 420px';
  const loading = eager ? 'eager' : 'lazy';
  const fetchPriority = eager ? 'fetchpriority="high"' : '';
  return `
    <picture class="${escapeHtml(className)}">
      ${webp ? `<source type="image/webp" srcset="${escapeHtml(webp)}" sizes="${sizes}">` : ''}
      ${jpeg ? `<source type="image/jpeg" srcset="${escapeHtml(jpeg)}" sizes="${sizes}">` : ''}
      <img
        src="${escapeHtml(assetUrl(image.src))}"
        width="${escapeHtml(image.width || '')}"
        height="${escapeHtml(image.height || '')}"
        alt="${escapeHtml(image.alt || '')}"
        loading="${loading}"
        decoding="async"
        ${fetchPriority}
        style="object-position:${escapeHtml(image.objectPosition || '50% 50%')}"
      >
    </picture>
  `;
}

export function formatResults(template, count, noun) {
  return String(template || '{count} {noun} shown')
    .replace('{count}', String(count))
    .replace('{noun}', noun);
}

export function createToast(region, message) {
  if (!region || !message) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  region.append(toast);
  window.setTimeout(() => toast.remove(), 3200);
}

export function announce(region, message) {
  if (!region) return;
  region.textContent = '';
  window.requestAnimationFrame(() => {
    region.textContent = message;
  });
}

export function prefersReducedMotion(settings) {
  if (settings?.motion?.respectReducedMotion === false) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.append(area);
  area.select();
  const ok = document.execCommand('copy');
  area.remove();
  return ok;
}
