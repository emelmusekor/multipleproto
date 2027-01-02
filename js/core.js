// 문제를 고르는 순서, 틀린 문제가 다시 나오는 간격, 창문 상태를 정한다. 화면과 상관없이 node 로 시험한다(test/core.test.js).
(function (root) {
  const DANS = [2, 3, 4, 5, 6, 7, 8, 9];
  const ORDER = [2, 5, 3, 6, 4, 8, 7, 9]; // 교과서에서 배우는 순서
  const KEEP = 5; // 칸마다 최근 다섯 번만 본다
  const key = (a, b) => a + 'x' + b;
  const fact = (k) => { const [a, b] = k.split('x').map(Number); return { a, b }; };
  const ALL = DANS.flatMap((a) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((b) => key(a, b)));

  /* ---------- 기록 ---------- */
  // 집 하나: f = {'7x8': {h:[0 틀림|1 느리게 맞음|2 빠르게 맞음], t:[맞힌 시간(초)], d:마지막 날}}, runs = {'2-5': {last, best, split, n}}
  const newHouse = () => ({ f: {}, runs: {}, range: null });
  const cell = (H, k) => H.f[k] || { h: [], t: [], d: 0 };
  const median = (v) => { if (!v.length) return 0; const s = [...v].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

  // 빠르다고 보는 시간(초). ×1 문제는 누구나 알기 때문에 그 시간을 손 빠르기로 보고 3초를 더한다.
  function limit(H) {
    const t = DANS.flatMap((a) => cell(H, key(a, 1)).t);
    return t.length < 3 ? 5 : Math.min(8, Math.max(5, median(t) + 3));
  }

  // 한 번 푼 것을 적는다. sec 는 문제가 나온 때부터 마지막 숫자를 누른 때까지
  function record(H, k, ok, sec, day) {
    const c = H.f[k] || (H.f[k] = { h: [], t: [], d: 0 });
    c.h.push(ok ? (sec <= limit(H) ? 2 : 1) : 0);
    if (ok) c.t.push(Math.round(sec * 10) / 10);
    c.h = c.h.slice(-KEEP); c.t = c.t.slice(-KEEP); c.d = day || 0;
    return state(H, k);
  }
  const streak = (h) => { let n = 0; for (let i = h.length - 1; i >= 0 && h[i]; i--) n++; return n; };

  // 창문 상태: new 아직, miss 자꾸 틀림, slow 느림, good 외움
  function state(H, k) {
    const h = cell(H, k).h;
    if (!h.length) return 'new';
    const s = streak(h);
    if (!s) return 'miss';
    if (s < 2 && h.includes(0)) return 'miss'; // 틀린 적이 있으면 이어서 두 번 맞혀야 불이 켜진다
    return h.slice(-Math.min(s, 2)).includes(2) ? 'good' : 'slow';
  }
  const count = (H, ks = ALL) => ks.reduce((o, k) => (o[state(H, k)]++, o), { new: 0, miss: 0, slow: 0, good: 0 });
  const twin = (k) => { const { a, b } = fact(k); return b < 2 ? null : key(b, a); };
  const danKeys = (a) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((b) => key(a, b));

  // 약한 칸: 자꾸 틀리는 것 먼저, 그다음 느린 것
  function weak(H) {
    const wrongs = (k) => cell(H, k).h.filter((x) => !x).length;
    const last = (k) => cell(H, k).t.slice(-1)[0] || 0;
    return ALL.filter((k) => ['miss', 'slow'].includes(state(H, k))).sort((p, q) =>
      (state(H, p) === 'miss' ? streak(cell(H, p).h) : 9) - (state(H, q) === 'miss' ? streak(cell(H, q).h) : 9) || wrongs(q) - wrongs(p) || last(q) - last(p));
  }

  // 다음에 풀 단 하나. 모두 외웠으면 null
  function nextDan(H) {
    return ORDER.find((a) => danKeys(a).some((k) => state(H, k) === 'new')) || ORDER.find((a) => danKeys(a).some((k) => state(H, k) !== 'good')) || null;
  }

  /* ---------- 순서 ---------- */
  const shuffle = (v, rnd = Math.random) => { const a = [...v]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // 바로 앞 답에 한 번 더하면 나오는 문제(7×3 다음 7×4)나 바꾼 문제(3×7 다음 7×3)가 이어지면 외웠는지 알 수 없다
  const near = (p, q) => { if (!p || !q) return false; if (p === q || twin(p) === q) return true; const x = fact(p), y = fact(q); return x.a === y.a && y.b === x.b + 1; };
  function spread(list, rnd, before) { // 이어지면 안 되는 것이 붙지 않게 자리를 바꾼다
    let best = list, bad = 99;
    for (let t = 0; t < 60 && bad; t++) {
      const v = shuffle(list, rnd); let n = 0; v.forEach((k, i) => { if (near(i ? v[i - 1] : before, k)) n++; });
      if (n < bad) { bad = n; best = v; }
    }
    return best;
  }

  // 한 단. 처음 푸는 단은 쉬운 것(×1, ×2, ×5)부터, 풀어 본 단은 아는 것 하나로 시작해 섞는다
  function planDan(H, a, rnd = Math.random) {
    const ks = danKeys(a);
    if (ks.every((k) => state(H, k) === 'new')) {
      let out = [key(a, 1)];
      for (const g of [[2, 5], [3, 4, 6], [7, 8, 9]]) out = out.concat(spread(g.map((b) => key(a, b)), rnd, out[out.length - 1]));
      return out;
    }
    const known = shuffle(ks.filter((k) => state(H, k) === 'good'), rnd)[0];
    return known ? [known, ...spread(ks.filter((k) => k !== known), rnd, known)] : spread(ks, rnd);
  }
  // 약한 것만. 한 번에 열 칸까지. 틀린 것은 불이 켜질 때까지 필요한 만큼(두 번까지) 묻는다
  const MAXWEAK = 10;
  function planWeak(H, rnd = Math.random) {
    const ks = weak(H).slice(0, MAXWEAK), need = {};
    ks.forEach((k) => { need[k] = state(H, k) === 'miss' ? Math.max(1, 2 - streak(cell(H, k).h)) : 1; });
    return { list: spread(ks, rnd), need };
  }
  // 전에 외운 것: 오늘 풀지 않은 켜진 창, 오래된 것부터 열 칸
  const faded = (H, day) => ALL.filter((k) => state(H, k) === 'good' && cell(H, k).d < day).sort((p, q) => cell(H, p).d - cell(H, q).d);
  function planReview(H, day = 1e9, rnd = Math.random) {
    let ks = faded(H, day); if (ks.length < 4) ks = ALL.filter((k) => state(H, k) !== 'new');
    return spread(shuffle(ks, rnd).sort((p, q) => cell(H, p).d - cell(H, q).d).slice(0, 10), rnd);
  }
  // 도전: 고른 단에서 고르게 스무 문제. ×1은 두 문제까지. 칸이 모자라면 다시 쓰되 네 문제 넘게 띄운다
  function planRun(range, rnd = Math.random, n = 20) {
    const bag = {}; let ones = 0;
    const refill = (a) => { bag[a] = shuffle(danKeys(a).filter((k) => !k.endsWith('x1') || range.length < 3), rnd); };
    range.forEach(refill);
    const pick = []; let guard = 0;
    while (pick.length < n && guard++ < 999) {
      for (const a of shuffle(range, rnd)) {
        if (pick.length >= n) break;
        if (!bag[a].length) refill(a);
        pick.push(bag[a].pop());
      }
    }
    if (range.length >= 3) for (const a of shuffle(range, rnd).slice(0, 2)) { const i = pick.findIndex((k) => fact(k).a === a); if (i >= 0 && ones < 2) { pick[i] = key(a, 1); ones++; } }
    let best = pick, bad = 1e9;
    for (let t = 0; t < 200 && bad; t++) {
      const left = [...pick], v = []; let m = 0;
      while (left.length) {
        const more = (k) => left.filter((x) => x === k).length;
        let c = shuffle(left, rnd).filter((k) => !v.slice(-4).includes(k) && !near(v[v.length - 1], k));
        if (!c.length) { c = shuffle(left, rnd); m++; }
        c.sort((p, q) => more(q) - more(p));
        left.splice(left.indexOf(c[0]), 1); v.push(c[0]);
      }
      if (m < bad) { bad = m; best = v; }
    }
    return best;
  }

  /* ---------- 한 판 ---------- */
  // 틀린 문제는 다른 문제 두세 개를 지나 다시 나온다. 사이에 넣을 문제가 없으면 아는 문제로 채운다.
  const TRIES = 3; // 한 판에 같은 문제는 세 번까지
  class Session {
    constructor(list, { need = {}, filler = [], rnd = Math.random, tries = TRIES } = {}) {
      this.todo = [...list]; this.rnd = rnd; this.tries = tries;
      this.goal = [...new Set(list)]; this.total = list.length;
      this.need = {}; this.goal.forEach((k) => { this.need[k] = need[k] || 1; });
      this.back = []; this.i = 0; this.asked = {}; this.log = []; this.filler = [...filler]; this.done = []; this.wrong = []; this.gave = [];
      this.cur = null;
    }
    gap() { return 2 + Math.floor(this.rnd() * 2); } // 사이에 들어갈 다른 문제 수: 2 또는 3
    next() {
      const prev = this.log.length ? this.log[this.log.length - 1].k : null;
      this.back.sort((p, q) => p.due - q.due);
      let it = null;
      if (this.back.length && this.back[0].due <= this.i) it = { k: this.back.shift().k, kind: 'back' };
      else if (this.todo.length) {
        // 바로 앞 문제와 이어지면 뒤의 것과 바꾼다
        let j = this.todo.findIndex((k) => !near(prev, k)); if (j < 0) j = 0;
        it = { k: this.todo.splice(j, 1)[0], kind: 'new' };
      } else if (this.back.length) {
        it = this.fill();
      }
      this.cur = it;
      if (it) { this.asked[it.k] = (this.asked[it.k] || 0) + 1; }
      return it && { ...fact(it.k), ...it };
    }
    fill() {
      const wait = new Set([...this.back.map((x) => x.k), ...this.gave]), recent = this.log.slice(-2).map((x) => x.k);
      const at = (k) => { for (let i = this.log.length - 1; i >= 0; i--) if (this.log[i].k === k) return i; return -1; };
      const ok = [...new Set([...this.filler, ...this.done])].filter((k) => !wait.has(k) && !recent.includes(k) && !near(this.log.length ? this.log[this.log.length - 1].k : null, k) && ![...wait].some((w) => near(k, w)));
      const pool = ok.length ? ok : [...new Set([...this.filler, ...this.done])].filter((k) => !wait.has(k) && k !== recent[1]);
      if (pool.length) return { k: pool.sort((p, q) => at(p) - at(q))[0], kind: 'fill' };
      // 아는 문제도 없으면 ×1, ×2 같은 쉬운 문제를 넣는다. 이 문제는 틀려도 다시 묻지 않는다
      const easy = ALL.filter((k) => /x[12]$/.test(k) && !wait.has(k) && !recent.includes(k));
      return { k: easy.sort((p, q) => at(p) - at(q))[0], kind: 'easy' };
    }
    answer(good) {
      const { k, kind } = this.cur, first = !this.log.some((x) => x.k === k);
      this.log.push({ k, good, kind, first }); this.i++;
      if (good) {
        if (kind === 'fill' || kind === 'easy') return;
        this.need[k]--;
        if (this.need[k] > 0) this.back.push({ k, due: this.i + this.gap() });
        else if (!this.done.includes(k)) this.done.push(k);
        else this.done = [...this.done.filter((x) => x !== k), k];
      } else {
        if (!this.wrong.includes(k)) this.wrong.push(k);
        if (kind === 'easy') return;
        if (!(k in this.need)) this.need[k] = 1;
        if (kind === 'fill') this.need[k] = 1;
        if (this.asked[k] < this.tries) { this.back.push({ k, due: this.i + this.gap() }); this.need[k] = Math.max(1, this.need[k]); } else this.gave.push(k);
      }
    }
    get solved() { return this.goal.filter((k) => this.need[k] <= 0).length; }
    get over() { return !this.todo.length && !this.back.length; }
    get firstRight() { return this.goal.filter((k) => { const x = this.log.find((y) => y.k === k); return x && x.good; }).length; }
  }

  /* ---------- 틀렸을 때 보여 줄 것 ---------- */
  // 아이가 쓴 답이 어디에서 나온 수인지
  function why(a, b, n) {
    const right = a * b;
    if (n === a + b && n !== right) return { kind: 'add', n };
    if (n % a === 0 && n / a >= 1 && n / a <= 10 && n !== right) return { kind: 'count', n, k: n / a, off: n / a - b };
    if (right > 9 && n === +String(right).split('').reverse().join('') && n !== right) return { kind: 'swap', n };
    if (n % b === 0 && n / b >= 1 && n / b <= 10 && n !== right) return { kind: 'other', n, a: n / b, b };
    for (const x of DANS) for (let y = 2; y <= 9; y++) if (x * y === n) return { kind: 'other', n, a: x, b: y };
    return { kind: 'none', n };
  }
  // 무엇에서 출발해 보여 줄지: 아이가 쓴 답이 한두 묶음 모자란 수면 그 수에서, 바꾼 것을 외웠으면 twin,
  // 가까운 앞의 것을 알면 거기서 몇 묶음 더, 모르면 바로 앞이나 ×5에서
  function hint(H, a, b, n) {
    const k = key(a, b), t = twin(k), w = n ? why(a, b, n) : null;
    if (w && w.kind === 'count' && w.off < 0 && w.off > -3) return { kind: 'step', from: w.k };
    if (t && t !== k && state(H, t) === 'good') return { kind: 'twin', a: b, b: a };
    if (b === 1) return { kind: 'step', from: 0 };
    for (let c = b - 1; c >= Math.max(1, b - 2); c--) if (state(H, key(a, c)) === 'good') return { kind: 'step', from: c };
    if (b > 6 && state(H, key(a, 5)) === 'good') return { kind: 'step', from: 5 };
    return { kind: 'step', from: b - 1 };
  }

  /* ---------- 도전 기록 ---------- */
  const rangeKey = (r) => [...r].sort((x, y) => x - y).join('-');
  function saveRun(H, range, sec, split, missed) {
    const k = rangeKey(range), old = H.runs[k];
    const now = { last: sec, split: split.map((x) => Math.round(x * 10) / 10), miss: missed, best: old ? Math.min(old.best, sec) : sec, n: (old ? old.n : 0) + 1 };
    H.runs[k] = now;
    return { before: old ? old.last : null, best: old ? old.best : null, newBest: !old || sec < old.best };
  }
  // 지난번의 내가 지금 몇 칸에 있는지(사이는 이어서)
  function ghostAt(split, sec) {
    let p = 0; for (let i = 0; i < split.length; i++) { const t0 = i ? split[i - 1] : 0; if (sec >= split[i]) p = i + 1; else { p = i + Math.max(0, (sec - t0) / (split[i] - t0 || 1)); break; } }
    return Math.min(split.length, p);
  }

  const api = { DANS, ORDER, ALL, key, fact, twin, near, newHouse, cell, limit, record, state, count, weak, nextDan, danKeys, planDan, planWeak, planReview, faded, planRun, Session, why, hint, rangeKey, saveRun, ghostAt, streak, median, shuffle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Core = api;
})(typeof window !== 'undefined' ? window : globalThis);
