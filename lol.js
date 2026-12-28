// Раздел «Поржать»
const lol = g => GAMES.push({ fun: true, isNew: true, ...g });
const ready = (c, t = 'Готовы?') => (c.V.a.ok && c.V.b.ok ? null : { st: t, html: c.mine.ok ? wait(c) : btn('ok', '', 'Я в деле') });

// ---------- Бредогенератор ----------
// {вопрос|пример}: слово сразу просим в нужной форме
const TALES = [
  ['Свидание века', 'Вечер. Даур приглашает Амину в ресторан «{название чего-нибудь|Пьяный ёжик}». Официант выносит {какое?|волосатое} блюдо из {кого? чего?|старого носка} и шепчет: «{что можно крикнуть?|Спасайся кто может!}». Амина достаёт из сумки {кого? что?|живого гуся} и начинает {что делать? (не «сделать»)|танцевать лезгинку}. Весь зал аплодирует. Счёт приносит {кто?|лысый дельфин}, а на чай просят {кого? что?|ведро пельменей}.'],
  ['Срочные новости', 'Экстренный выпуск! Сегодня {кто?|бешеный пылесос} сбегает из зоопарка и требует {кого? что?|мешок картошки}. Полиция бессильна, на помощь идут Даур и Амина. Даур вооружается {кем? чем?|розовым ершиком}, Амина громко кричит: «{что можно крикнуть?|Кто съел мой йогурт?}». Преступник начинает {что делать? (не «сделать»)|рыдать в подушку} и сдаётся. Мэр вручает героям {какой?|липкий} орден и пожизненный запас {кого? чего?|усов}. Погода завтра: дождь из {кого? чего?|бабушек}.'],
  ['Инструкция к отношениям', 'Правило первое: каждое утро дари любимому человеку {кого? что?|варёного рака}. Правило второе: если Амина злится, быстро покажи ей {кого? что?|свой пупок}. Правило третье: если Даур молчит, значит, внутри него {кто?|сонный бегемот}. Ссориться можно только из-за {кого? чего?|тапочек}. Мириться нужно так: взяться за руки и {что делать? (не «сделать»)|мычать}. Секрет крепкой пары: {какая?|чесночная} любовь и {кто? что?|огромный диван}. Волшебная фраза на все случаи: «{что можно крикнуть?|Я не толстый, я пушистый!}».'],
  ['Космическая миссия', 'Ракета «{название чего-нибудь|Бабушкин компот}» стартует! На борту Даур, Амина и {кто?|нервный хомяк}. Вместо топлива в баке {кто? что?|жидкое сало}. На Марсе их встречают {какие?|усатые} инопланетяне и просят научить их {что делать? (не «сделать»)|чесать спину}. Амина меняет скафандр на {кого? что?|ковёр}. Даур случайно садится на {кого? что?|их президента}. Земля слышит последнее сообщение: «{что можно крикнуть?|Мама, забери меня!}».'],
  ['Кулинарное шоу', 'В эфире шоу «{название чего-нибудь|Адская сковородка}»! Даур берёт {кого? что?|килограмм гвоздей} и нежно натирает {кем? чем?|зубной пастой}. Амина добавляет щепотку {кого? чего?|кошачьей шерсти}. Теперь надо три часа {что делать? (не «сделать»)|ругаться на кастрюлю}. Жюри пробует, и у судьи вырастает {кто? что?|второй нос}. Оценка: {какое?|подозрительное} блюдо года! Победители увозят домой {кого? что?|живого повара}.'],
  ['Привидение в квартире', 'Полночь. Из шкафа выходит {кто?|привидение бухгалтера} и просит {кого? что?|тёплые колготки}. Даур прячется под {кого? что?|тазик}, Амина бьёт гостя {кем? чем?|сосиской}. «{что можно крикнуть?|Это не моя ипотека!}», — воет привидение и начинает {что делать? (не «сделать»)|мыть полы}. К утру все дружат, квартира пахнет {кем? чем?|мокрым ёжиком}, а на стене остаётся надпись: «{что можно крикнуть?|Здесь были усы!}».']
];
lol({ id: 'bred', name: 'Бредогенератор', pic: '🤪📖', c: '#ffcf5c', short: 'Слова вслепую, потом история про вас',
  how: 'Каждый вписывает слова по подсказке, не зная, для чего они. Потом слова подставляются в историю про вас двоих. Чем нелепее слова, тем смешнее.',
  tale(c) { const [t, s] = shuffle(this.T || TALES, c.rng())[0], q = []; s.replace(/\{([^|]+)\|([^}]+)\}/g, (_, a, b) => q.push([a, b])); return { t, s, q, my: p => range(q.length).filter(i => (i % 2 === 0) === (p === c.first)) }; },
  view(c) {
    const z = this.tale(c), w = c.mine.w || [], my = z.my(c.me), th = z.my(c.op), tw = c.their.w || [];
    if (w.length >= my.length && tw.length >= th.length) { let i = 0; const val = k => (my.includes(k) ? [c.me, w[my.indexOf(k)]] : [c.op, tw[th.indexOf(k)]]); return { over: true, st: z.t, html: `<div class="paper tale">${esc(z.s).replace(/\{[^}]+\}/g, () => { const [p, x] = val(i++); return `<mark class="${p}">${esc(x)}</mark>`; })}</div><p class="dim">Жёлтым слова Даура, коралловым слова Амины</p>` }; }
    if (w.length >= my.length) return { st: 'Твой бред принят', html: wait(c) };
    const [q, ex] = z.q[my[w.length]];
    return { st: `Слово ${w.length + 1} из ${my.length}`, html: `<p class="huge">${q}</p>${form('w', 'bw' + w.length, 'Дальше', 'Например: ' + ex, 'text', 50)}` };
  },
  act(c, a, v) { const w = c.mine.w || []; if (a === 'w' && w.length < this.tale(c).my(c.me).length) c.set({ w: [...w, v] }); } });

