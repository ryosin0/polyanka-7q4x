/* Движок игры: проверка ответов, экраны, журнал ошибок. Уровни лежат в levels.js */
const app = document.getElementById('app'), dlg = document.getElementById('dlg');
const $ = s => app.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const GLADE = {
  pim: { name: 'Pim', cta: 'Помочь Пиму', head: 'Pim подрастает!', bye: 'Look, I’m blooming! I feel so much braver now.' },
  nutmeg: { name: 'Nutmeg', cta: 'Помочь Натмег', head: 'Nutmeg подрастает!', bye: 'A scarf! My ears are warm and I know all the gossip.' },
  dot: { name: 'Dot', cta: 'Помочь Дот', head: 'Dot подрастает!', bye: 'A flower crown! You always find the right words.' }
};
const palsOf = c => c.pals || GLADE;
/* герои миров: цвет имени, портрет [x, y, радиус] на картинке 200×200, другие имена */
const PEOPLE = {
  moss: { name: 'Pim', c: '#4d7a32', av: [100, 116, 48], also: ['Пим'] },
  slip: { name: 'Slip', c: '#a0601e', av: [56, 62, 44], also: ['Слип'] },
  vesper: { name: 'Vesper', c: '#5d4a96', av: [100, 58, 34], also: ['Веспер'] },
  th: { name: 'Mr Thistle', c: '#23786a', av: [100, 118, 46], also: ['Thistle', 'Тистл'] },
  root: { name: 'Auntie Root', c: '#7a5b22', av: [100, 112, 56], also: ['Root', 'Рут'] },
  hum: { name: 'The Hum', c: '#c0532a', av: [100, 106, 40], also: ['the Hum', 'Хум'] },
  wick: { name: 'Granny Wick', c: '#bf5f0c', av: [100, 92, 30], also: ['Wick', 'Уик'], role: 'свеча, смотрительница маяка' },
  weevil: { name: 'Sergeant Weevil', c: '#2f64a8', av: [100, 64, 30], also: ['Weevil', 'Уивил'], role: 'жук, её помощник, всё записывает' },
  brine: { name: 'Captain Brine', c: '#b02a22', av: [100, 52, 36], also: ['Brine', 'Брайн'], role: 'старый моряк, рак-отшельник в сапоге' },
  fennel: { name: 'Lady Fennel', c: '#a43f8c', av: [100, 64, 34], also: ['Fennel', 'Феннел'], role: 'светящаяся медуза, гостья гостиницы' },
  gloam: { name: 'Professor Gloam', c: '#7a5f1c', av: [100, 80, 36], also: ['Gloam', 'Глоум'], role: 'сова-астроном, гость гостиницы' },
  twig: { name: 'Twig', c: '#2a7d3d', av: [100, 52, 22], also: ['Твиг'], role: 'палочник-художник, гость гостиницы' },
  ardea: { name: 'Madame Ardea', c: '#3f6b8a', av: [86, 36, 20], also: ['Ardea', 'Ардея'], role: 'цапля, хранительница музея' },
  barty: { name: 'Sir Bartholomew', c: '#a3342c', av: [100, 76, 28], also: ['Bartholomew', 'Бартоломью'], role: 'морж-чучело, «герой»' },
  twins: { name: 'Castor and Pollux', c: '#5f7a1e', av: [103, 44, 34], also: [], role: 'змеи-близнецы в банке' },
  castor: { name: 'Castor', c: '#5f7a1e', av: [82, 44, 18], also: ['Кастор'], img: 'twins', role: 'змей в бабочке' },
  pollux: { name: 'Pollux', c: '#6e6a12', av: [124, 43, 18], also: ['Поллукс'], img: 'twins', role: 'змей в феске' },
  ammon: { name: 'Mr Ammon', c: '#a0525e', av: [58, 122, 24], also: ['Ammon', 'Аммон'], role: 'аммонит, ведёт судовой журнал' },
  scales: { name: 'Doctor Scales', c: '#8a5a2b', av: [82, 64, 22], also: ['Scales', 'Скейлз', 'Скейлс'], role: 'панголин-реставратор' },
  ida: { name: 'Old Ida', c: '#4e7a5c', av: [100, 80, 40], also: ['Ida', 'Ида'], role: 'старая черепаха, на ней плывёт музей' },
  cinder: { name: 'Old Cinder', c: '#b04a0c', av: [100, 68, 52], also: ['Cinder', 'Синдер'], role: 'саламандра, машинист' },
  bernard: { name: 'Bernard', c: '#76542c', av: [100, 62, 38], also: ['Бернард'], role: 'ленивец, едет на свадьбу сестры' },
  prickett: { name: 'Mr Prickett', c: '#3c7030', av: [100, 84, 42], also: ['Prickett', 'Прикетт'], role: 'кактус, просит его не трогать' },
  inkwell: { name: 'Mrs Inkwell', c: '#74408e', av: [100, 76, 44], also: ['Inkwell', 'Инквелл'], role: 'осьминожка, хозяйка вагона-ресторана' },
  velour: { name: 'Countess Velour', c: '#17696f', av: [100, 62, 40], also: ['the Countess', 'The Countess', 'Countess', 'Velour', 'Велюр'], role: 'коза-графиня, ест не только еду' },
  flitter: { name: 'Mr Flitter', c: '#96284c', av: [100, 146, 34], also: ['Flitter', 'Флиттер'], role: 'летучая мышь, часовщик, висит вниз головой' },
  gloria: { name: 'Dame Gloria', c: '#0b7a68', av: [100, 80, 37], also: ['Gloria', 'Глория'], role: 'жаба, прима театра' },
  again: { name: 'Mr Again', c: '#8a5a00', av: [107, 69, 40], also: ['Эгейн'], role: 'попугай, повторяет чужие слова' },
  elsewhere: { name: 'Miss Elsewhere', c: '#8d2f9c', av: [160, 77, 34], also: ['Elsewhere', 'Элсуэр'], role: 'хамелеон, всё время исчезает' },
  lumen: { name: 'Old Lumen', c: '#2a4bc4', av: [99, 99, 44], also: ['Lumen', 'Люмен'], role: 'крот, осветитель' },
  pins: { name: 'Mrs Pins', c: '#c04a0c', av: [100, 85, 46], also: ['Pins', 'Пинс'], role: 'дикобраз, костюмер' },
  footnote: { name: 'Mr Footnote', c: '#a0154f', av: [100, 92, 38], also: ['Footnote', 'Футнот'], role: 'автор пьесы, похож на конверт' }
};
const NAMES = Object.entries(PEOPLE).flatMap(([id, p]) => [p.name, ...p.also].map(n => [n, id])).sort((a, b) => b[0].length - a[0].length);
const NAME_OF = Object.fromEntries(NAMES), NAME_WORDS = new Set(NAMES.flatMap(n => n[0].split(' ')));
// русские имена склоняются: Тистла, Брайну
const NAME_RE = new RegExp(`(^|[^\\p{L}])(${NAMES.map(([n]) => /[а-яё]/i.test(n) ? n + '[а-яё]{0,2}' : n).join('|')})(?![\\p{L}])`, 'gu');
const av = id => { const [x, y, r] = PEOPLE[id].av, f = PEOPLE[id].img || id; return `<svg class="av" viewBox="${x - r} ${y - r} ${2 * r} ${2 * r}" aria-hidden="true"><image href="img/who-${f === 'moss' ? 'pim' : f}.webp" width="200" height="200"/>${FACES[f](false)}</svg>`; };
const chip = (id, text) => `<span class="nm" style="--c:${PEOPLE[id].c}">${av(id)}${text}</span>`;
// в мирах каждое имя своим цветом и с портретиком
const nm = s => !ch.world || s == null ? s : String(s).replace(NAME_RE, (m, pre, n) => {
  const id = NAME_OF[n] || NAME_OF[n.slice(0, -1)] || NAME_OF[n.slice(0, -2)];
  return id ? pre + chip(id, n) : m;
});
const ofStory = c => CHAPTERS.filter(x => x.story === c.story);

