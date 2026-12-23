'use strict';
/* =====================================================================
   НАСТРОЙКИ — поменяй имя здесь, и оно обновится на всём сайте
   ===================================================================== */
const NAME = 'Дастан';
const FROM = 'твои люди';          // подпись в письме

/* ===================================================================== */
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const story = $('.story'), scene = $('#scene'), bgImg = $('#bg-img');
let uid = 0;

/* ---------------------------- SVG: глаза и символы ---------------------------- */
const GLOSS = '<ellipse cx="-34" cy="-48" rx="20" ry="10" transform="rotate(-32 -34 -48)" fill="#fff" opacity=".28"/><circle cx="-12" cy="-12" r="4" fill="#fff" opacity=".5"/>';
const TOMOE = 'M-10 0A10 10 0 1 0 10 0C10-14 2-24-14-28C-6-22-10-12-10 0Z';
function redIris(id) {
  return `<defs><radialGradient id="${id}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#ff5a52"/><stop offset=".5" stop-color="#d00c1e"/><stop offset=".85" stop-color="#8a0412"/><stop offset="1" stop-color="#3a0006"/></radialGradient></defs><circle r="97" fill="url(#${id})" stroke="#000" stroke-width="5"/>`;
}
function sharingan(n = 3) {
  const id = 'sg' + (++uid);
  let t = '';
  for (let i = 0; i < n; i++) t += `<path transform="rotate(${i * 360 / n}) translate(0,-56) rotate(-90) scale(1.05)" d="${TOMOE}"/>`;
  return `<svg viewBox="-100 -100 200 200">${redIris(id)}<circle r="56" fill="none" stroke="#2a0005" stroke-width="2.5" opacity=".8"/><circle r="20" fill="#000"/><g fill="#000">${t}</g>${GLOSS}</svg>`;
}
function mangekyo() {
  const id = 'mg' + (++uid);
  // три изогнутых лезвия-серпа, как у Мангекё Обито/Какаши
  const blade = 'M-11-19.1Q16-90.6 90.6-16Q33.9-33.9 13.5-17.3Z';
  let b = '';
  for (let i = 0; i < 3; i++) b += `<path transform="rotate(${i * 120})" d="${blade}"/>`;
  return `<svg viewBox="-100 -100 200 200">${redIris(id)}<circle r="88" fill="none" stroke="#3a0006" stroke-width="2" opacity=".6"/><g fill="#050001" stroke="#050001" stroke-width="2" stroke-linejoin="round">${b}<circle r="25"/></g>${GLOSS}</svg>`;
}
function rinnegan() {
  const id = 'rg' + (++uid);
  let rings = '';
  for (let r = 30; r <= 90; r += 15) rings += `<circle r="${r}" fill="none" stroke="#120a22" stroke-width="3.2"/>`;
  return `<svg viewBox="-100 -100 200 200"><defs><radialGradient id="${id}" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#efe8ff"/><stop offset=".6" stop-color="#b3a4ee"/><stop offset="1" stop-color="#5c4ca6"/></radialGradient></defs><circle r="97" fill="url(#${id})" stroke="#120a22" stroke-width="4"/>${rings}<circle r="13" fill="#120a22"/></svg>`;
}
function moonEye() {
  let rings = '', t = '';
  for (let r = 22; r <= 92; r += 17.5) rings += `<circle r="${r}" fill="none" stroke="#1a0004" stroke-width="3"/>`;
  [39.5, 57, 74.5].forEach((r, k) => { for (let i = 0; i < 3; i++) t += `<path transform="rotate(${i * 120 + k * 40}) translate(0,-${r}) rotate(-90) scale(.62)" d="${TOMOE}"/>`; });
  return `<svg viewBox="-100 -100 200 200">${rings}<circle r="9" fill="#1a0004"/><g fill="#1a0004">${t}</g></svg>`;
}
function spiralMask() {
  const cx = 22, cy = -24; let d = '';
  for (let i = 0; i <= 260; i++) {
    const th = i / 260 * Math.PI * 2 * 3.6, r = 7 + th * 5.4;
    d += (i ? 'L' : 'M') + (cx + r * Math.cos(th)).toFixed(1) + ' ' + (cy + r * Math.sin(th)).toFixed(1);
  }
  return `<svg viewBox="-100 -100 200 200"><circle r="100" fill="#ece4dc"/><path d="${d}" fill="none" stroke="#4e403b" stroke-width="5.5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="11" fill="#000"/><circle cx="${cx}" cy="${cy}" r="5" fill="#ff2a36"/></svg>`;
}
const CROW = '<svg viewBox="0 0 40 24"><path d="M20 12C14 4 6 2 0 6C6 7 10 10 14 14L18 15 16 20 20 17 24 20 22 15 26 14C30 10 34 7 40 6 34 2 26 4 20 12Z"/></svg>';
function almond(n = 28) {
  const top = [], bot = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = t * 100, h = Math.pow(Math.sin(Math.PI * t), .8) * 48;
    top.push([x, 50 - h]); bot.unshift([x, 50 + h]);
  }
  const pts = [...top, ...bot];
  return {
    clip: `polygon(${pts.map(p => `${p[0].toFixed(2)}% ${p[1].toFixed(2)}%`).join(',')})`,
    path: 'M' + pts.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L') + 'Z'
  };
}
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/* ---------------------------- Данные ---------------------------- */
const paths = [
  { k: '天', name: 'Дэва', title: 'Путь Дэвы', text: 'Притягивай к себе удачу, хороших людей и возможности — а всё плохое пусть отталкивается само, как Шинра Тенсей.' },
  { k: '修', name: 'Асура', title: 'Путь Асуры', text: 'Пусть здоровье будет железным, тело — сильным, а энергии хватает на всё, что задумал.' },
  { k: '人', name: 'Человек', title: 'Путь Человека', text: 'Пусть рядом будут люди, которые видят твою душу насквозь — и всё равно остаются. Настоящие друзья.' },
  { k: '畜', name: 'Животные', title: 'Путь Животных', text: 'Пусть в нужный момент ты всегда можешь призвать подмогу. Ты никогда не будешь один.' },
  { k: '餓', name: 'Прета', title: 'Путь Преты', text: 'Впитывай знания и опыт, как чакру. Становись сильнее и мудрее с каждым годом.' },
  { k: '地', name: 'Ад', title: 'Путь Ада', text: 'Пусть каждое испытание делает тебя только крепче, а все раны заживают без следа.' }
];
const seals = [['子','Крыса'],['丑','Бык'],['寅','Тигр'],['卯','Заяц'],['辰','Дракон'],['巳','Змея'],['午','Лошадь'],['未','Баран'],['申','Обезьяна'],['酉','Птица'],['戌','Собака'],['亥','Кабан']];
const combo = ['巳','未','申','亥','午','寅'];
const reasons = [
  'Ты настоящий друг — из тех, кто не бросает своих',
  'С тобой можно и угорать до слёз, и говорить по душам',
  'Ты не сдаёшься, даже когда весь мир против',
  'У тебя огромное сердце, даже если ты прячешь его под маской',
  'Ты умеешь мечтать по-крупному',
  'Мир вокруг становится лучше просто потому, что ты в нём есть',
  'Потому что ты — это ты. Второго такого нет ❤'
];