// ---------- Напиши и оцени: общий движок ----------
const RATE = ['😐', '🙂', '😂', '💀'];
const jokes = ({ list, show, ask, max = 90, ...g }) => lol({ ...g, R: 5,
  view(c) {
    const L = shuffle(list, c.rng()).slice(0, this.R), T = p => c.V[p].t || [], S = p => c.V[p].r || []; let i = 0;
    while (i < this.R && S('a')[i] !== undefined && S('b')[i] !== undefined) i++;
    const pts = p => S(opp(p)).slice(0, i).reduce((x, y) => x + y, 0), line = k => `<div class="joke">${show(L[k])}${['a', 'b'].map(p => `<p class="say ${p}"><b>${NAMES[p]}:</b> ${esc(T(p)[k] || '')} <span>${RATE[S(opp(p))[k]] || ''}</span></p>`).join('')}</div>`;
    if (i >= this.R) { const x = pts('a'), y = pts('b'); return { over: true, st: `${wins(x > y ? 'a' : y > x ? 'b' : 'd')} ${x} : ${y}`, html: range(i).map(line).join('') }; }
    const st = `Раунд ${i + 1} из ${this.R}. Даур ${pts('a')} : ${pts('b')} Амина`, prev = i ? '<p class="dim">Прошлый раунд</p>' + line(i - 1) : '';
    if (T(c.me)[i] === undefined) return { st, html: `${show(L[i])}${g.input ? g.input(c, i) : form('t', g.id + i, 'Готово', ask, 'text', max)}${prev}` };
    if (T(c.op)[i] === undefined) return { st, html: `${show(L[i])}<p class="say ${c.me}">${esc(T(c.me)[i])}</p>${wait(c)}` };
    const his = `<p class="say ${c.op} huge">${esc(T(c.op)[i])}</p>`;
    return { st, html: `${show(L[i])}${his}${S(c.me)[i] === undefined ? `<p class="dim">Насколько смешно?</p><div class="row">${RATE.map((e, k) => `<button data-a="r" data-v="${k}" class="q" style="font-size:34px;min-height:64px" aria-label="Оценка ${k}">${e}</button>`).join('')}</div>` : wait(c)}` };
  },
  act(c, a, v) { const t = c.mine.t || [], r = c.mine.r || [], k = Math.min(r.length, (c.their.r || []).length); if (a === 't' && t.length === k) c.set({ t: [...t, v] }); if (a === 'r' && r.length === k && t.length > k && (c.their.t || []).length > k) c.set({ r: [...r, +v] }); } });

jokes({ id: 'mem', name: 'Подпиши мем', pic: '🐸💬', c: '#a8e6a1', short: 'Чья подпись смешнее', ask: 'Твоя подпись',
  how: 'Оба видите одну картинку и придумываете к ней подпись. Потом ставите друг другу оценку: от 😐 до 💀 (умираю со смеху). Пять картинок.',
  list: ['🐱💻🔥', '🐶🚿😱', '🐧🧳✈️', '🦍💅✨', '🐸☕🌧️', '🐔🚗💨', '🦆👑🍞', '🐻🎂😭', '👵🏍️💥', '🐢🏁🏆', '🦙💄📞', '🐹🏋️🥵', '🦉🍕🌙', '🐷🛁🥂', '👽🛒🥒', '🦀💃🔪', '🐴🛋️📺', '🐌💼⏰'], show: x => `<div class="meme">${x}</div>` });
jokes({ id: 'otmazka', name: 'Отмазка года', pic: '🙄🤷', c: '#ffb3a7', short: 'Выкрутись из дикой ситуации', ask: 'Твоя отмазка', max: 120,
  how: 'Вам попадается одна и та же нелепая ситуация. Каждый придумывает лучшую отмазку, потом оцениваете друг друга от 😐 до 💀.',
  list: ['Ты опаздываешь на работу на шесть часов. Что скажешь начальнику?', 'Тебя застали ночью у холодильника с целым тортом.', 'Ты сидишь на чужой свадьбе за главным столом.', 'Соседи спрашивают, почему из квартиры слышно козу.', 'Полиция интересуется, зачем тебе сорок манекенов.', 'Ты случайно отправляешь фото ноги в рабочий чат.', 'Тебя видят в кустах с биноклем и бутербродом.', 'Учительница спрашивает, почему в тетради рецепт плова.', 'Таможня находит в чемодане только майонез.', 'Тебя застают в примерочной с самоваром.', 'Бабушка узнаёт, что её ковёр теперь плащ.', 'Ты спишь в витрине мебельного магазина.', 'Врач спрашивает, как туда попала ложка.', 'Тебя ловят, когда ты разговариваешь с арбузом.', 'Ты приходишь в костюме кота на похороны хомяка.', 'Друг видит, что ты лайкаешь его фото за 2011 год в три часа ночи.'], show: x => `<p class="huge prompt">${x}</p>` });
