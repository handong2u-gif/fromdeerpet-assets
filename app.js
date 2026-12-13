/* sideways controls (12/13 user: "좌우로 스크롤링하는 모든 컨텐츠에는 좌우에 동그라미 화살표가 떠 있어야").
   __fdpArrows(host, {prev, next, can, at}) puts a round ← → pair on host; strips with overflow-x are found and wrapped. */
(() => {
  if (window.__fdpArrows) return;
  const svg = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  window.__fdpArrows = (host, o) => {
    if (host.__hsb) return host.__hsb;
    const mk = (c, lab, d, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'hsb hsb--' + c; b.setAttribute('aria-label', lab); b.innerHTML = svg(d);
      ['pointerdown', 'pointerup', 'touchstart'].forEach(t => b.addEventListener(t, e => e.stopPropagation(), { passive: true }));
      b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); fn(); upd(); setTimeout(upd, 450); }); host.appendChild(b); return b; };
    const upd = () => { const c = o.can ? o.can() : [1, 1]; p.disabled = !c[0]; n.disabled = !c[1];
      const y = o.at && o.at(); if (y != null) p.style.top = n.style.top = y + 'px'; };
    const p = mk('p', o.lp || '이전', 'M14.5 6l-6 6 6 6', o.prev), n = mk('n', o.ln || '다음', 'M9.5 6l6 6-6 6', o.next);
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.classList.add('hsb-host'); upd(); host.__hsb = upd; return upd;
  };
  const items = sc => { const k = [...sc.children].find(c => c.children.length > 1 && c.scrollWidth > sc.clientWidth + 4) || (sc.children.length > 1 ? sc : (sc.firstElementChild || sc)); return [...k.children].filter(x => x.offsetWidth); };
  const strip = sc => {
    if (sc.dataset.hsb || sc.closest('.hsbw') || sc.clientHeight < 60) return; sc.dataset.hsb = 1;
    const w = document.createElement('div'); w.className = 'hsbw'; sc.parentNode.insertBefore(w, sc); w.appendChild(sc);
    const step = () => { const it = items(sc); return it.length > 1 ? Math.abs(it[1].offsetLeft - it[0].offsetLeft) || sc.clientWidth * .8 : sc.clientWidth * .8; };
    const upd = window.__fdpArrows(w, {
      prev: () => sc.scrollBy({ left: -step(), behavior: 'smooth' }), next: () => sc.scrollBy({ left: step(), behavior: 'smooth' }),
      can: () => [sc.scrollLeft > 4, sc.scrollLeft < sc.scrollWidth - sc.clientWidth - 4],
      at: () => { const m = sc.querySelector('img, video, figure, canvas'); if (!m || !m.offsetHeight) return w.offsetHeight / 2;
        const r = m.getBoundingClientRect(); return r.top - w.getBoundingClientRect().top + r.height / 2; } });
    let raf = 0; sc.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(upd); }, { passive: true });
    addEventListener('resize', upd); sc.querySelectorAll('img').forEach(im => im.complete || im.addEventListener('load', upd, { once: true }));
  };
  const scan = () => document.querySelectorAll('.fdp-root *, .fdp *').forEach(e => {
    if (e.dataset.hsb || e.classList.contains('hsbw')) return;
    const cs = getComputedStyle(e); if (!/auto|scroll/.test(cs.overflowX) || e.scrollWidth <= e.clientWidth + 4 || e.clientWidth < 100) return;
    if (e.matches('textarea, pre, table, select') || e.closest('.swiper, .pv-deck')) return; strip(e); });
  const boot = () => { scan(); [600, 1600, 3500, 6000, 9000].forEach(t => setTimeout(scan, t)); addEventListener('load', () => setTimeout(scan, 200)); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.__fdpScanStrips = scan;
})();

/* two-tap finder (works without motion too) */
(function(){
const pick = document.querySelector('.pick'); if (!pick) return;
const P = {
  'dog-da': ['/shop_view/?idx=6', 'https://cdn.jsdelivr.net/gh/handong2u-gif/fromdeerpet-assets@da8d0c98549ded29e4b2e6863c1220bf35a327cf/img/p_da.jpg', '강아지용', '프리-케어 DA2.2', '관절 · 소프트츄 180g', '39,000원', '', 31],
  'dog-dv': ['/shop_view/?idx=5', 'https://cdn.jsdelivr.net/gh/handong2u-gif/fromdeerpet-assets@da8d0c98549ded29e4b2e6863c1220bf35a327cf/img/p_dv.jpg', '강아지용', '프리-케어 DV2.2', '면역 · 소프트츄 180g', '49,000원',
             '“열자마자 자기껀줄 알고 달려와서 진정 시키느라 혼났네요 🐶ㅎㅎ”<cite>신민** 님 · 실제 구매평</cite>', 64],
  'cat-da': ['/shop_view/?idx=7', 'https://cdn.jsdelivr.net/gh/handong2u-gif/fromdeerpet-assets@4ccf2fc08231354b542e20d58621d674ae161e7c/img/p_dacat.jpg', '고양이용', 'DA2.2 for cats', '관절 · 파우더 80g', '59,000원', '', 5],
  'cat-dv': ['/shop_view/?idx=8', 'https://cdn.jsdelivr.net/gh/handong2u-gif/fromdeerpet-assets@da8d0c98549ded29e4b2e6863c1220bf35a327cf/img/p_dvcat.jpg', '고양이용', 'DV2.2 for cats', '면역 · 파우더 80g', '69,000원', '', 4] };
const st = { who: 'dog', what: 'da' }, res = pick.querySelector('.res'), rq = pick.querySelector('.rq');
const fill = () => { const d = P[st.who + '-' + st.what]; res.href = d[0];
  res.querySelector('img').src = d[1]; res.querySelector('.t').textContent = d[2];
  res.querySelector('.nm').textContent = d[3]; res.querySelector('.sub').textContent = d[4];
  res.querySelector('.pr').innerHTML = '<span class="off">25%</span>' + d[5]; rq.innerHTML = d[6] || ''; const rt = res.querySelector('.rate'); if (rt) rt.textContent = '★ 5.0 (' + d[7] + ')'; };
pick.querySelectorAll('.seg').forEach(seg => seg.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.classList.contains('on')) return;
  seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); st[seg.dataset.k] = b.dataset.v;
  if (!window.gsap || location.hash === '#static') return fill();
  gsap.timeline().to([res, rq], { opacity: 0, y: 8, duration: 0.16, ease: 'power2.in', onComplete: fill })
    .to([res, rq], { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out' });
}));
})();