/* ---------------------------- Сцены ---------------------------- */
const eyeShape = almond();
const next = (label = 'Дальше') => `<button class="btn" data-action="next">${label} ${ARROW}</button>`;
const pages = [
  { name: 'Пробуждение', cls: 's-awake', bg: ['50% 50%', 1.15, 'brightness(.12) blur(4px) saturate(1.4)'], eye: 'sharingan', html: () => `
    <p class="overline">Глаз, что видит сквозь время</p>
    <h1 tabindex="-1">Пробуди<br>шаринган</h1>
    <div class="eye-wrap">
      <div class="eye" style="clip-path:${eyeShape.clip}"><div class="iris">${sharingan(1)}</div><div class="lid top"></div><div class="lid bottom"></div></div>
      <svg class="eye-outline" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${eyeShape.path}"/></svg>
      <button class="awake-btn" data-action="awaken" aria-label="Пробудить шаринган"></button>
    </div>
    <div class="bottom"><p class="status" role="status">Коснись глаза</p><button class="btn" data-action="awaken">Пробудить</button></div>` },

  { name: 'Камуи', cls: 's-hero', bg: ['50% 45%', 1, 'brightness(.95) saturate(1.15) contrast(1.05)'], eye: 'none', html: () => `
    <p class="overline">Сегодня родился легендарный шиноби</p>
    <h1 class="big glitch" tabindex="-1" data-text="С днём
рождения">С днём
рождения</h1>
    <div class="name">${NAME}</div>
    <p class="typed" data-type="Даже Обито когда-то мечтал о великом. Сегодня — твой день мечтать по-крупному."></p>
    ${next('Открыть досье')}` },

  { name: 'Книга Бинго', cls: 's-dossier', bg: ['50% 10%', 1.6, 'brightness(.3) blur(2px)'], eye: 'sharingan', html: () => `
    <p class="overline">Книга Бинго · Совершенно секретно</p>
    <h2 tabindex="-1">Досье<br>Акацуки</h2>
    <div class="dossier">
      <div class="dossier-top"><div class="mask">${spiralMask()}</div><div><small>Шиноби S-ранга</small><p class="who">${NAME}</p></div></div>
      <dl>
        <dt>Статус</dt><dd>Именинник 🎂</dd>
        <dt>Уровень</dt><dd>+1 год опыта · <b>новый уровень открыт</b></dd>
        <dt>Глаза</dt><dd>Шаринган + Риннеган, как у Обито</dd>
        <dt>Техники</dt><dd><div class="skills"><span>Камуи дружбы</span><span>Улыбка S-ранга</span><span>Режим «не сдаваться»</span><span>Воля огня</span></div></dd>
        <dt>Награда</dt><dd><b>Бесценен.</b> Не продаётся ни за какие рё</dd>
      </dl>
      <span class="stamp">S-ранг</span><span class="ring-kanji">誕</span>
    </div>
    <div class="bottom">${next()}</div>` },

  { name: 'Слова Обито', cls: 's-quote', bg: ['50% 42%', 2.1, 'brightness(.5) saturate(1.2)'], eye: 'none', html: () => `
    <div class="twin-eyes" aria-hidden="true"><div>${sharingan(3)}</div><div>${rinnegan()}</div></div>
    <h2 class="quote" tabindex="-1">
      <span class="ln" style="animation-delay:.3s">«Те, кто нарушает правила, —</span>
      <span class="ln" style="animation-delay:1s">мусор.</span>
      <span class="ln" style="animation-delay:1.9s">Но те, кто бросает друзей, —</span>
      <span class="ln red" style="animation-delay:2.7s">хуже мусора»</span>
    </h2>
    <p class="quote-by">— Обито Учиха</p>
    <p class="quote-note">${NAME}, ты всегда был из тех, кто не бросает своих. Поэтому рядом с тобой — настоящие люди. Это и есть самая сильная техника.</p>
    <div class="bottom">${next('Шесть путей')}</div>` },

  { name: 'Шесть путей', cls: 's-paths', bg: ['66% 44%', 2.6, 'brightness(.28) saturate(1.3)'], eye: 'rinnegan', html: () => `
    <p class="overline" style="color:var(--rinne);text-shadow:0 0 12px #9a87ff">Риннеган пробуждён</p>
    <h2 tabindex="-1" style="text-shadow:0 0 24px #6f5fb8">Шесть путей —<br>шесть пожеланий</h2>
    <div class="rinne-stage">
      <svg class="chakra-line" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40"/></svg>
      <div class="rinne-core">${rinnegan()}</div>
      ${paths.map((p, i) => { const a = (i * 60 - 90) * Math.PI / 180; return `<button class="path-btn" data-path="${i}" style="left:${50 + 40 * Math.cos(a)}%;top:${50 + 40 * Math.sin(a)}%" aria-label="${p.title}"><b>${p.k}</b>${p.name}</button>`; }).join('')}
    </div>
    <div class="path-card" aria-live="polite"><h3>Коснись пути</h3><p>Каждый из шести путей хранит пожелание для тебя. Открой все.</p></div>
    <div class="bottom">${next()}</div>` },

  { name: 'Катон', cls: 's-seals', bg: ['18% 72%', 1.9, 'brightness(.3) saturate(1.3)'], eye: 'sharingan', html: () => `
    <p class="overline">Огненный стиль</p>
    <h2 tabindex="-1">Сложи<br>печати</h2>
    <div class="combo">${combo.map((k, i) => `<span class="${i ? '' : 'next'}"><b>${k}</b>${seals.find(s => s[0] === k)[1]}</span>`).join('')}</div>
    <div class="seals">${seals.map(s => `<button class="seal" data-seal="${s[0]}" aria-label="Печать ${s[1]}"><b>${s[0]}</b>${s[1]}</button>`).join('')}</div>
    <p class="jutsu-name" role="status">Первая печать: Змея</p>
    <p class="fire-msg">Катон: Гокакю<br>но Дзюцу!<small>Пусть огонь в твоём сердце не гаснет никогда — ни в делах, ни в мечтах.</small></p>
    <div class="bottom"><button class="ghost" data-action="next">пропустить</button></div>` },

  { name: 'Свиток', cls: 's-reasons', bg: ['55% 66%', 1.8, 'brightness(.28) blur(1px)'], eye: 'mangekyo', html: () => `
    <p class="overline">Запретный свиток</p>
    <h2 tabindex="-1">Почему ты<br>легенда</h2>
    <div class="scroll"><div class="scroll-rod"></div><div class="scroll-paper"><ol>${reasons.map((r, i) => `<li style="--i:${i}">${r}</li>`).join('')}</ol></div><div class="scroll-rod"></div></div>
    <div class="bottom">${next()}</div>` },

  { name: 'Письмо', cls: 's-letter', bg: ['50% 42%', 1.3, 'brightness(.22) blur(3px)'], eye: 'mangekyo', html: () => `
    <p class="overline">Без масок</p>
    <h2 tabindex="-1">Тебе,<br>${NAME}</h2>
    <div class="letter" tabindex="0">
      <p>Обито с детства мечтал стать Хокаге — чтобы его просто заметили и признали. На этом пути он потерял Рин, потерял друзей… и почти потерял себя.</p>
      <p>Но в самом конце он вспомнил, кем был на самом деле, и встал рядом с теми, кого любил. Поэтому его история так цепляет: <em>никогда не поздно вернуться к себе.</em></p>
      <p>Я желаю тебе никогда не носить маску, за которой прячется боль. Пусть рядом всегда будут те, перед кем её можно снять.</p>
      <p>Если станет тяжело — вспомни: ты не один. Твои люди здесь, рядом. Всегда.</p>
      <p>Пусть этот год станет главой, в которой ты становишься тем, кем мечтал быть. Без иллюзий. По-настоящему.</p>
      <p class="sign">С уважением и теплом — ${FROM} ❤</p>
    </div>
    <div class="bottom">${next('Глаз Луны')}</div>` },

  { name: 'Глаз Луны', cls: 's-moon', bg: ['50% 8%', 1.5, 'brightness(.3) saturate(1.3)'], eye: 'none', html: () => `
    <p class="overline">План «Глаз Луны»</p>
    <h2 tabindex="-1">Бесконечное<br>Цукуёми</h2>
    <div class="moon">${moonEye()}</div>
    <p class="moon-text">
      <span class="reveal-line" style="animation-delay:2s">Обито хотел погрузить мир в вечный сон, где у каждого сбывается мечта.</span>
      <span class="reveal-line" style="animation-delay:3.6s">Но тебе не нужна иллюзия.</span>
      <span class="reveal-line" style="animation-delay:5s"><b>Пусть твоя реальность будет лучше любого Цукуёми.</b></span>
    </p>
    <div class="bottom">${next('Последний свиток')}</div>` },

  { name: 'С днём рождения', cls: 's-finale', bg: ['50% 92%', 1.35, 'brightness(.75) saturate(1.2)'], eye: 'none', html: () => `
    <p class="over">暁 · Акацуки поздравляют</p>
    <h1 class="finale-title glitch" tabindex="-1" data-text="С днём
рождения">С днём
рождения</h1>
    <p class="finale-name">${NAME}</p>
    <p id="final-msg">Пусть этот год будет легендарным.<br>Без филлеров — только лучшие арки.</p>
    <button class="wish-eye" data-action="wish" aria-label="Загадать желание">${sharingan(3)}</button>
    <p class="wish-label">Нажми и загадай желание</p>
    <div class="end-links"><button class="ghost" data-action="restart">Сначала ↻</button></div>` }
];

