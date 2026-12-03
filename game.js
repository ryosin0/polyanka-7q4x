/* Движок игры: проверка ответов, экраны, журнал ошибок. Уровни лежат в levels.js */
const app = document.getElementById('app'), dlg = document.getElementById('dlg');
const $ = s => app.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const NAMES = { pim: ['Pim', 'Пиму'], nutmeg: ['Nutmeg', 'Натмег'], dot: ['Dot', 'Дот'] };
const THANKS = {
  pim: 'Look, I’m blooming! I feel so much braver now.',
  nutmeg: 'A scarf! My ears are warm and I know all the gossip.',
  dot: 'A flower crown! You always find the right words.'
};

/* ---------- память ---------- */
const KEY = 'polyanka';
let S = null;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch {}
S = S || { log: {} };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const isDone = t => !!(S.log[t.id] && S.log[t.id].done);
const chapter = () => CHAPTERS.find(c => !c.tasks.every(isDone)) || CHAPTERS[CHAPTERS.length - 1];
const ofPal = (c, who) => c.tasks.filter(t => t.who === who && t.type !== 'letter');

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
  const all = t.accept.flatMap(expand);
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
let cur = null; // { list, i, practice, rec }
function home() {
  cur = null;
  const c = chapter(), n = c.tasks.filter(isDone).length, all = n === c.tasks.length;
  const next = Object.keys(NAMES).find(w => !ofPal(c, w).every(isDone));
  const pals = Object.keys(NAMES).map(w => {
    const d = ofPal(c, w).every(isDone);
    return `<button class="pal ${w}" data-act="pal" data-who="${w}" aria-label="${NAMES[w][0]}">${creature(w, d ? 'happy' : w === 'pim' && !n ? 'sad' : 'idle', d)}<b>${NAMES[w][0]}</b></button>`;
  }).join('');
  const text = all ? 'Чайник прощён, все пьют чай!' : next ? (n ? `Выросло цветов: ${n} из ${c.tasks.length}` : c.intro) : 'Все готовы. Осталось написать письмо!';
  const btn = all ? ['end', 'Посмотреть результаты'] : next ? ['next', 'Помочь ' + NAMES[next][1]] : ['letter', 'Написать письмо'];
  app.innerHTML = `<section class="home"><div class="glade">${scene(n)}<header><h1>${c.title}</h1></header>${pals}</div>
    <div class="panel"><p>${text}</p><button class="btn" data-act="${btn[0]}" data-who="${next || ''}">${btn[1]}</button>
    ${installed ? '' : '<button class="link" data-act="install">Поставить иконкой на экран</button>'}</div></section>`;
}
function start(who) {
  const list = ofPal(chapter(), who), left = list.filter(t => !isDone(t));
  cur = { who, list: left.length ? left : list, i: 0, practice: !left.length };
  task();
}
const topBar = () => {
  const c = chapter(), n = cur.practice ? cur.i : c.tasks.filter(isDone).length, all = cur.practice ? cur.list.length : c.tasks.length;
  return `<div class="top"><button class="x" data-act="home" aria-label="На полянку"><svg viewBox="0 0 24 24"><path d="M4 4l16 16M20 4L4 20" stroke="#1d4a43" stroke-width="3.5" stroke-linecap="round"/></svg></button>
    <div class="prog" role="img" aria-label="${n} из ${all}">${Array.from({ length: all }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</div></div>`;
};
const talk = (who, mood, say) => `<div class="talk side">${scene(0, false)}<div id="face">${creature(who, mood, ofPal(chapter(), who).every(isDone))}</div><p class="say" lang="en">${say}</p></div>`;
const typing = 'autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="en"';

function task() {
  const t = cur.list[cur.i];
  if (t.type === 'letter') return letter(t);
  cur.rec = cur.practice ? { tries: [] } : S.log[t.id] || (S.log[t.id] = { tries: [] });
  const sound = t.audio ? `<div class="sound"><button class="btn alt" data-act="play" data-rate=".95">Послушать</button><button class="btn alt" data-act="play" data-rate=".65">Медленнее</button></div>` : '';
  const line = t.pre ? `<p class="line" lang="en">${t.pre} <span class="gap"></span> ${t.post || ''}</p>` : '';
  const input = t.type === 'pick'
    ? `<div class="opts" lang="en">${t.options.map((o, i) => `<button class="opt" data-act="pick" data-i="${i}">${o}</button>`).join('')}</div>`
    : `<textarea id="answer" rows="1" enterkeyhint="done" aria-label="Твой ответ" placeholder="${t.type === 'gap' ? 'одно слово' : t.pre ? 'продолжи фразу' : 'вся фраза'}" ${typing}></textarea>`;
  app.innerHTML = `<section class="page split">${topBar()}${talk(t.who, t.who === 'pim' ? 'sad' : 'idle', t.say)}
    <div class="work"><h2 class="ask">${t.ask}</h2>${sound}${line}${input}<div id="fb" aria-live="polite"></div>
    <div id="go">${t.type === 'pick' ? '' : '<button class="btn" data-act="check">Проверить</button>'}
    <div class="row">${t.audio && t.type === 'pick' ? '<button class="link" data-act="text">Показать текст</button>' : ''}<button class="link" data-act="skip">Не знаю</button></div></div></div></section>`;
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
  save();
  mood(ok ? 'happy' : 'idle');
  $('.prog i:not(.on)')?.classList.add('on');
  const a = $('#answer');
  if (a) a.disabled = true;
  app.querySelectorAll('.opt').forEach((o, i) => { o.disabled = true; o.classList.toggle('good', i === t.right); });
  const full = t.type === 'pick' ? '' : `<span class="right" lang="en">${[t.pre, t.show, t.post].filter(Boolean).join(' ')}</span>`;
  $('#fb').innerHTML = `<div class="note${ok ? ' ok' : ''}"><b>${ok ? 'Верно!' : 'Запомним на будущее:'}</b>${full}<span>${t.why}</span>${t.audio ? `<span lang="en">“${t.audio}”</span>` : ''}</div>`;
  $('#go').innerHTML = `<button class="btn" data-act="forward">Дальше</button>${!ok && t.type !== 'pick' && r.tries.length ? '<div class="row"><button class="link" data-act="dispute">Мой ответ тоже верный</button></div>' : ''}`;
  $('#go').scrollIntoView({ block: 'end', behavior: 'smooth' });
}
function forward() {
  if (canSpeak) speechSynthesis.cancel();
  if (++cur.i < cur.list.length) return task();
  if (cur.practice) return home();
  const w = cur.who;
  app.innerHTML = `<section class="page mid">${creature(w, 'happy', true)}<h1>${NAMES[w][0]} подрастает!</h1><p lang="en">${THANKS[w]}</p><button class="btn" data-act="home">На полянку</button></section>`;
}

