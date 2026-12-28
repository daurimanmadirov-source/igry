// Игры, где Даур и Амина решают задачу вместе
const co = g => GAMES.push({ co: true, ...g });
// Ожидание: персонаж второго игрока думает или гуляет в другой игре
const wait = c => `<div class="wt ${c.op}"><svg viewBox="0 0 120 100" aria-hidden="true"><path d="M20 98C4 44 30 12 60 12S116 44 100 98Z"/><circle cx="46" cy="50" r="13" fill="#fff"/><circle cx="74" cy="50" r="13" fill="#fff"/><g class="pup"><circle cx="46" cy="50" r="6"/><circle cx="74" cy="50" r="6"/></g><path d="M50 76H70" stroke="#7a1f1f" stroke-width="5" stroke-linecap="round"/></svg><p>Ждём: ${NAMES[c.op]}<span class="dots"><i>.</i><i>.</i><i>.</i></span></p></div>`;
const at = (o, i) => (o || {})[i];

co({ id: 'telepat', name: 'Телепатия', pic: '🧠⚡', c: '#ffcf5c', short: 'Придите к одному слову',
  how: 'Оба одновременно пишете любое слово. Когда слова открылись, ищите новое, которое связывает оба, и снова пишите. Цель: написать одно и то же. Обсуждать нельзя!',
  view(c) {
    const a = c.V.a.w || [], b = c.V.b.w || [], k = Math.min(a.length, b.length), last = k - 1;
    const won = k && norm(a[last]) === norm(b[last]);
    const hist = range(k).reverse().map(i => `<div><span>${esc(a[i])}</span><span>${esc(b[i])}</span></div>`).join('');
    const me = (c.mine.w || []).length;
    return { over: won, st: won ? `Совпало с ${k}-й попытки!` : k ? `Что связывает «${esc(a[last])}» и «${esc(b[last])}»?` : 'Напиши любое слово',
      html: (won ? '' : me > k ? wait(c) : form('w', 'tw' + me, 'Отправить', 'Одно слово', 'text', 30)) + `<div class="list">${hist}</div>` };
  },
  act(c, a, v) { const w = c.mine.w || []; if (w.length <= (c.their.w || []).length) c.set({ w: [...w, v] }); } });

const SCALES = [['Холодное', 'Горячее'], ['Дёшево', 'Дорого'], ['Скучно', 'Весело'], ['Не страшно', 'Жутко'], ['Бесполезная вещь', 'Незаменимая вещь'], ['Плохой подарок', 'Идеальный подарок'], ['Тихое', 'Громкое'], ['Ужасная суперсила', 'Лучшая суперсила'], ['Невкусно', 'Очень вкусно'], ['Обычное', 'Странное'], ['Легко выучить', 'Невозможно выучить'], ['Плохое место для свидания', 'Идеальное место для свидания'], ['Злодей', 'Герой'], ['Мягкое', 'Твёрдое'], ['Для детей', 'Для взрослых'], ['Недооценено', 'Переоценено'], ['Мелкая неприятность', 'Катастрофа'], ['Немодно', 'Модно']];
co({ id: 'volna', name: 'На одной волне', pic: '📡💭', c: '#8fd3ff', short: 'Подскажи точку на шкале',
  how: 'Один видит секретную точку на шкале и пишет подсказку: предмет или явление, которое по-твоему стоит именно там. Второй ставит ползунок. Шесть раундов, до 4 очков за каждый.',
  view(c) {
    const R = 6, sc = shuffle(SCALES, c.rng('s')), tg = range(R).map(i => 6 + Math.floor(c.rng('t' + i)() * 89));
    const giver = i => (i % 2 ? opp(c.first) : c.first);
    let i = 0, sum = 0, prev = '';
    const pts = d => (d <= 4 ? 4 : d <= 9 ? 3 : d <= 16 ? 2 : d <= 24 ? 1 : 0);
    while (i < R && at(c.V[opp(giver(i))].g, i) !== undefined) {
      const g = +at(c.V[opp(giver(i))].g, i), p = pts(Math.abs(g - tg[i])); sum += p;
      prev = `<p>«${esc(at(c.V[giver(i)].c, i))}»: точка ${tg[i]}, ответ ${g}. <b>+${p}</b></p><div class="scale"><u style="left:${tg[i]}%"></u><s style="left:${g}%"></s></div>`; i++;
    }
    if (i >= R) return { over: true, st: `Итог: ${sum} из ${R * 4}`, html: prev + `<p class="big">${sum >= 19 ? 'Один мозг на двоих' : sum >= 12 ? 'Хорошо настроены' : 'Есть куда настраиваться'}</p>` };
    const [l, r] = sc[i], clue = at(c.V[giver(i)].c, i), gv = giver(i) === c.me, ends = `<div class="ends"><span>${l}</span><span>${r}</span></div>`;
    let h;
    if (gv) h = `<div class="scale"><u style="left:${tg[i]}%"></u></div>${ends}` + (clue ? `<p class="big">«${esc(clue)}»</p>` + wait(c) : form('c', 'vc' + i, 'Отправить', 'Подсказка'));
    else h = clue ? `<p class="big">«${esc(clue)}»</p><div class="scale"></div>${ends}<input type="range" id="vg${i}" min="0" max="100" value="50" aria-label="Место на шкале">${btn('g', i, 'Это здесь')}` : `<div class="scale"></div>${ends}<p class="dim">${NAMES[c.op]} придумывает подсказку</p>`;
    return { st: `Раунд ${i + 1} из ${R}. Очки: ${sum}`, html: h + (prev ? '<p class="dim">Прошлый раунд</p>' + prev : ''), i };
  },
  act(c, a, v) { const { i } = this.view(c); if (a === 'c') c.set({ c: { ...c.mine.c, [i]: v } }); if (a === 'g' && +v === i) c.set({ g: { ...c.mine.g, [i]: +$('vg' + i).value } }); } });

