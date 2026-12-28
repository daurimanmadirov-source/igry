// Общий чат комнаты. Каждый пишет только в свой список, списки сливаются по времени.
(function () {
  const N = { a: 'Даур', b: 'Амина' }, MAX = 100, other = p => (p === 'a' ? 'b' : 'a');
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const css = document.createElement('style');
  css.textContent = `#chb{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:20;min-height:52px;padding:0 20px;border:0;border-radius:26px;background:#fff6e3;color:#1d1b1a;font:700 17px system-ui,sans-serif;box-shadow:0 4px 0 #0d3a38;cursor:pointer}
#chb b{background:#e5402f;color:#fff;border-radius:12px;padding:2px 8px;margin-left:8px}
#cht{position:fixed;right:14px;bottom:80px;z-index:20;max-width:min(300px,80vw);background:#fff6e3;color:#1d1b1a;border:0;border-radius:16px 16px 4px 16px;padding:10px 14px;font:16px/1.35 system-ui,sans-serif;text-align:left;cursor:pointer;overflow-wrap:anywhere;box-shadow:0 4px 0 #0d3a38}
#ch{position:fixed;right:14px;bottom:14px;z-index:30;width:min(360px,calc(100vw - 28px));height:min(480px,70vh);background:#fff6e3;color:#1d1b1a;border-radius:18px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 8px 30px #0008;font:16px/1.35 system-ui,sans-serif}
#ch header{position:static;display:flex;justify-content:space-between;align-items:center;min-height:50px;padding:0 6px 0 16px;background:#0d3a38;color:#fff;font-weight:700}
#ch header button{min-height:44px;min-width:44px;padding:0;border:0;background:none;color:#fff;font-size:24px;cursor:pointer}
#chl{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;overscroll-behavior:contain}
#chl p{margin:0;max-width:82%;padding:8px 12px;border-radius:14px;background:#fff;align-self:flex-start;overflow-wrap:anywhere;white-space:pre-wrap}
#chl p.me{align-self:flex-end;background:#ffcf5c}#chl small{display:block;font-size:13px;color:#5b5148}
#chl .no{margin:auto;background:none;text-align:center;color:#5b5148}
#ch form{display:flex;gap:8px;padding:10px;max-width:none;background:#f1d9b0}
#ch input{flex:1;min-width:0;min-height:46px;border:0;border-radius:12px;padding:0 12px;font:16px system-ui,sans-serif;background:#fff;color:#1d1b1a}
#ch form button{min-height:46px;padding:0 16px;border:0;border-radius:23px;background:#14524f;color:#fff;font:700 16px system-ui,sans-serif;cursor:pointer}
#chb[hidden],#cht[hidden],#ch[hidden]{display:none}body{padding-bottom:80px}`;
  document.head.append(css);
  const mk = (tag, id) => { const e = document.createElement(tag); e.id = id; e.hidden = true; document.body.append(e); return e; };
  const bub = mk('button', 'chb'), toast = mk('button', 'cht'), box = mk('section', 'ch');
  box.setAttribute('aria-label', 'Чат'); toast.setAttribute('role', 'status');
  box.innerHTML = '<header><span>Чат</span><button aria-label="Закрыть чат">×</button></header><div id="chl" role="log"></div><form><input id="chi" maxlength="500" placeholder="Сообщение" aria-label="Сообщение" autocomplete="off" enterkeyhint="send"><button>Отправить</button></form>';
  const list = box.querySelector('#chl'), inp = box.querySelector('input');
  let room, role, save, docs, timer;

  const key = p => room + '.chat.' + p, seenKey = p => room + '.chat.seen.' + p;
  // Прочитанное помним поштучно: сообщение, написанное без связи, может прийти позже более новых
  const unread = p => { const s = get(seenKey(p)), old = get(room + '.chat.read') || 0; return s ? t => !s.includes(t) : t => t > old; };
  const all = () => ['a', 'b'].flatMap(p => docs[p].l.map(m => ({ p, t: m[0], x: m[1] }))).sort((x, y) => x.t - y.t);
  function draw() {
    const me = role?.(); if (!me) { bub.hidden = box.hidden = toast.hidden = true; return; }
    const ms = all(), his = ms.filter(m => m.p !== me).map(m => m.t);
    if (!box.hidden && !document.hidden) put(seenKey(other(me)), his);
    const n = his.filter(unread(other(me))).length;
    bub.hidden = !box.hidden; bub.textContent = 'Чат'; if (n) { const b = document.createElement('b'); b.textContent = n; bub.append(b); }
    if (box.hidden) return;
    toast.hidden = true;
    const low = list.scrollHeight - list.scrollTop - list.clientHeight < 60 || !list.children.length;
    list.replaceChildren(...ms.map(m => { const e = document.createElement('p'), s = document.createElement('small'), d = new Date(m.t); if (m.p === me) e.className = 'me'; s.textContent = N[m.p] + ', ' + d.toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' }); e.append(s, m.x); return e; }));
    if (!ms.length) { const e = document.createElement('p'); e.className = 'no'; e.textContent = 'Напиши первое сообщение'; list.append(e); }
    if (low || ms.at(-1)?.p === me) list.scrollTop = list.scrollHeight;
  }
  const open = v => { box.hidden = !v; toast.hidden = true; if (v) { list.replaceChildren(); draw(); inp.focus(); } else { inp.blur(); draw(); } };
  bub.onclick = toast.onclick = () => open(true);
  box.querySelector('header button').onclick = () => open(false);
  box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') open(false); });
  box.querySelector('form').onsubmit = e => {
    e.preventDefault(); const x = inp.value.trim(), me = role(); if (!x) return;
    const l = docs[me].l, t = Math.max(Date.now(), (all().at(-1)?.t || 0) + 1);
    docs[me] = { r: docs[me].r + 1, l: [...l, [t, x]].slice(-MAX) }; put(key(me), docs[me]); save('chat/' + me, docs[me]); inp.value = ''; draw();
  };
  document.addEventListener('visibilitychange', () => room && draw());
  // Экранная клавиатура не должна закрывать поле ввода
  const vv = window.visualViewport, fit = () => { const gap = Math.max(0, innerHeight - vv.height - vv.offsetTop); box.style.bottom = 14 + gap + 'px'; box.style.maxHeight = vv.height - 28 + 'px'; list.scrollTop = list.scrollHeight; };
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }

  window.Chat = {
    init(o) { ({ room, role, save } = o); docs = { a: get(room + '.chat.a') || { r: 0, l: [] }, b: get(room + '.chat.b') || { r: 0, l: [] } }; draw(); },
    draw,
    mine: () => ['chat/' + role(), docs[role()]],
    revs: () => [docs.a.r, docs.b.r],
    // true, если это сообщение чата
    state(sub, d) {
      const [g, p] = sub.split('/'); if (g !== 'chat') return false;
      if (!docs[p] || !d || !Number.isInteger(d.r) || !Array.isArray(d.l)) return true;
      const mine = p === role(); if (!mine && d.r <= docs[p].r) return true;
      const l = d.l.filter(m => Array.isArray(m) && Number.isFinite(m[0]) && typeof m[1] === 'string').slice(-MAX).map(m => [m[0], m[1].slice(0, 500)]);
      const old = docs[p].l, fresh = l.filter(m => !old.some(x => x[0] === m[0])), neu = fresh.filter(m => unread(p)(m[0])).at(-1);
      if (mine) { // свой список мог пополниться с другого устройства: сливаем, а не затираем
        const lost = old.some(x => !l.some(m => m[0] === x[0])), u = [...old, ...fresh].sort((x, y) => x[0] - y[0]).slice(-MAX);
        if (d.r <= docs[p].r && !fresh.some(m => u.includes(m))) return true;
        const more = lost && u.some(x => !l.some(m => m[0] === x[0])); docs[p] = { r: Math.max(d.r, docs[p].r) + (more ? 1 : 0), l: u }; put(key(p), docs[p]); if (more) save('chat/' + p, docs[p]); draw(); return true;
      }
      docs[p] = { r: d.r, l }; put(key(p), docs[p]); draw();
      if (role() && box.hidden && neu) {
        toast.textContent = N[p] + ': ' + (neu[1].length > 120 ? neu[1].slice(0, 120) + '…' : neu[1]); toast.hidden = false; clearTimeout(timer); timer = setTimeout(() => toast.hidden = true, 6000); navigator.vibrate?.(30);
      }
      return true;
    },
    // Досылаем то, чего нет у второго
    peer(c) { if (Array.isArray(c)) ['a', 'b'].forEach((p, i) => { if (docs[p].r > (c[i] || 0)) save('chat/' + p, docs[p]); }); }
  };
})();
