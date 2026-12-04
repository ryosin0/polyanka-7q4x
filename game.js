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
const due = () => CHAPTERS.flatMap(c => c.tasks).filter(t => {
  const r = S.log[t.id];
  return r && r.done && /fail|second/.test(r.result) && r.again !== true && (r.again || r.day) !== today();
}).slice(0, 6);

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
  return a.length > 8 && all.some(v => dist(a, v) <= 2) ? 'near' : 'no';
}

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
  document.querySelector('meta[name=theme-color]').content = c.world ? '#dcd9b6' : '#bfe8ea';
}
const img = (n, cls) => `<img class="${cls}" src="img/${n}.webp" alt="">`;
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);

function home() {
  cur = null;
  enter(chapter());
  const c = ch, P = palsOf(c), n = c.tasks.filter(isDone).length, all = n === c.tasks.length;
  const next = Object.keys(P).find(w => !ofPal(c, w).every(isDone)), fin = c.tasks.find(t => isFin(t) && !isDone(t));
  const pals = Object.keys(P).map(w => {
    const d = ofPal(c, w).every(isDone), at = c.world ? ` style="left:${P[w].x}%;bottom:${P[w].y}%"` : '';
    return `<button class="pal ${w}${d ? ' done' : ''}"${at} data-act="pal" data-who="${w}" aria-label="${P[w].name}">${creature(w, d ? 'happy' : w === 'pim' && !n ? 'sad' : 'idle', d)}<b>${P[w].name}</b></button>`;
  }).join('');
  const text = all ? 'Все истории пройдены!' : !n ? c.intro : !next ? (c.world ? 'Все высказались. Теперь решать тебе.' : 'Все готовы. Осталось написать письмо!')
    : c.world ? `Глава ${CHAPTERS.indexOf(c) + 1} из ${CHAPTERS.length}, пройдено ${n} из ${c.tasks.length}` : `Выросло цветов: ${n} из ${c.tasks.length}`;
  const btn = all ? ['end', 'Посмотреть результаты'] : next ? ['pal', P[next].cta] : ['fin', fin.type === 'choice' ? 'Решить, что дальше' : 'Написать письмо'];
  const near = next && P[next], hard = due().length;
  const view = c.world
    ? `<div class="fog"></div>${img('islet', 'islet a')}${img('islet', 'islet b')}<div class="stage">${img('place-' + c.world, 'place')}${pals}<div class="walker" style="left:${near ? near.x + (near.x > 50 ? -11 : 25) : 44}%;bottom:${near ? near.y - 3 : 12}%">${creature('moss', 'idle')}</div></div>`
    : scene(n) + pals;
  app.innerHTML = `<section class="home"><div class="glade">${view}<header><h1>${c.title}</h1></header></div>
    <div class="panel"><p>${text}</p><button class="btn" data-act="${btn[0]}" data-who="${next || ''}">${btn[1]}</button>
    ${installed && !hard ? '' : `<div class="row">${hard ? `<button class="link" data-act="echo">Повторить трудное: ${hard}</button>` : ''}${installed ? '' : '<button class="link" data-act="install">Поставить иконкой на экран</button>'}</div>`}</div></section>`;
}
function start(who) {
  const list = ofPal(ch, who), left = list.filter(t => !isDone(t));
  cur = { who, list: left.length ? left : list, i: 0, practice: !left.length };
  task();
}
const topBar = () => {
  const own = cur.practice, n = own ? cur.i : ch.tasks.filter(isDone).length, all = own ? cur.list.length : ch.tasks.length;
  return `<div class="top"><button class="x" data-act="home" aria-label="На главный экран"><svg viewBox="0 0 24 24"><path d="M4 4l16 16M20 4L4 20" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg></button>
    <div class="prog" role="img" aria-label="${n} из ${all}">${Array.from({ length: all }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</div></div>`;
};
const backdrop = () => ch.world ? `<div class="fog">${img('place-' + ch.world, 'place')}</div>` : scene(0, false);
const talk = (who, mood, say) => `<div class="talk side">${backdrop()}<div id="face">${creature(who, mood, ofPal(ch, who).every(isDone))}</div><p class="say" lang="en">${say}</p></div>`;
const typing = 'autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="en"';