jokes({ id: 'reklama', name: 'Продай это', pic: '📢🧦', c: '#8fd3ff', short: 'Реклама бесполезных вещей', ask: 'Рекламный слоган', max: 120,
  how: 'Придумай рекламный слоган для абсолютно бесполезной вещи. Оцениваете друг друга от 😐 до 💀. Пять товаров.',
  list: ['Один носок 🧦', 'Сломанный зонт ☂️', 'Бывшая в употреблении зубочистка 🥢', 'Воздух из подъезда 💨', 'Невидимая шапка 🧢', 'Кактус для объятий 🌵', 'Мокрая спичка 🔥', 'Будильник, который шепчет ⏰', 'Дырявая ложка 🥄', 'Квадратное колесо 🛞', 'Шуба для рыбы 🐟', 'Таблетки со вкусом вчерашнего супа 🍲', 'Диета из майонеза 🥫', 'Подушка из кирпича 🧱', 'Курсы молчания по телефону 📵', 'Гантели из зефира 🏋️'], show: x => `<p class="huge prompt">${x}</p>` });

// ---------- Портрет с правками ----------
lol({ id: 'portret', name: 'Портрет с местью', pic: '🖍️👹', c: '#ffc2e0', short: 'Нарисуй второго и получи ответ',
  how: 'Сначала рисуете портреты друг друга. Потом каждый получает свой портрет и «исправляет» его как хочет: усы, корона, третий глаз. В конце смотрите, что вышло.',
  view(c) {
    const m = c.mine, t = c.their, u = c.ui;
    if (m.e && t.e) return { over: true, st: 'Выставка открыта', html: ['a', 'b'].map(p => `<figure class="frame"><canvas id="pp${p}" width="300" height="300"></canvas><figcaption>${NAMES[p]}. Холст, масло, обида</figcaption></figure>`).join(''), after: () => ['a', 'b'].forEach(p => paint($('pp' + p), [...c.V[opp(p)].d, ...c.V[p].e])) };
    if (!m.d) return { st: `Нарисуй портрет: ${NAMES[c.op]}`, html: `<div style="width:min(100%,380px)">${padHtml('pr1', 300, 300)}</div>${btn('done', '', 'Готово')}`, after: () => { u.base = null; pad('pr1', u); } };
    if (!t.d || m.e) return { st: m.e ? 'Исправления внесены' : 'Портрет готов', html: wait(c) };
    return { st: 'Это тебя так видят. Исправь!', html: `<div style="width:min(100%,380px)">${padHtml('pr2', 300, 300)}</div>${btn('done', '', 'Так лучше')}`, after: () => { u.base = t.d; pad('pr2', u); } };
  },
  act(c, a, v) { const u = c.ui; if (a === 'ink') { u.ink = +v; c.draw(); } if (a === 'undo') { u.s?.pop(); c.draw(); } if (a === 'done') { const s = u.s || []; if (!c.mine.d) { if (!s.length) return; u.s = []; c.set({ d: s }); } else if (c.their.d && !c.mine.e) { u.s = []; c.set({ e: s }); } } } });

// ---------- Пьяный карандаш ----------
const WARP = [['Зеркало: всё наоборот', (x, y) => [400 - x, y]], ['Вверх ногами', (x, y) => [x, 300 - y]], ['Трясучка', (x, y) => [x + Math.random() * 30 - 15, y + Math.random() * 30 - 15]], ['Морская качка', (x, y) => [x + 34 * Math.sin(y / 16), y]], ['Всё сплющено', (x, y) => [x, 110 + y / 4]], ['Лево это верх', (x, y) => [y * 4 / 3, x * 3 / 4]], ['Карандаш убегает', (x, y) => [(x + 90) % 400, y]]];
{
  const base = GAMES.find(g => g.id === 'risuy');
  lol({ ...base, co: false, fun: true, isNew: true, id: 'pyan', name: 'Пьяный карандаш', pic: '🥴✏️', c: '#d7b8ff', short: 'Рисуй сломанным карандашом',
    how: 'Как «Рисуй и угадай», только карандаш сошёл с ума: рисует зеркально, трясётся, качается или убегает в сторону. Каждый раунд новая поломка. Второй смотрит на это вживую и угадывает.',
    view(c) {
      const v = base.view.call(this, c), z = base.solve.call(this, c); if (z.end) return v;
      const w = shuffle(WARP, c.rng('w'))[z.i % WARP.length], old = v.after;
      if (z.p === c.me) v.after = () => { c.ui.warp = w[1]; old(); };
      return { ...v, html: `<p class="tag">Поломка: ${w[0]}</p>` + v.html };
    } });
}

