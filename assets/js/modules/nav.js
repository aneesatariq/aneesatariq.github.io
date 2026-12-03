import { qs, qsa, setText } from './utils.js';

export function initNav(content) {
  const header = qs('[data-site-header]');
  const toggle = qs('[data-nav-toggle]');
  const nav = qs('[data-site-nav]');
  const toggleLabel = qs('[data-nav-toggle-label]');
  const links = qsa('[data-nav-link]');
  const sections = qsa('[data-section]');

  const setOpen = (open) => {
    nav?.classList.toggle('is-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
    setText(toggleLabel, open ? content.ui?.closeMenu || 'Close navigation' : content.ui?.openMenu || 'Open navigation');
  };

  toggle?.addEventListener('click', () => {
    setOpen(!nav?.classList.contains('is-open'));
  });

  links.forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });

  const onScroll = () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 12);

    const offset = window.scrollY + (header?.offsetHeight || 0) + 24;
    let current = sections[0]?.id || 'home';
    sections.forEach((section) => {
      if (section.offsetTop <= offset) current = section.id;
    });

    links.forEach((link) => {
      const active = link.dataset.navLink === current;
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const backToTop = qs('[data-back-to-top]');
  const backInline = qs('[data-back-to-top-inline]');
  const goTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  backToTop?.addEventListener('click', goTop);
  backInline?.addEventListener('click', goTop);

  const syncBackToTop = () => {
    backToTop?.classList.toggle('is-visible', window.scrollY > 480);
  };
  window.addEventListener('scroll', syncBackToTop, { passive: true });
  syncBackToTop();
}
