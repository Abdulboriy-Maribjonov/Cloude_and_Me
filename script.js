/* ============================================
   PORTFOLIO — script.js
   Full interactive JS by Claude
   ============================================ */

'use strict';

/* ─────────────────────────────────────────────
   1. LOADER
   ───────────────────────────────────────────── */
(function initLoader() {
  const loader    = document.getElementById('loader');
  const numEl     = document.getElementById('loader-num');
  const fillEl    = document.getElementById('loader-fill');

  if (!loader) return;

  let current = 0;
  const target  = 100;
  const duration = 1800; // ms
  const startTime = performance.now();

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function tick(now) {
    const elapsed  = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = easeOutCubic(progress);
    const value    = Math.floor(eased * target);

    if (value !== current) {
      current = value;
      numEl.textContent  = current;
      fillEl.style.width = current + '%';
    }

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      // Small pause then hide
      setTimeout(() => {
        loader.classList.add('hidden');
        // Remove from DOM after transition
        loader.addEventListener('transitionend', () => loader.remove(), { once: true });
        // Trigger entrance animations
        document.body.classList.add('loaded');
        triggerHeroReveal();
      }, 200);
    }
  }

  requestAnimationFrame(tick);
})();


/* ─────────────────────────────────────────────
   2. CUSTOM CURSOR
   ───────────────────────────────────────────── */
(function initCursor() {
  const cursor     = document.getElementById('cursor');
  const cursorRing = document.getElementById('cursor-ring');

  if (!cursor || !cursorRing) return;
  if (window.matchMedia('(pointer: coarse)').matches) {
    // Touch device — hide custom cursor
    cursor.style.display     = 'none';
    cursorRing.style.display = 'none';
    document.body.style.cursor = 'auto';
    return;
  }

  let mouseX = -100, mouseY = -100;
  let ringX  = -100, ringY  = -100;
  let rafId;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  // Ring follows with lag
  function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top  = ringY + 'px';
    rafId = requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover state on interactive elements
  const hoverTargets = 'a, button, input, textarea, [data-cursor-hover]';

  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.add('cursor-hover');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.remove('cursor-hover');
    }
  });

  // Hide when leaving window
  document.addEventListener('mouseleave', () => {
    cursor.style.opacity     = '0';
    cursorRing.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity     = '1';
    cursorRing.style.opacity = '0.4';
  });
})();


/* ─────────────────────────────────────────────
   3. NAVBAR — scroll + active link
   ───────────────────────────────────────────── */
(function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  if (!navbar) return;

  let lastScroll = 0;
  let ticking    = false;

  function onScroll() {
    const scrollY = window.scrollY;

    // Scrolled class
    if (scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Active nav link
    let current = '';
    sections.forEach(section => {
      const sectionTop    = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });

    lastScroll = scrollY;
    ticking    = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  // Smooth scroll for all anchor links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const offsetTop = target.offsetTop - 80;
      window.scrollTo({ top: offsetTop, behavior: 'smooth' });
    });
  });
})();


/* ─────────────────────────────────────────────
   4. MOBILE MENU (Hamburger)
   ───────────────────────────────────────────── */
(function initMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobLinks   = document.querySelectorAll('.mob-link');

  if (!hamburger || !mobileMenu) return;

  let isOpen = false;

  function openMenu() {
    isOpen = true;
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Stagger link entrance
    const items = mobileMenu.querySelectorAll('li');
    items.forEach((item, i) => {
      item.style.opacity   = '0';
      item.style.transform = 'translateY(20px)';
      item.style.transition = `opacity 0.4s ease ${i * 0.08}s, transform 0.4s ease ${i * 0.08}s`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          item.style.opacity   = '1';
          item.style.transform = 'translateY(0)';
        });
      });
    });
  }

  function closeMenu() {
    isOpen = false;
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    isOpen ? closeMenu() : openMenu();
  });

  // Close on link click
  mobLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on outside click
  mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) closeMenu();
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeMenu();
  });
})();