/* eating stories (home + product pages, no gsap needed): right side = next, left = back, hold = pause.
   Plays only while on screen. Sound stays off until the button; then it stays on for every clip. Reduced motion: nothing plays until tapped. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-eat]').forEach(sec => {
    const tabs = [...sec.querySelectorAll('.eat__rail button')], st = sec.querySelector('.eat__st'), v = st.querySelector('video');
    const bars = [...st.querySelectorAll('.eat__bars b')], cap = st.querySelector('.eat__cap');
    const snd = st.querySelector('.eat__snd'), rail = sec.querySelector('.eat__rail');
    if (!tabs.length || !v) return;
    let i = 0, vis = false, go = !RM, held = false, timer = 0;
    const pre = document.createElement('video'); pre.muted = true; pre.preload = 'auto';
    v.muted = true; v.playsInline = true; v.removeAttribute('autoplay');
    const play = () => { if (vis && go && !held) { const p = v.play(); p && p.catch(() => {}); } };
    const show = (n, auto) => {
      i = (n + tabs.length) % tabs.length; const d = tabs[i].dataset;
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.classList.toggle('seen', k < i); });
      bars.forEach((b, k) => { b.style.transform = 'scaleX(' + (k < i ? 1 : 0) + ')'; });
      if (v.getAttribute('src') !== d.src) { v.poster = d.poster; v.src = d.src; }
      else v.currentTime = 0;
      cap.querySelector('b').textContent = d.p; cap.querySelector('span').textContent = d.l;
      if (cap.tagName === 'A') cap.href = d.href;
      cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
      const t = tabs[i], left = t.offsetLeft - 20;
      if (vis) rail.scrollTo({ left, behavior: RM ? 'auto' : 'smooth' }); else rail.scrollLeft = left;
      const nx = tabs[(i + 1) % tabs.length].dataset.src; if (pre.getAttribute('src') !== nx) pre.src = nx;
      if (auto !== false) play();
    };
    const tick = () => { if (vis && v.duration) bars[i].style.transform = 'scaleX(' + Math.min(1, v.currentTime / v.duration) + ')'; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    v.addEventListener('ended', () => show(i + 1));
    v.addEventListener('error', () => { if (vis) setTimeout(() => show(i + 1), 600); });
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; if (vis) play(); else v.pause(); }), { threshold: 0.5 }).observe(st);
    const start = () => { if (!go) { go = true; sec.classList.remove('is-idle'); } };
    tabs.forEach((t, k) => t.addEventListener('click', () => { start(); show(k); }));
    st.querySelectorAll('.eat__nav').forEach(b => {
      b.addEventListener('pointerdown', () => { clearTimeout(timer); timer = setTimeout(() => { held = true; v.pause(); }, 260); });
      const up = () => { clearTimeout(timer); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => { up(); if (held) { held = false; play(); } });
      b.addEventListener('click', e => { if (held) { held = false; play(); return; } start(); show(i + (b.classList.contains('n') ? 1 : -1)); });
    });
    st.querySelector('.eat__play').addEventListener('click', () => { start(); play(); });
    snd.addEventListener('click', () => {
      const on = v.muted; v.muted = !on; snd.setAttribute('aria-pressed', on ? 'true' : 'false');
      snd.querySelector('span').textContent = on ? '소리 끄기' : '소리 켜기'; start(); play();
    });
    window.__fdpArrows(st, { prev: () => { start(); show(i - 1); }, next: () => { start(); show(i + 1); }, lp: '이전 영상', ln: '다음 영상' });
    sec.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { start(); show(i + 1); } else if (e.key === 'ArrowLeft') { start(); show(i - 1); } });
    if (RM) sec.classList.add('is-idle');
    show(0, false);
  });
})();

/* 입 짧은 아이: dots fill in date order when they come on screen; the chips filter the quote cards */
(() => {
  const pk = document.querySelector('.hx-pk'); if (!pk) return;
  const d = pk.querySelector('.hx-pk__d');
  if (d) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { d.classList.add('on'); o.disconnect(); } }), { threshold: 0.4 }).observe(d);
  const chips = [...pk.querySelectorAll('.hx-pk__c button')], cards = [...pk.querySelectorAll('.hx-pk__r figure')], row = pk.querySelector('.hx-pk__r');
  chips.forEach(c => c.addEventListener('click', () => {
    chips.forEach(x => x.setAttribute('aria-pressed', x === c ? 'true' : 'false'));
    const f = c.dataset.f; cards.forEach(card => { card.hidden = f !== 'all' && !(card.dataset.f || '').split(' ').includes(f); });
    row.scrollLeft = 0;
  }));
})();

