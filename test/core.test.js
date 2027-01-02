// node test/core.test.js
const assert = require('node:assert/strict');
const C = require('../js/core.js');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('통과 ' + name); };
// 씨앗이 같은 난수
const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const house = (cells) => { const H = C.newHouse(); for (const [k, h] of Object.entries(cells)) H.f[k] = { h, t: h.filter(Boolean).map((x) => (x === 2 ? 2 : 9)), d: 1 }; return H; };
const play = (S, right) => { const seq = []; let q; while ((q = S.next()) && seq.length < 200) { const ok = right(q, seq); seq.push({ k: q.k, kind: q.kind, ok }); S.answer(ok); } return seq; };

t('칸은 72개이고 답이 맞다', () => {
  assert.equal(C.ALL.length, 72);
  for (const k of C.ALL) { const { a, b } = C.fact(k); assert.ok(a >= 2 && a <= 9 && b >= 1 && b <= 9); }
});

t('창문 상태: 아직, 외움, 느림, 자꾸 틀림', () => {
  const s = (h) => C.state(house({ '7x8': h }), '7x8');
  assert.equal(s([]), 'new');
  assert.equal(s([2]), 'good');
  assert.equal(s([1]), 'slow');
  assert.equal(s([0]), 'miss');
  assert.equal(s([2, 2, 0]), 'miss');       // 방금 틀림
  assert.equal(s([0, 2]), 'miss');          // 틀린 뒤 한 번 맞힘
  assert.equal(s([0, 2, 2]), 'good');       // 이어서 두 번 빠르게
  assert.equal(s([0, 1, 1]), 'slow');       // 이어서 두 번 느리게
  assert.equal(s([2, 1]), 'good');          // 한 번 늦었다고 불이 꺼지지 않는다
  assert.equal(s([2, 1, 1]), 'slow');       // 두 번 이어서 느리면 커튼
  assert.equal(s([1, 1, 2]), 'good');       // 빨라지면 바로 불이 켜진다
  assert.equal(s([0, 2, 0, 2]), 'miss');
});

t('빠르다고 보는 시간: 처음 5초, 손이 느린 아이는 8초까지', () => {
  const H = C.newHouse(); assert.equal(C.limit(H), 5);
  for (const a of [2, 5, 3]) C.record(H, a + 'x1', true, 1.5, 1);
  assert.equal(C.limit(H), 5);
  const S = C.newHouse(); for (const a of [2, 5, 3]) C.record(S, a + 'x1', true, 3.6, 1);
  assert.ok(Math.abs(C.limit(S) - 6.6) < 1e-9);
  for (const a of [2, 5, 3, 6]) { C.record(S, a + 'x1', true, 20, 1); C.record(S, a + 'x1', true, 20, 1); }
  assert.equal(C.limit(S), 8);
  assert.equal(C.record(H, '7x8', true, 5, 1), 'good');
  assert.equal(C.record(C.newHouse(), '7x8', true, 5.1, 1), 'slow');
  assert.equal(C.record(S, '7x8', true, 7.9, 1), 'good');
  // 나중에 손이 빨라져도 이미 켠 불은 그대로
  for (const a of C.DANS) for (let i = 0; i < 5; i++) C.record(S, a + 'x1', true, 1, 2);
  assert.equal(C.limit(S), 5); assert.equal(C.state(S, '7x8'), 'good');
});

t('기록은 최근 다섯 번만 남는다', () => {
  const H = C.newHouse(); for (let i = 0; i < 12; i++) C.record(H, '3x4', i % 2 === 0, 2, i);
  assert.equal(H.f['3x4'].h.length, 5); assert.ok(H.f['3x4'].t.length <= 5); assert.equal(H.f['3x4'].d, 11);
});

