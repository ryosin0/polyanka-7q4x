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
  // Бабушка Уик: добрые опущенные глазки в морщинках, румянец, вечно встревоженный рот
  wick: h => (h ? pen('M83 87Q88 81 93 87M107 87Q112 81 117 87', 2.6)
      : blink(`<ellipse cx="88" cy="87" rx="3.4" ry="4" fill="${DARK}"/><ellipse cx="112" cy="87" rx="3.4" ry="4" fill="${DARK}"/>`) + pen('M81 82Q86 79 93 81M107 81Q114 79 119 82', 1.8))
    + pen('M80 91l-4 2M120 91l4 2', 1.4, '#a8805a') + el(80, 96, 6, 3.6, '#e8a08c') + el(120, 96, 6, 3.6, '#e8a08c')
    + (h ? pen('M94 99Q100 105 106 99', 2.4) : `<ellipse cx="100" cy="101" rx="3" ry="3.6" fill="#6b3418"/>`),
  // Сержант Уивил: огромные старательные глаза с крошечными зрачками, смотрит вверх, брови домиком
  weevil: h => blink([90, 110].map(x => `<circle cx="${x}" cy="58" r="7.5" fill="#fbf3da" stroke="${DARK}" stroke-width="1.5"/><circle cx="${x + 1}" cy="${h ? 58 : 54.5}" r="${h ? 2.4 : 1.8}" fill="${DARK}"/>`).join(''))
    + pen(h ? 'M82 47Q89 43 96 47M104 47Q111 43 118 47' : 'M83 49L95 44M105 44L117 49', 2.2)
    + (h ? pen('M109 77Q115 79 119 73', 2) : ''),
  // Капитан Брайн: глазки-бусинки на стебельках, тяжёлые седые брови, хмурый рот, щетина
  brine: h => blink(`<circle cx="79" cy="38" r="5.5" fill="#1d1712"/><circle cx="121" cy="38" r="5.5" fill="#1d1712"/><circle cx="80.500" cy="36.500" r="1.400" fill="#fff"/><circle cx="122.500" cy="36.500" r="1.400" fill="#fff"/>`)
    + `<path d="M70 ${h ? 30 : 33}L88 ${h ? 30 : 28}L87 33L71 36Z M112 ${h ? 30 : 28}L130 ${h ? 30 : 33}L129 36L113 33Z" fill="#cfc8bb" stroke="#8a8278" stroke-width="1"/>`
    + pen(h ? 'M92 70Q100 74 108 70' : 'M91 73Q100 67 109 73', 2.4) + pen('M88 72v1M92 75v1M108 75v1M112 72v1', 1.4, '#5a2a20'),
  // Леди Феннел: глаза томно прикрыты длинными ресницами, алые губы, мушка
  fennel: h => [88, 112].map(x => pen(h ? `M${x - 7} 63Q${x} 55 ${x + 7} 63` : `M${x - 7} 60Q${x} 66 ${x + 7} 60`, 2.4)
      + pen(h ? '' : `M${x - 5} 62l-2 4M${x} 63.500v4M${x + 5} 62l2 4`, 1.6)).join('')
    + pen('M80 54Q87 50 94 53M106 53Q113 50 120 54', 1.6)
    + `<path d="M93 76Q97 72 100 75Q103 72 107 76Q100 ${h ? 84 : 80} 93 76Z" fill="#b8243a" stroke="#7a1626" stroke-width="1"/><circle cx="114" cy="72" r="1.600" fill="${DARK}"/>`,
  // Профессор Глоум: огромные жёлтые глаза, один вечно засыпает
  gloam: h => `<circle cx="85" cy="80" r="12" fill="#f0c43c" stroke="${DARK}" stroke-width="1.6"/><circle cx="115" cy="80" r="12" fill="#f0c43c" stroke="${DARK}" stroke-width="1.6"/>`
    + blink(`<circle cx="${h ? 85 : 86}" cy="80" r="6" fill="${DARK}"/><circle cx="83" cy="77.500" r="1.800" fill="#fff"/>`)
    + `<circle cx="115" cy="81.500" r="5" fill="${DARK}"/><path d="M102.800 ${h ? 74 : 78}A12.300 12.300 0 0 1 127.200 ${h ? 74 : 78}Z" fill="#8a7a5e" stroke="${DARK}" stroke-width="1.6"/>`
    + pen(h ? 'M72 64Q85 58 97 64' : 'M73 66L97 63', 2.2) + pen('M103 64L127 67', 2.2),
  // Твиг: крошечные разные глазки, тревожные брови, волнистый рот, капля пота
  twig: h => blink(`<circle cx="94" cy="52" r="2.300" fill="${DARK}"/><circle cx="107" cy="51" r="1.700" fill="${DARK}"/>`)
    + pen(h ? 'M89 46Q93 43 97 46M104 45Q108 42 112 45' : 'M89 44L97 47M104 46L111 42', 1.6)
    + pen(h ? 'M95 59Q100 63 105 59' : 'M94 61q2 -2 4 0t4 0t4 0', 1.6)
    + (h ? '' : `<path d="M115 47q3 4 0 6q-3 -2 0 -6z" fill="#9fd0ea"/>`),
  // Мадам Ардея: строгий глаз, монокль на цепочке
  ardea: h => (h ? pen('M82 35Q85.500 32 89 35', 1.6) : blink(`<circle cx="85.200" cy="34.400" r="1.700" fill="${DARK}"/><circle cx="85.700" cy="33.900" r=".5" fill="#fff"/>`))
    + pen(h ? 'M80 30.500Q85 29 90 31' : 'M80 31.500L90 30', 1.3) + `<circle cx="85.200" cy="34.400" r="3.800" fill="#fff" fill-opacity=".25" stroke="${DARK}" stroke-width=".9"/>` + pen('M89 35.500q5 7 2.500 16', .6),
  // Сэр Бартоломью: важные полуприкрытые глазки и густые брови
  barty: h => (h ? pen('M88 72Q92 68 96 72M104 72Q108 68 112 72', 1.6)
      : blink(`<circle cx="92" cy="71.500" r="1.900" fill="${DARK}"/><circle cx="108" cy="71.500" r="1.900" fill="${DARK}"/>`) + pen('M88.500 70.500Q92 68.500 95.500 70.500M104.500 70.500Q108 68.500 111.500 70.500', 1.3))
    + `<path d="M85 ${h ? 64 : 66}Q92 60 98 64L97 66Q92 63 86 67ZM115 ${h ? 64 : 66}Q108 60 102 64L103 66Q108 63 114 67Z" fill="#6b4a32" stroke="${DARK}" stroke-width=".6"/>`,
  // Кастор и Поллукс: один всё время волнуется, другой щурится и показывает язык
  twins: h => (h ? pen('M76 42.500Q78 40.500 80 42.500M84 42.500Q86 40.500 88 42.500', 1.2)
      : blink(`<circle cx="78" cy="42" r="2.400" fill="#fbf3da" stroke="${DARK}" stroke-width=".8"/><circle cx="86" cy="42" r="2.400" fill="#fbf3da" stroke="${DARK}" stroke-width=".8"/><circle cx="79" cy="42.300" r="1.100" fill="${DARK}"/><circle cx="87" cy="42.300" r="1.100" fill="${DARK}"/>`) + pen('M75.500 38.500L79.500 39.200M84.500 39.200L88.500 38.500', .9))
    + pen(h ? 'M79 47Q82 49 85 47' : 'M79.500 47.500q2.500 -1 5 0', .9)
    + (h ? pen('M118 41Q120 39 122 41M126 41Q128 39 130 41', 1.2) : pen('M118 41.200h4', 1.2) + blink(`<circle cx="128" cy="41" r="1.500" fill="${DARK}"/>`))
    + pen('M116 37.500L122 38.300M125 38L131 37', .9) + pen(h ? 'M121 46.500Q124 49 127 46.500' : 'M121 46.500h5', .9)
    + (h ? '' : `<path d="M120 47.500l-4 2.500l1.600 .4l-1.600 1.400l4.400 -2.200z" fill="#b5523f"/>`),
  // Мистер Аммон: очки, внимательный взгляд, поджатые губы
  ammon: h => (h ? pen('M48.500 119.500Q51 117 53.500 119.500M60.500 119.500Q63 117 65.500 119.500', 1.2)
      : blink(`<circle cx="51" cy="119" r="1.500" fill="${DARK}"/><circle cx="63" cy="119" r="1.500" fill="${DARK}"/>`))
    + `<circle cx="51" cy="119" r="4" fill="#fff" fill-opacity=".3" stroke="${DARK}" stroke-width=".9"/><circle cx="63" cy="119" r="4" fill="#fff" fill-opacity=".3" stroke="${DARK}" stroke-width=".9"/>` + pen('M55 118.500q2 -1.500 4 0M47 118l-6 -3', .8)
    + pen(h ? 'M53 128.500Q57 132 61 128.500' : 'M54 129.500h6', 1.1),
  // Доктор Скейлс: робкий круглый глаз и тревожная бровь
  scales: h => (h ? pen('M76.500 65Q79 62.500 81.500 65', 1.3)
      : blink(`<circle cx="79" cy="64.500" r="2.600" fill="#fbf3da" stroke="${DARK}" stroke-width=".8"/><circle cx="78.400" cy="64.800" r="1.200" fill="${DARK}"/>`))
    + pen(h ? 'M75.500 60.500Q79 59 82.500 60.500' : 'M75.500 59.500L82.500 61.500', 1.1) + pen(h ? 'M60 71.500q3 2 6 0' : 'M60 72q2 -1 4 0t3 0', .9),
  // Старая Ида: тяжёлые веки, очень древний и спокойный взгляд
  ida: h => [[84, 76], [116, 72]].map(([x, y]) => h ? pen(`M${x - 5} ${y}Q${x} ${y - 4} ${x + 5} ${y}`, 1.6)
      : `<ellipse cx="${x}" cy="${y}" rx="4.600" ry="3.600" fill="#fbf3da" stroke="${DARK}" stroke-width="1"/>` + blink(`<circle cx="${x - .6}" cy="${y + .8}" r="1.900" fill="${DARK}"/>`) + `<path d="M${x - 5} ${y - .2}Q${x} ${y - 4.400} ${x + 5} ${y - .2}Q${x} ${y - 1.400} ${x - 5} ${y - .2}Z" fill="#8c9a78" stroke="${DARK}" stroke-width="1"/>`).join('')
    + pen('M76 82q4 2 8 1M110 78q4 2 9 0', .8),
  // Старый Синдер: глаза на макушке, рот до ушей
  cinder: h => [78, 122].map(x => h ? pen(`M${x - 5} 56Q${x} 50 ${x + 5} 56`, 1.8) : `<circle cx="${x}" cy="55" r="6" fill="#fbf3da" stroke="${DARK}" stroke-width="1.2"/>` + blink(`<circle cx="${x + 1}" cy="55.500" r="2.400" fill="${DARK}"/>`) + `<path d="M${x - 6} 54Q${x} 46 ${x + 6} 54Z" fill="#c4662f" stroke="${DARK}" stroke-width="1"/>`).join('')
    + pen(h ? 'M58 78Q100 100 142 78M55 76l5 3M145 76l-5 3' : 'M60 82Q100 92 140 80M57 80l5 3', 1.5) + pen('M95 70v.2M105 70v.2', 2.2),
  // Бернард: засыпает на ходу
  bernard: h => [86, 114].map((x, i) => h ? pen(`M${x - 4} 66Q${x} 61 ${x + 4} 66`, 1.6).replace(DARK, '#f7ecd0')
      : `<circle cx="${x}" cy="66" r="3.800" fill="#fbf3da" stroke="${DARK}" stroke-width=".8"/>` + blink(`<circle cx="${x}" cy="67.500" r="1.700" fill="${DARK}"/>`) + `<path d="M${x - 4.200} 66Q${x} ${i ? 59 : 60} ${x + 4.200} 66Z" fill="#8a6a4e" stroke="${DARK}" stroke-width=".8"/>`).join('')
    + pen(h ? 'M90 78Q100 86 110 78' : 'M92 80Q100 83 108 79', 1.3),
  // Мистер Прикетт: брови домиком внутрь, усы из колючек
  prickett: h => [91, 109].map(x => h ? pen(`M${x - 3.500} 88Q${x} 84 ${x + 3.500} 88`, 1.5) : `<circle cx="${x}" cy="88" r="3.600" fill="#fbf3da" stroke="${DARK}" stroke-width=".9"/>` + blink(`<circle cx="${x}" cy="88.600" r="1.600" fill="${DARK}"/>`)).join('')
    + pen(h ? 'M86 82.500L95 83M114 82.500L105 83' : 'M85 81.500L96 85M115 81.500L104 85', 1.8) + pen('M100 95l-9 -1M100 95l-10 2M100 95l-8 5M100 95l9 -1M100 95l10 2M100 95l8 5', 1.1) + pen(h ? 'M96 101Q100 104 104 101' : 'M96 103Q100 100 104 103', 1.2),
  // Он же в цвету: смущается
  bloom: () => pen('M87.500 88Q91 84 94.500 88M105.500 88Q109 84 112.500 88', 1.5) + '<ellipse cx="84" cy="94" rx="4" ry="2.200" fill="#d9796a" opacity=".55"/><ellipse cx="116" cy="94" rx="4" ry="2.200" fill="#d9796a" opacity=".55"/>'
    + pen('M100 95l-9 -1M100 95l-10 2M100 95l-8 5M100 95l9 -1M100 95l10 2M100 95l8 5', 1.1) + pen('M95 100.500Q100 105 105 100.500', 1.3),
  // Миссис Инквелл: одна бровь всегда выше
  inkwell: h => [87, 113].map((x, i) => h ? pen(`M${x - 5} 78Q${x} 72 ${x + 5} 78`, 1.7) : `<ellipse cx="${x}" cy="77" rx="6" ry="5.400" fill="#fbf3da" stroke="${DARK}" stroke-width="1.100"/>` + blink(`<rect x="${x - 3.200}" y="76.600" width="6.400" height="2.600" rx="1.300" fill="${DARK}"/>`) + `<path d="M${x - 6} 76.500Q${x} ${i ? 69 : 70} ${x + 6} 76.500Z" fill="#7d5a8d" stroke="${DARK}" stroke-width="1"/>`).join('')
    + pen(h ? 'M80 67Q87 63 94 67M106 67Q113 63 120 67' : 'M80 68.500Q87 66 94 69.500M106 65Q113 59 120 63', 1.6) + (h ? `<path d="M92 91Q100 100 108 91Q100 94 92 91Z" fill="#9b3437" stroke="${DARK}" stroke-width=".9"/>` : `<path d="M94 93q3 -2.500 6 -.6q3 -1.900 6 .6q-6 4 -12 0z" fill="#9b3437" stroke="${DARK}" stroke-width=".9"/>`),
  // Графиня Велюр: козий взгляд из-под ресниц, жуёт
  velour: h => [90, 110].map((x, i) => h ? pen(`M${x - 4.500} 56Q${x} 52 ${x + 4.500} 56`, 1.5) : `<ellipse cx="${x}" cy="55.500" rx="4.800" ry="4" fill="#ecc04a" stroke="${DARK}" stroke-width=".9"/>` + blink(`<rect x="${x - 2.800}" y="55" width="5.600" height="1.900" rx=".9" fill="${DARK}"/>`) + `<path d="M${x - 5} 55Q${x} 49.500 ${x + 5} 55Z" fill="#cfc0a6" stroke="${DARK}" stroke-width=".9"/>`).join('')
    + pen('M85.500 54l-3.500 -2M86.500 52l-2.500 -3M114.500 54l3.500 -2M113.500 52l2.500 -3', 1) + pen(h ? 'M93 88Q99 92 105 88' : 'M94 88.500Q99 90 104 88', 1.2),
  // Мистер Флиттер: всё вверх ногами, на глазу лупа
  flitter: h => (h ? pen('M85 143Q89 147.500 93 143M107 143Q111 147.500 115 143', 1.6).replace(DARK, '#fbf0dc')
      : blink(`<circle cx="89" cy="144" r="3.600" fill="#fbf3da" stroke="${DARK}" stroke-width=".9"/><circle cx="89" cy="143.400" r="1.600" fill="${DARK}"/><circle cx="111" cy="144" r="3.600" fill="#fbf3da" stroke="${DARK}" stroke-width=".9"/><circle cx="111" cy="143.400" r="1.800" fill="${DARK}"/>`))
    + `<circle cx="111" cy="144" r="6.200" fill="#dfeaea" fill-opacity=".35" stroke="#c99a3c" stroke-width="1.800"/>` + pen('M116 148l8 5', 1)
    + `<path d="M96 137.500q4 3.500 8 0q-4 -3.500 -8 0z" fill="${DARK}"/>` + pen(h ? 'M92 131Q100 124.500 108 131' : 'M93 129.500Q100 127.500 107 129.500', 1.3) + `<path d="M95 128.600l1.400 -4l1.600 3.600zM102 128.200l1.600 -3.600l1.400 4z" fill="#fff" stroke="${DARK}" stroke-width=".6"/>`,
  // Пим: всё такой же наивный
  moss: h => face(100, 114, h ? 'happy' : 'idle')
};
// у героев театра лица уже на снимках 3D-моделей
for (const id of ['gloria', 'again', 'elsewhere', 'lumen', 'pins', 'footnote']) FACES[id] = () => '';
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
