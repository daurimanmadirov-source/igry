// Игры друг против друга
const vs = g => GAMES.push(g);
const duel = (c, st) => (st.win ? wins(st.win) : turnText(c, st));

vs({ id: 'more', name: 'Морской бой', pic: '🚢💥', c: '#8fd3ff', short: 'Классика 10 на 10',
  how: 'Расставь корабли кнопкой «Переставить» и нажми «Готово». Стреляйте по очереди, попадание даёт ещё один выстрел. Корабли не соприкасаются, даже углами.',
  fleet(c, p, seed) {
    for (let k = 0; ; k++) {
      const r = c.rng(p + seed + '.' + k), ships = [], busy = new Set(); let ok = true;
      for (const L of [4, 3, 3, 2, 2, 2, 1, 1, 1, 1]) {
        let done = false;
        for (let t = 0; t < 200 && !done; t++) { const v = r() < .5, y = Math.floor(r() * (v ? 11 - L : 10)), x = Math.floor(r() * (v ? 10 : 11 - L)), s = range(L).map(i => (y + (v ? i : 0)) * 10 + x + (v ? 0 : i)); if (s.some(q => busy.has(q))) continue; s.forEach(q => this.near(q).forEach(z => busy.add(z))); ships.push(s); done = true; }
        if (!done) { ok = false; break; }
      }
      if (ok) return ships;
    }
  },
  near(s) { const o = []; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const r = (s / 10 | 0) + y, q = s % 10 + x; if (r >= 0 && r < 10 && q >= 0 && q < 10) o.push(r * 10 + q); } return o; },
  solve(c) {
    const F = { a: this.fleet(c, 'a', c.V.a.f || 0), b: this.fleet(c, 'b', c.V.b.f || 0) }, st = { F, shot: { a: new Set(), b: new Set() }, auto: { a: new Set(), b: new Set() }, last: {} };
    if (!c.V.a.ok || !c.V.b.ok) return st;
    return play(c, st, (s, p, m) => {
      const e = opp(p), ship = s.F[e].find(x => x.includes(m)); s.shot[e].add(m); s.last[e] = m; if (!ship) return e;
      if (ship.every(q => s.shot[e].has(q))) ship.forEach(q => this.near(q).forEach(z => { if (!s.shot[e].has(z)) s.auto[e].add(z); }));
      if (s.F[e].every(x => x.every(q => s.shot[e].has(q)))) { s.win = p; return null; } return p;
    });
  },
  board(z, p, own, live) {
    const all = z.F[p].flat();
    return `<div class="grid" style="gap:2px;grid-template-columns:repeat(10,1fr);${own ? 'max-width:260px' : ''}">${range(100).map(s => { const ship = all.includes(s), sh = z.shot[p].has(s), sunk = sh && ship && z.F[p].find(x => x.includes(s)).every(q => z.shot[p].has(q)); const cl = (sh && ship ? (sunk ? 'x' : 'b') : own && ship || z.win && ship ? 'a' : '') + (z.last[p] === s ? ' hi' : ''), tx = sh ? (ship ? '✕' : '•') : z.auto[p].has(s) ? '•' : ''; return live && !sh && !z.auto[p].has(s) ? `<button data-a="m" data-v="${s}" aria-label="${'АБВГДЕЖЗИК'[s % 10]}${(s / 10 | 0) + 1}"></button>` : `<i class="${cl}" style="border-radius:3px">${tx}</i>`; }).join('')}</div>`;
  },
  view(c) {
    const z = this.solve(c);
    if (!c.V.a.ok || !c.V.b.ok) return { st: 'Расставь корабли', html: this.board(z, c.me, true) + (c.mine.ok ? wait(c) : `<div class="row">${btn('mix', '', 'Переставить', 'q')}${btn('ok', '', 'Готово')}</div>`) };
    return { over: !!z.win, st: duel(c, z), html: `<p class="dim">Поле: ${NAMES[c.op]}</p>${this.board(z, c.op, false, z.turn === c.me)}<p class="dim">Твоё поле</p>${this.board(z, c.me, true)}` };
  },
  act(c, a, v) { if (a === 'mix' && !c.mine.ok) c.set({ f: Math.floor(Math.random() * 1e9) }); if (a === 'ok') c.set({ ok: 1, f: c.mine.f || 0 }); if (a === 'm') { const z = this.solve(c); if (z.turn === c.me && !z.shot[c.op].has(+v)) c.push(+v); } } });

