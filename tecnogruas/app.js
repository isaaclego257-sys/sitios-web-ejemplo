/* Tecno Grúas · sitio de demostración hecho por Opero Docs. JavaScript sin dependencias (solo Lenis, MIT). */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var easeIO = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  /* ---------- texto dividido ---------- */
  var h1 = $('[data-split]'), ci = 0;
  if (h1) $$('.line', h1).forEach(function (line) {
    var txt = line.textContent; line.textContent = '';
    txt.split('').forEach(function (c) {
      if (c === ' ') { line.appendChild(document.createTextNode(' ')); return; }
      var s = document.createElement('span'); s.className = 'ch'; s.textContent = c;
      s.style.animationDelay = (0.05 + ci++ * 0.03) + 's'; line.appendChild(s);
    });
  });
  $$('h2.split').forEach(function (h) {
    var k = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(' ')); return; }
            var o = document.createElement('span'); o.className = 'w';
            var i = document.createElement('span'); i.textContent = w; i.style.setProperty('--d', (k++ * 70) + 'ms');
            o.appendChild(i); f.appendChild(o);
          });
          n.replaceWith(f);
        } else if (n.nodeName !== 'BR') walk(n);
      });
    })(h);
  });
  var lit = $('[data-lit]'), words = [];
  if (lit) {
    var raw = lit.textContent; lit.textContent = '';
    raw.split(/\s+/).forEach(function (w) {
      var hl = /^\[.*\]$/.test(w) || /^\[/.test(w) || /\]$/.test(w);
      var s = document.createElement('span'); s.className = 'wd' + (hl ? ' hl' : ''); s.textContent = w.replace(/[\[\]]/g, '');
      lit.appendChild(s); lit.appendChild(document.createTextNode(' ')); words.push(s);
    });
  }

  /* ---------- precarga ---------- */
  var loader = $('.loader'), ldn = $('.ld-n'), ldb = $('.ld-bar i');
  function start() { document.body.classList.add('loaded'); if (loader) loader.classList.add('done'); setTimeout(function () { loader && loader.remove(); }, 1200); }
  if (reduce || !loader) start();
  else {
    var t0 = null;
    (function tick(ts) {
      t0 = t0 || ts; var k = clamp((ts - t0) / 1300, 0, 1), v = Math.round(easeIO(k) * 100);
      ldn.textContent = ('00' + v).slice(-3) + '%'; ldb.style.transform = 'scaleX(' + easeIO(k) + ')';
      if (k < 1) requestAnimationFrame(tick); else setTimeout(start, 180);
    })(performance.now());
  }

  /* ---------- scroll suave ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) { lenis = new window.Lenis({ autoRaf: true, lerp: 0.1 }); }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); var t = id.length > 1 && $(id); if (!t) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(t, { offset: -10, duration: 1.4 }); else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- palabras que cambian (efecto decodificador) ---------- */
  var scr = $('.scr');
  if (scr && !reduce) {
    var list = scr.dataset.words.split('|'), wi = 0, glyph = '!<>-_/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    setInterval(function () {
      wi = (wi + 1) % list.length; var to = list[wi], from = scr.textContent, len = Math.max(from.length, to.length), f = 0;
      (function step() {
        var out = '';
        for (var i = 0; i < len; i++) {
          if (f > i * 2 + 8) out += to[i] || '';
          else if (f > i * 2) out += glyph[(Math.random() * glyph.length) | 0];
          else out += from[i] || '';
        }
        scr.textContent = out; f++;
        if (f < len * 2 + 10) requestAnimationFrame(step); else scr.textContent = to;
      })();
    }, 2600);
  }

  /* ---------- reloj de Mazatlán ---------- */
  var clock = $('.clock');
  if (clock) {
    var fmt; try { fmt = new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'America/Mazatlan' }); } catch (e) { fmt = null; }
    var tk = function () { clock.textContent = 'MZT ' + (fmt ? fmt.format(new Date()) : new Date().toLocaleTimeString()); };
    tk(); setInterval(tk, 1000);
  }

  /* ---------- lienzo de la portada: partículas conectadas ---------- */
  var cv = $('.hero canvas'), heroEl = $('.hero');
  if (cv && !reduce) {
    var ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5), W, H, pts = [], mouse = { x: -999, y: -999 }, visible = true;
    var size = function () {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(clamp(W * H / 16000, 30, 90)); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: -(.15 + Math.random() * .5), r: .6 + Math.random() * 1.8, a: .3 + Math.random() * .6 });
    };
    size(); addEventListener('resize', size);
    heroEl.addEventListener('mousemove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    heroEl.addEventListener('mouseleave', function () { mouse.x = mouse.y = -999; });
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(heroEl);
    (function draw() {
      requestAnimationFrame(draw); if (!visible) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 140) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
        p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; } if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ex = p.x - q.x, ey = p.y - q.y, e2 = ex * ex + ey * ey;
          if (e2 < 15000) { ctx.strokeStyle = 'rgba(255,60,70,' + (.2 * (1 - e2 / 15000)) + ')'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        ctx.fillStyle = 'rgba(255,150,150,' + p.a + ')'; ctx.shadowColor = '#FF2B3A'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
      }
    })();
  }

  /* ---------- escena de la grúa ---------- */
  var drive = $('.drive'), road = $('.road'), truck = $('.truck'), svg = truck && truck.querySelector('svg');
  var boom = svg && svg.querySelector('.boom'), cable = svg && svg.querySelector('.cable'), load = svg && svg.querySelector('.load');
  var legs = svg ? $$('.leg', svg) : [], sts = $$('.st'), mss = $$('.ms'), asphalt = $('.asphalt');
  var PX = 138, PY = 207, L = 402, LX = 300, LY = 222, MAXA = 66 * Math.PI / 180, lastStep = -1;
  function scene(p) {
    var Wr = road.offsetWidth, w = truck.offsetWidth;
    var d = easeOut(clamp(p / .42, 0, 1));
    var endX = Math.max(0, (Wr - w) / 2);
    truck.style.setProperty('--tx', lerp(-w - 40, endX, d) + 'px');
    truck.style.setProperty('--rot', (d * 1080) + 'deg');
    asphalt.style.setProperty('--rx', (-d * 1400) + 'px');
    var l = clamp((p - .45) / .1, 0, 1);
    legs.forEach(function (g) { g.setAttribute('height', (l * 54).toFixed(1)); });
    var b = easeIO(clamp((p - .56) / .24, 0, 1)), a = b * MAXA;
    boom.setAttribute('transform', 'rotate(' + (-a * 180 / Math.PI).toFixed(2) + ' ' + PX + ' ' + PY + ')');
    var tx = PX + L * Math.cos(a), ty = PY - L * Math.sin(a);
    var lift = easeIO(clamp((p - .8) / .18, 0, 1)), ly = LY - lift * 170;
    load.setAttribute('transform', 'translate(' + LX + ' ' + ly.toFixed(1) + ')');
    cable.setAttribute('x1', tx.toFixed(1)); cable.setAttribute('y1', (ty + 7).toFixed(1));
    cable.setAttribute('x2', LX); cable.setAttribute('y2', (ly - 14).toFixed(1));
    cable.style.opacity = b > .02 ? 1 : 0;
    var step = p < .22 ? 0 : p < .45 ? 1 : p < .72 ? 2 : 3;
    if (step !== lastStep) {
      lastStep = step;
      sts.forEach(function (s, i) { s.classList.toggle('on', i === step); });
      mss.forEach(function (m, i) { m.classList.toggle('on', i <= step); });
    }
  }

  /* ---------- galería horizontal ---------- */
  var hg = $('.hgal'), track = $('.hg-track'), phs = $$('.ph');
  function sizeGallery() { if (!hg) return; var extra = Math.max(0, track.scrollWidth - innerWidth + 56); hg.style.height = (innerHeight + extra) + 'px'; hg.dataset.extra = extra; }
  sizeGallery(); addEventListener('resize', sizeGallery); addEventListener('load', sizeGallery);

  /* ---------- todo lo que depende del scroll ---------- */
  var mbar = $('.mbar'), bar = $('.progress'), nav = $('.nav'), fab = $('.fab'), ex = $('.expand'), exs = $('.ex-s');
  function frame() {
    var y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    nav.classList.toggle('stuck', y > 40); fab.classList.toggle('show', y > vh * .8); if (mbar) mbar.classList.toggle('show', y > vh * .6);
    if (reduce) { scene(1); return; }
    heroEl.style.setProperty('--p', clamp(y / heroEl.offsetHeight, 0, 1).toFixed(3));
    var r = drive.getBoundingClientRect(); scene(clamp(-r.top / (drive.offsetHeight - vh), 0, 1));
    var re = ex.getBoundingClientRect(); exs.style.setProperty('--e', clamp(-re.top / (ex.offsetHeight - vh), 0, 1).toFixed(3));
    if (hg) {
      var rg = hg.getBoundingClientRect(), extra = +hg.dataset.extra || 0, gp = clamp(-rg.top / Math.max(1, hg.offsetHeight - vh), 0, 1);
      track.style.setProperty('--hx', (-gp * extra) + 'px');
      phs.forEach(function (ph) { var c = ph.getBoundingClientRect(); ph.style.setProperty('--px', (((c.left + c.width / 2) / innerWidth - .5) * -40).toFixed(1) + 'px'); });
    }
    if (lit) {
      var rl = lit.getBoundingClientRect(), f = clamp((vh * .85 - rl.top) / (rl.height + vh * .35), 0, 1), on = Math.round(f * words.length);
      words.forEach(function (w, i) { w.classList.toggle('on', i < on); });
    }
  }
  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(function () { frame(); ticking = false; }); } }
  if (lenis) lenis.on('scroll', onScroll); addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', frame); frame();
  if (reduce) words.forEach(function (w) { w.classList.add('on'); });

  /* ---------- marquesina con inercia ---------- */
  var mq = $('.mq-track');
  if (mq && !reduce) {
    var mx = 0, last = scrollY, vel = 0;
    (function loop() {
      var yy = scrollY; vel = vel * .9 + (yy - last) * .1; last = yy;
      mx -= 1.1 + Math.abs(vel) * .4; var half = mq.scrollWidth / 2; if (-mx > half) mx += half;
      mq.style.setProperty('--mx', mx + 'px'); mq.style.setProperty('--sk', clamp(-vel * .4, -12, 12) + 'deg');
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- apariciones, contadores y reseñas ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15, rootMargin: '0px 0px -5% 0px' });
  $$('.rv,.split').forEach(function (el) { io.observe(el); });

  var co = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; co.unobserve(e.target);
      var el = e.target, to = +el.dataset.to, dec = +(el.dataset.dec || 0), s0 = null;
      if (reduce) { el.textContent = to.toFixed(dec); return; }
      (function st(ts) { s0 = s0 || ts; var k = clamp((ts - s0) / 1800, 0, 1); el.textContent = (to * easeOut(k)).toFixed(dec); if (k < 1) requestAnimationFrame(st); })(performance.now());
    });
  }, { threshold: .6 });
  $$('.count').forEach(function (el) { co.observe(el); });

  var to2 = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; to2.unobserve(e.target);
      var q = e.target, full = q.dataset.full, i = 0; if (reduce) { q.textContent = full; return; }
      var caret = document.createElement('span'); caret.className = 'caret';
      (function type() { q.textContent = full.slice(0, i); q.appendChild(caret); if (i++ < full.length) setTimeout(type, 28 + Math.random() * 40); })();
    });
  }, { threshold: .5 });
  $$('[data-type]').forEach(function (q) { q.dataset.full = q.textContent; q.style.minHeight = q.offsetHeight + 'px'; if (!reduce) q.textContent = ''; to2.observe(q); });

  /* ---------- preguntas frecuentes ---------- */
  $$('.q button').forEach(function (b) {
    b.addEventListener('click', function () {
      var q = b.parentNode, open = !q.classList.contains('open');
      $$('.q.open').forEach(function (o) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
      q.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
      if (lenis) setTimeout(function () { lenis.resize(); }, 600);
    });
  });

  /* ---------- interacciones con mouse ---------- */
  if (fine && !reduce) {
    $$('[data-tilt]').forEach(function (c) {
      c.addEventListener('mousemove', function (ev) {
        var r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        c.style.transform = 'rotateY(' + ((x - .5) * 10) + 'deg) rotateX(' + ((.5 - y) * 10) + 'deg)';
        c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });
    $$('[data-mag]').forEach(function (m) {
      m.addEventListener('mousemove', function (ev) { var r = m.getBoundingClientRect(); m.style.transform = 'translate(' + (ev.clientX - r.left - r.width / 2) * .25 + 'px,' + (ev.clientY - r.top - r.height / 2) * .35 + 'px)'; });
      m.addEventListener('mouseleave', function () { m.style.transform = ''; });
    });
    var cur = $('.cur'), cur2 = $('.cur2'), cx = -100, cy = -100, rx = -100, ry = -100;
    addEventListener('mousemove', function (e) { cx = e.clientX; cy = e.clientY; cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; });
    (function follow() { rx = lerp(rx, cx, .18); ry = lerp(ry, cy, .18); cur2.style.transform = 'translate(' + rx + 'px,' + ry + 'px)'; requestAnimationFrame(follow); })();
    $$('a,button,.unit').forEach(function (el) { el.addEventListener('mouseenter', function () { cur2.classList.add('big'); }); el.addEventListener('mouseleave', function () { cur2.classList.remove('big'); }); });
    var stage = $('.stage'), layers = stage ? $$('[data-depth]', stage) : [];
    if (stage) heroEl.addEventListener('mousemove', function (e) {
      var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      layers.forEach(function (l) { var d = +l.dataset.depth; l.style.transform = 'translate(' + (-x * d) + 'px,' + (-y * d) + 'px)'; });
    });
    var peek = $('.peek'), pimg = peek && $('img', peek), px = 0, py = 0, tx2 = 0, ty2 = 0;
    $$('.unit').forEach(function (u) {
      u.addEventListener('mouseenter', function () { if (u.dataset.img) { pimg.src = u.dataset.img; peek.classList.add('on'); } });
      u.addEventListener('mouseleave', function () { peek.classList.remove('on'); });
    });
    addEventListener('mousemove', function (e) { tx2 = e.clientX + 170; ty2 = e.clientY; });
    (function pk() { px = lerp(px, tx2, .14); py = lerp(py, ty2, .14); if (peek) peek.style.left = px + 'px', peek.style.top = py + 'px'; requestAnimationFrame(pk); })();
  } else {
    $$('.cur,.cur2,.peek').forEach(function (el) { el.remove(); });
  }
})();