/* ---------------------------- Навигация ---------------------------- */
let page = -1, busy = false, typeRun = 0, pathSeen = new Set(), sealIdx = 0, wishMade = false, finaleTimer = null;
$('.progress').innerHTML = pages.map(() => '<i></i>').join('');
$('#side-name').textContent = NAME;

function setBackground(p) {
  const [origin, scale, filter] = p.bg;
  bgImg.style.transformOrigin = origin;
  bgImg.style.transform = `scale(${scale})`;
  bgImg.style.filter = filter;
  const wm = $('.eye-watermark');
  wm.innerHTML = p.eye === 'none' ? '' : p.eye === 'rinnegan' ? rinnegan() : p.eye === 'mangekyo' ? mangekyo() : sharingan(3);
}

function render(i) {
  page = i;
  const p = pages[i];
  clearInterval(finaleTimer);
  scene.className = `scene ${p.cls}`;
  scene.innerHTML = p.html();
  story.dataset.scene = String(i);
  setBackground(p);
  $('#chapter').textContent = p.name;
  $('#page-number').textContent = `${String(i + 1).padStart(2, '0')} / ${pages.length}`;
  $('#back').disabled = i === 0;
  document.querySelectorAll('.progress i').forEach((el, k) => el.className = k < i ? 'done' : k === i ? 'current' : '');
  scene.querySelector('h1,h2')?.focus({ preventScroll: true });
  sealIdx = 0; wishMade = false;
  const typed = scene.querySelector('.typed');
  if (typed) typeText(typed, typed.dataset.type);
  if (i === 1) { burst(80, .5, .55); spawnCrows(5); }
  if (i === 8) setTimeout(() => page === 8 && spawnCrows(4), 1200);
  if (i === 9) { burst(120, .5, .35); spawnCrows(8); finaleTimer = setInterval(() => firework(), 1400); }
}