const L3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const line3 = b => { for (const l of L3) if (b[l[0]] && b[l[0]] !== 'd' && l.every(i => b[i] === b[l[0]])) return b[l[0]]; return null; };
const MARK = { a: '✕', b: '◯' };
vs({ id: 'super', name: 'Супер-крестики', pic: '❌⭕', c: '#ffcf5c', short: 'Девять полей в одном',
  how: 'Девять маленьких полей складываются в большое. Клетка, куда ты ставишь знак, решает, в каком поле ходит соперник. Выиграй три маленьких поля в ряд. Если нужное поле закончено, ходить можно в любое.',
  solve(c) { return play(c, { b: Array(81).fill(null), big: Array(9).fill(null), go: -1 }, (s, p, m) => { const k = m / 9 | 0; s.b[m] = p; s.last = m; const sub = s.b.slice(k * 9, k * 9 + 9); s.big[k] = line3(sub) || (sub.every(Boolean) ? 'd' : null); s.go = s.big[m % 9] ? -1 : m % 9; s.win = line3(s.big) || (s.big.every(Boolean) ? 'd' : null); return s.win ? null : opp(p); }); },
  ok(z, m) { const k = m / 9 | 0; return !z.b[m] && !z.big[k] && (z.go < 0 || z.go === k); },
  view(c) {
    const z = this.solve(c);
    return { over: !!z.win, st: duel(c, z), html: `<div class="grid" style="gap:8px;grid-template-columns:repeat(3,1fr)">${range(9).map(k => z.big[k] && z.big[k] !== 'd' ? `<i class="${z.big[k]}" style="font-size:80px">${MARK[z.big[k]]}</i>` : `<div class="grid" style="gap:2px;grid-template-columns:repeat(3,1fr);padding:4px;border-radius:8px;background:${!z.win && (z.go < 0 || z.go === k) && !z.big[k] ? '#fff' : '#0d3a38'}">${range(9).map(i => { const m = k * 9 + i, p = z.b[m]; return `<button data-a="m" data-v="${m}" class="${p || ''}${z.last === m ? ' hi' : ''}" aria-label="Поле ${k + 1}, клетка ${i + 1}"${z.turn === c.me && this.ok(z, m) ? '' : ' disabled'}>${p ? MARK[p] : ''}</button>`; }).join('')}</div>`).join('')}</div><p class="dim">${NAMES.a}: ✕, ${NAMES.b}: ◯. Белая рамка: куда можно ходить</p>` };
  },
  act(c, a, v) { const z = this.solve(c); if (a === 'm' && z.turn === c.me && this.ok(z, +v)) c.push(+v); } });

vs({ id: 'ischez', name: 'Исчезающие крестики', pic: '👻❌', c: '#d7b8ff', short: 'Знаков всегда только три',
  how: 'Обычные крестики-нолики, но у каждого на поле не больше трёх знаков. Ставишь четвёртый, и самый старый исчезает. Он бледнеет заранее. Ничьей не бывает!',
  solve(c) { return play(c, { q: { a: [], b: [] } }, (s, p, m) => { s.q[p].push(m); if (s.q[p].length > 3) s.q[p].shift(); const b = range(9).map(i => (s.q.a.includes(i) ? 'a' : s.q.b.includes(i) ? 'b' : null)); s.win = line3(b); return s.win ? null : opp(p); }); },
  view(c) { const z = this.solve(c); return { over: !!z.win, st: duel(c, z), html: `<div class="grid" style="gap:8px;max-width:380px;grid-template-columns:repeat(3,1fr)">${range(9).map(i => { const p = z.q.a.includes(i) ? 'a' : z.q.b.includes(i) ? 'b' : ''; return `<button data-a="m" data-v="${i}" class="${p}" style="font-size:64px;${p && !z.win && z.turn === p && z.q[p].length === 3 && z.q[p][0] === i ? 'opacity:.4' : ''}" aria-label="Клетка ${i + 1}"${!p && z.turn === c.me ? '' : ' disabled'}>${p ? MARK[p] : ''}</button>`; }).join('')}</div>` }; },
  act(c, a, v) { const z = this.solve(c); if (a === 'm' && z.turn === c.me && ![...z.q.a, ...z.q.b].includes(+v)) c.push(+v); } });