/* prototype motion: Lenis smooth scroll + GSAP ScrollTrigger. ?static skips everything (for screenshots) */
(function(){
if (location.hash === '#static' || !window.gsap) return;
document.documentElement.classList.add('js');
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

/* links between prototype pages */
const go = (sel, url) => document.querySelectorAll(sel).forEach(e => { e.style.cursor = 'pointer'; e.addEventListener('click', () => location.href = url); });
go('.nav .logo', '/'); go('.nav .ic .c, .btns .c', '/shop_cart'); go('.nav .ic .u', '/shop_mypage');
go('.head a', '/dog'); go('.buycard .go, .btns .b:not(.off)', '/shop_cart'); go('.lnk', '/?p=brand');
/* each product card goes to its own page (matched by the picture it shows) */
const PAGE = { da: '/shop_view/?idx=6', dv: '/shop_view/?idx=5', dacat: '/shop_view/?idx=7', dvcat: '/shop_view/?idx=8', k9: '/?p=stick' };
const pageOf = el => { const im = el.querySelector('img'); const m = im && im.getAttribute('src').match(/(?:p|hc)_(dacat|dvcat|da|dv|k9)\./); return m && PAGE[m[1]]; };
document.querySelectorAll('.card').forEach(c => { const u = pageOf(c); if (u) { c.style.cursor = 'pointer'; c.addEventListener('click', () => location.href = u); } });

/* list filter chips: 전체 / 관절 / 면역 / 녹각스틱 (12/12, were dead spans) */
const KIND = { da: '관절', dacat: '관절', dv: '면역', dvcat: '면역', k9: '녹각스틱' };
const kindOf = el => { const im = el.querySelector('img'); const m = im && im.getAttribute('src').match(/(?:p|hc)_(dacat|dvcat|da|dv|k9)\./); return m && KIND[m[1]]; };
document.querySelectorAll('.chips').forEach(ch => ch.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const f = b.classList.contains('on') && b.dataset.f !== 'all' ? 'all' : b.dataset.f;
  ch.querySelectorAll('button').forEach(x => { const on = x.dataset.f === f; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  const shown = [];
  document.querySelectorAll('.card').forEach(c => { const k = kindOf(c); if (!k) return; const hide = f !== 'all' && k !== f; c.classList.toggle('hid', hide); if (!hide) shown.push(c); });
  if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.fromTo(shown, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .3, ease: 'power2.out', stagger: .05, clearProps: 'transform' });
  if (window.ScrollTrigger) ScrollTrigger.refresh();
}));

/* nav: hides while scrolling down, returns on the way up */
const nav = document.querySelector('.nav'); let last = 0;
/* nav stays put (user 12/12): no hide-on-scroll */

/* hero carousel (Nothing): bars fill with time and hand over. Picture first, then words:
   the next slide wipes in from the side (0.9s expo.inOut) while its picture settles from 1.08,
   and only once the wipe is mostly open do the kicker, the headline lines and the button follow, 100ms apart */
const hc = document.querySelector('.hc');
if (hc) {
  const S = [...hc.querySelectorAll('.hs')], bars = [...hc.querySelectorAll('.hbars i')], fills = bars.map(b => b.querySelector('b'));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DUR = i => parseFloat(S[i].dataset.d) || 5.5;
  const media = s => s.querySelector('img, video');
  let cur = 0, prog = null, busy = false, inView = true, lines = S.map(s => [s.querySelector('h1, h2')]);
  const theme = i => hc.classList.toggle('ondk', S[i].classList.contains('dk'));
  const textIn = (s, at) => {
    const t = s.querySelector('.txt'), k = t.querySelectorAll('.hlogo, .tags, .k'), rest = [...t.querySelectorAll('p, .pill')], L = lines[S.indexOf(s)];
    const soft = { opacity: 0, y: 12, filter: 'blur(4px)' };
    const tl = gsap.timeline({ delay: at });
    tl.fromTo(k, soft, { opacity: 1, y: 0, filter: 'blur(0px)', duration: RM ? .2 : .3, ease: 'power2.out' }, 0)
      .fromTo(L, { yPercent: RM ? 0 : 105, opacity: RM ? 0 : 1 }, { yPercent: 0, opacity: 1, duration: .8, ease: 'expo.out', stagger: .08 }, .1)
      .fromTo(rest, soft, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .3, ease: 'power2.out', stagger: .1 }, .1 + L.length * .08 + .25);
    return tl;
  };
  const run = i => {
    prog && prog.kill();
    fills.forEach((f, j) => gsap.set(f, { scaleX: j < i ? 1 : 0 }));
    prog = gsap.to(fills[i], { scaleX: 1, duration: DUR(i), ease: 'none', onComplete: () => go(i + 1, 1) });
    if (!inView || document.hidden) prog.pause();
  };
  const go = (n, dir) => {
    n = (n + S.length) % S.length; if (n === cur || busy) return; busy = true;
    dir = dir || (n > cur ? 1 : -1);
    const a = S[cur], b = S[n], mb = media(b), ma = media(a);
    gsap.set(b.querySelectorAll('.txt > *'), { opacity: 0 }); gsap.set(b.querySelectorAll('.txt > h1, .txt > h2'), { opacity: 1 });
    gsap.set(lines[n], { yPercent: 105 });
    b.classList.add('on'); gsap.set(b, { zIndex: 2 }); gsap.set(a, { zIndex: 1 });
    if (mb.tagName === 'VIDEO') { mb.currentTime = 0; mb.play().catch(() => {}); }
    cur = n;
    const tl = gsap.timeline({ onComplete: () => {
      a.classList.remove('on'); gsap.set([a, ma], { clearProps: 'transform,filter,zIndex,clipPath' });
      if (ma.tagName === 'VIDEO') ma.pause(); busy = false; } });
    if (RM) tl.fromTo(b, { opacity: 0 }, { opacity: 1, duration: .4 }, 0);
    else tl.fromTo(b, { clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: .9, ease: 'expo.inOut' }, 0)
      .fromTo(mb, { scale: 1.08, xPercent: dir * 8 }, { scale: 1, xPercent: 0, duration: 1.4, ease: 'expo.out' }, .08)
      .fromTo(a, { xPercent: 0, filter: 'brightness(1)' }, { xPercent: -dir * 14, filter: 'brightness(.7)', duration: .9, ease: 'expo.inOut' }, 0);
    tl.call(() => theme(n), null, .4);
    textIn(b, RM ? .2 : .55);
    run(n);
  };
  /* swipe, hold to pause, tap a bar */
  let x0 = null, t0 = 0;
  hc.addEventListener('pointerdown', e => { if (e.target.closest('.pill, .hbars, .hsb')) return; x0 = e.clientX; t0 = Date.now(); prog && prog.pause(); });
  const up = e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); else if (inView) prog && prog.resume(); };
  hc.addEventListener('pointerup', up); hc.addEventListener('pointercancel', up);
  bars.forEach((b, j) => b.addEventListener('click', () => go(j, j > cur ? 1 : -1)));
  window.__fdpArrows(hc, { prev: () => go(cur - 1, -1), next: () => go(cur + 1, 1), lp: '이전 장면', ln: '다음 장면', at: () => { const l = hc.querySelector('.hlogo'), y = l ? l.getBoundingClientRect().top - hc.getBoundingClientRect().top : 0; return y > 120 ? Math.min(y - 44, hc.offsetHeight * .5) : hc.offsetHeight * .3; } });
  ScrollTrigger.create({ trigger: hc, start: 'top bottom', end: 'bottom top', onToggle: st => { inView = st.isActive; prog && (inView ? prog.resume() : prog.pause()); } });
  document.addEventListener('visibilitychange', () => prog && (document.hidden ? prog.pause() : inView && prog.resume()));
  /* first visit: the film settles first, the words come half a second later */
  const intro = () => {
    if (window.SplitText) { gsap.registerPlugin(SplitText);
      lines = S.map(s => SplitText.create(s.querySelector('h1, h2'), { type: 'lines', mask: 'lines', linesClass: 'ln' }).lines); }
    S.forEach((s, i) => { if (i) gsap.set(s.querySelectorAll('.txt > *'), { opacity: 0 }); });
    gsap.set(S[0].querySelectorAll('.txt .hlogo, .txt .tags, .txt .k, .txt p, .txt .pill'), { opacity: 0 }); gsap.set(lines[0], { yPercent: 105 });
    if (!RM) gsap.fromTo(media(S[0]), { scale: 1.04 }, { scale: 1, duration: 1.2, ease: 'power2.out' });
    theme(0); textIn(S[0], RM ? 0 : .5); run(0);
  };
  document.fonts ? document.fonts.ready.then(intro) : intro();

  /* season layer: sparse snow, three depths; the nearest flakes are soft out-of-focus discs */
  const cv = hc.querySelector('.snow');
  if (cv && hc.classList.contains('season') && !RM) {
    const ctx = cv.getContext('2d'); let W = 0, H = 0, F = [];
    const size = () => { const r = hc.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const mk = (y) => { const z = Math.random(), L = z < .62 ? 0 : z < .9 ? 1 : 2;
      return { L, x: Math.random() * W, y: y ?? -20, r: [.7 + Math.random() * .8, 1.4 + Math.random() * 1.1, 5 + Math.random() * 6][L],
        vy: [11, 22, 38][L] * (.75 + Math.random() * .5), sw: 6 + Math.random() * 14, ph: Math.random() * 6.28, fq: .3 + Math.random() * .5,
        a: [.75, .7, .16][L] * (.6 + Math.random() * .4) }; };
    size(); F = Array.from({ length: 52 }, () => mk(Math.random() * H)); addEventListener('resize', size);
    let tp = performance.now();
    const draw = now => {
      const dt = Math.min(.05, (now - tp) / 1000); tp = now;
      if (inView && !document.hidden) {
        ctx.clearRect(0, 0, W, H);
        F.forEach((f, i) => {
          f.y += f.vy * dt; f.ph += f.fq * dt; const x = f.x + Math.sin(f.ph) * f.sw;
          if (f.y > H + 20) F[i] = mk();
          if (f.L < 2) { ctx.globalAlpha = f.a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.283); ctx.fill(); }
          else { const g = ctx.createRadialGradient(x, f.y, 0, x, f.y, f.r); g.addColorStop(0, 'rgba(255,255,255,' + f.a + ')'); g.addColorStop(.6, 'rgba(255,255,255,' + f.a * .55 + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.283); ctx.fill(); }
        });
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
}

/* choreography (12/11): loud sections and quiet sections.
   quiet = Nothing's own grammar: things are simply there, a 0.3s fade on cubic-bezier(.4,0,.2,1), nothing travels.
   stage = picture first, words after: the frame opens, then kicker, headline lines (Osmo: yPercent 110, .8s expo.out, .08 apart), then the rest 100ms apart (better-motion). followers never overtake the lead. */
const NE = 'cubic-bezier(.4,0,.2,1)', RMQ = matchMedia('(prefers-reduced-motion: reduce)').matches;
const soft = { opacity: 0, y: 12, filter: 'blur(4px)' }, sharp = { opacity: 1, y: 0, filter: 'blur(0px)', duration: .3, ease: 'power2.out' };
let SPLIT = h => [h];
const words = (box, at, trig) => {           // kicker -> headline lines -> the rest
  const h = box.querySelector('h1, h2'), first = [...box.querySelectorAll(':scope > .tags, :scope > .k')];
  const rest = [...box.children].filter(c => c !== h && !first.includes(c));
  const L = h ? SPLIT(h) : [];
  gsap.set(first.concat(rest), { opacity: 0 }); if (L.length) gsap.set(L, { yPercent: 110 });
  const tl = gsap.timeline({ paused: true, delay: at || 0 });
  if (first.length) tl.to(first, { ...sharp, startAt: soft }, 0);
  if (L.length) tl.to(L, { yPercent: 0, duration: .8, ease: 'expo.out', stagger: .08 }, .1);
  if (rest.length) tl.to(rest, { ...sharp, startAt: soft, stagger: .1 }, .1 + L.length * .08 + .25);
  if (trig) ScrollTrigger.create({ trigger: trig, start: 'top 72%', once: true, onEnter: () => tl.play() });
  return tl;
};
const quiet = el => gsap.from(el, { opacity: 0, duration: .3, ease: NE, scrollTrigger: { trigger: el, start: 'top 85%' } });
const choreo = () => {
  if (window.SplitText) { gsap.registerPlugin(SplitText); SPLIT = h => SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'ln' }).lines; }
  /* quiet sections */
  gsap.utils.toArray('.rvh, .shop h2, .pick, .sec, .head').forEach(quiet);
  /* pet wall title: the faces lead, the words follow once the wall has risen */
  const pgt = document.querySelector('.pgt'); if (pgt) words(pgt, .15, document.querySelector('.pg'));
  /* stage: deer film. the frame opens from a smaller window as it rises (scrubbed), the words wait for it */
  gsap.utils.toArray('.full.deer').forEach(sec => {
    if (!RMQ) gsap.fromTo(sec, { clipPath: 'inset(9% 5% 9% 5% round 6px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 25%', scrub: 1.5 } });
    const tl = words(sec.querySelector('.txt'));
    ScrollTrigger.create({ trigger: sec, start: 'top 30%', once: true, onEnter: () => tl.play() });
  });
  /* stage: closing poster. the words wait for the dog to arrive at the palm (first play), then stay */
  const po = document.querySelector('.poster');
  if (po) {
    const v = po.querySelector('video'), tl = words(po.querySelector('.ptx'));
    let armed = false;
    ScrollTrigger.create({ trigger: po, start: 'top 60%', once: true, onEnter: () => {
      if (RMQ) return tl.play();
      v.currentTime = 0; v.play().catch(() => {}); armed = true; } });
    v.addEventListener('timeupdate', () => { if (armed && v.currentTime >= 3.6) { armed = false; tl.play(); } });
  }
  /* other generic text blocks on inner pages keep one staged grammar */
  gsap.utils.toArray('.full:not(.fr):not(.deer):not(.poster) .txt, .rev, .ptitle, .pinfo, .hx-wipe__t, .hx-jr__t, .hx-og__t').forEach(el => words(el, 0, el));
};
document.fonts ? document.fonts.ready.then(choreo) : choreo();