/* ---------- письмо ---------- */
const words = s => (s.match(/[a-z]+(?:['’][a-z]+)*/gi) || []).length;
function letter(t) {
  cur.rec = S.log[t.id] || (S.log[t.id] = { tries: [] });
  app.innerHTML = `<section class="page split">${topBar()}${talk(t.who, 'idle', t.say)}<div class="work"><h2 class="ask">${t.ask}</h2>
    <textarea id="answer" class="big" aria-label="Письмо" ${typing}>${esc(cur.rec.text || t.start)}</textarea>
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
  app.innerHTML = `<section class="page split">${topBar()}<div class="talk side">${scene(0, false)}<div id="face">${creature('thistle', 'happy')}</div><p class="say" lang="en">${t.reply}</p></div>
    <div class="work"><h2 class="ask">Сравни своё письмо с примером</h2><div class="note"><b>Твоё письмо</b><span class="pre" lang="en">${esc(cur.rec.text)}</span></div>
    <div class="note ok"><b>Пример</b><span class="pre" lang="en">${t.sample}</span></div>
    <button class="btn" data-act="end">На чаепитие</button><div class="row"><button class="link" data-act="ai">Скопировать для проверки в ИИ-чате</button></div></div></section>`;
}

/* ---------- финал и отчёт ---------- */
const RESULT = { first: 'сразу', second: 'со второй', fail: 'повторим', dispute: 'на проверке' };
function end() {
  const c = chapter();
  app.innerHTML = `<section class="page split"><div class="party side">${scene(0)}<div class="crew">
    <div style="left:-3%;bottom:52px">${creature('nutmeg', 'happy', true)}</div><div style="left:33%;bottom:74px">${creature('thistle', 'happy')}</div><div style="right:-2%;bottom:52px">${creature('dot', 'happy', true)}</div>
    <div style="left:12%;bottom:0;width:30%">${creature('pim', 'happy', true)}</div><div class="tea" style="left:48%">${teapot()}</div></div></div>
    <div class="work"><h1>Глава пройдена!</h1><p>Отправь результаты, и следующие уровни сделают специально под тебя.</p>
    <button class="btn" data-act="share">Отправить результаты</button>
    <ul class="list">${c.tasks.filter(t => t.type !== 'letter').map(t => `<li><span>${t.topic}</span><span>${RESULT[S.log[t.id].result]}</span></li>`).join('')}</ul>
    <button class="btn alt" data-act="home">На полянку</button></div></section>`;
}
function report() {
  const c = chapter();
  return [`Полянка, глава «${c.title}»`, ...c.tasks.map((t, i) => {
    const r = S.log[t.id] || { tries: [] };
    if (t.type === 'letter') return `${i + 1}. Письмо:\n${r.text || ''}`;
    const extra = [r.tries.length ? 'ответы: ' + r.tries.join(' / ') : '', r.plays ? `слушала раз: ${r.plays}` : '', r.text ? 'открывала текст' : '', r.skip ? 'нажала «не знаю»' : ''].filter(Boolean).join('; ');
    return `${i + 1}. [${t.lvl}] ${t.topic}: ${RESULT[r.result] || 'не пройдено'}${extra ? ` (${extra})` : ''}`;
  })].join('\n');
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
  next: b => start(b.dataset.who),
  pal: b => start(b.dataset.who),
  letter: () => { cur = { who: 'pim', list: chapter().tasks.filter(t => t.type === 'letter'), i: 0 }; task(); },
  play: b => { cur.rec.plays = (cur.rec.plays || 0) + 1; speak(cur.list[cur.i].audio, +b.dataset.rate); },
  text: b => { cur.rec.text = true; b.outerHTML = `<p class="note" lang="en">${cur.list[cur.i].audio}</p>`; },
  skip: () => { cur.rec.skip = true; finish(false); },
  check: () => {
    const v = $('#answer').value.trim(), t = cur.list[cur.i];
    if (!v) return $('#answer').focus();
    const j = judge(t, v);
    if (j === 'ok') return finish(true);
    cur.rec.tries.push(v);
    miss(j === 'near');
  },
  pick: b => {
    const t = cur.list[cur.i];
    if (+b.dataset.i === t.right) return finish(true);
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