vs({ id: 'tochki', name: 'Точки и квадраты', pic: '🔲✨', c: '#a8e6a1', short: 'Замкни квадрат и ходи ещё',
  how: 'По очереди проводите линии между точками. Кто замыкает квадрат, забирает его и ходит ещё раз. Побеждает тот, у кого больше квадратов.',
  N: 5,
  // линии: 0..29 горизонтальные (6 рядов по 5), 30..59 вертикальные (5 рядов по 6)
  sides(k) { const r = k / 5 | 0, q = k % 5; return [r * 5 + q, (r + 1) * 5 + q, 30 + r * 6 + q, 30 + r * 6 + q + 1]; },
  solve(c) { return play(c, { l: {}, box: Array(25).fill(null), n: { a: 0, b: 0 } }, (s, p, m) => { s.l[m] = p; s.last = m; let got = false; range(25).forEach(k => { if (!s.box[k] && this.sides(k).every(e => s.l[e])) { s.box[k] = p; s.n[p]++; got = true; } }); if (s.box.every(Boolean)) { s.win = s.n.a > s.n.b ? 'a' : 'b'; return null; } return got ? p : opp(p); }); },
  view(c) {
    const z = this.solve(c), C = { a: '#ffcf5c', b: '#ff7a59' }, xy = m => (m < 30 ? [20 + m % 5 * 60, 20 + (m / 5 | 0) * 60, 80 + m % 5 * 60, 20 + (m / 5 | 0) * 60] : [20 + (m - 30) % 6 * 60, 20 + ((m - 30) / 6 | 0) * 60, 20 + (m - 30) % 6 * 60, 80 + ((m - 30) / 6 | 0) * 60]);
    const ln = (m, w, col, x = '') => { const [a, b, d, e] = xy(m); return `<line x1="${a}" y1="${b}" x2="${d}" y2="${e}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${x}/>`; };
    return { over: !!z.win, st: duel(c, z), html: `<p>Даур: ${z.n.a}, Амина: ${z.n.b}</p><svg viewBox="0 0 340 340">${z.box.map((p, k) => (p ? `<rect x="${22 + k % 5 * 60}" y="${22 + (k / 5 | 0) * 60}" width="56" height="56" rx="6" fill="${C[p]}" opacity=".75"/>` : '')).join('')}${range(60).map(m => (z.l[m] ? ln(m, z.last === m ? 10 : 7, z.last === m ? '#fff' : C[z.l[m]]) : ln(m, 4, '#2b6f6b') + (z.turn === c.me ? ln(m, 26, 'transparent', `data-a="m" data-v="${m}" style="cursor:pointer"`) : ''))).join('')}${range(36).map(i => `<circle cx="${20 + i % 6 * 60}" cy="${20 + (i / 6 | 0) * 60}" r="6" fill="#fff" pointer-events="none"/>`).join('')}</svg>` };
  },
  act(c, a, v) { const z = this.solve(c); if (a === 'm' && z.turn === c.me && !z.l[v]) c.push(+v); } });