co({ id: 'saper', name: 'Сапёр на двоих', pic: '💣🚩', c: '#a8e6a1', short: 'У каждого половина цифр',
  how: 'Поле общее, но половину цифр видишь только ты, а половину только напарник. Нажми на «?», чтобы попросить цифру: у напарника она подсветится. Нажми на свою цифру, чтобы показать её. Показать можно 15 цифр на двоих. Три ошибки, и всё взорвётся.',
  solve(c) {
    const W = 8, H = 10, N = 12, nb = s => { const o = []; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const r = (s / W | 0) + y, q = s % W + x; if ((x || y) && r >= 0 && r < H && q >= 0 && q < W) o.push(r * W + q); } return o; };
    const start = 4 * W + 3, safe = [start, ...nb(start)], mines = new Set(shuffle(range(W * H).filter(s => !safe.includes(s)), c.rng()).slice(0, N));
    const num = s => nb(s).filter(x => mines.has(x)).length, open = new Set(), hit = new Set();
    const go = s => { if (open.has(s)) return; open.add(s); if (!num(s)) nb(s).forEach(go); };
    for (const s of [start, ...(c.V.a.o || []), ...(c.V.b.o || [])]) mines.has(s) ? hit.add(s) : go(s);
    const fl = new Set(range(W * H).filter(s => (c.V.a.f || []).includes(s) !== (c.V.b.f || []).includes(s)));
    const sh = new Set([...(c.V.a.sh || []), ...(c.V.b.sh || [])]), rq = new Set([...(c.V.a.rq || []), ...(c.V.b.rq || [])]);
    return { W, H, N, mines, num, open, hit, fl, sh, rq, lost: hit.size >= 3, won: open.size === W * H - N };
  },
  view(c) {
    const z = this.solve(c), end = z.lost || z.won;
    const cells = range(z.W * z.H).map(s => {
      const mine = ((s / z.W | 0) + s) % 2 === (c.me === 'a' ? 0 : 1);
      if (z.hit.has(s) || end && z.mines.has(s)) return '<i class="b">💣</i>';
      if (z.open.has(s)) {
        const k = z.num(s); if (!k || end) return `<i class="x">${k || ''}</i>`;
        if (z.sh.has(s)) return `<i class="x" style="color:#ffcf5c">${k}</i>`;
        return `<button class="x${z.rq.has(s) ? ' hi' : ''}" data-a="${mine ? 'sh' : 'rq'}" data-v="${s}" aria-label="${mine ? 'Показать цифру ' + k : 'Попросить цифру'}">${mine ? k : '<span class="dim">?</span>'}</button>`;
      }
      return `<button data-a="t" data-v="${s}" aria-label="Клетка ${s + 1}">${z.fl.has(s) ? '🚩' : ''}</button>`;
    }).join('');
    return { over: end, st: z.lost ? 'Взорвались вместе' : z.won ? 'Поле чистое, вы справились!' : `Жизни: ${3 - z.hit.size}. Флажки: ${[...z.fl].filter(s => !z.open.has(s)).length} из ${z.N}. Показать ещё: ${Math.max(0, 15 - z.sh.size)}`,
      html: `<div class="grid" style="grid-template-columns:repeat(${z.W},1fr)">${cells}</div>` + (end ? '' : `<div class="row">${btn('mode', 0, 'Открывать', c.ui.f ? 'q' : '')}${btn('mode', 1, 'Ставить флажки', c.ui.f ? '' : 'q')}</div>`) };
  },
  act(c, a, v) {
    v = +v; if (a === 'mode') { c.ui.f = v; return c.draw(); }
    const z = this.solve(c); if (z.lost || z.won) return;
    if (a === 'sh') { if (z.sh.size < 15 && z.open.has(v) && !z.sh.has(v)) c.set({ sh: [...(c.mine.sh || []), v] }); return; }
    if (a === 'rq') { if (!z.rq.has(v)) c.set({ rq: [...(c.mine.rq || []), v] }); return; }
    if (c.ui.f) { const f = c.mine.f || []; c.set({ f: f.includes(v) ? f.filter(x => x !== v) : [...f, v] }); }
    else if (!z.fl.has(v)) c.set({ o: [...(c.mine.o || []), v] });
  } });

