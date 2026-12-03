import { initContact } from './modules/contact.js';
import { initDialogs } from './modules/dialogs.js';
import { initFilters } from './modules/filters.js';
import { initMotion } from './modules/motion.js';
import { initNav } from './modules/nav.js';
import { initPwa } from './modules/pwa.js';
import { renderAll } from './modules/render.js';
import { initWelcome } from './modules/welcome.js';
import { qs } from './modules/utils.js';

async function loadJson(path) {
  const response = await fetch(new URL(path, document.baseURI), { cache: 'no-cache' });
  if (!response.ok) throw new Error(`Failed to load ${path}`);
  return response.json();
}

function applyDesignTokens(settings) {
  const colors = settings.design?.colors || {};
  const root = document.documentElement;
  const map = {
    bg: '--color-bg',
    bgElevated: '--color-bg-elevated',
    bgSoft: '--color-bg-soft',
    surface: '--color-surface',
    border: '--color-border',
    text: '--color-text',
    textMuted: '--color-text-muted',
    navy: '--color-navy',
    royal: '--color-royal',
    cyan: '--color-cyan',
    gold: '--color-gold',
    white: '--color-white',
    focus: '--color-focus',
    danger: '--color-danger'
  };

  Object.entries(map).forEach(([key, cssVar]) => {
    if (colors[key]) root.style.setProperty(cssVar, colors[key]);
  });

  if (settings.pwa?.themeColor) {
    const theme = qs('meta[name="theme-color"]');
    if (theme) theme.setAttribute('content', settings.pwa.themeColor);
  }
}

async function boot() {
  const [content, settings, version] = await Promise.all([
    loadJson('assets/json/content.json'),
    loadJson('assets/json/settings.json'),
    loadJson('assets/json/version.json')
  ]);

  document.title = content.meta?.title || document.title;
  const description = qs('meta[name="description"]');
  if (description && content.meta?.description) {
    description.setAttribute('content', content.meta.description);
  }

  applyDesignTokens(settings);
  renderAll(content, settings);
  initNav(content);
  initFilters(content, settings);
  initDialogs(content, settings);
  initContact(content, settings);
  initMotion(settings);
  initWelcome(content, settings);
  initPwa(content, settings, version);
}

boot().catch((error) => {
  console.error(error);
  const main = qs('#main');
  if (main) {
    main.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="fallback-card">
            <p class="eyebrow">Portfolio unavailable</p>
            <h1>Content could not be loaded.</h1>
            <p>Please refresh the page. If the problem continues, email <a href="mailto:aneesaa.tariq@gmail.com">aneesaa.tariq@gmail.com</a>.</p>
          </div>
        </div>
      </section>
    `;
  }
});
