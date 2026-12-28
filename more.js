// Вторая порция игр
const nw = g => GAMES.push({ isNew: true, ...g });
const letters = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/[^а-я]/g, '');

// ---------- Вместе ----------
const W5 = 'школа песня книга ветер город птица пчела замок лимон ручка башня весна осень кошка мышка сахар груша арбуз парус лодка доска кухня земля трава берег буква вагон гость дождь жираф зебра канал лампа масло океан пламя рыбак слива театр улица фонтан халат шапка экран ягода банан робот тигр пират фильм'.split(' ').filter(w => w.length === 5);
nw({ co: true, id: 'vordli', name: 'Слово на двоих', pic: '🟩🟨', c: '#a8e6a1', short: 'Угадайте слово из 5 букв',
  how: 'Загадано существительное из пяти букв. Пробуете по очереди, всего шесть попыток. Зелёная буква стоит на своём месте, жёлтая есть в слове, но не там. Каждая попытка напарника тоже подсказка.',
  marks(w, t) { const r = Array(5).fill('x'), left = [...t]; [...w].forEach((x, i) => { if (x === t[i]) { r[i] = 'g'; left[i] = ''; } }); [...w].forEach((x, i) => { const k = left.indexOf(x); if (r[i] !== 'g' && k >= 0) { r[i] = 'y'; left[k] = ''; } }); return r; },
  solve(c) { const t = W5[Math.floor(c.rng()() * W5.length)]; return { t, ...play(c, { l: [] }, (s, p, m) => { s.l.push(m); s.won = m === t; return s.won || s.l.length >= 6 ? null : opp(p); }) }; },
  view(c) {
    const z = this.solve(c), col = { g: '#2e9e4f;color:#fff', y: '#ffcf5c', x: '#0d3a38;color:#fff' }, miss = new Set();
    const rows = range(6).map(i => { const w = z.l[i], k = w && this.marks(w, z.t); return range(5).map(j => { if (w && !z.t.includes(w[j])) miss.add(w[j]); return `<i style="${w ? 'background:' + col[k[j]] : 'background:#1f6965'}">${w ? esc(w[j].toUpperCase()) : ''}</i>`; }).join(''); }).join('');
    return { over: !z.turn, st: z.turn ? turnText(c, z) + `. Попытка ${z.l.length + 1} из 6` : z.won ? 'Угадали вместе!' : `Не вышло. Это «${z.t}»`,
      html: `<div class="grid" style="grid-template-columns:repeat(5,1fr);max-width:300px">${rows}</div>` + (z.turn === c.me ? form('w', 'v5' + z.l.length, 'Проверить', 'Слово из 5 букв', 'text', 5) : '') + (c.ui.e ? '<p>Нужно ровно пять русских букв</p>' : '') + (miss.size && z.turn ? `<p class="dim">Точно нет: ${[...miss].sort().join(' ')}</p>` : '') };
  },
  act(c, a, v) { const w = letters(v); if (a !== 'w' || this.solve(c).turn !== c.me) return; c.ui.e = w.length !== 5; if (c.ui.e) return c.draw(); c.push(w); } });

nw({ co: true, id: 'parochki', name: 'Память на двоих', pic: '🎴🎴', c: '#ffc2e0', short: 'Одну карту ты, вторую второй',
  how: 'Найдите 12 одинаковых пар. Первую карту пары открывает один, вторую другой. Следи за тем, что открывает напарник: возможно, пара к его карте лежала у тебя на глазах. На всё 16 промахов.',
  solve(c) {
    const e = shuffle(EMO, c.rng('e')).slice(0, 12), d = shuffle([...e, ...e], c.rng('d'));
    return { d, ...play(c, { done: new Set(), first: null, last: [], miss: 0 }, (s, p, m) => {
      if (s.first === null) { s.first = m; s.last = []; } else { if (d[m] === d[s.first]) { s.done.add(m); s.done.add(s.first); } else { s.miss++; s.last = [m, s.first]; } s.first = null; }
      s.won = s.done.size === 24; return s.won || s.miss >= 16 ? null : opp(p);
    }) };
  },
  shown(z, i) { return z.done.has(i) || z.first === i || z.last.includes(i); },
  view(c) {
    const z = this.solve(c);
    return { over: !z.turn, st: z.turn ? `${turnText(c, z)}: ${z.first === null ? 'первая карта' : 'найди пару'}` : z.won ? `Все пары найдены! Промахов: ${z.miss}` : 'Промахи кончились',
      html: `<p>Пар: ${z.done.size / 2} из 12. Промахов: ${z.miss} из 16</p><div class="grid" style="grid-template-columns:repeat(4,1fr);max-width:min(380px,50vh)">${z.d.map((x, i) => { const o = this.shown(z, i) || !z.turn; return `<button data-a="m" data-v="${i}" aria-label="Карта ${i + 1}" style="font-size:36px;background:${z.done.has(i) ? '#2e9e4f' : o ? '#fff6e3' : '#ff7a59'}"${z.turn === c.me && !z.done.has(i) && z.first !== i ? '' : ' disabled'}>${o ? x : ''}</button>`; }).join('')}</div>` };
  },
  act(c, a, v) { const z = this.solve(c); if (a === 'm' && z.turn === c.me && !z.done.has(+v) && z.first !== +v) c.push(+v); } });