/* ---------- память ---------- */
const KEY = 'polyanka';
let S = null;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch {}
S = S || { log: {} };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const isDone = t => !!(S.log[t.id] && S.log[t.id].done);
const chapter = () => CHAPTERS.find(c => !c.tasks.every(isDone)) || CHAPTERS[CHAPTERS.length - 1];
const isFin = t => t.type === 'letter' || t.type === 'choice'; // развязка главы
const ofPal = (c, who) => c.tasks.filter(t => t.who === who && !isFin(t));
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };
// трудные задания возвращаются на следующий день
// если для этого правила есть упражнение с новой фразой (DRILLS), даём его вместо старого задания
const due = () => {
  const used = new Set(), pool = typeof DRILLS === 'undefined' ? [] : DRILLS;
  return CHAPTERS.flatMap(c => c.tasks).filter(t => {
    const r = S.log[t.id];
    return r && r.done && /fail|second/.test(r.result) && r.again !== true && (r.again || r.day) !== today();
  }).slice(0, 6).map(t => {
    const d = pool.find(x => x.topic === t.topic && !used.has(x.id) && !isDone(x));
    if (!d) return t;
    used.add(d.id);
    return { ...d, src: t.id, who: t.who };
  });
};

/* ---------- проверка ответа ---------- */
const norm = s => s.toLowerCase().replace(/[’‘`´ʼ]/g, "'").replace(/\s+'/g, "'").replace(/'/g, '')
  .replace(/[^a-zа-яё0-9]+/g, ' ').trim();
function expand(t) {
  const m = t.match(/\{([^{}]*)\}/);
  return m ? m[1].split('|').flatMap(v => expand(t.replace(m[0], () => v))) : [norm(t)];
}
function dist(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
    p = c;
  }
  return p[b.length];
}
// 'ok', 'near' (разница в одну-две буквы) или 'no'
function judge(t, text) {
  let a = norm(text);
  const pre = norm(t.pre || ''), post = norm(t.post || '');
  if (pre && a.startsWith(pre + ' ')) a = a.slice(pre.length + 1);
  if (post && a.endsWith(' ' + post)) a = a.slice(0, -post.length - 1);
  const all = [t.show, ...(t.accept || [])].flatMap(expand);
  if (all.includes(a)) return 'ok';
  if (all.some(v => typo(a, v))) return 'typo';
  return a.length > 8 && all.some(v => dist(a, v) <= 2) ? 'near' : 'no';
}
// опечатка: одна буква в одном слове, и это не другая форма глагола (heared, came, spoke)
const FORMS = new Set(('be is am are was were been have has had do does did done go goes went gone come came see saw seen eat ate eaten take took taken '
  + 'give gave given write wrote written break broke broken fall fell fallen steal stole stolen know knew known speak spoke spoken find found '
  + 'hear heard tell told say said get got make made run ran sing sang sung swim swam swum drink drank drunk begin began begun lie lay lain lay laid '
  + 'sit sat seat set leave left lend lent land lose lost think thought bring brought buy bought fly flew flown wake woke woken').split(' '));
function typo(a, v) {
  const x = a.split(' '), y = v.split(' ');
  if (x.length !== y.length) return false;
  const d = x.map((w, i) => [w, y[i]]).filter(([p, q]) => p !== q);
  if (d.length !== 1) return false;
  const [p, q] = d[0];
  return q.length >= 4 && dist(p, q) === 1 && !p.startsWith(q) && !q.startsWith(p) && !FORMS.has(p) && !FORMS.has(q) && !/(ed|ing)$/.test(p);
}
// подсказки по самой ошибке: сначала из задания (traps), потом общие
const TRAPS = [
  [/\b(have|has|had|'ve|'d|haven't|hasn't|hadn't)\s+(not\s+|never\s+)?(came|went|ate|saw|spoke|took|gave|wrote|broke|fell|stole|knew|drank|swam|began|ran|sang|flew|forgot|chose|did)\b/i, 'После have и had нужна третья форма, а не вторая: came → come, went → gone, ate → eaten, spoke → spoken, took → taken.'],
  [/\b(have|has|had|haven't|hasn't|hadn't)\s+(not\s+|never\s+)?(eat|go|see|speak|take|give|write|break|fall|steal|know|stay|ask|tell|lock|find|follow|hear)\b/i, 'После have и had глагол стоит в третьей форме: stay → stayed, eat → eaten, find → found.'],
  [/\b(would|should|could|might|must)\s+(not\s+)?(?!have\b|be\b|open\b|listen\b|happen\b|often\b|even\b|then\b|need\b)[a-z]+(ed|en)\b/i, 'Когда речь о прошлом, после would, should или must нужно have: would have stayed, must have come.'],
  [/\b(did|didn't|does|doesn't|do|don't)\s+(not\s+)?((you|he|she|it|we|they|i|the \w+)\s+)?(went|saw|came|took|ate|spoke|stole|heard|found|knew|brought|gave|told|kept|lost|(?!need\b|feed\b)[a-z]+ed)\b/i, 'После did и didn’t глагол всегда в обычной форме: did you see, didn’t go.'],
  [/\b(do|does|did)(n't| not)\s+(?!always\b|this\b|us\b)[a-z]*[^s's]s\b/i, 'После don’t, doesn’t, didn’t глагол без -s: didn’t like.'],
  [/\bnobody\s+(didn't|did not|don't|doesn't|wasn't|haven't|hasn't)\b|\b(didn't|don't|doesn't|wasn't|can't|couldn't)\s+\w+\s+(nobody|nothing|nowhere)\b/i, 'В английском одно отрицание: nobody saw или didn’t see anybody.'],
  [/\bwas been\b|\bwere been\b/i, 'Was been не бывает. Нужно had been (до того момента) или просто was.'],
  [/\bheared\b/i, 'Hear – heard – heard, без e в середине.'],
  [/\bstollen\b|\bstolled\b/i, 'Steal – stole – stolen, с одной l.']
];
// только для писем: частые ошибки, которые можно заметить без ИИ
const LETTER_TRAPS = [
  [/\bduring\s+(the\s+)?(\d+|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|many|several|few|all)\s+[a-z]+/i, 'Сколько времени: for. «For forty years», «for an hour». During ставят перед событием: during the night.'],
  [/\b(was|were|been)\s+(dis|des)app?ear+ed\b/i, 'Disappear бывает только без was и been: the hour disappeared, the hour had disappeared.'],
  [/\bdesapp?ear\w*|\bdisapear\w*|\bdissap+ear\w*/i, 'Пишется disappear: dis + appear.'],
  [/\bcreach\w+|\bcreture\w*/i, 'Пишется creature.'],
  [/\bwhould\b|\bwoud\b|\bwold\b/i, 'Пишется would.'],
  [/\bch[ie]+ting\b/i, 'Обманывать: cheating. От cheat, с ea.'],
  [/\bwrong side\b/i, 'Не в ту сторону: the wrong way.'],
  [/\bfor one time\b|\bin one time\b/i, 'Одновременно: at the same time.'],
  [/\bwaved\s+(me|her|him|them|us)\b/i, 'Помахать кому-то: waved at her.'],
  [/\bnobody\s+have\b/i, 'Nobody это «один»: nobody has seen, а о прошлом nobody had seen.'],
  [/\b(found|saw|heard|noticed|wrote|opened|have)\s+(small|big|green|strange|old|new|white|black|beautiful|little|red|blue|heavy|wonderful)\s+(?!(and|but|or|small|big|green|strange|old|new|white|black|little|red|blue)\b)[a-z]*[abd-rt-z]\b/i, 'Похоже, не хватает a: found a green needle, heard a strange sound.'],
  [/\bmore\s+[a-z]+er\b/i, 'Либо more, либо -er: faster, more beautiful.'],
  [/\b(say|said)\s+(me|him|her|us|them)\b/i, 'Сказать кому-то: told me или said to me.'],
  ...TRAPS
];
const letterTips = text => {
  const v = text.replace(/[’‘`]/g, "'"), seen = new Set();
  return LETTER_TRAPS.map(([re, tip]) => [(v.match(re) || [])[0], tip]).filter(([m]) => m && !seen.has(m.toLowerCase()) && seen.add(m.toLowerCase())).slice(0, 6);
};

