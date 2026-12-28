// Приколы: швырялки, звуки, салют, наказания
(function () {
  const KIND = { '🍅': 'Помидор', '🥧': 'Торт в лицо', '💋': 'Поцелуй', '😂': 'Ржач', '🐔': 'Курица', '👻': 'Бу!', '👋': 'Ну где ты там?' }, N = { a: 'Даур', b: 'Амина' };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let send = null, role = () => null, last = 0, mute = false, ac; try { mute = localStorage.getItem('mute') === '1'; } catch {}
  const mk = (cls, html, ms) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; document.body.append(e); setTimeout(() => e.remove(), ms); return e; };
  function tone(f, t0, d, type = 'square', to) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); }
  function snd(k) {
    if (mute) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { ac.resume(); return; }
      ({ pop: () => tone(500, 0, .08, 'sine', 900), hit: () => { tone(220, 0, .18, 'sawtooth', 50); tone(90, .05, .2, 'square', 40); }, win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .2)), lose: () => [392, 370, 349, 196].forEach((f, i) => tone(f, i * .2, .3, 'sawtooth')), '💋': () => tone(900, 0, .15, 'sine', 1900), '🐔': () => [0, .12, .24, .42].forEach((t, i) => tone(i === 3 ? 900 : 620, t, .1, 'square', i === 3 ? 1300 : 480)), '👻': () => tone(300, 0, 1, 'sine', 900), '😂': () => [0, .1, .2, .3, .4].forEach((t, i) => tone(700 - i * 60, t, .07)) }[k] || (() => {}))(); } catch {}
  }
  addEventListener('pointerdown', () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} }, { once: true });
  function rain(em, n = 34) { if (calm) return; const box = mk('fx', '', 4200); addEventListener('hashchange', () => box.remove(), { once: true }); for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.textContent = em[i % em.length]; s.style.cssText = `left:${Math.random() * 100}%;font-size:${20 + Math.random() * 26}px;animation-delay:${Math.random() * 1.2}s;animation-duration:${1.8 + Math.random() * 1.4}s`; box.append(s); } }
  const got = [];
  function hit(k, from, id) {
    if (!KIND[k] || (id && got.includes(id))) return; if (id) { got.push(id); if (got.length > 50) got.shift(); } navigator.vibrate?.(60); mk('fxn', `${N[from] || ''}: ${KIND[k]}`, 2200); snd(k === '🍅' || k === '🥧' ? 'hit' : k); if (calm) return;
    if (k === '👋') return snd('pop'); if (k === '😂') return rain(['😂', '🤣'], 26);
    const e = mk('fx1 ' + { '🍅': 'splat', '🥧': 'splat pie', '💋': 'kiss', '🐔': 'hen', '👻': 'boo' }[k], k === '🍅' || k === '🥧' ? '<svg viewBox="-60 -60 120 160"><path d="M0-42C14-60 20-34 34-38 54-42 40-18 52-8 64 4 40 10 42 26 46 48 26 36 18 44L16 78Q12 88 8 78L6 48C-6 54-8 40-16 42L-18 62Q-22 70-26 62L-26 38C-52 44-38 20-50 10-62-2-40-10-42-22-46-44-22-32-16-40-12-50-6-52 0-42Z"/></svg>' : k, k === '🍅' || k === '🥧' ? 3600 : 2600);
    if (e.classList.contains('splat')) { e.style.left = 15 + Math.random() * 55 + '%'; e.style.top = 12 + Math.random() * 45 + '%'; }
  }
  const bar = document.createElement('div'); bar.id = 'fxb'; bar.hidden = true;
  bar.innerHTML = '<button id="fxo" aria-label="Кинуть во второго" aria-expanded="false">🍅</button><div id="fxl" hidden>' + Object.entries(KIND).filter(x => x[0] !== '👋').map(([k, n]) => `<button data-k="${k}" aria-label="${n}" title="${n}">${k}</button>`).join('') + '<button id="fxm" aria-label="Звук"></button></div>';
  document.body.append(bar); const list = bar.querySelector('#fxl'), op = bar.querySelector('#fxo'), mb = bar.querySelector('#fxm'), showM = () => mb.textContent = mute ? '🔇' : '🔊'; showM();
  const tog = v => { list.hidden = !v; op.setAttribute('aria-expanded', v); };
  op.onclick = () => tog(list.hidden); mb.onclick = () => { mute = !mute; try { localStorage.setItem('mute', mute ? '1' : '0'); } catch {} showM(); snd('pop'); };
  document.addEventListener('pointerdown', e => { if (!bar.contains(e.target)) tog(false); });
  list.onclick = e => { const k = e.target.dataset.k; if (!k || Date.now() - last < 500) return; last = Date.now(); send?.(k); snd('pop'); const r = e.target.getBoundingClientRect(), f = mk('fxs', k, 800); f.style.left = r.left + 'px'; f.style.top = r.top + 'px'; };
  const FINE = ['Пришли селфи с ложкой на носу', 'Напиши в чат комплимент холодильнику', 'Напиши в чат стих из двух строк про победителя', 'Поставь на час аватарку, которую выберет победитель', 'Пять минут пиши в чат только капсом', 'Пришли фото самой странной вещи рядом с тобой', 'Признайся в чате в чём-нибудь смешном', 'Придумай победителю королевский титул', 'Нарисуй победителя за 10 секунд и пришли фото', 'Пришли селфи в образе чайки', 'Напиши в чат тост в честь победителя', 'Пришли селфи с самым гордым лицом неудачника', 'Называй победителя «ваше сиятельство» до следующей игры', 'Опиши свой день только эмодзи', 'Пришли фото своего носка', 'Сочини рекламу победителя'];
  window.Fun = { init(o) { send = o.send; role = o.role; this.show(); }, show() { bar.hidden = !role(); }, hit, rain, snd,
    fine: r => FINE[Math.floor(r() * FINE.length)],
    end(st, me) { const other = N[me === 'a' ? 'b' : 'a']; if (st.startsWith(N[me] + ' побеждает')) { snd('win'); rain(['🎉', '🏆', '✨', '🥳']); } else if (st.startsWith(other + ' побеждает') || /Бабах|Взорвались|Лабиринт победил|прервалась|Не вышло|Промахи кончились|Слишком много ошибок/.test(st)) { snd('lose'); rain(['🍅', '🥲', '🧻'], 20); } else { snd('win'); rain(['✨', '💛', '🎈'], 24); } } };
})();
