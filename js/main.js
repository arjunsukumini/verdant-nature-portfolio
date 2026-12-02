(() => {
  'use strict';

  const STUDIES = {
    alpine: {
      meta: 'Mountains • Elevation 2,400 m',
      title: 'Alpine Ridges',
      description:
        'Observed above the treeline at sunrise. Wind-scoured granite slopes support slow-growing cushion plants, alpine mosses, and clear snowmelt streams.',
      facts: [
        'Best light: 30 minutes after dawn',
        'Dominant flora: Dwarf willow and crustose lichen',
        'Trail note: Stay on durable rock surfaces'
      ]
    },
    forest: {
      meta: 'Forests • Temperate Old-Growth',
      title: 'Old-Growth Canopy',
      description:
        'Beneath towering conifers, multi-layered canopies filter harsh sunlight into soft mist and nurse logs nourish generations of ferns and fungi.',
      facts: [
        'Canopy height: 45–60 meters',
        'Microclimate: Cool, shaded, high humidity',
        'Key role: Long-term carbon and watershed storage'
      ]
    },
    waters: {
      meta: 'Waters • Intertidal Coast',
      title: 'Quiet Coastlines',
      description:
        'Low tide reveals sheltered basalt pools teeming with sea anemones, kelp fronds, and shorebirds foraging along the water edge.',
      facts: [
        'Best window: Morning low tide',
        'Habitat: Rocky intertidal zone',
        'Trail note: Observe tide pools without disturbing stones'
      ]
    }
  };

  const MOOD_PARTICLE_COLORS = {
    dawn: '214, 174, 96',
    golden: '235, 148, 68',
    twilight: '156, 224, 184'
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let toastTimer = null;

  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  function initScrollProgressAndHeader() {
    const progress = $('#scroll-progress');
    const header = $('#site-header');
    let docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let ticking = false;

    function recalcHeight() {
      docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    }

    function update() {
      ticking = false;
      const ratio = Math.min(1, Math.max(0, window.scrollY / docHeight));
      if (progress) progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 20);
    }

    window.addEventListener('resize', recalcHeight, { passive: true });
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  function initMobileMenu() {
    const toggle = $('#menu-toggle');
    const menu = $('#mobile-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      menu.hidden = expanded;
    });

    $$('a', menu).forEach((link) => {
      link.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', 'false');
        menu.hidden = true;
      });
    });
  }

  function initMoodSwitcher(onMoodChange) {
    const buttons = $$('.mood-btn');
    const veil = $('#mood-veil');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mood = btn.dataset.mood || 'dawn';
        if (document.documentElement.getAttribute('data-mood') === mood) return;

        if (veil && !prefersReducedMotion()) {
          const rect = btn.getBoundingClientRect();
          const vx = (((rect.left + rect.width / 2) / window.innerWidth) * 100).toFixed(1);
          const vy = (((rect.top + rect.height / 2) / window.innerHeight) * 100).toFixed(1);
          veil.style.setProperty('--veil-x', `${vx}%`);
          veil.style.setProperty('--veil-y', `${vy}%`);
          veil.classList.remove('is-pulsing');
          void veil.offsetWidth;
          veil.classList.add('is-pulsing');
        }

        document.documentElement.setAttribute('data-mood', mood);
        buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
        onMoodChange?.(mood);
      });
    });
  }

  function initAmbientParticles() {
    const canvas = $('#ambient-canvas');
    if (!canvas || prefersReducedMotion()) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let width = 0;
    let height = 0;
    let pointerX = -999;
    let pointerY = -999;
    let rafId = null;

    // Pre-rendered offscreen glow sprite for fast drawImage blitting
    const sprite = document.createElement('canvas');
    sprite.width = 24;
    sprite.height = 24;
    const sctx = sprite.getContext('2d');

    function buildSprite(rgb) {
      if (!sctx) return;
      sctx.clearRect(0, 0, 24, 24);
      const grad = sctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      grad.addColorStop(0, `rgba(${rgb}, 0.85)`);
      grad.addColorStop(0.5, `rgba(${rgb}, 0.28)`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 24, 24);
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    }

    resize();
    buildSprite(MOOD_PARTICLE_COLORS.dawn);

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    }, { passive: true });

    const particles = Array.from({ length: 20 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 10 + Math.random() * 14,
      vx: 0.14 + Math.random() * 0.28,
      vy: -0.22 - Math.random() * 0.28,
      alpha: 0.35 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2
    }));

    function tick() {
      if (document.visibilityState === 'hidden') {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.phase += 0.015;
        p.x += p.vx + Math.sin(p.phase) * 0.2;
        p.y += p.vy;

        const dx = p.x - pointerX;
        const dy = p.y - pointerY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 10000 && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const push = (1 - dist / 100) * 1.25;
          p.x += (dx / dist) * push;
          p.y += (dy / dist) * push;
        }

        if (p.y < -20) p.y = height + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.x < -20) p.x = width + 20;

        ctx.globalAlpha = p.alpha;
        ctx.drawImage(sprite, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    });

    rafId = requestAnimationFrame(tick);

    return (mood) => {
      buildSprite(MOOD_PARTICLE_COLORS[mood] || MOOD_PARTICLE_COLORS.dawn);
    };
  }

  function initHeroParallax() {
    const hero = $('#hero-parallax');
    if (!hero || prefersReducedMotion()) return;
    const layers = $$('.parallax-layer', hero).map((el) => ({
      el,
      depth: parseFloat(el.dataset.depth || '0.2')
    }));

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let currentScroll = 0;
    let targetScroll = 0;
    let rafId = null;

    function startLoop() {
      if (!rafId) rafId = requestAnimationFrame(animate);
    }

    function animate() {
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;
      currentScroll += (targetScroll - currentScroll) * 0.12;

      for (let i = 0; i < layers.length; i += 1) {
        const { el, depth } = layers[i];
        const tx = currentX * depth * 22;
        const ty = currentY * depth * 14 - currentScroll * depth;
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
      }

      const settled =
        Math.abs(targetX - currentX) < 0.002 &&
        Math.abs(targetY - currentY) < 0.002 &&
        Math.abs(targetScroll - currentScroll) < 0.05;

      if (settled) {
        rafId = null;
      } else {
        rafId = requestAnimationFrame(animate);
      }
    }

    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      startLoop();
    });

    hero.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      startLoop();
    });

    window.addEventListener('scroll', () => {
      if (window.scrollY < 700) {
        targetScroll = Math.min(window.scrollY * 0.06, 26);
        startLoop();
      }
    }, { passive: true });
  }

  function initMagneticButtons() {
    if (prefersReducedMotion()) return;
    $$('.magnetic-btn').forEach((btn) => {
      let rect = null;
      btn.addEventListener('pointerenter', () => {
        rect = btn.getBoundingClientRect();
      });
      btn.addEventListener('pointermove', (event) => {
        if (!rect) rect = btn.getBoundingClientRect();
        const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.2;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        rect = null;
        btn.style.transform = '';
      });
    });
  }

  function initTiltCards() {
    if (prefersReducedMotion()) return;
    $$('.tilt-card').forEach((card) => {
      let rect = null;
      let pending = false;
      let lastEvent = null;

      card.addEventListener('pointerenter', () => {
        rect = card.getBoundingClientRect();
      });

      card.addEventListener('pointermove', (event) => {
        lastEvent = event;
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => {
          pending = false;
          if (!lastEvent || !rect) return;
          const px = (lastEvent.clientX - rect.left) / rect.width;
          const py = (lastEvent.clientY - rect.top) / rect.height;
          const rx = (0.5 - py) * 8;
          const ry = (px - 0.5) * 9;

          card.style.setProperty('--sheen-x', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--sheen-y', `${(py * 100).toFixed(1)}%`);
          card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -4px, 0)`;
        });
      });

      card.addEventListener('pointerleave', () => {
        rect = null;
        lastEvent = null;
        card.style.transform = '';
      });
    });
  }

  function initScrollRevealAndCounters() {
    const revealEls = $$('[data-reveal]');
    const counterEls = $$('[data-count]');

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      counterEls.forEach((el) => {
        el.textContent = el.dataset.count || '0';
      });
      return;
    }

    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    revealEls.forEach((el) => revealObserver.observe(el));

    const counterObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count || '0', 10);
        const start = performance.now();
        const duration = 850;

        function step(now) {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = String(Math.round(target * eased));
          if (progress < 1) requestAnimationFrame(step);
        }

        requestAnimationFrame(step);
        obs.unobserve(el);
      });
    }, { threshold: 0.4 });

    counterEls.forEach((el) => counterObserver.observe(el));
  }

  function initAnimatedFilters() {
    const buttons = $$('.filter-btn');
    const cards = $$('.biome-card');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'all';
        buttons.forEach((b) => b.classList.toggle('is-active', b === btn));

        cards.forEach((card) => card.classList.add('is-filtering-out'));

        setTimeout(() => {
          cards.forEach((card) => {
            const matches = filter === 'all' || card.dataset.category === filter;
            card.classList.toggle('is-hidden', !matches);
          });

          requestAnimationFrame(() => {
            let visibleIndex = 0;
            cards.forEach((card) => {
              if (!card.classList.contains('is-hidden')) {
                const delay = visibleIndex * 55;
                visibleIndex += 1;
                setTimeout(() => card.classList.remove('is-filtering-out'), delay);
              }
            });
          });
        }, 180);
      });
    });
  }

  function initModal() {
    const modal = $('#study-modal');
    const closeBtn = $('#modal-close');
    const metaEl = $('#modal-meta');
    const titleEl = $('#modal-title');
    const descEl = $('#modal-description');
    const factsEl = $('#modal-facts');

    function closeModal() {
      if (!modal || modal.hidden) return;
      modal.classList.remove('is-open');
      setTimeout(() => {
        modal.hidden = true;
      }, 240);
    }

    $$('[data-study]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const data = STUDIES[btn.dataset.study];
        if (!data || !modal) return;

        metaEl.textContent = data.meta;
        titleEl.textContent = data.title;
        descEl.textContent = data.description;
        factsEl.replaceChildren(
          ...data.facts.map((fact, idx) => {
            const li = document.createElement('li');
            li.textContent = fact;
            li.style.animationDelay = `${80 + idx * 70}ms`;
            return li;
          })
        );

        modal.hidden = false;
        requestAnimationFrame(() => {
          modal.classList.add('is-open');
        });
        closeBtn?.focus();
      });
    });

    closeBtn?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeModal();
    });
  }

  function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = $('#name')?.value.trim();
      const email = $('#email')?.value.trim();
      const message = $('#message')?.value.trim();

      if (!name || !email || !email.includes('@') || !message) {
        showToast('Please enter your name, a valid email, and a message.');
        return;
      }

      form.reset();
      showToast(`Thank you, ${name}. Your note has been recorded.`);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    initScrollProgressAndHeader();
    initMobileMenu();
    const updateParticleMood = initAmbientParticles();
    initMoodSwitcher(updateParticleMood);
    initHeroParallax();
    initMagneticButtons();
    initTiltCards();
    initScrollRevealAndCounters();
    initAnimatedFilters();
    initModal();
    initContactForm();
  });
})();