/* pet wall: one screen holds still while the faces arrive, then change */
const pg = document.querySelector('.pg');
if (pg) {
  const figs = gsap.utils.toArray('.pgg figure');
  const order = [0, 3, 1, 5, 2, 4];
  const A = order.map(i => figs[i]), B = [4, 1, 5, 0, 3, 2].map(i => figs[i].querySelector('.b'));
  /* first faces arrive while the wall is still rising into view */
  gsap.timeline({ scrollTrigger: { trigger: pg, start: 'top 80%', end: 'top top', scrub: 0.5 } })
    .from(A, { clipPath: 'inset(100% 0 0 0)', duration: 1, ease: 'power2.out', stagger: 0.18 }, 0)
    .from(A.map(f => f.querySelector('.a')), { scale: 1.18, duration: 1.3, ease: 'none', stagger: 0.18 }, 0);
  /* pinned: hold, then the second faces replace them, hold */
  gsap.timeline({ scrollTrigger: { trigger: pg, start: 'top top', end: 'bottom bottom', scrub: 0.5 } })
    .to({}, { duration: 0.5 })
    .to(B, { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: 'power2.inOut', stagger: 0.2 })
    .from(B, { scale: 1.12, duration: 1.3, ease: 'none', stagger: 0.2 }, '<')
    .to({}, { duration: 0.6 });
}

