/* Whitenot v6 WebGL loader: lazy, visibility-gated, reduced-motion aware, safe fallback. */
const d = document;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
const S = (window.__wnGL = { ok: false, hero: 0, chairs: 0, bursts: 0, errors: [] });
let core = null;
const load = () => core || (core = import('../vendor/whitenot-gl.min.js').catch((e) => { S.errors.push(String(e)); throw e; }));
function glOK() {
  try {
    const c = d.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl');
    if (!g) return false;
    const x = g.getExtension('WEBGL_lose_context'); x && x.loseContext();
    return true;
  } catch (e) { return false; }
}
const safe = (f) => { try { return f(); } catch (e) { S.errors.push(String(e && e.stack || e)); } };

/* gate: after load + idle, or on first interaction (keeps LCP/TBT clean) */
let release; const gate = new Promise((r) => (release = r));
const kick = () => release();
['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'].forEach((ev) => addEventListener(ev, kick, { passive: true, once: true }));
/* nobody touched the page: start anyway once the main thread is idle well after load */
const afterLoad = () => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(kick, { timeout: 1500 }) : kick()), 2200);
if (d.readyState === 'complete') afterLoad(); else addEventListener('load', afterLoad);

/* no WebGL context is created before the gate, so first paint and TBT stay clean */
gate.then(() => { if (glOK()) start(); else d.documentElement.classList.add('no-gl'); });
function start() {
  S.ok = true;
  /* 1) hero LED shader + motes on /, /corporate/, /book/ */
  load().then((m) => {
    [['.hero', { mask: [0.3, 0.52, 0.72] }], ['.c-hero', { mask: [0.3, 0.55, 0.72], intensity: 0.95 }], ['.vip', { mask: [0.35, 0.72, 0.6], intensity: 0.9 }]]
      .forEach(([sel, o]) => d.querySelectorAll(sel).forEach((h) => safe(() => { m.initHero(h, Object.assign({ reduce, mobile }, o)); S.hero++; })));
  }).catch(() => {});

  /* 2) 3D chair rows (home section + /book/ split-screen): pre-warmed on idle, IO (600px) as backup */
  const boots = [];
  d.querySelectorAll('[data-chairs] .row-stage, [data-vip] .vip-row').forEach((stage) => {
    const mini = stage.classList.contains('vip-row');
    const sec = stage.closest('[data-chairs]');
    const src = mini ? stage : sec;
    let booted = false;
    const boot = () => {
      if (booted) return; booted = true; io.disconnect();
      load().then((m) => safe(() => {
        const ctl = m.initChairs(stage, { mini, reduce, mobile, n: src.wnN || 0, pick: (n) => sec && sec.wnSet && sec.wnSet(n, true) });
        src.addEventListener('wn:chairs', (e) => ctl.set(e.detail.n, e.detail.user));
        ctl.set(src.wnN || 0, false);
        S.chairs++;
      })).catch(() => {});
    };
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) boot(); }, { rootMargin: '600px 0px' });
    io.observe(stage);
    boots.push(boot);
  });
  const idle = (f, t) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: t }) : setTimeout(f, 300));
  setTimeout(() => idle(() => boots.forEach((f) => f()), 2500), 900);

  /* 3) spark burst when a booking request is confirmed */
  d.addEventListener('wn:state', (e) => {
    const f = e.target, s = e.detail || {};
    if (!s.done) { f.__wnB = 0; return; }
    if (f.__wnB) return; f.__wnB = 1;
    if (reduce) return;
    setTimeout(() => {
      const t = f.querySelector('.f-done svg') || f, r = t.getBoundingClientRect();
      load().then((m) => safe(() => { m.burst(r.left + r.width / 2, r.top + r.height / 2, { mobile }); S.bursts++; })).catch(() => {});
    }, 90);
  });
}