async function go(i, { force = false } = {}) {
  i = Math.max(0, Math.min(pages.length - 1, i));
  if ((busy && !force) || i === page) return;
  busy = true;
  if (!reduced && page !== -1) {
    sfx.whoosh(.5);
    await warp(true);
    render(i);
    await warp(false);
  } else render(i);
  busy = false;
}

/* Камуи — пространственная воронка между сценами */
async function warp(out) {
  const w = $('.warp'), sp = $('.warp-spiral');
  const opts = { duration: out ? 520 : 600, easing: out ? 'cubic-bezier(.55,0,.9,.4)' : 'cubic-bezier(.1,.6,.3,1)', fill: 'forwards' };
  const a = out
    ? [w.animate([{ opacity: 0 }, { opacity: 1 }], opts),
       sp.animate([{ transform: 'rotate(0) scale(.2)' }, { transform: 'rotate(260deg) scale(1.05)' }], opts),
       scene.animate([{ transform: 'none', opacity: 1, filter: 'blur(0)' }, { transform: 'scale(.08) rotate(220deg)', opacity: 0, filter: 'blur(8px)' }], opts)]
    : [w.animate([{ opacity: 1 }, { opacity: 0 }], opts),
       sp.animate([{ transform: 'rotate(260deg) scale(1.05)' }, { transform: 'rotate(520deg) scale(.15)' }], opts),
       scene.animate([{ transform: 'scale(1.35) rotate(-30deg)', opacity: 0, filter: 'blur(8px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], opts)];
  await Promise.all(a.map(x => x.finished));
  if (!out) a.forEach(x => x.cancel());
  else a[2].cancel(), scene.style.opacity = '0';
  if (!out) scene.style.opacity = '';
}

function flash(strength = 1, dur = 700) {
  if (reduced) return;
  $('.flash').animate([{ opacity: strength }, { opacity: 0 }], { duration: dur, easing: 'ease-out' });
}
function shake() {
  if (reduced) return;
  story.animate([
    { transform: 'translate(0,0)' }, { transform: 'translate(-8px,4px)' }, { transform: 'translate(9px,-4px)' },
    { transform: 'translate(-7px,-3px)' }, { transform: 'translate(6px,3px)' }, { transform: 'translate(0,0)' }
  ], { duration: 520, easing: 'ease-out' });
}

function typeText(el, text) {
  const run = ++typeRun;
  el.textContent = '';
  if (reduced) { el.textContent = text; return; }
  let i = 0;
  (function step() {
    if (run !== typeRun) return;
    el.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(step, text[i - 1] === '.' || text[i - 1] === '—' ? 260 : 38);
  })();
}

/* Пробуждение шарингана */
async function awaken() {
  if (busy || page !== 0) return;
  busy = true;
  const s = scene, status = s.querySelector('.status'), iris = s.querySelector('.iris');
  s.querySelectorAll('[data-action="awaken"]').forEach(b => b.disabled = true);
  const say = t => status && (status.textContent = t);
  say('Чакра пробуждается…'); sfx.whoosh(1.2);
  s.classList.add('opened');
  await sleep(reduced ? 50 : 1200);
  iris.innerHTML = sharingan(2); sfx.tick(84); flash(.25, 300); burst(20, .5, .48);
  say('Двойное томоэ…');
  await sleep(reduced ? 50 : 750);
  iris.innerHTML = sharingan(3); sfx.tick(88); flash(.35, 300); burst(30, .5, .48);
  say('Шаринган пробуждён');
  await sleep(reduced ? 50 : 1000);
  say('Мангекё шаринган!');
  iris.innerHTML = mangekyo(); sfx.boom(); flash(1, 900); shake(); burst(140, .5, .48);
  await sleep(reduced ? 50 : 1400);
  say('Камуи!');
  await sleep(reduced ? 50 : 350);
  await go(1, { force: true });
  busy = false;
}

/* ---------------------------- Клики ---------------------------- */
scene.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || busy) return;
  if (b.dataset.path !== undefined) return openPath(+b.dataset.path, b);
  if (b.dataset.seal) return pressSeal(b);
  switch (b.dataset.action) {
    case 'awaken': awaken(); break;
    case 'next': go(page + 1); break;
    case 'restart': go(0); break;
    case 'wish': makeWish(b); break;
  }
});

function openPath(i, btn) {
  const p = paths[i], card = scene.querySelector('.path-card');
  scene.querySelectorAll('.path-btn').forEach(x => x.classList.toggle('active', x === btn));
  btn.classList.add('seen'); pathSeen.add(i);
  card.innerHTML = `<h3>${p.k} · ${p.title}</h3><p>${p.text}</p>`;
  card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
  const r = btn.getBoundingClientRect(), box = story.getBoundingClientRect();
  burst(30, (r.left + r.width / 2 - box.left) / box.width, (r.top + r.height / 2 - box.top) / box.height, 'rinne');
  sfx.tick(76 + i * 2);
  if (pathSeen.size === 6 && !openPath.done) {
    openPath.done = true;
    setTimeout(() => { flash(.4, 600); burst(120, .5, .4, 'rinne'); sfx.chime(); }, 300);
  }
}

function pressSeal(btn) {
  if (sealIdx >= combo.length) return;
  const status = scene.querySelector('.jutsu-name');
  if (btn.dataset.seal === combo[sealIdx]) {
    btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit');
    setTimeout(() => btn.classList.remove('hit'), 380);
    const chips = scene.querySelectorAll('.combo span');
    chips[sealIdx].className = 'ok';
    sfx.tick(72 + sealIdx * 2);
    sealIdx++;
    if (sealIdx < combo.length) {
      chips[sealIdx].className = 'next';
      status.textContent = 'Следующая: ' + seals.find(s => s[0] === combo[sealIdx])[1];
    } else {
      status.textContent = 'Катон: Гокакю но Дзюцу!';
      scene.classList.add('done');
      fireball(); sfx.fire(); shake(); flash(.6, 900);
      scene.querySelector('.bottom').innerHTML = next();
    }
  } else {
    btn.classList.remove('miss'); void btn.offsetWidth; btn.classList.add('miss');
    sfx.tick(50);
    status.textContent = 'Не та печать! Нужна: ' + seals.find(s => s[0] === combo[sealIdx])[1];
  }
}

function makeWish(btn) {
  btn.innerHTML = mangekyo();
  btn.classList.add('mange');
  sfx.boom(); sfx.chime(); flash(1, 1000); shake();
  burst(200, .5, .62); spawnCrows(14, true);
  for (let k = 0; k < 6; k++) setTimeout(firework, 200 + k * 260);
  $('#final-msg').innerHTML = wishMade
    ? 'Ещё одно желание? Для тебя — сколько угодно 🔴'
    : `Желание принято.<br>Это не гендзюцу — это реальность.`;
  wishMade = true;
}

/* Свайпы, клавиши, тапы по краям */
story.addEventListener('click', e => {
  if (e.target.closest('button,a,.letter,.story-header') || busy) return;
  const box = story.getBoundingClientRect(), x = (e.clientX - box.left) / box.width;
  if (x <= .28) go(page - 1);
  else if (x >= .72) page === 0 ? awaken() : go(page + 1);
});
document.addEventListener('keydown', e => {
  if (busy) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); page === 0 ? awaken() : go(page + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); go(page - 1); }
});
let touch = null;
story.addEventListener('touchstart', e => { if (e.target.closest('button,a,.letter')) return; touch = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
story.addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y; touch = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) dx < 0 ? (page === 0 ? awaken() : go(page + 1)) : go(page - 1);
}, { passive: true });
$('#back').addEventListener('click', () => go(page - 1));

