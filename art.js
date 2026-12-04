/* Фетровые существа и полянка. Всё рисуется кодом, картинок нет. */
const INK = '#23332f';
const ring = (cx, cy, rx, ry, n, f) => Array.from({ length: n }, (_, i) => {
  const a = i / n * Math.PI * 2 - Math.PI / 2;
  return f(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, i, a);
});
// пушистый край
function fluff(cx, cy, rx, ry, n, fill) {
  const p = ring(cx, cy, rx, ry, n, (x, y) => [x, y]);
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 1; i <= n; i++) {
    const [x, y] = p[i % n], [u, v] = p[i - 1], r = (Math.hypot(x - u, y - v) * .56).toFixed(1);
    d += `A${r} ${r} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `<path d="${d}Z" fill="${fill}"/>`;
}
const stitch = (cx, cy, rx, ry, c = '#fff', o = .6) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="2" stroke-dasharray="6 5" stroke-linecap="round"/>`;
const el = (cx, cy, rx, ry, fill, rot = 0) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
const flower = (x, y, r, c) => ring(x, y, r * .8, r * .8, 5, (a, b) => `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r * .62}" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * .5}" fill="#f7c548"/>`;

function face(x, y, mood) {
  const eye = dx => mood === 'happy'
    ? `<path d="M${x + dx - 7} ${y + 2}q7 -10 14 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
    : `<g class="eye"><circle cx="${x + dx}" cy="${y}" r="7.5" fill="${INK}"/><circle cx="${x + dx + 2.5}" cy="${y - 2.8}" r="2.6" fill="#fff"/></g>`;
  const brow = mood === 'sad'
    ? `<path d="M${x - 27} ${y - 12}l12 -6M${x + 27} ${y - 12}l-12 -6" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` : '';
  const mouth = mood === 'happy' ? `<path d="M${x - 8} ${y + 10}h16q-1 12 -8 12t-8 -12z" fill="#8c2747"/><path d="M${x - 4} ${y + 19}q4 -4 8 0q-4 4 -8 0" fill="#ff8fab"/>`
    : mood === 'sad' ? `<path d="M${x - 6} ${y + 17}q6 -7 12 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M${x - 8} ${y + 11}q4 6 8 0q4 6 8 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  return eye(-20) + eye(20) + brow + el(x - 32, y + 12, 8, 5.5, '#ff8fab') + el(x + 32, y + 12, 8, 5.5, '#ff8fab') + mouth;
}

const BODY = {
  // Пим: комочек мха. Подрастает и зацветает.
  pim: (m, g) => el(76, 180, 17, 10, '#3f8a52') + el(124, 180, 17, 10, '#3f8a52')
    + `<path d="M100 66q-3 -16 1 -32" stroke="#3f8a52" stroke-width="6" fill="none" stroke-linecap="round"/>`
    + el(84, 44, 16, 8, '#4fa35f', 28) + el(117, 40, 16, 8, '#4fa35f', -28)
    + (g ? flower(101, 24, 14, '#fff') : '')
    + fluff(100, 120, 62, 57, 18, '#6fbf6b') + el(100, 144, 38, 27, '#b4e3a0') + stitch(100, 120, 54, 49) + face(100, 112, m),
  // Натмег: огромные уши, всё слышит. Подрастает и получает шарф.
  nutmeg: (m, g) => fluff(156, 122, 30, 46, 13, '#b9552a') + stitch(156, 122, 20, 35)
    + el(62, 54, 19, 42, '#e0813f', -14) + el(62, 58, 10, 29, '#ffc9b5', -14)
    + el(116, 54, 19, 42, '#e0813f', 14) + el(116, 58, 10, 29, '#ffc9b5', 14)
    + el(68, 181, 17, 9, '#b9552a') + el(110, 181, 17, 9, '#b9552a')
    + el(89, 128, 56, 55, '#ee9550') + el(89, 154, 34, 24, '#ffe1c2') + stitch(89, 128, 49, 48) + face(89, 114, m)
    + (g ? `<path d="M40 144q49 26 98 0l3 15q-52 26 -104 0z" fill="#cc2e5e"/><path d="M110 160l20 -3 5 32 -19 2z" fill="#cc2e5e"/><path d="M45 154q45 20 90 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-dasharray="6 5"/>` : ''),
  // Дот: мотылёк, чувствует оттенки слов. Подрастает и получает венок.
  dot: (m, g) => `<g class="wings">` + el(42, 100, 38, 46, '#cdb9fa', -18) + el(158, 100, 38, 46, '#cdb9fa', 18)
    + el(52, 154, 26, 22, '#b49df0', 20) + el(148, 154, 26, 22, '#b49df0', -20)
    + stitch(38, 98, 25, 33) + stitch(162, 98, 25, 33)
    + el(34, 96, 10, 10, '#f7c548') + el(166, 96, 10, 10, '#f7c548') + `</g>`
    + `<path d="M84 66q-6 -28 -26 -34M116 66q6 -28 26 -34" stroke="#6a55b5" stroke-width="5" fill="none" stroke-linecap="round"/>`
    + el(57, 31, 8, 8, '#f7c548') + el(143, 31, 8, 8, '#f7c548')
    + fluff(100, 122, 48, 56, 16, '#a48be6') + el(100, 150, 28, 20, '#e2d6ff') + face(100, 110, m)
    + (g ? [[66, 76, '#ff8fab'], [83, 67, '#fff'], [101, 63, '#ff8fab'], [119, 67, '#fff'], [135, 76, '#ff8fab']].map(f => flower(f[0], f[1], 9, f[2])).join('') : ''),
  // Мистер Тистл: ёжик в очках
  thistle: m => `<path d="${ring(100, 112, 1, 1, 36, (x, y, i, a) => { const r = i % 2 ? 60 : 80; return `${i ? 'L' : 'M'}${(100 + Math.cos(a) * r).toFixed(1)} ${(114 + Math.sin(a) * r * .92).toFixed(1)}`; }).join('')}Z" fill="#6d5a80" stroke="#6d5a80" stroke-width="6" stroke-linejoin="round"/>`
    + el(78, 184, 15, 9, '#a9805c') + el(122, 184, 15, 9, '#a9805c')
    + el(100, 126, 52, 54, '#f3d6b3') + stitch(100, 126, 45, 47, '#a9805c', .5) + face(100, 114, m)
    + `<g fill="none" stroke="#1d4a43" stroke-width="3.5"><circle cx="80" cy="114" r="15"/><circle cx="120" cy="114" r="15"/><path d="M95 112q5 -4 10 0"/></g>`
};
// у каждого своё лицо; h: радуется
const DARK = '#2b2018';
const pen = (d, w = 2.6, c = DARK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const blink = g => `<g class="eye">${g}</g>`;
const FACES = {
  // Слип: глаза вразнобой, один следит за тобой, другой за твоим кошельком; золотой зуб
  slip: h => blink(`<circle cx="32" cy="41" r="12" fill="#fbf3da" stroke="${DARK}" stroke-width="1.5"/><ellipse cx="29" cy="45" rx="6" ry="2.6" fill="${DARK}"/><path d="M20.2 39A12 12 0 0 1 43.8 39Z" fill="#8f8752" stroke="${DARK}" stroke-width="1.5"/>`)
    + `<circle cx="76" cy="38" r="9" fill="#fbf3da" stroke="${DARK}" stroke-width="1.5"/><ellipse cx="${h ? 76 : 79}" cy="${h ? 38 : 34}" rx="5" ry="2.2" fill="${DARK}"/>`
    + (h ? `<path d="M38 88Q53 93 70 84Q67 105 52 104Q40 102 38 88Z" fill="#4f2a22" stroke="${DARK}" stroke-width="2"/><path d="M55 91l7 -2l0 7l-6 1z" fill="#f0b93a"/>`
      : pen('M37 90Q46 97 56 91T71 84', 2.8) + '<path d="M57 91l6 -2.8l.6 6l-5.4 1.4z" fill="#f0b93a"/>'),
  // Веспер: огромные чёрные глаза мотылька, поднятая бровь, почти нет рта
  vesper: h => blink([[87, -14], [113, 14]].map(([x, r]) => h
    ? `<path d="M${x - 9} 53Q${x} 42 ${x + 9} 53Q${x} 49 ${x - 9} 53Z" fill="#17110f" stroke="#17110f" stroke-width="2" stroke-linejoin="round"/>`
    : `<g transform="rotate(${r} ${x} 50)"><ellipse cx="${x}" cy="50" rx="8.5" ry="12" fill="#17110f"/><path d="M${x - 4} 57q4 4 8 0" fill="none" stroke="#d99a3c" stroke-width="2" stroke-linecap="round"/><circle cx="${x - 2.5}" cy="44" r="2" fill="#fff"/></g>`).join(''))
    + pen('M106 33Q115 27 122 33', 2) + pen(h ? 'M95 71Q101 75 107 68' : 'M97 72h6', 2.2),
  // Рут: один глаз «спит», другой подглядывает; ворчливый рот
  root: h => pen('M56 84L84 90', 6, '#4d3a22') + pen('M116 88L144 80', 6, '#4d3a22')
    + (h ? pen('M58 104Q70 92 82 104', 3.6) + pen('M118 104Q130 92 142 104', 3.6)
      : pen('M57 99Q70 109 83 99', 3.6) + pen('M60 106l-4 5M70 109v6M80 106l4 5', 2) + `<path d="M116 101Q130 91 144 101Q130 108 116 101Z" fill="#fbf3da" stroke="${DARK}" stroke-width="2"/><circle cx="123" cy="100.500" r="3.800" fill="${DARK}"/>`)
    + (h ? `<path d="M70 144Q100 152 130 144Q124 172 100 172Q76 172 70 144Z" fill="#3f2418" stroke="${DARK}" stroke-width="2"/><path d="M84 148l11 1.500v9l-9 -1z" fill="#f1e4bd"/>` : pen('M72 158Q84 146 100 151T130 155', 3.6)),
  // Тистл: крошечные виноватые глазки за большими очками, белые усы
  th: h => [80, 120].map(x => `<circle cx="${x}" cy="114" r="18" fill="#fff" fill-opacity=".5" stroke="#3a2a1c" stroke-width="3.2"/>`).join('') + pen('M97 111Q100 108 103 111', 3, '#3a2a1c')
    + (h ? pen('M72 116Q80 107 88 116', 3) + pen('M112 116Q120 107 128 116', 3) : blink(`<circle cx="75" cy="121" r="3.800" fill="${DARK}"/><circle cx="115" cy="121" r="3.800" fill="${DARK}"/>`))
    + (h ? pen('M66 88Q76 82 86 86M114 86Q124 82 134 88', 3) : pen('M64 92L86 84M136 92L114 84', 3))
    + `<path d="M100 137Q88 130 74 142Q88 148 100 141Q112 148 126 142Q112 130 100 137Z" fill="#f7f0de" stroke="#b79f7c" stroke-width="1.500"/>` + (h ? pen('M91 150Q100 159 109 150') : pen('M94 154Q100 150 106 154')),
  // Хум: две точки и рот, который всё время гудит
  hum: h => (h ? pen('M78 103Q84 95 90 103M110 103Q116 95 122 103', 3) : blink(`<circle cx="84" cy="101" r="4.200" fill="${DARK}"/><circle cx="116" cy="101" r="4.200" fill="${DARK}"/>`))
    + el(76, 112, 6, 4, '#ee9a4d') + el(124, 112, 6, 4, '#ee9a4d') + `<ellipse cx="100" cy="115" rx="${h ? 7 : 4}" ry="${h ? 8 : 5}" fill="#6b3418"/>`,
  // Пим: всё такой же наивный
  moss: h => face(100, 114, h ? 'happy' : 'idle')
};
const creature = (id, mood = 'idle', grown = false) => FACES[id]
  ? `<svg class="cr cr-${id}" viewBox="0 0 200 200" aria-hidden="true"><image href="img/who-${id === 'moss' ? 'pim' : id}.webp" width="200" height="200"/>${FACES[id](mood === 'happy')}</svg>`
  : `<svg class="cr cr-${id}" viewBox="0 0 200 200" aria-hidden="true">${BODY[id](mood, grown)}</svg>`;

const teapot = () => `<svg viewBox="0 0 160 120" aria-hidden="true">
  <path d="M38 62q-26 -18 -32 -34l14 -4q8 18 26 22z" fill="#2f7fa8"/><path d="M118 46q36 -8 32 20t-36 26" fill="none" stroke="#2f7fa8" stroke-width="11"/>
  <ellipse cx="80" cy="72" rx="48" ry="40" fill="#4aa3cc"/><ellipse cx="80" cy="34" rx="27" ry="8" fill="#2f7fa8"/><circle cx="80" cy="21" r="8" fill="#f7c548"/>
  ${stitch(80, 72, 41, 33)}${flower(80, 72, 13, '#fff')}</svg>`;

// Полянка: за каждое решённое задание вырастает цветок
const SPOTS = [[58, 430], [330, 428], [92, 500], [300, 500], [60, 540], [336, 544], [196, 372], [152, 404], [254, 410], [196, 548]];
const isWide = () => innerWidth >= 700 && innerHeight >= 600;
const RIDGE = [x => 230 + 18 * Math.sin(x / 70 + 1.1), x => 297 + 12 * Math.sin(x / 95 + 2), x => 357 + 13 * Math.sin(x / 115 + 1.4)];
function ridge(f, dy) {
  let d = '';
  for (let x = -720; x <= 1110; x += 15) d += `${d ? 'L' : 'M'}${x} ${(f(x) + dy).toFixed(1)}`;
  return d;
}
function scene(count, house = true) {
  const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-10" width="12" height="34" rx="4" fill="#8a5a3c"/>${fluff(0, -42, 32, 42, 12, c)}${stitch(0, -42, 23, 32)}</g>`;
  const hill = (f, c) => `<path d="${ridge(f, 0)}V562H-720Z" fill="${c}"/><path d="${ridge(f, 10)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-dasharray="8 7" stroke-linecap="round"/>`;
  const side = Array.from({ length: 18 }, (_, i) => {
    const n = i >> 1, x = i % 2 ? 452 + n * 74 : -62 - n * 74;
    return n % 4 === 2 ? '' : tree(x, Math.round(RIDGE[0](x) + 24), .66 + (i * 7 % 5) * .09, i % 3 ? '#4c9f7c' : '#3f8a6c');
  }).join('');
  // на широком экране цветы расходятся по всей поляне
  const k = isWide() ? Math.max(1, innerWidth / (innerHeight - 150) / .696 * .9) : 1;
  return `<svg class="scene" viewBox="0 0 390 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <rect x="-720" y="-600" width="1830" height="1162" fill="#bfe8ea"/>
  <circle cx="324" cy="144" r="32" fill="#f7c548"/>${stitch(324, 144, 24, 24)}
  ${[[112, 138, 42, 15], [250, 172, 28, 10], [-130, 150, 46, 16], [540, 120, 48, 16], [-390, 120, 40, 14], [760, 160, 40, 14]].map(c => fluff(...c, 11, '#fff')).join('')}
  ${hill(RIDGE[0], '#93d1b4')}
  ${side}${tree(64, 262, .9, '#4c9f7c')}${tree(112, 270, .66, '#3f8a6c')}${tree(334, 262, 1, '#4c9f7c')}${tree(288, 272, .64, '#3f8a6c')}
  ${hill(RIDGE[1], '#6dbb86')}
  ${house ? `<g><path d="M170 250h54l6 62q-33 8 -66 0z" fill="#fff3dc"/><path d="M144 256q4 -66 53 -66t53 66q-53 16 -106 0z" fill="#cc2e5e"/>
  <circle cx="178" cy="226" r="8" fill="#fff"/><circle cx="212" cy="216" r="10" fill="#fff"/><circle cx="226" cy="243" r="6" fill="#fff"/>
  <path d="M186 314v-26q11 -16 22 0v26z" fill="#8a5a3c"/><circle cx="203" cy="301" r="2" fill="#f7c548"/></g>` : ''}
  ${hill(RIDGE[2], '#93d47c')}
  ${SPOTS.map((p, i) => { const x = Math.round(195 + (p[0] - 195) * k), y = p[1]; return i < count ? `<path d="M${x} ${y}v18" stroke="#3f8a52" stroke-width="4" stroke-linecap="round"/>${flower(x, y, 9, ['#ff8fab', '#fff', '#b49df0'][i % 3])}` : ''; }).join('')}
  </svg>`;
}