const SIM = [['#ff6b5c', '♥'], ['#ffd84d', '★'], ['#6fb1ff', '♦'], ['#7ed68a', '♣'], ['#c79bff', '●'], ['#fff6e3', '▲']];
nw({ co: true, id: 'cep', name: 'Цепочка памяти', pic: '🔗🌈', c: '#8fd3ff', short: 'Повтори всё и добавь своё',
  how: 'Один добавляет цвет. Второй повторяет всю цепочку с начала и добавляет ещё один. И так по очереди. Видно только последний добавленный цвет, остальное держите в голове. Какой длины достигнете?',
  solve(c) { return play(c, { s: [] }, (s, p, m) => { if (m === 'x') { s.by = p; return null; } s.s.push(m); return opp(p); }); },
  view(c) {
    const z = this.solve(c), k = (c.ui.t || []).length, L = z.s.length, last = z.s.at(-1), tile = i => `<i style="background:${SIM[i][0]};width:44px;height:44px;border-radius:10px;display:inline-grid;place-items:center;color:#1d1b1a;font-style:normal;margin:3px">${SIM[i][1]}</i>`;
    if (!z.turn) return { over: true, st: `Ваша цепочка: ${L}`, html: `<p class="big">${L >= 14 ? 'Феноменальная память' : L >= 8 ? 'Отличный результат' : 'Попробуйте ещё раз'}</p><p class="dim">Сбой на ходе: ${NAMES[z.by]}</p><div>${z.s.map(tile).join('')}</div>` };
    const my = z.turn === c.me;
    return { st: my ? (k < L ? `Повтори: ${k} из ${L}` : 'Теперь добавь новый цвет') : turnText(c, z), html: (L ? `<p class="dim">Последний добавленный</p>${tile(last)}` : '') + `<div class="grid" style="grid-template-columns:repeat(3,1fr);max-width:330px">${SIM.map(([col, s], i) => `<button data-a="t" data-v="${i}" style="background:${col};font-size:40px" aria-label="Цвет ${s}"${my ? '' : ' disabled'}>${s}</button>`).join('')}</div>` };
  },
  act(c, a, v) { const z = this.solve(c), t = c.ui.t ??= []; if (a !== 't' || z.turn !== c.me) return; if (t.length === z.s.length) { c.ui.t = []; return c.push(+v); } if (z.s[t.length] !== +v) { c.ui.t = []; return c.push('x'); } t.push(+v); c.draw(); } });

nw({ co: true, id: 'sudoku', name: 'Судоку пополам', pic: '🔢🧩', c: '#c9d6ff', short: 'У каждого свои три цифры',
  how: 'Судоку 6 на 6: в каждой строке, столбце и прямоугольнике 2 на 3 цифры от 1 до 6 без повторов. Но один ставит только 1, 2, 3, а другой только 4, 5, 6. Нажми клетку, затем цифру. Пять ошибок на двоих.',
  gen(c) {
    const r = c.rng(), dg = shuffle([1, 2, 3, 4, 5, 6], r), rows = shuffle([0, 1, 2], r).flatMap(b => shuffle([0, 1], r).map(i => b * 2 + i)), cols = shuffle([0, 1], r).flatMap(b => shuffle([0, 1, 2], r).map(i => b * 3 + i));
    const sol = rows.flatMap(R => cols.map(C => dg[(3 * (R % 2) + (R >> 1) + C) % 6])), g = sol.slice();
    const free = (b, s) => { const x = new Set(), R = s / 6 | 0, C = s % 6; for (let i = 0; i < 6; i++) { x.add(b[R * 6 + i]); x.add(b[i * 6 + C]); x.add(b[((R >> 1) * 2 + (i / 3 | 0)) * 6 + (C / 3 | 0) * 3 + i % 3]); } return [1, 2, 3, 4, 5, 6].filter(d => !x.has(d)); };
    const count = b => { let best = -1, o; for (let s = 0; s < 36; s++) if (!b[s]) { const f = free(b, s); if (best < 0 || f.length < o.length) { best = s; o = f; } } if (best < 0) return 1; let n = 0; for (const d of o) { b[best] = d; n += count(b); if (n > 1) break; } b[best] = 0; return n; };
    let left = 22; for (const s of shuffle(range(36), r)) { if (!left) break; const k = g[s]; g[s] = 0; if (count(g.slice()) === 1) left--; else g[s] = k; }
    return { sol, g };
  },
  solve(c) { const z = c.ui.z ??= this.gen(c), put = new Map(); for (const p of 'ab') for (const s of c.V[p].p || []) put.set(s, p); const err = (c.V.a.e || 0) + (c.V.b.e || 0); return { ...z, put, err, won: z.g.every((d, s) => d || put.has(s)), lost: err >= 5 }; },
  view(c) {
    const z = this.solve(c), end = z.won || z.lost, dg = c.me === c.first ? [1, 2, 3] : [4, 5, 6];
    return { over: end, st: z.won ? 'Решено вместе!' : z.lost ? 'Слишком много ошибок' : `Твои цифры: ${dg.join(', ')}. Ошибок: ${z.err} из 5`,
      html: `<div class="grid" style="gap:0;max-width:380px;grid-template-columns:repeat(6,1fr);border:3px solid #1d1b1a">${range(36).map(s => { const p = z.put.get(s), d = z.g[s] || p && z.sol[s] || z.lost && z.sol[s]; return `<button data-a="c" data-v="${s}" aria-label="Клетка ${s + 1}" style="border-radius:0;border:1px solid #0d3a3855;border-right-width:${s % 6 === 2 ? 4 : 1}px;border-bottom-width:${(s / 6 | 0) % 2 && s < 30 ? 4 : 1}px;background:${c.ui.s === s && !end ? '#fff' : p ? (p === 'a' ? '#ffcf5c' : '#ff9d85') : z.g[s] ? '#fff6e3' : '#dff0ea'}"${!d && !end ? '' : ' disabled'}>${d || ''}</button>`; }).join('')}</div>` + (end ? '' : `<div class="row">${dg.map(d => btn('d', d, d, '', c.ui.s === undefined || z.put.has(c.ui.s))).join('')}</div>`) };
  },
  act(c, a, v) { const z = this.solve(c); if (z.won || z.lost) return; if (a === 'c') { c.ui.s = +v; return c.draw(); } const s = c.ui.s; if (a !== 'd' || s === undefined || z.g[s] || z.put.has(s)) return; if (z.sol[s] === +v) { c.ui.s = undefined; c.set({ p: [...(c.mine.p || []), s] }); } else c.set({ e: (c.mine.e || 0) + 1 }); } });

