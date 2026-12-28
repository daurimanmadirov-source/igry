// Русские шашки. Клетка = ряд*8+столбец, ряд 0 сверху (8-я горизонталь).
(function (root) {
  const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const at = (r, c) => (r >= 0 && r < 8 && c >= 0 && c < 8 ? r * 8 + c : -1);
  const other = c => (c === 'w' ? 'b' : 'w');
  const name = s => 'abcdefgh'[s % 8] + (8 - (s >> 3));
  const promo = (c, s) => (s >> 3) === (c === 'w' ? 0 : 7);

  function start() {
    const b = Array(64).fill(null);
    let id = 0;
    for (let s = 0; s < 64; s++) {
      const r = s >> 3;
      if ((r + s % 8) % 2 && (r < 3 || r > 4)) b[s] = { id: id++, c: r < 3 ? 'b' : 'w', k: false };
    }
    return b;
  }

  // Один прыжок: [{over, lands}]
  function jumps(b, s, c, k, taken) {
    const out = [];
    for (const [dr, dc] of DIRS) {
      let r = (s >> 3) + dr, q = s % 8 + dc, x = at(r, q);
      if (k) while (x >= 0 && !b[x]) { r += dr; q += dc; x = at(r, q); }
      if (x < 0 || !b[x] || b[x].c === c || taken.includes(x)) continue;
      const over = x, lands = [];
      r += dr; q += dc; x = at(r, q);
      while (x >= 0 && !b[x]) {
        lands.push(x);
        if (!k) break;
        r += dr; q += dc; x = at(r, q);
      }
      if (lands.length) out.push({ over, lands });
    }
    return out;
  }

  function captures(b, from) {
    const p = b[from], out = [];
    b = b.slice(); b[from] = null;
    (function go(s, k, path, taken) {
      const js = jumps(b, s, p.c, k, taken);
      if (!js.length) { if (taken.length) out.push({ path, taken }); return; }
      for (const { over, lands } of js) {
        const t = taken.concat(over);
        // Дамка обязана встать туда, откуда можно бить дальше, если такое поле есть
        const more = lands.filter(l => jumps(b, l, p.c, k || promo(p.c, l), t).length);
        for (const l of more.length ? more : lands) go(l, k || promo(p.c, l), path.concat(l), t);
      }
    })(from, p.k, [from], []);
    return out;
  }

  function quiet(b, s) {
    const p = b[s], out = [];
    for (const [dr, dc] of DIRS) {
      if (!p.k && dr !== (p.c === 'w' ? -1 : 1)) continue;
      let r = (s >> 3) + dr, q = s % 8 + dc, x = at(r, q);
      while (x >= 0 && !b[x]) {
        out.push({ path: [s, x], taken: [] });
        if (!p.k) break;
        r += dr; q += dc; x = at(r, q);
      }
    }
    return out;
  }

  function legal(b, c) {
    const mine = [];
    for (let s = 0; s < 64; s++) if (b[s] && b[s].c === c) mine.push(s);
    const cap = mine.flatMap(s => captures(b, s));
    return cap.length ? cap : mine.flatMap(s => quiet(b, s));
  }

  function apply(b, m) {
    b = b.slice();
    const from = m.path[0], to = m.path[m.path.length - 1], p = b[from];
    b[from] = null;
    for (const t of m.taken) b[t] = null;
    b[to] = { id: p.id, c: p.c, k: p.k || m.path.slice(1).some(s => promo(p.c, s)) };
    return b;
  }

  const posKey = (b, t) => t + b.map(p => (p ? (p.k ? p.c.toUpperCase() : p.c) : '.')).join('');

  // Разыгрывает партию с начала. null, если встретился невозможный ход.
  function replay(paths) {
    let b = start(), turn = 'w', calm = 0, over = null;
    const seen = {}, log = [];
    seen[posKey(b, turn)] = 1;
    let moves = legal(b, turn);
    for (const path of paths) {
      if (over || !Array.isArray(path)) return null;
      const m = moves.find(x => x.path.join() === path.join());
      if (!m) return null;
      calm = b[path[0]].k && !m.taken.length ? calm + 1 : 0;
      b = apply(b, m);
      log.push({ c: turn, m, text: path.map(name).join(m.taken.length ? ':' : '-') });
      turn = other(turn);
      moves = legal(b, turn);
      const key = posKey(b, turn);
      seen[key] = (seen[key] || 0) + 1;
      if (!moves.length) over = { w: other(turn), y: b.some(p => p && p.c === turn) ? 'block' : 'all' };
      else if (seen[key] >= 3) over = { w: 'd', y: 'repeat' };
      else if (calm >= 30) over = { w: 'd', y: 'calm' };
    }
    return { b, turn, moves, over, log };
  }

  root.Rules = { start, legal, apply, replay, other, name };
})(typeof module === 'object' ? module.exports : window);