vs({ id: 'povorot', name: 'Четыре с поворотом', pic: '🔄🔴', c: '#ffb3a7', short: 'Поверни доску, и всё упадёт',
  how: 'Собери четыре своих фишки в ряд. Вместо броска фишки можно повернуть всю доску, и фишки упадут заново. Два поворота подряд запрещены.',
  S: 7,
  four(b) { const S = this.S, w = {}; for (let r = 0; r < S; r++) for (let q = 0; q < S; q++) { const p = b[r * S + q]; if (p) for (const [y, x] of [[0, 1], [1, 0], [1, 1], [1, -1]]) if (range(4).every(i => { const R = r + y * i, Q = q + x * i; return R < S && Q >= 0 && Q < S && b[R * S + Q] === p; })) w[p] = 1; } return w.a && w.b ? 'd' : w.a ? 'a' : w.b ? 'b' : null; },
  turn(b, d) { const S = this.S, n = Array(S * S).fill(null); for (let r = 0; r < S; r++) for (let q = 0; q < S; q++) { const p = b[r * S + q]; if (p) { const [R, Q] = d === 'R' ? [q, S - 1 - r] : [S - 1 - q, r]; n[R * S + Q] = p; } } for (let q = 0; q < S; q++) { const col = range(S).map(r => n[r * S + q]).filter(Boolean); range(S).forEach(r => n[r * S + q] = col[r - (S - col.length)] || null); } return n; },
  solve(c) { const S = this.S; return play(c, { b: Array(S * S).fill(null), rot: false }, (s, p, m) => { if (m === 'L' || m === 'R') { s.b = this.turn(s.b, m); s.rot = true; s.last = -1; } else { for (let r = S - 1; r >= 0; r--) if (!s.b[r * S + m]) { s.b[r * S + m] = p; s.last = r * S + m; break; } s.rot = false; } s.win = this.four(s.b) || (s.b.every(Boolean) ? 'd' : null); return s.win ? null : opp(p); }); },
  view(c) {
    const z = this.solve(c), S = this.S, my = z.turn === c.me;
    return { over: !!z.win, st: duel(c, z), html: `<div class="grid" style="grid-template-columns:repeat(${S},1fr);background:#0d3a38;padding:8px;border-radius:12px">${range(S * S).map(i => `<button data-a="m" data-v="${i % S}" class="${z.b[i] || ''}${z.last === i ? ' hi' : ''}" style="border-radius:50%;${z.b[i] ? '' : 'background:#1f6965'}" aria-label="Столбец ${i % S + 1}"${my && !z.b[i % S] ? '' : ' disabled'}></button>`).join('')}</div>${z.win ? '' : `<div class="row">${btn('m', 'L', '↺ Влево', 'q', !my || z.rot)}${btn('m', 'R', '↻ Вправо', 'q', !my || z.rot)}</div>`}<p class="dim">${NAMES.a}: жёлтые, ${NAMES.b}: коралловые</p>` };
  },
  act(c, a, v) { const z = this.solve(c); if (z.turn !== c.me) return; if (v === 'L' || v === 'R') { if (!z.rot) c.push(v); } else if (!z.b[+v]) c.push(+v); } });