const FILMS = 'Титаник;Король Лев;Шрек;Один дома;Гарри Поттер;Человек-паук;Матрица;Терминатор;Рататуй;В поисках Немо;Холодное сердце;Кунг-фу Панда;Парк юрского периода;Челюсти;Пираты Карибского моря;Чарли и шоколадная фабрика;Мадагаскар;Ледниковый период;Властелин колец;Звёздные войны;Красавица и Чудовище;Золушка;Русалочка;Аладдин;Тачки;Вверх;История игрушек;Корпорация монстров;Охотники за привидениями;Назад в будущее;Маска;Форрест Гамп;Марсианин;Интерстеллар;Голодные игры;Сумерки'.split(';');
nw({ co: true, id: 'emodzi', name: 'Кино из эмодзи', pic: '🎬🍿', c: '#ffd6a5', short: 'Объясни фильм без слов',
  how: 'Один видит название фильма и пишет его только эмодзи с клавиатуры телефона или компьютера. Второй выбирает из шести вариантов. Шесть фильмов, роли меняются.',
  solve(c) { const f = shuffle(FILMS, c.rng()).slice(0, 6); let i = 0, sum = 0; const h = []; for (; i < 6; i++) { const g = i % 2 ? opp(c.first) : c.first, e = at(c.V[g].e, i), a = at(c.V[opp(g)].a, i); if (!e || a === undefined) return { f, i, sum, g, e, h }; if (a === f[i]) sum++; h.unshift(`<div><span>${esc(e)}</span><span>${f[i]} ${a === f[i] ? '✅' : '❌'}</span></div>`); } return { i, sum, h, end: true }; },
  view(c) {
    const z = this.solve(c), h = `<div class="list">${z.h.join('')}</div>`; if (z.end) return { over: true, st: `Угадано ${z.sum} из 6`, html: h };
    const t = z.f[z.i], opts = shuffle([t, ...shuffle(FILMS.filter(x => x !== t), c.rng('o' + z.i)).slice(0, 5)], c.rng('s' + z.i));
    return { st: `Фильм ${z.i + 1} из 6. Угадано: ${z.sum}`, html: (z.g === c.me ? `<p class="big">${t}</p>` + (z.e ? `<p class="dice">${esc(z.e)}</p>` + wait(c) : form('e', 'em' + z.i, 'Показать', 'Только эмодзи', 'text', 40) + (c.ui.e ? '<p>Буквы и цифры нельзя, только эмодзи</p>' : '') + '<p class="dim">На Mac эмодзи открываются так: Control + Command + пробел</p>') : z.e ? `<p class="dice">${esc(z.e)}</p><div class="row">${opts.map(x => btn('a', x, x)).join('')}</div>` : `<p class="dim">${NAMES[c.op]} подбирает эмодзи</p>`) + h };
  },
  act(c, a, v) { const z = this.solve(c); if (z.end) return; if (a === 'e' && z.g === c.me && !z.e) { c.ui.e = /[\p{L}]|\d(?!\uFE0F?\u20E3)/u.test(v); if (c.ui.e) return c.draw(); c.set({ e: { ...c.mine.e, [z.i]: v } }); } if (a === 'a' && z.g !== c.me && z.e) c.set({ a: { ...c.mine.a, [z.i]: v } }); } });

const PX = ['#fff6e3', '#e5402f', '#2b6fe0', '#ffb515'];
nw({ co: true, id: 'kartina', name: 'Картина по памяти', pic: '🖼️🧠', c: '#d7b8ff', short: 'Каждому своя половина',
  how: 'Оба видите узор 12 секунд, потом он исчезает. Один восстанавливает левую половину, другой правую. В конце половины сложатся в одну картину. Узор у вас одинаковый, но смотреть лучше только на свою часть.', tick: true,
  pic6(c) { const r = c.rng('p'); return range(36).map(() => (r() < .4 ? 0 : 1 + Math.floor(r() * 3))); },
  mineCell(c, s) { return (s % 6 < 3) === (c.me === 'a'); },
  grid: (b, tag) => `<div class="grid" style="gap:3px;max-width:320px;grid-template-columns:repeat(6,1fr)">${b.map((k, s) => { const on = tag && tag(s); return `<${on ? `button data-a="c" data-v="${s}" aria-label="Клетка ${s + 1}"` : 'i'} style="border-radius:4px;background:${k < 0 ? '#1f6965' : PX[k]}"></${on ? 'button' : 'i'}>`; }).join('')}</div>`,
  view(c) {
    const p = this.pic6(c), A = c.V.a.d, B = c.V.b.d;
    if (A && B) { const got = p.map((_, s) => (s % 6 < 3 ? A : B)[s]), ok = p.filter((x, s) => x === got[s]).length; return { over: true, st: `Совпало ${ok} из 36`, html: `<p>Оригинал</p>${this.grid(p)}<p>Ваша картина</p>${this.grid(got)}` }; }
    if (c.mine.d) return { st: 'Твоя половина готова', html: wait(c) };
    if (!c.mine.s) return { st: 'Приготовься запоминать', html: `<p>Твоя половина: <b>${c.me === 'a' ? 'левая' : 'правая'}</b></p>${btn('go', '', 'Показать узор на 12 секунд')}` };
    const left = 12 - Math.floor((Date.now() - c.mine.s) / 1000);
    if (left > 0) return { st: `Запоминай: ${left}`, html: this.grid(p) };
    c.ui.b ??= p.map((_, s) => (this.mineCell(c, s) ? 0 : -1));
    return { st: `Восстанови ${c.me === 'a' ? 'левую' : 'правую'} половину`, html: this.grid(c.ui.b, s => this.mineCell(c, s)) + `<div class="row inks">${PX.map((k, j) => `<button data-a="k" data-v="${j}" aria-label="Цвет ${j + 1}" style="background:${k};${(c.ui.k ?? 1) === j ? 'outline:4px solid #fff' : ''}"></button>`).join('')}</div>${btn('done', '', 'Готово')}` };
  },
  act(c, a, v) { if (a === 'go' && !c.mine.s) return c.set({ s: Date.now() }); if (a === 'k') c.ui.k = +v; if (a === 'c' && c.ui.b && this.mineCell(c, +v)) c.ui.b[+v] = c.ui.k ?? 1; if (a === 'done' && c.ui.b && !c.mine.d) return c.set({ d: c.ui.b }); c.draw(); } });

