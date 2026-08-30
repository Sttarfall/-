(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     1. LOADER
  ============================================================ */
  function runLoader() {
    const loader = document.getElementById('loader');
    const lines = Array.from(document.querySelectorAll('#loaderLines li'));
    const progress = document.getElementById('loaderProgress');
    const site = document.getElementById('site');

    if (reducedMotion) {
      lines.forEach(l => l.classList.add('show'));
      finish();
      return;
    }

    let i = 0;
    const stepDelay = 420;

    function showNext() {
      if (i < lines.length) {
        lines[i].classList.add('show');
        progress.style.width = `${((i + 1) / lines.length) * 100}%`;
        i++;
        setTimeout(showNext, stepDelay);
      } else {
        setTimeout(finish, 500);
      }
    }

    function finish() {
      loader.classList.add('is-hidden');
      site.hidden = false;
      requestAnimationFrame(() => {
        document.querySelectorAll('.hero .reveal-line').forEach((el, idx) => {
          setTimeout(() => el.classList.add('in-view'), idx * 140 + 200);
        });
      });
      setTimeout(() => loader.remove(), 800);
      document.body.style.overflow = '';
    }

    document.body.style.overflow = 'hidden';
    setTimeout(showNext, 300);
  }

  /* ============================================================
     2. CUSTOM CURSOR
  ============================================================ */
  function initCursor() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    let ringX = 0, ringY = 0, targetX = 0, targetY = 0;

    window.addEventListener('mousemove', (e) => {
      targetX = e.clientX; targetY = e.clientY;
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
    });

    function loop() {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;
      ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    }
    loop();

    document.querySelectorAll('a, button, .timeline-item, .tab').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-active'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-active'));
    });
  }

  /* ============================================================
     3. NAV / MOBILE MENU
  ============================================================ */
  function initNav() {
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  /* ============================================================
     4. HERO START BUTTON
  ============================================================ */
  function initHeroButton() {
    document.getElementById('startBtn').addEventListener('click', () => {
      document.getElementById('about').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ============================================================
     5. SCROLL REVEAL
  ============================================================ */
  function initReveal() {
    const targets = document.querySelectorAll('.reveal-up, .reveal-line');
    if (!('IntersectionObserver' in window)) {
      targets.forEach(t => t.classList.add('in-view'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -60px 0px' });
    targets.forEach(t => io.observe(t));
  }

  /* ============================================================
     6. TIMELINE
  ============================================================ */
  function initTimeline() {
    const items = document.querySelectorAll('.timeline-item');
    items.forEach(item => {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      const toggle = () => {
        const wasOpen = item.classList.contains('open');
        items.forEach(i => i.classList.remove('open'));
        if (!wasOpen) item.classList.add('open');
      };
      item.addEventListener('click', toggle);
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });
  }

  /* ============================================================
     7. SKILL BARS + XP (build markup, animate on view)
  ============================================================ */
  function initSkillBars() {
    const list = document.getElementById('skillBars');
    if (!list) return;
    list.querySelectorAll('li').forEach(li => {
      const track = document.createElement('div');
      track.className = 'skill-track';
      const fill = document.createElement('div');
      fill.className = 'skill-fill';
      track.appendChild(fill);
      li.appendChild(track);
    });

    const panel = document.querySelector('.game-panel');
    const xpFill = document.getElementById('xpFill');

    const animate = () => {
      list.querySelectorAll('li').forEach(li => {
        const val = li.getAttribute('data-value');
        li.querySelector('.skill-fill').style.width = `${val}%`;
      });
      if (xpFill) xpFill.style.width = `${xpFill.getAttribute('data-value')}%`;
    };

    if (!('IntersectionObserver' in window)) { animate(); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { animate(); io.disconnect(); }
      });
    }, { threshold: 0.4 });
    io.observe(panel);
  }

  /* ============================================================
     8. TABS
  ============================================================ */
  function initTabs() {
    const tabs = document.querySelectorAll('.tab');
    const panels = document.querySelectorAll('.tab-panel');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
        const target = tab.getAttribute('data-tab');
        panels.forEach(p => {
          const match = p.getAttribute('data-panel') === target;
          p.classList.toggle('active', match);
          p.hidden = !match;
        });
      });
    });
  }

  /* ============================================================
     9. EASTER EGG — KONAMI CODE
  ============================================================ */
  function initEasterEgg() {
    const sequence = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight'];
    let pos = 0;
    const overlay = document.getElementById('eggOverlay');
    const closeBtn = document.getElementById('eggClose');

    window.addEventListener('keydown', (e) => {
      pos = (e.key === sequence[pos]) ? pos + 1 : (e.key === sequence[0] ? 1 : 0);
      if (pos === sequence.length) {
        pos = 0;
        overlay.classList.add('show');
        overlay.setAttribute('aria-hidden', 'false');
        closeBtn.focus();
      }
    });

    function close() {
      overlay.classList.remove('show');
      overlay.setAttribute('aria-hidden', 'true');
    }
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ============================================================
     10. NAV BACKGROUND ON SCROLL
  ============================================================ */
  function initNavShadow() {
    const nav = document.getElementById('mainNav');
    window.addEventListener('scroll', () => {
      nav.style.background = window.scrollY > 40
        ? 'rgba(11,11,12,0.9)'
        : 'linear-gradient(to bottom, rgba(11,11,12,.85), transparent)';
    }, { passive: true });
  }

  /* ============================================================
     INIT
  ============================================================ */
  document.addEventListener('DOMContentLoaded', () => {
    runLoader();
    initCursor();
    initNav();
    initHeroButton();
    initReveal();
    initTimeline();
    initSkillBars();
    initTabs();
    initEasterEgg();
    initNavShadow();
  });
})();
