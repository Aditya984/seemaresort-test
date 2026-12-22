(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMotion = !reduceMotion && root.classList.contains('motion');

  /* =========================================================
     1. SCROLL PROGRESS BAR & HERO PARALLAX
     ========================================================= */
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

  /* =========================================================
     2. HERO STARFIELD & FLOATING GOLDEN MOTES
     ========================================================= */
  if (hero && isMotion) {
    const stars = document.createElement('div');
    stars.className = 'hero-stars';
    stars.setAttribute('aria-hidden', 'true');
    hero.insertBefore(stars, hero.firstChild);

    const motesWrap = document.createElement('div');
    motesWrap.className = 'hero-motes';
    motesWrap.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 18; i++) {
      const mote = document.createElement('span');
      mote.className = 'hero-mote';
      const size = 5 + ((i * 7) % 8);
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.left = `${(i * 5.7 + 2) % 96}%`;
      mote.style.setProperty('--dur', `${8.5 + (i % 7) * 1.4}s`);
      mote.style.setProperty('--delay', `${-(i * 1.1)}s`);
      mote.style.setProperty('--drift', `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 10)}px`);
      motesWrap.appendChild(mote);
    }
    hero.insertBefore(motesWrap, hero.firstChild);
  }

  /* =========================================================
     3. ROUTE TRACK LINE-DRAW, 3D CARD TILT & BUTTON RIPPLES
     ========================================================= */
  if (isMotion) {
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

    const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (finePointer) {
      document.querySelectorAll('.room-card, .amenity-card, .info-card, .rev-card, .slot-card').forEach((card) => {
        card.classList.add('tilt-card');
        let rafId = 0;
        card.addEventListener('pointermove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const rx = (-((y / rect.height) - 0.5) * 5.5).toFixed(2);
          const ry = (((x / rect.width) - 0.5) * 5.5).toFixed(2);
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
  }

  /* =========================================================
     4. INTERACTIVE NYE COUNTDOWN & FIREWORKS CANVAS
     ========================================================= */
  const nyePanel = document.querySelector('#nye .nye-panel');
  let launchFirework = null;

  if (nyePanel) {
    const nyeHead = nyePanel.querySelector('.nye-head');
    if (nyeHead) {
      const cd = document.createElement('div');
      cd.className = 'nye-countdown';
      cd.innerHTML = `
        <div class="nye-cd-box"><strong data-cd="d">--</strong><span>Days</span></div>
        <div class="nye-cd-box"><strong data-cd="h">--</strong><span>Hours</span></div>
        <div class="nye-cd-box"><strong data-cd="m">--</strong><span>Mins</span></div>
        <div class="nye-cd-box"><strong data-cd="s">--</strong><span>Secs</span></div>
        <button type="button" class="nye-spark-btn" id="nyeSparkBtn">Launch Fireworks</button>
      `;
      nyeHead.appendChild(cd);

      const targetMs = new Date('2026-12-31T19:00:00+05:30').getTime();
      const tickCd = () => {
        const diff = Math.max(0, targetMs - Date.now());
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        cd.querySelector('[data-cd="d"]').textContent = String(d).padStart(2, '0');
        cd.querySelector('[data-cd="h"]').textContent = String(h).padStart(2, '0');
        cd.querySelector('[data-cd="m"]').textContent = String(m).padStart(2, '0');
        cd.querySelector('[data-cd="s"]').textContent = String(s).padStart(2, '0');
      };
      tickCd();
      setInterval(tickCd, 1000);
    }

    if (!reduceMotion) {
      const canvas = document.createElement('canvas');
      canvas.className = 'nye-fireworks';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.display = 'none';
      nyePanel.insertBefore(canvas, nyePanel.firstChild);
      const ctx = canvas.getContext('2d');
      const particles = [];
      const colors = ['#E8A23A', '#FFE399', '#8CC63F', '#FF7B54', '#FFFFFF'];
      let running = false;

      const resizeCanvas = () => {
        const rect = nyePanel.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.floor(rect.width * dpr));
        canvas.height = Math.max(1, Math.floor(rect.height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas, { passive: true });

      const loop = () => {
        if (!particles.length) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          canvas.style.display = 'none';
          running = false;
          return;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.06;
          p.vx *= 0.985;
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(loop);
      };

      launchFirework = (x, y) => {
        const rect = nyePanel.getBoundingClientRect();
        const bx = typeof x === 'number' ? x : rect.width * (0.18 + Math.random() * 0.64);
        const by = typeof y === 'number' ? y : rect.height * (0.15 + Math.random() * 0.45);
        for (let i = 0; i < 36; i++) {
          const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.2;
          const speed = 1.6 + Math.random() * 4.2;
          particles.push({
            x: bx, y: by,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: 1.8 + Math.random() * 2.2,
            color: colors[i % colors.length],
            alpha: 1,
            decay: 0.014 + Math.random() * 0.012
          });
        }
        if (!running) {
          canvas.style.display = 'block';
          resizeCanvas();
          running = true;
          requestAnimationFrame(loop);
        }
      };

      const sparkBtn = document.getElementById('nyeSparkBtn');
      if (sparkBtn) {
        sparkBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          launchFirework();
          setTimeout(() => launchFirework(), 180);
          setTimeout(() => launchFirework(), 360);
        });
      }
      nyePanel.addEventListener('click', (e) => {
        if (e.target.closest('a,button')) return;
        const rect = nyePanel.getBoundingClientRect();
        launchFirework(e.clientX - rect.left, e.clientY - rect.top);
      });
    }
  }

  /* =========================================================
     5. INTERACTIVE 24-HOUR SLOT & MEAL TIMELINE (#timings)
     ========================================================= */
  const timingsWrap = document.querySelector('#timings .wrap');
  if (timingsWrap) {
    const slotData = {
      slot1: [
        { t: '12:00 PM', title: 'Check-In', sub: 'Welcome & Pool Access' },
        { t: '1:30 PM', title: 'Buffet Lunch', sub: 'Veg & Non-Veg Spread' },
        { t: '5:00 PM', title: 'Evening Hi-Tea', sub: 'Tea, Coffee & Snacks' },
        { t: '8:30 PM', title: 'Buffet Dinner', sub: 'Veg & Non-Veg Spread' },
        { t: '8:30 AM -> 10:00 AM', title: 'Breakfast & Out', sub: 'Fresh Morning Spread' }
      ],
      slot2: [
        { t: '5:00 PM', title: 'Check-In', sub: 'Evening Hi-Tea Ready' },
        { t: '8:30 PM', title: 'Buffet Dinner', sub: 'Veg & Non-Veg Spread' },
        { t: '8:30 AM', title: 'Breakfast', sub: 'Fresh Morning Spread' },
        { t: '1:30 PM', title: 'Buffet Lunch', sub: 'Full Afternoon Meal' },
        { t: '3:00 PM', title: 'Late Check-Out', sub: 'Relaxed Departure' }
      ]
    };

    const tl = document.createElement('div');
    tl.className = 'slot-timeline';
    tl.innerHTML = `
      <div class="tl-head">
        <h3>Interactive 24-Hour Meal &amp; Stay Journey</h3>
        <div class="tl-tabs" role="tablist">
          <button type="button" class="tl-tab is-active" data-slot="slot1">Slot 1 (12 PM -> 10 AM)</button>
          <button type="button" class="tl-tab" data-slot="slot2">Slot 2 (5 PM -> 3 PM)</button>
        </div>
      </div>
      <div class="tl-track" id="tlTrack"></div>
    `;
    timingsWrap.appendChild(tl);

    const renderSlot = (key) => {
      const track = tl.querySelector('#tlTrack');
      track.innerHTML = slotData[key].map((s, idx) => `
        <div class="tl-step" style="animation-delay:${idx * 65}ms">
          <strong>${s.t}</strong>
          <span>${s.title}</span>
          <span>${s.sub}</span>
        </div>
      `).join('');
    };
    renderSlot('slot1');

    tl.querySelectorAll('.tl-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        tl.querySelectorAll('.tl-tab').forEach((b) => b.classList.remove('is-active'));
        tab.classList.add('is-active');
        renderSlot(tab.dataset.slot);
      });
    });
  }

  /* =========================================================
     6. STAY & NYE QUOTE ESTIMATOR MODAL + CONCIERGE DOCK
     ========================================================= */
  const estDialog = document.createElement('dialog');
  estDialog.className = 'est-dialog';
  estDialog.setAttribute('aria-label', 'Instant Stay Quote Estimator');
  estDialog.innerHTML = `
    <div class="est-head">
      <h3>Instant Stay &amp; NYE Quote</h3>
      <button type="button" class="est-close" aria-label="Close">&times;</button>
    </div>
    <div class="est-body">
      <div class="est-field">
        <label for="estRoom">Room Category</label>
        <select id="estRoom">
          <option value="cottage">Deluxe Suite Couple Cottage</option>
          <option value="elite">Elite Room</option>
          <option value="premium">Couple Deluxe Premium Room</option>
          <option value="family">Family Executive Room</option>
          <option value="delight">Delight Room</option>
          <option value="studio">Studio Room</option>
          <option value="family_deluxe">Family Deluxe Room</option>
          <option value="super_deluxe">Super Deluxe Room (Couple/Family)</option>
          <option value="deluxe_suite_family">Deluxe Suite Family Room</option>
        </select>
      </div>
      <div class="est-row">
        <div class="est-field">
          <label for="estPlan">Meal Plan</label>
          <select id="estPlan">
            <option value="ap">AP Plan (All Meals)</option>
            <option value="ro">Room Only / CP</option>
          </select>
        </div>
        <div class="est-field">
          <label for="estNights">Nights</label>
          <input id="estNights" type="number" min="1" max="7" value="1">
        </div>
      </div>
      <div class="est-field">
        <label for="estGuests">Adults (Couple rooms = 2 adults base)</label>
        <input id="estGuests" type="number" min="1" max="12" value="2">
      </div>
      <label class="est-check">
        <input type="checkbox" id="estNye">
        <span>Include NYE 31st Dec Gala Entry (+&#8377;1,500 / person)</span>
      </label>
      <div class="est-total">
        <span>Estimated Total</span>
        <strong id="estTotal">&#8377;7,500</strong>
      </div>
      <a class="est-wa" id="estWaLink" href="https://wa.me/917559411323" target="_blank" rel="noopener">
        Send This Plan on WhatsApp
      </a>
    </div>
  `;
  document.body.appendChild(estDialog);

  const RATES = {
    cottage:             { name: 'Deluxe Suite Couple Cottage', ap: 7500, ro: 5500, perPerson: false },
    elite:               { name: 'Elite Room', ap: 6000, ro: 3000, perPerson: false },
    premium:             { name: 'Couple Deluxe Premium Room', ap: 6500, ro: 3500, perPerson: false },
    family:              { name: 'Family Executive Room', ap: 3300, ro: 5500, perPerson: true },
    delight:             { name: 'Delight Room', ap: 5500, ro: 3000, perPerson: false },
    studio:              { name: 'Studio Room', ap: 6000, ro: 3500, perPerson: false },
    family_deluxe:       { name: 'Family Deluxe Room', ap: 3000, ro: 4500, perPerson: true },
    super_deluxe:        { name: 'Super Deluxe Room (Couple/Family)', ap: 7000, ro: 4500, perPerson: false },
    deluxe_suite_family: { name: 'Deluxe Suite Family Room', ap: 3500, ro: 6000, perPerson: true }
  };

  const updateEstimate = () => {
    const r = RATES[estDialog.querySelector('#estRoom').value];
    const plan = estDialog.querySelector('#estPlan').value;
    const nights = Math.max(1, Math.min(7, parseInt(estDialog.querySelector('#estNights').value || '1', 10)));
    const guests = Math.max(1, Math.min(12, parseInt(estDialog.querySelector('#estGuests').value || '2', 10)));
    const nye = estDialog.querySelector('#estNye').checked;

    let base = 0;
    if (r.perPerson && plan === 'ap') {
      base = r.ap * guests * nights;
    } else {
      const unit = plan === 'ap' ? r.ap : r.ro;
      const extraAdults = Math.max(0, guests - 2);
      base = (unit + extraAdults * (plan === 'ap' ? 2000 : 1000)) * nights;
    }
    const nyeAdd = nye ? guests * 1500 : 0;
    const total = base + nyeAdd;

    estDialog.querySelector('#estTotal').textContent = `₹${total.toLocaleString('en-IN')}`;
    const msg = `Hi Seema's Resort! I'd like to check availability for ${r.name} (${plan === 'ap' ? 'AP All Meals' : 'Room Only/CP'}), ${nights} night(s), ${guests} adult(s)${nye ? ' + NYE 31st Dec Gala' : ''}. Estimated quote: ₹${total.toLocaleString('en-IN')}.`;
    estDialog.querySelector('#estWaLink').href = `https://wa.me/917559411323?text=${encodeURIComponent(msg)}`;
  };
  estDialog.querySelectorAll('select,input').forEach((el) => el.addEventListener('input', updateEstimate));
  estDialog.querySelector('.est-close').addEventListener('click', () => estDialog.close());
  estDialog.addEventListener('click', (e) => { if (e.target === estDialog) estDialog.close(); });
  updateEstimate();

  /* Floating Concierge Dock (Day / Dusk / NYE Night + Quote) */
  const dock = document.createElement('div');
  dock.className = 'concierge-dock';
  dock.setAttribute('aria-label', 'Resort Mood & Quick Tools');
  dock.innerHTML = `
    <button type="button" class="dock-btn" data-mood="day" title="Daylight">☀️ <span class="dock-label">Day</span></button>
    <button type="button" class="dock-btn" data-mood="dusk" title="Golden Hour">🌅 <span class="dock-label">Dusk</span></button>
    <button type="button" class="dock-btn" data-mood="night" title="NYE Starry Night">✨ <span class="dock-label">Night</span></button>
    <span class="dock-sep" aria-hidden="true"></span>
    <button type="button" class="dock-btn" id="openEstBtn" title="Estimate Stay">🧮 <span class="dock-label">Quote</span></button>
  `;
  document.body.appendChild(dock);

  const setMood = (mood) => {
    if (mood === 'day') {
      root.removeAttribute('data-mood');
    } else {
      root.setAttribute('data-mood', mood);
    }
    dock.querySelectorAll('[data-mood]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.mood === mood);
    });
    try { localStorage.setItem('seema_mood', mood); } catch {}
    if (mood === 'night' && launchFirework) {
      setTimeout(() => launchFirework(), 250);
      setTimeout(() => launchFirework(), 550);
    }
  };

  let savedMood = 'day';
  try { savedMood = localStorage.getItem('seema_mood') || 'day'; } catch {}
  setMood(savedMood);

  dock.querySelectorAll('[data-mood]').forEach((btn) => {
    btn.addEventListener('click', () => setMood(btn.dataset.mood));
  });
  dock.querySelector('#openEstBtn').addEventListener('click', () => estDialog.showModal());

  /* =========================================================
     7. FULLSCREEN PHOTO LIGHTBOX
     ========================================================= */
  const galleryImgs = [...document.querySelectorAll('.g-tile img, .room-visual img')];
  if (galleryImgs.length) {
    const lb = document.createElement('dialog');
    lb.className = 'lb-dialog';
    lb.setAttribute('aria-label', 'Photo Viewer');
    lb.innerHTML = `
      <button type="button" class="lb-close" aria-label="Close">&times;</button>
      <button type="button" class="lb-ctrl lb-prev" aria-label="Previous">&#8249;</button>
      <img class="lb-img" alt="">
      <div class="lb-cap"></div>
      <button type="button" class="lb-ctrl lb-next" aria-label="Next">&#8250;</button>
    `;
    document.body.appendChild(lb);

    let currentIdx = 0;
    const lbImg = lb.querySelector('.lb-img');
    const lbCap = lb.querySelector('.lb-cap');

    const showAt = (idx) => {
      currentIdx = (idx + galleryImgs.length) % galleryImgs.length;
      const target = galleryImgs[currentIdx];
      lbImg.src = target.currentSrc || target.src;
      lbImg.alt = target.alt || '';
      const tileSpan = target.closest('.g-tile')?.querySelector('span')?.textContent;
      const roomTitle = target.closest('.room-card')?.querySelector('h3')?.textContent;
      lbCap.textContent = tileSpan || roomTitle || target.alt || '';
    };

    galleryImgs.forEach((img, idx) => {
      const trigger = img.closest('.g-tile') || img;
      trigger.addEventListener('click', () => {
        showAt(idx);
        lb.showModal();
      });
    });

    lb.querySelector('.lb-prev').addEventListener('click', (e) => { e.stopPropagation(); showAt(currentIdx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', (e) => { e.stopPropagation(); showAt(currentIdx + 1); });
    lb.querySelector('.lb-close').addEventListener('click', () => lb.close());
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') showAt(currentIdx - 1);
      if (e.key === 'ArrowRight') showAt(currentIdx + 1);
    });
  }
})();
