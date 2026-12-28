// Общая комната на двоих. Ключ комнаты лежит в ссылке после #, всё шифруется им.
// Ходы идут через публичные MQTT-серверы (сразу два, на случай сбоя одного).
(function () {
  const HOSTS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  const te = new TextEncoder(), td = new TextDecoder();
  const hex = u => [...u].map(x => x.toString(16).padStart(2, '0')).join('');
  const rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
  const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
  const str = s => { const b = te.encode(s); return cat([b.length >> 8, b.length & 255], b); };
  const pkt = (h, body) => { const l = []; let n = body.length; do { let d = n % 128; n = n >> 7; l.push(n ? d | 128 : d); } while (n); return cat([h], l, body); };

  function link(url, topic, onmsg, onup) {
    let ws, up = false, seen = 0, buf = new Uint8Array(0), dead = false;
    function open() {
      if (dead) return;
      up = false; buf = new Uint8Array(0); seen = Date.now();
      const w = ws = new WebSocket(url, 'mqtt');
      w.binaryType = 'arraybuffer';
      w.onopen = () => w.send(pkt(0x10, cat(str('MQTT'), [4, 2, 0, 30], str('g' + rnd(10)))));
      w.onmessage = e => {
        if (w !== ws) return;
        seen = Date.now(); buf = cat(buf, new Uint8Array(e.data));
        for (;;) {
          let i = 1, n = 0, m = 1, d;
          if (buf.length < 2) return;
          do { if (i >= buf.length) return; d = buf[i++]; n += (d & 127) * m; m *= 128; } while (d & 128);
          if (buf.length < i + n) return;
          const t = buf[0] >> 4, b = buf.slice(i, i + n); buf = buf.slice(i + n);
          if (t === 2 && b[1] === 0) w.send(pkt(0x82, cat([0, 1], str(topic + '/#'), [0])));
          if (t === 9) { up = true; onup(); }
          if (t === 3) { const l = b[0] * 256 + b[1]; onmsg(td.decode(b.slice(2, 2 + l)).slice(topic.length + 1), b.slice(2 + l)); }
        }
      };
      w.onclose = () => { if (w === ws) { up = false; onup(); setTimeout(() => w === ws && open(), 2000); } };
    }
    open();
    setInterval(() => {
      if (Date.now() - seen > 25000) { const o = ws; ws = null; try { o.close(); } catch {} open(); }
      else if (up) ws.send(new Uint8Array([0xc0, 0]));
    }, 8000);
    return { up: () => up, send: (sub, data, keep) => { if (up && ws.readyState === 1) ws.send(pkt(keep ? 0x31 : 0x30, cat(str(topic + '/' + sub), data))); } };
  }

  // handlers: state(sub, obj), ping(obj), up(bool)
  async function join(room, handlers) {
    const raw = await crypto.subtle.digest('SHA-256', te.encode('key' + room));
    const topic = 'nadvoih/' + hex(new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode('topic' + room)))).slice(0, 32);
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
    const enc = async o => { const iv = crypto.getRandomValues(new Uint8Array(12)); return cat(iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(o))))); };
    const seen = {}; // что сервер уже подтвердил: он возвращает нам и наши записи
    const links = HOSTS.map(h => link(h, topic, async (sub, data) => {
      let o;
      try { o = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12)))); } catch { return; }
      if (sub === 'ping') return handlers.ping(o); if (Number.isInteger(o?.r)) seen[sub] = Math.max(seen[sub] || 0, o.r); handlers.state(sub, o);
    }, () => handlers.up(links.some(l => l.up()))));
    const send = async (sub, o, keep) => { const d = await enc(o); links.forEach(l => l.send(sub, d, keep)); };
    return { save: (sub, o) => send(sub, o, true), ping: o => send('ping', o, false),
      // Досылаем своё, если оно не дошло до сервера (писали без связи)
      sync: l => { if (links.some(x => x.up())) for (const [sub, o] of l) if (o.r > (seen[sub] || 0)) send(sub, o, true); } };
  }
  window.Net = { join, rnd };
})();
