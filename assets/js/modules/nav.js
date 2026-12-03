import { qs, qsa, setText } from './utils.js';

export function initNav(content, settings = {}) {
  const header = qs('[data-site-header]');
  const toggle = qs('[data-nav-toggle]');
  const nav = qs('[data-site-nav]');
  const toggleLabel = qs('[data-nav-toggle-label]');
  const links = qsa('[data-nav-link]');
  const progress = qs('[data-scroll-progress]');
  const backToTop = qs('[data-back-to-top]');
  const showProgress = settings.features?.scrollProgress !== false;

  const spied = links
    .map((link) => document.getElementById(link.dataset.navLink))
    .filter(Boolean);

  const setOpen = (open) => {
    nav?.classList.toggle('is-open', open);
    header?.classList.toggle('is-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
    setText(toggleLabel, open ? content.ui?.closeMenu || 'Close navigation' : content.ui?.openMenu || 'Open navigation');
  };

  toggle?.addEventListener('click', () => setOpen(!nav?.classList.contains('is-open')));
  links.forEach((link) => link.addEventListener('click', () => setOpen(false)));
  qs('[data-nav-cta]')?.addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav?.classList.contains('is-open')) {
      setOpen(false);
      toggle?.focus();
    }
  });

  window.matchMedia('(min-width: 1181px)').addEventListener('change', (event) => {
    if (event.matches) setOpen(false);
  });

  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    header?.classList.toggle('is-solid', y > 24);
    backToTop?.classList.toggle('is-visible', y > 600);

    if (progress && showProgress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.setProperty('--progress', max > 0 ? Math.min(1, y / max).toFixed(4) : '0');
    }

    const line = (header?.offsetHeight || 0) + window.innerHeight * 0.25;
    let current = spied[0]?.id;
    spied.forEach((section) => {
      if (section.getBoundingClientRect().top <= line) current = section.id;
    });
    links.forEach((link) => {
      if (link.dataset.navLink === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