t('처음 푸는 단: 아홉 문제가 한 번씩, ×1·×2·×5부터, 앞 답에 한 번 더하는 문제가 이어지지 않는다', () => {
  for (let s = 0; s < 500; s++) for (const a of C.DANS) {
    const p = C.planDan(C.newHouse(), a, rng(s * 10 + a));
    assert.deepEqual([...p].sort(), C.danKeys(a).sort());
    assert.equal(p[0], a + 'x1');
    assert.deepEqual(p.slice(1, 3).sort(), [a + 'x2', a + 'x5']);
    assert.deepEqual(p.slice(3, 6).sort(), [a + 'x3', a + 'x4', a + 'x6']);
  }
  let adj = 0; for (let s = 0; s < 500; s++) { const p = C.planDan(C.newHouse(), 7, rng(s)); p.forEach((k, i) => { if (i && C.near(p[i - 1], k)) adj++; }); }
  assert.ok(adj <= 500, '이어지는 곳 ' + adj); // 첫 문제 ×1 다음의 ×2 한 곳만 허용
});

t('풀어 본 단: 아는 문제로 시작하고 이어지는 문제가 붙지 않는다', () => {
  const H = house({ '7x1': [2], '7x2': [2], '7x5': [1], '7x8': [0], '7x6': [0, 2] });
  for (let s = 0; s < 500; s++) {
    const p = C.planDan(H, 7, rng(s)); assert.equal(new Set(p).size, 9);
    assert.ok(['7x1', '7x2'].includes(p[0])); p.forEach((k, i) => assert.ok(!i || !C.near(p[i - 1], k), p.join(' ')));
  }
});

t('틀린 문제는 다른 문제 두세 개를 지나 다시 나온다', () => {
  let gaps = {}, max = 0;
  for (let s = 0; s < 3000; s++) {
    const r = rng(s), S = new C.Session(C.planDan(C.newHouse(), 2 + s % 8, r), { rnd: r });
    const seq = play(S, (q, log) => (q.kind === 'new' ? r() > .25 : true));
    seq.forEach((x, i) => { if (x.ok) return; const j = seq.findIndex((y, m) => m > i && y.k === x.k); assert.ok(j > 0); const g = j - i - 1; gaps[g] = (gaps[g] || 0) + 1; max = Math.max(max, g); assert.ok(g >= 2, '간격 ' + g); });
  }
  const all = Object.values(gaps).reduce((p, q) => p + q, 0), ok = (gaps[2] || 0) + (gaps[3] || 0);
  console.log('   사이 문제 수', JSON.stringify(gaps));
  assert.ok(ok / all > .9, '두세 개인 비율 ' + ok / all); assert.ok(max <= 5, '가장 긴 간격 ' + max);
});

t('마지막 문제를 틀려도 아는 문제 두세 개를 지나 다시 나온다', () => {
  for (let s = 0; s < 800; s++) {
    const r = rng(s), S = new C.Session(C.planDan(C.newHouse(), 7, r), { rnd: r }); let miss = null;
    const seq = play(S, (q, log) => { if (log.length === 8 && !miss) { miss = q.k; return false; } return true; });
    const i = seq.findIndex((x) => !x.ok), j = seq.findIndex((x, m) => m > i && x.k === miss);
    assert.ok(j - i - 1 >= 2 && j - i - 1 <= 3, seq.map((x) => x.k).join(' ')); assert.equal(j, seq.length - 1);
    for (let m = i + 1; m < j; m++) assert.equal(seq[m].kind, 'fill');
  }
});

t('모두 틀려도 한 판이 끝난다: 같은 문제는 세 번까지, 같은 문제가 바로 이어지지 않는다', () => {
  for (let s = 0; s < 500; s++) {
    const r = rng(s), S = new C.Session(C.planDan(C.newHouse(), 8, r), { rnd: r, filler: ['2x2', '2x3', '5x2', '5x4'] });
    const seq = play(S, () => false); assert.ok(seq.length <= 45, '문제 수 ' + seq.length); assert.ok(S.over);
    const by = {}; seq.forEach((x, i) => { by[x.k] = (by[x.k] || 0) + 1; assert.ok(!i || seq[i - 1].k !== x.k); });
    Object.entries(by).forEach(([k, v]) => assert.ok(v <= 3 || /x[12]$/.test(k), k + ' ' + v));
    seq.forEach((x, i) => { const j = seq.findIndex((y, m) => m > i && y.k === x.k); assert.ok(j < 0 || j - i >= 3, '너무 빨리 ' + seq.map((y) => y.k).join(' ')); });
  }
});