/* ---------------------------- Звук (Web Audio, всё синтезировано) ---------------------------- */
let ac = null, master = null, verb = null, musicOn = false, seqTimer = null, nextTime = 0, step = 0, drone = [];
const mtof = m => 440 * 2 ** ((m - 69) / 12);
function initAudio() {
  if (ac) return;
  ac = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ac.createDynamicsCompressor();
  master = ac.createGain(); master.gain.value = .55;
  master.connect(comp); comp.connect(ac.destination);
  verb = ac.createConvolver();
  const len = ac.sampleRate * 2.8, ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6; }
  verb.buffer = ir;
  const vg = ac.createGain(); vg.gain.value = .35; verb.connect(vg); vg.connect(master);
}
function out(node, wet = .4) {
  node.connect(master);
  if (wet) { const g = ac.createGain(); g.gain.value = wet; node.connect(g); g.connect(verb); }
}
let noiseBuf = null;
function noise() {
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(); s.buffer = noiseBuf; return s;
}
function pluck(m, t, v = .12, dur = 1.6) {
  const g = ac.createGain(), f = ac.createBiquadFilter(), o1 = ac.createOscillator(), o2 = ac.createOscillator();
  o1.type = 'sawtooth'; o2.type = 'triangle';
  o1.frequency.value = mtof(m); o2.frequency.value = mtof(m) * 2.001;
  f.type = 'lowpass'; f.Q.value = 2;
  f.frequency.setValueAtTime(5200, t); f.frequency.exponentialRampToValueAtTime(700, t + .35);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o1.connect(f); o2.connect(f); f.connect(g); out(g, .5);
  o1.start(t); o2.start(t); o1.stop(t + dur + .05); o2.stop(t + dur + .05);
}
function taiko(t, v = .5, pitch = 110) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(pitch, t); o.frequency.exponentialRampToValueAtTime(42, t + .35);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .7);
  o.connect(g); out(g, .25); o.start(t); o.stop(t + .75);
  const n = noise(), nf = ac.createBiquadFilter(), ng = ac.createGain();
  nf.type = 'lowpass'; nf.frequency.value = 600;
  ng.gain.setValueAtTime(v * .5, t); ng.gain.exponentialRampToValueAtTime(.0001, t + .12);
  n.connect(nf); nf.connect(ng); out(ng, .2); n.start(t); n.stop(t + .15);
}
const _ = null;
const melody = [
  74,_,75,74, 72,_,69,_, 67,_,69,72, 69,_,_,_,
  62,_,63,67, 69,_,67,63, 62,_,_,63, 67,_,62,_,
  79,_,75,74, 72,_,74,_, 75,_,74,72, 74,_,_,_,
  69,_,72,69, 67,_,63,_, 62,_,63,67, 62,_,_,_
];
const drums = [1,0,0,0, 0,0,.5,0, .8,0,0,0, .5,0,.3,.3];
const STEP = 60 / 78 / 2;
function schedule() {
  while (nextTime < ac.currentTime + .15) {
    const m = melody[step % melody.length];
    if (m) pluck(m, nextTime, .085);
    const d = drums[step % 16];
    if (d) taiko(nextTime, .42 * d, d === 1 ? 120 : 160);
    if (step % 16 === 0) pluck(step % 32 === 0 ? 38 : 43, nextTime, .12, 3);
    step++; nextTime += STEP;
  }
}
function startDrone() {
  const f = ac.createBiquadFilter(), g = ac.createGain();
  f.type = 'lowpass'; f.frequency.value = 320; g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(.05, ac.currentTime + 3);
  f.connect(g); out(g, .6);
  drone = [38, 45, 50.05].map(m => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.connect(f); o.start(); return o; });
  drone.gain = g;
}
function stopDrone() { drone.forEach(o => { try { o.stop(ac.currentTime + .3); } catch {} }); drone = []; }
async function setMusic(on) {
  try {
    initAudio();
    if (on) {
      await ac.resume(); musicOn = true;
      nextTime = ac.currentTime + .1; startDrone();
      clearInterval(seqTimer); seqTimer = setInterval(schedule, 25);
    } else {
      musicOn = false; clearInterval(seqTimer); stopDrone();
    }
  } catch { musicOn = false; }
  const b = $('#sound');
  b.setAttribute('aria-pressed', String(musicOn));
  b.setAttribute('aria-label', musicOn ? 'Выключить музыку' : 'Включить музыку');
  b.textContent = musicOn ? '♪' : '♫';
}
const sfx = {
  ok: () => ac && ac.state === 'running',
  tick(m = 84) { if (!this.ok()) return; pluck(m, ac.currentTime, .1, .9); },
  chime() { if (!this.ok()) return; [74, 79, 86, 91].forEach((m, i) => pluck(m, ac.currentTime + i * .09, .07, 2)); },
  whoosh(len = .8) {
    if (!this.ok()) return;
    const t = ac.currentTime, n = noise(), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(3200, t + len * .6); f.frequency.exponentialRampToValueAtTime(400, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + len * .5); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    n.connect(f); f.connect(g); out(g, .5); n.start(t); n.stop(t + len + .05);
  },
  boom() { if (!this.ok()) return; const t = ac.currentTime; taiko(t, .9, 90); taiko(t + .06, .6, 60); this.whoosh(1.4); pluck(38, t, .2, 3.5); },
  fire() {
    if (!this.ok()) return;
    const t = ac.currentTime, n = noise(), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'lowpass'; f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(2400, t + .4); f.frequency.exponentialRampToValueAtTime(300, t + 2.2);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .25); g.gain.exponentialRampToValueAtTime(.0001, t + 2.4);
    n.connect(f); f.connect(g); out(g, .4); n.start(t); n.stop(t + 2.5); taiko(t, .8, 80);
  }
};
$('#sound').addEventListener('click', e => { e.stopPropagation(); autoStarted = true; setMusic(!musicOn); });
let autoStarted = false;