/* ---------- звук ---------- */
const canSpeak = 'speechSynthesis' in window;
if (canSpeak) speechSynthesis.getVoices();
function speak(text, rate) {
  if (!canSpeak) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices();
  u.lang = 'en-GB';
  u.voice = v.find(x => /en[-_]GB/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null;
  u.rate = rate;
  speechSynthesis.speak(u);
}

/* ---------- установка на телефон ---------- */
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let androidPrompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); androidPrompt = e; });

/* ---------- экраны ---------- */
let cur = null; // { list, i, practice, echo, fin, rec, tiles, built }
let ch = chapter();
function enter(c) {
  ch = c;
  document.body.classList.toggle('world', !!c.world);
  document.body.classList.toggle('night', !!c.night);
  document.body.classList.toggle('plate', !!c.plate);
  document.body.classList.toggle('dusk', c.tone === 'dusk');
  document.body.classList.toggle('three', !!c.three);
  if (!c.three && V3) V3.stop();
  document.querySelector('meta[name=theme-color]').content = c.three ? '#140d08' : c.tone === 'dusk' ? '#dfe0dc' : c.plate ? '#ece2c6' : c.night ? '#1f2742' : c.world ? '#dcd9b6' : '#bfe8ea';
}
const img = (n, cls) => `<img class="${cls}" src="img/${n}.webp" alt="">`;
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);