t('약한 것만: 틀린 칸과 느린 칸만 묻고, 다 맞히면 자물쇠가 모두 풀린다', () => {
  const H = house({ '7x8': [0], '7x6': [0, 2], '8x6': [1], '9x4': [0, 0], '2x2': [2], '2x3': [2], '5x5': [2], '3x3': [2] });
  assert.deepEqual(C.weak(H), ['9x4', '7x8', '7x6', '8x6']);
  for (let s = 0; s < 500; s++) {
    const G = JSON.parse(JSON.stringify(H)), r = rng(s), p = C.planWeak(G, r);
    assert.deepEqual([...p.list].sort(), ['7x6', '7x8', '8x6', '9x4']);
    const S = new C.Session(p.list, { need: p.need, rnd: r, filler: ['2x2', '2x3', '5x5', '3x3'] });
    const seq = play(S, (q) => { C.record(G, q.k, true, 2, 5); return true; });
    assert.equal(C.weak(G).length, 0); assert.ok(seq.length <= 12);
    seq.forEach((x, i) => assert.ok(!i || seq[i - 1].k !== x.k));
  }
  const many = C.newHouse(); C.ALL.slice(0, 40).forEach((k) => { many.f[k] = { h: [0], t: [], d: 1 }; });
  assert.equal(C.planWeak(many, rng(1)).list.length, 10);
});

t('약한 칸이 하나뿐이어도 사이에 아는 문제를 넣는다', () => {
  const H = house({ '7x8': [0], '2x2': [2], '2x5': [2], '5x3': [2] });
  const p = C.planWeak(H, rng(3)), S = new C.Session(p.list, { need: p.need, rnd: rng(3), filler: ['2x2', '2x5', '5x3'] });
  const seq = play(S, () => true).map((x) => x.k);
  assert.equal(seq[0], '7x8'); assert.equal(seq.filter((k) => k === '7x8').length, 2); assert.ok(seq.lastIndexOf('7x8') >= 3);
});

t('도전: 스무 문제, 고른 단에서 고르게, 같은 문제가 가까이 붙지 않는다', () => {
  for (const range of [[2, 3, 4, 5, 6, 7, 8, 9], [2, 5, 3], [6, 7], [7]]) for (let s = 0; s < 200; s++) {
    const p = C.planRun(range, rng(s)); assert.equal(p.length, 20);
    const by = {}; p.forEach((k) => { const a = C.fact(k).a; assert.ok(range.includes(a)); by[a] = (by[a] || 0) + 1; });
    const v = range.map((a) => by[a] || 0); assert.ok(Math.max(...v) - Math.min(...v) <= 1, JSON.stringify(by));
    if (range.length >= 3) { assert.equal(new Set(p).size, 20); assert.ok(p.filter((k) => k.endsWith('x1')).length <= 2); }
    p.forEach((k, i) => { const j = p.indexOf(k, i + 1); if (j > 0) assert.ok(j - i >= 4, range + ' ' + p.join(' ')); });
  }
});

t('왜 틀렸는지: 더하기, 묶음 수, 자리 바꿈, 다른 칸의 답', () => {
  assert.equal(C.why(7, 8, 15).kind, 'add');
  assert.deepEqual(C.why(7, 8, 49), { kind: 'count', n: 49, k: 7, off: -1 });
  assert.deepEqual(C.why(7, 8, 63), { kind: 'count', n: 63, k: 9, off: 1 });
  assert.equal(C.why(7, 8, 65).kind, 'swap');
  assert.deepEqual(C.why(7, 8, 54), { kind: 'other', n: 54, a: 6, b: 9 });
  assert.equal(C.why(7, 8, 55).kind, 'none');
  for (const k of C.ALL) { const { a, b } = C.fact(k); for (let x = 0; x < 100; x++) if (x !== a * b) { const w = C.why(a, b, x); if (w.kind === 'count') assert.equal(a * w.k, x); if (w.kind === 'other') assert.equal(w.a * w.b, x); } }
});

