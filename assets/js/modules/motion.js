import { prefersReducedMotion, qsa } from './utils.js';

function animateCounter(el, settings, reduced) {
  const display = el.dataset.counterDisplay;
  if (reduced || !settings.features?.academicCounters) {
    el.textContent = display || el.textContent;
    return;
  }

  const end = Number(el.dataset.counterValue || 0);
  const decimals = Number(el.dataset.counterDecimals || 0);
  const duration = settings.motion?.counterDurationMs || 900;
  const start = performance.now();

  const frame = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = end * eased;
    el.textContent = decimals > 0 ? current.toFixed(decimals) : String(Math.round(current));
    if (progress < 1) requestAnimationFrame(frame);
    else el.textContent = display || el.textContent;
  };

  requestAnimationFrame(frame);
}

export function initMotion(settings) {
  const reduced = prefersReducedMotion(settings);
  const revealEnabled = settings.features?.scrollReveal !== false;

  if (!revealEnabled || reduced) {
    qsa('.reveal').forEach((el) => el.classList.add('is-visible'));
    qsa('[data-counter]').forEach((el) => {
      el.textContent = el.dataset.counterDisplay || el.textContent;
    });
    return;
  }

  const duration = settings.motion?.revealDurationMs || 600;
  document.documentElement.style.setProperty('--reveal-duration', `${duration}ms`);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        if (entry.target.matches('[data-counter]') || entry.target.querySelector?.('[data-counter]')) {
          const counters = entry.target.matches('[data-counter]')
            ? [entry.target]
            : [...entry.target.querySelectorAll('[data-counter]')];
          counters.forEach((counter) => {
            if (counter.dataset.counted === 'true') return;
            counter.dataset.counted = 'true';
            animateCounter(counter, settings, reduced);
          });
        }
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.16, rootMargin: '0px 0px -8% 0px' }
  );

  qsa('.reveal').forEach((el) => observer.observe(el));
  qsa('[data-counter]').forEach((el) => {
    const card = el.closest('.stat-card') || el;
    observer.observe(card);
  });

  // Safety net if IntersectionObserver misses an element.
  window.setTimeout(() => {
    qsa('.reveal:not(.is-visible)').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add('is-visible');
      }
    });
  }, 1200);
}