/* product tiles stack: each one settles under the next and steps back */
gsap.utils.toArray('.stack .full').forEach((t, i, all) => {
  const nx = all[i + 1]; if (!nx) return;
  gsap.fromTo(t, { scale: 1, filter: 'brightness(1)' }, { scale: 0.92, filter: 'brightness(.5)', ease: 'none', immediateRender: false,
    scrollTrigger: { trigger: nx, scrub: true, invalidateOnRefresh: true,
      start: () => 'top ' + (parseFloat(getComputedStyle(t).top) + t.offsetHeight) + 'px',
      end: () => 'top ' + parseFloat(getComputedStyle(nx).top) + 'px' } });
});

/* full-bleed images settle from a slight zoom as they pass (scale only, on the img) */
gsap.utils.toArray('.full:not(.fr):not(.stack .full) > img').forEach(img => {
  gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: 'none',
    scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
});
/* cards in rails/grids */
gsap.utils.toArray('.rail, .grid').forEach(r => gsap.from(r.children, { opacity: 0, duration: .3, ease: NE, stagger: .05, scrollTrigger: { trigger: r, start: 'top 88%' } }));
/* shop squares: the two columns pass at different speeds (Codrops Sticky Grid: alternate columns travel opposite ways) */
gsap.utils.toArray('.cats').forEach(r => { if (RMQ) return; [...r.children].forEach((c, i) =>
  gsap.fromTo(c, { y: i % 2 ? 56 : 8 }, { y: i % 2 ? -24 : -8, ease: 'none', scrollTrigger: { trigger: r, start: 'top bottom', end: 'bottom top', scrub: 1.2 } })); });


/* reviews: GSAP's seamless horizontalLoop helper (gsap.com/docs/v3/HelperFunctions/helpers/seamlessLoop),
   driven like GreenSock's scroll-velocity marquee demo (codepen GreenSock/GRwePYw): scroll speeds the rows up and turns them */