t('무엇에서 출발할지: 바꾼 것, 앞의 아는 것, ×5', () => {
  assert.deepEqual(C.hint(house({ '8x7': [2] }), 7, 8), { kind: 'twin', a: 8, b: 7 });
  assert.deepEqual(C.hint(house({ '7x7': [2] }), 7, 8), { kind: 'step', from: 7 });
  assert.deepEqual(C.hint(house({ '7x6': [2] }), 7, 8), { kind: 'step', from: 6 });
  assert.deepEqual(C.hint(house({ '7x5': [2] }), 7, 8), { kind: 'step', from: 5 });
  assert.deepEqual(C.hint(C.newHouse(), 7, 8), { kind: 'step', from: 7 });
  assert.deepEqual(C.hint(C.newHouse(), 7, 1), { kind: 'step', from: 0 });
  assert.equal(C.hint(house({ '7x7': [2] }), 7, 7).kind, 'step');
  // 한두 묶음 모자란 답을 썼으면 그 수에서 이어 간다
  assert.deepEqual(C.hint(house({ '8x7': [2] }), 7, 8, 49), { kind: 'step', from: 7 });
  assert.deepEqual(C.hint(house({ '7x1': [2] }), 7, 3, 14), { kind: 'step', from: 2 });
  assert.deepEqual(C.hint(house({ '8x7': [2] }), 7, 8, 63), { kind: 'twin', a: 8, b: 7 });
});

t('전에 외운 것 다시 풀기: 오늘 푼 것은 빼고 오래된 것부터 열 칸', () => {
  const H = C.newHouse(); C.ALL.slice(0, 30).forEach((k, i) => C.record(H, k, true, 2, 100 + i)); C.record(H, '9x9', false, 2, 50);
  assert.equal(C.faded(H, 130).length, 30); assert.equal(C.faded(H, 110).length, 10); assert.equal(C.faded(H, 100).length, 0);
  const p = C.planReview(H, 130, rng(4)); assert.equal(p.length, 10); assert.deepEqual([...p].sort(), C.ALL.slice(0, 10).sort());
});

t('권하는 단: 2, 5, 3, 6, 4, 8, 7, 9 차례', () => {
  const H = C.newHouse(), got = [];
  for (let i = 0; i < 8; i++) { const a = C.nextDan(H); got.push(a); C.danKeys(a).forEach((k) => C.record(H, k, true, 2, 1)); }
  assert.deepEqual(got, [2, 5, 3, 6, 4, 8, 7, 9]); assert.equal(C.nextDan(H), null);
  C.record(H, '4x7', false, 3, 2); assert.equal(C.nextDan(H), 4);
});

t('도전 기록과 지난번의 나', () => {
  const H = C.newHouse(), sp = Array.from({ length: 20 }, (_, i) => (i + 1) * 5);
  assert.deepEqual(C.saveRun(H, [5, 2], 100, sp, []), { before: null, best: null, newBest: true });
  assert.deepEqual(C.saveRun(H, [2, 5], 120, sp, []), { before: 100, best: 100, newBest: false });
  assert.deepEqual(C.saveRun(H, [2, 5], 90, sp, []), { before: 120, best: 100, newBest: true });
  assert.equal(H.runs['2-5'].n, 3);
  assert.equal(C.ghostAt(sp, 0), 0); assert.equal(C.ghostAt(sp, 2.5), .5); assert.equal(C.ghostAt(sp, 50), 10); assert.equal(C.ghostAt(sp, 999), 20);
});
console.log(n + '개 모두 통과');
