import { prefersReducedMotion, qs, qsa } from './utils.js';

export function initEffects(settings) {
  const features = settings.features || {};
  const reduced = prefersReducedMotion(settings);
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Orbit electrons (SMIL) pause for reduced motion.
  if (reduced) {
    qsa('svg.orbit').forEach((svg) => {
      if (typeof svg.pauseAnimations === 'function') svg.pauseAnimations();
    });
    return;
  }

  // Scroll parallax for [data-parallax] elements, throttled with rAF.
  if (features.parallax !== false) {
    const items = qsa('[data-parallax]').map((el) => ({ el, speed: Number(el.dataset.parallax) || 0.05 }));
    if (items.length) {
      let ticking = false;
      const update = () => {
        ticking = false;
        const viewport = window.innerHeight;
        items.forEach(({ el, speed }) => {
          const rect = el.getBoundingClientRect();
          if (rect.bottom < -200 || rect.top > viewport + 200) return;
          const offset = (rect.top + rect.height / 2 - viewport / 2) * -speed;
          el.style.setProperty('--py', `${offset.toFixed(1)}px`);
        });
      };
      window.addEventListener(
        'scroll',
        () => {
          if (ticking) return;
          ticking = true;
          window.requestAnimationFrame(update);
        },
        { passive: true }
      );
      update();
    }
  }

  if (!finePointer) return;

  // Cursor spotlight on cards.
  if (features.cursorSpotlight !== false) {
    document.addEventListener(
      'pointermove',
      (event) => {
        const card = event.target.closest?.('.card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      },
      { passive: true }
    );
  }

  // 3D tilt on the hero portrait.
  if (features.tilt !== false) {
    const portrait = qs('.portrait');
    const frame = qs('[data-tilt]');
    if (portrait && frame) {
      let raf = 0;
      portrait.addEventListener('pointermove', (event) => {
        const rect = portrait.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        window.cancelAnimationFrame(raf);
        raf = window.requestAnimationFrame(() => {
          frame.style.setProperty('--tilt-x', `${(-y * 8).toFixed(2)}deg`);
          frame.style.setProperty('--tilt-y', `${(x * 10).toFixed(2)}deg`);
        });
      });
      portrait.addEventListener('pointerleave', () => {
        frame.style.setProperty('--tilt-x', '0deg');
        frame.style.setProperty('--tilt-y', '0deg');
      });
    }
  }
}