// ---------- Друг против друга ----------
nw({ id: 'koridor', name: 'Коридор', pic: '🧱🏃', c: '#ffcf5c', short: 'Беги сам, строй стены',
  how: 'Доберись до противоположного края раньше соперника. За ход либо шаг на соседнюю клетку, либо стена длиной в две клетки. У каждого шесть стен. Полностью перекрыть путь нельзя. Через стоящего рядом соперника можно перепрыгнуть.',
  S: 7,
  blocked(w, s, t) { const S = this.S, r = s / S | 0, q = s % S, R = t / S | 0, Q = t % S; if (r === R) { const x = Math.min(q, Q); return w.has(`v${r},${x}`) || w.has(`v${r - 1},${x}`); } const y = Math.min(r, R); return w.has(`h${y},${q}`) || w.has(`h${y},${q - 1}`); },
  near(s) { const S = this.S; return [s >= S ? s - S : -1, s < S * (S - 1) ? s + S : -1, s % S ? s - 1 : -1, s % S < S - 1 ? s + 1 : -1].filter(x => x >= 0); },
  goal(p, s) { return (s / this.S | 0) === (p === 'a' ? 0 : this.S - 1); },
  path(w, p, s) { const seen = new Set([s]), q = [s]; while (q.length) { const x = q.shift(); if (this.goal(p, x)) return true; for (const t of this.near(x)) if (!seen.has(t) && !this.blocked(w, x, t)) { seen.add(t); q.push(t); } } return false; },
  steps(z, p) { const e = z.pos[opp(p)], me = z.pos[p], o = []; for (const t of this.near(me)) { if (this.blocked(z.w, me, t)) continue; if (t !== e) { o.push(t); continue; } const j = e + (e - me); if (this.near(e).includes(j) && !this.blocked(z.w, e, j)) o.push(j); else for (const x of this.near(e)) if (x !== me && !this.blocked(z.w, e, x)) o.push(x); } return o; },
  canWall(z, p, k) { const d = k[0], [r, q] = k.slice(1).split(',').map(Number); if (!z.n[p] || z.w.has(k) || z.w.has((d === 'h' ? 'v' : 'h') + r + ',' + q)) return false; if (d === 'h' ? z.w.has(`h${r},${q - 1}`) || z.w.has(`h${r},${q + 1}`) : z.w.has(`v${r - 1},${q}`) || z.w.has(`v${r + 1},${q}`)) return false; const w = new Set(z.w).add(k); return this.path(w, 'a', z.pos.a) && this.path(w, 'b', z.pos.b); },
  solve(c) { const S = this.S; return play(c, { pos: { a: S * (S - 1) + 3, b: 3 }, n: { a: 6, b: 6 }, w: new Map() }, (s, p, m) => { if (typeof m === 'string') { s.w.set(m, p); s.n[p]--; } else { s.pos[p] = m; if (this.goal(p, m)) { s.win = p; return null; } } return opp(p); }); },
  view(c) {
    const z = this.solve(c), S = this.S, my = z.turn === c.me, u = c.ui.mode || 'go', st = my && u === 'go' ? this.steps(z, c.me) : [], C = { a: '#ffcf5c', b: '#ff7a59' }, X = q => 4 + q * 50;
    const ws = my && u !== 'go' ? range((S - 1) ** 2).map(i => u + (i / (S - 1) | 0) + ',' + i % (S - 1)).filter(k => this.canWall(z, c.me, k)) : [];
    const wall = (k, col, x = '') => { const [r, q] = k.slice(1).split(',').map(Number); return k[0] === 'h' ? `<rect x="${X(q)}" y="${X(r + 1) - 6}" width="94" height="8" rx="4" fill="${col}" ${x}/>` : `<rect x="${X(q + 1) - 6}" y="${X(r)}" width="8" height="94" rx="4" fill="${col}" ${x}/>`; };
    return { over: !!z.win, st: duel(c, z), html: `<p>Стены: Даур ${z.n.a}, Амина ${z.n.b}. Тебе ${c.me === 'a' ? 'наверх' : 'вниз'}</p><svg viewBox="0 0 354 354">${range(S * S).map(s => `<rect x="${X(s % S)}" y="${X(s / S | 0)}" width="44" height="44" rx="6" fill="${st.includes(s) ? '#9df0a8' : '#fff6e3'}" ${st.includes(s) ? `data-a="s" data-v="${s}" style="cursor:pointer"` : ''}/>`).join('')}${['a', 'b'].map(p => `<circle cx="${X(z.pos[p] % S) + 22}" cy="${X(z.pos[p] / S | 0) + 22}" r="16" fill="${C[p]}" stroke="#1d1b1a" stroke-width="3" pointer-events="none"/>`).join('')}${[...z.w].map(([k, p]) => wall(k, p === 'a' ? '#b87a00' : '#c23216')).join('')}${ws.map(k => { const [r, q] = k.slice(1).split(',').map(Number); return `<circle cx="${X(q + 1) - 3}" cy="${X(r + 1) - 3}" r="21" fill="transparent" data-a="w" data-v="${k}" style="cursor:pointer"/><rect x="${X(q + 1) - (u === 'h' ? 15 : 6)}" y="${X(r + 1) - (u === 'h' ? 6 : 15)}" width="${u === 'h' ? 24 : 7}" height="${u === 'h' ? 7 : 24}" rx="3" fill="#2e9e4f" pointer-events="none"/>`; }).join('')}</svg>` + (my ? `<div class="row">${[['go', 'Идти'], ['h', 'Стена ─'], ['v', 'Стена │']].map(([k, t]) => btn('mode', k, t, u === k ? '' : 'q', k !== 'go' && !z.n[c.me])).join('')}</div>` : '') };
  },
  act(c, a, v) { const z = this.solve(c); if (z.turn !== c.me) return; if (a === 'mode') { c.ui.mode = v; return c.draw(); } if (a === 's' && this.steps(z, c.me).includes(+v)) c.push(+v); if (a === 'w' && this.canWall(z, c.me, v)) { c.ui.mode = 'go'; c.push(v); } } });