function horizontalLoop(items, config) {
  items = gsap.utils.toArray(items); config = config || {};
  const tl = gsap.timeline({ repeat: config.repeat, paused: config.paused, defaults: { ease: 'none' },
      onReverseComplete: () => tl.totalTime(tl.rawTime() + tl.duration() * 100) }),
    length = items.length, startX = items[0].offsetLeft, widths = [], xPercents = [],
    pps = (config.speed || 1) * 100, snap = config.snap === false ? v => v : gsap.utils.snap(config.snap || 1);
  gsap.set(items, { xPercent: (i, el) => { const w = widths[i] = parseFloat(gsap.getProperty(el, 'width', 'px'));
    xPercents[i] = snap(parseFloat(gsap.getProperty(el, 'x', 'px')) / w * 100 + gsap.getProperty(el, 'xPercent')); return xPercents[i]; } });
  gsap.set(items, { x: 0 });
  const last = items[length - 1];
  const totalWidth = last.offsetLeft + xPercents[length - 1] / 100 * widths[length - 1] - startX + last.offsetWidth * gsap.getProperty(last, 'scaleX') + (parseFloat(config.paddingRight) || 0);
  items.forEach((item, i) => {
    const curX = xPercents[i] / 100 * widths[i], distanceToStart = item.offsetLeft + curX - startX,
      distanceToLoop = distanceToStart + widths[i] * gsap.getProperty(item, 'scaleX');
    tl.to(item, { xPercent: snap((curX - distanceToLoop) / widths[i] * 100), duration: distanceToLoop / pps }, 0)
      .fromTo(item, { xPercent: snap((curX - distanceToLoop + totalWidth) / widths[i] * 100) },
        { xPercent: xPercents[i], duration: (curX - distanceToLoop + totalWidth - curX) / pps, immediateRender: false }, distanceToLoop / pps);
  });
  tl.progress(1, true).progress(0, true);
  return tl;
}
const rvm = document.querySelector('.rvm');
if (rvm && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const rows = [...rvm.querySelectorAll('.mq')].map((mq, i) => {
    const kids = [...mq.querySelector('.mqt').children];
    const tl = horizontalLoop(kids, { repeat: -1, speed: i ? 0.42 : 0.55, paddingRight: 8 });
    const base = i ? -1 : 1; tl.timeScale(base);
    let held = false, sp;
    mq.addEventListener('pointerdown', () => { held = true; sp && sp.kill(); gsap.to(tl, { timeScale: 0, duration: 0.35, overwrite: true }); });
    const go = () => { if (!held) return; held = false; gsap.to(tl, { timeScale: base * dir, duration: 0.8, overwrite: true }); };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => mq.addEventListener(ev, go));
    return { tl, base, get held() { return held; } };
  });
  let dir = 1, sp;
  ScrollTrigger.create({ trigger: rvm, start: 'top bottom', end: 'bottom top', onUpdate: self => {
    dir = self.direction; const v = Math.min(Math.abs(self.getVelocity()) / 400, 5);
    rows.forEach(r => { if (r.held) return;
      gsap.timeline({ overwrite: true }).to(r.tl, { timeScale: r.base * dir * (1 + v), duration: 0.2 })
        .to(r.tl, { timeScale: r.base * dir, duration: 1.4, ease: 'power2.out' }, '+=0.25'); });
  } });
  rows.forEach(r => ScrollTrigger.create({ trigger: rvm, start: 'top bottom', end: 'bottom top',
    onToggle: s => s.isActive ? r.tl.play() : r.tl.pause() }));
}

/* product page: pinned full-screen sequence, frames cross-fade with scroll (Nothing PDP) */
const seq = document.querySelector('.seqwrap');
if (seq) {
  const fr = gsap.utils.toArray('.seqwrap .fr');
  const tl = gsap.timeline({ scrollTrigger: { trigger: seq, start: 'top top', end: '+=' + (fr.length * 90) + '%', pin: true, scrub: 0.6 } });
  fr.forEach((f, i) => {
    const img = f.querySelector('img'), txt = f.querySelector('.txt');
    if (i > 0) tl.fromTo(f, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: 'power2.inOut' }, '>');
    if (img) tl.fromTo(img, { scale: 1.1 }, { scale: 1, duration: 1.6, ease: 'none' }, i ? '<' : 0);
    if (txt && i > 0) tl.from(txt.children, { y: 30, opacity: 0, duration: 0.6, stagger: 0.1 }, '<0.3');
  });
}

