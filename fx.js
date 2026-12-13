/* from deer Pet · product detail motion (.fdp). Runs from one global script, targets class names only.
   Effects from proven sources: Codrops clip-path wipe (2026), Codrops scroll-based layout (pinned grow),
   GSAP containerAnimation strip (3.8 notes), SplitText masked lines (3.13 docs), CodyHouse sticky stacking cards,
   GreenSock parallax pen, GSAP seamless marquee. Hidden start states are set here only. */
(() => {
  if (window.__fdpFx) return; window.__fdpFx = true;
  const boot = () => {
    const root = document.querySelector('.fdp'); if (!root) return;
/* video guard (iOS): keep muted+inline, retry a failed load once, and if autoplay is refused
       (Low Power Mode, data saver) start every visible video on the next tap */
    const VG = window.__fdpVG || (window.__fdpVG = (() => {
      const blocked = new Set();
      const kick = () => blocked.forEach(v => { const r = v.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) v.play().then(() => blocked.delete(v)).catch(() => {}); });
      ['touchend', 'click'].forEach(t => document.addEventListener(t, kick, { capture: true, passive: true }));
      const play = v => { const p = v.play(); p && p.catch(() => blocked.add(v)); };
      const fix = v => { if (v.dataset.vg) return; v.dataset.vg = 1;
        v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.playsInline = true; v.setAttribute('playsinline', '');
        v.addEventListener('error', () => { if (v.dataset.r) return; v.dataset.r = 1; const u = v.getAttribute('src'); if (!u) return;
          setTimeout(() => { v.src = u + (u.includes('?') ? '&' : '?') + 'r=1'; v.load(); play(v); }, 2500); });
        v.addEventListener('playing', () => blocked.delete(v)); };
      return { fix, play };
    })());
    /* videos: play only in view, always muted, always looping */
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? VG.play(e.target) : e.target.pause()), { rootMargin: '120px' });
    root.querySelectorAll('video').forEach(v => { VG.fix(v); v.loop = true; v.setAttribute('loop', ''); io.observe(v); });
    /* sideways strip (certificates): native swipe with snap, no pin. The centred card is full size,
       its neighbours shrink and dim with their distance from the centre; the bar follows the swipe. */
    root.querySelectorAll('.fx-hs').forEach(sec => {
      const cards = [...sec.querySelectorAll('.fx-hs__card')], bar = sec.querySelector('.fx-hs__bar i');
      let raf = 0;
      const upd = () => { raf = 0; const sr = sec.getBoundingClientRect(), c = sr.width / 2, max = sec.scrollWidth - sec.clientWidth;
        cards.forEach(cd => { const r = cd.getBoundingClientRect(); const d = Math.min(1, Math.abs(r.left + r.width / 2 - sr.left - c) / (r.width + 12));
          cd.style.transform = `scale(${(1 - .1 * d).toFixed(3)})`; cd.style.opacity = (1 - .55 * d).toFixed(3); });
        if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.max(.06, sec.scrollLeft / max).toFixed(3) : 1})`; };
      const req = () => { if (!raf) raf = requestAnimationFrame(upd); };
      sec.addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); upd();
      /* mouse: drag sideways like a finger */
      let x0 = null, s0 = 0;
      sec.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; x0 = e.clientX; s0 = sec.scrollLeft; sec.style.scrollSnapType = 'none'; });
      addEventListener('pointermove', e => { if (x0 !== null) sec.scrollLeft = s0 - (e.clientX - x0); });
      addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; sec.style.scrollSnapType = ''; });
      sec.addEventListener('click', e => { if (Math.abs(sec.scrollLeft - s0) > 6 && e.pointerType !== 'touch') e.preventDefault(); }, true);
    });
    /* the strips get their size only once this detail is in the page: give them their arrows now */
    [100, 1200].forEach(t => setTimeout(() => window.__fdpScanStrips && window.__fdpScanStrips(), t));
    /* pentagon film: Korean labels follow the film's own label window (1.3s-5.7s) */
    root.querySelectorAll('.pk').forEach(fig => { const v = fig.querySelector('video'); if (!v) return;
      const sync = () => fig.classList.toggle('on', v.currentTime > 0.65 && v.currentTime < 4.3);
      v.addEventListener('timeupdate', sync); v.addEventListener('seeked', sync); });
    /* v2: buy buttons inside the detail open Imweb's own buy flow (options, cart, checkout stay Imweb) */
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('click', () => {
      const nat = [...document.querySelectorAll('.pay-box a.buy, .buy_btns a._btn_buy, a.btn.buy.bg-brand, .buycard .go')].find(e => e.offsetParent !== null);
      if (nat) nat.click();
      else if (window.SITE_SHOP_DETAIL && SITE_SHOP_DETAIL.showMobileOptions) SITE_SHOP_DETAIL.showMobileOptions('buy');
      else scrollTo({ top: 0, behavior: 'smooth' });
    }));
    /* v2: review deck. Swiper is imported as a module so Imweb's own global Swiper is never replaced */
    root.querySelectorAll('.pv-deck').forEach(deck => {
      const count = deck.parentElement.querySelector('.pv-count b');
      if (!document.querySelector('link[data-swiper]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.swiper = '1'; l.href = 'https://cdn.jsdelivr.net/npm/swiper@11.2.10/swiper-bundle.min.css'; document.head.appendChild(l); }
      import('https://cdn.jsdelivr.net/npm/swiper@11.2.10/swiper-bundle.min.mjs').then(m => {
        const sw = new m.default(deck, { effect: RM ? 'slide' : 'cards', grabCursor: true, speed: RM ? 0 : 420,
          cardsEffect: { perSlideOffset: 9, perSlideRotate: 2.5, rotate: true, slideShadows: false },
          on: { slideChange: s => { if (count) count.textContent = s.activeIndex + 1; deck.__hsb && deck.__hsb(); } } });
        window.__fdpArrows && window.__fdpArrows(deck, { prev: () => sw.slidePrev(), next: () => sw.slideNext(), can: () => [!sw.isBeginning, !sw.isEnd], lp: '이전 구매평', ln: '다음 구매평' });
        /* one hint that the stack moves: the top card steps aside once, the first time the deck is in view */
        if (!RM && 'IntersectionObserver' in window) {
          const hint = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; hint.disconnect();
            setTimeout(() => { if (sw.activeIndex === 0) { sw.slideNext(520); setTimeout(() => sw.activeIndex === 1 && sw.slidePrev(520), 900); } }, 900); }, { threshold: .6 });
          hint.observe(deck);
        }
      }).catch(() => {});
    });
    /* a fresh CDN path can refuse a file for about a minute after a deploy (jsDelivr 403): try each picture once more */
    root.querySelectorAll('img').forEach(im => {
      const again = () => { if (im.dataset.r || !im.src) return; im.dataset.r = 1; const u = im.src.split('?')[0]; setTimeout(() => { im.src = u + '?r=1'; }, 2500); };
      if (im.complete && im.naturalWidth === 0 && im.getAttribute('src')) again(); else im.addEventListener('error', again);
    });
    /* v2: dose finder. Bands and counts come from the label (data-dose: upper kg,label,filled,outlined) */
    root.querySelectorAll('.pv-dose').forEach(sec => {
      const rows = sec.dataset.dose.split('|').map(r => { const [mx, lab, n, o] = r.split(','); return { mx: +mx, lab, n: +n, o: +o }; });
      const inp = sec.querySelector('input'), out = sec.querySelector('.pv-out__t'), kg = sec.querySelector('.pv-range__l b'), ch = [...sec.querySelectorAll('.pv-chews svg')];
      const set = () => {
        const w = +inp.value, r = rows.find(x => w <= x.mx) || rows[rows.length - 1];
        inp.style.setProperty('--fill', ((w - 1) / 9 * 100).toFixed(1) + '%');
        kg.textContent = (w % 1 ? w.toFixed(1) : w) + 'kg';
        if (out.textContent !== r.lab) {
          out.textContent = r.lab;
          if (!RM && window.gsap) gsap.fromTo(out, { y: 4, opacity: 0 }, { y: 0, opacity: 1, duration: .25, ease: 'power2.out', overwrite: true });
        }
        ch.forEach((c, i) => { c.classList.toggle('off', i >= r.n + r.o); c.classList.toggle('o', i >= r.n && i < r.n + r.o); });
      };
      inp.addEventListener('input', set); set();
    });

    /* v2: form turntable. 72 studio frames load as the section nears; a finger turns the chew any time (with a little glide),
       scroll turns it once while the section is pinned (below). Without JS the first frame stands still. */
    root.querySelectorAll('.pv-spin').forEach(sec => {
      const st = sec.querySelector('.pv-spin__stage'), cv = sec.querySelector('canvas'), ctx = cv.getContext('2d');
      const n = +st.dataset.n, src = st.dataset.src, fr = new Array(n);
      let got = 0, cur = -1, sf = 0, df = 0, vel = 0, raf = 0, down = null;
      const near1 = f => { for (let k = 0; k < n; k++) { if (fr[(f + k) % n]) return (f + k) % n; if (fr[(f - k + n) % n]) return (f - k + n) % n; } return -1; };
      const draw = () => { if (!cv.width || cv.width === 300) return; const f = near1(((Math.round(sf + df) % n) + n) % n); if (f < 0 || f === cur) return; cur = f; st.dataset.f = f; ctx.drawImage(fr[f], 0, 0, cv.width, cv.height); };
      sec.__spin = p => { sf = p * n; draw(); };
      // fit the stage and its hint between the heading and the fixed buy bar on the smallest viewport (iPhone Safari with bars)
      const fit = () => { const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;top:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none';
        document.body.appendChild(pr); const vh = pr.offsetHeight || innerHeight; pr.remove();
        const bar = document.querySelector('.cart_btn'), bh = bar ? (bar.offsetHeight || 72) : 0;
        const top = st.getBoundingClientRect().top - sec.getBoundingClientRect().top, hint = 34;
        st.style.width = Math.round(Math.max(200, Math.min(sec.clientWidth * .88, 420, (vh - bh - top - hint - 8) * .8))) + 'px'; };
      fit(); addEventListener('orientationchange', () => setTimeout(fit, 300));
      document.fonts && document.fonts.ready.then(() => { fit(); window.ScrollTrigger && ScrollTrigger.refresh(); });
      // a cold CDN path can refuse a frame for a minute (jsDelivr 403): retry each frame once, then go ready with what arrived
      let done = 0;
      const settle = im => { if (++done === n && got >= n / 2) { cv.width = im.naturalWidth || 640; cv.height = im.naturalHeight || 800; sec.classList.add('is-ready'); cur = -1; draw(); } };
      const load = () => { for (let i = 0; i < n; i++) { const im = new Image(), url = src + String(i).padStart(2, '0') + '.webp'; im.decoding = 'async';
        im.onload = () => { fr[i] = im; got++; settle(im); };
        im.onerror = () => { if (im.dataset.r) return settle(im); im.dataset.r = 1; setTimeout(() => { im.src = url + '?r=1'; }, 2000); };
        im.src = url; } };
      const near = new IntersectionObserver(es => { if (es[0].isIntersecting) { near.disconnect(); load(); } }, { rootMargin: '150% 0px' });
      near.observe(sec);
      const glide = () => { vel *= .9; df += vel; draw(); raf = Math.abs(vel) > .02 ? requestAnimationFrame(glide) : 0; };
      st.addEventListener('pointerdown', e => { down = { x: e.clientX, t: performance.now() }; vel = 0; cancelAnimationFrame(raf); });
      st.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x, now = performance.now();
        const step = dx / st.clientWidth * n * .8; df += step; vel = Math.max(-2.5, Math.min(2.5, step / Math.max(1, now - down.t) * 16)); down = { x: e.clientX, t: now }; draw(); });
      const up = () => { if (!down) return; down = null; if (!RM && Math.abs(vel) > .05) raf = requestAnimationFrame(glide); };
      st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up); st.addEventListener('pointerleave', up);
      // round arrows: one press turns the chew an eighth of a turn
      const turn = d => { const t0 = df, s0 = performance.now(); cancelAnimationFrame(raf); vel = 0;
        const f = now => { const k = Math.min(1, (now - s0) / (RM ? 1 : 480)), e = 1 - Math.pow(1 - k, 3); df = t0 + d * e; draw(); if (k < 1) raf = requestAnimationFrame(f); else raf = 0; };
        raf = requestAnimationFrame(f); };
      window.__fdpArrows && window.__fdpArrows(st, { prev: () => turn(-n / 8), next: () => turn(n / 8), lp: '왼쪽으로 돌리기', ln: '오른쪽으로 돌리기' });
    });

    if (!window.gsap || !window.ScrollTrigger || location.hash === '#static') return;
    gsap.registerPlugin(ScrollTrigger); if (window.SplitText) gsap.registerPlugin(SplitText);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const $$ = s => gsap.utils.toArray(root.querySelectorAll(s));

      /* 1. clip-path wipe: capsule opens to the frame while the picture settles (Codrops 2026) */
      $$('.fx-wipe').forEach(el => {
        const dot = el.classList.contains('fx-wipe--dot');
        gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 30%', scrub: 1 } })
          .fromTo(el, { clipPath: dot ? 'circle(8% at 50% 50%)' : 'inset(18% 30% 18% 30% round 40px)' },
                      { clipPath: dot ? 'circle(75% at 50% 50%)' : 'inset(0% 0% 0% 0% round 0px)', ease: 'none' })
          .fromTo(el.firstElementChild, { scale: 1.3 }, { scale: 1, ease: 'none' }, 0);
      });

      /* 2. pinned card grows to full-bleed, caption rises */
      $$('.fx-grow').forEach(sec => {
        const media = sec.querySelector('.fx-grow__media'), cap = sec.querySelector('.fx-grow__cap'), sh = sec.querySelector('.fx-grow__shade');
        gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: '+=140%', pin: true, scrub: .6, anticipatePin: 1 } })
          .fromTo(media, { clipPath: 'inset(24% 12% 24% 12% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power1.inOut', duration: 1 })
          .fromTo(media.firstElementChild, { scale: 1.25 }, { scale: 1, ease: 'power1.inOut', duration: 1 }, 0)
          .from(sh, { opacity: 0, duration: .3 }, .6)
          .from(cap, { yPercent: 40, autoAlpha: 0, duration: .3 }, .7)
          .to({}, { duration: .25 });
      });

      /* 4. dot-matrix numbers: wait at 0, then roll up to the label value when the number reaches mid-screen.
         Glyphs are the same 5x7 font gen_products.py draws with (cell 9, r 3.3); the viewBox stays at the final width. */
      const DG = { '0': '01110 10001 10011 10101 11001 10001 01110', '1': '00100 01100 00100 00100 00100 00100 01110',
        '2': '01110 10001 00001 00010 00100 01000 11111', '3': '11111 00010 00100 00010 00001 10001 01110',
        '4': '00010 00110 01010 10010 11111 00010 00010', '5': '11111 10000 11110 00001 00001 10001 01110',
        '6': '00110 01000 10000 11110 10001 10001 01110', '7': '11111 00001 00010 00100 01000 01000 01000',
        '8': '01110 10001 10001 01110 10001 10001 01110', '9': '01110 10001 10001 01111 00001 00010 01100',
        '.': '0 0 0 0 0 0 1', '%': '11000 11001 00010 00100 01000 10011 00011' };
      const dmDraw = (svg, s) => {
        let x = 0, out = '';
        for (const ch of s) { const rows = (DG[ch] || DG['0']).split(' ');
          rows.forEach((row, yy) => [...row].forEach((b, xx) => { if (b === '1') out += `<circle cx="${((x + xx) * 9 + 4.5).toFixed(1)}" cy="${(yy * 9 + 4.5).toFixed(1)}" r="3.3"/>`; }));
          x += rows[0].length + 1; }
        svg.innerHTML = out;
      };
      $$('.dm').forEach(svg => {
        const label = svg.getAttribute('aria-label') || '', m = label.match(/^([\d.]+)(\D*)$/); if (!m) return;
        const end = parseFloat(m[1]), dec = (m[1].split('.')[1] || '').length, suf = m[2], o = { v: 0 }; let last = '';
        const show = v => { const s = v.toFixed(dec) + suf; if (s !== last) { last = s; dmDraw(svg, s); } };
        show(0);
        ScrollTrigger.create({ trigger: svg, start: 'center 55%', once: true,
          onEnter: () => gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: () => show(o.v), onComplete: () => show(end) }) });
      });

      /* 5. numbers: scramble then count up (text is the source of truth) */
      $$('.fx-num').forEach(el => {
        const txt = el.textContent.trim(), end = parseFloat(txt.replace(/,/g, '')), dec = (txt.split('.')[1] || '').length, o = { v: 0 };
        if (isNaN(end)) return;
        const fmt = v => v.toFixed(dec), scr = () => txt.replace(/\d/g, () => (Math.random() * 10) | 0);
        el.setAttribute('aria-label', txt); gsap.set(el, { minWidth: el.offsetWidth });
        ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.timeline()
          .to(o, { duration: .45, onUpdate: () => el.textContent = scr() })
          .to(o, { v: end, duration: 1.4, ease: 'expo.out', onUpdate: () => el.textContent = fmt(o.v), onComplete: () => el.textContent = txt }) });
      });

      /* 6. headings: masked line reveal; long copy: dim to bright */
      if (window.SplitText) {
        $$('h2:not(.pv-hook__h)').forEach(el => SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true,
          onSplit: s => gsap.from(s.lines, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }) }));
        $$('.fx-dim').forEach(el => SplitText.create(el, { type: 'words', autoSplit: true,
          onSplit: s => gsap.fromTo(s.words, { opacity: .16 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true } }) }));
      }
      $$('.s p:not(.fx-dim), .rvs blockquote, .ing > div, .dl > div, .howl li, .cl > div').forEach(el =>
        gsap.from(el, { y: 14, opacity: 0, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));

      /* v2 scenes. hook: the photo leaves full-bleed and settles into its card, then the headline rises line by line */
      $$('.pv-hook').forEach(sec => {
        sec.classList.add('is-on');
        const fig = sec.querySelector('.pv-hook__bg');
        gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: '+=110%', pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true } })
          .to(sec.querySelector('.pv-hook__cue'), { autoAlpha: 0, duration: .12 }, 0)
          .from(fig, { top: 0, left: 0, right: 0, bottom: 0, borderRadius: 0, duration: 1, ease: 'power2.inOut' }, 0)
          .from(fig.firstElementChild, { scale: 1.12, duration: 1, ease: 'none' }, 0)
          .from(sec.querySelectorAll('.pv-hook__l>span'), { yPercent: 108, duration: .45, stagger: .14, ease: 'power3.out' }, .5)
          .to({}, { duration: .3 });
      });
      /* reel: pinned stage, each photo wipes up over the last, its line follows, the bar fills like stories */
      $$('.pv-reel').forEach(sec => {
        const sl = [...sec.querySelectorAll('.pv-reel__s')], bars = [...sec.querySelectorAll('.pv-reel__bar i')];
        if (sl.length < 2) return;
        sec.classList.add('is-on');
        const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + sl.length * 75 + '%', pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true } });
        tl.to(bars[0], { '--p': 1, duration: .8, ease: 'none' });
        sl.slice(1).forEach((s, k) => {
          const i = k + 1;
          tl.fromTo(s, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power2.inOut' })
            .fromTo(s.querySelector('img'), { scale: 1.3 }, { scale: 1, duration: 1, ease: 'power2.out' }, '<')
            .to(sl[i - 1].querySelector('img'), { scale: .92, duration: 1, ease: 'power2.inOut' }, '<')
            .from(s.querySelectorAll('.pv-reel__c>*'), { y: 28, autoAlpha: 0, duration: .45, stagger: .12, ease: 'power3.out' }, '<.55')
            .to(bars[i], { '--p': 1, duration: .8, ease: 'none' });
        });
      });
      /* form: the section holds while scroll turns the chew one full corkscrew */
      $$('.pv-spin').forEach(sec => { if (!sec.__spin) return; const o = { p: 0 };
        gsap.to(o, { p: 1, ease: 'none', onUpdate: () => sec.__spin(o.p),
          scrollTrigger: { trigger: sec, start: 'top top', end: '+=130%', pin: true, scrub: .5, anticipatePin: 1, invalidateOnRefresh: true } }); });
      /* formula: each ingredient lights up as it reaches the reading line */
      $$('.pv-list li, .pv-res li').forEach(li => gsap.fromTo(li, { opacity: .18 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: li, start: 'top 88%', end: 'top 62%', scrub: true } }));
      $$('.pv-stars, .pv-q, .pv-line, .pv-why>p, .pv-more, .pv-deckbar, .pv-mag__lead, .pv-mag__coda').forEach(el =>
        gsap.from(el, { y: 16, opacity: 0, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));

      /* v2: the review deck rises into place once (the one authored entrance in the proof block) */
      $$('.pv-deck').forEach(d => gsap.from(d, { y: 48, rotation: -3, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: d, start: 'top 90%', once: true } }));

      /* 7. sticky stacking cards: the one underneath steps back and darkens */
      $$('.fx-stack').forEach(stack => {
        const cards = gsap.utils.toArray(stack.children);
        cards.forEach((c, i) => {
          c.style.setProperty('--i', i);
          const next = cards[i + 1]; if (!next) return;
          gsap.timeline({ scrollTrigger: { trigger: next, start: 'top bottom', end: 'top ' + (84 + (i + 1) * 14) + 'px', scrub: true } })
            .to(c, { scale: .93, ease: 'none' }, 0).to(c.querySelector('.fx-stack__shade'), { opacity: .5, ease: 'none' }, 0);
        });
      });

      /* 8. parallax inside fixed frames */
      $$('.fx-par').forEach(f => gsap.fromTo(f.firstElementChild, { yPercent: -8 }, { yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }));

      /* 9. marquee that follows scroll speed and direction */
      $$('.fx-mq').forEach(m => {
        const t = m.querySelector('.fx-mq__track'); if (!t) return;
        const orig = [...t.children]; let guard = 0;
        while (t.scrollWidth < m.clientWidth * 1.2 && guard++ < 10) orig.forEach(n => t.append(n.cloneNode(true)));
        [...t.children].forEach(n => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); t.append(c); });
        const loop = gsap.to(t, { xPercent: -50, ease: 'none', duration: (t.scrollWidth / 2) / 45, repeat: -1, paused: true });
        loop.totalTime(loop.duration() * 100);
        ScrollTrigger.create({ trigger: m, start: 'top bottom', end: 'bottom top',
          onToggle: s => s.isActive ? loop.resume() : loop.pause(),
          onUpdate: s => { const d = s.direction, v = Math.min(Math.abs(s.getVelocity()) / 400, 4);
            gsap.to(loop, { timeScale: d * (1 + v), duration: .2, overwrite: true, onComplete: () => gsap.to(loop, { timeScale: d, duration: 1 }) }); } });
      });

      ScrollTrigger.sort(); ScrollTrigger.refresh();
    });
    addEventListener('load', () => ScrollTrigger.refresh());
    root.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
})();