nw({ id: 'kalah', name: 'Калах', pic: '🥜🏺', c: '#e8c9a0', short: 'Древняя игра с камешками',
  how: 'Выбери лунку в своём нижнем ряду: камни разложатся по одному против часовой стрелки. Последний камень попал в твой амбар справа: ходишь ещё раз. Попал в твою пустую лунку: забираешь его и все камни напротив. Побеждает тот, у кого в амбаре больше.',
  solve(c) { return play(c, { b: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0] }, (s, p, m) => { const b = s.b, o = p === 'a' ? 0 : 7, st = o + 6, es = (st + 7) % 14; let i = o + m, n = b[i]; b[i] = 0; while (n) { i = (i + 1) % 14; if (i === es) continue; b[i]++; n--; } s.last = i; if (i >= o && i < st && b[i] === 1 && b[12 - i]) { b[st] += 1 + b[12 - i]; b[i] = b[12 - i] = 0; } const sum = k => b.slice(k, k + 6).reduce((x, y) => x + y, 0); if (!sum(0) || !sum(7)) { b[6] += sum(0); b[13] += sum(7); for (let k = 0; k < 14; k++) if (k !== 6 && k !== 13) b[k] = 0; s.win = b[6] > b[13] ? 'a' : b[13] > b[6] ? 'b' : 'd'; return null; } return i === st ? p : opp(p); }); },
  view(c) {
    const z = this.solve(c), o = c.me === 'a' ? 0 : 7, e = 7 - o, my = z.turn === c.me, pit = (i, k) => `<button data-a="m" data-v="${k}" class="${z.last === i ? 'hi' : ''}" style="border-radius:50%;background:${k < 0 ? '#c98d5a' : '#f1d9b0'}" aria-label="Лунка, камней ${z.b[i]}"${k >= 0 && my && z.b[i] ? '' : ' disabled'}>${z.b[i]}</button>`;
    return { over: !!z.win, st: duel(c, z), html: `<p class="big">${NAMES[c.op]}, в амбаре: ${z.b[e + 6]}</p><div class="grid" style="grid-template-columns:repeat(6,1fr);background:#8b5630;padding:12px;border-radius:24px;row-gap:14px">${range(6).reverse().map(k => pit(e + k, -1)).join('')}${range(6).map(k => pit(o + k, k)).join('')}</div><p class="big">Твой амбар: ${z.b[o + 6]}</p>` };
  },
  act(c, a, v) { const z = this.solve(c); if (a === 'm' && z.turn === c.me && z.b[(c.me === 'a' ? 0 : 7) + +v]) c.push(+v); } });

nw({ id: 'gex', name: 'Мосты', pic: '⬡🌉', c: '#9fe3e0', short: 'Соедини свои берега',
  how: 'По очереди занимайте шестиугольники. Даур строит жёлтый мост от левого края к правому, Амина коралловый от верхнего к нижнему. Ничьей здесь не бывает: кто-то обязательно соединит берега.',
  S: 8,
  solve(c) {
    const S = this.S; return play(c, { b: Array(S * S).fill(null) }, (s, p, m) => {
      s.b[m] = p; s.last = m; const seen = new Set([m]), q = [m]; let x = 0, y = 0;
      while (q.length) { const k = q.pop(), r = k / S | 0, t = k % S, e = p === 'a' ? t : r; if (e === 0) x = 1; if (e === S - 1) y = 1; for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0], [-1, 1], [1, -1]]) { const R = r + dr, C = t + dc, n = R * S + C; if (R >= 0 && R < S && C >= 0 && C < S && s.b[n] === p && !seen.has(n)) { seen.add(n); q.push(n); } } }
      if (x && y) { s.win = p; return null; } return opp(p);
    });
  },
  view(c) {
    const z = this.solve(c), S = this.S, w = 30, h = w / Math.sqrt(3), my = z.turn === c.me, cx = i => 24 + (i % S) * w + (i / S | 0) * w / 2, cy = i => 28 + (i / S | 0) * h * 1.5, hex = (x, y) => range(6).map(k => { const a = Math.PI / 180 * (60 * k - 90); return (x + h * .95 * Math.cos(a)).toFixed(1) + ',' + (y + h * .95 * Math.sin(a)).toFixed(1); }).join(' '), C = { a: '#ffcf5c', b: '#ff7a59' }, X = (S - 1) * w, D = (S - 1) * w / 2, H = (S - 1) * h * 1.5;
    return { over: !!z.win, st: duel(c, z), html: `<svg viewBox="0 0 ${X + D + 48} ${H + 56}" style="max-width:560px"><g stroke-width="7" stroke-linecap="round"><path d="M4 28L${4 + D} ${28 + H}M${44 + X} 28L${44 + X + D} ${28 + H}" stroke="${C.a}"/><path d="M24 5H${24 + X}M${24 + D} ${51 + H}H${24 + D + X}" stroke="${C.b}"/></g>${z.b.map((p, i) => `<polygon points="${hex(cx(i), cy(i))}" fill="${p ? C[p] : '#dff0ea'}" ${z.last === i ? 'stroke="#fff" stroke-width="3"' : ''} ${!p && my ? `data-a="m" data-v="${i}" style="cursor:pointer"` : ''}/>`).join('')}</svg><p class="dim">Ты: ${c.me === 'a' ? 'слева направо, жёлтый' : 'сверху вниз, коралловый'}</p>` };
  },
  act(c, a, v) { const z = this.solve(c); if (a === 'm' && z.turn === c.me && !z.b[+v]) c.push(+v); } });