co({ id: 'labirint', name: 'Слепой лабиринт', pic: '🙈🧭', c: '#d7b8ff', short: 'Один видит, другой идёт',
  how: 'Один видит стены, второй идёт к сыру вслепую. Кто видит, может поставить на карту десять маячков: нажми клетку, и напарник увидит огонёк. Ставь их там, где легко ошибиться. Шесть ударов о стену, и лабиринт победил. В новой партии роли меняются.',
  solve(c) {
    const S = 8, r = c.rng(), D = { u: -S, d: S, l: -1, r: 1 }, ok = (s, k) => !(k === 'u' && s < S || k === 'd' && s >= S * (S - 1) || k === 'l' && s % S === 0 || k === 'r' && s % S === S - 1);
    const link = new Set(), seen = new Set([0]), st = [0], id = (x, y) => Math.min(x, y) + '-' + Math.max(x, y);
    while (st.length) { const s = st.at(-1), o = Object.keys(D).filter(k => ok(s, k) && !seen.has(s + D[k])); if (!o.length) { st.pop(); continue; } const t = s + D[o[Math.floor(r() * o.length)]]; seen.add(t); link.add(id(s, t)); st.push(t); }
    let p = 0, hits = 0; const bumps = new Set(), trail = new Set([0]);
    for (const k of c.V[c.first].m || []) { if (!D[k] || p === S * S - 1 || hits >= 6) break; const t = p + D[k]; if (ok(p, k) && link.has(id(p, t))) { p = t; trail.add(p); } else { hits++; if (ok(p, k)) bumps.add(id(p, t)); } }
    return { S, link, id, p, hits, bumps, trail, won: p === S * S - 1, lost: hits >= 6, lamp: (c.V[opp(c.first)].l || []).slice(0, 10) };
  },
  view(c) {
    const z = this.solve(c), end = z.won || z.lost, walk = c.me === c.first, S = z.S;
    const wall = (s, t) => (walk && !end ? z.bumps.has(z.id(s, t)) : !z.link.has(z.id(s, t)));
    const cells = range(S * S).map(s => { const b = '4px solid #1d1b1a', n = '4px solid transparent'; const G = !walk && !end; return `<${G ? `button data-a="lamp" data-v="${s}" aria-label="Клетка ${s + 1}"` : 'i'} style="border-radius:0;border:0;border-right:${s % S < S - 1 && wall(s, s + 1) ? b : n};border-bottom:${s < S * (S - 1) && wall(s, s + S) ? b : n};background:${z.trail.has(s) ? '#ffe9a8' : '#fff6e3'}">${s === z.p ? '🐹' : s === S * S - 1 ? '🧀' : z.lamp.includes(s) ? '💡' : ''}</${G ? 'button' : 'i'}>`; }).join('');
    const key = (k, l, n, a) => `<button data-a="go" data-v="${k}" data-key="${n}" aria-label="${a}">${l}</button>`;
    return { over: end, st: z.won ? 'Сыр ваш!' : z.lost ? 'Лабиринт победил' : `${walk ? 'Ты идёшь вслепую' : `Ставь маячки, осталось ${10 - z.lamp.length}`}. Ударов: ${z.hits} из 6`,
      html: `<div class="grid" style="gap:0;border:4px solid #1d1b1a;grid-template-columns:repeat(${S},1fr)">${cells}</div>` + (walk && !end ? `<div><div class="row">${key('u', '↑', 'ArrowUp', 'Вверх')}</div><div class="row">${key('l', '←', 'ArrowLeft', 'Влево')}${key('d', '↓', 'ArrowDown', 'Вниз')}${key('r', '→', 'ArrowRight', 'Вправо')}</div></div>` : '') };
  },
  act(c, a, v) { if (a === 'go' && c.me === c.first) c.push(v); const l = c.mine.l || []; if (a === 'lamp' && c.me !== c.first && l.length < 10 && !l.includes(+v)) c.set({ l: [...l, +v] }); } });

