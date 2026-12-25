(() => {
  const C = window.CONTENT;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;

  gsap.registerPlugin(ScrollTrigger);

  // Runs fn(true/false) as the element enters and leaves the screen.
  const onScreen = (el, fn) => new IntersectionObserver(e => fn(e[0].isIntersecting)).observe(el);

  /* ---------- Smooth scroll + nav ---------- */
  const nav = $('.nav'), menu = $('#menu'), toggle = $('.nav__toggle');
  let lenis;
  if (!calm) {
    lenis = new Lenis({ lerp: .12 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const setMenu = open => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return e.preventDefault();
    setMenu(false);
    if (!lenis) return;
    e.preventDefault();
    lenis.scrollTo(id === '#top' ? 0 : id, { offset: id === '#top' ? 0 : -30, duration: 1.2 });
  }));

  /* ---------- Announcement ticker: copies of the line, so the loop has no seam ---------- */
  const track = $('.announce__track'), line = track.innerHTML;
  if (!calm) {
    const copy = line.replace('<p', '<p aria-hidden="true"').replace('<a ', '<a tabindex="-1" ');
    track.innerHTML = line + copy.repeat(9);
    track.classList.add('is-moving');
  }

  /* ---------- Nav glass: bends and splits the light of whatever passes under the edges ----------
     Only Chromium can run an SVG filter on the page behind an element. Others keep the plain blur in the CSS. */
  if ((navigator.userAgentData?.brands || []).some(b => b.brand === 'Chromium')) {
    const lens = document.createElement('div');
    lens.className = 'defs';
    document.body.append(lens);
    const BEND = 34, SPLIT = 3;
    const grind = () => {
      const w = nav.offsetWidth, h = $('.nav__in').offsetHeight;
      // Green carries the vertical shift: 128 is none, the ends pull from inside the bar.
      const stops = [[0, 255], [12, 190], [26, 140], [38, 128], [48, 128], [66, 108], [84, 58], [100, 0]].map(([o, g]) => `<stop offset="${o}%" stop-color="rgb(128,${g},128)"/>`).join('');
      const map = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><linearGradient id="g" x2="0" y2="1">${stops}</linearGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
      const pass = (id, scale, row) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="d${id}"/><feColorMatrix in="d${id}" values="${row}" result="${id}"/>`;
      lens.innerHTML = `<svg width="0" height="0" aria-hidden="true"><filter id="glass" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">
        <feImage href="data:image/svg+xml,${encodeURIComponent(map)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
        ${pass('r', BEND - SPLIT, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0')}${pass('g', BEND, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0')}${pass('b', BEND + SPLIT, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0')}
        <feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/><feGaussianBlur stdDeviation=".7"/></filter></svg>`;
      nav.classList.add('is-glass');
    };
    grind(); addEventListener('resize', grind);
  }

  /* ---------- Hero light: pleats that rise toward the pointer ---------- */
  const hero = $('.hero'), beams = $('.hero__beams');
  const count = innerWidth < 900 ? 7 : 14;
  beams.style.setProperty('--n', count);
  beams.innerHTML = Array.from({ length: count }, (_, i) => `<i style="--i:${i}"><b></b></i>`).join('');
  const pleats = $$('b', beams);
  if (!calm) {
    let px = -1, live = true;
    const lift = pleats.map(() => 0);
    if (mouse) {
      hero.addEventListener('pointermove', e => { px = e.clientX / innerWidth; });
      hero.addEventListener('pointerleave', () => { px = -1; });
    }
    onScreen(hero, v => { live = v; });
    gsap.ticker.add(t => {
      if (!live) return;
      pleats.forEach((b, i) => {
        const d = px < 0 ? 1 : Math.abs(px - (i + .5) / count);
        lift[i] += (Math.exp(-d * d * 60) * -7 - lift[i]) * .06;
        const sway = Math.sin(t * .55 + i * .9) * 1.6 + Math.sin(t * .31 + i * 2.1) * 1.4;
        b.style.transform = `translate3d(0,${(sway + lift[i]).toFixed(2)}%,0)`;
      });
    });
  }

  /* ---------- Words: split once, reveal per element ---------- */
  const split = el => {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    [...el.childNodes].forEach(n => {
      if (n.nodeType !== 3) return;
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p => {
        if (!p.trim()) return f.append(p ? ' ' : '');
        const w = document.createElement('span'), s = document.createElement('span');
        w.className = 'w'; w.setAttribute('aria-hidden', 'true'); s.textContent = p; w.append(s); f.append(w);
      });
      n.replaceWith(f);
    });
    return $$('.w > span', el);
  };
  $$('[data-words]').forEach(el => {
    if (!calm) {
      const words = split(el), first = !!el.closest('.hero');
      gsap.from(words, {
        yPercent: 115, duration: 1, ease: 'expo.out', stagger: .05, delay: first ? .15 : 0,
        scrollTrigger: first ? null : { trigger: el, start: 'top 86%', once: true }
      });
    }
    el.classList.add('ready');
  });
  $$('[data-rise]').forEach(el => {
    if (!calm) gsap.from(el, { y: 28, opacity: 0, duration: .9, ease: 'expo.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    el.classList.add('ready');
  });

  /* ---------- Hero entrance + dashboard ---------- */
  if (!calm) {
    gsap.from('.badge', { opacity: 0, y: 14, duration: .8, ease: 'expo.out' });
    gsap.from('.hero__copy > p', { opacity: 0, y: 18, duration: .9, delay: .45, ease: 'expo.out' });
    gsap.from('.hero__stage', { opacity: 0, y: 90, duration: 1.3, delay: .5, ease: 'expo.out' });
    gsap.fromTo('.dash', { rotateX: 14, scale: .96 }, { rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: '+=420', scrub: .6 } });
  }

  /* ---------- Rules draw, ticks travel into place ---------- */
  if (!calm) {
    $$('.rule').forEach(r => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 90%', once: true } });
      tl.fromTo(r, { clipPath: 'inset(-6px 100% -6px 0)' }, { clipPath: 'inset(-6px 0% -6px 0)', duration: 1.2, ease: 'expo.inOut', clearProps: 'clipPath' });
      const ticks = $$('.tick', r);
      if (ticks.length) tl.from(ticks, { x: (i, t) => -t.offsetLeft, duration: 1.4, ease: 'expo.inOut' }, 0);
    });
    gsap.from('.logos li', { opacity: 0, y: 16, duration: .8, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: '.logos', start: 'top 85%', once: true } });

    const lit = $('[data-light]');
    gsap.fromTo(split(lit), { opacity: .18 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: lit, start: 'top 82%', end: 'top 38%', scrub: .4 } });

    $$('[data-count]').forEach(el => {
      const end = +el.dataset.count, dec = end % 1 ? 1 : 0, o = { v: 0 };
      gsap.to(o, { v: end, duration: 1.6, ease: 'expo.out', onUpdate: () => { el.textContent = o.v.toFixed(dec); }, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
  }

  /* ---------- Service panels ---------- */
  const panels = $('.panels');
  panels.innerHTML = C.panels.map((p, i) => `
    <article class="panel" style="--c:${p.color};z-index:${9 - i}">
      <button class="panel__tab" aria-controls="panel-${i}"><span>${p.title}</span><i>${icon('plus')}</i></button>
      <div class="panel__body" id="panel-${i}">
        ${p.art ? `<img class="panel__art" src="${p.art}" alt="" style="--w:${p.width}">` : ''}
        <h3 tabindex="-1">${p.title}</h3><p>${p.text}</p><a class="pill" href="#start">${p.cta} ${icon('arrow')}</a>
      </div>
    </article>`).join('');
  const openPanel = (n, focus) => {
    panels.dataset.open = n;
    $$('.panel', panels).forEach((p, i) => {
      p.classList.toggle('is-open', i === n);
      $('.panel__tab', p).setAttribute('aria-expanded', i === n);
      if (i === n && focus) $('h3', p).focus({ preventScroll: true });
    });
  };
  $$('.panel__tab', panels).forEach((b, i) => b.addEventListener('click', () => openPanel(i, true)));
  openPanel(1);

  /* ---------- Use cases: tabs that fill as they play ---------- */
  const HOLD = 7;
  const uses = $('.uses'), tabs = $('.uses__tabs'), copy = $('.uses__copy');
  $('.uses__photo').innerHTML = C.uses.map(u => `<div style="background-image:url(${u.photo})"></div>`).join('');
  tabs.innerHTML = C.uses.map(u => `<button role="tab"><i></i><span>${u.tab}</span></button>`).join('');
  let use = -1, useTween;
  const showUse = n => {
    if (n === use) return;
    use = n;
    const u = C.uses[n];
    $$('button', tabs).forEach((b, i) => { b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1; gsap.set($('i', b), { scaleX: 0 }); });
    $$('.uses__photo div').forEach((d, i) => d.classList.toggle('on', i === n));
    const swap = () => { $('h2', copy).textContent = u.title; $('p', copy).textContent = u.text; };
    if (useTween) useTween.kill();
    if (calm) { swap(); gsap.set($$('i', tabs)[n], { scaleX: 1 }); return; }
    gsap.timeline().to(copy, { opacity: 0, y: -10, duration: .2, ease: 'power2.out' }).add(swap).fromTo(copy, { y: 16 }, { opacity: 1, y: 0, duration: .6, ease: 'expo.out' });
    useTween = gsap.to($$('i', tabs)[n], { scaleX: 1, duration: HOLD, ease: 'none', onComplete: () => showUse((n + 1) % C.uses.length) });
    if (!usesOn) useTween.pause();
  };
  let usesOn = false;
  $$('button', tabs).forEach((b, i) => b.addEventListener('click', () => showUse(i)));
  tabs.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    const n = (use + d + C.uses.length) % C.uses.length;
    showUse(n); $$('button', tabs)[n].focus();
  });
  showUse(0);
  onScreen(uses, v => { usesOn = v; useTween && useTween.paused(!v); });
  if (!calm) gsap.fromTo('.uses__photo', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: uses, start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- Countries: opposing rows, quicker while you scroll ---------- */
  const orbit = $('.orbit'), globe = $('.globe');
  const chip = ([label, f]) => `<span class="chip"><img src="assets/img/flag-${f}.png" alt="">${label}</span>`;
  const shift = n => C.countries.map((_, i) => C.countries[(i + n) % C.countries.length]);
  $('.orbit__rows').innerHTML = [0, 2, 4].map(n => { const s = shift(n).map(chip).join(''); return `<div class="row">${s.repeat(6)}</div>`; }).join('');
  const rows = $$('.row').map((el, i) => ({ el, dir: i % 2 ? 1 : -1, x: 0, w: 1 }));
  const measure = () => rows.forEach(r => { r.w = r.el.scrollWidth / 6; });
  measure(); addEventListener('resize', measure); document.fonts.ready.then(measure);
  const place = r => { r.x = ((r.x % r.w) + r.w) % r.w; r.el.style.transform = `translate3d(${(r.x - r.w).toFixed(1)}px,0,0)`; };
  rows.forEach((r, i) => { r.x = i * 90; place(r); });
  if (!calm) {
    let live = false;
    onScreen(orbit, v => { live = v; });
    gsap.ticker.add((t, dt) => {
      if (!live) return;
      const boost = 1 + Math.min(Math.abs(lenis.velocity) * .12, 5);
      rows.forEach(r => { r.x += r.dir * dt * .038 * boost; place(r); });
    });
    gsap.from('.orbit__globe', { scale: .82, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: orbit, start: 'top 78%', once: true } });
    gsap.to(globe, { y: -10, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  // The 3D ball loads when it is close. The picture stays if the browser can't draw it.
  const near = new IntersectionObserver(e => {
    if (!e[0].isIntersecting) return;
    near.disconnect();
    import('./globe.js').then(m => m.makeGlobe(globe, { calm, mouse })).catch(() => {});
  }, { rootMargin: '900px' });
  near.observe(orbit);

  /* ---------- The shield tilts toward the pointer ---------- */
  const tilt = (area, el, max) => {
    if (calm || !mouse) return;
    const rx = gsap.quickTo(el, 'rotationX', { duration: .9, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: .9, ease: 'power3' });
    area.addEventListener('pointermove', e => {
      const b = area.getBoundingClientRect();
      ry(((e.clientX - b.left) / b.width - .5) * 2 * max); rx(((e.clientY - b.top) / b.height - .5) * -2 * max);
    });
    area.addEventListener('pointerleave', () => { rx(0); ry(0); });
  };
  tilt($('.guard'), $('.guard__shield img'), 20);
  if (!calm) gsap.from('.guard__shield', { y: 70, rotate: 7, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.guard__shield', start: 'top 82%', once: true } });

  /* ---------- Client quotes: the ring on the next arrow is the timer ---------- */
  const voices = $('.voices'), faces = $('.voices__faces'), quote = $('.voices__quote'), ring = $('.ring circle');
  const face = v => `<div class="face"><img src="${v.photo}" alt=""></div>`;
  faces.innerHTML = C.voices.map(face).join('');
  // With two quotes, a third portrait holds the left-hand spot from the design.
  if (C.voices.length === 2 && C.extraFace) faces.insertAdjacentHTML('beforeend', face(C.extraFace).replace('"face"', '"face face--still" data-pos="-1"'));
  let voice = 0, voiceTween;
  const N = C.voices.length;
  const showVoice = (n, instant) => {
    voice = (n + N) % N;
    const v = C.voices[voice];
    $$('.face:not(.face--still)', faces).forEach((f, i) => { let p = (i - voice + N) % N; if (p > N / 2) p -= N; f.dataset.pos = p; });
    const swap = () => {
      $('h3', quote).textContent = v.company; $('p', quote).textContent = v.quote;
      $('footer', quote).textContent = [v.name, v.role].filter(Boolean).join(' | ');
    };
    if (voiceTween) voiceTween.kill();
    if (instant || calm) swap();
    else gsap.timeline().to(quote, { opacity: 0, y: -8, duration: .18 }).add(swap).fromTo(quote, { y: 14 }, { opacity: 1, y: 0, duration: .6, ease: 'expo.out' });
    if (!calm && N > 1) {
      voiceTween = gsap.fromTo(ring, { strokeDashoffset: 100 }, { strokeDashoffset: 0, autoRound: false, duration: 8, ease: 'none', onComplete: () => showVoice(voice + 1) });
      if (!voicesOn) voiceTween.pause();
    }
  };
  let voicesOn = false;
  $('.voices__nav').hidden = N < 2;
  $$('[data-dir]', voices).forEach(b => b.addEventListener('click', () => showVoice(voice + +b.dataset.dir)));
  showVoice(0, true);
  onScreen(voices, v => { voicesOn = v; voiceTween && voiceTween.paused(!v); });
  voices.addEventListener('pointerenter', () => voiceTween && voiceTween.pause());
  voices.addEventListener('pointerleave', () => voiceTween && voicesOn && voiceTween.resume());

  /* ---------- Team ---------- */
  const grid = $('.team__grid'), stage = $('.team__stage');
  grid.innerHTML = C.team.map(m => `
    <li><button class="team__pick" aria-pressed="false"><span class="team__frame"><b><img src="${m.photo}" alt="" loading="lazy"></b></span><span>${m.name}</span></button>
    <div class="team__soc">${m.links.map(l => `<a href="#team" aria-label="${m.name} on ${{ In: 'LinkedIn', X: 'X', Git: 'GitHub' }[l]}">${l}</a>`).join('')}</div></li>`).join('');
  $('.team__big').innerHTML = C.team.map(m => `<img src="${m.large || m.photo}" alt="" loading="lazy">`).join('');
  const pick = n => {
    const m = C.team[n];
    $$('.team__pick', grid).forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    $$('.team__big img').forEach((g, i) => g.classList.toggle('on', i === n));
    $('h3', stage).textContent = m.full || m.name;
    $('.role', stage).textContent = m.role || '';
  };
  $$('.team__pick', grid).forEach((b, i) => {
    b.addEventListener('click', () => pick(i));
    b.addEventListener('focus', () => pick(i));
    if (mouse) b.addEventListener('pointerenter', () => pick(i));
  });
  pick(0);
  if (!calm) {
    gsap.from('.team__grid li', { opacity: 0, y: 36, duration: .9, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: grid, start: 'top 82%', once: true } });
    gsap.from('.drop', { scaleY: 0, ease: 'none', scrollTrigger: { trigger: '.drop', start: 'top 92%', end: 'bottom 70%', scrub: true } });
    gsap.from('.how__grid li', { opacity: 0, y: 40, duration: 1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.how__grid', start: 'top 82%', once: true } });
    gsap.from('.how__grid .tile', { scale: .7, rotate: -14, duration: 1.1, ease: 'back.out(1.7)', stagger: .1, scrollTrigger: { trigger: '.how__grid', start: 'top 82%', once: true } });
  }

  /* ---------- USSD code: dials itself, copies on click ---------- */
  const ussd = $('.ussd'), code = $('b', ussd), full = ussd.dataset.code;
  ussd.setAttribute('aria-label', `Copy the USSD code ${full}`);
  let typing;
  if (!calm) {
    const o = { n: 0 };
    typing = gsap.to(o, { n: full.length, duration: 1.3, ease: `steps(${full.length})`, onStart: () => { code.textContent = ''; }, onUpdate: () => { code.textContent = full.slice(0, Math.round(o.n)); }, scrollTrigger: { trigger: ussd, start: 'top 88%', once: true } });
  }
  let reset;
  ussd.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(full); } catch { return; }
    if (typing) typing.progress(1);
    code.textContent = 'Copied!'; clearTimeout(reset);
    reset = setTimeout(() => { code.textContent = full; }, 1500);
  });

  /* ---------- Closing ---------- */
  const mark = $('.wordmark');
  mark.innerHTML = [...'ELEMENTPAY'].map((l, i) => `<i style="--i:${i}">${l}</i>`).join('');
  if (!calm) {
    gsap.fromTo('.end__photo', { scale: .55, rotate: -8 }, { scale: 1, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.end', start: 'top 85%', end: 'top 5%', scrub: .5 } });
    gsap.from('.wordmark i', { yPercent: 60, stagger: .06, ease: 'power2.out', scrollTrigger: { trigger: mark, start: 'top bottom', end: 'bottom bottom', scrub: .4 } });
  }

  document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
