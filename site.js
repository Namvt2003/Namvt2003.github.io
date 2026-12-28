{
const root = document.documentElement, button = document.getElementById('lang');
const show = l => { l = l === 'vi' ? 'vi' : 'en'; root.lang = l; try { localStorage.setItem('lang', l); } catch {} button.textContent = l === 'vi' ? 'English' : 'Tiếng Việt'; document.title = root.dataset[l]; };
const read = () => { if (location.hash === '#vi') show('vi'); if (location.hash === '#en') show('en'); };
button.addEventListener('click', () => { const l = root.lang === 'vi' ? 'en' : 'vi'; history.replaceState(null, '', '#' + l); show(l); });
addEventListener('hashchange', read);
show(root.lang);
// a year on the timeline opens what was made in it; on wide screens one year is always open
document.querySelectorAll('.time ol').forEach(ol => {
  const years = [...ol.children], wide = matchMedia('(min-width:761px)');
  const pick = li => years.forEach(y => { const on = y === li; y.classList.toggle('sel', on); y.classList.toggle('pick', on); y.querySelector('.yr').setAttribute('aria-expanded', on); });
  years.forEach(li => {
    li.querySelectorAll('.more li').forEach((x, k) => x.style.setProperty('--k', k));
    li.addEventListener('click', e => { if (e.target.closest('.more') || String(getSelection())) return; if (!li.matches('.sel')) pick(li); else if (!wide.matches) pick(null); });
  });
  wide.addEventListener('change', () => { if (wide.matches && !ol.querySelector('.sel')) pick(years.at(-1)); });
});
document.querySelectorAll('.plot').forEach(s => {
  const v = s.dataset.v.split(',').map(Number), [l, r, t, b] = s.dataset.g.split(',').map(Number), g = s.querySelector('.hv0');
  s.addEventListener('pointermove', e => {
    const box = s.getBoundingClientRect(), x = (e.clientX - box.left) * s.viewBox.baseVal.width / box.width;
    const i = Math.max(0, Math.min(v.length - 1, Math.round((x - l) / (r - l) * (v.length - 1)))), px = l + (r - l) * i / (v.length - 1), py = t + (b - t) * (90 - v[i]) / 60;
    g.setAttribute('visibility', 'visible'); g.children[0].setAttribute('d', `M${px} ${t}V${b}`);
    g.children[1].setAttribute('cx', px); g.children[1].setAttribute('cy', py);
    const w = g.children[2]; w.textContent = `Epoch ${i + 1}: ${v[i]}%`; w.setAttribute('x', px); w.setAttribute('y', b - 12); w.setAttribute('text-anchor', i > v.length / 2 ? 'end' : 'start'); w.setAttribute('dx', i > v.length / 2 ? -8 : 8);
  });
  s.addEventListener('pointerleave', () => g.setAttribute('visibility', 'hidden'));
});
read();
if (matchMedia('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window) {
  const jobs = new Map(), io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); jobs.get(e.target)(); } }), { rootMargin: '0px 0px -40px' });
  const when = (el, f) => { jobs.set(el, f); io.observe(el); };
  const all = q => document.querySelectorAll(q);
  // text and pictures rise into place as they are reached
  all('.say > *, .time h2, .sign, .cv h2, .cv li, article, .page > .wt, .facts, .page h2, .note, figure, .did li, .tech li, .near, footer h2, footer .mail').forEach(el => {
    const side = el.matches('article') ? [...el.parentNode.children].filter(x => x.offsetTop === el.offsetTop).indexOf(el) : 0, frame = el.matches('article') && el.querySelector('.frame');
    el.classList.add('rv'); el.style.setProperty('--d', side * .15 + 's'); if (frame) frame.classList.add('wipe');
    when(el, () => { el.classList.add('on'); if (frame) frame.classList.add('on'); setTimeout(() => { el.classList.remove('rv', 'on'); if (frame) frame.classList.remove('wipe', 'on'); }, 2000); });
  });
  // the timeline is drawn from the first year to the last
  all('.time ol').forEach(ol => {
    ol.classList.add('wait');
    when(ol, () => { ol.classList.add('on'); setTimeout(() => ol.classList.remove('wait', 'on'), 3500); });
  });
  // a diagram builds up in order, then a dot follows the arrows
  const ease = 'cubic-bezier(.2,.7,.2,1)';
  all('figure svg:not(.plot)').forEach(s => {
    const kids = [...s.children], first = kids.findIndex(k => k.tagName === 'rect' && !k.matches('.grp')), edges = kids.slice(0, first).filter(k => k.matches('.eg')), tall = s.matches('.tall'), box = s.viewBox.baseVal;
    const at = (x, y) => tall ? (y - box.y) / box.height : (x - box.x) / box.width;
    const start = p => { const a = p.getPointAtLength(0); return at(a.x, a.y); };
    let busy = false;
    const travel = () => {
      if (busy) return; busy = true;
      const runs = edges.map(p => { const c = document.createElementNS(s.namespaceURI, 'circle'); c.setAttribute('class', 'dot'); c.setAttribute('r', 5.5); c.setAttribute('visibility', 'hidden'); s.append(c); return { p, c, n: p.getTotalLength(), a: start(p) + (p.dataset.back ? .01 : 0) }; }), steps = [...new Set(runs.map(r => r.a.toFixed(2)))].sort((a, b) => a - b);
      runs.forEach(r => { r.t = steps.indexOf(r.a.toFixed(2)) * 620; r.d = r.p.dataset.back ? 900 : 560; });
      const t0 = performance.now(), step = t => {
        const now = t - t0;
        runs.forEach(r => { const k = (now - r.t) / r.d, on = k >= 0 && k <= 1; r.c.setAttribute('visibility', on ? 'visible' : 'hidden'); if (on) { const q = r.p.getPointAtLength(k * r.n); r.c.setAttribute('cx', q.x); r.c.setAttribute('cy', q.y); } });
        if (now < steps.length * 620 + 500) requestAnimationFrame(step); else { runs.forEach(r => r.c.remove()); busy = false; }
      };
      requestAnimationFrame(step);
    };
    when(s, () => {
      let d = 0;
      kids.forEach((k, i) => {
        if (i >= first && k.tagName === 'rect') d = at(+k.getAttribute('x'), +k.getAttribute('y')); else if (edges.includes(k)) d = start(k); else if (i < first) d = 0;
        k.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 250 + d * 1500, easing: ease, fill: 'backwards' });
      });
      setTimeout(travel, 2200);
    });
    s.parentNode.addEventListener('pointerenter', () => { if (s.getClientRects().length && !s.getAnimations({ subtree: true }).length) travel(); });
  });
  all('.plot').forEach(s => when(s, () => {
    const l = s.querySelector('.ln'), n = l.getTotalLength();
    l.animate([{ strokeDasharray: n + ' ' + n, strokeDashoffset: n }, { strokeDasharray: n + ' ' + n, strokeDashoffset: 0 }], { duration: 1800, delay: 300, easing: 'ease-in-out', fill: 'backwards' });
    [...s.children].filter(k => k.matches('.pt, .vl')).forEach(k => k.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 2000, fill: 'backwards' }));
  }));
}
}