const WC = { r: ['красный', '#ff6b5c'], b: ['синий', '#6fb1ff'], y: ['жёлтый', '#ffd84d'], w: ['белый', '#ffffff'] };
const GL = ['Ω', 'Ψ', '★', '☂', '♞', '§', '∞', '☯', '♜', '¶', '☎', '⚓', '♣', '⌘', 'Ж', '☾', '✿', '⚡'];
const BW = ['ЖМИ', 'СТОП', 'ОЙ'], BC = [['красная', '#ff6b5c'], ['синяя', '#6fb1ff'], ['белая', '#ffffff']], BA = ['Нажать один раз', 'Нажать дважды', 'Держать'];
const PW = ['КОТ', 'КИТ', 'КОД', 'КОМ', 'ТОК', 'ТОМ', 'КТО', 'ДОМ'];
co({ id: 'bomba', name: 'Обезвредь бомбу', pic: '🧨⏱️', c: '#ff9d85', short: 'Сапёр и инструкция',
  how: 'У одного бомба, у другого инструкция. Общаетесь по рации: нажимай значки внизу, и напарник сразу их видит. Сапёр передаёт, что видит, эксперт отвечает, что делать. Четыре минуты, три ошибки. В новой партии роли меняются.', tick: true,
  fin(v, c) { const d = v.r === 'ok' ? 4 : v.d || 0; return `<p class="dice">${v.r === 'ok' ? '🎉' : '💥'}</p><div class="list">${['Провода', 'Кнопка', 'Символы', 'Код'].map((x, i) => `<div><span>${x}</span><span>${i < d ? '✅ обезврежено' : i === d ? '💥 рвануло тут' : 'не дошли'}</span></div>`).join('')}</div><p class="big">${v.r === 'ok' ? (v.x ? 'Живы, но на нервах' : 'Чистая работа, ни одной ошибки') : d > 2 ? 'Почти получилось!' : 'Сапёр ошибается трижды, эксперт пьёт валерьянку'}</p><p class="dim">Сапёр: ${NAMES[c.first]}. В новой партии поменяетесь</p>`; },
  // Рация: у каждого свой набор значков для текущего модуля
  radio(c, d) {
    const sap = c.me === c.first, C = { r: '🔴', b: '🔵', y: '🟡', w: '⚪' };
    const set = [sap ? Object.values(C) : ['1', '2', '3', '4'].map(x => 'режь ' + x), sap ? [...BC.map(x => x[0]), ...BW] : BA, GL, sap ? PW : [...'0123456789']][d];
    const line = p => { const s = c.V[p].say; return s && s.d === d ? s.t.map(esc).join(' ') : ''; };
    return `<div class="paper" style="border:4px solid #ffcf5c"><p><b>📻 ${NAMES[c.op]}:</b> <span class="big">${line(c.op) || '…'}</span></p><p class="mine">Ты: ${line(c.me) || '…'}</p><div class="row" style="gap:6px">${set.map(x => `<button data-a="say" data-v="${x}" class="q" style="padding:0 11px">${x}</button>`).join('')}${btn('hush', '', 'Стереть')}</div></div>`;
  },
  gen(c) {
    const r = c.rng(), pick = a => a[Math.floor(r() * a.length)], wires = range(4).map(() => pick(['r', 'b', 'y', 'w']));
    const cut = !wires.includes('r') ? 1 : wires[3] === 'w' ? 3 : wires.filter(x => x === 'b').length > 1 ? wires.lastIndexOf('b') : 0;
    const table = range(9).map(() => Math.floor(r() * 3)), bc = Math.floor(r() * 3), bw = Math.floor(r() * 3);
    const g = shuffle(GL, r), cols = range(3).map(i => shuffle([...g.slice(i * 6, i * 6 + 6)], r)), col = pick(cols), four = shuffle(col, r).slice(0, 4);
    const codes = PW.map(() => String(100 + Math.floor(r() * 900))), pw = Math.floor(r() * 8);
    return { wires, cut, table, bc, bw, cols, four, order: col.filter(x => four.includes(x)), codes, pw };
  },
  view(c) {
    const z = this.gen(c), sap = c.me === c.first, v = c.V[c.first], run = v.s ? 240 - Math.floor((Date.now() - v.s - (sap ? 0 : skew)) / 1000) : 240, left = Math.max(0, run);
    if (sap && v.s && !v.r && left <= 0) setTimeout(() => { const k = ctx(this); if (!k.mine.r) k.set({ r: 'boom' }); });
    const clock = `${left / 60 | 0}:${String(left % 60).padStart(2, '0')}`, d = v.d || 0;
    const st = v.r === 'boom' ? 'Бабах!' : v.r === 'ok' ? `Обезврежено за ${v.t} с!` : `${v.s ? clock : 'Готовы?'}  Ошибок: ${v.x || 0} из 3`;
    if (!v.r && run < -8) return { over: true, st: 'Бабах!', html: this.fin(v, c) }; // сапёр ушёл из игры
    if (v.r) return { over: true, st, html: this.fin(v, c) };
    if (!sap) return { st, html: (v.s ? this.radio(c, d) : '') + `<div class="paper"><p><b>Ты эксперт. Сейчас модуль ${d + 1} из 4</b></p>
      <p><b>1. Провода.</b> Проверяй по порядку, выполни первое подходящее. Нет красных: режь второй. Последний белый: режь последний. Синих больше одного: режь последний из синих. Иначе: режь первый.</p>
      <p><b>2. Кнопка.</b></p>${BC.map((b, i) => `<p>${b[0]}: ${BW.map((w, j) => `«${w}» ${BA[z.table[i * 3 + j]].toLowerCase()}`).join('; ')}</p>`).join('')}
      <p><b>3. Символы.</b> Найди ряд, где есть все четыре. Нажимать в порядке этого ряда.</p>${z.cols.map(k => `<p class="big">${k.join(' ')}</p>`).join('')}
      <p><b>4. Код по слову.</b> ${PW.map((w, i) => `${w}: ${z.codes[i]}`).join(', ')}</p></div>` };
    if (!v.s) return { st, html: `<p>Ты сапёр. Начинай, когда напарник в сети.</p>${btn('start', '', 'Запустить таймер')}` };
    const h = [
      () => `<div class="paper"><p><b>Провода сверху вниз</b></p>${z.wires.map((w, i) => `<button class="wire" data-a="wire" data-v="${i}" style="background:${WC[w][1]};border:2px solid #1d1b1a">${WC[w][0]}</button>`).join('')}</div>`,
      () => `<div class="paper"><p><b>Кнопка: ${BC[z.bc][0]}, надпись «${BW[z.bw]}»</b></p></div><div class="row">${BA.map((x, i) => btn('knob', i, x)).join('')}</div>`,
      () => `<p class="big">Четыре символа, важен порядок</p><div class="row">${z.four.map(g => `<button data-a="sym" data-v="${g}" class="${(v.y || []).includes(g) ? 'q' : ''}" style="font-size:30px;min-height:64px"${(v.y || []).includes(g) ? ' disabled' : ''}>${g}</button>`).join('')}</div>`,
      () => `<p class="big">На экране слово: ${PW[z.pw]}</p>${form('code', 'bc', 'Ввести', 'Код', 'number', 3)}`][d];
    return { st, html: `<p class="dim">Модуль ${d + 1} из 4</p>${h()}${this.radio(c, d)}` };
  },
  act(c, a, v) {
    const z = this.gen(c), m = c.mine, sd = c.V[c.first].d || 0, d = m.d || 0;
    if (a === 'say') { const s = m.say?.d === sd ? m.say.t : []; return c.set({ say: { d: sd, t: [...s, v].slice(-8) } }); }
    if (a === 'hush') return c.set({ say: { d: sd, t: [] } });
    if (c.me !== c.first || m.r) return;
    if (a === 'start') return c.set({ s: Date.now() });
    const good = () => (d === 3 ? c.set({ r: 'ok', t: Math.round((Date.now() - m.s) / 1000) }) : c.set({ d: d + 1 })), bad = () => { const x = (m.x || 0) + 1; c.set({ x, y: [], ...(x >= 3 ? { r: 'boom' } : {}) }); };
    if (a === 'wire' && d === 0) return +v === z.cut ? good() : bad();
    if (a === 'knob' && d === 1) return +v === z.table[z.bc * 3 + z.bw] ? good() : bad();
    if (a === 'sym' && d === 2) { const y = m.y || []; if (z.order[y.length] !== v) return bad(); return y.length === 3 ? good() : c.set({ y: [...y, v] }); }
    if (a === 'code' && d === 3) { if (v === z.codes[z.pw]) good(); else { $('bc').value = ''; bad(); } }
  } });