/* ─────────────────────────────────────────────
   5. INTERSECTION OBSERVER — Reveal animations
   ───────────────────────────────────────────── */
function initRevealObserver() {
  const revealEls = document.querySelectorAll(
    '.reveal, .reveal-left, .reveal-right, .reveal-card'
  );

  if (!revealEls.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');

        // Trigger stat counters when about section reveals
        if (entry.target.closest('#about')) {
          triggerCounters();
        }

        // Trigger skill bars when skills section reveals
        if (entry.target.closest('#skills')) {
          triggerSkillBars();
        }

        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
  });

  revealEls.forEach(el => observer.observe(el));
}


/* ─────────────────────────────────────────────
   6. HERO ENTRANCE (after loader)
   ───────────────────────────────────────────── */
function triggerHeroReveal() {
  const heroEls = document.querySelectorAll('#hero .reveal');
  heroEls.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('visible');
    }, i * 120);
  });

  // Start main observer after loader
  initRevealObserver();
}


/* ─────────────────────────────────────────────
   7. COUNTER ANIMATION (stats)
   ───────────────────────────────────────────── */
let countersTriggered = false;

function triggerCounters() {
  if (countersTriggered) return;
  countersTriggered = true;

  const statNums = document.querySelectorAll('.stat-num[data-target]');

  statNums.forEach(el => {
    const target   = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1600;
    const start    = performance.now();

    function easeOutExpo(t) {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function count(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = easeOutExpo(progress);
      el.textContent = Math.floor(eased * target);

      if (progress < 1) {
        requestAnimationFrame(count);
      } else {
        el.textContent = target;
      }
    }

    requestAnimationFrame(count);
  });
}


/* ─────────────────────────────────────────────
   8. SKILL BAR ANIMATION
   ───────────────────────────────────────────── */
let skillBarsTriggered = false;

function triggerSkillBars() {
  if (skillBarsTriggered) return;
  skillBarsTriggered = true;

  const fills = document.querySelectorAll('.level-fill[data-width]');
  fills.forEach((fill, i) => {
    const width = fill.getAttribute('data-width');
    setTimeout(() => {
      fill.style.width = width + '%';
    }, i * 80);
  });
}


/* ─────────────────────────────────────────────
   9. CONTACT FORM — Validation + Submit
   ───────────────────────────────────────────── */
(function initContactForm() {
  const form       = document.getElementById('contact-form');
  if (!form) return;

  const fields = {
    name:    { el: document.getElementById('name'),    err: document.getElementById('err-name')    },
    email:   { el: document.getElementById('email'),   err: document.getElementById('err-email')   },
    subject: { el: document.getElementById('subject'), err: document.getElementById('err-subject') },
    message: { el: document.getElementById('message'), err: document.getElementById('err-message') },
  };

  const submitBtn   = document.getElementById('submit-btn');
  const btnText     = document.getElementById('btn-text');
  const btnLoading  = document.getElementById('btn-loading');
  const successMsg  = document.getElementById('form-success');

  // Validators
  const validators = {
    name(val)    { return val.trim().length >= 2  ? '' : 'Ism kamida 2 ta harf bo\'lishi kerak'; },
    email(val)   { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? '' : 'To\'g\'ri email kiriting'; },
    subject(val) { return val.trim().length >= 3  ? '' : 'Mavzu kamida 3 ta harf bo\'lishi kerak'; },
    message(val) { return val.trim().length >= 20 ? '' : 'Xabar kamida 20 ta harf bo\'lishi kerak'; },
  };

  function validateField(key) {
    const { el, err } = fields[key];
    const msg = validators[key](el.value);
    err.textContent = msg;
    if (msg) {
      el.classList.add('error');
    } else {
      el.classList.remove('error');
    }
    return msg === '';
  }

  // Real-time validation on blur
  Object.keys(fields).forEach(key => {
    const { el } = fields[key];
    el.addEventListener('blur', () => validateField(key));
    el.addEventListener('input', () => {
      if (el.classList.contains('error')) validateField(key);
    });
  });

  // Form submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate all
    const valid = Object.keys(fields).map(validateField).every(Boolean);
    if (!valid) {
      // Shake the submit button
      submitBtn.style.animation = 'none';
      submitBtn.classList.add('shake');
      submitBtn.addEventListener('animationend', () => submitBtn.classList.remove('shake'), { once: true });
      return;
    }

    // Loading state
    btnText.style.display    = 'none';
    btnLoading.style.display = 'inline';
    submitBtn.disabled       = true;

    // Simulate async send (replace with real fetch)
    await simulateSend();

    // Success state
    btnText.style.display    = 'inline';
    btnLoading.style.display = 'none';
    submitBtn.disabled       = false;

    successMsg.classList.add('show');
    form.reset();

    // Hide success after 5s
    setTimeout(() => successMsg.classList.remove('show'), 5000);
  });

  function simulateSend() {
    return new Promise(resolve => setTimeout(resolve, 1800));
  }
})();