/* ---------- 3D-театр: грузится только для этой истории ---------- */
let V3; // undefined: ещё не грузили, null: на этом устройстве не вышло, показываем картинки
const KEYS = {
  roof: ['The key is on the roof, next to the big crystal.', 'На крыше, рядом с большим кристаллом'], under: ['The key is under the stage.', 'Под сценой'],
  ladder: ['The key is behind the stage, next to the ladder.', 'За сценой, рядом с лестницей'], costumes: ['The key is behind the stage, under the costumes.', 'За сценой, под костюмами'],
  stage: ['The key is on the stage, next to the white trees.', 'На сцене, рядом с белыми деревьями'], front: ['The key is between the stage and the audience.', 'Между сценой и зрителями'], behind: ['The key is behind the audience.', 'За спинами зрителей']
};
function load3d() {
  load3d.on = true;
  app.innerHTML = '<section class="page mid load3"><h1>Поднимаем занавес…</h1></section>';
  const cv = document.createElement('canvas'); cv.id = 'gl3'; document.body.prepend(cv);
  const again = () => (cur ? task() : home()), clear = () => { if (V3) V3.stop(); cv.remove(); document.querySelectorAll('#veil3').forEach(x => x.remove()); };
  const fail = () => { clear(); V3 = null; document.body.classList.add('flat3'); again(); };
  // айпад может отобрать 3D, пока приложение свёрнуто: поднимаем занавес заново, а после третьего раза оставляем картинки
  const lost = () => { if ((load3d.lost = (load3d.lost || 0) + 1) > 3) return fail(); clear(); V3 = undefined; load3d.on = false; if (ch.three) load3d(); };
  Promise.race([import('./stage3d.js').then(m => m.start(cv)), new Promise((_, no) => setTimeout(no, 45000))]).then(v => { V3 = v; V3.lost = lost; again(); }).catch(fail);
}
// после каждой отрисовки: кого или что показывать в 3D
function sync3() {
  if (!ch.three || !V3) return;
  const face = $('.t3'), stage = $('.th3') || $('.home .glade');
  if (face) return V3.talk(face.dataset.who, face);
  const c = ch, t = cur && cur.list && cur.list[cur.i], seek = !!$('.seek');
  V3.theatre({ node: stage, top: seek ? $('.top').getBoundingClientRect().bottom : $('.home') ? 34 : 0, scene: c.scene, keep: seek, finale: !!$('.th3') && c.finale, keys: seek ? k => ACT.key(k) : null, pick: seek ? null : w => { if (!cur && c.pals[w]) ACT.pal({ dataset: { who: w } }); } });
}
function home() {
  cur = null;
  enter(chapter());
  if (ch.three && V3 === undefined) return load3d.on || load3d();
  const c = ch, P = palsOf(c), n = c.tasks.filter(isDone).length, all = n === c.tasks.length;
  const next = Object.keys(P).find(w => !ofPal(c, w).every(isDone)), fin = c.tasks.find(t => isFin(t) && !isDone(t));
  const pals = Object.keys(P).map(w => {
    const d = ofPal(c, w).every(isDone), at = c.world ? ` style="left:${P[w].x}%;bottom:${P[w].y}%"` : '';
    return `<button class="pal ${w}${d ? ' done' : ''}"${at} data-act="pal" data-who="${w}" aria-label="${P[w].name}">${creature(w, d ? 'happy' : w === 'pim' && !n ? 'sad' : 'idle', d)}<b${c.world && PEOPLE[w] ? ` style="color:${PEOPLE[w].c}"` : ''}>${P[w].name}</b></button>`;
  }).join('');
  const text = all ? 'Все истории пройдены!' : !n ? nm(c.intro) : !next ? (c.world ? 'Все высказались. Теперь решать тебе.' : 'Все готовы. Осталось написать письмо!')
    : c.world ? `Глава ${ofStory(c).indexOf(c) + 1} из ${ofStory(c).length}, пройдено ${n} из ${c.tasks.length}` : `Выросло цветов: ${n} из ${c.tasks.length}`;
  const btn = all ? ['end', 'Посмотреть результаты'] : next ? ['pal', P[next].cta] : ['fin', fin.type === 'choice' ? 'Решить, что дальше' : 'Написать письмо'];
  const near = next && P[next], hard = due().length;
  const view = c.three && V3 ? Object.keys(P).map(w => `<button class="pal3${ofPal(c, w).every(isDone) ? ' done' : ''}" data-act="pal" data-who="${w}">${P[w].name}</button>`).join('')
    : c.plate || c.three ? `<div class="fog"></div><div class="stage">${img('place-' + c.world, 'place')}${pals}</div>`
    : c.world
    ? `<div class="fog"></div>${img('islet', 'islet a')}${img('islet', 'islet b')}<div class="stage">${img('place-' + c.world, 'place')}${pals}<div class="walker" style="left:${near ? near.x + (near.x > 50 ? -11 : 25) : 44}%;bottom:${near ? near.y - 3 : 12}%">${creature('moss', 'idle')}</div></div>`
    : scene(n) + pals;
  app.innerHTML = `<section class="home"><div class="glade">${view}<header><h1>${c.title}</h1></header></div>
    <div class="panel"><p>${text}</p><button class="btn" data-act="${btn[0]}" data-who="${next || ''}">${btn[1]}</button>
    ${installed && !hard && !hasBook() ? '' : `<div class="row">${hasBook() ? `<button class="link" data-act="book">${bookName()}</button>` : ''}${hard ? `<button class="link" data-act="echo">Повторить трудное: ${hard}</button>` : ''}${installed ? '' : '<button class="link" data-act="install">Поставить иконкой на экран</button>'}</div>`}</div></section>`;
  sync3();
}
function start(who) {
  const list = ofPal(ch, who), left = list.filter(t => !isDone(t));
  cur = { who, list: left.length ? left : list, i: 0, practice: !left.length };
  task();
}
const topBar = () => {
  const own = cur.practice, n = own ? cur.i : ch.tasks.filter(isDone).length, all = own ? cur.list.length : ch.tasks.length;
  return `<div class="top"><button class="x" data-act="home" aria-label="На главный экран"><svg viewBox="0 0 24 24"><path d="M4 4l16 16M20 4L4 20" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg></button>
    <div class="prog" role="img" aria-label="${n} из ${all}">${Array.from({ length: all }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</div>${hasBook() ? `<button class="bk" data-act="book"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2H6zM6 3v18M9.500 8h6M9.500 12h6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>Блокнот</button>` : ''}</div>`;
};
const backdrop = (w = ch.world) => w ? `<div class="fog">${img('place-' + w, 'place')}</div>` : scene(0, false);
const talk = (who, mood, say) => ch.three && V3 ? `<div class="talk side t3" data-who="${who}"><p class="say" lang="en"><span class="spk">${chip(who, PEOPLE[who].name)}</span>${nm(say)}</p></div>` : `<div class="talk side">${backdrop()}<div id="face">${creature(who, mood, ofPal(ch, who).every(isDone))}</div><p class="say" lang="en">${ch.world && PEOPLE[who] ? `<span class="spk">${chip(who, PEOPLE[who].name)}</span>` : ''}${nm(say)}</p></div>`;
const typing = 'autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="en"';