// ---------- Комикс ----------
const CAST = ['🐸', '👵', '🤖', '🐔', '🦄', '🧟', '🐷', '👽', '🧛', '🦆', '🐙', '🤡', '🦖', '🧙'], SCENE = [['🌅', '#ffd6a5'], ['🏠', '#fff0b3'], ['🌧️', '#c9d6ff'], ['🔥', '#ffb3a7'], ['🌊', '#8fd3ff'], ['🌙', '#c7b6ff'], ['🎪', '#ffc2e0'], ['🚽', '#dff0ea'], ['🏥', '#ffffff'], ['🚀', '#b9f0d5']];
lol({ id: 'komiks', name: 'Комикс-бред', pic: '💥🗯️', c: '#fff0b3', short: 'Озвучьте героев по очереди',
  how: 'Два случайных героя, шесть кадров. По очереди пишете реплики, каждый за своего героя, а место действия каждый раз внезапно меняется. В конце получите целый комикс.',
  step(s, p, m) { s.l.push([p, m]); return s.l.length >= 6 ? null : opp(p); },
  view(c) {
    const z = play(c, { l: [] }, this.step), h = shuffle(CAST, c.rng('h')), H = { a: h[0], b: h[1] }, sc = shuffle(SCENE, c.rng('s'));
    const cell = (i, p, t) => `<div class="kadr" style="background:${sc[i][1]}"><span class="bub">${t}</span><span class="who1${p === 'b' ? ' r' : ''}">${H[p]}</span><small>${sc[i][0]}</small><span class="who2${p === 'b' ? ' r' : ''}">${H[opp(p)]}</span></div>`;
    if (!z.turn) return { over: true, st: `${H.a} и ${H.b}: полная версия`, html: `<div class="strip">${z.l.map(([p, t], i) => cell(i, p, esc(t))).join('')}</div>` };
    const i = z.l.length, last = z.l.at(-1);
    return { st: `${turnText(c, z)}. Кадр ${i + 1} из 6`, html: `<p>Твой герой: <span style="font-size:34px">${H[c.me]}</span></p><div class="strip">${last ? cell(i - 1, last[0], esc(last[1])) : ''}${cell(i, z.turn, '…')}</div>` + (z.turn === c.me ? form('m', 'kx' + i, 'Сказать', 'Реплика героя', 'text', 80) : wait(c)) };
  },
  act(c, a, v) { if (a === 'm' && play(c, { l: [] }, this.step).turn === c.me) c.push(v); } });

// ---------- Словобомба ----------
const SYL = 'ка ро на ла то ра ко ст ре ли ни по ве ма ло ти ол ар ер ор за до пе ви ша му бу ку'.split(' ');
lol({ id: 'slovobomba', name: 'Словобомба', pic: '💣😱', c: '#ff9d85', short: 'Скинь бомбу, пока не рванула', tick: true,
  how: 'У тебя бомба и слог. Быстро напиши слово с этим слогом, и бомба улетит ко второму. Когда рванёт, никто не знает. У кого рвануло, теряет жизнь. Жизней по три, слова повторять нельзя. За выдуманные слова пусть будет стыдно.',
  solve(c) {
    const st = { h: { a: 3, b: 3 }, k: 0, sum: 0, n: 0, used: [], booms: [] }; if (!c.V.a.ok || !c.V.b.ok) return st;
    const fuse = k => 11000 + c.rng('f' + k)() * 22000; play(c, st, (s, p, m) => { s.n++; if (m === 'x') { s.h[p]--; s.k++; s.sum = 0; s.boom = p; if (!s.h[p]) { s.win = opp(p); return null; } return p; } s.sum += Math.min(60000, +m.t || 0); s.used.push(String(m.w)); s.boom = null; s.last = [p, m.w]; return opp(p); });
    st.fuse = fuse(st.k); st.syl = SYL[Math.floor(c.rng('s' + st.n)() * SYL.length)]; return st;
  },
  view(c) {
    const r = ready(c, 'Бомба ждёт'); if (r) return r; const z = this.solve(c), hp = `<p>Даур ${'❤️'.repeat(z.h.a) || '☠️'} &nbsp; Амина ${'❤️'.repeat(z.h.b) || '☠️'}</p>`;
    if (z.win) return { over: true, st: wins(z.win), html: hp + `<p class="dice">💥</p><p>Слова: ${z.used.map(esc).join(', ')}</p>` };
    const my = z.turn === c.me, u = c.ui; if (u.n !== z.n) { u.n = z.n; u.e = ''; const k = c.n + '.' + z.n + '.', s = String(mem.get(room + 'fuse') || ''); u.t0 = my && s.startsWith(k) ? +s.slice(k.length) : Date.now(); if (my) mem.set(room + 'fuse', k + u.t0); }
    if (my && z.sum + Date.now() - u.t0 > z.fuse && !u.x) { u.x = 1; setTimeout(() => { const k = ctx(this), y = this.solve(k); u.x = 0; if (y.turn === k.me && y.n === z.n) k.push('x'); }); }
    return { st: my ? `Слово со слогом «${z.syl.toUpperCase()}»!` : `Бомба у второго: ${NAMES[c.op]}`, html: hp + (z.boom ? `<p class="tag">БАБАХ! ${NAMES[z.boom]} теряет жизнь</p>` : '') + `<p class="bomb${my ? ' hot' : ''}">💣</p>` + (my ? form('w', 'sb' + z.n, 'Кинуть', 'Слово с «' + z.syl + '»', 'text', 30) : `<p class="huge">${z.syl.toUpperCase()}</p>`) + (u.e && my ? `<p>${u.e}</p>` : '') + (z.last ? `<p class="dim">${NAMES[z.last[0]]}: ${esc(z.last[1])}</p>` : '') };
  },
  act(c, a, v) { if (a === 'ok') return c.set({ ok: 1 }); const z = this.solve(c), w = letters(v); if (a !== 'w' || z.turn !== c.me) return; if (z.sum + Date.now() - c.ui.t0 > z.fuse) return c.push('x'); c.ui.e = w.length < 3 ? 'Минимум три буквы' : !w.includes(z.syl) ? `Нет слога «${z.syl}»` : z.used.includes(w) ? 'Такое слово уже было' : ''; if (c.ui.e) return c.draw(); c.push({ w, t: Date.now() - c.ui.t0 }); } });