const WORDS = 'море луна замок ключ волк огонь лёд поезд король яблоко зеркало рыба мост звезда кровь театр песок часы робот пират школа врач корона дракон музыка снег сердце нож остров кофе тень город письмо золото ветер банк маска роза вода камень книга мышь лист кольцо самолёт кит лампа игра хвост план паук шоколад свадьба подушка вулкан сыр тигр шляпа космос пляж карта лес молоко дождь шпион кошка гора сахар бутылка рука танец нос пустыня фонарь якорь облако ведьма суд труба зуб крыша машина лев экран клоун призрак мяч сон суп трава цирк ёлка бабочка рынок океан'.split(' ');
co({ id: 'svyaz', name: 'Связные', pic: '🕵️🔗', c: '#fff0b3', short: 'Одно слово-подсказка на несколько',
  how: 'Найдите вместе 15 слов. Зелёная полоска: это слово должен открыть напарник по твоей подсказке. Чёрная полоска: ловушка, открыл и проиграли. Подсказка: одно слово и число, например «зима 2». У напарника свои метки! На всё 10 подсказок.',
  solve(c) {
    const r = c.rng(), words = shuffle(WORDS, r).slice(0, 25), T = ['gg', 'gg', 'gg', ...Array(5).fill('gn'), ...Array(5).fill('ng'), 'gk', 'kg', 'kk', 'kn', 'nk', ...Array(7).fill('nn')], mix = shuffle(T, r);
    const key = { a: mix.map(x => x[0]), b: mix.map(x => x[1]) }, found = new Set(), no = { a: new Set(), b: new Set() };
    let i = 0, used = 0, lost = false, g, clue, picks;
    for (;; i++) {
      g = i % 2 ? opp(c.first) : c.first; clue = at(c.V[g].t, i); picks = at(c.V[opp(g)].g, i) || [];
      if (!clue) break; if (clue.skip) { if (i > 200) break; continue; }
      let ended = false;
      for (const s of picks) { if (s === -1) { ended = true; break; } const k = key[g][s]; if (k === 'g') found.add(s); else if (k === 'k') { lost = true; break; } else { no[g].add(s); ended = true; break; } }
      if (lost || found.size === 15) break; if (!ended) break; used++; if (used >= 10) { lost = true; break; }
    }
    return { words, key, found, no, i, g, clue, picks, used, lost, won: found.size === 15 };
  },
  view(c) {
    const z = this.solve(c), end = z.lost || z.won, gv = z.g === c.me, my = !end && !gv && z.clue;
    const cells = z.words.map((w, s) => { const k = z.key[c.me][s]; return `<button data-a="pick" data-v="${s}" class="${z.found.has(s) ? 'f' : (k === 'g' ? 'g' : k === 'k' ? 'k' : '') + (z.no[c.op].has(s) ? ' no' : '')}"${my && !z.found.has(s) && !z.no[c.op].has(s) ? '' : ' disabled'}>${w}</button>`; }).join('');
    const left = z.words.filter((_, s) => z.key[c.me][s] === 'g' && !z.found.has(s)).length;
    let h = '';
    if (!end) h = gv ? (z.clue ? `<p>Твоя подсказка: <b>${esc(z.clue.w)}</b></p>` + wait(c) : left ? form('clue', 'sc' + z.i, 'Дать', 'Слово и число, например: зима 2', 'text', 40) : btn('skip', '', 'Мои слова найдены, дальше')) : z.clue ? `<p class="big">«${esc(z.clue.w)}»</p>${z.picks.length ? btn('stop', '', 'Хватит, передать ход') : '<p class="dim">Выбери слово</p>'}` : `<p class="dim">${NAMES[c.op]} придумывает подсказку</p>`;
    return { over: end, st: z.won ? 'Все 15 слов найдены!' : z.lost ? 'Не вышло, попробуйте ещё' : `Найдено ${z.found.size} из 15. Подсказок осталось: ${10 - z.used}`, html: h + `<div class="words">${cells}</div>` };
  },
  act(c, a, v) {
    const z = this.solve(c), gv = z.g === c.me; if (z.won || z.lost) return;
    if (a === 'clue' && gv && !z.clue) c.set({ t: { ...c.mine.t, [z.i]: { w: v } } });
    if (a === 'skip' && gv && !z.clue) c.set({ t: { ...c.mine.t, [z.i]: { w: '', skip: 1 } } });
    if ((a === 'pick' || a === 'stop') && !gv && z.clue) c.set({ g: { ...c.mine.g, [z.i]: [...z.picks, a === 'stop' ? -1 : +v] } });
  } });

co({ id: 'chudik', name: 'Чудик по частям', pic: '🦄🦵', c: '#ffc2e0', short: 'Рисуете, не видя целого',
  how: 'Каждый рисует голову, потом туловище для чужой головы, потом ноги. Чужие части не видно до конца. Две чёрные метки сверху и снизу показывают, где соединить. В конце откроются два существа.',
  part: ['Голова', 'Туловище', 'Ноги'],
  deco(k) { return x => { x.fillStyle = '#1d1b1a'; for (const p of [120, 180]) { if (k > 0) x.fillRect(p - 2, 0, 4, 12); if (k < 2) x.fillRect(p - 2, 188, 4, 12); } }; },
  view(c) {
    const m = c.mine.d || [], t = c.their.d || [], k = m.length;
    if (k === 3 && t.length === 3) return { over: true, st: 'Знакомьтесь!', html: ['a', 'b'].map(p => `<div style="width:min(100%,300px)">${range(3).map(i => `<canvas id="f${p}${i}" width="300" height="200" style="border-radius:0;margin-top:-1px"></canvas>`).join('')}</div>`).join(''),
      after: () => ['a', 'b'].forEach(p => range(3).forEach(i => paint($('f' + p + i), c.V[i === 1 ? opp(p) : p].d[i]))) };
    if (k > t.length || k === 3) return { st: 'Часть готова', html: wait(c) };
    return { st: this.part[k], html: `<div style="width:100%">${padHtml('pd' + k, 300, 200)}</div>${btn('done', '', 'Готово')}`, after: () => pad('pd' + k, c.ui, null, this.deco(k)) };
  },
  act(c, a, v) { if (a === 'ink') c.ui.ink = +v; if (a === 'undo') { c.ui.s?.pop(); c.draw(); } if (a === 'done' && c.ui.s?.length) { const s = c.ui.s; c.ui.s = []; c.set({ d: [...(c.mine.d || []), s] }); } } });

