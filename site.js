{
const root = document.documentElement, button = document.getElementById('lang');
const show = l => { l = l === 'vi' ? 'vi' : 'en'; root.lang = l; try { localStorage.setItem('lang', l); } catch {} button.textContent = l === 'vi' ? 'English' : 'Tiếng Việt'; document.title = root.dataset[l]; };
const read = () => { if (location.hash === '#vi') show('vi'); if (location.hash === '#en') show('en'); };
button.addEventListener('click', () => { const l = root.lang === 'vi' ? 'en' : 'vi'; history.replaceState(null, '', '#' + l); show(l); });
addEventListener('hashchange', read);
show(root.lang);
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
}