/* ---------------------------- Полный экран ---------------------------- */
// Браузеры разрешают полноэкранный режим только после действия пользователя,
// поэтому он включается при первом касании/клике/нажатии клавиши.
const root = document.documentElement, fsBtn = $('#fullscreen');
const FS_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
const FS_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
const fsSupported = !!(root.requestFullscreen || root.webkitRequestFullscreen);
const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function enterFullscreen() {
  if (!fsSupported || isFullscreen()) return;
  try {
    const r = root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen();
    r?.catch?.(() => {});
    screen.orientation?.lock?.('portrait').catch(() => {});
  } catch {}
}
function exitFullscreen() { (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)?.catch?.(() => {}); }
function updateFsButton() {
  const on = isFullscreen();
  fsBtn.innerHTML = on ? FS_OFF : FS_ON;
  fsBtn.setAttribute('aria-pressed', String(on));
  fsBtn.setAttribute('aria-label', on ? 'Выйти из полноэкранного режима' : 'Во весь экран');
}
fsBtn.hidden = !fsSupported;
updateFsButton();
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, updateFsButton));
fsBtn.addEventListener('click', e => { e.stopPropagation(); autoStarted = true; isFullscreen() ? exitFullscreen() : enterFullscreen(); if (!musicOn) setMusic(true); });

