// Каталог и общий движок. У каждого игрока свой документ в каждой игре, пишет в него
// только он сам, поэтому одновременные ходы не конфликтуют.
const NAMES = { a: 'Даур', b: 'Амина' }, GAMES = [];
const $ = id => document.getElementById(id);
const opp = p => (p === 'a' ? 'b' : 'a');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const norm = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim();
const btn = (a, arg, label, cls = '', off) => `<button data-a="${a}" data-v="${esc(arg)}" class="${cls}"${off ? ' disabled' : ''}>${label}</button>`;
const form = (a, id, label, ph = '', type = 'text', max = 60) => `<form data-a="${a}"><input id="${id}" type="${type}" maxlength="${max}" placeholder="${ph}" aria-label="${ph || label}" autocomplete="off"${type === 'number' ? ' inputmode="numeric"' : ''}><button>${label}</button></form>`;
const range = n => [...Array(n).keys()];
function rngOf(str) {
  let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Разыгрывает ходы по очереди: step меняет st и возвращает, чей ход следующий (null: конец)
function play(c, st, step) {
  let p = c.first; const ix = { a: 0, b: 0 };
  while (p) { const m = (c.V[p].m || [])[ix[p]]; if (m === undefined) break; ix[p]++; p = step(st, p, m); }
  st.turn = p; return st;
}
const turnText = (c, st) => st.turn === c.me ? NAMES[c.me] + ', твой ход' : 'Ходит ' + NAMES[st.turn];
const wins = p => (p === 'd' ? 'Ничья' : NAMES[p] + ' побеждает!');

const mem = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
let [room, gid] = location.hash.slice(1).split('.');
const okRoom = r => /^[0-9a-f]{20}$/.test(r);
if (!okRoom(room)) { room = okRoom(mem.get('lastRoom')) ? mem.get('lastRoom') : Net.rnd(10); gid = ''; history.replaceState(null, '', '#' + room); }
mem.set('lastRoom', room);
// Личная ссылка: #комната.daur или #комната.amina сразу выбирает имя
const WHO = { daur: 'a', amina: 'b' };
if (WHO[gid]) { if (mem.get(room + 'role') !== WHO[gid]) { mem.set(room + 'role', WHO[gid]); mem.set(room + 'roleAt', Date.now()); } gid = ''; history.replaceState(null, '', '#' + room); }
let myId = mem.get('me'); if (!myId) mem.set('me', myId = Net.rnd(6));
let role = mem.get(room + 'role'), roleAt = mem.get(room + 'roleAt') || 0;
const docs = {}, uis = {};
let net = null, online = false, peerAt = 0, peerIn = '', lastHtml = null;

const docOf = (g, p) => (docs[g] ??= { a: mem.get(room + '.' + g + '.a') || { n: 1, r: 0, v: {} }, b: mem.get(room + '.' + g + '.b') || { n: 1, r: 0, v: {} } })[p];
function store(g, p, d) { docOf(g, p); docs[g][p] = d; mem.set(room + '.' + g + '.' + p, d); }
function ctx(g) {
  const A = docOf(g.id, 'a'), B = docOf(g.id, 'b'), n = Math.max(A.n, B.n), V = { a: A.n === n ? A.v : {}, b: B.n === n ? B.v : {} };
  const uk = g.id + n + role;
  const c = {
    n, V, me: role, op: opp(role), mine: V[role], their: V[opp(role)], first: n % 2 ? 'a' : 'b', ui: uis[uk] ??= {},
    rng: (tag = '') => rngOf(room + g.id + n + '|' + tag),
    set(patch) { c.write(n, { ...c.mine, ...patch }); },
    push(m) { c.set({ m: [...(c.mine.m || []), m] }); },
    write(k, v) { const d = { n: k, r: docOf(g.id, role).r + 1, v }; store(g.id, role, d); net?.save(g.id + '/' + role, d); render(); },
    draw: () => render()
  };
  return c;
}
const cur = () => GAMES.find(g => g.id === gid);

function render() {
  if (!role) { $('home').hidden = $('call').hidden = $('me').hidden = true; $('net').textContent = ''; html0(`<h1>Кто ты?</h1><div class="row pick">${btn('_role', 'a', NAMES.a)}${btn('_role', 'b', NAMES.b)}</div>`); return; }
  const g = cur(), here = Date.now() - peerAt < 20000, pal = NAMES[opp(role)];
  $('net').textContent = !online ? 'Подключаюсь…' : here ? pal + ' в сети' : pal + (g ? ' офлайн' : ' не в сети');
  document.body.classList.toggle('ingame', !!g);
  $('net').className = online && here ? 'on' : '';
  $('home').hidden = !g; $('me').hidden = !!g; $('me').textContent = 'Ты: ' + NAMES[role] + '. Сменить';
  const pg = here && peerIn !== (gid || '') && (peerIn === 'shashki' ? { name: 'Шашки' } : GAMES.find(x => x.id === peerIn));
  $('call').hidden = !pg; if (pg) { $('call').textContent = pal + ' сейчас в игре «' + pg.name + '». Зайти'; $('call').href = peerIn === 'shashki' ? 'shashki.html?v=6#' + room : '#' + room + '.' + peerIn; }
  let html, after, st;
  if (!g) { html = catalog(); document.title = 'Игры на двоих'; }
  else {
    const c = ctx(g); let v;
    try { v = g.view(c); } catch (e) { console.error(e); v = { st: 'Партия сбилась', html: '', over: true }; }
    html = `<h1>${g.name}</h1><details${mem.get('seen' + g.id) ? '' : ' open'}><summary>Как играть</summary><p>${g.how}</p></details><div id="st" role="status"></div><div class="stage">${v.html}</div>${v.over ? `<div class="row">${btn('_again', '', 'Ещё раз')}</div>` : ''}`;
    after = v.after; st = v.st; document.title = g.name;
  }
  if (html !== lastHtml) {
    const keep = {}, f = document.activeElement?.id, det = $('app').querySelector('details')?.open;
    $('app').querySelectorAll('input[id]').forEach(i => keep[i.id] = i.value);
    const same = lastHtml !== null && $('app').dataset.g === (gid || '');
    $('app').innerHTML = html; $('app').dataset.g = gid || ''; lastHtml = html;
    if (same && g && det !== undefined) $('app').querySelector('details').open = det;
    for (const i in keep) if ($(i)) $(i).value = keep[i];
    if (f && $(f) && $(f).tagName === 'INPUT') $(f).focus();
  }
  if (g && $('st').textContent !== st) $('st').textContent = st;
  after?.();
}
function html0(h) { if (h !== lastHtml) $('app').innerHTML = lastHtml = h; }
function setRole(r, t) { role = r; roleAt = t; mem.set(room + 'role', r); mem.set(room + 'roleAt', t); ping(); render(); Chat.draw(); }
function catalog() {
  const card = g => `<a class="card" style="--c:${g.c}" href="${g.href || '#' + room + '.' + g.id}"><b>${g.pic}</b><span>${g.name}</span>${g.isNew ? '<em>новая</em>' : ''}<small>${g.short}</small></a>`;
  const sh = { id: 'shashki', name: 'Шашки', pic: '⚫⚪', c: '#f1d9b0', short: 'Русские, по всем правилам', href: 'shashki.html?v=6#' + room };
  return `<h1>Игры на двоих</h1><div class="row">${btn('_copy', '', 'Скопировать ссылку для ' + (role === 'a' ? 'Амины' : 'Даура'))}</div>
  <h2>Вместе</h2><div class="cards">${GAMES.filter(g => g.co).map(card).join('')}</div>
  <h2>Друг против друга</h2><div class="cards">${[...GAMES.filter(g => !g.co), sh].map(card).join('')}</div>
  <div class="row who">Ты играешь за: ${['a', 'b'].map(p => btn('_role', p, NAMES[p], role === p ? '' : 'q')).join('')}</div>`;
}
function act(a, v, el) {
  if (a === '_role') return setRole(v, Date.now());
  if (a === '_copy') { const u = location.href.split('#')[0] + '#' + room + (role === 'a' ? '.amina' : '.daur'); navigator.clipboard.writeText(u).then(() => el.textContent = 'Скопировано', () => prompt('Скопируй ссылку', u)); return; }
  const g = cur(); if (!g) return;
  const c = ctx(g);
  if (a === '_again') return c.write(c.n + 1, {});
  try { g.act(c, a, v, el); } catch (e) { console.error(e); }
}
$('me').onclick = () => setRole(opp(role), Date.now());
$('app').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && b.tagName !== 'FORM' && !b.disabled) act(b.dataset.a, b.dataset.v, b); });
$('app').addEventListener('submit', e => { e.preventDefault(); const i = e.target.querySelector('input'), v = i.value.trim(); if (v) act(e.target.dataset.a, v, i); });
$('app').addEventListener('toggle', e => { if (e.target.tagName === 'DETAILS' && !e.target.open && gid) mem.set('seen' + gid, 1); }, true);
addEventListener('keydown', e => { const b = document.querySelector(`[data-key="${e.key}"]`); if (b && e.target.tagName !== 'INPUT') { e.preventDefault(); b.click(); } });
addEventListener('hashchange', () => { const [r, g] = location.hash.slice(1).split('.'); if (r !== room || WHO[g]) return location.reload(); gid = g || ''; lastHtml = null; scrollTo(0, 0); render(); ping(); });