const D6 = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
vs({ id: 'lzhec', name: 'Кости лжеца', pic: '🎲🤥', c: '#ffd6a5', short: 'Блефуй и лови на блефе',
  how: 'У каждого пять костей, чужие не видны. По очереди заявляйте, сколько всего костей с таким числом у вас двоих, каждый раз повышая. Единицы считаются за любое число. Не веришь? Жми «Не верю!». Проигравший спор теряет кость.',
  roll(c, k, p, n) { const r = c.rng('r' + k + p); return range(n).map(() => 1 + Math.floor(r() * 6)).sort(); },
  solve(c) {
    return play(c, { n: { a: 5, b: 5 }, k: 0, bid: null, prev: '' }, (s, p, m) => {
      if (m !== 'x') { s.bid = { ...m, p }; return opp(p); }
      const A = this.roll(c, s.k, 'a', s.n.a), B = this.roll(c, s.k, 'b', s.n.b), cnt = [...A, ...B].filter(x => x === s.bid.f || x === 1).length, loser = cnt >= s.bid.q ? p : s.bid.p;
      s.prev = `<div class="paper"><p><b>${NAMES[s.bid.p]}: «${s.bid.q} × ${D6[s.bid.f]}»</b>. На деле ${cnt}. ${NAMES[loser]} теряет кость.</p><p>Даур: ${A.map(x => D6[x]).join(' ')}</p><p>Амина: ${B.map(x => D6[x]).join(' ')}</p></div>`;
      s.n[loser]--; s.k++; s.bid = null; if (!s.n[loser]) { s.win = opp(loser); return null; } return loser;
    });
  },
  valid: (b, q, f) => !b || q > b.q || q === b.q && f > b.f,
  view(c) {
    const z = this.solve(c), tot = z.n.a + z.n.b, u = c.ui; if (z.win) return { over: true, st: wins(z.win), html: z.prev };
    if (u.k !== z.k + '-' + (z.bid ? z.bid.q + '.' + z.bid.f : '')) { u.k = z.k + '-' + (z.bid ? z.bid.q + '.' + z.bid.f : ''); u.f = z.bid ? z.bid.f : 2; u.q = Math.min(tot, z.bid ? z.bid.q + 1 : 1); }
    const my = z.turn === c.me;
    return { st: turnText(c, z), html: `<p>Кости: Даур ${z.n.a}, Амина ${z.n.b}</p><p class="dim">Твои кости</p><p class="dice">${this.roll(c, z.k, c.me, z.n[c.me]).map(x => D6[x]).join('')}</p>${z.bid ? `<p class="big">${NAMES[z.bid.p]}: ${z.bid.q} × ${D6[z.bid.f]}</p>` : '<p class="dim">Ставок ещё нет</p>'}${my ? `<div class="row">${btn('q', -1, '−', 'q', u.q <= 1)}<span class="big">${u.q} шт.</span>${btn('q', 1, '+', 'q', u.q >= tot)}</div><div class="row">${[2, 3, 4, 5, 6].map(f => `<button data-a="f" data-v="${f}" class="${u.f === f ? '' : 'q'}" style="font-size:30px;padding:0 12px" aria-label="${f}">${D6[f]}</button>`).join('')}</div><div class="row">${btn('bid', '', 'Заявить', '', !this.valid(z.bid, u.q, u.f))}${z.bid ? btn('x', '', 'Не верю!') : ''}</div>` : ''}${z.prev}` };
  },
  act(c, a, v) { const z = this.solve(c), u = c.ui; if (z.turn !== c.me) return; if (a === 'q') u.q += +v; if (a === 'f') u.f = +v; if (a === 'bid' && this.valid(z.bid, u.q, u.f)) return c.push({ q: u.q, f: u.f }); if (a === 'x' && z.bid) return c.push('x'); c.draw(); } });

const AC = { z: ['⚡', 'Зарядить'], s: ['🛡️', 'Щит'], p: ['🔫', 'Выстрел (1)'], m: ['☄️', 'Комета (3)'] };
vs({ id: 'duel', name: 'Дуэль магов', pic: '🪄⚡', c: '#c9d6ff', short: 'Заряд, щит или удар',
  how: 'Ходите одновременно. Заряд даёт энергию. Выстрел тратит 1 и пробивает того, кто заряжает. Щит спасает от выстрела. Комета тратит 3 и пробивает всё, даже щит. Два одинаковых удара гасят друг друга. У каждого три жизни.',
  solve(c) {
    const a = c.V.a.m || [], b = c.V.b.m || [], k = Math.min(a.length, b.length), s = { e: { a: 0, b: 0 }, h: { a: 3, b: 3 }, k, log: [] };
    for (let i = 0; i < k && !s.win; i++) {
      const M = { a: a[i], b: b[i] }; for (const p of 'ab') s.e[p] += M[p] === 'z' ? 1 : M[p] === 'p' ? -1 : M[p] === 'm' ? -3 : 0;
      let hit = ''; for (const p of 'ab') { const y = M[opp(p)]; if (M[p] === 'p' && y === 'z' || M[p] === 'm' && y !== 'm') { s.h[opp(p)]--; hit = NAMES[opp(p)] + ' −1 ❤️'; } }
      s.log.unshift(`<div><span>${AC[M.a][0]}</span><span>${hit || 'без урона'}</span><span>${AC[M.b][0]}</span></div>`);
      if (!s.h.a || !s.h.b) s.win = s.h.a ? 'a' : 'b';
    }
    return s;
  },
  view(c) {
    const z = this.solve(c), side = p => `<div><p><b>${NAMES[p]}</b></p><p>${'❤️'.repeat(z.h[p])}</p><p>${'⚡'.repeat(z.e[p]) || '<span class="dim">нет энергии</span>'}</p></div>`;
    const me = (c.mine.m || []).length > z.k;
    return { over: !!z.win, st: z.win ? wins(z.win) : `Раунд ${z.k + 1}`, html: `<div class="ends">${side('a')}${side('b')}</div>${z.win ? '' : me ? wait(c) : `<div class="row">${Object.entries(AC).map(([k, [i, t]]) => btn('m', k, i + ' ' + t, '', z.e[c.me] < (k === 'p' ? 1 : k === 'm' ? 3 : 0))).join('')}</div>`}<div class="list">${z.log.slice(0, 7).join('')}</div>` };
  },
  act(c, a, v) { const z = this.solve(c); if (a === 'm' && !z.win && (c.mine.m || []).length === z.k && z.e[c.me] >= (v === 'p' ? 1 : v === 'm' ? 3 : 0)) c.push(v); } });

