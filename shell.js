/* fromdeerpet shell: renders the renewed site on top of Imweb (classic).
   Imweb keeps login, cart, checkout, orders and product options; this file only swaps the look.
   ?fdp=off turns it off for this browser (?fdp=on turns it back on). */
(function () {
  if (window.__fdpShell || window.__fdpGaveUp) return;   /* a late copy from a slow CDN host must not draw a second site */
  window.__fdpShell = 1;
  var B = 'https://cdn.jsdelivr.net/gh/handong2u-gif/fromdeerpet-assets@1897e870473cd9d443626f1d4147fe97dd117fed/', CDN = 'cdn.jsdelivr.net', ALT = 'fastly.jsdelivr.net', me = document.currentScript && document.currentScript.src || '';
  var HOST = (me.match(/^https:\/\/([a-z]+\.jsdelivr\.net)\//) || [])[1] || CDN;   /* the loader may have fallen back to a mirror */
  if (HOST !== CDN) { B = B.replace(CDN, HOST); ALT = CDN; }
  var H = document.documentElement;
  var q = new URLSearchParams(location.search);
  try {
    if (q.get('fdp') === 'off') localStorage.setItem('fdp_off', '1');
    if (q.get('fdp') === 'on') localStorage.removeItem('fdp_off');
    if (localStorage.getItem('fdp_off') === '1') return bail();
  } catch (e) {}
  if (/^\/admin/.test(location.pathname)) return bail();

  /* /?utm_source=… /?NaPm=… are ads and links landing on the home page; /?bmode=view&idx=… belongs to Imweb */
  function ownQuery() {
    var own = false;
    q.forEach(function (v, k) { if (!/^(p|fdp|ref|from|source|srsltid|.*clid|g[bw]raid|wbraid|igshid?|NaPm|_gl|_ga|(utm|n|na|nt|fb|gad|hsa|mc|kakao|af|airbridge)_.*)$/i.test(k)) own = true; });
    return own;
  }
  var path = location.pathname.replace(/\/+$/, '') || '/';
  var PAGES = { home: 1, brand: 1, story: 1, dog: 1, cat: 1, stick: 1, mag: 1, inbox: 1 };
  var page = null;
  if (path === '/') page = PAGES[q.get('p')] ? q.get('p') : (ownQuery() ? null : 'home');
  else if (path === '/dog') page = 'dog';
  else if (path === '/cat') page = 'cat';
  else if (path === '/brand') page = 'brand';
  else if (path === '/story') page = 'story';
  var PROD = { '5': 'dv', '6': 'da', '7': 'dacat', '8': 'dvcat' };
  var pid = path.match(/^\/shop_view\/(\d+)$/);   /* the sitemap links /shop_view/6, menus link ?idx=6 */
  var prod = path === '/shop_view' ? PROD[q.get('idx')] : pid ? PROD[pid[1]] : null;

  function bail() { H.classList.remove('fdp-chrome', 'fdp-page'); window.__fdpReady = true; }
  function grab(url, ms) {
    var c = window.AbortController ? new AbortController() : null, t = c && setTimeout(function () { c.abort(); }, ms);
    return fetch(url, c ? { signal: c.signal } : {}).then(function (r) { if (!r.ok) throw new Error(url + ' ' + r.status); return r.text(); }).then(function (x) { clearTimeout(t); return x; });
  }
  function get(u) {
    return grab(B + u, 6000).catch(function () { return grab((B + u).replace(HOST, ALT), 9000); }).then(function (x) {
      if (HOST !== CDN) x = x.split('https://' + CDN + '/gh/').join('https://' + HOST + '/gh/');
      return u.slice(-5) === '.json' ? JSON.parse(x) : x;
    });
  }
  function el(html, cls, attrs) { var d = document.createElement('div'); d.className = 'fdp-root ' + cls; if (attrs) for (var k in attrs) d.setAttribute(k, attrs[k]); d.innerHTML = html; return d; }
  function run(code) { var s = document.createElement('script'); s.textContent = code; document.body.appendChild(s); }
  function load(src, last) { return new Promise(function (ok) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = last ? ok : function () { load(src.replace(HOST, ALT), 1).then(ok); }; document.body.appendChild(s); }); }
  function refresh() { if (window.ScrollTrigger) { try { ScrollTrigger.sort(); ScrollTrigger.refresh(); } catch (e) {} } }

  /* Lenis is not loaded on Imweb (Imweb has its own scroll handling); app.js gets a native-scroll stand-in */
  if (!window.Lenis) window.Lenis = function () {
    var cbs = [];
    addEventListener('scroll', function () { var s = scrollY; for (var i = 0; i < cbs.length; i++) cbs[i]({ scroll: s }); }, { passive: true });
    this.on = function (e, f) { if (e === 'scroll') cbs.push(f); };
    this.raf = function () {};
    this.stop = function () { H.style.overflow = 'hidden'; };
    this.start = function () { H.style.overflow = ''; };
    this.scrollTo = function (t) { scrollTo(0, typeof t === 'number' ? t : 0); };
  };

  function placeDetail(html) {
    var put = function () {
      var bodies = [].slice.call(document.querySelectorAll('.shop_view_body'));
      var target = bodies.filter(function (b) { return b.offsetParent !== null; })[0] || bodies[0];
      if (!target || target.querySelector('.fdp-detail')) return !!target;
      target.innerHTML = '';
      target.appendChild(el(html, 'fdp-detail'));
      target.classList.add('fdp-host');
      return true;
    };
    put();
    var mo = new MutationObserver(function () { if (!document.querySelector('.shop_view_body .fdp-detail')) { put(); refresh(); if (window.__fdpIslands) window.__fdpIslands.mount(); } });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 15000);
  }

  function sheet(href, last) { return new Promise(function (ok) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = ok; l.onerror = last ? ok : function () { sheet(href.replace(HOST, ALT), 1).then(ok); }; document.head.appendChild(l); }); }
  function start() {
    var css = sheet(B + 'site.css');
    var jobs = [get('chrome.html')];
    if (page) { jobs.push(get('pages/' + page + '.html')); jobs.push(get('pages/scripts.json')); }
    if (prod) jobs.push(get('detail/' + prod + '.html'));
    Promise.all(jobs).then(function (r) { return css.then(function () { return r; }); }).then(function (r) {
      var chrome = r[0], i = r[0].indexOf('<section class="fbx"');
      var nav = el(chrome.slice(0, i), 'fdp-navroot'), foot = el(chrome.slice(i), 'fdp-footroot'), ov = el('', 'fdp-ovroot');
      document.body.insertBefore(nav, document.body.firstChild);
      if (page === 'inbox' || /^\/(shop_payment|shop_cart|login|join|order)/.test(path)) { var fb = foot.querySelector('.fbx'); if (fb) fb.remove(); }   /* nothing between the customer and paying */
      var imFoot = document.getElementById('doz_footer_wrap');
      if (imFoot) imFoot.parentNode.insertBefore(foot, imFoot); else document.body.appendChild(foot);
      document.body.appendChild(ov);
      var scripts = { pre: [], post: [] };
      if (page) {
        var main = el(r[1], 'fdp-main', { 'data-page': page });
        foot.parentNode.insertBefore(main, foot);
        var m = r[2][page] || {}; scripts.pre = m.pre || []; scripts.post = m.post || [];
        if (page !== 'home') document.title = ({ brand: '바이오닷 이야기', story: '프롬디어펫 이야기', dog: '강아지', cat: '고양이', stick: '녹각스틱', mag: '디어 노트', inbox: '의견 보관함' })[page] + ' : 프롬디어펫';
      }
      if (prod) placeDetail(r[r.length - 1]);
      H.classList.add('fdp-ready'); window.__fdpReady = true;
      scripts.pre.forEach(run);
      return load(B + 'app.js').then(function () { return load(B + 'fx.js'); }).then(function () { return document.querySelector('[data-island]') ? load(B + 'islands.js') : 0; }).then(function () {
        scripts.post.forEach(run);
        [300, 1200, 3000].forEach(function (t) { setTimeout(refresh, t); });
        [].forEach.call(document.querySelectorAll('.fdp-root img'), function (im) { if (!im.complete) im.addEventListener('load', refresh, { once: true }); });
      });
    }).catch(function (e) { if (window.console) console.warn('[fdp]', e); bail(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