const DRAW = 'Шрек;Бэтмен;Человек-паук;Губка Боб;Пикачу;Дарт Вейдер;Йода;Микки Маус;Винни-Пух;Гринч;Пиноккио;Миньон;Марио;Дракула;Кинг-Конг;Годзилла;Русалочка;Немо;Олаф;Рапунцель;Кот в сапогах;Терминатор;Шерлок Холмс;Белоснежка;Гарри Поттер;Соник;Аладдин;Халк;Багз Банни;Скуби-Ду;Зомби;Единорог;Кактус;Шаурма;Пингвин;Похмелье;Будильник;Динозавр;Качок;Ленивец'.split(';');
co({ id: 'risuy', name: 'Рисуй и угадай', pic: '✏️❓', c: '#ffe08a', short: 'Рисунок виден вживую',
  how: 'Один рисует персонажа или предмет, второй видит рисунок вживую и пишет варианты. Буквы и цифры рисовать нельзя. Шесть слов на двоих, посчитайте, сколько угадаете.',
  solve(c) {
    const words = shuffle(DRAW, c.rng()).slice(0, 6); let i = 0, sum = 0; const hist = [];
    for (; i < 6; i++) { const p = i % 2 ? opp(c.first) : c.first, g = at(c.V[opp(p)].g, i) || [], ok = g.some(x => norm(x) === norm(words[i])); if (!ok && !g.includes('')) return { words, i, sum, p, g, hist }; sum += ok; hist.push(`<div><span>${words[i]}</span><span>${ok ? 'угадано' : 'мимо'}</span></div>`); }
    return { i, sum, hist, end: true };
  },
  view(c) {
    const z = this.solve(c), hist = `<div class="list">${z.hist.join('')}</div>`; if (z.end) return { over: true, st: `Угадано ${z.sum} из 6`, html: `<p class="big">${z.sum > 4 ? 'Лувр уже звонит' : z.sum > 2 ? 'Художник так видит' : 'Это был абстракционизм'}</p>` + hist };
    const w = z.words[z.i], tries = z.g.length ? `<p class="dim">Варианты: ${z.g.map(esc).join(', ')}</p>` : '';
    if (z.p === c.me) return { st: `Нарисуй: ${w}`, html: `<div style="width:100%">${padHtml('dr' + z.i, 400, 300)}</div>${tries}${hist}`, after: () => { if (c.ui.i !== z.i) { c.ui.i = z.i; c.ui.s = c.mine.si === z.i ? c.mine.s : []; } pad('dr' + z.i, c.ui, () => { const k = ctx(this); k.set({ si: z.i, s: c.ui.s }); }); } };
    return { st: `Что это? ${w.replace(/[а-яё]/gi, '_ ')}`, html: `<canvas id="dv" width="400" height="300"></canvas>${form('g', 'dg' + z.i, 'Угадать', 'Твой вариант')}${btn('pass', '', 'Сдаюсь', 'q')}${tries}${hist}`, after: () => paint($('dv'), c.their.si === z.i ? c.their.s : []) };
  },
  act(c, a, v) {
    const z = this.solve(c); if (z.end) return;
    if (a === 'ink') c.ui.ink = +v; if (a === 'undo') { c.ui.s?.pop(); c.set({ si: z.i, s: c.ui.s || [] }); }
    if (z.p !== c.me && (a === 'g' || a === 'pass')) { const i = $('dg' + z.i); if (i) i.value = ''; c.set({ g: { ...c.mine.g, [z.i]: [...z.g, a === 'pass' ? '' : v] } }); }
  } });

const PAIRS = 'Море|Горы;Кошка|Собака;Утро|Ночь;Чай|Кофе;Пицца|Суши;Кино дома|Кинотеатр;Летать|Быть невидимкой;Прошлое|Будущее;Звонок|Сообщение;Лето|Зима;Сладкое|Солёное;Поезд|Самолёт;Комедия|Ужасы;Потерять телефон|Потерять ключи;Большой город|Домик в лесу;Читать мысли|Останавливать время;Танцевать|Петь;Опоздать на час|Прийти на час раньше;Всегда жарко|Всегда холодно;План на день|Как пойдёт;Завтрак|Ужин;Палатка|Отель;Без музыки|Без сериалов;Робот-повар|Робот-уборщик;Дракон|Единорог;Знать всё|Уметь всё'.split(';').map(x => x.split('|'));
co({ id: 'sovpadem', name: 'Совпадём?', pic: '🤝💛', c: '#ffb3a7', short: 'Выберите одно и то же',
  how: 'Двенадцать пар. Выбирайте одновременно и старайтесь совпасть: думай не только о себе, но и о том, что нажмёт второй.',
  view(c) {
    const q = shuffle(PAIRS, c.rng()).slice(0, 12), a = c.V.a.p || [], b = c.V.b.p || [], k = Math.min(a.length, b.length, 12), s = range(k).filter(i => a[i] === b[i]).length;
    const hist = `<div class="list">${range(k).reverse().map(i => `<div><span>Даур: ${q[i][a[i]]}</span><span>${a[i] === b[i] ? '💛' : '≠'}</span><span>Амина: ${q[i][b[i]]}</span></div>`).join('')}</div>`;
    if (k === 12) return { over: true, st: `Совпали ${s} раз из 12`, html: hist };
    return { st: `${k + 1} из 12. Совпадений: ${s}`, html: ((c.mine.p || []).length > k ? wait(c) : `<div class="row">${q[k].map((x, i) => btn('p', i, x)).join('')}</div>`) + hist };
  },
  act(c, a, v) { const p = c.mine.p || []; if (a === 'p' && p.length <= (c.their.p || []).length) c.set({ p: [...p, +v] }); } });