nw({ id: 'byki', name: 'Быки и коровы', pic: '🐂🐄', c: '#ffb3a7', short: 'Взломай чужое число',
  how: 'Загадай число из четырёх разных цифр. Потом одновременно угадываете числа друг друга. Бык: цифра на своём месте. Корова: цифра есть, но стоит не там. Побеждает тот, кто отгадает за меньшее число попыток.',
  ok: v => /^\d{4}$/.test(v) && new Set(v).size === 4,
  score: (g, s) => { const b = [...g].filter((x, i) => x === s[i]).length; return [b, [...g].filter(x => s.includes(x)).length - b]; },
  view(c) {
    const A = c.V.a, B = c.V.b, err = c.ui.e ? '<p>Нужны четыре разные цифры</p>' : '';
    if (!A.s || !B.s) return { st: 'Загадай число', html: c.mine.s ? `<p class="big">Твоё число: ${esc(c.mine.s)}</p>` + wait(c) : form('s', 'bs', 'Загадать', 'Четыре разные цифры', 'text', 4) + err };
    const ga = A.g || [], gb = B.g || [], k = Math.min(ga.length, gb.length), wa = ga.slice(0, k).includes(B.s), wb = gb.slice(0, k).includes(A.s), end = wa || wb;
    const me = c.mine.g || [], th = c.their.g || [], row = (g, s) => { const [b, q] = this.score(g, s); return `<b style="letter-spacing:4px">${esc(g)}</b> 🐂${b} 🐄${q}`; };
    const list = `<div class="ends"><span>${NAMES[c.me]}</span><span>${NAMES[c.op]}</span></div><div class="list">${range(Math.max(me.length, k)).reverse().map(i => `<div><span>${me[i] ? row(me[i], c.their.s) : ''}</span><span>${i < k ? row(th[i], c.mine.s) : ''}</span></div>`).join('')}</div>`;
    return { over: end, st: end ? wins(wa && wb ? 'd' : wa ? 'a' : 'b') : `Попытка ${k + 1}. Твоё число: ${c.mine.s}`, html: (end ? `<p>Даур: ${esc(A.s)}, Амина: ${esc(B.s)}</p>` : me.length > k ? wait(c) : form('g', 'bg' + k, 'Проверить', 'Твой вариант', 'text', 4) + err) + list };
  },
  act(c, a, v) { c.ui.e = !this.ok(v); if (c.ui.e) return c.draw(); if (a === 's' && !c.mine.s) c.set({ s: v }); if (a === 'g' && c.mine.s && c.their.s && (c.mine.g || []).length <= (c.their.g || []).length) c.set({ g: [...(c.mine.g || []), v] }); } });

nw({ id: 'visel', name: 'Виселица', pic: '🪢🔤', c: '#fff0b3', short: 'Загадай слово второму',
  how: 'Каждый загадывает слово, другой отгадывает его по буквам. Играете одновременно, каждый в своём темпе. Меньше ошибок: победа. Восемь ошибок, и слово не разгадано.',
  stat(w, l) { l = l || []; const bad = l.filter(x => !w.includes(x)).length, won = [...w].every(x => l.includes(x)); return { bad, won, end: won || bad >= 8 }; },
  view(c) {
    const me = c.mine, th = c.their;
    if (!me.w || !th.w) return { st: 'Загадай слово', html: me.w ? `<p class="big">${esc(me.w)}</p>` + wait(c) : form('w', 'vw', 'Загадать', 'Русское слово, 4–12 букв', 'text', 12) + (c.ui.e ? '<p>Одно слово, от 4 до 12 русских букв</p>' : '') };
    const s = this.stat(th.w, me.l), o = this.stat(me.w, th.l), other = `<p class="dim">${NAMES[c.op]}: ошибок ${o.bad} из 8${o.end ? o.won ? ', слово разгадано' : ', слово не разгадано' : ''}</p>`;
    const word = `<p class="dice" style="letter-spacing:6px;font-size:34px;overflow-wrap:anywhere">${[...th.w].map(x => (s.end || (me.l || []).includes(x) ? x.toUpperCase() : '_')).join(' ')}</p>`;
    if (s.end && o.end) return { over: true, st: wins(s.bad < o.bad ? c.me : o.bad < s.bad ? c.op : 'd'), html: `<p>Ошибок: ${NAMES[c.me]} ${s.bad}, ${NAMES[c.op]} ${o.bad}</p><p>Слова: «${esc(th.w)}» и «${esc(me.w)}»</p>` };
    return { st: s.end ? (s.won ? 'Слово разгадано!' : 'Ошибки кончились') : `Ошибок: ${s.bad} из 8`, html: word + (s.end ? wait(c) : `<div class="grid" style="grid-template-columns:repeat(8,1fr);max-width:420px">${[...'абвгдежзийклмнопрстуфхцчшщъыьэюя'].map(x => { const used = (me.l || []).includes(x); return `<button data-a="l" data-v="${x}" style="${used ? 'opacity:.55;background:' + (th.w.includes(x) ? '#2e9e4f' : '#ff7a59') : ''}"${used ? ' disabled' : ''}>${x.toUpperCase()}</button>`; }).join('')}</div>`) + other };
  },
  act(c, a, v) { if (a === 'w' && !c.mine.w) { const w = letters(v); c.ui.e = w.length < 4 || w.length !== v.trim().length; return c.ui.e ? c.draw() : c.set({ w }); } if (a === 'l' && c.their.w && c.mine.w && !this.stat(c.their.w, c.mine.l).end && !(c.mine.l || []).includes(v)) c.set({ l: [...(c.mine.l || []), v] }); } });