/* ===== home v3 (12/13): 104 wall, two seasons, the road, the numbers, the yard ===== */
/* 104 wall: one review photo fills the screen, the page holds while it pulls back into all fifteen, then the words arrive */
const mos = document.querySelector('.hx-mos');
if (mos && !RMQ) {
  const g = mos.querySelector('.hx-mos__g'), t = mos.querySelector('.hx-mos__t'), f = g.querySelectorAll('figure');
  const s0 = () => { const c = f[7] || f[0]; return Math.max(1, mos.clientWidth / (c.offsetWidth || 1)); };
  gsap.set(t, { autoAlpha: 0, y: 24 });
  gsap.timeline({ scrollTrigger: { trigger: mos, start: 'top top', end: '+=170%', pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true } })
    .fromTo(g, { scale: s0 }, { scale: 1, duration: 1, ease: 'power2.inOut' })
    .fromTo(g.querySelectorAll('figcaption'), { opacity: 0 }, { opacity: 1, duration: .2, ease: 'none' }, .8)
    .to(t, { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out' }, .85)
    .to({}, { duration: .35 });
}

/* two seasons: the page draws velvet into antler as it passes; a finger or the arrow keys take over */
const wp = document.querySelector('.hx-wipe__s');
if (wp) {
  const la = wp.querySelector('.hx-wipe__l.a'), lb = wp.querySelector('.hx-wipe__l.b');
  let user = false;
  const set = v => { v = Math.max(0, Math.min(100, v)); wp.style.setProperty('--x', v + '%');
    wp.setAttribute('aria-valuenow', Math.round(100 - v)); wp.setAttribute('aria-valuetext', '녹각 ' + Math.round(100 - v) + '%');
    la.style.opacity = v < 22 ? 0 : 1; lb.style.opacity = v > 78 ? 0 : 1; };
  set(RMQ ? 50 : 100);
  if (!RMQ) ScrollTrigger.create({ trigger: wp, start: 'top 70%', end: 'bottom 35%', scrub: .5,
    onUpdate: s => { if (!user) set(100 - s.progress * 100); } });
  const at = e => { const r = wp.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  wp.addEventListener('pointerdown', e => { user = true; try { wp.setPointerCapture(e.pointerId); } catch (_) {} at(e);
    const mv = ev => at(ev), up = () => { wp.removeEventListener('pointermove', mv); wp.removeEventListener('pointerup', up); wp.removeEventListener('pointercancel', up); };
    wp.addEventListener('pointermove', mv); wp.addEventListener('pointerup', up); wp.addEventListener('pointercancel', up); });
  wp.addEventListener('keydown', e => { const v = parseFloat(wp.style.getPropertyValue('--x')) || 0;
    const k = { ArrowLeft: v - 5, ArrowRight: v + 5, Home: 0, End: 100 }[e.key];
    if (k !== undefined) { e.preventDefault(); user = true; set(k); } });
}

/* the road: seven stops in a sideways strip the finger (or the round arrows) moves; no pin, so nothing
   rides over the next section (12/13 user: "갑자기 튀어나와서 뒤에 컨텐츠 다 가리고"). Each picture drifts slower than its card. */
const jr = document.querySelector('.hx-jr');
if (jr) {
  const v = jr.querySelector('.hx-jr__v'), k = jr.querySelector('.hx-jr__k'), A = [...k.children],
    c = jr.querySelector('.hx-jr__b .c'), bar = jr.querySelector('.hx-jr__b b'), n = A.length, pad = x => String(x).padStart(2, '0');
  const IM = A.map(a => a.querySelector('img'));
  let raf = 0;
  const show = () => { raf = 0; const max = Math.max(1, v.scrollWidth - v.clientWidth), p = Math.min(1, v.scrollLeft / max);
    const vr = v.getBoundingClientRect(); let best = 0, bd = 1e9;
    A.forEach((a, i) => { const r = a.getBoundingClientRect(), d = Math.abs(r.left - vr.left - 20); if (d < bd) { bd = d; best = i; }
      if (!RMQ && IM[i]) { const rel = Math.max(-1, Math.min(1, (r.left + r.width / 2 - (vr.left + vr.width / 2)) / vr.width)); IM[i].style.transform = 'translate3d(' + (-7.5 - rel * 7) + '%,0,0)'; } });
    if (p > .985) best = n - 1;
    c.textContent = pad(best + 1) + ' / ' + pad(n); bar.style.transform = 'scaleX(' + Math.max(1 / n, p) + ')'; };
  v.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(show); }, { passive: true });
  addEventListener('resize', show); show();
}

/* the numbers: a dot-matrix field; the lit dots fly from one figure into the next while the page holds */
const num = document.querySelector('.hx-num');
if (num && !RMQ) {
  const cv = num.querySelector('.hx-num__cv'), L = [...num.querySelectorAll('.hx-num__l li')], V = L.map(l => l.dataset.v);
  const F = { 0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111',
    3: '11110000010000101110000010000111110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110',
    6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110',
    9: '01110100011000101111000010001001100', '.': '0000001' };
  num.classList.add('is-on');
  const ctx = cv.getContext('2d'); let W = 0, H = 0, cell = 0, cols = 19, rows = 0, D = 1, T = [], P = [], N = 0, cur = -1;
  const glyphs = s => { const pts = []; let x = 0; [...s].forEach((ch, gi) => { const b = F[ch], w = ch === '.' ? 1 : 5;
      for (let r = 0; r < 7; r++) for (let q = 0; q < w; q++) if (b[r * w + q] === '1') pts.push([x + q, r]); x += w + 1; }); return { pts, w: x - 1 }; };
  const layout = () => {
    D = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D;
    cell = Math.min(W / cols, H / 9); rows = Math.floor(H / cell); const ox = (W - cols * cell) / 2, oy = (H - rows * cell) / 2;
    const G = V.map(glyphs); N = Math.max(...G.map(g => g.pts.length));
    T = G.map(g => { const c0 = Math.floor((cols - g.w) / 2), r0 = Math.floor((rows - 7) / 2);
      const pts = g.pts.map(([x, y]) => [ox + (c0 + x + .5) * cell, oy + (r0 + y + .5) * cell]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      return Array.from({ length: N }, (_, j) => pts[Math.floor(j * pts.length / N)]); });
    if (!P.length) P = Array.from({ length: N }, (_, j) => [Math.sin(j * 12.9898) * 43758.5453 % 1, Math.sin(j * 78.233) * 12345.678 % 1]);
    num.__g = { ox, oy };
  };
  const draw = u => {
    const i = Math.min(V.length - 2, Math.floor(u)), f = u - i, e = f < .3 ? 0 : f > .7 ? 1 : (t => t * t * (3 - 2 * t))((f - .3) / .4);
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
    const { ox, oy } = num.__g, r0 = cell * .3, r1 = cell * .36;
    ctx.fillStyle = '#1E2024'; ctx.beginPath();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const px = ox + (x + .5) * cell, py = oy + (y + .5) * cell; ctx.moveTo(px + r0, py); ctx.arc(px, py, r0, 0, 6.2832); }
    ctx.fill();
    const A = T[i], B = T[i + 1], sw = Math.sin(e * Math.PI) * cell * 3;
    ctx.fillStyle = '#F2F3F5'; ctx.beginPath();
    for (let j = 0; j < N; j++) { const x = A[j][0] + (B[j][0] - A[j][0]) * e + P[j][0] * sw, y = A[j][1] + (B[j][1] - A[j][1]) * e + P[j][1] * sw;
      ctx.moveTo(x + r1, y); ctx.arc(x, y, r1, 0, 6.2832); }
    ctx.fill();
    const k = Math.round(u); if (k !== cur) { cur = k; L.forEach((l, n) => l.classList.toggle('on', n === k)); }
  };
  const st = { u: 0 };
  layout(); draw(0);
  gsap.to(st, { u: V.length - 1, ease: 'none', onUpdate: () => draw(st.u),
    scrollTrigger: { trigger: num, start: 'top top', end: '+=' + (V.length - 1) * 70 + '%', pin: true, scrub: .8, anticipatePin: 1, invalidateOnRefresh: true,
      onRefresh: () => { layout(); draw(st.u); } } });
}

/* 솔솔: the page holds; scrolling pours the spoon (all-intra clip so every frame seeks cleanly). Reduced motion: still frame, all three lines */
const sp = document.querySelector('.hx-sp');
if (sp && !RMQ) {
  const v = sp.querySelector('video'), li = [...sp.querySelectorAll('.hx-sp__l li')];
  sp.classList.add('is-pin'); li[0].classList.add('on');
  let ok = false, want = 0, cur = 0, primed = false;
  /* fetched whole into a blob: always seekable (no Range support needed), and the seek never waits on the network */
  let asked = false;
  const load = () => { if (asked) return; asked = true; v.preload = 'auto';
    fetch(v.dataset.src).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { v.src = URL.createObjectURL(b); v.load(); })
      .catch(() => { v.src = v.dataset.src; v.load(); }); };
  v.addEventListener('loadeddata', () => { ok = true; });
  const prime = () => { load(); if (primed || !v.getAttribute('src')) return; primed = true; const p = v.play(); p && p.then(() => v.pause()).catch(() => {}); };
  v.addEventListener('loadeddata', () => { if (!primed && ScrollTrigger.isInViewport(sp)) prime(); });
  ScrollTrigger.create({ trigger: sp, start: 'top 160%', onEnter: load });
  ScrollTrigger.create({ trigger: sp, start: 'top top', end: '+=220%', pin: true, anticipatePin: 1, onEnter: prime, onEnterBack: prime,
    onUpdate: s => { want = s.progress; const k = s.progress < .34 ? 0 : s.progress < .64 ? 1 : 2; li.forEach((x, j) => x.classList.toggle('on', j === k)); } });
  gsap.ticker.add(() => { if (!ok || !v.duration) return; cur += (want - cur) * .25; if (Math.abs(want - cur) < .001) cur = want;
    const t = Math.min(v.duration - .05, cur * v.duration); if (Math.abs(v.currentTime - t) > .02) v.currentTime = t; });
}