// ---------- Пакостники ----------
const PRANK = { flip: ['🙃', 'Перевернуть'], spin: ['🌀', 'Закружить'], tiny: ['🔬', 'Уменьшить'], blur: ['🌫️', 'Туман'], chick: ['🐔', 'Куры'], shake: ['🫨', 'Трясучка'] };
lol({ id: 'pakost', name: 'Пакостники', pic: '😈🐔', c: '#c9d6ff', short: 'Гонка, где можно вредить', tick: true,
  how: 'Найди на поле нужный значок и нажми. Кто первым соберёт 15, тот победил. За каждые три попадания получаешь пакость: перевернуть, закружить, уменьшить, затуманить или потрясти экран второго, а то и выпустить на него кур. Действует пять секунд.',
  N: 15,
  view(c) {
    const r = ready(c, 'Готовим пакости'); if (r) return r;
    const m = c.mine, t = c.their, k = m.k || 0, q = t.k || 0, u = c.ui, N = this.N, P = t.p || []; u.s0 ??= Date.now();
    if (k >= N || q >= N) { const w = k >= N && q >= N ? (m.d === t.d ? 'd' : m.d < t.d ? c.me : c.op) : k >= N ? c.me : c.op; return { over: true, st: wins(w), html: `<p class="big">Даур ${c.V.a.k || 0} : ${c.V.b.k || 0} Амина</p><p>Пакостей получено: ${P.length}, отправлено: ${(m.p || []).length}</p>`, after: () => this.fx(null) }; }
    u.seen ??= P.length; if (u.till < Date.now()) u.fx = null; if (P.length > u.seen && !u.fx) { u.fx = P[u.seen++]; u.till = Date.now() + 5000; }
    const e = shuffle(EMO, c.rng(c.me + k + '.' + (m.x || 0))).slice(0, 20), goal = e[Math.floor(c.rng('g' + c.me + k + '.' + (m.x || 0))() * 20)], left = Math.floor(k / 3) - (m.p || []).length;
    return { st: `Даур ${c.V.a.k || 0} : ${c.V.b.k || 0} Амина`, html: `<p class="big">Найди: <span style="font-size:44px">${goal}</span></p><div id="pk" class="grid" style="grid-template-columns:repeat(5,1fr);max-width:400px">${e.map(x => `<button data-a="p" data-v="${x}" style="font-size:32px;background:#fff6e3">${x}</button>`).join('')}</div><p class="dim">${left > 0 ? `Пакостей в запасе: ${left}. Жми!` : `До пакости: ${3 - k % 3}`}</p><div class="pranks">${Object.entries(PRANK).map(([i, [y, n]]) => `<button data-a="z" data-v="${i}" class="q"${left > 0 ? '' : ' disabled'}>${y} ${n}</button>`).join('')}</div>`, after: () => this.fx(u.fx) };
  },
  fx(k) { const g = $('pk'); if (g) g.className = 'grid' + (k ? ' fx-' + k : ''); document.body.classList.toggle('kury', k === 'chick'); },
  act(c, a, v) {
    if (a === 'ok') return c.set({ ok: 1 }); const m = c.mine, k = m.k || 0; if (k >= this.N || (c.their.k || 0) >= this.N || !c.V.a.ok || !c.V.b.ok) return;
    if (a === 'z') { if (Date.now() - (c.ui.pz || 0) < 500) return; c.ui.pz = Date.now(); const p = m.p || []; if (PRANK[v] && Math.floor(k / 3) > p.length) c.set({ p: [...p, v] }); return; }
    const e = shuffle(EMO, c.rng(c.me + k + '.' + (m.x || 0))).slice(0, 20), goal = e[Math.floor(c.rng('g' + c.me + k + '.' + (m.x || 0))() * 20)];
    if (a === 'p') c.set(v === goal ? { k: k + 1, ...(k + 1 === this.N ? { d: Date.now() - c.ui.s0 } : {}) } : { x: (m.x || 0) + 1 });
  } });