nw({ id: 'goroda', name: 'Города', pic: '🏙️🔁', c: '#b9f0d5', short: 'На последнюю букву',
  how: 'Называйте города по очереди. Новый город начинается на последнюю букву предыдущего, а если это Ь, Ъ, Ы или Й, то на предпоследнюю. Повторяться нельзя. Не знаешь, что назвать: сдавайся. Существует ли город, следите сами.',
  tail(w) { const l = [...letters(w)].filter(x => !'ьъый'.includes(x)); return l.at(-1); },
  solve(c) { return play(c, { l: [] }, (s, p, m) => { if (m === '-') { s.win = opp(p); return null; } s.l.push([p, m]); return opp(p); }); },
  view(c) {
    const z = this.solve(c), last = z.l.at(-1), t = last && this.tail(last[1]);
    return { over: !!z.win, st: z.win ? wins(z.win) + ` Городов: ${z.l.length}` : turnText(c, z), html: (z.turn === c.me ? `<p class="big">${t ? `«${esc(last[1])}». Тебе на «${t.toUpperCase()}»` : 'Начни с любого города'}</p>${form('w', 'gw' + z.l.length, 'Назвать', 'Город', 'text', 40)}${c.ui.e ? `<p>${c.ui.e}</p>` : ''}${btn('x', '', 'Сдаюсь', 'q')}` : '') + `<div class="list">${z.l.slice().reverse().map(([p, w]) => `<div><span>${NAMES[p]}</span><b>${esc(w)}</b></div>`).join('')}</div>` };
  },
  act(c, a, v) { const z = this.solve(c); if (z.turn !== c.me) return; if (a === 'x') return c.push('-'); const w = letters(v), t = z.l.length && this.tail(z.l.at(-1)[1]); c.ui.e = w.length < 2 || !this.tail(v) ? 'Напиши город русскими буквами' : t && w[0] !== t ? `Нужен город на «${t.toUpperCase()}»` : z.l.some(x => letters(x[1]) === w) ? 'Такой город уже был' : ''; if (c.ui.e) return c.draw(); c.push(v); } });

nw({ id: 'pravda', name: 'Две правды и ложь', pic: '🤥🕵️', c: '#ffc2e0', short: 'Найди выдумку',
  how: 'Напиши два правдивых факта о себе и одну ложь. Второй увидит их вперемешку и попробует найти выдумку. Чем страннее правда, тем лучше.',
  view(c) {
    const f = c.mine.f || [], t = c.their.f || [], names = ['Первая правда', 'Вторая правда', 'А теперь ложь'];
    if (f.length < 3) return { st: names[f.length], html: form('f', 'pf' + f.length, 'Дальше', names[f.length], 'text', 120) + `<div class="list">${f.map(x => `<div>${esc(x)}</div>`).join('')}</div>` };
    if (t.length < 3) return { st: 'Твои факты готовы', html: wait(c) };
    const ord = p => shuffle([0, 1, 2], c.rng('o' + p)), g = c.mine.g, h = c.their.g;
    const mine = g === undefined ? `<p class="big">Где врёт ${NAMES[c.op]}?</p>${ord(c.op).map(i => `<button data-a="g" data-v="${i}" style="width:100%;min-height:60px;height:auto;padding:10px 18px;border-radius:14px">${esc(t[i])}</button>`).join('')}` : `<p class="big">${g === 2 ? 'Ложь найдена!' : 'Нет, это правда'}</p><p>Ложь: «${esc(t[2])}»</p>`;
    const over = g !== undefined && h !== undefined, w = p => c.V[p].g === 2;
    return { over, st: over ? wins(w('a') === w('b') ? 'd' : w('a') ? 'a' : 'b') : g === undefined ? 'Найди ложь' : 'Ждём ответ', html: mine + (h !== undefined ? `<p class="dim">${NAMES[c.op]} ${h === 2 ? 'угадывает твою ложь' : `верит в ложь, а сомневается тут: «${esc(f[h] || '')}»`}</p>` : g !== undefined ? wait(c) : '') };
  },
  act(c, a, v) { const f = c.mine.f || []; if (a === 'f' && f.length < 3) c.set({ f: [...f, v] }); if (a === 'g' && c.mine.g === undefined && (c.their.f || []).length === 3) c.set({ g: +v }); } });

