// 화면. 집(지도) → 문제 풀기 → 집. 규칙은 core.js, 그림은 art.js
(() => {
  'use strict';
  const C = Core, A = Art, NUM = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'), veil = $('#sheet');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- 저장(이 기기에만) ---------- */
  const KEY = 'gugu9-v1';
  const load = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 1 && Array.isArray(x.houses)) return x; } catch (e) { /* 저장을 막은 기기 */ } return { v: 1, cur: 0, houses: [] }; };
  const db = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* 저장을 막은 기기 */ } };
  const H = (i = db.cur) => db.houses[i] || (db.houses[i] = C.newHouse());
  const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const HOUSE = [
    { name: '빨간 집', b: '#C2452D', d: '#A93623', r: '#2E8B62', s: '#206B4A' },
    { name: '파란 집', b: '#3A6EA5', d: '#2C5885', r: '#C2452D', s: '#96311E' },
    { name: '초록 집', b: '#3B8260', d: '#2B674A', r: '#C77F1B', s: '#9C6110' },
    { name: '보라 집', b: '#7654A3', d: '#5E4087', r: '#2E8B62', s: '#206B4A' },
    { name: '노란 집', b: '#C98A17', d: '#A56F0D', r: '#3A6EA5', s: '#2C5885' },
    { name: '회색 집', b: '#66737F', d: '#515D68', r: '#C2452D', s: '#96311E' },
  ];
  const paint = () => { const h = HOUSE[db.cur], s = document.documentElement.style; s.setProperty('--brick', h.b); s.setProperty('--brick2', h.d); s.setProperty('--roof', h.r); s.setProperty('--roof2', h.s); };

  /* ---------- 말 ---------- */
  const bat = (n) => [1, 1, 0, 1, 0, 0, 1, 1, 1, 0][n % 10]; // 숫자를 읽을 때 받침이 있는지(10은 십)
  const j = (n, p, q) => n + (bat(n) ? p : q);
  const MANY = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const clock = (s) => { s = Math.round(s); return s < 60 ? s + '초' : Math.floor(s / 60) + '분' + (s % 60 ? ' ' + (s % 60) + '초' : ''); };
  const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function whyText(a, b, n) {
    const w = C.why(a, b, n);
    if (w.kind === 'add') return `${j(n, '은', '는')} ${j(a, '과', '와')} ${j(b, '을', '를')} 더한 수예요.`;
    if (w.kind === 'count') return `${j(n, '은', '는')} ${a} × ${j(w.k, '이에요', '예요')}. ${MANY[Math.abs(w.off)]} 마리 ${w.off < 0 ? '모자라요' : '많아요'}.`;
    if (w.kind === 'swap') return '십의 자리와 일의 자리가 바뀌었어요.';
    if (w.kind === 'other') return `${j(n, '은', '는')} ${w.a} × ${j(w.b, '이에요', '예요')}.`;
    return '';
  }

  /* ---------- 그림 조각 ---------- */
  const lockSvg = (half) => `<svg class="lk" viewBox="0 0 30 34" aria-hidden="true"><path d="${half ? 'M8 10V7a7 7 0 0 1 14 0v8' : 'M8 15v-5a7 7 0 0 1 14 0v5'}" fill="none" stroke="#1B2440" stroke-width="4.500"/><rect x="3" y="14" width="24" height="18" rx="3" fill="#1B2440"/><circle cx="15" cy="21" r="3" fill="#FFD447"/><path d="M13.500 21h3l1 7h-5z" fill="#FFD447"/></svg>`;
  const LOCK = lockSvg(false), HALF = lockSvg(true);
  const EYES = '<svg class="eyes" viewBox="0 0 34 18" aria-hidden="true"><ellipse cx="9" cy="9" rx="7" ry="8" fill="#fff"/><ellipse cx="25" cy="9" rx="7" ry="8" fill="#fff"/><circle cx="10" cy="10" r="3.400" fill="#1B2440"/><circle cx="24" cy="10" r="3.400" fill="#1B2440"/></svg>';
  const WATCH = '<svg class="wt" viewBox="0 0 44 50" aria-hidden="true"><path d="M17 1h10v7H17zM35 8l6 6-4 4-6-6z" fill="#FFD447"/><circle cx="22" cy="28" r="21" fill="#FFD447"/><circle cx="22" cy="28" r="15" fill="#fff"/><path d="M22 28V13a15 15 0 0 1 13 22.500z" fill="#D2361F"/><circle cx="22" cy="28" r="3" fill="#1B2440"/></svg>';
  const SAY = { new: '아직 안 풀었어요', good: '외웠어요', slow: '느려요', miss: '자꾸 틀려요', half: '한 번 더 맞히면 열려요' };
  // 창문에 보일 상태. 자물쇠는 틀린 뒤 한 번 맞히면 고리가 올라간다
  const stx = (h, k) => { const s = C.state(h, k); return s === 'miss' && C.streak(C.cell(h, k).h) ? 'half' : s; };
  const cls = (s) => (s === 'half' ? 'miss' : s);
  const put = (svg, x, y, w, h, c = '') => svg.replace('<svg class="', `<svg x="${x}" y="${y}" width="${w}" height="${h}" class="${c} `);

  // 묶음 그림: 세로로 a개씩, 가로로 b마리. from 까지는 아는 것, 그다음부터는 새로 더하는 묶음
  function picture(a, b, { w = 600, h = 400, side = false, from = 0, ask = '', twin = false } = {}) {
    const small = w < 480, foot = small ? 28 : 42, left = side ? Math.min(h * .16, 64) : 0, aw = w - left - 10;
    const f0 = Math.min(aw / b * .92, h * .2, 92), room = h - f0 - foot - 10; // f0 얼굴, gx 묶음 사이, gy 점 사이
    const gx = Math.min(aw / b, Math.max(f0 * 1.12, Math.min(room / a, 84) * 1.7)), gy = Math.min(room / a, 84, gx * .86);
    const f = Math.min(f0, gx * .94), x0 = left + (w - left - gx * b) / 2, y0 = f + 5 + Math.max(0, (room - gy * a) / 2), r = Math.min(gx * .36, gy * .38, 27), dot = A.who[a].dot;
    let s = '';
    for (let i = 1; i <= b; i++) {
      const x = x0 + gx * (i - 1), cx = x + gx / 2, fresh = from && i > from;
      let g = fresh ? `<rect x="${x + 1}" y="${y0 - f - 3}" width="${gx - 2}" height="${f + gy * a + foot + 4}" fill="#FFE07A"/>` : '';
      g += put(A.face(a, i), x + (gx - f) / 2, y0 - f - 1, f, f);
      for (let y = 0; y < a; y++) g += `<circle cx="${cx.toFixed(1)}" cy="${(y0 + gy * (y + .5)).toFixed(1)}" r="${r.toFixed(1)}" fill="${dot}"/>`;
      const end = i === b, known = from && i === from, t = end && ask ? ask : a * i, fs = Math.min(small ? 19 : 30, gx * .5), ty = y0 + gy * a + foot * .68;
      if (known || (end && !from)) g += `<rect x="${cx - fs * .82}" y="${ty - fs * .86}" width="${fs * 1.64}" height="${fs * 1.14}" fill="#1B2440"/>`;
      if (end && from) g += `<rect x="${cx - fs * .85}" y="${ty - fs * .88}" width="${fs * 1.7}" height="${fs * 1.18}" fill="#fff" stroke="#1B2440" stroke-width="2.500"/>`;
      g += `<text x="${cx}" y="${ty}" text-anchor="middle" font-size="${fs}" fill="${known || (end && !from) ? '#fff' : end ? '#D2361F' : '#5B6678'}">${t}</text>`;
      s += fresh ? `<g class="new1">${g}</g>` : `<g>${g}</g>`;
    }
    if (side) for (let y = 0; y < a; y++) { const q = Math.min(gy * .98, left - 4); s += put(A.face(b, y + 1), x0 - q - 6, y0 + gy * y + (gy - q) / 2, q, q); }
    if (twin) for (let y = 0; y < a; y++) s += `<rect x="${x0 + 1}" y="${y0 + gy * y + 1}" width="${gx * b - 2}" height="${gy - 2}" fill="none" stroke="${A.who[b].dot}" stroke-width="2.500"/>`;
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${A.who[a].name} ${b}마리에 ${A.who[a].part} ${a}개씩">${s}</svg>`;
  }
  let refit = null; // 화면 크기가 바뀌면 다시 그린다
  const fit = (box, a, b, o) => { box.innerHTML = ''; box.innerHTML = picture(a, b, { w: Math.max(240, box.clientWidth), h: Math.max(150, box.clientHeight), ...o }); refit = () => box.isConnected && fit(box, a, b, o); };

  const FLOOR = { // 문, 벽 위, 벽 아래, 바닥
    2: ['#2A3F7A', '#E4EEF6', '#9CC3DF', '#6E93B0'], 3: ['#2C7A58', '#E5F0DF', '#9FCBA2', '#6E9A73'], 4: ['#8F5526', '#F4EAD6', '#DDBB88', '#AC8856'], 5: ['#C7365F', '#FBE8EC', '#F0A9BC', '#BC7488'],
    6: ['#A66A08', '#FAF0CE', '#EBC964', '#B6953B'], 7: ['#B92D1D', '#F6E4DE', '#E3A091', '#AB6D60'], 8: ['#67399C', '#EEE6F6', '#C0A3DE', '#8C6FAA'], 9: ['#B9530C', '#FCEBD9', '#F3B57F', '#BC824E'],
  };
  const door = (a, b) => `<svg class="door in" viewBox="0 0 400 520" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <rect x="50" y="14" width="300" height="506" fill="#fff"/><path d="M50 14h300v8H50zM342 14h8v506h-8z" fill="#CBD3DB"/>
    <rect x="72" y="36" width="256" height="484" fill="#FFD447"/><rect x="72" y="448" width="256" height="72" fill="#E9B227"/>
    <g class="hop">${put(A.animal(a, b), 88, 236, 224, 238)}</g>
    <g class="leaf"><rect x="72" y="36" width="256" height="484" fill="${FLOOR[a][0]}"/><path d="M104 268h192v212H104z" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="9"/>
      <circle cx="200" cy="152" r="66" fill="#fff" fill-opacity=".9"/><circle cx="200" cy="152" r="54" fill="#101A38"/>
      <g class="eyes"><ellipse cx="180" cy="152" rx="15" ry="19" fill="#fff"/><ellipse cx="220" cy="152" rx="15" ry="19" fill="#fff"/><circle cx="185" cy="155" r="8" fill="#101A38"/><circle cx="225" cy="155" r="8" fill="#101A38"/></g>
      <rect x="292" y="286" width="17" height="78" rx="8" fill="#EEF2F5"/><path d="M266 320h40l6 88h-52z" fill="#3A6EA5"/><path d="M273 320c0-20 26-20 26 0" fill="none" stroke="#3A6EA5" stroke-width="6"/><path d="M268 356h40l1 18h-43z" fill="#fff"/></g>
    <rect x="24" y="512" width="352" height="8" fill="#1B2440" fill-opacity=".28"/></svg>`;

  /* ---------- 화면 쌓기(뒤로 가기로 닫힌다) ---------- */
  const stack = [];
  const enter = (close) => { stack.push(close); history.pushState({ d: stack.length }, ''); };
  const swap = (close) => { stack[stack.length - 1] = close; };
  const back = () => history.back();
  history.replaceState({ d: 0 }, '');
  addEventListener('popstate', (e) => { const d = (e.state && e.state.d) || 0; while (stack.length > d) stack.pop()(); if (d > stack.length) history.go(stack.length - d); });
  const sheet = (html) => { veil.innerHTML = html; veil.hidden = false; const b = $('.x', veil); if (b) b.focus({ preventScroll: true }); };
  const shut = () => { veil.hidden = true; veil.innerHTML = ''; };
  const openSheet = (html) => { if (veil.hidden) enter(shut); sheet(html); };

  /* ---------- 집 ---------- */
  let view = 'home', was = {}, shown = {}, timers = [], only = 0, told = null;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const calmDown = () => { timers.forEach(clearTimeout); timers = []; };
  function winIn(k) {
    const { a, b } = C.fact(k), s = shown[k], t = C.twin(k), n = a * b;
    if (s === 'good') return A.face(a, b) + `<b>${n}</b>`;
    if (s === 'slow') return `<b>${n}</b>`;
    if (s === 'miss') return LOCK;
    if (s === 'half') return HALF;
    return t && t !== k && shown[t] === 'good' ? `<b>${n}</b>` : ''; // 바꾼 것을 외웠으면 답이 비친다
  }
  const label = (k) => { const { a, b } = C.fact(k); return `${a} 곱하기 ${b}, ${SAY[shown[k]]}`; };
  function redraw(k) { const el = $(`[data-c="${k}"]`, app); if (!el) return; el.className = 'w ' + cls(shown[k]); el.innerHTML = winIn(k); el.setAttribute('aria-label', label(k)); }
  const tally = () => C.ALL.reduce((o, k) => { o[cls(shown[k])]++; return o; }, { good: 0, slow: 0, miss: 0, new: 0 });
  const full = (a) => C.danKeys(a).every((k) => shown[k] === 'good');
  function roofTop() {
    const done = C.DANS.filter(full), up = $$('.up', app);
    up[0].innerHTML = done.slice(0, 5).map((a) => A.animal(a, 5)).join(''); up[1].innerHTML = done.slice(5).map((a) => A.animal(a, 5)).join('');
    C.DANS.forEach((a) => $(`[data-f="${a}"]`, app).classList.toggle('full', full(a)));
  }
  function board() {
    const n = tally(), el = $('.board', app);
    if (n.new === 72) { el.innerHTML = '문제를 맞히면 창문에 불이 켜져요.'; return; }
    el.innerHTML = [['good', '외웠어요', ''], ['slow', '느려요', ''], ['miss', '자꾸 틀려요', LOCK], ['new', '아직', '']].map(([s, t, i]) => `<span><i class="w ${s}">${i}</i><em>${t}</em><b>${n[s]}</b></span>`).join('');
  }
  // 불이 켜진 가게가 지금 할 일이다. 자물쇠가 있으면 약한 것부터, 없으면 다음 단
  function litShop() {
    const h = H(), weak = C.weak(h), next = only || C.nextDan(h);
    if (only && C.danKeys(only).every((k) => C.state(h, k) === 'new')) return 1;
    return weak.some((k) => C.state(h, k) === 'miss') || (!next && weak.length) || weak.length > 5 || (next && !weak.length && C.faded(h, today()).length > 5) ? 2 : 1;
  }
  function shops() {
    const h = H(), weak = C.weak(h), next = only || C.nextDan(h);
    const tried = next && C.danKeys(next).some((k) => C.state(h, k) !== 'new');
    const lit = litShop();
    const last = h.range && h.runs[C.rangeKey(h.range)], old = C.faded(h, today());
    const icons = weak.slice(0, 10).map((k) => (C.state(h, k) === 'miss' ? (stx(h, k) === 'half' ? HALF : LOCK) : '<i class="ct"></i>')).join('');
    return [
      next ? `<button class="shop ${lit === 1 ? 'on' : ''}" data-act="dan" data-a="${next}"><span class="s">${next}단 ${only && tried ? '한 번 더' : '풀기'}</span><span class="in">${A.animal(next)}</span></button>`
        : `<button class="shop ${lit === 1 ? 'on' : ''}" data-act="review"><span class="s">전에 외운 것 다시 풀기</span><span class="in">${C.DANS.slice(0, 5).map((a) => A.animal(a)).join('')}</span></button>`,
      next && !weak.length && old.length > 5 ? `<button class="shop ${lit === 2 ? 'on' : ''}" data-act="review"><span class="s">전에 외운 것 다시 풀기</span><span class="in">${old.slice(0, 10).map(() => '<i class="lt"></i>').join('')}</span></button>`
        : `<button class="shop ${lit === 2 ? 'on' : ''}" data-act="weak" ${weak.length ? '' : 'disabled'}><span class="s">약한 것만 모아 풀기</span><span class="in">${icons || '<p>지금은 없어요</p>'}</span></button>`,
      `<button class="shop" data-act="runset"><span class="s">도전 20문제</span><span class="in">${WATCH}${last ? `<p>지난번 ${clock(last.last)}</p>` : ''}</span></button>`,
    ].join('');
  }
  function home() {
    view = 'home'; calmDown(); paint();
    const h = H(), flips = Object.keys(was);
    shown = {}; C.ALL.forEach((k) => { shown[k] = was[k] || stx(h, k); });
    const next = litShop() === 1 ? only || C.nextDan(h) : 0;
    app.innerHTML = `<div class="town"></div><div class="home"><div class="roof"><div class="up"></div><div class="up r"></div>
      <svg class="tank" viewBox="0 0 92 64" aria-hidden="true"><path d="M12 64V46h6v18zM74 64V46h6v18z" fill="#54606B"/><rect x="6" y="12" width="80" height="38" rx="5" fill="#F2B418"/><rect x="14" y="4" width="64" height="12" rx="4" fill="#D99A0B"/><path d="M6 24h80M6 36h80" stroke="#D99A0B" stroke-width="3"/></svg>
      <div class="sign" aria-hidden="true"><span>구</span><span>구</span><span>단</span><span class="y">9</span><span>층</span><span>집</span></div><div class="para"></div></div>
      <div class="wall"><div class="row cols" aria-hidden="true"><i></i>${NUM.map((x) => `<i>×${x}</i>`).join('')}</div>
      ${[...C.DANS].reverse().map((a) => `<div class="row floor ${a === next ? 'on' : ''}" data-f="${a}"><button class="dan" data-act="dan" data-a="${a}" aria-label="${a}단 풀기">${A.face(a)}<b>${a}단</b></button>${NUM.map((b) => { const k = C.key(a, b); return `<button class="w ${cls(shown[k])}" data-act="look" data-c="${k}" aria-label="${label(k)}">${winIn(k)}</button>`; }).join('')}</div>`).join('')}</div>
      <div class="board"></div><div class="shops">${shops()}</div>
      <div class="street"><button data-act="houses"><i class="chip"></i>${HOUSE[db.cur].name}</button><button data-act="teacher">선생님</button></div></div>`;
    board(); roofTop(); scrollTo(0, 0);
    flips.forEach((k, i) => later(() => {
      shown[k] = stx(h, k); redraw(k); const t = C.twin(k); if (t && t !== k) redraw(t);
      const el = $(`[data-c="${k}"]`, app); if (el) el.classList.add('pop'); board(); if (i === flips.length - 1) roofTop();
    }, calm ? 0 : 420 + i * 130));
    if (told) tell(flips.filter((k) => !LIT.includes(cls(was[k])) && LIT.includes(cls(stx(h, k)))).length, flips.length);
    was = {};
    if (!calm) later(peek, 900);
  }
  // 다 풀고 돌아오면 지붕 간판이 잠깐 결과로 바뀐다
  const LIT = ['good', 'slow'];
  function tell(lit, flips) {
    const { name, n, ok } = told, roof = $('.roof', app), once = n === 1 ? (ok ? '한 번에 맞혔어요.' : '') : ok === n ? `${n}문제를 모두 한 번에 맞혔어요.` : ok ? `${n}문제 중 ${ok}문제를 한 번에 맞혔어요.` : '';
    told = null; roof.classList.add('told');
    roof.insertAdjacentHTML('beforeend', `<div class="note" role="status"><b>${name} 다 풀었어요.</b>${once ? `<i>${once}</i> ` : ''}${lit ? `<i>새로 켜진 창문 ${lit}개</i>` : ''}</div>`);
    later(() => { roof.classList.remove('told'); $('.note', roof).remove(); }, 2400 + flips * 130);
  }
  // 불 꺼진 창에서 가끔 누가 내다본다
  function peek() {
    if (view !== 'home') return;
    const dark = $$('.wall .w.new', app).filter((w) => !w.firstElementChild), w = dark[Math.floor(Math.random() * dark.length)];
    if (w && !document.hidden) { w.insertAdjacentHTML('beforeend', EYES); const e = w.lastElementChild; e.addEventListener('animationend', () => e.remove()); }
    later(peek, 1300 + Math.random() * 1200);
  }

  /* ---------- 창문 하나 크게 보기 ---------- */
  let L = null;
  function look(a, b, turned) {
    L = { a, b }; const p = A.who[a];
    openSheet(`<div class="box look" role="dialog" aria-modal="true" aria-label="${a} 곱하기 ${b}"><button class="x" data-act="close">닫기</button>
      <p class="eq">${a} × ${b} = <b>${a * b}</b></p><p class="say">${p.name} ${b}마리, ${p.part} ${a}개씩</p><div class="pic"></div>
      <div class="acts"><button class="btn" data-act="less" ${b < 2 ? 'disabled' : ''}>한 마리 빼기</button><button class="btn" data-act="more" ${b > 8 ? 'disabled' : ''}>한 마리 더</button><button class="btn" data-act="turn" ${b < 2 ? 'disabled' : ''}>돌리기</button>${view === 'home' ? `<button class="btn go" data-act="dan" data-a="${a}">${a}단 풀기</button>` : ''}</div></div>`);
    const box = $('.pic', veil); fit(box, a, b, { side: b > 1 }); if (turned) box.firstElementChild.classList.add('turn');
  }

  /* ---------- 문제 풀기 ---------- */
  let P = null;
  const clk = () => performance.now() - P.pause;
  const leave = () => { calmDown(); if (P) clearInterval(P.tick); P = null; home(); };
  function start(mode, o) {
    const first = !stack.length; shut(); if (first) enter(leave); else swap(leave);
    calmDown(); if (P) clearInterval(P.tick); view = 'play';
    P = { mode, a: 0, range: null, need: {}, filler: [], ...o, typed: '', phase: 'ask', pause: 0, split: [] };
    P.S = new C.Session(P.list, { need: P.need, filler: P.filler, tries: mode === 'run' ? 8 : 3 }); P.seen = {};
    const old = mode === 'run' && H().runs[C.rangeKey(P.range)]; P.old = old || null;
    const mid = mode === 'run' ? `<div class="track" aria-hidden="true"><i></i>${old ? '<span class="pin old">지난번</span>' : ''}<span class="pin me">나</span></div>` : `<div class="strip" aria-hidden="true">${P.S.goal.map((k) => `<i class="w new" data-s="${k}"></i>`).join('')}</div>`;
    const tag = mode === 'run' ? '<div class="plate clock">0:00</div>' : mode === 'dan' ? `<div class="plate">${A.face(P.a)}${P.a}단</div>` : `<div class="plate">${mode === 'weak' ? LOCK + '약한 것' : '다시 풀기'}</div>`;
    app.innerHTML = `<div class="play"><header class="bar"><button class="plate" data-act="out">나가기</button>${mid}${tag}</header>
      <div class="stage"><section class="scene"></section><section class="pad"><div class="keypad"><div class="disp" role="status"></div>
      <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-k="${n}">${n}</button>`).join('')}<button class="del" data-k="d">지우기</button><button data-k="0">0</button><button class="ok" data-k="ok">열기</button></div></div></section></div></div>`;
    if (mode === 'run') { P.t0all = clk(); P.tick = setInterval(race, 200); }
    ask();
  }
  function ask() {
    const q = P.S.next(); if (!q) return finish();
    Object.assign(P, { q, typed: '', phase: 'ask', t0: clk(), at: 0, away: false, tries: 0 });
    const c = FLOOR[q.a], s = $('.play', app).style; s.setProperty('--wu', c[1]); s.setProperty('--wl', c[2]); s.setProperty('--wf', c[3]);
    $('.scene', app).innerHTML = door(q.a, q.b) + (P.mode === 'run' ? '' : '<button class="idk" data-act="idk">모르겠어요</button>');
    $$('.strip .w', app).forEach((w) => w.classList.toggle('now', w.dataset.s === q.k));
    disp('');
  }
  function disp(c) {
    const { a, b } = P.q, el = $('.disp', app); el.className = 'disp ' + c;
    el.innerHTML = `<span>${a}</span><span>×</span><span>${b}</span><span>=</span><span class="slot ${!P.typed && !c ? 'caret' : ''}">${P.typed}</span>`;
    $('.keys .ok', app).disabled = !P.typed;
  }
  function press(v) {
    if (!P || P.phase === 'open' || !veil.hidden) return;
    if (v === 'd') P.typed = P.typed.slice(0, -1);
    else if (v === 'ok') return check();
    else if (P.typed.length > 1 || (!P.typed && v === '0')) return;
    else { P.typed += v; P.at = clk(); }
    disp('');
  }
  function mark(ok) { // 지도에 적는다
    const { k } = P.q, h = H(); if (!was[k]) was[k] = stx(h, k);
    const sec = P.away ? 45 : Math.min(45, Math.max(.3, ((P.at || clk()) - P.t0) / 1000));
    C.record(h, k, ok, sec, today()); P.S.answer(ok); save();
    const w = $(`.strip [data-s="${k}"]`, app); if (w) { const s = stx(h, k); w.className = 'w now ' + cls(s); w.innerHTML = s === 'miss' ? LOCK : s === 'half' ? HALF : s === 'good' ? A.face(P.q.a, P.q.b) : ''; }
    if (P.mode === 'run') { const n = P.S.total - P.S.todo.length - P.S.back.length; while (P.split.length < n) P.split.push((clk() - P.t0all) / 1000); race(); }
  }
  function check() {
    if (!P.typed) return;
    const { a, b } = P.q, n = +P.typed, right = n === a * b;
    if (P.phase === 'ask') {
      mark(right);
      if (right) return opened();
      if (P.mode === 'run') return flash(n);
      return teach(n);
    }
    if (right) return opened();
    P.tries++; P.typed = ''; disp('no'); teach(null, true);
  }
  function opened() {
    P.phase = 'open'; disp('yes'); const s = $('.scene', app), t = $('.teach', s); if (t) t.remove();
    const d = $('.door', s); d.classList.remove('in'); d.classList.add('open'); const i = $('.idk', s); if (i) i.remove();
    later(ask, P.mode === 'run' ? 330 : 680);
  }
  function flash() { // 도전에서 틀리면 답만 보여 주고 넘어간다
    const { a, b } = P.q; P.phase = 'open'; disp('no');
    $('.scene', app).insertAdjacentHTML('beforeend', `<div class="flash">${a} × ${b} = <b>${a * b}</b></div>`); later(ask, 1500);
  }
  function teach(n, show) {
    const { a, b } = P.q, h = show ? P.hint : (P.hint = C.hint(H(), a, b, n)), ans = a * b, s = $('.scene', app);
    const t = $('.teach', s); if (t) t.remove(); const i = $('.idk', s); if (i) i.remove();
    P.phase = 'teach'; if (!show) { P.typed = ''; disp('no'); }
    const why = n ? whyText(a, b, n) : '', k = h.from, gap = b - k;
    const todo = show ? `${ans}${bat(ans) ? '을' : '를'} 눌러 문을 열어요.`
      : h.kind === 'twin' ? `${h.a} × ${h.b} = ${j(ans, '이에요', '예요')}. ${a} × ${j(b, '은', '는')}?`
        : !k ? `한 마리에 ${a}개예요. ${a} × ${j(b, '은', '는')}?`
          : `${a} × ${k} = ${a * k}, 여기에 ${j(a, '을', '를')} ${gap > 1 ? MANY[gap] + ' 번 ' : ''}더하면?`;
    s.insertAdjacentHTML('beforeend', `<div class="teach">${why ? `<p class="why">${why}</p>` : ''}<div class="pic"></div><p class="todo">${todo}</p></div>`);
    fit($('.teach .pic', s), a, b, h.kind === 'twin' ? { side: true, twin: true, ask: show ? '' : '?' } : { from: k, ask: show ? '' : '?' });
  }
  function race() {
    if (!P || P.mode !== 'run') return;
    const sec = (clk() - P.t0all) / 1000, n = P.S.total, me = P.split.length / n * 100;
    $('.clock', app).textContent = mmss(sec); $('.track i', app).style.width = me + '%'; $('.pin.me', app).style.left = me + '%';
    const g = $('.pin.old', app); if (g) g.style.left = C.ghostAt(P.old.split, sec) / P.old.split.length * 100 + '%';
  }
  function finish() {
    if (P.mode !== 'run') { told = { name: P.name || { dan: P.a + '단을', weak: '약한 것을', review: '전에 외운 것을' }[P.mode], n: P.S.goal.length, ok: P.S.firstRight }; return back(); }
    clearInterval(P.tick); const sec = P.split[P.split.length - 1], h = H(), missed = P.S.wrong.slice(), range = P.range;
    const r = C.saveRun(h, range, sec, P.split, missed); h.range = range; save();
    const first = P.S.total - P.S.log.filter((x) => !x.good && x.kind === 'new').length; P = null; view = 'end'; swap(home);
    const diff = r.before === null ? 0 : Math.round(r.before) - Math.round(sec);
    const line = r.before === null ? '첫 기록이에요. 다음에는 지난번의 나와 달려요.' : diff > 0 ? `지난번보다 ${clock(diff)} 빨라요.` : diff < 0 ? `지난번보다 ${clock(-diff)} 더 걸렸어요.` : '지난번과 같아요.';
    const pals = range.map((x) => A.animal(x, r.newBest ? 9 : 0)), cut = Math.ceil(pals.length / 2);
    app.innerHTML = `<div class="town"></div><div class="end"><div class="eroof"><div class="up">${pals.slice(0, cut).join('')}</div><div class="sign" role="img" aria-label="${clock(sec)}">${[...clock(sec)].map((c) => (c === ' ' ? '<u></u>' : `<span class="${/\d/.test(c) ? 'y' : ''}">${c}</span>`)).join('')}</div><div class="up r">${pals.slice(cut).join('')}</div><div class="para"></div></div>
      <div class="ewall">${r.before !== null && r.newBest ? '<p class="newb">새 기록</p>' : ''}<p class="big">${line}</p><p>한 번에 맞힌 문제 ${first} / 20${r.best !== null && !r.newBest ? `, 가장 빠른 기록 ${clock(r.best)}` : ''}</p>
      ${missed.length ? `<div class="missed">${missed.map((k) => { const { a, b } = C.fact(k); return `<button data-act="look" data-c="${k}">${a} × ${b} = <b>${a * b}</b></button>`; }).join('')}</div>` : ''}
      <div class="acts">${missed.length ? '<button class="btn go" data-act="missed">틀린 것 풀기</button>' : ''}<button class="btn ${missed.length ? '' : 'go'}" data-act="again">한 번 더</button><button class="btn" data-act="out">집으로</button></div></div></div>`;
    E = { missed, range };
  }
  let E = null;
  const known = () => C.shuffle(C.ALL.filter((k) => C.state(H(), k) === 'good')).slice(0, 12);
  const goDan = (a) => start('dan', { a, list: C.planDan(H(), a) });
  const goWeak = () => { const p = C.planWeak(H()); start('weak', { ...p, filler: known() }); };
  const goList = (ks) => { const need = {}; ks.forEach((k) => { need[k] = C.state(H(), k) === 'miss' ? Math.max(1, 2 - C.streak(C.cell(H(), k).h)) : 1; }); start('weak', { name: '틀린 것을', list: C.shuffle(ks), need, filler: known() }); };
  const goRun = (range) => start('run', { range, list: C.planRun(range) });

  /* ---------- 도전할 단 고르기 ---------- */
  let R = [];
  function runSet(pre) {
    const h = H(), tried = C.DANS.filter((a) => C.danKeys(a).some((k) => C.state(h, k) !== 'new'));
    R = pre || h.range || (tried.length ? tried : [2, 5]); R = [...R];
    openSheet(`<div class="box" role="dialog" aria-modal="true" aria-label="도전 20문제"><button class="x" data-act="close">닫기</button><h2>어느 단을 섞을까요?</h2>
      <div class="pick">${C.DANS.map((a) => `<button data-act="mix" data-a="${a}">${A.face(a)}${a}단</button>`).join('')}</div><p class="rec"></p><div class="acts"><button class="btn go" data-act="run" style="min-width:240px">20문제 시작</button></div></div>`);
    mixed();
  }
  function mixed() {
    $$('.pick button', veil).forEach((b) => b.setAttribute('aria-pressed', R.includes(+b.dataset.a)));
    const r = H().runs[C.rangeKey(R)]; $('.rec', veil).textContent = r ? `지난번 ${clock(r.last)}, 가장 빠른 기록 ${clock(r.best)}` : ''; $('[data-act=run]', veil).disabled = !R.length;
  }

  /* ---------- 다른 집, 선생님 ---------- */
  function houses() {
    openSheet(`<div class="box" role="dialog" aria-modal="true" aria-label="집 고르기"><button class="x" data-act="close">닫기</button><h2>내 집을 골라요</h2>
      <div class="houses">${HOUSE.map((x, i) => `<button class="hs" data-act="house" data-i="${i}" aria-pressed="${i === db.cur}"><i style="background:${x.r}"></i><span class="mini" style="background:${x.b}">${[...C.DANS].reverse().map((a) => C.danKeys(a).map((k) => `<u class="${cls(C.state(db.houses[i] || C.newHouse(), k))}"></u>`).join('')).join('')}</span>${x.name}</button>`).join('')}</div></div>`);
  }
  let T = 7;
  const link = (a) => new URL('./?dan=' + a, location.href.split(/[?#]/)[0]).href;
  function teacher() {
    const ic = (s, i) => `<dt><i class="w ${s}" style="display:flex">${i}</i></dt>`;
    openSheet(`<div class="box tch" role="dialog" aria-modal="true" aria-label="선생님"><button class="x" data-act="close">닫기</button><h2>선생님</h2>
      <h3>한 단만 정해서 보내기</h3><div class="dans">${C.DANS.map((a) => `<button data-act="tdan" data-a="${a}">${a}단</button>`).join('')}</div>
      <div class="link"><canvas width="10" height="10" role="img" aria-label="QR 코드"></canvas><div><p class="lt"></p><input readonly aria-label="보낼 주소"><button class="btn" data-act="copy">주소 복사</button></div></div>
      <h3>창문 읽는 법</h3><dl>${ic('good', '')}<dd>5초 안에 맞혔습니다. ×1 문제에 오래 걸리는 학생은 8초까지 늘려 줍니다.</dd>${ic('slow', '')}<dd>맞혔지만 시간이 더 걸렸습니다.</dd>${ic('miss', LOCK)}<dd>틀렸습니다. 이어서 두 번 맞히면 열립니다.</dd></dl>
      <h3>기록</h3><p>기록은 이 기기에만 저장됩니다. 한 기기를 여러 반이 쓰면 반마다 다른 색 집을 쓰게 하세요.</p><div class="acts" style="justify-content:flex-start"><button class="btn" data-act="wipe">${HOUSE[db.cur].name} 기록 지우기</button></div></div>`);
    tdan(only || T);
  }
  const qr = (fn) => { if (window.QR) return fn(); const s = document.createElement('script'); s.src = 'js/qr.js?v=10'; s.onload = fn; document.head.append(s); };
  function tdan(a) {
    T = a; $$('.dans button', veil).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.a === a));
    $('.lt', veil).textContent = `이 주소로 들어오면 ${a}단 문제가 바로 시작됩니다.`; $('.link input', veil).value = link(a);
    qr(() => { const c = $('.link canvas', veil); if (!c) return; const m = QR.encode(link(a)), z = 6, q = 2, x = c.getContext('2d'); c.width = c.height = (m.size + q * 2) * z; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#1B2440'; for (let v = 0; v < m.size; v++) for (let u = 0; u < m.size; u++) if (m.get(u, v)) x.fillRect((u + q) * z, (v + q) * z, z, z); });
  }
  async function copy(btn) {
    const i = $('.link input', veil); let ok = false;
    try { await navigator.clipboard.writeText(i.value); ok = true; } catch (e) { i.focus(); i.select(); try { ok = document.execCommand('copy'); } catch (x) { ok = false; } }
    btn.textContent = ok ? '복사했습니다' : '주소를 길게 눌러 복사하세요'; setTimeout(() => { btn.textContent = '주소 복사'; }, 1800);
  }

  /* ---------- 누르기 ---------- */
  const ACT = {
    dan: (e) => goDan(+e.dataset.a), weak: goWeak, review: () => start('review', { list: C.planReview(H(), today()), filler: known() }),
    look: (e) => { const { a, b } = C.fact(e.dataset.c); look(a, b); }, less: () => look(L.a, L.b - 1), more: () => look(L.a, L.b + 1), turn: () => look(L.b, L.a, true),
    close: back, out: back, idk: () => { if (P && P.phase === 'ask') { P.at = 0; mark(false); teach(0); } },
    runset: () => runSet(), mix: (e) => { const a = +e.dataset.a; R = R.includes(a) ? R.filter((x) => x !== a) : [...R, a].sort(); mixed(); }, run: () => goRun(R),
    again: () => goRun(E.range), missed: () => goList(E.missed),
    houses, house: (e) => { db.cur = +e.dataset.i; H(); save(); home(); back(); },
    teacher, tdan: (e) => tdan(+e.dataset.a), copy,
    wipe: (e) => { if (!e.dataset.sure) { e.dataset.sure = 1; e.textContent = '한 번 더 누르면 지워집니다'; return; } db.houses[db.cur] = C.newHouse(); save(); home(); back(); },
  };
  let down = 0;
  document.addEventListener('pointerdown', (e) => { const k = e.target.closest('[data-k]'); if (!k || e.button) return; e.preventDefault(); down = performance.now(); press(k.dataset.k); });
  document.addEventListener('click', (e) => {
    const k = e.target.closest('[data-k]'); if (k) { if (performance.now() - down > 700) press(k.dataset.k); return; }
    const b = e.target.closest('[data-act]'); if (b && !b.disabled) return ACT[b.dataset.act](b);
    if (e.target === veil) back();
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { if (stack.length) back(); return; }
    if (view !== 'play' || !veil.hidden) return;
    const go = e.key === 'Enter' || e.key === ' ';
    if (go && e.target.closest('button')) return;
    const v = /^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' || e.key === 'Delete' ? 'd' : go ? 'ok' : ''; if (!v) return;
    e.preventDefault(); if (e.repeat) return;
    const el = $(`[data-k="${v}"]`, app); el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 110); press(v);
  });
  let hid = 0;
  document.addEventListener('visibilitychange', () => { if (!P) return; if (document.hidden) { hid = performance.now(); P.away = true; } else if (hid) { P.pause += performance.now() - hid; hid = 0; } });
  let rs = 0;
  addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => refit && refit(), 150); });

  /* ---------- 시작 ---------- */
  const want = new URLSearchParams(location.search).get('dan') || '';
  const dans = want === 'all' ? [...C.DANS] : [...new Set(want.split(/[^2-9]+/).filter(Boolean).map(Number))].filter((a) => C.DANS.includes(a)).sort();
  if (dans.length === 1) only = dans[0];
  home();
  if (only) goDan(only); else if (dans.length > 1) runSet(dans);
})();