// ---------- Перетягивание ----------
lol({ id: 'kanat', name: 'Перетяни кота', pic: '🐈💪', c: '#ffd6a5', short: 'Кто быстрее тапает', tick: true,
  how: 'Жми на кнопку как бешеный десять секунд и перетягивай длинного кота на свою сторону. Каждый стартует сам, но кот виден обоим. Мышкой против пальцев тоже честно: две руки не запрещены.',
  view(c) {
    const r = ready(c, 'Кот растягивается'); if (r) return r; const m = c.mine, t = c.their, u = c.ui, n = p => c.V[p].n || 0;
    if (m.d && t.d) return { over: true, st: wins(n('a') > n('b') ? 'a' : n('b') > n('a') ? 'b' : 'd'), html: `${this.cat(n('a') - n('b'))}<p class="big">Даур ${n('a')} : ${n('b')} Амина</p>` };
    if (m.d) return { st: `Твой результат: ${m.n}`, html: this.cat(0) + wait(c), after: () => this.pull(n('a') - n('b')) };
    const left = m.s ? 10 - (Date.now() - m.s) / 1000 : 10; if (m.s && left <= 0 && !u.e) { u.e = 1; setTimeout(() => { const k = ctx(this); if (!k.mine.d) k.set({ d: 1, n: Math.max(u.n || 0, k.mine.n || 0) }); }); }
    return { st: m.s ? `ЖМИ! ${Math.max(0, Math.ceil(left))}` : 'Первое нажатие запускает таймер', html: `${this.cat(0)}<button data-a="t" data-v="" class="mega">ТЯНИ!</button><p class="huge" id="tn"></p>`, after: () => { const my = Math.max(u.n || 0, m.n || 0), x = { [c.me]: my, [c.op]: t.n || 0 }; this.pull(x.a - x.b); if ($('tn')) $('tn').textContent = my || ''; } };
  },
  cat: d => `<div class="rope"><span>Даур</span><div class="lcat" id="lcat" style="left:${50 - Math.max(-26, Math.min(26, d / 3))}%">🐱<i></i>🐾</div><span>Амина</span></div>`,
  pull(d) { const e = $('lcat'); if (e) e.style.left = 50 - Math.max(-26, Math.min(26, d / 3)) + '%'; },
  act(c, a) { if (a === 'ok') return c.set({ ok: 1 }); if (a !== 't' || c.mine.d || !c.V.a.ok || !c.V.b.ok) return; const u = c.ui, now = Date.now(); if (c.mine.s && now - c.mine.s > 10000) return; u.n = Math.max(u.n || 0, c.mine.n || 0) + 1; if (!c.mine.s) { u.at = now; return c.set({ s: now, n: u.n }); } if (now - (u.at || 0) > 400) { u.at = now; return c.set({ n: u.n }); } c.draw(); } });