/* фраза из готовых слов */
function tileBox(t) {
  const w = t.type === 'gap' ? [t.show] : t.show.replace(/[?.,!]/g, '').split(' ');
  if (!t.pre && !/^I\b/.test(w[0]) && !NAME_WORDS.has(w[0])) w[0] = w[0].toLowerCase();
  cur.tiles = shuffle([...w, ...(t.more || [])]);
  cur.built = [];
  return '<div class="built" id="built" lang="en" aria-live="polite"></div><div class="tiles" id="tiles" lang="en"></div>';
}
function drawTiles() {
  const b = (i, hide) => `<button class="tile${hide ? ' used' : ''}" data-act="tile" data-i="${i}"${hide ? ' disabled' : ''}>${cur.tiles[i]}</button>`;
  $('#built').innerHTML = cur.built.map(i => b(i)).join('') || '<span>Нажимай на слова по порядку</span>';
  $('#tiles').innerHTML = cur.tiles.map((_, i) => b(i, cur.built.includes(i))).join('');
}

function task() {
  const t = cur.list[cur.i];
  enter(CHAPTERS.find(c => c.tasks.some(x => x.id === (t.src || t.id))));
  cur.tiles = null;
  if (t.type === 'letter') return letter(t);
  if (t.type === 'choice') return choice(t);
  if (t.type === 'find' && V3) return seek(t);
  cur.rec = cur.practice ? { tries: [] } : S.log[t.id] || (S.log[t.id] = { tries: [] });
  const sound = t.audio ? `<div class="sound"><button class="btn alt" data-act="play" data-rate=".95">Послушать</button><button class="btn alt" data-act="play" data-rate=".65">Медленнее</button></div>` : '';
  const clue = t.text ? `<p class="note clue" lang="en">${nm(t.text)}</p>` : '';
  const line = t.pre ? `<p class="line" lang="en">${t.pre} <span class="gap"></span> ${t.post || ''}</p>` : '';
  if (t.type === 'find') Object.assign(t, { options: [t.key, ...Object.keys(KEYS).filter(k => k !== t.key).slice(0, 3)].map(k => KEYS[k][1]) }); // запасной вид без 3D
  const order = (t.options || []).map((_, i) => i);
  const input = t.type === 'pick' || t.type === 'find' ? `<div class="opts" lang="en">${(ch.world ? shuffle(order) : order).map(i => `<button class="opt" data-act="pick" data-i="${i}">${nm(t.options[i])}</button>`).join('')}</div>`
    : t.type === 'fix' ? `<p class="fix" lang="en">${t.line.split(' ').map(w => `<button class="tile" data-act="fix"${w.includes('[') ? ' data-ok="1"' : ''}>${w.replace(/[[\]]/g, '')}</button>`).join('')}</p>`
    : t.type === 'tiles' ? tileBox(t)
    : `<textarea id="answer" rows="1" enterkeyhint="done" aria-label="Твой ответ" placeholder="${t.type === 'gap' ? 'одно слово' : t.pre ? 'продолжи фразу' : 'вся фраза'}" ${typing}></textarea>`;
  const tap = /pick|fix|find/.test(t.type), help = t.type === 'write' || (t.type === 'gap' && t.more);
  app.innerHTML = `<section class="page split">${topBar()}${talk(t.who, t.who === 'pim' ? 'sad' : 'idle', t.say)}
    <div class="work">${clue}<h2 class="ask">${nm(t.ask)}</h2>${sound}${line}<div id="input">${input}</div><div id="fb" aria-live="polite"></div>
    <div id="go">${tap ? '' : '<button class="btn" data-act="check">Проверить</button>'}
    <div class="row">${t.audio && /pick|find/.test(t.type) ? '<button class="link" data-act="text">Показать текст</button>' : ''}${help ? `<button class="link" data-act="${ch.ladder ? 'letters">Первые буквы' : 'help">Собрать из слов'}</button>` : ''}<button class="link" data-act="skip">Не знаю</button></div></div></div></section>`;
  if (cur.tiles) drawTiles();
  sync3();
}
// задание на 3D-сцене: послушай, поверни театр и найди нужный ключ
function seek(t) {
  cur.rec = cur.practice ? { tries: [] } : S.log[t.id] || (S.log[t.id] = { tries: [] });
  app.innerHTML = `<section class="home seek"><div class="glade">${topBar()}</div><div class="panel"><div class="who"><span class="spk" lang="en">${chip(t.who, PEOPLE[t.who].name)}</span><p lang="en">${nm(t.say)}</p></div>
    <h2 class="ask">${t.ask}</h2><div class="sound"><button class="btn alt" data-act="play" data-rate=".95">Послушать</button><button class="btn alt" data-act="play" data-rate=".65">Медленнее</button></div>
    <div id="input"></div><div id="fb" aria-live="polite"></div><div id="go"><div class="row"><button class="link" data-act="text">Показать текст</button><button class="link" data-act="skip">Не знаю</button></div></div></div></section>`;
  sync3();
}
const mood = m => { if (ch.three && V3 && m === 'happy' && !$('.seek')) V3.happy(); const f = $('#face'); if (f) f.innerHTML = creature(cur.list[cur.i].who, m, false); };
function miss(near, said, tip) {
  const t = cur.list[cur.i];
  save();
  if (cur.rec.tries.length >= (t.tries || 2)) return finish(false);
  $('#fb').innerHTML = `<div class="note hint"><b>${said ? 'Не сходится!' : near ? 'Почти! Отличие совсем маленькое.' : 'Пока не то, попробуй ещё раз.'}</b>${said ? `<span lang="en">${nm(said)}</span>` : `<span>${nm(tip || t.hint)}</span>`}</div>`;
}
function finish(ok) {
  const t = cur.list[cur.i], r = cur.rec;
  r.done = true;
  r.result = ok ? (r.tries.length ? 'second' : 'first') : 'fail';
  r.day = today();
  const typoed = cur.typo;
  cur.typo = false;
  if (typoed) r.typo = true;
  if (cur.echo) S.log[t.src || t.id].again = ok || today();
  if (t.src) S.log[t.id] = { done: true, tries: r.tries, result: r.result, day: r.day };
  save();
  mood(ok ? 'happy' : 'idle');
  $('.prog i:not(.on)')?.classList.add('on');
  app.querySelectorAll('#answer,#input button').forEach(b => { b.disabled = true; });
  app.querySelectorAll('.opt').forEach(o => o.classList.toggle('good', +o.dataset.i === (t.right || 0)));
  if (t.type === 'find' && V3) V3.reveal(t.key);
  const full = /pick|find/.test(t.type) ? '' : `<span class="right" lang="en">${nm(t.type === 'fix' ? t.line.replace(/\[.*?\]/, `<u>${t.good}</u>`) : [t.pre, t.show, t.post].filter(Boolean).join(' '))}</span>`;
  $('#fb').innerHTML = `<div class="note${ok ? ' ok' : ''}"><b>${typoed ? 'Засчитано! Только проверь, как пишется:' : ok ? 'Верно!' : 'Запомним на будущее:'}</b>${full}<span>${nm(t.why)}</span>${t.audio ? `<span lang="en">“${nm(t.audio)}”</span>` : ''}</div>`;
  const links = [!ok && !cur.practice && /write|gap|tiles/.test(t.type) && r.tries.length ? '<button class="link" data-act="dispute">Мой ответ тоже верный</button>' : '',
    !cur.practice && clues().some(k => k.after === t.id) ? '<button class="link" data-act="book">В блокноте новая запись</button>' : ''].join('');
  $('#go').innerHTML = `<button class="btn" data-act="forward">Дальше</button>${links ? `<div class="row">${links}</div>` : ''}`;
  $('#go').scrollIntoView({ block: 'end', behavior: 'smooth' });
}
function forward() {
  if (canSpeak) speechSynthesis.cancel();
  if (++cur.i < cur.list.length) return task();
  if (cur.practice) return home();
  if (cur.fin) return end();
  const p = palsOf(ch)[cur.who];
  if (ch.three && V3) { app.innerHTML = `<section class="page split">${talk(cur.who, 'happy', p.bye)}<div class="work"><h1>${nm(p.head)}</h1><button class="btn" data-act="home">Дальше</button></div></section>`; sync3(); return V3.happy(); }
  app.innerHTML = `<section class="page mid">${creature(cur.who, 'happy', true)}<h1>${nm(p.head)}</h1><p lang="en">${nm(p.bye)}</p><button class="btn" data-act="home">Дальше</button></section>`;
}
function choice(t) {
  cur.rec = S.log[t.id] || (S.log[t.id] = { tries: [] });
  app.innerHTML = `<section class="page split">${topBar()}${talk(t.who, 'idle', t.say)}<div class="work"><h2 class="ask">Неправильного ответа нет. Что выберешь?</h2>
    <div class="opts" id="input" lang="en">${t.options.map((o, i) => `<button class="opt" data-act="choose" data-i="${i}">${nm(o[0])}</button>`).join('')}</div><div id="fb" aria-live="polite"></div><div id="go"></div></div></section>`;
  sync3();
}