function ping() {
  if (!role) return;
  const r = {}; for (const g in docs) r[g] = [docs[g].a.r, docs[g].b.r];
  net?.ping({ id: myId, role, rt: roleAt, c: Chat.revs(), g: gid || '', r: gid ? { [gid]: r[gid] || [0, 0] } : {} });
}
function start() {
  Chat.init({ room, role: () => role, save: (s, d) => net?.save(s, d) });
  render();
  Net.join(room, {
    state(sub, d) {
      if (Chat.state(sub, d)) return;
      const [g, p] = sub.split('/');
      if (!GAMES.some(x => x.id === g) || !'ab'.includes(p || '-') || !d || !Number.isInteger(d.r) || !Number.isInteger(d.n) || !d.v || typeof d.v !== 'object') return;
      const old = docOf(g, p);
      if (d.r > old.r) { store(g, p, d); if (g === gid) render(); }
    },
    ping(o) {
      if (!o || o.id === myId || !role) return;
      Chat.peer(o.c);
      if (o.role === role && o.rt > roleAt) return setRole(opp(role), o.rt);
      if (o.role ? o.role !== role : true) { const g0 = peerIn; peerAt = Date.now(); peerIn = o.g ?? 'shashki'; if (g0 !== peerIn) ping(); }
      for (const g in o.r || {}) { if (!GAMES.some(x => x.id === g)) continue; ['a', 'b'].forEach((p, i) => { const d = docOf(g, p); if (d.r > (o.r[g]?.[i] || 0)) net.save(g + '/' + p, d); }); }
      render();
    },
    up(v) { online = v; if (v) ping(); render(); }
  }).then(n => { net = n; ping(); });
  setInterval(ping, 5000);
  setInterval(() => { if (cur()?.tick || !cur()) render(); }, 500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ping(); });
}