const FACTS = [['Высота Эйфелевой башни, м', 330], ['Сколько костей у взрослого человека', 206], ['Год полёта Гагарина', 1961], ['Сколько клавиш у пианино', 88], ['Среднее расстояние до Луны, тысяч км', 384], ['Год гибели «Титаника»', 1912], ['Площадь Казахстана, тысяч км²', 2725], ['Высота Эвереста, м', 8849], ['Сколько сердец у осьминога', 3], ['Год выхода первого iPhone', 2007], ['Сколько зубов у взрослой собаки', 42], ['Сколько стран в ООН', 193], ['Сколько минут в неделе', 10080], ['Год выхода первой книги о Гарри Поттере', 1997], ['Глубина Байкала, м', 1642], ['Год основания Google', 1998], ['Год высадки людей на Луну', 1969], ['Высота Бурдж-Халифа, м', 828], ['Год падения Берлинской стены', 1989], ['Длина марафона, м', 42195], ['Температура поверхности Солнца, °C', 5500], ['Год выхода первого «Шрека»', 2001]];
vs({ id: 'blizhe', name: 'Кто ближе', pic: '🎯🔢', c: '#fff0b3', short: 'Угадай число точнее',
  how: 'Восемь вопросов с числовым ответом. Пишете одновременно, очко получает тот, кто ближе. Не гуглить!',
  view(c) {
    const q = shuffle(FACTS, c.rng()).slice(0, 8), a = c.V.a.p || [], b = c.V.b.p || [], k = Math.min(a.length, b.length, 8), n = { a: 0, b: 0 };
    const h = range(k).map(i => { const x = Math.abs(a[i] - q[i][1]), y = Math.abs(b[i] - q[i][1]), w = x < y ? 'a' : y < x ? 'b' : ''; if (w) n[w]++; else { n.a++; n.b++; } return `<div style="display:block">${q[i][0]}: <b>${q[i][1]}</b><br>Даур: ${+a[i]}${w !== 'b' ? ' ✅' : ''}, Амина: ${+b[i]}${w !== 'a' ? ' ✅' : ''}</div>`; }).reverse().join('');
    const list = `<div class="list">${h}</div>`, sc = `Даур ${n.a} : ${n.b} Амина`;
    if (k === 8) return { over: true, st: `${wins(n.a > n.b ? 'a' : n.b > n.a ? 'b' : 'd')} ${sc}`, html: list };
    return { st: sc, html: ((c.mine.p || []).length > k ? wait(c) : `<p class="big">${q[k][0]}</p>${form('p', 'nq' + k, 'Ответить', 'Число', 'number', 9)}`) + list };
  },
  act(c, a, v) { const p = c.mine.p || []; if (a === 'p' && Number.isFinite(+v) && p.length <= (c.their.p || []).length) c.set({ p: [...p, +v] }); } });

