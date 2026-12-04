/* =========================================================
   LOLA ROWE — Portfolio · interaction & motion
   GSAP + ScrollTrigger (+ Draggable) with Lenis smooth scroll.
   Everything degrades to a fully readable static page when
   motion is reduced or the libraries fail to load.
   ========================================================= */
(() => {
  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const motion = hasGsap && !reduceMQ.matches;

  if (!motion) html.classList.remove('motion');

  $$('.year').forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------- project pages are added later ---------- */
  $$('[data-soon]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

  /* ---------- mobile menu ---------- */
  const toggle = $('.nav-toggle');
  const menu = $('#menu');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
    menu.hidden = !open;
    html.classList.toggle('menu-open', open);
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  /* ---------- skills filter (works with or without motion) ---------- */
  const rows = $$('.skill-row');
  $$('.sf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      $$('.sf-btn').forEach(b => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      rows.forEach(r => r.classList.toggle('is-dim', f !== 'all' && r.dataset.cat !== f));
    });
  });

  if (!hasGsap) return;

  const plugins = [ScrollTrigger];
  if (window.Draggable) plugins.push(Draggable);
  gsap.registerPlugin(...plugins);

  /* ---------- draggable stickers (not motion — direct manipulation) ---------- */
  if (window.Draggable) {
    Draggable.create('.sticker', {
      bounds: '.skills',
      onPress() { gsap.to(this.target, { scale: 1.08, zIndex: 5, duration: .2 }); },
      onRelease() { gsap.to(this.target, { scale: 1, duration: .4, ease: 'back.out(3)' }); }
    });
  }

  if (!motion) return;

  /* =========================================================
     MOTION ONLY BELOW
     ========================================================= */
  const isTouch = window.matchMedia('(hover: none)').matches;
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------- text splitting ---------- */
  function splitChars(el) {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    [...text].forEach(ch => {
      const s = document.createElement('span');
      s.className = 'char';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch;
      el.appendChild(s);
    });
    return $$('.char', el);
  }

  function splitWords(el) {
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const o = document.createElement('span'); o.className = 'w';
            const i = document.createElement('span'); i.className = 'wi';
            i.textContent = part; o.appendChild(i); frag.appendChild(o);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          walk(n);
        }
      });
    };
    walk(el);
    return $$('.wi', el);
  }

  /* ---------- Lenis smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // anchor links → smooth scroll (handles Lenis or native)
  $$('a[href^="#"]').forEach(a => {
    const id = a.getAttribute('href');
    if (id.length < 2 && id !== '#') return;
    if (a.hasAttribute('data-soon')) return;
    a.addEventListener('click', e => {
      const target = id === '#top' || id === '#' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4) });
      else window.scrollTo({ top: target === 0 ? 0 : target.getBoundingClientRect().top + scrollY, behavior: 'smooth' });
    });
  });

  /* =========================================================
     HERO — intro curtain + "Lola Rowe" letter reveal
     ========================================================= */
  const lolaChars = splitChars($('.line--lola'));
  const roweChars = splitChars($('.line--rowe'));
  const loader = $('.loader');
  const counter = { v: 0 };

  gsap.set([...lolaChars, ...roweChars], { yPercent: 118, rotate: 6 });
  gsap.set('.hero-portrait-frame', { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.set('.hero-portrait-frame img', { scale: 1.06, force3D: false });
  gsap.set('.hero-polaroid', { y: 40, rotate: -5, autoAlpha: 0 });
  gsap.set(['.hero-masthead', '.hero-sub'], { autoAlpha: 0, y: 20 });
  gsap.set('.hero-badge', { scale: 0, rotate: -90 });
  gsap.set('.nav', { autoAlpha: 0 });

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (lenis) lenis.stop();
  window.scrollTo(0, 0);

  const intro = gsap.timeline({
    defaults: { ease: 'expo.out' },
    onComplete: () => { if (lenis) lenis.start(); loader.remove(); }
  });
  intro
    .to(counter, {
      v: 100, duration: 1.1, ease: 'power2.inOut',
      onUpdate: () => ($('.loader-num').textContent = Math.round(counter.v))
    })
    .to(loader, { yPercent: -100, duration: 1.05, ease: 'expo.inOut' }, '+=.1')
    .to(lolaChars, { yPercent: 0, rotate: 0, duration: 1.3, stagger: .07 }, '-=.45')
    .to('.hero-polaroid', { y: 0, rotate: -1.5, autoAlpha: 1, duration: 1.2 }, '<')
    .to('.hero-portrait-frame', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' }, '<.15')
    .to('.hero-portrait-frame img', { scale: 1, duration: 1.8, force3D: false }, '<')
    .to(roweChars, { yPercent: 0, rotate: 0, duration: 1.3, stagger: .07 }, '<.35')
    .to('.hero-badge', { scale: 1, rotate: 0, duration: 1.2, ease: 'back.out(1.6)' }, '<.4')
    .to(['.hero-masthead', '.hero-sub', '.nav'], { autoAlpha: 1, y: 0, duration: 1, stagger: .08 }, '<.1');

  // hero scroll-out: the two halves of the name fan out slightly, the photographs
  // move on their own layer — all within their own columns, so the name stays clear
  const heroTl = gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
  heroTl
    .to('.line--lola', { xPercent: -6, ease: 'none' }, 0)
    .to('.line--rowe', { xPercent: 5, ease: 'none' }, 0)
    .to('.hero-portrait', { yPercent: 8, ease: 'none' }, 0);

  /* =========================================================
     MARQUEES — continuous, react to scroll speed & direction
     ========================================================= */
  $$('.marquee').forEach(m => {
    const track = $('.marquee-track', m);
    const base = Number(m.dataset.dir || 1);
    const tween = gsap.to(track, { xPercent: -50, duration: m.classList.contains('marquee--foot') ? 30 : 24, ease: 'none', repeat: -1 });
    tween.totalTime(tween.duration() * 200); // give room to play backwards
    tween.timeScale(base);
    ScrollTrigger.create({
      trigger: m, start: 'top bottom', end: 'bottom top',
      onToggle: self => (self.isActive ? tween.play() : tween.pause()),
      onUpdate: self => {
        const dir = self.direction * base;
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 5);
        gsap.to(tween, {
          timeScale: dir * boost, duration: .25, overwrite: true,
          onComplete: () => gsap.to(tween, { timeScale: dir, duration: 1.2, ease: 'power2.out' })
        });
      }
    });
  });

  // the two crossing tapes drift in opposite directions as you pass
  gsap.fromTo('.marquee--red', { yPercent: 40 }, { yPercent: -40, ease: 'none', scrollTrigger: { trigger: '.tapes', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.marquee--cream', { yPercent: -30 }, { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.tapes', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* =========================================================
     SELECTED WORK — vertical scroll drives horizontal gallery
     ========================================================= */
  const track = $('.work-track');
  const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
  const hScroll = gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: {
      trigger: '.work-pin',
      pin: true,
      start: 'top top',
      end: () => '+=' + dist(),
      scrub: 0.8,
      invalidateOnRefresh: true,
      anticipatePin: 1,
      onUpdate: self => gsap.set('.work-progress span', { scaleX: self.progress })
    }
  });

  $$('.case').forEach((c, i) => {
    const devices = $$('.device', c);
    const bodies = devices.map(d => $('.device-body', d));

    // devices rise into place one after another as the case slides in
    gsap.timeline({ scrollTrigger: { trigger: c, containerAnimation: hScroll, start: 'left 85%', toggleActions: 'play none none reverse' } })
      .from(bodies, { yPercent: 35, autoAlpha: 0, duration: 1.3, ease: 'expo.out', stagger: .12 })
      .from($$('.case-text > *', c), { y: 30, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: .07 }, .1);

    // layered depth: each device drifts at its own speed while the gallery moves
    devices.forEach(d => {
      const depth = parseFloat(d.dataset.depth || 0);
      gsap.fromTo(d, { yPercent: depth * 14 }, {
        yPercent: depth * -14, ease: 'none',
        scrollTrigger: { trigger: c, containerAnimation: hScroll, start: 'left right', end: 'right left', scrub: true }
      });
    });

    // big outlined numeral on its own layer
    gsap.fromTo($('.case-bignum', c), { xPercent: i % 2 ? -40 : 40 }, {
      xPercent: i % 2 ? 40 : -40, ease: 'none',
      scrollTrigger: { trigger: c, containerAnimation: hScroll, start: 'left right', end: 'right left', scrub: true }
    });

    // hover: the devices lift and fan out slightly (pointer devices only)
    if (!isTouch) {
      const stage = $('.case-stage', c);
      const lift = on => bodies.forEach((bd, k) => gsap.to(bd, {
        y: on ? -10 - k * 6 : 0, rotation: on && k ? (k % 2 ? 2 : -2) : 0,
        duration: .7, ease: 'expo.out', delay: on ? k * .04 : 0, overwrite: 'auto'
      }));
      stage.addEventListener('pointerenter', () => lift(true));
      stage.addEventListener('pointerleave', () => lift(false));
      stage.addEventListener('focus', () => lift(true));
      stage.addEventListener('blur', () => lift(false));
    }
  });

  // Cuffley Motor Company: the photography print wipes open and the account figures count up
  if ($('.case--cmc')) {
    const counts = $$('.case--cmc [data-count]');
    const cmcTl = gsap.timeline({ scrollTrigger: { trigger: '.case--cmc', containerAnimation: hScroll, start: 'left 85%', toggleActions: 'play none none reverse' } })
      .fromTo('.shot-frame', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' }, .15)
      .fromTo('.shot-frame img', { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, .15);
    counts.forEach(el => {
      const n = { v: 0 }, end = +el.dataset.count;
      cmcTl.fromTo(n, { v: 0 }, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(n.v)) }, .5);
    });
  }

  // behind the build: lines settle in as the note slides into view
  gsap.timeline({ scrollTrigger: { trigger: '.build', containerAnimation: hScroll, start: 'left 80%', toggleActions: 'play none none reverse' } })
    .fromTo('.build > *:not(.build-steps)', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out', stagger: .08 })
    .fromTo('.build-steps li', { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, ease: 'back.out(2)', stagger: .05 }, .4);

  gsap.fromTo('.work-script', { rotate: -24, scale: .6, autoAlpha: 0 }, {
    rotate: -10, scale: 1, autoAlpha: 1, ease: 'back.out(2)', duration: 1.2,
    scrollTrigger: { trigger: '.work', start: 'top 40%', toggleActions: 'play none none reverse' }
  });
  gsap.from('.work-outro > *', {
    y: 60, autoAlpha: 0, stagger: .12, duration: 1.1, ease: 'expo.out',
    scrollTrigger: { trigger: '.work-outro', containerAnimation: hScroll, start: 'left 80%', toggleActions: 'play none none reverse' }
  });

  /* =========================================================
     GENERIC REVEALS
     ========================================================= */
  // headline words rise out of a mask
  $$('[data-split]').forEach(el => {
    const words = splitWords(el);
    const inWork = el.closest('.work');
    gsap.set(words, { yPercent: 115 });
    gsap.to(words, {
      yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .08,
      scrollTrigger: { trigger: el, start: inWork ? 'top 70%' : 'top 88%', toggleActions: 'play none none reverse' }
    });
  });

  // paragraph that "inks in" word by word while you scroll
  $$('[data-fill]').forEach(el => {
    const words = splitWords(el);
    gsap.fromTo(words, { opacity: .14 }, {
      opacity: 1, stagger: .1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: true }
    });
  });

  // soft fade-and-slide
  $$('[data-fade]').forEach(el => {
    gsap.from(el, {
      y: 40, autoAlpha: 0, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none reverse' }
    });
  });

  // image reveals — a clip wipe plus a counter-scale on the photo
  const clipFrom = { up: 'inset(100% 0% 0% 0%)', down: 'inset(0% 0% 100% 0%)', left: 'inset(0% 100% 0% 0%)', right: 'inset(0% 0% 0% 100%)' };
  $$('[data-reveal="img"]').forEach(el => {
    const img = $('img', el);
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' } });
    tl.fromTo(el, { clipPath: clipFrom[el.dataset.dir] || clipFrom.up }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' })
      .fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0);
  });

  // layered parallax — each layer moves at its own speed
  $$('[data-speed]').forEach(el => {
    const speed = parseFloat(el.dataset.speed);
    const section = el.closest('section') || el;
    gsap.fromTo(el, { y: () => speed * 120 }, {
      y: () => speed * -120, ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
    });
  });

  // hand-drawn doodles draw themselves
  $$('.draw').forEach(path => {
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(path, {
      strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut',
      scrollTrigger: { trigger: path.closest('svg'), start: 'top 80%', toggleActions: 'play none none reverse' }
    });
  });

  gsap.from('.at-script', {
    autoAlpha: 0, rotate: -30, scale: .6, duration: 1.4, ease: 'back.out(1.8)',
    scrollTrigger: { trigger: '.about-title', start: 'top 85%', toggleActions: 'play none none reverse' }
  });
  gsap.from('.stamp', {
    scale: 2.4, autoAlpha: 0, rotate: 30, duration: .7, ease: 'power4.in',
    scrollTrigger: { trigger: '.about-grid', start: 'top 75%', toggleActions: 'play none none reverse' }
  });

  /* =========================================================
     STRENGTHS — outline words fill with ink as you scroll
     ========================================================= */
  $$('.str').forEach((row, i) => {
    const word = $('.str-word', row);
    const fill = $('.str-fill', row);
    gsap.fromTo(fill, { clipPath: 'inset(0% 100% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: row, start: 'top 78%', end: 'top 28%', scrub: true }
    });
    gsap.fromTo(word, { xPercent: i % 2 ? 8 : -8 }, {
      xPercent: 0, ease: 'none',
      scrollTrigger: { trigger: row, start: 'top bottom', end: 'top 35%', scrub: true }
    });
    gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 70%', toggleActions: 'play none none reverse' } })
      .from($('.str-num', row), { autoAlpha: 0, y: 20, duration: .8, ease: 'expo.out' })
      .from($('.str-desc', row), { autoAlpha: 0, y: 30, duration: 1.1, ease: 'expo.out' }, .15);
  });
  gsap.from('.str-script', {
    autoAlpha: 0, rotate: -30, scale: .6, duration: 1.3, ease: 'back.out(1.8)',
    scrollTrigger: { trigger: '.str-title', start: 'top 85%', toggleActions: 'play none none reverse' }
  });

  // highlighter sweep in the About copy
  $$('.about-body .hl').forEach(el => {
    gsap.fromTo(el, { backgroundSize: '0% 100%' }, {
      backgroundSize: '100% 100%', duration: 1.2, ease: 'power2.inOut',
      scrollTrigger: { trigger: el, start: 'top 80%', toggleActions: 'play none none reverse' }
    });
  });

  /* =========================================================
     EDUCATION — the timeline draws itself
     ========================================================= */
  gsap.fromTo('.tl-progress', { scaleY: 0 }, {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '.timeline', start: 'top 65%', end: 'bottom 65%', scrub: true }
  });
  gsap.fromTo('.tl-dot', { top: '0%' }, {
    top: '100%', ease: 'none',
    scrollTrigger: { trigger: '.timeline', start: 'top 65%', end: 'bottom 65%', scrub: true }
  });
  gsap.from('.exp-script', {
    autoAlpha: 0, rotate: -40, y: 40, duration: 1.3, ease: 'back.out(2)',
    scrollTrigger: { trigger: '.exp-title', start: 'top 75%', toggleActions: 'play none none reverse' }
  });
  $$('.tl-item').forEach(item => {
    const fromLeft = item.classList.contains('tl-item--l') && window.innerWidth > 760;
    const tl = gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 80%', toggleActions: 'play none none reverse' } });
    tl.from($('.tl-ch', item), { xPercent: fromLeft ? -30 : 30, autoAlpha: 0, duration: 1.4, ease: 'expo.out' })
      .from($$('.tl-body > *:not(.tl-img)', item), { y: 30, autoAlpha: 0, stagger: .07, duration: 1, ease: 'expo.out' }, '<.15');
    gsap.to($('.tl-ch', item), {
      yPercent: -40, ease: 'none',
      scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* =========================================================
     EXPERIENCE — role spreads
     ========================================================= */
  gsap.fromTo('.xp-script', { autoAlpha: 0, rotate: -30, y: 30 }, {
    autoAlpha: 1, rotate: -8, y: 0, duration: 1.3, ease: 'back.out(2)',
    scrollTrigger: { trigger: '.xp-title', start: 'top 75%', toggleActions: 'play none none reverse' }
  });
  $$('.xp-role').forEach((role, i) => {
    gsap.timeline({ scrollTrigger: { trigger: role, start: 'top 75%', toggleActions: 'play none none reverse' } })
      .fromTo($$('.xp-meta, .xp-pos', role), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out', stagger: .1 })
      .fromTo($$('.xp-note, .xp-tags-label', role), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .9, ease: 'expo.out', stagger: .08 }, .25)
      .fromTo($$('.xp-tags li', role), { y: 14, autoAlpha: 0, rotate: () => gsap.utils.random(-8, 8) }, { y: 0, autoAlpha: 1, rotate: 0, duration: .7, ease: 'back.out(2)', stagger: .06 }, .4)
      .fromTo($$('.xp-body p', role), { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, ease: 'expo.out', stagger: .12 }, .3);
    // outlined numeral drifts against the scroll
    gsap.fromTo($('.xp-num', role), { yPercent: 20, xPercent: i % 2 ? -10 : 10 }, {
      yPercent: -30, xPercent: 0, ease: 'none',
      scrollTrigger: { trigger: role, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* =========================================================
     BEYOND THE DEGREE — logo, stamps and cards
     ========================================================= */
  gsap.fromTo('.bd-script', { autoAlpha: 0, rotate: -40, y: 30 }, {
    autoAlpha: 1, rotate: -10, y: 0, duration: 1.3, ease: 'back.out(2)',
    scrollTrigger: { trigger: '.bd-title', start: 'top 75%', toggleActions: 'play none none reverse' }
  });
  gsap.timeline({ scrollTrigger: { trigger: '.bd-feature', start: 'top 75%', toggleActions: 'play none none reverse' } })
    .fromTo('.bd-logo', { autoAlpha: 0, rotate: -12, y: 60 }, { autoAlpha: 1, rotate: -3, y: 0, duration: 1.4, ease: 'expo.out' })
    .fromTo('.bd-feature-text > :not(.bd-stamps)', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out', stagger: .08 }, .15)
    .fromTo('.bd-stamps li', { scale: 1.8, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .5, ease: 'power4.in', stagger: .12 }, .7);
  gsap.fromTo('.bd-logo', { yPercent: 8 }, {
    yPercent: -8, ease: 'none',
    scrollTrigger: { trigger: '.bd-feature', start: 'top bottom', end: 'bottom top', scrub: true }
  });
  $$('.bd-card').forEach((card, i) => {
    gsap.timeline({ scrollTrigger: { trigger: '.bd-cards', start: 'top 80%', toggleActions: 'play none none reverse' } })
      .fromTo(card, { y: 120, rotate: i ? 10 : -10, autoAlpha: 0 }, { y: 0, rotate: 0, autoAlpha: 1, duration: 1.3, ease: 'expo.out', delay: i * .15, clearProps: 'transform' })
      .fromTo($('.bd-stamp', card), { scale: 2.2, autoAlpha: 0 }, { scale: 1, autoAlpha: .85, duration: .45, ease: 'power4.in' }, '-=.5');
  });

  /* =========================================================
     SKILLS — headline lines slide in from opposite sides
     ========================================================= */
  gsap.fromTo('.sk-line--1', { xPercent: -28 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.skills-title', start: 'top bottom', end: 'top 30%', scrub: true } });
  gsap.fromTo('.sk-line--2', { xPercent: 30 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.skills-title', start: 'top bottom', end: 'top 30%', scrub: true } });
  gsap.fromTo('.sk-line--3', { xPercent: -22 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.skills-title', start: 'top bottom', end: 'top 30%', scrub: true } });

  gsap.from('.sticker', {
    scale: 0, rotate: () => gsap.utils.random(-60, 60), duration: .9, ease: 'back.out(2.2)', stagger: .08,
    scrollTrigger: { trigger: '.sticker-board', start: 'top 85%', toggleActions: 'play none none reverse' }
  });
  gsap.fromTo('.skill-row', { y: 50, autoAlpha: 0 }, {
    y: 0, autoAlpha: 1, duration: 1, ease: 'expo.out', stagger: .07,
    scrollTrigger: { trigger: '.skill-index', start: 'top 85%', toggleActions: 'play none none reverse' }
  });

  /* =========================================================
     CONTACT
     ========================================================= */
  gsap.from('.ct-script', {
    autoAlpha: 0, scale: .5, rotate: -25, duration: 1.4, ease: 'back.out(1.7)',
    scrollTrigger: { trigger: '.contact-title', start: 'top 75%', toggleActions: 'play none none reverse' }
  });
  gsap.fromTo('.contact-title', { scale: .92 }, {
    scale: 1, ease: 'none', transformOrigin: '0% 50%',
    scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top 20%', scrub: true }
  });
  gsap.from('.contact-links a', {
    y: 50, autoAlpha: 0, stagger: .12, duration: 1.1, ease: 'expo.out',
    scrollTrigger: { trigger: '.contact-links', start: 'top 90%', toggleActions: 'play none none reverse' }
  });
  gsap.from('.cv-btn', {
    scale: 0, rotate: -120, duration: 1.3, ease: 'back.out(1.6)',
    scrollTrigger: { trigger: '.contact-bottom', start: 'top 85%', toggleActions: 'play none none reverse' }
  });

  // magnetic CV button
  const cv = $('.cv-btn');
  if (!isTouch && cv) {
    const mx = gsap.quickTo(cv, 'x', { duration: .6, ease: 'elastic.out(1, .4)' });
    const my = gsap.quickTo(cv, 'y', { duration: .6, ease: 'elastic.out(1, .4)' });
    cv.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * .35);
      my((e.clientY - r.top - r.height / 2) * .35);
    });
    cv.addEventListener('pointerleave', () => { mx(0); my(0); });
  }

  /* =========================================================
     BACKGROUND COLOUR TRANSITIONS between sections
     (created after the pin so positions include pin spacing)
     ========================================================= */
  const themes = {
    blue:  { '--bg': '#C5D4E4', '--fg': '#600F0B' },
    cream: { '--bg': '#F1E3CE', '--fg': '#600F0B' },
    red:   { '--bg': '#600F0B', '--fg': '#F1E3CE' }
  };
  const metaTheme = $('meta[name="theme-color"]');
  const setTheme = name => {
    gsap.to(html, { ...themes[name], duration: .9, ease: 'power2.inOut', overwrite: 'auto' });
    if (metaTheme) metaTheme.setAttribute('content', themes[name]['--bg']);
  };
  $$('section[data-bg]').forEach(sec => {
    ScrollTrigger.create({
      trigger: sec, start: 'top 45%', end: 'bottom 45%',
      onEnter: () => setTheme(sec.dataset.bg),
      onEnterBack: () => setTheme(sec.dataset.bg)
    });
  });

  /* ---------- page progress + nav hide/show ---------- */
  const nav = $('.nav');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      gsap.set('.progress span', { scaleX: self.progress });
      if (html.classList.contains('menu-open')) return;
      const hide = self.direction === 1 && self.scroll() > window.innerHeight * .6;
      gsap.to(nav, { yPercent: hide ? -120 : 0, duration: .5, ease: 'power3.out', overwrite: 'auto' });
    }
  });

  /* =========================================================
     CUSTOM CURSOR
     ========================================================= */
  const cursor = $('.cursor');
  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const label = $('.cursor-label', cursor);
    const cx = gsap.quickTo(cursor, 'x', { duration: .35, ease: 'power3' });
    const cy = gsap.quickTo(cursor, 'y', { duration: .35, ease: 'power3' });
    window.addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); }, { passive: true });
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('pointerenter', () => { label.textContent = el.dataset.cursor; cursor.classList.add('is-big'); });
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-big'));
    });
    document.addEventListener('pointerleave', () => gsap.to(cursor, { autoAlpha: 0, duration: .2 }));
    document.addEventListener('pointerenter', () => gsap.to(cursor, { autoAlpha: 1, duration: .2 }));
  }

  /* ---------- refresh once fonts & images settle ---------- */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());

  // if the visitor switches reduced-motion on mid-visit, honour it
  reduceMQ.addEventListener?.('change', e => { if (e.matches) location.reload(); });
})();
