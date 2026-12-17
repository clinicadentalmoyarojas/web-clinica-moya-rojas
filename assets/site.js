(function () {
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      nav.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
})();

(function () {
  var cs = document.querySelectorAll('.comparador');
  for (var i = 0; i < cs.length; i++) (function (c) {
    var r = c.querySelector('.comparador__rango');
    if (!r) return;
    var set = function () { c.style.setProperty('--pos', r.value + '%'); };
    r.addEventListener('input', set);
    set();
  })(cs[i]);
})();

(function () {
  var els = document.querySelectorAll('.cuenta');
  if (!els.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fmt = function (el, v) {
    var d = +el.dataset.dec || 0;
    el.textContent = el.dataset.pre + v.toFixed(d).replace('.', ',') + el.dataset.suf;
  };
  var run = function (el) {
    var end = parseFloat(el.dataset.num), t0 = null, dur = 1600;
    var step = function (t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      fmt(el, end * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); run(en.target); } });
  }, { threshold: 0.4 });
  for (var i = 0; i < els.length; i++) { fmt(els[i], 0); io.observe(els[i]); }
})();