/* фраза из готовых слов */
function tileBox(t) {
  const w = t.type === 'gap' ? [t.show] : t.show.replace(/[?.,!]/g, '').split(' ');
  if (!t.pre && !/^I\b/.test(w[0])) w[0] = w[0].toLowerCase();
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
  enter(CHAPTERS.find(c => c.tasks.includes(t)));
  cur.tiles = null;
  if (t.type === 'letter') return letter(t);
  if (t.type === 'choice') return choice(t);
  cur.rec = cur.practice ? { tries: [] } : S.log[t.id] || (S.log[t.id] = { tries: [] });
  const sound = t.audio ? `<div class="sound"><button class="btn alt" data-act="play" data-rate=".95">Послушать</button><button class="btn alt" data-act="play" data-rate=".65">Медленнее</button></div>` : '';
  const clue = t.text ? `<p class="note clue" lang="en">${t.text}</p>` : '';
  const line = t.pre ? `<p class="line" lang="en">${t.pre} <span class="gap"></span> ${t.post || ''}</p>` : '';
  const order = (t.options || []).map((_, i) => i);
  const input = t.type === 'pick' ? `<div class="opts" lang="en">${(ch.world ? shuffle(order) : order).map(i => `<button class="opt" data-act="pick" data-i="${i}">${t.options[i]}</button>`).join('')}</div>`
    : t.type === 'fix' ? `<p class="fix" lang="en">${t.line.split(' ').map(w => `<button class="tile" data-act="fix"${w.includes('[') ? ' data-ok="1"' : ''}>${w.replace(/[[\]]/g, '')}</button>`).join('')}</p>`
    : t.type === 'tiles' ? tileBox(t)
    : `<textarea id="answer" rows="1" enterkeyhint="done" aria-label="Твой ответ" placeholder="${t.type === 'gap' ? 'одно слово' : t.pre ? 'продолжи фразу' : 'вся фраза'}" ${typing}></textarea>`;
  const tap = t.type === 'pick' || t.type === 'fix', help = t.type === 'write' || (t.type === 'gap' && t.more);
  app.innerHTML = `<section class="page split">${topBar()}${talk(t.who, t.who === 'pim' ? 'sad' : 'idle', t.say)}
    <div class="work">${clue}<h2 class="ask">${t.ask}</h2>${sound}${line}<div id="input">${input}</div><div id="fb" aria-live="polite"></div>
    <div id="go">${tap ? '' : '<button class="btn" data-act="check">Проверить</button>'}
    <div class="row">${t.audio && t.type === 'pick' ? '<button class="link" data-act="text">Показать текст</button>' : ''}${help ? '<button class="link" data-act="help">Собрать из слов</button>' : ''}<button class="link" data-act="skip">Не знаю</button></div></div></div></section>`;
  if (cur.tiles) drawTiles();
}
const mood = m => { const f = $('#face'); if (f) f.innerHTML = creature(cur.list[cur.i].who, m, false); };
function miss(near) {
  const t = cur.list[cur.i];
  save();
  if (cur.rec.tries.length >= 2) return finish(false);
  $('#fb').innerHTML = `<div class="note hint"><b>${near ? 'Почти! Отличие совсем маленькое.' : 'Пока не то, попробуй ещё раз.'}</b><span>${t.hint}</span></div>`;
}
function finish(ok) {
  const t = cur.list[cur.i], r = cur.rec;
  r.done = true;
  r.result = ok ? (r.tries.length ? 'second' : 'first') : 'fail';
  r.day = today();
  if (cur.echo) S.log[t.id].again = ok || today();
  save();
  mood(ok ? 'happy' : 'idle');
  $('.prog i:not(.on)')?.classList.add('on');
  app.querySelectorAll('#answer,#input button').forEach(b => { b.disabled = true; });
  app.querySelectorAll('.opt').forEach(o => o.classList.toggle('good', +o.dataset.i === (t.right || 0)));
  const full = t.type === 'pick' ? '' : `<span class="right" lang="en">${t.type === 'fix' ? t.line.replace(/\[.*?\]/, `<u>${t.good}</u>`) : [t.pre, t.show, t.post].filter(Boolean).join(' ')}</span>`;
  $('#fb').innerHTML = `<div class="note${ok ? ' ok' : ''}"><b>${ok ? 'Верно!' : 'Запомним на будущее:'}</b>${full}<span>${t.why}</span>${t.audio ? `<span lang="en">“${t.audio}”</span>` : ''}</div>`;
  $('#go').innerHTML = `<button class="btn" data-act="forward">Дальше</button>${!ok && !cur.practice && /write|gap|tiles/.test(t.type) && r.tries.length ? '<div class="row"><button class="link" data-act="dispute">Мой ответ тоже верный</button></div>' : ''}`;
  $('#go').scrollIntoView({ block: 'end', behavior: 'smooth' });
}
function forward() {
  if (canSpeak) speechSynthesis.cancel();
  if (++cur.i < cur.list.length) return task();
  if (cur.practice) return home();
  if (cur.fin) return end();
  const p = palsOf(ch)[cur.who];
  app.innerHTML = `<section class="page mid">${creature(cur.who, 'happy', true)}<h1>${p.head}</h1><p lang="en">${p.bye}</p><button class="btn" data-act="home">Дальше</button></section>`;
}
function choice(t) {
  cur.rec = S.log[t.id] || (S.log[t.id] = { tries: [] });
  app.innerHTML = `<section class="page split">${topBar()}${talk(t.who, 'idle', t.say)}<div class="work"><h2 class="ask">Неправильного ответа нет. Что выберешь?</h2>
    <div class="opts" id="input" lang="en">${t.options.map((o, i) => `<button class="opt" data-act="choose" data-i="${i}">${o[0]}</button>`).join('')}</div><div id="fb" aria-live="polite"></div><div id="go"></div></div></section>`;
}

