// Каталог и общий движок. У каждого игрока свой документ в каждой игре, пишет в него
// только он сам, поэтому одновременные ходы не конфликтуют.
const NAMES = { a: 'Даур', b: 'Амина' }, GAMES = [];
const $ = id => document.getElementById(id);
const opp = p => (p === 'a' ? 'b' : 'a');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const norm = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() || String(s).trim();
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
if (WHO[gid]) { if (mem.get(room + 'role') !== WHO[gid]) { mem.set(room + 'role', WHO[gid]); mem.set(room + 'roleAt', Date.now()); mem.set(room + 'roleSw', 0); } gid = ''; history.replaceState(null, '', '#' + room); }
let myId = mem.get('me'); if (!myId) mem.set('me', myId = Net.rnd(6));
let role = mem.get(room + 'role'), roleAt = mem.get(room + 'roleAt') || 0;
const docs = {}, uis = {};
const pal = () => NAMES[opp(role)];
let calledAt = 0, net = null, online = false, peerAt = 0, peerIn = '', lastHtml = null, endKey = '', rolling = 0, frozen = null, clashAt = 0, rtSeen = 0, skew = 0, stroke = false, wasHere = '';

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
  const clash = !here && Date.now() - clashAt < 20000;
  $('call').hidden = !pg && !clash; if (clash) { $('call').textContent = `В комнате два раза «${NAMES[role]}». Если ты ${pal}, нажми сюда`; $('call').href = '#' + room + (role === 'a' ? '.amina' : '.daur'); } else if (pg) { $('call').textContent = pal + ' сейчас в игре «' + pg.name + '». Зайти'; $('call').href = peerIn === 'shashki' ? 'shashki.html?v=11#' + room : '#' + room + '.' + peerIn; }
  let html, after, st;
  if (g?.adult && !mem.get('adult')) { html = `<h1>${g.name}</h1><div class="stage"><p class="dice">🔞</p><p class="huge">Тут пошлые шутки и нескромные вопросы</p>${btn('_adult', '', 'Мне есть 18, поехали')}<a class="q" href="#${room}">Верните к приличным</a></div>`; document.title = g.name; }
  else if (!g) { html = catalog(); document.title = 'Игры на двоих'; endKey = ''; }
  else {
    const c = ctx(g), held = frozen && frozen.g === g.id && frozen.n < c.n; let v;
    if (held) v = frozen.v; else try { v = g.view(c); } catch (e) { console.error(e); v = { st: 'Партия сбилась', html: '', over: true }; }
    if (!held) frozen = v.over ? { g: g.id, n: c.n, v, fine: Fun.fine(c.rng('fine')) } : null;
    const ek = g.id + (held ? frozen.n : c.n); if (v.over && endKey === ek + 'live') Fun.end(v.st, role); endKey = ek + (v.over ? 'over' : 'live');
    html = `<h1>${g.name}</h1><details${mem.get('seen' + g.id) ? '' : ' open'}><summary>Как играть</summary><p>${g.how}</p>${v.over ? '' : btn('_restart', '', 'Начать заново', 'q')}</details><div id="st" role="status"></div><div class="stage">${v.html}${!v.over && (/class="wt/.test(v.html) || v.st.startsWith('Ходит ')) ? btn('_call', '', '👋 Позвать ' + (role === 'a' ? 'Амину' : 'Даура'), 'q') : ''}</div>${v.over ? `${/побеждает/.test(v.st) ? `<p class="fine"><b>Наказание проигравшему</b>${frozen.fine}</p>` : ''}<div class="row">${held ? btn('_next', '', pal + ' зовёт на новую партию') : btn('_again', '', 'Ещё раз')}${btn('_rnd', '', '🎰 Другая игра', 'q')}</div>` : ''}`;
    after = v.after; st = v.st; document.title = g.name;
  }
  if (stroke && g && $('app').dataset.g === gid) { if ($('st') && $('st').textContent !== st) $('st').textContent = st; return; } // не рвём линию на полпути
  if (html !== lastHtml) {
    const keep = {}, f = document.activeElement?.id, det = $('app').querySelector('details')?.open;
    $('app').querySelectorAll('input[id]').forEach(i => keep[i.id] = i.value);
    const same = lastHtml !== null && $('app').dataset.g === (gid || '');
    $('app').innerHTML = html; $('app').dataset.g = gid || ''; lastHtml = html;
    if (same && g && det !== undefined) $('app').querySelector('details').open = det;
    for (const i in keep) if ($(i)) $(i).value = keep[i];
    if (f && $(f) && $(f).tagName === 'INPUT') $(f).focus();
  }
  if (g && $('st') && $('st').textContent !== st) $('st').textContent = st;
  after?.();
}
function html0(h) { if (h !== lastHtml) $('app').innerHTML = lastHtml = h; }
function setRole(r, t, sw = 0) { frozen = null; clashAt = 0; mem.set(room + 'roleSw', sw); role = r; roleAt = t; mem.set(room + 'role', r); mem.set(room + 'roleAt', t); ping(); render(); Chat.draw(); Fun.show(); }
const HERO = `<svg class="hero" viewBox="0 0 420 170" role="img" aria-label="Даур и Амина"><path d="M0 150Q105 128 210 146T420 146V170H0Z" fill="#0d3a38"/>
<g class="blob" data-a="_poke" data-v="a"><path d="M70 150C50 96 78 38 128 40 184 42 200 100 184 150Z" fill="#ffcf5c"/><path d="M100 44L92 14L116 32L128 6L138 32L162 16L152 46Z" fill="#7a4a2a"/><circle cx="110" cy="88" r="15" fill="#fff"/><circle cx="148" cy="88" r="15" fill="#fff"/><circle class="eye" cx="110" cy="88" r="7" fill="#1d1b1a"/><circle class="eye" cx="148" cy="88" r="7" fill="#1d1b1a"/><path d="M106 114Q130 140 154 114Z" fill="#7a1f1f"/><path d="M118 126Q130 118 142 126L130 131Z" fill="#ff7a9a"/></g>
<g class="blob b2" data-a="_poke" data-v="b"><path d="M236 150C220 92 246 46 294 46 346 46 368 98 350 150Z" fill="#ff7a59"/><path d="M240 104C222 40 262 20 296 24 340 20 372 44 350 108 344 74 326 62 296 64 262 62 246 74 240 104Z" fill="#3a2016"/><circle cx="276" cy="94" r="15" fill="#fff"/><circle cx="314" cy="94" r="15" fill="#fff"/><circle class="eye" cx="276" cy="94" r="7" fill="#1d1b1a"/><circle class="eye" cx="314" cy="94" r="7" fill="#1d1b1a"/><path d="M262 78L256 70M270 74L267 65M328 78L334 70M320 74L323 65" stroke="#1d1b1a" stroke-width="4" stroke-linecap="round"/><path d="M278 120Q296 136 314 120" fill="none" stroke="#7a1f1f" stroke-width="6" stroke-linecap="round"/></g></svg>`;
function look(e) { document.querySelectorAll('.eye').forEach(i => { const o = i.dataset, x = +(o.x ??= i.getAttribute('cx')), y = +(o.y ??= i.getAttribute('cy')), r = i.ownerSVGElement.getBoundingClientRect(), k = r.width / 420, dx = e.clientX - r.left - x * k, dy = e.clientY - r.top - y * k, d = Math.hypot(dx, dy) || 1, m = Math.min(7, d / 20); i.setAttribute('cx', x + dx / d * m); i.setAttribute('cy', y + dy / d * m); }); }
addEventListener('pointermove', look, { passive: true }); addEventListener('pointerdown', look, { passive: true });
function roll(el) {
  if (rolling) return; const L = GAMES.filter(g => g.id !== gid && (g.sec || Math.random() < .35)); let k = 0;
  rolling = setInterval(() => { const g = L[Math.floor(Math.random() * L.length)]; if (el.isConnected) el.textContent = '🎰 ' + g.name; Fun.snd('pop'); if (++k > 12) { clearInterval(rolling); rolling = 0; location.hash = room + '.' + g.id; } }, 90);
}
function catalog() {
  const card = (g, i) => `<a class="card" style="--c:${g.c};--r:${[-1.2, .8, -.5, 1.3][i % 4]}deg" href="${g.href || '#' + room + '.' + g.id}"><b>${g.pic}</b><span>${g.name}</span>${g.sec ? '<em>новая</em>' : ''}<small>${g.short}</small></a>`;
  const sh = { id: 'shashki', name: 'Шашки', pic: '⚫⚪', c: '#f1d9b0', short: 'Русские, по всем правилам', href: 'shashki.html?v=11#' + room };
  const sec = (t, l) => `<h2>${t}</h2><div class="cards">${l.map(card).join('')}</div>`;
  return `<h1 class="logo">Игры на двоих</h1>${HERO}<div class="row top">${btn('_rnd', '', '🎰 Случайная игра', 'mega2')}${btn('_copy', '', 'Скопировать ссылку для ' + (role === 'a' ? 'Амины' : 'Даура'), 'q')}</div>
  ${sec('Погорячее 18+', GAMES.filter(g => g.sec === 'hot'))}${sec('По душам', GAMES.filter(g => g.sec === 'deep'))}${sec('Подурачиться', GAMES.filter(g => g.fun))}${sec('Вместе', GAMES.filter(g => g.co && !g.fun && !g.sec))}${sec('Друг против друга', [...GAMES.filter(g => !g.co && !g.fun && !g.sec), sh])}`;
}
function act(a, v, el) {
  if (a === '_role') return setRole(v, Math.max(Date.now(), rtSeen + 1));
  if (a === '_copy') { const u = location.href.split('#')[0] + '#' + room + (role === 'a' ? '.amina' : '.daur'); navigator.clipboard.writeText(u).then(() => el.textContent = 'Скопировано', () => prompt('Скопируй ссылку', u)); return; }
  if (a === '_adult') { mem.set('adult', 1); return render(); }
  if (a === '_rnd') return roll(el);
  if (a === '_call') { if (Date.now() - calledAt < 4000) return; calledAt = Date.now(); net?.ping({ id: myId, role, g: gid, fx: '👋', fi: Net.rnd(4) }); Fun.snd('pop'); el.textContent = Date.now() - peerAt < 20000 ? 'Сигнал отправлен' : pal() + ' не в сети'; setTimeout(() => { if (el.isConnected) { lastHtml = null; render(); } }, 2500); return; }
  if (a === '_poke') { Fun.snd('🐔'); el.classList.remove('poke'); void el.getBoundingClientRect(); el.classList.add('poke'); return; }
  const g = cur(); if (!g) return;
  const c = ctx(g);
  if (a === '_next') { frozen = null; return render(); }
  if (a === '_restart') { if (confirm('Начать новую партию? Текущая сбросится у обоих.')) { frozen = null; c.write(c.n + 1, {}); } return; }
  if (!a.startsWith('_') && !['ink', 'undo'].includes(a)) { const d = $('app').querySelector('details'); if (d) d.open = false; mem.set('seen' + g.id, 1); }
  if (a === '_again') { frozen = null; return c.write(c.n + 1, {}); }
  if (frozen && frozen.g === g.id && frozen.n < c.n) return;
  try { g.act(c, a, v, el); } catch (e) { console.error(e); }
}
$('me').onclick = () => setRole(opp(role), Math.max(Date.now(), rtSeen + 1, roleAt + 1), 1);
$('app').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && b.tagName !== 'FORM' && !b.disabled) act(b.dataset.a, b.dataset.v, b); });
$('app').addEventListener('submit', e => { e.preventDefault(); const i = e.target.querySelector('input'), v = i.value.trim(); if (v) act(e.target.dataset.a, v, i); });
$('app').addEventListener('toggle', e => { if (e.target.tagName === 'DETAILS' && !e.target.open && gid) mem.set('seen' + gid, 1); }, true);
addEventListener('keydown', e => { const b = document.querySelector(`[data-key="${CSS.escape(e.key || '')}"]`); if (b && e.target.tagName !== 'INPUT') { e.preventDefault(); b.click(); } });
addEventListener('hashchange', () => { const [r, g] = location.hash.slice(1).split('.'); if (r !== room || WHO[g]) return location.reload(); gid = g || ''; lastHtml = null; frozen = null; document.body.classList.remove('kury'); stroke = false; for (const k in uis) if (k.startsWith('reakcia')) { clearTimeout(uis[k].h); uis[k].s = 'idle'; uis[k].t0 = 0; } scrollTo(0, 0); render(); ping(); });

