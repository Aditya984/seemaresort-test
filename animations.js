(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const isMotion = root.classList.contains('motion');

  /* 1. Top Scroll Progress Bar */
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  const hero = document.querySelector('.hero');
  const heroInner = document.querySelector('.hero-inner');
  let ticking = false;

  const updateScrollEffects = () => {
    ticking = false;
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    bar.style.transform = `scaleX(${progress})`;

    if (isMotion && hero && heroInner && window.scrollY < hero.offsetHeight + 120) {
      const shift = Math.min(48, window.scrollY * 0.14);
      heroInner.style.transform = `translate3d(0, ${shift}px, 0)`;
    }
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  }, { passive: true });
  updateScrollEffects();

  if (!isMotion) return;

  /* 2. Floating Golden Motes in Hero */
  if (hero) {
    const motesWrap = document.createElement('div');
    motesWrap.className = 'hero-motes';
    motesWrap.setAttribute('aria-hidden', 'true');
    const count = 16;
    for (let i = 0; i < count; i++) {
      const mote = document.createElement('span');
      mote.className = 'hero-mote';
      const size = 5 + ((i * 7) % 8);
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.left = `${(i * 6.3 + 3) % 96}%`;
      mote.style.setProperty('--dur', `${9 + (i % 7) * 1.6}s`);
      mote.style.setProperty('--delay', `${-(i * 1.3)}s`);
      mote.style.setProperty('--drift', `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 10)}px`);
      motesWrap.appendChild(mote);
    }
    hero.insertBefore(motesWrap, hero.firstChild);
  }

  /* 3. Route Track Line-Draw Trigger */
  const routeTrack = document.querySelector('.route-track');
  if (routeTrack && 'IntersectionObserver' in window) {
    const routeObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        routeTrack.classList.add('is-animated');
        routeObs.unobserve(routeTrack);
      });
    }, { threshold: 0.25 });
    routeObs.observe(routeTrack);
  }

  /* 4. Interactive 3D Card Tilt & Specular Spotlight (Fine Pointer Only) */
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (finePointer) {
    const tiltCards = document.querySelectorAll('.room-card, .amenity-card, .info-card, .rev-card, .slot-card');
    tiltCards.forEach((card) => {
      card.classList.add('tilt-card');
      let rafId = 0;

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = (x / rect.width) - 0.5;
        const py = (y / rect.height) - 0.5;
        const rx = (-py * 5.5).toFixed(2);
        const ry = (px * 5.5).toFixed(2);

        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          card.classList.add('is-tilting');
          card.style.setProperty('--mx', `${x}px`);
          card.style.setProperty('--my', `${y}px`);
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`;
        });
      });

      card.addEventListener('pointerleave', () => {
        if (rafId) cancelAnimationFrame(rafId);
        card.classList.remove('is-tilting');
        card.style.transform = '';
      });
    });
  }

  /* 5. Tactile Button Ripple */
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.btn-primary, .room-cta .wa, #waBtn, .call-btn');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');
    ripple.className = 'btn-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  });
})();
