import { prefersReducedMotion, qsa } from './utils.js';

const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function animateNumber(el, { end, decimals = 0, final, duration }) {
  const start = performance.now();
  const frame = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const current = end * easeOut(progress);
    el.textContent = decimals > 0 ? current.toFixed(decimals) : String(Math.round(current));
    if (progress < 1) window.requestAnimationFrame(frame);
    else el.textContent = final;
  };
  window.requestAnimationFrame(frame);
}

function counterSpec(el, duration) {
  if (el.hasAttribute('data-count')) {
    const end = Number(el.dataset.count || 0);
    return { end, decimals: 0, final: `${end}${el.dataset.suffix || ''}`, duration };
  }
  return {
    end: Number(el.dataset.counterValue || 0),
    decimals: Number(el.dataset.counterDecimals || 0),
    final: el.dataset.counterDisplay || el.textContent,
    duration
  };
}

export function initMotion(settings) {
  const reduced = prefersReducedMotion(settings);
  const revealEnabled = settings.features?.scrollReveal !== false;
  const countersEnabled = settings.features?.academicCounters !== false;
  const duration = settings.motion?.counterDurationMs || 1500;
  const counters = qsa('[data-count], [data-counter]');
  const revealItems = qsa('[data-reveal]');

  document.documentElement.style.setProperty('--reveal-duration', `${settings.motion?.revealDurationMs || 700}ms`);

  const finishCounter = (el) => {
    el.textContent = counterSpec(el, duration).final;
  };

  if (reduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
    counters.forEach(finishCounter);
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );

  if (revealEnabled) revealItems.forEach((el) => revealObserver.observe(el));
  else revealItems.forEach((el) => el.classList.add('is-visible'));

  if (!countersEnabled) {
    counters.forEach(finishCounter);
  } else {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          counterObserver.unobserve(el);
          animateNumber(el, counterSpec(el, duration));
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => {
      const spec = counterSpec(el, duration);
      el.textContent = spec.decimals > 0 ? (0).toFixed(spec.decimals) : '0';
      counterObserver.observe(el);
    });
  }

  // Safety net: reveal anything already on screen if the observer missed it.
  window.setTimeout(() => {
    revealItems.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) el.classList.add('is-visible');
    });
  }, 1500);
}
