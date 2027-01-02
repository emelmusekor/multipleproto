// 그림. 층마다 사는 동물이 다르고, 세어 볼 곳(발, 뿔, 팔, 점, 꼬리)의 수가 그 층의 단과 같다.
(function (root) {
  const INK = '#1B2440';
  const eye = (x, y, r = 3.6) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.5}" r="${r * 0.34}" fill="#fff"/>`;
  const mir = (s) => s + `<g transform="matrix(-1 0 0 1 120 0)">${s}</g>`;
  const polar = (cx, cy, r, d) => [cx + r * Math.cos(d * Math.PI / 180), cy + r * Math.sin(d * Math.PI / 180)].map((v) => +v.toFixed(1));

  // 120×120 칸에 그린다. 바닥은 y=113.
  const body = {
    2: () => mir(`<path d="M32 54C18 62 12 78 16 92c10-2 17-11 19-22z" fill="#182650"/>`)
      + `<path d="M60 12c23 0 36 19 36 46 0 31-13 49-36 49S24 89 24 58c0-27 13-46 36-46z" fill="#2A3F7A"/>
      <path d="M60 104c-16 0-25-12-25-30 0-9 2-16 6-21-5-4-7-9-6-14 2-10 16-14 25-3 9-11 23-7 25 3 1 5-1 10-6 14 4 5 6 12 6 21 0 18-9 30-25 30z" fill="#fff"/>`
      + eye(49, 42) + eye(71, 42) + `<path d="M52 49h16l-8 10z" fill="#F58A1F"/>`
      + mir(`<path d="M34 113c-1-8 5-13 12-13 6 0 11 5 11 13z" fill="#F58A1F"/><path d="M42 113v-5M49 113v-5" stroke="#C96708" stroke-width="2"/>`),
    3: () => {
      const bumps = [-172, -149, -126, -103, -77, -54, -31, -8].map((d) => { const [x, y] = polar(60, 54, 43, d); return `<circle cx="${x}" cy="${y}" r="9" fill="#2C7A58"/>`; }).join('');
      return mir(`<rect x="36" y="92" width="17" height="21" rx="6" fill="#2C7A58"/>`)
        + bumps + `<circle cx="60" cy="54" r="44" fill="#2C7A58"/><circle cx="60" cy="56" r="33" fill="#3F9A70"/>
        <path d="M31 62c0-15 13-25 29-25s29 10 29 25c0 11-7 17-11 25-4 9-9 17-18 17s-14-8-18-17c-4-8-11-14-11-25z" fill="#74C893"/>
        <path d="M46 90c4 9 8 14 14 14s10-5 14-14c-8 4-20 4-28 0z" fill="#3F9A70"/>`
        + mir(`<path d="M37 49C26 38 21 22 24 5c12 8 23 21 28 37z" fill="#FFF6DF"/><path d="M24 5c5 3 9 7 13 11-5 1-9 2-13 2-.700-4-.6-9 0-13z" fill="#E9C98A"/>`)
        + `<path d="M48 82c1-12 5-22 12-31 7 9 11 19 12 31-7 4-17 4-24 0z" fill="#FFF6DF"/><path d="M60 51c3 4 5 8 7 12-4 2-10 2-14 0 2-4 4-8 7-12z" fill="#E9C98A"/>`
        + eye(41, 62) + eye(79, 62);
    },
    4: () => {
      const leg = (x, c) => `<rect x="${x}" y="74" width="13" height="28" fill="${c}"/><path d="M${x - 1} 92h15v15c0 4-2 6-6 6h-9c-5 0-6-7-1-8 1 0 1-1 1-3z" fill="#2F7FD1"/><rect x="${x - 2}" y="90" width="17" height="6" rx="3" fill="#BFE0FF"/>`;
      return `<path d="M98 62c8-4 12-12 10-24" fill="none" stroke="#B9763B" stroke-width="9" stroke-linecap="round"/>`
        + leg(53, '#B9763B') + leg(93, '#B9763B')
        + `<rect x="30" y="50" width="76" height="38" rx="19" fill="#D99A58"/>`
        + leg(33, '#D99A58') + leg(73, '#D99A58')
        + `<path d="M14 40c0-17 11-27 27-27s27 10 27 27-11 28-27 28-27-11-27-28z" fill="#F6E3C4"/>
        <path d="M41 13c16 0 27 10 27 27 0 3 0 6-1 9-9 0-15-6-15-15 0-8-4-15-11-21z" fill="#D99A58"/>
        <path d="M17 22C6 22 1 34 5 50c1 6 9 6 11 0 2-8 4-15 8-20z" fill="#8F5526"/><path d="M65 22c11 0 16 12 12 28-1 6-9 6-11 0-2-8-4-15-8-20z" fill="#8F5526"/>`
        + eye(31, 39) + eye(51, 39) + `<ellipse cx="41" cy="48" rx="5.500" ry="4" fill="${INK}"/><path d="M34 54c2 4 5 4 7 1 2 3 5 3 7-1" fill="none" stroke="${INK}" stroke-width="2.400" stroke-linecap="round"/>`;
    },
    5: () => {
      const p = []; for (let i = 0; i < 10; i++) p.push(polar(60, 64, i % 2 ? 24 : 45, -90 + 36 * i).join(' '));
      const dots = [0, 1, 2, 3, 4].map((i) => { const [x, y] = polar(60, 64, 43, -90 + 72 * i); const [u, v] = polar(60, 64, 30, -90 + 72 * i); return `<circle cx="${x}" cy="${y}" r="6.200" fill="#FFD3DE"/>` + (i ? `<circle cx="${u}" cy="${v}" r="2.600" fill="#D9426B"/>` : ''); }).join('');
      return `<path d="M${p.join('L')}z" fill="#F0628A" stroke="#F0628A" stroke-width="20" stroke-linejoin="round"/>` + dots
        + eye(51, 60) + eye(69, 60) + `<path d="M54 70c3 5 9 5 12 0" fill="none" stroke="${INK}" stroke-width="2.800" stroke-linecap="round"/>`;
    },
    6: () => {
      const leg = (x0, x) => `<path d="M${x0} 66L${x} 92" stroke="#4B2B23" stroke-width="5" stroke-linecap="round"/><path d="M${x - 4} 90h9v17c0 4-2 6-5 6h-9c-5 0-5-7 0-8 3-.6 5-1 5-4z" fill="#F2B418"/><rect x="${x - 5.5}" y="89" width="12" height="5" rx="2.500" fill="#FFE08A"/>`;
      return [[44, 20], [51, 38], [58, 56], [65, 74], [73, 92], [82, 110]].map(([a, b]) => leg(a, b)).join('')
        + `<path d="M22 32C18 20 12 14 5 13M36 29c0-12 4-19 11-22" fill="none" stroke="#4B2B23" stroke-width="4" stroke-linecap="round"/><circle cx="5" cy="13" r="4.500" fill="#4B2B23"/><circle cx="48" cy="7" r="4.500" fill="#4B2B23"/>
        <ellipse cx="92" cy="54" rx="25" ry="20" fill="#4B2B23"/><path d="M86 35c-4 12-4 26 0 38M101 36c-3 11-3 25 0 35" stroke="#7A4A3A" stroke-width="4" fill="none"/>
        <ellipse cx="60" cy="58" rx="15" ry="13" fill="#6B3D30"/>
        <circle cx="30" cy="48" r="22" fill="#4B2B23"/><ellipse cx="22" cy="47" rx="6" ry="7.500" fill="#fff"/><ellipse cx="38" cy="47" rx="6" ry="7.500" fill="#fff"/>`
        + eye(21, 48, 3) + eye(37, 48, 3) + `<path d="M24 60c3 3 8 3 11 0" stroke="#F2C7B5" stroke-width="2.600" fill="none" stroke-linecap="round"/>`;
    },
    7: () => {
      const d = [[60, 46, 7.5], [38, 58, 7.5], [82, 58, 7.5], [29, 79, 7], [91, 79, 7], [46, 92, 7.5], [74, 92, 7.5]];
      return `<path d="M47 20C44 11 38 7 31 8M73 20c3-9 9-13 16-12" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="31" cy="8" r="4.500" fill="${INK}"/><circle cx="89" cy="8" r="4.500" fill="${INK}"/>
      <path d="M33 42c0-17 12-28 27-28s27 11 27 28z" fill="${INK}"/>
      <path d="M60 34c27 0 44 18 44 42 0 22-18 37-44 37S16 98 16 76c0-24 17-42 44-42z" fill="#E2382B"/><path d="M60 53v60" stroke="#A81F17" stroke-width="3.500"/>`
        + d.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`).join('')
        + `<circle cx="49" cy="27" r="7.500" fill="#fff"/><circle cx="71" cy="27" r="7.500" fill="#fff"/>` + eye(50, 28, 3) + eye(70, 28, 3);
    },
    8: () => {
      const ends = [[38, 9, 88, -1], [44, 24, 106, -1], [50, 40, 110, -1], [56, 54, 111, -1]];
      const leg = ([x0, x, y]) => `<path d="M${x0} 58C${x0 - 2} 78 ${x - 2} 78 ${x} ${y}" fill="none" stroke="#8A57BE" stroke-width="11" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3.600" fill="#E6D0F7"/>`;
      return mir(ends.map(leg).join(''))
        + `<path d="M60 6c23 0 37 16 37 36 0 17-12 32-37 32S23 59 23 42C23 22 37 6 60 6z" fill="#9F6BD2"/>
        <ellipse cx="44" cy="21" rx="8" ry="5" fill="#BE93E6" transform="rotate(-30 44 21)"/>`
        + eye(47, 44, 4) + eye(73, 44, 4) + `<ellipse cx="60" cy="56" rx="5" ry="4" fill="${INK}"/><ellipse cx="38" cy="54" rx="5" ry="3" fill="#F08BB0"/><ellipse cx="82" cy="54" rx="5" ry="3" fill="#F08BB0"/>`;
    },
    9: () => {
      const tail = (i) => {
        const k = 1 - Math.abs(i - 4) * .075, c = i % 2 ? '#F7B159' : '#F19A3A';
        return `<g transform="translate(60 104) rotate(${-78 + 19.5 * i}) scale(${k.toFixed(3)})"><path d="M0 0C-6-16-13-38-11-62c1-12 6-20 11-26 5 6 10 14 11 26C13-38 6-16 0 0z" fill="${c}"/><path d="M-11-62c1-12 6-20 11-26 5 6 10 14 11 26-3-3-5 2-7.500 2S1-64 0-64s-1.500 4-3.500 4-4.500-5-7.500-2z" fill="#fff"/></g>`;
      };
      return [0, 8, 1, 7, 2, 6, 3, 5, 4].map(tail).join('')
        + `<path d="M43 113c-2-16 5-26 17-26s19 10 17 26z" fill="#D9651A"/><path d="M53 113c-2-10 2-18 7-18s9 8 7 18z" fill="#fff"/>
        <path d="M36 66l-1-24c0-4 4-5 7-2l10 11h16l10-11c3-3 7-2 7 2l-1 24c0 15-13 29-24 29S36 81 36 66z" fill="#D9651A"/>
        <path d="M36 66c8 0 14 4 17 11l7 18c-11 0-24-14-24-29zM84 66c-8 0-14 4-17 11l-7 18c11 0 24-14 24-29z" fill="#fff"/><path d="M40 46l7 8-7 4zM80 46l-7 8 7 4z" fill="#7C2F08"/>`
        + eye(49, 67, 3.4) + eye(71, 67, 3.4) + `<ellipse cx="60" cy="92" rx="5" ry="3.800" fill="${INK}"/>`;
    },
  };
  // 창문에 얼굴만 보일 때의 자리(x y 너비 높이)와 모자를 쓰는 자리(x y 크기), 안경 자리
  const at = {
    2: { face: [18, 2, 84, 62], top: [60, 15, 1], eye: [60, 42, 22] },
    3: { face: [10, 0, 100, 84], top: [60, 15, 1], eye: [60, 62, 38] },
    4: { face: [-2, 0, 86, 66], top: [41, 15, 1], eye: [41, 39, 20] },
    5: { face: [12, 2, 96, 78], top: [60, 13, .85], eye: [60, 60, 18] },
    6: { face: [-4, 2, 74, 62], top: [30, 28, .85], eye: [29.500, 48, 16] },
    7: { face: [12, 0, 96, 74], top: [60, 15, .9], eye: [60, 27, 21] },
    8: { face: [14, 0, 92, 70], top: [60, 7, 1], eye: [60, 44, 26] },
    9: { face: [8, 14, 104, 84], top: [60, 50, .8], eye: [60, 67, 22] },
  };
  // 아홉 집에 사는 동물이 저마다 다르게 꾸민다
  const wear = {
    1: () => '',
    2: () => `<path d="M0 0C-8-11-21-12-22-3s11 11 22 3zM0 0C8-11 21-12 22-3S11 8 0 0z" fill="#E2382B"/><circle r="5" cy="-1" fill="#A81F17"/>`,
    3: () => `<ellipse cy="3" rx="31" ry="7" fill="#E8C066"/><path d="M-17 2c0-16 7-21 17-21S17-14 17 2z" fill="#F4D58A"/><path d="M-17 1c8 3 26 3 34 0v-6c-8 3-26 3-34 0z" fill="#E2382B"/>`,
    4: null,
    5: () => `<path d="M-15 3L0-31 15 3c-9 4-21 4-30 0z" fill="#2F7FD1"/><path d="M-9-10l6 15M1-27l9 22" stroke="#fff" stroke-width="4"/><circle cy="-31" r="6" fill="#FFD447"/>`,
    6: () => `<path d="M-32 24C-36-16 36-16 32 24" fill="none" stroke="${INK}" stroke-width="6"/><rect x="-40" y="14" width="15" height="24" rx="7" fill="#E2382B"/><rect x="25" y="14" width="15" height="24" rx="7" fill="#E2382B"/>`,
    7: () => `<g transform="translate(13 -1)">${[0, 72, 144, 216, 288].map((d) => `<circle cx="${(9 * Math.cos(d * Math.PI / 180)).toFixed(1)}" cy="${(9 * Math.sin(d * Math.PI / 180)).toFixed(1)}" r="7" fill="#fff" stroke="#E3B8C6" stroke-width="1.500"/>`).join('')}<circle r="5.500" fill="#F2B418"/></g>`,
    8: () => `<path d="M-23 5c-1-21 9-28 23-28S24-16 23 5z" fill="#2C9C8B"/><rect x="-27" y="-1" width="54" height="11" rx="5.500" fill="#BDEBDD"/><circle cy="-25" r="8" fill="#BDEBDD"/>`,
    9: () => `<path d="M-20 4l-4-25 13 11L0-27l11 17 13-11-4 25c-12 4-28 4-40 0z" fill="#F7BF1B"/><circle cy="-4" r="4" fill="#E2382B"/><circle cx="-12" cy="-3" r="2.600" fill="#2F7FD1"/><circle cx="12" cy="-3" r="2.600" fill="#2F7FD1"/>`,
  };
  const glasses = ([x, y, d]) => { const r = Math.min(11, d * .46); return `<g fill="#fff" fill-opacity=".35" stroke="#C3261B" stroke-width="3.600"><circle cx="${x - d / 2}" cy="${y}" r="${r}"/><circle cx="${x + d / 2}" cy="${y}" r="${r}"/><path d="M${x - d / 2 + r} ${y}h${Math.max(0, d - 2 * r)}"/></g>`; };
  function dressed(a, b) {
    const p = at[a]; let w = '';
    if (b === 4) w = glasses(p.eye);
    else if (b && wear[b]) w = `<g transform="translate(${p.top[0]} ${p.top[1]}) scale(${p.top[2]})">${wear[b]()}</g>`;
    return body[a]() + w;
  }
  const cache = {};
  const svg = (a, b) => cache[a + '_' + b] || (cache[a + '_' + b] = dressed(a, b));
  // 온몸
  const animal = (a, b = 0, cls = '') => `<svg class="ani ${cls}" viewBox="-6 -24 132 140" aria-hidden="true">${svg(a, b)}</svg>`;
  // 얼굴만
  const face = (a, b = 0, cls = '') => { const f = at[a].face; const up = b ? 20 : 0; return `<svg class="face ${cls}" viewBox="${f[0]} ${f[1] - up} ${f[2]} ${f[3] + up}" aria-hidden="true">${svg(a, b)}</svg>`; };

  // 층마다: 이름, 세는 것, 점 색
  const who = {
    2: { name: '펭귄', part: '발', dot: '#F07C12' },
    3: { name: '트리케라톱스', part: '뿔', dot: '#2C7A58' },
    4: { name: '강아지', part: '발', dot: '#2F7FD1' },
    5: { name: '불가사리', part: '팔', dot: '#E2487A' },
    6: { name: '개미', part: '발', dot: '#8A4B2E' },
    7: { name: '무당벌레', part: '점', dot: '#1B2440' },
    8: { name: '문어', part: '다리', dot: '#8A57BE' },
    9: { name: '구미호', part: '꼬리', dot: '#E0741A' },
  };
  const api = { animal, face, who, INK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Art = api;
})(typeof window !== 'undefined' ? window : globalThis);