// Холст для рисования: штрих = [цвет, толщина, x, y, x, y…]
const INKS = ['#1d1b1a', '#e5402f', '#2b6fe0', '#2e9e4f', '#ffb515', '#8b4b2a', '#ffffff'];
function paint(cv, strokes) {
  const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.lineCap = x.lineJoin = 'round';
  for (const s of strokes || []) { x.strokeStyle = INKS[s[0]] || '#000'; x.lineWidth = s[1]; x.beginPath(); x.moveTo(s[2], s[3]); x.lineTo(s[2] + .1, s[3]); for (let i = 4; i < s.length; i += 2) x.lineTo(s[i], s[i + 1]); x.stroke(); }
}
const padHtml = (id, w, h) => `<canvas id="${id}" width="${w}" height="${h}"></canvas><div class="row inks">${INKS.map((c, i) => `<button data-a="ink" data-v="${i}" style="background:${c}" aria-label="Цвет ${i + 1}"></button>`).join('')}${btn('undo', '', 'Отменить', 'q')}</div>`;
function pad(id, ui, onchange, deco) {
  const cv = $(id); if (!cv) return; ui.s ??= [];
  const show = () => { paint(cv, ui.s); deco?.(cv.getContext('2d')); };
  show(); if (cv.dataset.on) return; cv.dataset.on = 1;
  const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * cv.width), Math.round((e.clientY - r.top) / r.height * cv.height)]; };
  let s = null, t = 0;
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); s = [ui.ink ?? 0, ui.ink === 6 ? 22 : 6, ...pt(e)]; ui.s.push(s); show(); };
  cv.onpointermove = e => { if (!s) return; const [x, y] = pt(e); if (Math.hypot(x - s.at(-2), y - s.at(-1)) < 4) return; s.push(x, y); show(); if (Date.now() - t > 500) { t = Date.now(); onchange?.(); } };
  cv.onpointerup = cv.onpointercancel = () => { if (s) { s = null; onchange?.(); } };
}