const LONG = ['электростанция', 'путешественник', 'кинотеатр', 'достопримечательность', 'холодильник', 'государство', 'велосипедист', 'телепортация', 'программирование', 'апельсиновый', 'космонавтика', 'воспоминание', 'представление', 'библиотекарь'];
nw({ id: 'slova', name: 'Слова из слова', pic: '🔠⏳', c: '#ffe08a', short: '90 секунд на фантазию',
  how: 'Из букв длинного слова составь как можно больше существительных, от трёх букв. У каждого 90 секунд, таймер запускаешь сам. Слово, которое есть только у тебя, даёт 2 очка, общее 1 очко. Выдуманные слова вычёркивайте честно: нажми на чужое слово в конце, чтобы оспорить.', tick: true,
  fits(w, L) { const l = [...L]; return [...w].every(x => { const i = l.indexOf(x); if (i < 0) return false; l.splice(i, 1); return true; }); },
  view(c) {
    const L = LONG[Math.floor(c.rng()() * LONG.length)], m = c.mine, t = c.their, left = m.s ? 90 - Math.floor((Date.now() - m.s) / 1000) : 90;
    if (m.s && !m.d && left <= 0) setTimeout(() => { const k = ctx(this); if (k.mine.s && !k.mine.d) k.set({ d: 1 }); });
    const big = `<p class="big" style="overflow-wrap:anywhere">${L.toUpperCase()}</p>`;
    if (m.d && t.d) { const bad = [...(c.V.a.no || []), ...(c.V.b.no || [])], W = p => (c.V[p].w || []).filter(w => !bad.includes(w)), pts = p => W(p).reduce((s, w) => s + (W(opp(p)).includes(w) ? 1 : 2), 0), x = pts('a'), y = pts('b'); return { over: true, st: `${wins(x > y ? 'a' : y > x ? 'b' : 'd')} ${x} : ${y}`, html: big + `<div class="ends" style="align-items:start">${['a', 'b'].map(p => `<div style="flex:1"><p>${NAMES[p]}</p>${(c.V[p].w || []).map(w => (p === c.op ? btn('no', w, esc(w), W(p).includes(w) ? 'q' : '', false) : `<p>${W(p).includes(w) ? esc(w) : '<s>' + esc(w) + '</s>'}</p>`)).join(' ')}</div>`).join('')}</div>` }; }
    if (!m.s) return { st: 'Готовы?', html: '<p>Слово откроется вместе с таймером</p>' + btn('go', '', 'Начать') };
    return { st: m.d || left <= 0 ? 'Время вышло' : `${Math.max(0, left)} с. Слов: ${(m.w || []).length}`, html: big + (m.d ? wait(c) : form('w', 'sw', 'Добавить', 'Слово', 'text', 20) + (c.ui.e ? `<p>${c.ui.e}</p>` : '')) + `<p>${(m.w || []).map(esc).join(', ')}</p>` };
  },
  act(c, a, v, el) {
    const m = c.mine; if (a === 'go' && !m.s) return c.set({ s: Date.now() });
    if (a === 'no' && m.d) { const n = m.no || []; return c.set({ no: n.includes(v) ? n.filter(x => x !== v) : [...n, v] }); }
    if (a !== 'w' || !m.s || m.d) return; if (el) el.value = ''; const w = letters(v), L = LONG[Math.floor(c.rng()() * LONG.length)];
    c.ui.e = w.length < 3 ? 'Минимум три буквы' : w === L ? 'Это само слово' : !this.fits(w, L) ? 'Таких букв не хватает' : (m.w || []).includes(w) ? 'Уже есть' : ''; if (c.ui.e) return c.draw(); c.set({ w: [...(m.w || []), w] });
  } });

nw({ id: 'glaz', name: 'Глаз-алмаз', pic: '👀💎', c: '#ffd6a5', short: 'Найди общий значок быстрее',
  how: 'Перед тобой две карточки, и только один значок есть на обеих. Найди его и нажми. Десять пар на время, ошибка добавляет 3 секунды. У вас одинаковые карточки, побеждает тот, кто пройдёт быстрее.', tick: true,
  card(c, i) { const e = shuffle(EMO, c.rng('k' + i)); return { com: e[0], x: shuffle(e.slice(0, 9), c.rng('a' + i)), y: shuffle([e[0], ...e.slice(9, 17)], c.rng('b' + i)) }; },
  view(c) {
    const m = c.mine, t = c.their, k = m.k || 0, sec = v => (v.t / 1000).toFixed(1);
    if (m.t && t.t) return { over: true, st: wins(c.V.a.t < c.V.b.t ? 'a' : c.V.b.t < c.V.a.t ? 'b' : 'd'), html: `<p class="big">Даур: ${sec(c.V.a)} с<br>Амина: ${sec(c.V.b)} с</p>` };
    if (m.t) return { st: `Твоё время: ${sec(m)} с`, html: wait(c) };
    if (!m.s) return { st: 'Готовы?', html: btn('go', '', 'Начать') };
    const z = this.card(c, k), g = l => `<div class="grid" style="grid-template-columns:repeat(3,1fr);max-width:min(260px,33vh);background:#0d3a38;padding:8px;border-radius:14px">${l.map(e => `<button data-a="p" data-v="${e}" style="font-size:36px;background:#fff6e3">${e}</button>`).join('')}</div>`;
    return { st: `${k + 1} из 10. Время: ${Math.floor((Date.now() - m.s) / 1000 + (m.x || 0) * 3)} с`, html: `<div class="row">${g(z.x)}${g(z.y)}</div>` };
  },
  act(c, a, v) { const m = c.mine, k = m.k || 0; if (a === 'go' && !m.s) return c.set({ s: Date.now() }); if (a !== 'p' || !m.s || m.t) return; if (v !== this.card(c, k).com) return c.set({ x: (m.x || 0) + 1 }); c.set(k === 9 ? { k: 10, t: Math.max(1, Date.now() - m.s + (m.x || 0) * 3000) } : { k: k + 1 }); } });