// Первое действие пользователя: включаем полный экран и музыку
['click', 'keydown', 'touchend'].forEach(ev => document.addEventListener(ev, e => {
  if (autoStarted || e.target.closest?.('#sound,#fullscreen')) return;
  autoStarted = true; enterFullscreen(); setMusic(true);
}, { passive: true }));

/* ---------------------------- Частицы (canvas) ---------------------------- */
const cv = $('#fx'), ctx = cv.getContext('2d');
let W = 0, H = 0, parts = [], last = performance.now(), raf = 0;
function resize() {
  const b = story.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  W = b.width; H = b.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
new ResizeObserver(resize).observe(story); resize();
const palettes = {
  red: ['#ff2a36', '#ff6b5a', '#ffd2c8', '#d3101d'],
  rinne: ['#b9aaf0', '#e8e0ff', '#8f7ce0', '#ffffff'],
  gold: ['#ffd38a', '#ff8a3a', '#ff2a36', '#fff1d6']
};
function burst(n = 60, x = .5, y = .5, pal = 'red') {
  if (reduced) return;
  const cols = palettes[pal];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = .8 + Math.random() * 4.2;
    parts.push({ x: W * x, y: H * y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, life: 1, decay: .008 + Math.random() * .01, size: 1 + Math.random() * 2.6, c: cols[i % cols.length], g: .03, kind: 'spark' });
  }
}
function firework() {
  if (reduced || page !== 9) return;
  burst(70, .15 + Math.random() * .7, .12 + Math.random() * .38, Math.random() < .7 ? 'red' : 'gold');
  if (musicOn) sfx.tick(86 + Math.floor(Math.random() * 5));
}
function fireball() {
  if (reduced) return;
  let f = 0;
  const id = setInterval(() => {
    f++;
    const ex = W * .5, ey = H * (.95 - Math.min(f / 40, 1) * .5);
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * (20 + f * 2.2);
      parts.push({ x: ex + Math.cos(a) * r, y: ey + Math.sin(a) * r * .8, vx: (Math.random() - .5) * 2.2, vy: -1.4 - Math.random() * 2.4, life: 1, decay: .012 + Math.random() * .012, size: 10 + Math.random() * 26, kind: 'fire' });
    }
    if (f > 70) clearInterval(id);
  }, 16);
}
function fireColor(l) {
  if (l > .75) return `rgba(255,240,190,${(l - .5) * .5})`;
  if (l > .45) return `rgba(255,150,40,${l * .45})`;
  return `rgba(220,30,20,${l * .55})`;
}
function draw(now) {
  const dt = Math.min((now - last) / 16.7, 2.5); last = now;
  ctx.clearRect(0, 0, W, H);
  if (Math.random() < .35 && parts.length < 400) parts.push({ x: Math.random() * W, y: H + 4, vx: (Math.random() - .5) * .5, vy: -.4 - Math.random() * .9, life: 1, decay: .0025 + Math.random() * .003, size: .6 + Math.random() * 1.8, c: Math.random() < .8 ? '#ff3b2e' : '#ffb36b', kind: 'ember', ph: Math.random() * 6 });
  ctx.globalCompositeOperation = 'lighter';
  parts = parts.filter(p => p.life > 0 && p.y > -60);
  for (const p of parts) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.decay * dt;
    if (p.kind === 'spark') { p.vy += p.g * dt; p.vx *= .99; }
    if (p.kind === 'ember') { p.ph += .05 * dt; p.x += Math.sin(p.ph) * .3; }
    if (p.kind === 'fire') {
      p.size *= 1 + .012 * dt;
      const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
      gr.addColorStop(0, fireColor(p.life)); gr.addColorStop(1, 'rgba(120,0,0,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
      continue;
    }
    const a = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.c;
    ctx.globalAlpha = a * .25; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 3.2, 0, 7); ctx.fill();
    ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  raf = requestAnimationFrame(draw);
}
if (!reduced) raf = requestAnimationFrame(draw);