/* ─────────────────────────────────────────────
   10. PARALLAX — Hero background word
   ───────────────────────────────────────────── */
(function initParallax() {
  const bgWord = document.querySelector('.hero-bg-word');
  if (!bgWord) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        bgWord.style.transform = `translateY(calc(-50% + ${scrollY * 0.25}px))`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();


/* ─────────────────────────────────────────────
   11. PARALLAX — Floating shapes
   ───────────────────────────────────────────── */
(function initShapeParallax() {
  const shapes = document.querySelectorAll('.shape');
  if (!shapes.length) return;

  const speeds = [0.08, 0.05, 0.12];
  let ticking  = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        shapes.forEach((shape, i) => {
          shape.style.transform = `translateY(${scrollY * speeds[i]}px)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();


/* ─────────────────────────────────────────────
   12. PROJECT CARDS — Tilt effect (desktop only)
   ───────────────────────────────────────────── */
(function initCardTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const cards = document.querySelectorAll('.project-card, .skill-card, .testi-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const cx     = rect.width  / 2;
      const cy     = rect.height / 2;
      const rotateX = ((y - cy) / cy) * -4;
      const rotateY = ((x - cx) / cx) *  4;
      card.style.transform        = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`;
      card.style.transition       = 'transform 0.1s ease';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
    });
  });
})();


/* ─────────────────────────────────────────────
   13. MAGNETIC BUTTONS
   ───────────────────────────────────────────── */
(function initMagneticButtons() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const buttons = document.querySelectorAll('.btn-primary, .btn-ghost, .btn-outline, .social-link');

  buttons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect   = btn.getBoundingClientRect();
      const x      = e.clientX - rect.left - rect.width  / 2;
      const y      = e.clientY - rect.top  - rect.height / 2;
      btn.style.transform  = `translate(${x * 0.25}px, ${y * 0.25}px)`;
      btn.style.transition = 'transform 0.15s ease';
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform  = '';
      btn.style.transition = 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
    });
  });
})();


/* ─────────────────────────────────────────────
   14. NAV ACTIVE LINK STYLE (inject CSS)
   ───────────────────────────────────────────── */
(function injectActiveStyle() {
  const style = document.createElement('style');
  style.textContent = `
    .nav-links a.active {
      color: var(--accent) !important;
    }
    .nav-links a.active::before {
      width: 100% !important;
    }
    @keyframes shake {
      0%,100% { transform: translateX(0); }
      20%      { transform: translateX(-6px); }
      40%      { transform: translateX(6px); }
      60%      { transform: translateX(-4px); }
      80%      { transform: translateX(4px); }
    }
    .shake { animation: shake 0.4s ease !important; }
  `;
  document.head.appendChild(style);
})();