// ---------- Безумный командир ----------
const COL = [['красную', '#ff5a4a'], ['синюю', '#5aa2ff'], ['жёлтую', '#ffd84d'], ['зелёную', '#6fcf7c']], LAB = ['КРАСНАЯ', 'СИНЯЯ', 'ЖЁЛТАЯ', 'ЗЕЛЁНАЯ'], ZOO = [['кота', '🐱'], ['утку', '🦆'], ['слона', '🐘'], ['краба', '🦀'], ['жирафа', '🦒'], ['бабушку', '👵']], NOSE = ['нос', 'пупок', 'огурец', 'лысину'], LIE = ['Рыбы умеют плавать', 'Лёд холодный', 'У кота четыре лапы', 'Дважды два четыре', 'Ночью темно'], BAD = ['Пингвины живут в холодильнике', 'Дважды два пять', 'Борщ синий', 'У паука две ноги', 'Солнце квадратное'];
lol({ id: 'komandir', name: 'Безумный командир', pic: '🫡📣', c: '#b9f0d5', short: 'Выполняй дурацкие приказы', tick: true,
  how: 'Быстро выполняй приказы и не ведись на обман: смотри на цвет кнопки, а не на надпись, а иногда приказано ничего не делать. Пятнадцать приказов, ошибка добавляет 3 секунды. Приказы у вас одинаковые, побеждает самый быстрый.',
  R: 15,
  task(c, i) {
    const r = c.rng('q' + i), f = n => Math.floor(r() * n), k = f(7);
    if (k === 0) { const o = shuffle([0, 1, 2, 3], r), g = f(4); return { t: `Нажми ${COL[g][0]}`, b: o.map((x, j) => ({ l: LAB[(x + 1 + (j % 3)) % 4], c: COL[x][1], ok: x === g })) }; }
    if (k === 1) { const o = shuffle(ZOO, r).slice(0, 4), g = f(4); return { t: `Нажми ${o[g][0]}`, b: o.map((x, j) => ({ l: x[1], big: 1, ok: j === g })) }; }
    if (k === 2) return { t: ['Не нажимай ничего', 'Замри и не дыши', 'Убери руки от экрана'][f(3)], wait: 1, b: [{ l: 'НАЖМИ' }, { l: 'СРОЧНО ЖМИ' }] };
    if (k === 3) { const n = 3 + f(5); return { t: `Нажми ${n} раз${n < 5 ? 'а' : ''} на ${NOSE[f(4)]}`, n, b: [] }; }
    if (k === 4) { const g = f(3), a = shuffle(LIE, r); return { t: 'Нажми на враньё', b: range(3).map(j => ({ l: j === g ? BAD[f(5)] : a[j], ok: j === g })) }; }
    if (k === 5) { const g = f(4), s = shuffle([20, 26, 32, 40], r); const small = s.indexOf(20); return { t: 'Нажми самую маленькую', b: s.map((x, j) => ({ l: ['БОЛЬШАЯ', 'ОГРОМНАЯ', 'Я МАЛЕНЬКАЯ', 'КРОШКА'][(j + g) % 4], fs: x / 1.6, ok: j === small })) }; }
    const n = shuffle([3, 8, 15, 21, 42, 99], r).slice(0, 4), m = Math.max(...n); return { t: 'Нажми самое большое число', b: n.map((x, j) => ({ l: x, fs: 44 - 10 * (n.slice().sort((a, b) => a - b).indexOf(x)), ok: x === m })) };
  },
  view(c) {
    const m = c.mine, t = c.their, k = m.k || 0, u = c.ui, sec = v => (v.t / 1000).toFixed(1);
    if (m.t && t.t) return { over: true, st: wins(c.V.a.t < c.V.b.t ? 'a' : c.V.b.t < c.V.a.t ? 'b' : 'd'), html: `<p class="big">Даур: ${sec(c.V.a)} с, ошибок ${c.V.a.x || 0}<br>Амина: ${sec(c.V.b)} с, ошибок ${c.V.b.x || 0}</p><p>${(c.V.a.x || 0) + (c.V.b.x || 0) > 8 ? 'Командир плачет в фуражку' : (c.V.a.x || 0) + (c.V.b.x || 0) ? 'К параду почти готовы' : 'Оба получают по медали и компот'}</p>` };
    if (m.t) return { st: `Твоё время: ${sec(m)} с`, html: wait(c) }; if (!m.s) return { st: 'Рядовой, приготовиться!', html: btn('go', '', 'Так точно!') };
    const z = this.task(c, k); if (u.k !== k) { u.k = k; u.w = u.a = Date.now(); u.n = 0; }
    if (z.wait && Date.now() - u.w > 2500 && !u.z) { u.z = 1; setTimeout(() => { u.z = 0; const q = ctx(this); if ((q.mine.k || 0) === k && !q.mine.t) this.next(q); }); }
    return { st: `Приказ ${k + 1} из ${this.R}. Ошибок: ${m.x || 0}`, html: `<p class="huge prompt">${z.t}!</p>` + (z.n ? `<button data-a="n" data-v="" class="mega">${z.n - (u.n || 0)}</button>` : `<div class="cmd">${z.b.map((b, j) => `<button data-a="b" data-v="${j}" style="${b.c ? 'background:' + b.c + ';' : ''}font-size:${b.big ? 46 : b.fs || 19}px">${b.l}</button>`).join('')}</div>`) };
  },
  next(c) { const m = c.mine, k = (m.k || 0) + 1; c.set(k >= this.R ? { k, t: Math.max(1, Date.now() - m.s + (m.x || 0) * 3000) } : { k }); },
  act(c, a, v) {
    const m = c.mine; if (a === 'go' && !m.s) return c.set({ s: Date.now() }); if (!m.s || m.t) return; const z = this.task(c, m.k || 0), u = c.ui; if (Date.now() - (u.a || 0) < 300) return;
    if (a === 'n' && z.n) { u.n = (u.n || 0) + 1; return u.n >= z.n ? this.next(c) : c.draw(); }
    if (a === 'b' && !z.n) { if (z.b[+v]?.ok) return this.next(c); u.w = Date.now(); c.set({ x: (m.x || 0) + 1 }); }
  } });