function ping() {
  if (!role) return;
  const r = {}; for (const g in docs) r[g] = [docs[g].a.r, docs[g].b.r];
  net?.ping({ id: myId, role, t: Date.now(), sw: mem.get(room + 'roleSw') || 0, rt: roleAt, c: Chat.revs(), g: gid || '', r: gid ? { [gid]: r[gid] || [0, 0] } : {} });
}
function start() {
  Chat.init({ room, role: () => role, save: (s, d) => net?.save(s, d) });
  Fun.init({ role: () => role, send: k => net?.ping({ id: myId, role, g: gid || '', fx: k, fi: Net.rnd(4) }) });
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
      if (o.fx) { if (o.role !== role) Fun.hit(o.fx, o.role, o.fi); return; }
      Chat.peer(o.c);
      rtSeen = Math.max(rtSeen, +o.rt || 0);
      if (o.role === role) { if (o.sw && o.rt > roleAt) return setRole(opp(role), o.rt, 1); clashAt = Date.now(); }
      else if (o.role && Number.isFinite(o.t)) skew = Date.now() - o.t;
      if (o.role ? o.role !== role : true) { const g0 = peerIn; peerAt = Date.now(); peerIn = o.g ?? 'shashki'; if (g0 !== peerIn) ping(); }
      for (const g in o.r || {}) { if (!GAMES.some(x => x.id === g)) continue; ['a', 'b'].forEach((p, i) => { const d = docOf(g, p); if (d.r > (o.r[g]?.[i] || 0)) net.save(g + '/' + p, d); }); }
      render();
    },
    up(v) { online = v; if (v) ping(); render(); }
  }).then(n => { net = n; ping(); });
  setInterval(() => { ping(); if (role) net?.sync([Chat.mine(), ...GAMES.map(g => [g.id + '/' + role, docOf(g.id, role)])]); }, 5000);
  setInterval(() => { const h = [Date.now() - peerAt < 20000, Date.now() - clashAt < 20000].join(); if (cur()?.tick || !cur() || h !== wasHere) { wasHere = h; render(); } }, 500);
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
  const show = () => { paint(cv, [...(ui.base || []), ...ui.s]); deco?.(cv.getContext('2d')); };
  document.querySelectorAll('[data-a=ink]').forEach(b => b.classList.toggle('on', +b.dataset.v === (ui.ink ?? 0)));
  show(); if (cv.dataset.on) return; cv.dataset.on = 1;
  const pt = e => { const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * cv.width, y = (e.clientY - r.top) / r.height * cv.height; return (ui.warp ? ui.warp(x, y) : [x, y]).map(Math.round); };
  let s = null, t = 0;
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); s = [ui.ink ?? 0, ui.ink === 6 ? 22 : 6, ...pt(e)]; ui.s.push(s); stroke = true; show(); };
  cv.onpointermove = e => { if (!s) return; const [x, y] = pt(e); if (Math.hypot(x - s.at(-2), y - s.at(-1)) < 4) return; s.push(x, y); show(); if (Date.now() - t > 500) { t = Date.now(); onchange?.(); } };
  cv.onpointerup = cv.onpointercancel = () => { if (s) { s = null; stroke = false; onchange?.(); render(); } };
}