const FC = [['#ff6b5c', '♥'], ['#ffd84d', '★'], ['#6fb1ff', '♦'], ['#7ed68a', '♣'], ['#c79bff', '●'], ['#fff6e3', '▲']];
vs({ id: 'zahvat', name: 'Захват цветом', pic: '🎨🏰', c: '#ffc2e0', short: 'Перекрашивай и поглощай',
  how: 'Твоя земля начинается из угла. Выбирай цвет: вся твоя земля перекрасится и поглотит соседей этого цвета. Нельзя брать цвет, который сейчас у тебя или у соперника. Побеждает тот, у кого больше клеток.',
  W: 9, H: 10,
  solve(c) {
    const W = this.W, H = this.H, r = c.rng(), b = range(W * H).map(() => Math.floor(r() * 6)), A = (H - 1) * W, B = W - 1; if (b[A] === b[B]) b[B] = (b[A] + 1) % 6;
    const st = { b, own: { a: new Set([A]), b: new Set([B]) } };
    const grow = (p, col) => { const o = st.own[p], q = [...o]; while (q.length) { const s = q.pop(); for (const t of [s >= W ? s - W : -1, s < W * (H - 1) ? s + W : -1, s % W ? s - 1 : -1, s % W < W - 1 ? s + 1 : -1]) if (t >= 0 && !o.has(t) && !st.own[opp(p)].has(t) && st.b[t] === col) { o.add(t); q.push(t); } } };
    grow('a', b[A]); grow('b', b[B]); st.col = { a: b[A], b: b[B] };
    return play(c, st, (s, p, m) => { s.own[p].forEach(x => s.b[x] = m); s.col[p] = m; grow(p, m); const x = s.own.a.size, y = s.own.b.size; if (x + y === W * H || x > W * H / 2 || y > W * H / 2) { s.win = x > y ? 'a' : y > x ? 'b' : 'd'; return null; } return opp(p); });
  },
  view(c) {
    const z = this.solve(c), my = z.turn === c.me;
    return { over: !!z.win, st: duel(c, z), html: `<p>Даур: ${z.own.a.size}, Амина: ${z.own.b.size}. Твой угол ${c.me === 'a' ? 'слева внизу' : 'справа вверху'}</p><div class="grid" style="gap:0;max-width:min(100%,48vh);grid-template-columns:repeat(${this.W},1fr)">${z.b.map((k, i) => `<i style="border-radius:0;background:${FC[k][0]};${z.own.a.has(i) || z.own.b.has(i) ? 'color:#000' : 'color:#0004'}">${z.own.a.has(i) ? 'Д' : z.own.b.has(i) ? 'А' : FC[k][1]}</i>`).join('')}</div>${z.win ? '' : `<div class="row six">${FC.map(([k, s], i) => `<button data-a="m" data-v="${i}" style="background:${k};padding:0" aria-label="Цвет ${s}"${my && i !== z.col.a && i !== z.col.b ? '' : ' disabled'}>${s}</button>`).join('')}</div>`}` };
  },
  act(c, a, v) { const z = this.solve(c); if (a === 'm' && z.turn === c.me && +v !== z.col.a && +v !== z.col.b) c.push(+v); } });