// ---------- Фоторобот ----------
const FACE = {
  part: ['Голова', 'Кожа', 'Глаза', 'Нос', 'Рот', 'Причёска', 'Примета'], n: [4, 5, 6, 5, 6, 6, 6], skin: ['#ffd9b0', '#a8e6a1', '#8fd3ff', '#ffb3c7', '#c79bff'],
  svg(f) {
    const [h, s, e, n, m, r, x] = f, k = '#1d1b1a', c = this.skin[s], C = (a, b, q, l, w = '') => `<circle cx="${a}" cy="${b}" r="${q}" fill="${l}" ${w}/>`, P = (d, l = 'none', w = 5) => `<path d="${d}" fill="${l}" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const head = ['<ellipse cx="100" cy="115" rx="62" ry="70"', '<rect x="40" y="48" width="120" height="134" rx="14"', '<ellipse cx="100" cy="122" rx="84" ry="58"', '<path d="M100 38L172 176H28Z" stroke-linejoin="round"'][h] + ` fill="${c}" stroke="${k}" stroke-width="5"/>`;
    const eye = [C(75, 100, 13, '#fff', 'stroke="#1d1b1a" stroke-width="4"') + C(125, 100, 13, '#fff', 'stroke="#1d1b1a" stroke-width="4"') + C(78, 102, 5, k) + C(122, 102, 5, k), C(100, 96, 24, '#fff', 'stroke="#1d1b1a" stroke-width="4"') + C(100, 98, 10, k), P('M62 100H88M112 100H138'), P('M64 90L86 110M86 90L64 110M114 90L136 110M136 90L114 110'), C(72, 100, 20, '#fff', 'stroke="#1d1b1a" stroke-width="4"') + C(128, 100, 7, '#fff', 'stroke="#1d1b1a" stroke-width="4"') + C(76, 96, 7, k) + C(128, 100, 3, k), C(70, 104, 9, '#fff', 'stroke="#1d1b1a" stroke-width="4"') + C(100, 90, 9, '#fff', 'stroke="#1d1b1a" stroke-width="4"') + C(130, 104, 9, '#fff', 'stroke="#1d1b1a" stroke-width="4"') + C(70, 104, 4, k) + C(100, 90, 4, k) + C(130, 104, 4, k)][e];
    const nose = [C(100, 126, 12, '#ff5a4a', 'stroke="#1d1b1a" stroke-width="4"'), P('M100 112L84 134H104', c), `<ellipse cx="100" cy="126" rx="20" ry="12" fill="#ff9db5" stroke="${k}" stroke-width="4"/>` + C(93, 126, 3, k) + C(107, 126, 3, k), P('M98 114Q160 116 168 130Q140 138 98 130Z', '#ffb515'), C(95, 126, 3, k) + C(106, 126, 3, k)][n];
    const mouth = [P('M72 148Q100 176 128 148'), P('M74 162Q100 138 126 162'), P('M74 146H126Q124 172 100 172Q76 172 74 146Z', '#7a1f1f') + '<rect x="90" y="147" width="9" height="11" fill="#fff"/><rect x="101" y="147" width="9" height="11" fill="#fff"/>', C(100, 156, 10, '#7a1f1f', 'stroke="#1d1b1a" stroke-width="4"'), P('M74 148Q100 162 126 148') + P('M104 155Q104 178 116 176Q124 172 118 152', '#ff7a9a', 4), P('M70 154L80 146L90 158L100 146L110 158L120 146L130 154')][m];
    const hair = ['', P('M100 44Q92 18 108 6M92 46Q74 26 78 12M108 46Q126 26 122 12'), P('M46 72Q30 10 100 20Q170 10 154 72Q128 44 100 50Q72 44 46 72Z', '#7a4a2a'), P('M88 52L94 4L104 24L114 4L114 52Z', '#ff5ac0'), P('M44 66L52 22L76 44L100 12L124 44L148 22L156 66Z', '#ffcf3a'), P('M62 50V10H138V50M44 50H156', '#1d1b1a')][r];
    const ext = ['', P('M100 142Q78 128 56 146Q80 152 100 142Q120 152 144 146Q122 128 100 142Z', k, 3), P('M58 84H92V114H58ZM108 84H142V114H108ZM92 96H108'), C(150, 140, 7, '#7a4a2a') + P('M150 134V126', 'none', 2), P('M50 78L148 128', 'none', 3) + C(125, 114, 18, k), P('M58 124L80 132M56 134L78 136M142 124L120 132M144 134L122 136', 'none', 3)][x];
    return `<svg viewBox="0 0 200 200" class="face" role="img" aria-label="Портрет">${head}${eye}${nose}${mouth}${hair}${ext}</svg>`;
  }
};
lol({ id: 'fotorobot', name: 'Фоторобот', pic: '🕵️👺', c: '#9fe3e0', short: 'Опиши урода, второй соберёт',
  how: 'Каждый видит своего подозреваемого и описывает его текстом. Потом каждый собирает чужого подозреваемого по описанию. В конце сравниваете рожи. Совпали все детали: дело раскрыто.',
  sus(c, p) { const r = c.rng('f' + p); return FACE.n.map(n => Math.floor(r() * n)); },
  view(c) {
    const m = c.mine, t = c.their, u = c.ui;
    if (m.f && t.f) { const ok = p => this.sus(c, p).filter((x, i) => x === c.V[opp(p)].f[i]).length; return { over: true, st: ok('a') + ok('b') === 14 ? 'Дело раскрыто! 14 из 14' : `Совпало ${ok('a') + ok('b')} из 14`, html: ['a', 'b'].map(p => `<div class="joke"><p>«${esc(c.V[p].t)}»</p><div class="duo"><div>${FACE.svg(this.sus(c, p))}<small>Настоящий</small></div><div>${FACE.svg(c.V[opp(p)].f)}<small>Собирает ${NAMES[opp(p)]}: ${ok(p)} из 7</small></div></div></div>`).join('') }; }
    if (!m.t) return { st: 'Опиши подозреваемого', html: `<div style="width:min(70%,240px)">${FACE.svg(this.sus(c, c.me))}</div>${form('t', 'ft', 'Отправить', 'Лысый, нос картошкой…', 'text', 160)}` };
    if (!t.t || m.f) return { st: m.f ? 'Фоторобот готов' : 'Описание отправлено', html: wait(c) };
    u.f ??= [0, 0, 0, 0, 0, 0, 0];
    return { st: 'Собери по описанию', html: `<p class="say ${c.op}">${esc(t.t)}</p><div class="robo">${FACE.svg(u.f)}</div><div class="parts">${FACE.part.map((x, i) => `${btn('l', i, '‹', 'q')}<span>${x} <small>${u.f[i] + 1}/${FACE.n[i]}</small></span>${btn('g', i, '›', 'q')}`).join('')}</div>${btn('done', '', 'Это он!')}` };
  },
  act(c, a, v) { const u = c.ui; if (a === 't' && !c.mine.t) return c.set({ t: v }); if (!u.f || !c.their.t || c.mine.f) return; if (a === 'done') return c.set({ f: u.f }); if (a === 'l' || a === 'g') { const n = FACE.n[+v]; u.f = u.f.map((x, i) => (i === +v ? (x + (a === 'g' ? 1 : n - 1)) % n : x)); c.draw(); } } });