/* ---------- письмо ---------- */
const words = s => (s.match(/[a-z]+(?:['’][a-z]+)*/gi) || []).length;
function letter(t) {
  cur.rec = S.log[t.id] || (S.log[t.id] = { tries: [] });
  app.innerHTML = `<section class="page split">${topBar()}${talk(t.who, 'idle', t.say)}<div class="work"><h2 class="ask">${t.ask}</h2>
    ${t.starts ? `<div class="tiles" lang="en">${t.starts.map(x => `<button class="tile" data-act="begin">${x}</button>`).join('')}</div>` : ''}<textarea id="answer" class="big" aria-label="Письмо" ${typing}>${esc(cur.rec.text || t.start)}</textarea>
    <div class="checks" id="checks"></div><button class="btn" id="post" data-act="send">Отправить письмо</button></div></section>`;
  letterChecks();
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
  app.innerHTML = `<section class="page split">${topBar()}${talk(ch.world ? t.who : 'thistle', 'happy', t.reply)}
    <div class="work"><h2 class="ask">Сравни своё письмо с примером</h2><div class="note"><b>Твоё письмо</b><span class="pre" lang="en">${esc(cur.rec.text)}</span></div>
    <div class="note ok"><b>Пример</b><span class="pre" lang="en">${t.sample}</span></div>
    <button class="btn" data-act="end">Дальше</button><div class="row"><button class="link" data-act="ai">Скопировать для проверки в ИИ-чате</button></div></div></section>`;
}

/* ---------- финал и отчёт ---------- */
const RESULT = { first: 'сразу', second: 'со второй', fail: 'повторим', dispute: 'на проверке' };
function end() {
  const c = ch, last = c === CHAPTERS[CHAPTERS.length - 1];
  const crew = c.world
    ? Object.keys(c.pals).map((w, i) => `<div style="left:${[-2, 33, 68][i]}%;bottom:${[0, 14, 0][i]}px">${creature(w, 'happy')}</div>`).join('')
    : `<div style="left:-3%;bottom:52px">${creature('nutmeg', 'happy', true)}</div><div style="left:33%;bottom:74px">${creature('thistle', 'happy')}</div><div style="right:-2%;bottom:52px">${creature('dot', 'happy', true)}</div>
    <div style="left:12%;bottom:0;width:30%">${creature('pim', 'happy', true)}</div><div class="tea" style="left:48%">${teapot()}</div>`;
  const go = '<button class="btn" data-act="home">Следующая глава</button>', send = k => `<button class="btn${k}" data-act="share">Отправить результаты</button>`;
  app.innerHTML = `<section class="page split"><div class="party side">${c.world ? backdrop() : scene(0)}<div class="crew">${crew}</div></div>
    <div class="work"><h1>Глава пройдена!</h1><p>${c.outro || 'Чайник прощён, все пьют чай. Но с этим чайником что-то нечисто…'}</p>
    ${last ? '<p>Отправь результаты, и следующую историю сделают специально под тебя.</p>' + send('') : go}
    <ul class="list">${c.tasks.filter(t => !isFin(t)).map(t => `<li><span>${t.topic}</span><span>${RESULT[(S.log[t.id] || {}).result] || ''}</span></li>`).join('')}</ul>
    ${last ? '<button class="btn alt" data-act="home">На главный экран</button>' : send(' alt')}</div></section>`;
}
function report() {
  const begun = CHAPTERS.filter(c => c.tasks.some(isDone)), list = begun.length > 1 ? begun.filter(c => c.world) : begun;
  return list.map(c => [`Полянка, глава «${c.title}»`, ...c.tasks.map((t, i) => {
    const r = S.log[t.id] || { tries: [] };
    if (t.type === 'letter') return `${i + 1}. Письмо:\n${r.text || ''}`;
    if (t.type === 'choice') return `${i + 1}. Выбор: ${r.done ? t.options[r.choice][0] : 'не дошла'}`;
    const extra = [r.tries.length ? 'ответы: ' + r.tries.join(' / ') : '', r.help ? 'собирала из слов' : '', r.plays ? `слушала раз: ${r.plays}` : '', r.text ? 'открывала текст' : '', r.skip ? 'нажала «не знаю»' : '', r.again === true ? 'потом повторила верно' : ''].filter(Boolean).join('; ');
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
  home, end, share, install, forward,
  close: () => dlg.close(),
  pal: b => start(b.dataset.who),
  fin: () => { cur = { fin: true, list: ch.tasks.filter(t => isFin(t) && !isDone(t)), i: 0 }; task(); },
  echo: () => { cur = { practice: true, echo: true, list: due(), i: 0 }; task(); },
  tile: b => { const i = +b.dataset.i, k = cur.built.indexOf(i); k < 0 ? cur.built.push(i) : cur.built.splice(k, 1); drawTiles(); },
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
    $('#fb').innerHTML = `<p class="note clue" lang="en">${t.options[i][1]}</p>`;
    $('#go').innerHTML = '<button class="btn" data-act="forward">Дальше</button>';
    $('#go').scrollIntoView({ block: 'end', behavior: 'smooth' });
  },
  begin: b => { const a = $('#answer'); a.value = a.value.replace(/\s*$/, m => m || (a.value ? ' ' : '')) + b.textContent.trim() + ' '; a.focus(); letterChecks(); },
  play: b => { cur.rec.plays = (cur.rec.plays || 0) + 1; speak(cur.list[cur.i].audio, +b.dataset.rate); },
  text: b => { cur.rec.text = true; b.outerHTML = `<p class="note" lang="en">${cur.list[cur.i].audio}</p>`; },
  skip: () => { cur.rec.skip = true; finish(false); },
  check: () => {
    const t = cur.list[cur.i], v = cur.tiles ? cur.built.map(i => cur.tiles[i]).join(' ') : $('#answer').value.trim();
    if (!v) return cur.tiles ? null : $('#answer').focus();
    const j = judge(t, v);
    if (j === 'ok') return finish(true);
    cur.rec.tries.push(v);
    miss(j === 'near');
  },
  pick: b => {
    const t = cur.list[cur.i];
    if (+b.dataset.i === (t.right || 0)) return finish(true);
    b.disabled = true;
    b.classList.add('bad');
    cur.rec.tries.push(t.options[b.dataset.i]);
    miss();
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

addEventListener('resize', () => { if ($('.home')) home(); });

home();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