/* ─────────────────────────────────────────────
   15. TYPING EFFECT — hero subtitle (optional)
   ───────────────────────────────────────────── */
(function initTypingEffect() {
  const label = document.querySelector('.hero-label');
  if (!label) return;

  // Run after loader is done (body.loaded)
  function startWhenLoaded() {
    if (!document.body.classList.contains('loaded')) {
      requestAnimationFrame(startWhenLoaded);
      return;
    }

    const roles = [
      'Full-Stack Developer & UI/UX Designer',
      'React & Node.js Enthusiast',
      'Open Source Contributor',
    ];
    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;

    // Find text node after the line-short span
    const lineShort = label.querySelector('.line-short');
    let textNode = null;

    // Find or create text node after span
    label.childNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) {
        textNode = node;
      }
    });

    if (!textNode) {
      textNode = document.createTextNode('');
      label.appendChild(textNode);
    }

    const pauseEnd   = 1800;
    const pauseStart = 400;
    const typeSpeed  = 60;
    const delSpeed   = 35;

    function type() {
      const current = roles[roleIdx];

      if (!deleting) {
        textNode.textContent = ' ' + current.substring(0, charIdx + 1);
        charIdx++;
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(type, pauseEnd);
          return;
        }
        setTimeout(type, typeSpeed);
      } else {
        textNode.textContent = ' ' + current.substring(0, charIdx - 1);
        charIdx--;
        if (charIdx === 0) {
          deleting = false;
          roleIdx  = (roleIdx + 1) % roles.length;
          setTimeout(type, pauseStart);
          return;
        }
        setTimeout(type, delSpeed);
      }
    }

    setTimeout(type, 600);
  }

  startWhenLoaded();
})();


/* ─────────────────────────────────────────────
   16. BACK TO TOP — smooth + visibility
   ───────────────────────────────────────────── */
(function initBackTop() {
  const btn = document.getElementById('back-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 600) {
      btn.style.opacity    = '1';
      btn.style.pointerEvents = 'auto';
    } else {
      btn.style.opacity    = '0.3';
      btn.style.pointerEvents = 'none';
    }
  }, { passive: true });

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ─────────────────────────────────────────────
   17. SCROLL PROGRESS BAR
   ───────────────────────────────────────────── */
(function initScrollProgress() {
  const bar = document.createElement('div');
  bar.id    = 'scroll-progress';
  Object.assign(bar.style, {
    position:        'fixed',
    top:             '0',
    left:            '0',
    height:          '2px',
    width:           '0%',
    background:      'linear-gradient(90deg, var(--accent), var(--teal))',
    zIndex:          '9999',
    pointerEvents:   'none',
    transition:      'width 0.1s linear',
  });
  document.body.appendChild(bar);

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollTop  = window.scrollY;
        const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
        const progress   = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        bar.style.width  = progress + '%';
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();


/* ─────────────────────────────────────────────
   18. SECTION ENTER COUNTER (page visit tracking UX)
   Adds a subtle glow to section tag when entering
   ───────────────────────────────────────────── */
(function initSectionGlow() {
  const sectionTags = document.querySelectorAll('.section-tag');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.textShadow = '0 0 20px rgba(200,169,110,0.5)';
        setTimeout(() => {
          entry.target.style.textShadow = '';
        }, 1200);
      }
    });
  }, { threshold: 0.8 });

  sectionTags.forEach(tag => {
    tag.style.transition = 'text-shadow 0.6s ease';
    observer.observe(tag);
  });
})();


/* ─────────────────────────────────────────────
   INIT — fallback if loader doesn't fire
   ───────────────────────────────────────────── */
window.addEventListener('DOMContentLoaded', () => {
  // Safety net: if loader already removed or missing, trigger reveals
  setTimeout(() => {
    if (!document.getElementById('loader') && !document.body.classList.contains('loaded')) {
      document.body.classList.add('loaded');
      triggerHeroReveal();
    }
  }, 2500);
});