/* ---------- письмо ---------- */
const words = s => (s.match(/[a-z]+(?:['’][a-z]+)*/gi) || []).length;
function letter(t) {
  cur.rec = S.log[t.id] || (S.log[t.id] = { tries: [] });
  app.innerHTML = `<section class="page split">${topBar()}${talk(t.who, 'idle', t.say)}<div class="work"><h2 class="ask">${nm(t.ask)}</h2>
    ${t.starts ? `<div class="tiles" lang="en">${t.starts.map(x => `<button class="tile" data-act="begin">${x}</button>`).join('')}</div>` : ''}<textarea id="answer" class="big" aria-label="Письмо" ${typing}>${esc(cur.rec.text || t.start)}</textarea>
    <div class="checks" id="checks"></div><button class="btn" id="post" data-act="send">Отправить письмо</button></div></section>`;
  letterChecks();
  sync3();
}
function letterChecks() {
  const t = cur.list[cur.i], v = $('#answer').value, n = words(v);
  cur.rec.text = v;
  save();
  $('#checks').innerHTML = `<span class="${n >= t.min ? 'on' : ''}">слов: ${n}, нужно от ${t.min}</span>` + t.checks.map(c => `<span class="${c.re.test(v) ? 'on' : ''}">${c.label}</span>`).join('');
  $('#post').disabled = n < t.min;
}
function sendLetter() {
  const t = cur.list[cur.i];
  cur.rec.done = true;
  save();
  const tips = letterTips(cur.rec.text);
  app.innerHTML = `<section class="page split">${topBar()}${talk(ch.world ? t.who : 'thistle', 'happy', t.reply)}
    <div class="work"><h2 class="ask">Сравни своё письмо с примером</h2><div class="note"><b>Твоё письмо</b><span class="pre" lang="en">${esc(cur.rec.text)}</span></div>
    ${tips.length ? `<div class="note hint tips"><b>Проверь эти места</b>${tips.map(([m, tip]) => `<p><u lang="en">${esc(m)}</u> ${tip}</p>`).join('')}</div>` : ''}
    <div class="note ok"><b>Пример</b><span class="pre" lang="en">${t.sample}</span></div>
    <button class="btn" data-act="end">Дальше</button><div class="row"><button class="link" data-act="ai">Скопировать для проверки в ИИ-чате</button></div></div></section>`;
  sync3();
}

/* ---------- блокнот сыщика ---------- */
const hasBook = () => ofStory(ch).some(c => c.clues);
const bookName = () => (ofStory(ch).find(c => c.book) || {}).book || 'Блокнот сыщика';
// записи открываются, когда пройдено задание, после которого они появились
const clues = () => { const sc = ofStory(ch); return sc.slice(0, sc.indexOf(ch) + 1).flatMap(c => c.clues || []); };
function book() {
  const sc = ofStory(ch), open = clues().filter(k => !k.after || isDone({ id: k.after }));
  const met = [...new Set([...sc.slice(0, sc.indexOf(ch) + 1).flatMap(c => Object.keys(c.pals)), ...open.map(k => k.who).filter(Boolean)])];
  const facts = open.filter(k => !k.who);
  dlg.innerHTML = `<h2>${bookName()}</h2>${facts.length ? `<div class="book facts" lang="en">${facts.map(k => `<p>${nm(k.text)}</p>`).join('')}</div>` : ''}
    <div class="book">${met.map(id => `<section><h3>${chip(id, PEOPLE[id].name)}</h3>${PEOPLE[id].role ? `<p class="role">${PEOPLE[id].role}</p>` : ''}${open.filter(k => k.who === id).map(k => `<p lang="en">${nm(k.text)}</p>`).join('')}</section>`).join('')}</div>
    <button class="btn" data-act="close">Закрыть</button>`;
  dlg.showModal();
  dlg.scrollTop = 0;
}

/* ---------- финал и отчёт ---------- */
const RESULT = { first: 'сразу', second: 'со второй', fail: 'повторим', dispute: 'на проверке' };
function end() {
  const c = ch, sc = ofStory(c), last = c === sc[sc.length - 1], more = c !== CHAPTERS[CHAPTERS.length - 1];
  const crew = c.world
    ? (c.crew || Object.keys(c.pals)).map((w, i) => `<div style="left:${[-2, 33, 68][i]}%;bottom:${[0, 14, 0][i]}px">${creature(w, 'happy')}</div>`).join('')
    : `<div style="left:-3%;bottom:52px">${creature('nutmeg', 'happy', true)}</div><div style="left:33%;bottom:74px">${creature('thistle', 'happy')}</div><div style="right:-2%;bottom:52px">${creature('dot', 'happy', true)}</div>
    <div style="left:12%;bottom:0;width:30%">${creature('pim', 'happy', true)}</div><div class="tea" style="left:48%">${teapot()}</div>`;
  const go = '<button class="btn" data-act="home">Следующая глава</button>', send = k => `<button class="btn${k}" data-act="share">Отправить результаты</button>`;
  app.innerHTML = `<section class="page split">${c.three && V3 ? '<div class="party side th3"></div>' : `<div class="party side">${c.world ? backdrop(c.endWorld) : scene(0)}<div class="crew">${crew}</div></div>`}
    <div class="work"><h1>${last && sc.length > 1 ? 'История раскрыта!' : 'Глава пройдена!'}</h1><p>${nm(c.outro) || 'Чайник прощён, все пьют чай. Но с этим чайником что-то нечисто…'}</p>
    ${last ? '<p>Отправь результаты, и следующую историю сделают специально под тебя.</p>' + send('') : go}
    <ul class="list">${c.tasks.filter(t => !isFin(t)).map(t => `<li><span>${t.topic}</span><span>${RESULT[(S.log[t.id] || {}).result] || ''}</span></li>`).join('')}</ul>
    ${last ? `<button class="btn alt" data-act="home">${more ? 'К новой истории' : 'На главный экран'}</button>` : send(' alt')}</div></section>`;
  sync3();
}
function report() {
  const begun = CHAPTERS.filter(c => c.tasks.some(isDone)), st = (begun[begun.length - 1] || {}).story, list = begun.filter(c => c.story === st);
  return list.map(c => [`Полянка, глава «${c.title}»`, ...c.tasks.map((t, i) => {
    const r = S.log[t.id] || { tries: [] };
    if (t.type === 'letter') return `${i + 1}. Письмо:\n${r.text || ''}`;
    if (t.type === 'choice') return `${i + 1}. Выбор: ${r.done ? t.options[r.choice][0] : 'не дошла'}`;
    const extra = [r.tries.length ? 'ответы: ' + r.tries.join(' / ') : '', r.letters && !r.help ? 'смотрела первые буквы' : '', r.help ? 'собирала из слов' : '', r.plays ? `слушала раз: ${r.plays}` : '', r.text ? 'открывала текст' : '', r.skip ? 'нажала «не знаю»' : '', r.typo ? 'с опечаткой' : '', r.again === true ? 'потом повторила верно' : ''].filter(Boolean).join('; ');
    return `${i + 1}. [${t.lvl}] ${t.topic}: ${RESULT[r.result] || 'не пройдено'}${extra ? ` (${extra})` : ''}`;
  })].join('\n')).join('\n\n');
}
async function copy(text, msg) {
  let ok = true;
  try { await navigator.clipboard.writeText(text); } catch { ok = false; }
  dlg.innerHTML = ok ? `<h2>Скопировано</h2><p style="margin-bottom:18px">${msg}</p><button class="btn" data-act="close">Хорошо</button>`
    : `<h2>Скопируй этот текст</h2><textarea class="big" readonly style="margin-bottom:18px">${esc(text)}</textarea><button class="btn" data-act="close">Готово</button>`;
  dlg.showModal();
}
async function share() {
  const text = report();
  if (navigator.share) {
    try { return await navigator.share({ text }); } catch (e) { if (e.name === 'AbortError') return; }
  }
  copy(text, 'Вставь текст в сообщение и отправь.');
}
async function install() {
  if (androidPrompt) { androidPrompt.prompt(); androidPrompt = null; return; }
  const steps = /android/i.test(navigator.userAgent)
    ? ['Открой эту страницу в Chrome.', 'Нажми три точки вверху справа.', 'Выбери «Установить приложение» или «Добавить на главный экран».']
    : ['Открой эту страницу в Safari.', 'Нажми «Поделиться» (квадрат со стрелкой, иногда он спрятан под тремя точками).', 'Выбери «На экран „Домой“» и нажми «Добавить».'];
  dlg.innerHTML = `<h2>Иконка на экране</h2><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol><button class="btn" data-act="close">Понятно</button>`;
  dlg.showModal();
}

/* ---------- нажатия ---------- */
const ACT = {
  home, end, share, install, forward, book,
  close: () => dlg.close(),
  pal: async b => { if (ch.three && V3) await V3.fly(b.dataset.who); start(b.dataset.who); },
  fin: () => { cur = { fin: true, list: ch.tasks.filter(t => isFin(t) && !isDone(t)), i: 0 }; task(); },
  echo: () => { cur = { practice: true, echo: true, list: due(), i: 0 }; task(); },
  tile: b => { const i = +b.dataset.i, k = cur.built.indexOf(i); k < 0 ? cur.built.push(i) : cur.built.splice(k, 1); drawTiles(); },
  key: k => {
    const t = cur.list[cur.i]; if (cur.rec.done || !$('.seek') || $('[data-act=forward]')) return;
    if (k === t.key) return finish(true);
    cur.rec.tries.push(KEYS[k][0].replace('The key is ', ''));
    miss(false, KEYS[k][0].replace('The key', 'This key'));
  },
  // подсказка по ступенькам: сначала первые буквы, и только потом готовые слова
  letters: b => {
    const t = cur.list[cur.i]; cur.rec.letters = true;
    $('#fb').innerHTML = `<div class="note letters" lang="en">${t.show.split(' ').map(w => { const l = w.replace(/[^\p{L}’']/gu, ''); return l[0] + '·'.repeat(Math.max(0, l.length - 1)); }).join('  ')}</div>`;
    b.dataset.act = 'help'; b.textContent = 'Собрать из слов';
  },
  help: b => { cur.rec.help = true; $('#input').innerHTML = tileBox(cur.list[cur.i]); drawTiles(); b.remove(); },
  fix: b => {
    if (b.dataset.ok) return finish(true);
    b.disabled = true;
    b.classList.add('bad');
    cur.rec.tries.push(b.textContent);
    miss();
  },
  choose: b => {
    const t = cur.list[cur.i], i = +b.dataset.i;
    Object.assign(cur.rec, { done: true, choice: i });
    save();
    app.querySelectorAll('.opt').forEach(o => { o.disabled = true; });
    b.classList.add('good');
    $('#fb').innerHTML = `<p class="note clue" lang="en">${nm(t.options[i][1])}</p>`;
    $('#go').innerHTML = '<button class="btn" data-act="forward">Дальше</button>';
    $('#go').scrollIntoView({ block: 'end', behavior: 'smooth' });
  },
  begin: b => { const a = $('#answer'); a.value = a.value.replace(/\s*$/, m => m || (a.value ? ' ' : '')) + b.textContent.trim() + ' '; a.focus(); letterChecks(); },
  play: b => { cur.rec.plays = (cur.rec.plays || 0) + 1; speak(cur.list[cur.i].audio, +b.dataset.rate); },
  text: b => { cur.rec.text = true; b.outerHTML = `<p class="note" lang="en">${nm(cur.list[cur.i].audio)}</p>`; },
  skip: () => { cur.rec.skip = true; finish(false); },
  check: () => {
    const t = cur.list[cur.i], v = cur.tiles ? cur.built.map(i => cur.tiles[i]).join(' ') : $('#answer').value.trim();
    if (!v) return cur.tiles ? null : $('#answer').focus();
    const j = judge(t, v);
    if (j === 'typo') cur.typo = true;
    if (j === 'ok' || j === 'typo') return finish(true);
    cur.rec.tries.push(v);
    const vv = v.replace(/[’‘ʼ]/g, "'"), trap = [...(t.traps || []), ...TRAPS].find(([re]) => re.test(vv));
    miss(j === 'near', null, trap && trap[1]);
  },
  pick: b => {
    const t = cur.list[cur.i];
    if (+b.dataset.i === (t.right || 0)) return finish(true);
    b.disabled = true;
    b.classList.add('bad');
    cur.rec.tries.push(t.options[b.dataset.i]);
    miss(false, t.replies && t.replies[b.dataset.i]);
  },
  dispute: b => { cur.rec.result = 'dispute'; save(); b.outerHTML = '<p>Отмечено, проверим!</p>'; },
  send: sendLetter,
  ai: () => copy(`Проверь, пожалуйста, моё письмо на английском. Мой уровень B1–B2. Исправь ошибки, коротко объясни каждую по-русски и предложи, как сказать естественнее.\n\n${cur.rec.text}`, 'Вставь текст в чат с любым ИИ, и он объяснит ошибки.')
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) ACT[b.dataset.act](b);
});
app.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'answer' && !e.target.classList.contains('big')) { e.preventDefault(); ACT.check(); }
});
app.addEventListener('input', e => {
  if (e.target.classList.contains('big')) return letterChecks();
  e.target.style.height = 'auto';
  e.target.style.height = e.target.scrollHeight + 4 + 'px';
});

addEventListener('resize', () => { if ($('.home:not(.seek)')) home(); });

home();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
