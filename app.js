const $ = (id) => document.getElementById(id);
const el = (t, text, cls) => { const e = document.createElement(t); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
let data, cat = 'All';

function card(s) {
  const d = el('details'), sum = el('summary'), b = el('div', null, 'body'), ol = el('ol'), acts = el('div', null, 'acts');
  d.id = s.id;
  sum.append(el('strong', s.name), el('span', s.category, 'c'), el('span', s.description, 'd'));
  for (const st of s.steps) { const li = el('li'); li.append(el('b', st.action)); if (st.detail) li.append(el('span', st.detail)); ol.append(li); }
  b.append(ol);
  if (s.tip) b.append(el('p', s.tip));
  b.append(el('p', `${s.devices.join(', ')}. ${s.tested ? `Tested on ${s.tested}.` : 'Not yet confirmed on a device.'}${s.author ? ` By ${s.author}.` : ''}`, 'meta'));
  if (s.icloud) { const a = el('a', 'Get shortcut'); a.href = s.icloud; a.rel = 'noopener noreferrer'; acts.append(a); }
  const c = el('button', 'Copy link'); c.type = 'button';
  c.onclick = async () => { try { await navigator.clipboard.writeText(location.origin + location.pathname + '#' + s.id); c.textContent = 'Copied'; } catch { c.textContent = 'Copy failed'; } setTimeout(() => { c.textContent = 'Copy link'; }, 1600); };
  acts.append(c); b.append(acts); d.append(sum, b);
  d.ontoggle = () => { if (d.open) { $('say').textContent = s.name.toLowerCase(); history.replaceState(null, '', '#' + s.id); } };
  return d;
}
function list() {
  const words = $('q').value.toLowerCase().split(/\s+/).filter(Boolean), dev = $('dev').value;
  const hits = data.shortcuts.filter((s) => (cat === 'All' || s.category === cat) && (!dev || s.devices.includes(dev)) &&
    words.every((w) => [s.name, s.description, s.category, ...s.steps.map((x) => x.action)].join(' ').toLowerCase().includes(w)));
  $('count').textContent = hits.length ? `${hits.length} shortcut${hits.length === 1 ? '' : 's'}` : 'Nothing matches. Try fewer words or another category.';
  $('list').replaceChildren(...hits.map(card));
}
function pick(c) { cat = c; [...$('cats').children].forEach((x) => x.setAttribute('aria-pressed', x.textContent === c)); list(); }
function route() {
  const id = location.hash.slice(1); if (!data.shortcuts.some((s) => s.id === id)) return;
  if (!$(id)) { $('q').value = ''; $('dev').value = ''; pick('All'); }
  $(id).open = true; $(id).scrollIntoView();
}
try {
  const r = await fetch('shortcuts.json'); if (!r.ok) throw 0; data = await r.json();
  $('cats').append(...['All', ...data.categories].map((c) => { const b = el('button', c); b.type = 'button'; b.onclick = () => pick(c); return b; }));
  for (const d of data.devices) $('dev').append(el('option', d));
  $('q').oninput = $('dev').onchange = list; addEventListener('hashchange', route);
  pick('All'); route();
} catch { $('count').textContent = "The shortcuts couldn't load. Refresh to try again."; }