vs({ id: 'reakcia', name: 'Реакция', pic: '⚡👆', c: '#9fe3e0', short: 'Кто быстрее нажмёт',
  how: 'Жди, пока поле станет жёлтым, и сразу жми. Пять попыток у каждого, считается среднее. Нажать раньше времени: штраф 1000 мс. Скорость интернета не влияет, время меряет само устройство.',
  view(c) {
    const m = c.mine.t || [], t = c.their.t || [], avg = x => Math.round(x.reduce((a, b) => a + b, 0) / (x.length || 1)), list = `<div class="list"><div><span>${NAMES[c.me]}</span><span>${m.join(', ') || '–'}</span></div><div><span>${NAMES[c.op]}</span><span>${t.length} из 5</span></div></div>`;
    if (m.length >= 5 && t.length >= 5) { const x = avg(c.V.a.t), y = avg(c.V.b.t); return { over: true, st: wins(x < y ? 'a' : y < x ? 'b' : 'd'), html: `<p class="big">Даур: ${x} мс<br>Амина: ${y} мс</p>` }; }
    if (m.length >= 5) return { st: `Твоё среднее: ${avg(m)} мс`, html: wait(c) + list };
    const s = c.ui.s || 'idle';
    return { st: `Попытка ${m.length + 1} из 5`, html: `<button id="rb" data-a="hit" data-v="" style="width:100%;min-height:260px;border-radius:20px;font-size:28px;background:${s === 'go' ? '#ffcf5c' : s === 'wait' ? '#ff7a59' : '#fff6e3'}">${s === 'go' ? 'ЖМИ!' : s === 'wait' ? 'Жди…' : 'Нажми, чтобы начать'}</button>${list}` };
  },
  // Старт и конец меряем по кадру, а не по таймеру
  act(c) {
    const u = c.ui, s = u.s || 'idle'; if ((c.mine.t || []).length >= 5) return;
    if (s === 'go' && !u.t0) return; if (s === 'idle') { u.t0 = 0; u.s = 'wait'; u.h = setTimeout(() => { u.s = 'go'; render(); requestAnimationFrame(() => u.t0 = performance.now()); }, 1200 + Math.random() * 3000); return c.draw(); }
    clearTimeout(u.h); u.s = 'idle'; c.set({ t: [...(c.mine.t || []), s === 'wait' ? 1000 : Math.max(1, Math.round(performance.now() - (u.t0 || performance.now())))] });
  } });

vs({ id: 'reversi', name: 'Реверси', pic: '⚪⚫', c: '#b9f0d5', short: 'Зажми и перекрась',
  how: 'Поставь фишку так, чтобы зажать чужие между своими: они станут твоими. Доступные ходы отмечены точками. Нет хода, ход переходит. В конце побеждает тот, у кого больше фишек. Береги углы!',
  flips(b, p, s) { if (b[s]) return []; const out = []; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { if (!x && !y) continue; let r = (s >> 3) + y, q = s % 8 + x; const l = []; while (r >= 0 && r < 8 && q >= 0 && q < 8 && b[r * 8 + q] === opp(p)) { l.push(r * 8 + q); r += y; q += x; } if (l.length && r >= 0 && r < 8 && q >= 0 && q < 8 && b[r * 8 + q] === p) out.push(...l); } return out; },
  can(b, p) { return range(64).filter(s => this.flips(b, p, s).length); },
  solve(c) { const b = Array(64).fill(null); b[27] = b[36] = 'b'; b[28] = b[35] = 'a'; return play(c, { b }, (s, p, m) => { for (const x of this.flips(s.b, p, m)) s.b[x] = p; s.b[m] = p; s.last = m; if (this.can(s.b, opp(p)).length) return opp(p); if (this.can(s.b, p).length) return p; const n = k => s.b.filter(x => x === k).length; s.win = n('a') > n('b') ? 'a' : n('b') > n('a') ? 'b' : 'd'; return null; }); },
  view(c) {
    const z = this.solve(c), go = z.turn === c.me ? this.can(z.b, c.me) : [], n = k => z.b.filter(x => x === k).length;
    return { over: !!z.win, st: duel(c, z), html: `<p>Даур (жёлтые): ${n('a')}, Амина (коралловые): ${n('b')}</p><div class="grid" style="gap:3px;background:#0d3a38;padding:6px;border-radius:10px;grid-template-columns:repeat(8,1fr)">${z.b.map((p, i) => `<button data-a="m" data-v="${i}" class="${p || ''}${z.last === i ? ' hi' : ''}" style="${p ? 'border-radius:50%' : 'background:#1f6965;color:#9ff0a8;font-size:14px'}" aria-label="${'abcdefgh'[i % 8]}${8 - (i >> 3)}"${go.includes(i) ? '' : ' disabled'}>${go.includes(i) ? '●' : ''}</button>`).join('')}</div>` };
  },
  act(c, a, v) { const z = this.solve(c); if (a === 'm' && z.turn === c.me && this.flips(z.b, c.me, +v).length) c.push(+v); } });