const KNOW = [['Чего боишься больше?', 'Высоты', 'Пауков', 'Темноты', 'Опоздать'], ['Идеальный выходной?', 'Диван', 'Прогулка', 'Друзья', 'Поездка'], ['Нашлись деньги на улице. Что дальше?', 'Потратить', 'Отложить', 'Искать хозяина', 'Угостить кого-то'], ['Что раздражает сильнее?', 'Чавканье', 'Опоздания', 'Очередь', 'Медленный интернет'], ['Что спасать первым из дома?', 'Телефон', 'Документы', 'Фотографии', 'Еду'], ['Какая суперсила?', 'Полёт', 'Телепорт', 'Чтение мыслей', 'Невидимость'], ['Плохое настроение. Что поможет?', 'Еда', 'Сон', 'Музыка', 'Разговор'], ['Кем быть в фильме?', 'Герой', 'Злодей', 'Смешной друг', 'Режиссёр'], ['Что выбрать на ужин?', 'Мясо', 'Паста', 'Суп', 'Десерт'], ['Как провести отпуск?', 'Пляж', 'Горы', 'Город', 'Дома'], ['Что сложнее?', 'Рано встать', 'Промолчать', 'Ждать', 'Выбрать фильм'], ['Лучший подарок?', 'Сюрприз', 'То, что просили', 'Впечатление', 'Деньги']];
co({ id: 'znayu', name: 'Угадай меня', pic: '🔍😏', c: '#b9f0d5', short: 'Насколько вы друг друга знаете',
  how: 'Восемь вопросов. На каждый сначала отвечаешь за себя, потом угадываешь ответ второго. Каждый идёт в своём темпе, результат откроется в конце.',
  view(c) {
    const q = shuffle(KNOW, c.rng()).slice(0, 8), m = c.mine.p || [], t = c.their.p || [], k = m.length;
    if (k >= 16 && t.length >= 16) {
      const sc = (x, y) => range(8).filter(i => x[i * 2 + 1] === y[i * 2]).length, A = c.V.a.p, B = c.V.b.p;
      return { over: true, st: `Вместе ${sc(A, B) + sc(B, A)} из 16`, html: `<p>Даур угадывает ${sc(A, B)} из 8, Амина угадывает ${sc(B, A)} из 8</p><div class="list">${q.map((x, i) => `<div style="display:block"><b>${x[0]}</b><br>Даур: ${x[1 + A[i * 2]]} ${B[i * 2 + 1] === A[i * 2] ? '✅' : '❌'}<br>Амина: ${x[1 + B[i * 2]]} ${A[i * 2 + 1] === B[i * 2] ? '✅' : '❌'}</div>`).join('')}</div>` };
    }
    if (k >= 16) return { st: 'Твои ответы готовы', html: wait(c) + `<p>${t.length / 2 | 0} из 8</p>` };
    const x = q[k / 2 | 0];
    return { st: `Вопрос ${(k / 2 | 0) + 1} из 8`, html: `<p class="big">${x[0]}</p><p class="dim">${k % 2 ? 'А что ответит ' + NAMES[c.op] + '?' : 'Ответь за себя'}</p><div class="row">${x.slice(1).map((y, i) => btn('p', i, y, k % 2 ? 'q' : '')).join('')}</div>` };
  },
  act(c, a, v) { const p = c.mine.p || []; if (a === 'p' && p.length < 16) c.set({ p: [...p, +v] }); } });

const OPEN = ['В холодильнике кто-то тихо запел.', 'Кот пришёл домой в чужих ботинках.', 'Лифт остановился на этаже, которого нет.', 'Бабушка выиграла ракету в лотерею.', 'Утром все голуби города ушли в отпуск.', 'На свидание пришли трое, и один был верблюд.', 'Пельмень открыл глаза и попросил адвоката.'];
co({ id: 'istoria', name: 'История вслепую', pic: '📜🤪', c: '#e8d5ff', short: 'Видно только хвост фразы',
  how: 'Пишете историю по очереди, но видите только последние три слова напарника. Через восемь фраз откроется вся история. ',
  step(st, p, m) { st.l.push([p, m]); return st.l.length >= 8 ? null : opp(p); },
  view(c) {
    const st = play(c, { l: [] }, this.step), o = OPEN[Math.floor(c.rng()() * OPEN.length)];
    if (!st.turn) return { over: true, st: 'Вот что получилось', html: `<div class="paper"><p>${o}</p>${st.l.map(([p, m]) => `<p style="margin-top:8px">${esc(m)} <small>(${NAMES[p]})</small></p>`).join('')}</div>` };
    const last = st.l.at(-1);
    return { st: turnText(c, st) + `. ${st.l.length + 1} из 8`, html: st.turn === c.me ? `<div class="paper">${last ? '… ' + esc(last[1].split(/\s+/).slice(-3).join(' ')) : o}</div>${form('m', 'is' + st.l.length, 'Дальше', 'Продолжи одной фразой', 'text', 160)}` : wait(c) };
  },
  act(c, a, v) { if (play(c, { l: [] }, this.step).turn === c.me) c.push(v); } });