/* ---------------------------- Вороны ---------------------------- */
function spawnCrows(n = 3, explode = false) {
  if (reduced) return;
  const host = $('.crows');
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div');
    c.className = 'crow'; c.innerHTML = CROW;
    if (explode) {
      const a = Math.random() * Math.PI * 2, d = 300 + Math.random() * 300;
      c.style.left = '50%'; c.style.top = '60%';
      c.style.setProperty('--dx', Math.cos(a) * d + 'px'); c.style.setProperty('--dy', Math.sin(a) * d + 'px');
      c.style.setProperty('--t', (1.6 + Math.random()) + 's'); c.style.setProperty('--s', 1.6 + Math.random());
      if (Math.cos(a) < 0) c.firstChild.style.transform = 'scaleX(-1)';
    } else {
      c.style.top = (8 + Math.random() * 45) + '%';
      c.style.setProperty('--dx', (W + 120) + 'px'); c.style.setProperty('--dy', (-40 - Math.random() * 120) + 'px');
      c.style.setProperty('--t', (5 + Math.random() * 5) + 's'); c.style.setProperty('--s', .6 + Math.random() * .8);
      c.style.animationDelay = (i * .35 + Math.random() * .4) + 's';
    }
    c.addEventListener('animationend', ev => { if (ev.target === c) c.remove(); });
    host.append(c);
  }
}
setInterval(() => { if (!document.hidden && Math.random() < .5) spawnCrows(1 + Math.floor(Math.random() * 2)); }, 8000);

/* ---------------------------- Облака Акацуки на фоне ---------------------------- */
(function clouds() {
  const host = $('.sky-clouds');
  for (let i = 0; i < 8; i++) {
    const el = document.createElement('i');
    el.style.top = (Math.random() * 90) + '%';
    el.style.setProperty('--w', (90 + Math.random() * 200) + 'px');
    el.style.setProperty('--d', (45 + Math.random() * 60) + 's');
    el.style.setProperty('--dl', (-Math.random() * 100) + 's');
    el.style.setProperty('--o', (.12 + Math.random() * .25).toFixed(2));
    el.style.setProperty('--b', (Math.random() < .4 ? 3 : 0) + 'px');
    host.append(el);
  }
})();

/* ---------------------------- Курсор-шаринган ---------------------------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduced) {
  const cur = $('.cursor'); cur.innerHTML = sharingan(3);
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; document.body.classList.add('has-cursor'); });
  document.addEventListener('pointerleave', () => document.body.classList.remove('has-cursor'));
  (function loop() { cx += (mx - cx) * .25; cy += (my - cy) * .25; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(raf); if (ac && musicOn) ac.suspend(); }
  else { last = performance.now(); if (!reduced) raf = requestAnimationFrame(draw); if (ac && musicOn) ac.resume(); }
});

// ?scene=N открывает нужную сцену сразу (удобно для проверки)
render(Math.max(0, Math.min(pages.length - 1, +new URLSearchParams(location.search).get('scene') || 0)));