/* the yard: the picture opens like an aperture as it rises */
const og = document.querySelector('.hx-og__m');
if (og && !RMQ) gsap.fromTo(og, { clipPath: 'circle(16% at 50% 55%)' }, { clipPath: 'circle(75% at 50% 50%)', ease: 'none',
  scrollTrigger: { trigger: og, start: 'top 90%', end: 'center 45%', scrub: .6 } });

/* menu: panel wipes down from the nav, links follow */
const m = document.querySelector('.nav .ic .m');
if (m) {
  const ov = document.createElement('div');
  ov.className = 'ov';
  ov.innerHTML = '<div class="menu"><img src="https://cdn.jsdelivr.net/gh/handong2u-gif/fromdeerpet-assets@da8d0c98549ded29e4b2e6863c1220bf35a327cf/img/logo_k.png" alt="" class="ml"><span class="x">✕</span><div class="big"><a href="/dog">강아지<span>03</span></a><a href="/?p=cat">고양이<span>02</span></a><a href="/?p=story">프롬디어펫 이야기<span>브랜드</span></a><a href="/?p=mag">매거진<span>08</span></a></div><div class="org"><div class="k">만든 곳</div><a href="/?p=brand">바이오닷<span>녹용·녹각 40년</span></a></div><div class="small"><a href="/shop_cart">장바구니</a><a href="/shop_mypage">로그인</a><a href="/shop_mypage">주문 배송 조회</a></div><div class="cs"><b>5만 원 이상 사면 배송비가 무료예요</b><br>고객센터 1899-4862<br>평일 09:00–18:00 · 주말과 공휴일은 쉬어요</div></div>';
  (document.querySelector('.fdp-root.fdp-ovroot') || document.body).appendChild(ov);
  const tl = gsap.timeline({ paused: true })
    .fromTo(ov, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.55, ease: 'expo.inOut' })
    .fromTo(ov.querySelectorAll('.big a'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power3.out' }, '-=0.2')
    .fromTo(ov.querySelectorAll('.small > *, .cs'), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.03 }, '-=0.3');
  m.style.cursor = 'pointer';
  m.addEventListener('click', () => { ov.style.visibility = 'visible'; lenis.stop(); tl.play(0); });
  ov.querySelector('.x').addEventListener('click', () => tl.reverse().then(() => { ov.style.visibility = 'hidden'; lenis.start(); }));
}
/* pins were created out of page order (hx-num before hx-sp), so a lower pin measured its start without the
   spacer of the pin above it and covered the next section. Refresh in page order, now and once everything has loaded */
const reorder = () => { if (!window.ScrollTrigger) return; ScrollTrigger.sort(); ScrollTrigger.refresh(); };
reorder();
addEventListener('load', reorder);
setTimeout(reorder, 1800);
})();

/* deer growth film: DAY counter follows the video (keys filled after the edit is final) */
(() => {
  const v = document.querySelector('video.grow'); if (!v) return;
  const dn = document.querySelector('.day .dn'), bar = document.querySelector('.day .db b');
  const K = window.DEER_KEYS || [[0, 1], [1, 60]];   // [fraction of the growth span, day]
  const span = window.DEER_SPAN || [0, 1];            // growth runs between these seconds
  const tick = () => {
    const d = v.duration || 1, a = span[0], b = span[1] > 1 ? span[1] : d;
    let f = Math.min(1, Math.max(0, (v.currentTime - a) / (b - a))), day = 1;
    for (let i = 1; i < K.length; i++) if (f <= K[i][0]) { const p = (f - K[i-1][0]) / (K[i][0] - K[i-1][0]); day = Math.round(K[i-1][1] + p * (K[i][1] - K[i-1][1])); break; } else day = K[i][1];
    dn.textContent = String(day).padStart(2, '0') + '일'; bar.style.width = (f * 100) + '%';
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();


/* product page: gallery counter, quantity (works without gsap) */
(() => {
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
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) VG.play(v); else v.pause(); }), { threshold: 0.2 });
  document.querySelectorAll('video').forEach(v => VG.fix(v));
  document.querySelectorAll('video[autoplay]').forEach(v => io.observe(v));
  document.querySelectorAll('.gal').forEach(g => {
    const s = g.querySelector('.gs'), c = g.querySelector('.cnt'); if (!s || !c) return;
    const n = String(s.children.length).padStart(2, '0');
    s.addEventListener('scroll', () => { c.textContent = String(Math.round(s.scrollLeft / s.clientWidth) + 1).padStart(2, '0') + ' / ' + n; }, { passive: true });
  });
  document.querySelectorAll('.qty').forEach(q => {
    const p = +q.dataset.price, n = q.querySelector('.n'), t = q.querySelector('.tot'); let k = 1;
    const set = v => { k = Math.max(1, Math.min(99, v)); n.textContent = k; t.textContent = (p * k).toLocaleString('ko-KR') + '원'; };
    q.querySelector('.mi').addEventListener('click', () => set(k - 1));
    q.querySelector('.pl').addEventListener('click', () => set(k + 1));
  });
})();