co({ id: 'razum', name: 'Один разум', pic: '🃏🤫', c: '#9fe3e0', short: 'Карты по порядку, молча',
  how: 'У каждого свои числа от 1 до 100. Вместе выложите все карты по возрастанию. Говорить о числах нельзя, только чувствовать момент! Если у второго была карта меньше, теряете жизнь. Шесть уровней, четыре жизни.',
  solve(c) {
    const P = { a: c.V.a.p || [], b: c.V.b.p || [] }, bad = [...P.a, ...P.b].filter(x => x.b).length; let l = 1, hand, top;
    for (; l <= 6; l++) {
      const d = shuffle(range(100).map(x => x + 1), c.rng('l' + l)), pl = [...P.a, ...P.b].filter(x => x.l === l).map(x => x.c); top = Math.max(0, ...pl);
      hand = { a: d.slice(0, l), b: d.slice(l, 2 * l) }; for (const p in hand) hand[p] = hand[p].filter(x => x > top).sort((x, y) => x - y);
      if (hand.a.length + hand.b.length) break;
    }
    return { l, hand, top, bad, lost: bad >= 4, won: l > 6 };
  },
  view(c) {
    const z = this.solve(c), end = z.lost || z.won; if (end) return { over: true, st: z.lost ? `Связь прервалась на уровне ${z.l}` : 'Вы один разум!', html: `<p class="dice">${z.lost ? '💔' : '🧠'}</p><p class="big">${z.won ? (z.bad ? 'Одна голова на двоих' : 'Ни одной ошибки. Это уже подозрительно') : z.l > 4 ? 'Ещё чуть-чуть, и мысли сольются' : z.l > 2 ? 'Сигнал есть, но с помехами' : 'Кто-то из вас думал о еде'}</p><p class="dim">Пройдено уровней: ${z.won ? 6 : z.l - 1} из 6</p>` };
    return { st: `Уровень ${z.l} из 6. Жизни: ${4 - z.bad}`, html: `<p class="dim">На столе</p><p class="dice">${z.top || '–'}</p><p>${NAMES[c.op]}: карт осталось ${z.hand[c.op].length}</p><div class="row">${z.hand[c.me].map((x, i) => btn('p', x, x, i ? 'q' : '', i > 0)).join('') || '<p class="dim">Твои карты кончились</p>'}</div>` };
  },
  act(c, a, v) { const z = this.solve(c), h = z.hand[c.me]; if (z.lost || z.won || h[0] !== +v) return; c.set({ p: [...(c.mine.p || []), { l: z.l, c: +v, b: z.hand[c.op].some(x => x < +v) ? 1 : 0 }] }); } });

co({ id: 'seif', name: 'Сейф', pic: '🔐🧮', c: '#c9d6ff', short: 'Каждому видна половина ответа',
  how: 'Взломайте код из четырёх цифр от 1 до 6, цифры могут повторяться. Пробуете по очереди. После каждой попытки один видит, сколько цифр стоят на своих местах, а другой, сколько верных цифр стоят не там. Свою подсказку можно открыть напарнику, но только три раза за игру. Десять попыток.',
  solve(c) {
    const r = c.rng(), code = range(4).map(() => 1 + Math.floor(r() * 6)).join('');
    const st = play(c, { l: [] }, (s, p, m) => { const ok = [...m].filter((x, i) => x === code[i]).length; let all = 0; for (const d of '123456') all += Math.min(m.split(d).length, code.split(d).length) - 1; s.l.push([p, m, ok, all - ok]); return ok === 4 || s.l.length >= 10 ? null : opp(p); });
    return { ...st, code, won: st.l.at(-1)?.[2] === 4 };
  },
  view(c) {
    const z = this.solve(c), ex = c.me === c.first, end = !z.turn, u = c.ui.c || '';
    const SM = c.mine.sh || [], ST = c.their.sh || [], h = z.l.map(([p, m, ok, mis], i) => `<div><span>${NAMES[p]}</span><b style="letter-spacing:6px">${esc(m)}</b><span>${end ? `${ok} на месте, ${mis} не там` : (ex || ST.includes(i) ? `на месте: ${ok} ` : '') + (!ex || ST.includes(i) ? `не там: ${mis} ` : '') + (SM.includes(i) ? '👁' : SM.length < 3 ? `<button data-a="sh" data-v="${i}" style="min-height:36px;padding:0 10px;font-size:14px">Показать</button>` : '')}</span></div>`).reverse().join('');
    return { over: end, st: end ? (z.won ? 'Сейф открыт!' : `Не вышло. Код был ${z.code}`) : turnText(c, z) + `. Попытка ${z.l.length + 1} из 10`,
      html: (z.turn === c.me ? `<p class="dice">${u.padEnd(4, '·')}</p><div class="row">${[1, 2, 3, 4, 5, 6].map(d => btn('d', d, d, 'q')).join('')}</div><div class="row">${btn('del', '', 'Стереть', 'q')}${btn('go', '', 'Проверить', '', u.length < 4)}</div>` : '') + (end ? '' : `<p class="dim">Ты видишь только цифры ${ex ? 'на своих местах' : 'не на своих местах'}</p>`) + `<div class="list">${h}</div>` };
  },
  act(c, a, v) { const sh = c.mine.sh || []; if (a === 'sh') { if (sh.length < 3 && !sh.includes(+v)) c.set({ sh: [...sh, +v] }); return; } const u = c.ui.c || ''; if (a === 'd' && u.length < 4) c.ui.c = u + v; if (a === 'del') c.ui.c = u.slice(0, -1); if (a === 'go' && u.length === 4 && this.solve(c).turn === c.me) { c.ui.c = ''; return c.push(u); } c.draw(); } });

const EMO = [...'🐶🐱🦊🐻🐼🐸🐵🐔🐧🦉🐺🐴🦄🐝🦋🐌🐞🐢🐍🐙🦀🐠🐬🐳🍎🍐🍋🍌🍉🍇🍓🍒🍍🥝🍅🥕🌽🍄🥐🧀🍕🍩🍪🎂🍭☕🎈🎁🎸🎺🚗🚀🚲⛵🔑🔔💡📷🎩👑💎🌵🌙⭐🔥🌈'];
