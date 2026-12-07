import { AVATARS, AGES, PRAISE, TRY_AGAIN } from './data.js';
import { PHRASE_V, FEM } from './ar-speech.js';
import { WORLDS, STAGES_PER_WORLD, LEVELS, makeStage, makeContest, shapeSVG, pick, rnd, shuffle } from './questions.js';
import { sfx, speak, stopSpeech, startMusic, stopMusic, unlockAudio, configureAudio, hasVoice, voiceList } from './audio.js';

// ---------- الحالة والتخزين ----------
const KEY = 'rihla-v1';
const TOTAL = WORLDS.length * STAGES_PER_WORLD;
const defaults = { profiles: [], current: null, settings: { sfx: true, music: true, voice: true, rate: 0.9, digits: 'eastern', timer: true } };
let store;
try { store = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { store = { ...defaults }; }
store.settings = { ...defaults.settings, ...store.settings };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* */ } };
configureAudio(store.settings);

const app = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');
const child = () => store.profiles.find(p => p.id === store.current);
// مخاطبة الطفل حسب جنسه (ولد / بنت)
const isF = () => child()?.gender === 'f';
const gt = (t, f = isF()) => (f && FEM[t] ? FEM[t][0] : t); // النص الظاهر
const gv = (t, f = isF()) => (f && FEM[t]?.[1] ? FEM[t][1] : PHRASE_V[t] || t); // النطق المشكول
const qText = (q, f = isF()) => (q.lang === 'ar' ? gt(q.text, f) : q.text);
const qSay = (q, f = isF()) => (q.lang === 'ar' && f && FEM[q.text]?.[1] ? FEM[q.text][1] : q.say || q.text);
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EAST = '٠١٢٣٤٥٦٧٨٩';
let curLang = 'ar';
const fmtN = (n, lang = curLang) => (lang === 'ar' && store.settings.digits === 'eastern') ? String(n).replace(/\d/g, d => EAST[d]) : String(n);
const prog = (p, lang) => (p.progress[lang] ||= []);
const totalStars = (p, lang) => prog(p, lang).reduce((a, b) => a + (b || 0), 0);
const isUnlocked = (p, lang, g) => g === 0 || (prog(p, lang)[g - 1] || 0) > 0;
const currentStage = (p, lang) => { const a = prog(p, lang); for (let g = 0; g < TOTAL; g++) if (!a[g]) return g; return TOTAL - 1; };
const worldDone = (p, lang, wi) => [0, 1, 2].every(s => (prog(p, lang)[wi * 3 + s] || 0) > 0);

// ---------- التنقّل وزر الرجوع ----------
let screen = 'start';
let backFn = null;
function show(name, html, onBack = null) {
  stopSpeech();
  stopTimer();
  screen = name;
  backFn = onBack;
  app.innerHTML = html;
  closeModal();
}
history.replaceState({ app: 1 }, '');
history.pushState({ app: 2 }, '');
window.addEventListener('popstate', () => {
  if (modalRoot.innerHTML && modalRoot.dataset.closable === '1') { closeModal(); history.pushState({ app: 2 }, ''); return; }
  if (backFn) { backFn(); history.pushState({ app: 2 }, ''); }
});

function $(sel, root = app) { return root.querySelector(sel); }
function on(sel, fn, root = app) { root.querySelectorAll(sel).forEach(el => el.addEventListener('click', (e) => { sfx.tap(); fn(e, el); })); }

// ---------- تثبيت التطبيق ----------
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; const b = $('#install'); if (b) b.hidden = false; });
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// ---------- الشاشة الافتتاحية ----------
function startScreen() {
  stopMusic();
  const showInstall = !isStandalone() && (installEvt || isIOS());
  show('start', `
    <section class="screen center">
      <h1 class="logo">رحلة المعرفة</h1>
      <div class="logo-sub">العب وتعلّم مع بومي!</div>
      <div class="mascot-big emo">🦉</div>
      <div class="start-actions">
        <button class="btn big yellow" id="go">▶ هيا نلعب</button>
        <button class="btn small white" id="install" ${showInstall ? '' : 'hidden'}>📲 تثبيت التطبيق على الجهاز</button>
      </div>
    </section>`);
  on('#go', () => {
    unlockAudio();
    speak(PHRASE_V['أهلاً بك في رحلة المعرفة'], 'ar');
    store.profiles.length ? profilesScreen() : profileEdit();
  });
  on('#install', async () => {
    if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('#install') && ($('#install').hidden = true); }
    else if (isIOS()) {
      modal(`<div class="sticker-big">📲</div><h2>تثبيت على آيفون وآيباد</h2>
        <p style="text-align:right;line-height:1.9">١. افتح الموقع في متصفح <b>سفاري</b><br>٢. اضغط زر المشاركة <b>⬆️</b> في الأسفل<br>٣. اختر <b>«إضافة إلى الشاشة الرئيسية»</b><br>٤. اضغط <b>«إضافة»</b> 🎉</p>
        <div class="modal-actions"><button class="btn green" data-close>حسناً</button></div>`, true);
    }
  });
}

// ---------- اختيار الطفل ----------
function profilesScreen() {
  startMusic();
  const cards = store.profiles.map(p => `
    <button class="profile-card" data-id="${p.id}">
      <span class="av emo">${p.avatar}</span><span class="nm">${esc(p.name)}</span>
      <span class="ag">${AGES[p.age].label} – ⭐ ${fmtN(totalStars(p, 'ar') + totalStars(p, 'en'), 'ar')}</span>
    </button>`).join('');
  show('profiles', `
    <section class="screen">
      <div class="topbar"><button class="icon-btn" id="back">🏠</button><div class="t">من سيلعب اليوم؟</div><span style="width:56px"></span></div>
      <div class="scroll"><div class="wrap"><div class="profiles">${cards}
        <button class="profile-card add" id="add"><span class="emo" style="font-size:50px">➕</span>إضافة طفل</button>
      </div></div></div>
    </section>`, startScreen);
  on('#back', startScreen);
  on('#add', () => profileEdit());
  on('.profile-card[data-id]', (e, el) => { store.current = el.dataset.id; save(); homeScreen(true); });
}

function profileEdit(existing = null) {
  const p = existing || { name: '', avatar: pick(AVATARS), age: null };
  let sel = { avatar: p.avatar, age: p.age, gender: p.gender || null };
  show('edit', `
    <section class="screen">
      <div class="topbar"><button class="icon-btn" id="back">➡️</button><div class="t">${existing ? 'تعديل الملف' : 'طفل جديد'}</div><span style="width:56px"></span></div>
      <div class="scroll"><div class="wrap card">
        <label class="form-label" for="nm">ما اسم البطل؟</label>
        <input id="nm" class="text-input" maxlength="16" placeholder="اكتب الاسم هنا" value="${esc(p.name)}" autocomplete="off">
        <span class="form-label">اختر شخصيتك</span>
        <div class="avatars">${AVATARS.map(a => `<button class="avatar-opt emo ${a === sel.avatar ? 'sel' : ''}" data-a="${a}">${a}</button>`).join('')}</div>
        <span class="form-label">ولد أم بنت؟</span>
        <div class="genders">
          <button class="gender-opt ${sel.gender === 'm' ? 'sel' : ''}" data-g="m"><span class="emo">👦</span>ولد</button>
          <button class="gender-opt ${sel.gender === 'f' ? 'sel' : ''}" data-g="f"><span class="emo">👧</span>بنت</button>
        </div>
        <span class="form-label">كم عمر البطل؟</span>
        <div class="ages">${AGES.map(a => `<button class="age-opt ${a.id === sel.age ? 'sel' : ''}" data-age="${a.id}"><span class="i emo">${a.icon}</span><span><b>${a.label}</b><small>${a.sub}</small></span></button>`).join('')}</div>
        <div style="text-align:center;margin-top:22px"><button class="btn green big" id="save">✔ حفظ</button></div>
      </div></div>
    </section>`, () => (store.profiles.length ? profilesScreen() : startScreen()));
  on('#back', () => (existing ? settingsScreen() : store.profiles.length ? profilesScreen() : startScreen()));
  on('.avatar-opt', (e, el) => { sel.avatar = el.dataset.a; app.querySelectorAll('.avatar-opt').forEach(b => b.classList.toggle('sel', b === el)); });
  on('.gender-opt', (e, el) => { sel.gender = el.dataset.g; app.querySelectorAll('.gender-opt').forEach(b => b.classList.toggle('sel', b === el)); });
  on('.age-opt', (e, el) => { sel.age = +el.dataset.age; app.querySelectorAll('.age-opt').forEach(b => b.classList.toggle('sel', b === el)); });
  on('#save', () => {
    const name = $('#nm').value.trim();
    if (!name) { $('#nm').focus(); $('#nm').style.borderColor = 'var(--red)'; speak(PHRASE_V['اكتب اسم البطل أولاً'], 'ar'); return; }
    if (!sel.gender) { speak('اخْتَرْ: وَلَدْ، أَمْ بِنْتْ؟', 'ar'); $('.genders').animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 300); return; }
    if (sel.age === null) { speak(PHRASE_V['اختر العمر'], 'ar'); $('.ages').animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 300); return; }
    if (existing) Object.assign(existing, { name, avatar: sel.avatar, age: sel.age, gender: sel.gender });
    else {
      const np = { id: 'p' + Date.now().toString(36), name, avatar: sel.avatar, age: sel.age, gender: sel.gender, progress: { ar: [], en: [] }, stickers: { ar: [], en: [] } };
      store.profiles.push(np); store.current = np.id;
    }
    save();
    existing ? settingsScreen() : homeScreen(true);
  });
}

// ---------- القائمة الرئيسية ----------
function homeScreen(greet = false) {
  const p = child();
  if (!p) return profilesScreen();
  startMusic();
  const sec = (lang) => {
    const done = prog(p, lang).filter(Boolean).length;
    return `${fmtN(done, 'ar')} / ${fmtN(TOTAL, 'ar')} مرحلة – ⭐ ${fmtN(totalStars(p, lang), 'ar')}`;
  };
  show('home', `
    <section class="screen">
      <div class="topbar"><button class="icon-btn" id="back">👥</button><div class="t"></div><button class="icon-btn" id="settings">⚙️</button></div>
      <div class="scroll"><div class="wrap" style="text-align:center">
        <div class="mascot-big emo" style="font-size:96px;margin:0">${p.avatar}</div>
        <div class="hello">مرحباً يا ${esc(p.name)}!</div>
        <div class="hint-text">${gt('ماذا تريد أن تتعلم اليوم؟')}</div>
        <div class="sections">
          <button class="section-btn ar" data-lang="ar"><span class="big-letter">أ ب</span><span><b>اللغة العربية</b><small>حيوانات، ألوان، أرقام، حروف…</small><br><span class="prog">${sec('ar')}</span></span></button>
          <button class="section-btn en" data-lang="en"><span class="big-letter" style="direction:ltr">A B</span><span><b>English</b><small>تعلّم الإنجليزية باللعب</small><br><span class="prog">${sec('en')}</span></span></button>
        </div>
        <div class="level-row"><span>مستوى الصعوبة</span><div class="seg" id="level">${LEVELS.map(l => `<button data-v="${l.id}" class="${(p.level || 0) === l.id ? 'sel' : ''}">${l.icon} ${l.ar}</button>`).join('')}</div></div>
        <div class="menu-row">
          <button class="btn small yellow" id="album">🏅 ألبوم الملصقات</button>
          <button class="btn small green" id="contest">🏆 مسابقة</button>
        </div>
      </div></div>
    </section>`, profilesScreen);
  on('#back', profilesScreen);
  on('#settings', settingsScreen);
  on('#album', albumScreen);
  on('#contest', () => contestSetup());
  on('#level button', (e, el) => {
    p.level = +el.dataset.v; save();
    app.querySelectorAll('#level button').forEach(b => b.classList.toggle('sel', b === el));
    speak(['سَهْلْ', 'مُتَوَسِّطْ', 'صَعْبْ'][p.level], 'ar');
  });
  on('.section-btn', (e, el) => {
    sfx.whoosh(); mapScreen(el.dataset.lang);
    if (store.settings.voice && !store.settings.hideVoiceHelp && !voiceWarned[el.dataset.lang] && !hasVoice(el.dataset.lang)) { voiceWarned[el.dataset.lang] = 1; voiceHelp(el.dataset.lang); }
  });
  if (greet) speak(`مَرْحَبًا يَا ${p.name}! ${gv('ماذا تريد أن تتعلم اليوم؟')}`, 'ar');
}

// ---------- الخارطة ----------
function mapScreen(lang, justUnlocked = -1) {
  curLang = lang;
  const p = child();
  startMusic();
  show('map', `
    <section class="screen map-screen">
      <div class="topbar"><button class="icon-btn" id="back">🏠</button>
        <div class="t">${lang === 'ar' ? 'خارطة اللغة العربية' : 'English Map'}</div>
        <span class="pill"><span class="emo">${LEVELS[p.level || 0].icon}</span><span class="emo">⭐</span>${fmtN(totalStars(p, lang), 'ar')}</span></div>
      <div class="map-scroll" id="ms"><div class="map-inner" id="mi"></div></div>
    </section>`, homeScreen);
  on('#back', () => homeScreen());
  const inner = $('#mi');
  const draw = () => {
    const W = inner.clientWidth;
    let y = 30;
    const pts = [];
    let html = '';
    let bandHtml = '';
    const cur = currentStage(p, lang);
    WORLDS.forEach((w, wi) => {
      const bandTop = y - 14;
      const stars = [0, 1, 2].reduce((a, s) => a + (prog(p, lang)[wi * 3 + s] || 0), 0);
      const done = worldDone(p, lang, wi);
      const wname = lang === 'ar' ? w.ar : w.en;
      const wsub = lang === 'ar' ? '' : `<small>${w.ar}</small>`;
      html += `<div class="world-head" style="top:${y}px;--wc:${w.color}"><span class="wi emo">${w.icon}</span><span class="wn">${wname}${wsub}</span><span class="ws">⭐ ${fmtN(stars, 'ar')}/${fmtN(9, 'ar')}</span><span class="stk emo ${done ? '' : 'off'}">${w.sticker}</span></div>`;
      y += 175;
      for (let s = 0; s < STAGES_PER_WORLD; s++) {
        const g = wi * 3 + s;
        const x = W * (0.5 + 0.27 * Math.sin(g * 1.2 + 0.4));
        pts.push([x, y]);
        const st = prog(p, lang)[g] || 0;
        const unl = isUnlocked(p, lang, g);
        const cls = !unl ? 'locked' : st ? 'done' : 'current';
        const starHtml = unl && st ? `<span class="node-stars">${[1, 2, 3].map(i => `<span class="${i <= st ? '' : 'off'}">⭐</span>`).join('')}</span>` : '';
        html += `<button class="node ${cls} ${g === justUnlocked ? 'just-unlocked' : ''}" data-g="${g}" style="left:${x}px;top:${y}px;--wc:${w.color}">${unl ? fmtN(g + 1, lang) : '🔒'}${starHtml}</button>`;
        if (g === cur && unl) html += `<span class="player emo" style="left:${x}px;top:${y}px">${p.avatar}</span>`;
        // زينة
        const dx = x < W / 2 ? W * (0.78 + Math.random() * 0.1) : W * (0.12 + Math.random() * 0.1);
        if ((g + wi) % 2 === 0 || W > 420) html += `<span class="deco" style="left:${dx}px;top:${y + (rnd(40) - 20)}px">${w.deco[g % w.deco.length]}</span>`;
        y += 128;
      }
      bandHtml += `<div class="world-band" style="top:${bandTop}px;height:${y - bandTop - 30}px;background:${w.bg}"></div>`;
      y += 30;
    });
    html += `<div class="map-end emo" style="top:${y - 10}px">🏁</div>`;
    const H = y + 110;
    inner.style.height = H + 'px';
    // المسار
    const path = (arr) => arr.reduce((d, [x, yy], i) => {
      if (!i) return `M${x},${yy}`;
      const [px, py] = arr[i - 1];
      const my = (py + yy) / 2;
      return d + ` C${px},${my} ${x},${my} ${x},${yy}`;
    }, '');
    const doneUpTo = Math.min(cur, TOTAL - 1);
    const svg = `<svg class="map-path" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <path d="${path(pts)}" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" opacity=".9"/>
      <path d="${path(pts)}" fill="none" stroke="#cbd5e1" stroke-width="8" stroke-dasharray="2 18" stroke-linecap="round"/>
      ${doneUpTo > 0 ? `<path d="${path(pts.slice(0, doneUpTo + 1))}" fill="none" stroke="#fbbf24" stroke-width="10" stroke-linecap="round"/>` : ''}
    </svg>`;
    inner.innerHTML = bandHtml + svg + html;
    on('.node', (e, el) => {
      const g = +el.dataset.g;
      if (!isUnlocked(p, lang, g)) { sfx.locked(); speak(lang === 'ar' ? gv('أكمل المرحلة السابقة أولاً') : 'Finish the previous level first', lang); el.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 250); return; }
      startStage(lang, g);
    }, inner);
    return pts;
  };
  const pts = draw();
  const target = justUnlocked >= 0 ? justUnlocked : currentStage(p, lang);
  const ms = $('#ms');
  ms.style.scrollBehavior = 'auto';
  ms.scrollTop = Math.max(0, pts[target][1] - ms.clientHeight / 2);
  ms.style.scrollBehavior = '';
  if (justUnlocked >= 0) setTimeout(() => sfx.unlock(), 250);
  let rt;
  const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { if (screen === 'map') draw(); else removeEventListener('resize', onResize); }, 200); };
  addEventListener('resize', onResize);
}

// ---------- العدّاد التنازلي لكل سؤال ----------
// الزمن بالثواني حسب الصعوبة [سهل، متوسط، صعب] والعمر، وخمس ثوانٍ إضافية لأسئلة القراءة
const TIME = [[45, 35, 30], [35, 28, 24], [28, 22, 20]];
const timeFor = (age, level, q) => TIME[level || 0][age || 0] + (q.options.some(o => o.kind === 'text') || q.visual?.t === 'word' ? 5 : 0);
const RING = 2 * Math.PI * 20;
const timerHTML = () => `<div class="timer" id="timer" hidden><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" class="tb"/><circle cx="24" cy="24" r="20" class="tf" id="tring" style="stroke-dasharray:${RING.toFixed(1)}"/></svg><b id="tnum"></b></div>`;
let tmr = null;
function stopTimer() { clearInterval(tmr); tmr = null; app.querySelector('#timer')?.classList.add('off'); }
function hideTimer() { stopTimer(); const t = app.querySelector('#timer'); if (t) t.hidden = true; }
function startTimer(total, lang, alive, onEnd) {
  stopTimer();
  const el = app.querySelector('#timer');
  if (!el || !store.settings.timer) return;
  el.hidden = false;
  el.classList.remove('off', 'warn', 'danger');
  let left = total;
  const draw = () => {
    el.querySelector('#tnum').textContent = fmtN(left, lang);
    el.querySelector('#tring').style.strokeDashoffset = (RING * (1 - left / total)).toFixed(1);
    el.classList.toggle('warn', left <= total / 2 && left > 5);
    el.classList.toggle('danger', left <= 5);
  };
  draw();
  tmr = setInterval(() => {
    if (!alive()) { stopTimer(); return; }
    if (modalRoot.innerHTML) return; // متوقف أثناء نافذة الخروج
    left--;
    draw();
    if (left <= 0) { stopTimer(); sfx.timeUp(); onEnd(); } else sfx.tick(left <= 5);
  }, 1000);
}
const speakThen = (p) => Promise.race([p, new Promise(r => setTimeout(r, 9000))]);

// ---------- اللعب ----------
let game = null;
function startStage(lang, g) {
  const p = child();
  const wi = Math.floor(g / 3), s = g % 3;
  stopMusic();
  curLang = lang;
  game = { lang, g, wi, qs: makeStage(lang, p.age, wi, s, p.level || 0), i: 0, mistakes: 0, busy: false, tok: 0, st: [] };
  const w = WORLDS[wi];
  show('quiz', `
    <section class="screen quiz">
      <div class="quiz-top">
        <button class="icon-btn" id="close">✖️</button>
        ${timerHTML()}
        <div class="progress"><i id="bar" style="width:0%"></i><b id="qnum" dir="ltr"></b></div>
        <span class="pill" style="--wc:${w.color}"><span class="emo">${w.icon}</span>${fmtN(g + 1, lang)}</span>
      </div>
      <div class="quiz-body" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" lang="${lang}">
        <div class="prompt"><div class="mascot emo" id="mascot">🦉</div><div class="bubble" id="bubble"></div></div>
        <div class="visual" id="visual"></div>
        <div class="options" id="opts"></div>
        <div class="qnav">
          <button class="btn nav-btn" id="qprev">${lang === 'ar' ? '→ السابق' : '← Back'}</button>
          <button class="btn green nav-btn" id="qnext">${lang === 'ar' ? 'التالي ←' : 'Next →'}</button>
        </div>
      </div>
    </section>`, () => confirmQuit());
  on('#qprev', () => goTo(game.i - 1));
  on('#qnext', () => goTo(game.i + 1));
  on('#close', confirmQuit);
  renderQuestion();
}

function confirmQuit() {
  const L = (ar, en) => (game.lang === 'ar' ? ar : en);
  modal(wrapLang(game.lang, `<div class="sticker-big" style="font-size:80px">🦉</div><h2>${L(gt('هل تريد الخروج؟'), 'Leave this level?')}</h2><p>${L(gt('ستخسر تقدمك في هذه المرحلة'), 'You will lose your progress in this level')}</p>
    <div class="modal-actions"><button class="btn green" data-close>${L(gt('أكمل اللعب'), 'Keep playing')}</button><button class="btn red" id="quit">${L('خروج', 'Leave')}</button></div>`), true);
  on('#quit', () => { closeModal(); mapScreen(game.lang); }, modalRoot);
}

function visualHTML(v, lang) {
  if (!v) return '';
  switch (v.t) {
    case 'emoji': return `<div class="v-emoji emo">${v.v}</div>`;
    case 'emojis': {
      const n = v.v.length;
      const size = n <= 3 ? 80 : n <= 6 ? 62 : n <= 10 ? 48 : 38;
      return `<div class="v-emojis emo" style="font-size:${size}px;max-width:${Math.min(5, Math.ceil(Math.sqrt(n)) + 1) * (size + 10) + 28}px">${v.v.map((e, i) => `<span style="animation-delay:${i * 0.05}s">${e}</span>`).join('')}</div>`;
    }
    case 'word': return `<div class="v-word">${esc(v.v)}</div>`;
    case 'letter': return `<div class="v-letter">${v.v}</div>`;
    case 'number': return `<div class="v-letter" style="color:var(--blue-d)">${fmtN(v.v, lang)}</div>`;
    case 'shape': return `<div class="v-shape">${shapeSVG(v.id, v.color)}</div>`;
    case 'swatch': return `<div class="v-swatch" style="background:${v.c}"></div>`;
    case 'shapes': return `<div class="v-shapes${v.sum ? ' sum' : ''}" dir="ltr">${v.v.map(x => shapeSVG(x.id, x.color)).join(v.sum ? '<span class="op">+</span>' : '')}</div>`;
    case 'mixr': return `<div class="v-mix"><span class="blob" style="background:${v.a}"></span>+<span>؟</span>=<span class="blob" style="background:${v.r}"></span></div>`;
    case 'mix': return `<div class="v-mix"><span class="blob" style="background:${v.a}"></span>+<span class="blob" style="background:${v.b}"></span>=<span>؟</span></div>`;
    case 'eq': {
      if (v.e) {
        const grp = (k) => `<span class="grp emo">${Array(k).fill(v.e).join('')}</span>`;
        return `<div class="v-eq">${grp(v.a)}<span class="op">${v.op}</span>${grp(v.b)}<span class="op">=</span><span>?</span></div>`;
      }
      return `<div class="v-eq"><span>${fmtN(v.a, lang)}</span><span class="op">${v.op}</span><span>${fmtN(v.b, lang)}</span><span class="op">=</span><span>?</span></div>`;
    }
    case 'expr': return `<div class="v-eq" dir="ltr">${v.p.map(x => (typeof x === 'number' ? `<span>${fmtN(x, lang)}</span>` : x === '?' ? `<span class="qm">${lang === 'ar' ? '؟' : '?'}</span>` : `<span class="op">${x}</span>`)).join('')}</div>`;
    case 'seq': return `<div class="v-eq v-seq" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">${v.v.map(x => `<span>${fmtN(x, lang)}</span>`).join(`<span class="op">${lang === 'ar' ? '،' : ','}</span>`)}<span class="op">${lang === 'ar' ? '،' : ','}</span><span class="qm">${lang === 'ar' ? '؟' : '?'}</span></div>`;
    case 'emojiWord': return `<div class="v-emojiword"><span class="e emo">${v.e}</span><span class="w" dir="${v.ltr ? 'ltr' : 'rtl'}">${esc(v.w)}</span></div>`;
  }
  return '';
}

function optionHTML(o, lang) {
  switch (o.kind) {
    case 'emoji': return `<span class="oe emo">${o.value}</span>`;
    case 'text': return `<span class="ot">${esc(o.value)}</span>`;
    case 'letter': return `<span class="ol">${o.value}</span>`;
    case 'number': return `<span class="on">${fmtN(o.value, lang)}</span>`;
    case 'color': return `<span class="cblob" style="background:${o.value}"></span>`;
    case 'shape': return shapeSVG(o.value, o.color);
    case 'group': return `<span class="og emo">${Array(o.count).fill(o.value).join('')}</span>`;
  }
  return '';
}

// جملة توضيح بعد الإجابة (لماذا هذه هي الإجابة؟)
async function explain(q, lang, bubble, still) {
  if (!q.ex) return;
  bubble.innerHTML = `<span class="ex">💡 ${esc(String(q.ex).replace(/\d+/g, d => fmtN(d, lang)))}</span>`;
  bubble.classList.add('explain');
  await speak(q.exSay || q.ex, lang);
  if (still()) await new Promise(r => setTimeout(r, 700));
}

function sayBtn() { return `<button class="icon-btn say" id="say" aria-label="أعد السؤال" style="width:46px;height:46px;font-size:24px">🔊</button>`; }

// حالة كل سؤال: الخيارات الخاطئة المجرّبة، وهل أُجيب صحيحاً
const qst = (i) => (game.st[i] ||= { wrong: [], done: false, right: -1 });

// الانتقال بين الأسئلة (السابق/التالي) — يوقف الكلام والتوضيح الجاري
function goTo(i) {
  if (!game || i < 0) return;
  if (i > game.i && !qst(game.i).done) return; // التالي يظهر بعد الإجابة فقط
  stopSpeech();
  stopTimer();
  if (i >= game.qs.length) { game.tok++; finishStage(); return; }
  game.i = i;
  $('#mascot').className = 'mascot emo';
  renderQuestion();
}

function updateNav() {
  const st = qst(game.i);
  $('#qprev').style.visibility = game.i > 0 ? 'visible' : 'hidden';
  $('#qnext').style.visibility = st.done ? 'visible' : 'hidden';
  const last = game.i === game.qs.length - 1;
  $('#qnext').textContent = game.lang === 'ar' ? (last ? 'إنهاء ✓' : 'التالي ←') : (last ? 'Finish ✓' : 'Next →');
}

function renderQuestion() {
  const q = game.qs[game.i];
  const st = qst(game.i);
  game.tok++;
  game.wrongThis = st.wrong.length;
  game.busy = st.done;
  const lang = game.lang;
  const done = game.st.filter(x => x && x.done).length;
  $('#bar').style.width = (done / game.qs.length * 100) + '%';
  $('#qnum').textContent = `${fmtN(game.i + 1, lang)}/${fmtN(game.qs.length, lang)}`;
  const bubble = $('#bubble');
  bubble.className = 'bubble';
  bubble.innerHTML = `<span>${esc(qText(q))}</span>${sayBtn()}`;
  $('#visual').innerHTML = visualHTML(q.visual, lang);
  const opts = $('#opts');
  opts.className = 'options n' + q.options.length;
  opts.innerHTML = q.options.map((o, i) => `<button class="opt" data-i="${i}" aria-label="${esc(o.label || '')}">${optionHTML(o, lang)}</button>`).join('');
  const sayQ = () => speak(qSay(q), lang);
  $('#say').addEventListener('click', (e) => { e.stopPropagation(); sayQ(); });
  opts.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => answer(+b.dataset.i, b)));
  for (const w of st.wrong) opts.querySelector(`.opt[data-i="${w}"]`)?.classList.add('wrong');
  updateNav();
  if (st.done) {
    // سؤال سبقت إجابته: نعرض الإجابة والتوضيح دون إعادة اللعب
    opts.querySelectorAll('.opt').forEach(b => b.classList.add(+b.dataset.i === st.right ? 'correct' : 'faded'));
    bubble.className = 'bubble good' + (q.ex ? ' explain' : '');
    const txt = q.ex ? '💡 ' + String(q.ex).replace(/\d+/g, d => fmtN(d, lang)) : '✅ ' + (q.answer || '');
    bubble.innerHTML = `<span class="ex">${esc(txt)}</span>${sayBtn()}`;
    $('#say').addEventListener('click', (e) => { e.stopPropagation(); sayQ(); });
    return;
  }
  const tok = game.tok;
  hideTimer();
  const alive = () => screen === 'quiz' && game.tok === tok;
  // يبدأ العدّ بعد قراءة السؤال
  setTimeout(async () => {
    if (!alive()) return;
    await speakThen(sayQ());
    if (alive() && !qst(game.i).done) startTimer(timeFor(child()?.age, child()?.level, q), lang, alive, () => timeUp(q, tok));
  }, 250);
}

// انتهى الوقت: تُحسب محاولة خاطئة، وتظهر الإجابة الصحيحة وتوضيحها ثم ننتقل
async function timeUp(q, tok) {
  if (game.busy || game.tok !== tok) return;
  const alive = () => screen === 'quiz' && game.tok === tok;
  const lang = game.lang;
  const st = qst(game.i);
  game.busy = true;
  game.mistakes++;
  const ci = q.options.findIndex(o => o.correct);
  st.done = true; st.right = ci; st.timeout = true;
  updateNav();
  $('#bar').style.width = (game.st.filter(x => x && x.done).length / game.qs.length * 100) + '%';
  app.querySelectorAll('.opt').forEach(b => { b.classList.remove('hint'); b.classList.add(+b.dataset.i === ci ? 'correct' : 'faded'); });
  $('#mascot').className = 'mascot emo sad';
  const bubble = $('#bubble');
  bubble.className = 'bubble bad';
  bubble.innerHTML = `<span>⏰ ${lang === 'ar' ? 'انتهى الوقت! الإجابة' : "Time's up! The answer is"}: ${esc(String(q.answer || '').replace(/\d+/g, d => fmtN(d, lang)))}</span>`;
  await speak(lang === 'ar' ? `انْتَهَى الوَقْتْ! الإِجَابَةُ الصَّحِيحَةُ: ${q.answerSay || q.answer || ''}` : `Time's up! The answer is ${q.answer || ''}`, lang);
  if (alive()) await explain(q, lang, bubble, alive);
  if (alive()) setTimeout(() => { if (alive()) goTo(game.i + 1); }, 600);
}

function burst(el, emojis = ['⭐', '✨', '🌟', '💫']) {
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('span');
    s.className = 'burst';
    s.textContent = pick(emojis);
    const a = (i / 12) * Math.PI * 2;
    const d = 70 + Math.random() * 60;
    s.style.left = (r.left + r.width / 2 - 13) + 'px';
    s.style.top = (r.top + r.height / 2 - 13) + 'px';
    s.style.setProperty('--dx', Math.cos(a) * d + 'px');
    s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    s.style.setProperty('--r', (rnd(360) - 180) + 'deg');
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 950);
  }
}

async function answer(i, btn) {
  if (game.busy) return;
  const q = game.qs[game.i];
  const o = q.options[i];
  const lang = game.lang;
  const bubble = $('#bubble');
  const mascot = $('#mascot');
  const tok = game.tok;
  const alive = () => screen === 'quiz' && game.tok === tok;
  if (o.correct) {
    game.busy = true;
    stopTimer();
    const st = qst(game.i);
    st.done = true; st.right = i;
    updateNav();
    $('#bar').style.width = (game.st.filter(x => x && x.done).length / game.qs.length * 100) + '%';
    btn.classList.remove('hint');
    btn.classList.add('correct');
    app.querySelectorAll('.opt').forEach(b => { if (b !== btn) b.classList.add('faded'); });
    sfx.correct();
    burst(btn);
    mascot.className = 'mascot emo jump';
    const praise = pick(PRAISE[lang]);
    bubble.className = 'bubble good';
    bubble.innerHTML = `<span>${lang === 'ar' ? gt(praise) : praise} ${q.answer ? '– ' + esc(q.answer) : ''}</span>`;
    const t0 = Date.now();
    await speak(`${lang === 'ar' ? gv(praise) : praise} ${q.answerSay || q.answer || ''}`, lang);
    if (alive()) await explain(q, lang, bubble, alive);
    if (!alive()) return; // انتقل الطفل بنفسه (التالي/السابق)
    const wait = q.ex ? 0 : Math.max(0, 1100 - (Date.now() - t0));
    setTimeout(() => { if (alive()) goTo(game.i + 1); }, wait + 250);
  } else {
    if (btn.classList.contains('wrong')) return;
    game.mistakes++;
    game.wrongThis++;
    qst(game.i).wrong.push(i);
    btn.classList.add('wrong');
    sfx.wrong();
    mascot.className = 'mascot emo';
    void mascot.offsetWidth;
    mascot.className = 'mascot emo sad';
    const msg = pick(TRY_AGAIN[lang]);
    bubble.className = 'bubble bad';
    bubble.innerHTML = `<span>${lang === 'ar' ? gt(msg) : msg}</span>${sayBtn()}`;
    $('#say').addEventListener('click', (e) => { e.stopPropagation(); speak(qSay(q), lang); });
    speak(lang === 'ar' ? gv(msg) : msg, lang).then(() => {
      if (!alive() || game.busy) return;
      bubble.className = 'bubble';
      bubble.innerHTML = `<span>${esc(qText(q))}</span>${sayBtn()}`;
      $('#say').addEventListener('click', (e) => { e.stopPropagation(); speak(qSay(q), lang); });
    });
    // تلميح بعد محاولتين خاطئتين
    const remaining = [...app.querySelectorAll('.opt:not(.wrong)')];
    if ((child()?.level || 0) < 2 && (game.wrongThis >= 2 || remaining.length === 1)) {
      const ci = q.options.findIndex(x => x.correct);
      app.querySelector(`.opt[data-i="${ci}"]`)?.classList.add('hint');
    }
  }
}

function finishStage() {
  const p = child();
  const { lang, g, wi, qs, mistakes } = game;
  $('#bar').style.width = '100%';
  const stars = mistakes === 0 ? 3 : mistakes <= Math.max(2, Math.floor(qs.length / 4)) ? 2 : 1;
  const a = prog(p, lang);
  const wasDone = worldDone(p, lang, wi);
  const firstTime = !a[g];
  a[g] = Math.max(a[g] || 0, stars);
  p.stickers ||= { ar: [], en: [] };
  const newSticker = !wasDone && worldDone(p, lang, wi);
  if (newSticker && !p.stickers[lang].includes(WORLDS[wi].id)) p.stickers[lang].push(WORLDS[wi].id);
  save();
  sfx.win();
  confetti();
  const msgs = { 3: ['مذهل! أداء كامل!', 'Perfect!'], 2: ['أحسنت! عمل رائع!', 'Great work!'], 1: ['جيد! تستطيع أن تحصل على نجوم أكثر!', 'Good job! Try for more stars!'] };
  const isLast = g >= TOTAL - 1;
  const L = (ar, en) => (lang === 'ar' ? ar : en);
  modal(wrapLang(lang, `
    <div style="font-size:70px" class="emo">${p.avatar}</div>
    <h2>${L(gt(msgs[stars][0]), msgs[stars][1])}</h2>
    <div class="stars-row" id="srow"><span>⭐</span><span>⭐</span><span>⭐</span></div>
    <p>${L(`${gt('أجبت عن')} ${fmtN(qs.length, 'ar')} أسئلة`, `You answered ${qs.length} questions`)} ${mistakes ? L(`– محاولات خاطئة: ${fmtN(mistakes, 'ar')}`, `– wrong tries: ${mistakes}`) : L('– بدون أي خطأ! 🎯', '– no mistakes! 🎯')}</p>
    <div class="modal-actions">
      <button class="btn white small" id="again">🔁 ${L('إعادة', 'Again')}</button>
      <button class="btn blue small" id="map">🗺️ ${L('الخارطة', 'Map')}</button>
      ${!isLast ? `<button class="btn green" id="next">${L('التالي ▶', 'Next ▶')}</button>` : ''}
    </div>`));
  const spans = modalRoot.querySelectorAll('#srow span');
  for (let i = 0; i < stars; i++) setTimeout(() => { spans[i].classList.add('on'); sfx.star(i); }, 600 + i * 450);
  const praiseLine = lang === 'ar' ? gv(msgs[stars][0]) : msgs[stars][1];
  setTimeout(() => speak(`${praiseLine} ${lang === 'ar' ? gv(`حصلت على ${['', 'نجمة واحدة', 'نجمتين', 'ثلاث نجوم'][stars]}`) : `You got ${stars} star${stars > 1 ? 's' : ''}`}`, lang), 900);
  const afterSticker = (fn) => () => {
    closeModal();
    if (newSticker) stickerModal(WORLDS[wi], lang, fn); else fn();
  };
  on('#again', afterSticker(() => startStage(lang, g)), modalRoot);
  on('#map', afterSticker(() => mapScreen(lang, firstTime && !isLast ? g + 1 : -1)), modalRoot);
  on('#next', afterSticker(() => startStage(lang, g + 1)), modalRoot);
}

function stickerModal(w, lang, then) {
  sfx.unlock();
  confetti();
  const L = (ar, en) => (lang === 'ar' ? ar : en);
  modal(wrapLang(lang, `<span class="sticker-big">${w.sticker}</span><h2>${L('ملصق جديد!', 'New sticker!')}</h2>
    <p>${L(`${gt('أكملت')} «${w.ar}» ${gt('وحصلت على ملصق لألبومك')}`, `You finished “${w.en}” and won a sticker for your album`)}</p>
    <div class="modal-actions"><button class="btn green big" id="ok">${L(gt('رائع! 🎉'), 'Yay! 🎉')}</button></div>`));
  speak(lang === 'ar' ? gv('رائع! حصلت على ملصق جديد') : 'Awesome! You got a new sticker!', lang);
  on('#ok', () => { closeModal(); then(); }, modalRoot);
}

// ---------- الألبوم ----------
function albumScreen() {
  const p = child();
  const grid = (lang) => `<div class="album">${WORLDS.map(w => {
    const has = (p.stickers?.[lang] || []).includes(w.id);
    return `<div class="sticker ${has ? '' : 'off'}"><span class="se">${w.sticker}</span><small>${lang === 'ar' ? w.ar : w.en}</small></div>`;
  }).join('')}</div>`;
  show('album', `
    <section class="screen">
      <div class="topbar"><button class="icon-btn" id="back">➡️</button><div class="t">🏅 ألبوم ${esc(p.name)}</div><span style="width:56px"></span></div>
      <div class="scroll"><div class="wrap">
        <p class="hint-text" style="text-align:center">${gt('أكمل كل مراحل العالم لتحصل على ملصقه!')}</p>
        <div class="album-sec">اللغة العربية</div>${grid('ar')}
        <div class="album-sec">English</div>${grid('en')}
      </div></div>
    </section>`, homeScreen);
  on('#back', () => homeScreen());
}

// ---------- الإعدادات ----------
function settingsScreen() {
  const p = child();
  const s = store.settings;
  const tg = (k) => `<button class="toggle ${s[k] ? 'on' : ''}" data-k="${k}" aria-pressed="${s[k]}"></button>`;
  const noAr = !hasVoice('ar'), noEn = !hasVoice('en');
  show('settings', `
    <section class="screen">
      <div class="topbar"><button class="icon-btn" id="back">➡️</button><div class="t">⚙️ الإعدادات</div><span style="width:56px"></span></div>
      <div class="scroll"><div class="wrap">
        <div class="card">
          <div class="set-row"><span>🔔 المؤثرات الصوتية</span>${tg('sfx')}</div>
          <div class="set-row"><span>🎵 الموسيقى</span>${tg('music')}</div>
          <div class="set-row"><span>⏱️ عدّاد الوقت<small>لكل سؤال، حسب العمر والصعوبة</small></span>${tg('timer')}</div>
          <div class="set-row"><span>🗣️ نطق الأسئلة<small>يستخدم صوت الجهاز</small></span>${tg('voice')}</div>
          <div class="set-row"><span>🐢 سرعة النطق</span><div class="seg" data-seg="rate">
            ${[[0.7, 'بطيء'], [0.9, 'عادي'], [1.1, 'سريع']].map(([v, l]) => `<button data-v="${v}" class="${s.rate === v ? 'sel' : ''}">${l}</button>`).join('')}</div></div>
          <div class="set-row"><span>🔢 شكل الأرقام<small>في القسم العربي</small></span><div class="seg" data-seg="digits">
            <button data-v="eastern" class="${s.digits === 'eastern' ? 'sel' : ''}">١٢٣</button><button data-v="western" class="${s.digits === 'western' ? 'sel' : ''}">123</button></div></div>
          ${noAr || noEn ? `<div class="note">⚠️ لم يُعثر على صوت ${noAr ? 'عربي' : ''}${noAr && noEn ? ' و' : ''}${noEn ? 'إنجليزي' : ''} في هذا الجهاز. يمكنك تثبيته من إعدادات الجهاز: <b>تحويل النص إلى كلام</b> (أندرويد) أو <b>الإعدادات ← تسهيلات الاستخدام ← المحتوى المنطوق</b> (آيفون).</div>` : ''}
          <div class="hint-text" style="font-size:13px;direction:ltr;text-align:center">${voiceList()}</div>
          <div style="text-align:center;margin-top:10px"><button class="btn small white" id="test">🔊 تجربة الصوت</button> <button class="btn small white" id="vhelp">🛠️ طريقة تفعيل الصوت العربي</button></div>
        </div>
        ${p ? `<div class="card" style="margin-top:16px">
          <div class="set-row"><span><span class="emo">${p.avatar}</span> ${esc(p.name)}<small>العمر: ${AGES[p.age].label}</small></span><button class="btn small" id="edit">✏️ تعديل</button></div>
          <div class="set-row"><span>🔄 إعادة التقدم من البداية</span><button class="btn small yellow" id="reset">إعادة</button></div>
          <div class="set-row"><span>🗑️ حذف ملف الطفل</span><button class="btn small red" id="del">حذف</button></div>
        </div>` : ''}
        <p class="hint-text" style="text-align:center;margin-top:16px">رحلة المعرفة – يعمل دون إنترنت بعد التثبيت – يُحفظ التقدم على هذا الجهاز فقط</p>
      </div></div>
    </section>`, homeScreen);
  on('#back', () => homeScreen());
  on('.toggle', (e, el) => {
    const k = el.dataset.k; s[k] = !s[k]; el.classList.toggle('on', s[k]); save(); configureAudio(s);
    if (k === 'music' && s.music) startMusic();
  });
  app.querySelectorAll('.seg').forEach(seg => seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    sfx.tap();
    const k = seg.dataset.seg; s[k] = k === 'rate' ? +b.dataset.v : b.dataset.v;
    seg.querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); save(); configureAudio(s);
  })));
  on('#test', async () => { await speak(PHRASE_V['مرحباً، أنا بومي!'], 'ar'); speak('Hello, I am Bumi!', 'en'); });
  on('#vhelp', () => voiceHelp('ar'));
  on('#edit', () => profileEdit(p));
  on('#reset', () => confirmBox('إعادة التقدم؟', `سيتم مسح كل النجوم والملصقات الخاصة بـ ${esc(p.name)}`, () => { p.progress = { ar: [], en: [] }; p.stickers = { ar: [], en: [] }; save(); settingsScreen(); }));
  on('#del', () => confirmBox('حذف الملف؟', `سيتم حذف ${esc(p.name)} وكل تقدمه`, () => { store.profiles = store.profiles.filter(x => x !== p); store.current = null; save(); store.profiles.length ? profilesScreen() : startScreen(); }));
}

function confirmBox(title, text, yes) {
  // سؤال حسابي بسيط كقفل للوالدين
  const a = 2 + rnd(7), b = 2 + rnd(7);
  modal(`<h2>${title}</h2><p>${text}</p><p><b>للوالدين:</b> كم يساوي ${fmtN(a, 'ar')} × ${fmtN(b, 'ar')}؟</p>
    <input class="text-input" id="pg" inputmode="numeric" autocomplete="off">
    <div class="modal-actions"><button class="btn white" data-close>إلغاء</button><button class="btn red" id="yes">تأكيد</button></div>`, true);
  on('#yes', () => {
    const v = $('#pg', modalRoot).value.replace(/[٠-٩]/g, d => EAST.indexOf(d));
    if (+v === a * b) { closeModal(); yes(); } else { sfx.wrong(); $('#pg', modalRoot).style.borderColor = 'var(--red)'; }
  }, modalRoot);
}


// ---------- المسابقة (عدة لاعبين على جهاز واحد) ----------
let cset = null; // إعدادات المسابقة
let contest = null; // حالة المسابقة الجارية
const NAME_RE = /[^\p{L}\p{N} ]/gu;
function contestSetup() {
  startMusic();
  if (!cset) cset = { sel: new Set(store.current ? [store.current] : []), guests: [], lang: 'ar', wi: -1, rounds: 5, level: child()?.level || 0 };
  const worlds = WORLDS.map((w, i) => [w, i]).filter(([w]) => !w.review);
  const segs = (id, items, cur) => `<div class="seg wrap-seg" data-s="${id}">${items.map(([v, l]) => `<button data-v="${v}" class="${cur === v ? 'sel' : ''}">${l}</button>`).join('')}</div>`;
  show('csetup', `
    <section class="screen">
      <div class="topbar"><button class="icon-btn" id="back">🏠</button><div class="t">🏆 مسابقة</div><span style="width:56px"></span></div>
      <div class="scroll"><div class="wrap card">
        <span class="form-label">من سيلعب؟ <small class="muted">(من ٢ إلى ٦ لاعبين)</small></span>
        <div class="cplayers">
          ${store.profiles.map(p => `<button class="cplayer ${cset.sel.has(p.id) ? 'sel' : ''}" data-id="${p.id}"><span class="emo">${p.avatar}</span>${esc(p.name)}</button>`).join('')}
          ${cset.guests.map((g, i) => `<button class="cplayer sel guest" data-g="${i}"><span class="emo">${g.avatar}</span>${esc(g.name)}<i>✖</i></button>`).join('')}
          <button class="cplayer add" id="guest"><span class="emo">➕</span>ضيف</button>
        </div>
        <span class="form-label">اللغة</span>${segs('lang', [['ar', 'العربية'], ['en', 'English']], cset.lang)}
        <span class="form-label">الموضوع</span>
        <div class="ctopics">
          <button class="ctopic ${cset.wi === -1 ? 'sel' : ''}" data-w="-1"><span class="emo">🎲</span>منوّع</button>
          ${worlds.map(([w, i]) => `<button class="ctopic ${cset.wi === i ? 'sel' : ''}" data-w="${i}"><span class="emo">${w.icon}</span>${w.ar}</button>`).join('')}
        </div>
        <span class="form-label">عدد الأسئلة لكل لاعب</span>${segs('rounds', [[3, '٣'], [5, '٥'], [8, '٨'], [10, '١٠']], cset.rounds)}
        <span class="form-label">الصعوبة</span>${segs('level', LEVELS.map(l => [l.id, `${l.icon} ${l.ar}`]), cset.level)}
        <p class="hint-text" style="margin-top:12px">كل لاعب يجيب عن أسئلة تناسب عمره. لكل سؤال محاولة واحدة، والإجابة الصحيحة تكسب نجمة ⭐</p>
        <div style="text-align:center;margin-top:14px"><button class="btn green big" id="startc">▶ ابدأ المسابقة</button></div>
      </div></div>
    </section>`, homeScreen);
  on('#back', () => homeScreen());
  on('.cplayer[data-id]', (e, el) => { const id = el.dataset.id; cset.sel.has(id) ? cset.sel.delete(id) : cset.sel.add(id); el.classList.toggle('sel'); });
  on('.cplayer.guest', (e, el) => { cset.guests.splice(+el.dataset.g, 1); contestSetup(); });
  on('#guest', guestModal);
  on('.ctopic', (e, el) => { cset.wi = +el.dataset.w; app.querySelectorAll('.ctopic').forEach(b => b.classList.toggle('sel', b === el)); });
  on('.seg[data-s] button', (e, el) => {
    const k = el.parentElement.dataset.s;
    cset[k] = k === 'lang' ? el.dataset.v : +el.dataset.v;
    el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b === el));
  });
  on('#startc', () => {
    const players = [...store.profiles.filter(p => cset.sel.has(p.id)), ...cset.guests]
      .map(p => ({ name: p.name, avatar: p.avatar, age: p.age, gender: p.gender, score: 0 }));
    if (players.length < 2) { speak('اخْتَرْ لَاعِبَيْنِ عَلَى الأَقَلّْ', 'ar'); $('.cplayers').animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 300); return; }
    if (players.length > 6) { speak('سِتَّةُ لَاعِبِينَ عَلَى الأَكْثَرْ', 'ar'); return; }
    startContest(players);
  });
}

function guestModal() {
  const sel = { avatar: pick(AVATARS), gender: null, age: null };
  modal(`<h2>➕ لاعب ضيف</h2>
    <input id="gnm" class="text-input" maxlength="16" placeholder="الاسم" autocomplete="off">
    <div class="genders" style="margin-top:12px">
      <button class="gender-opt" data-g="m"><span class="emo">👦</span>ولد</button>
      <button class="gender-opt" data-g="f"><span class="emo">👧</span>بنت</button>
    </div>
    <div class="ages" style="margin-top:12px">${AGES.map(a => `<button class="age-opt" data-age="${a.id}"><span class="i emo">${a.icon}</span><span><b>${a.label}</b></span></button>`).join('')}</div>
    <div class="modal-actions"><button class="btn white small" data-close>إلغاء</button><button class="btn green" id="gadd">✔ إضافة</button></div>`, true);
  on('.gender-opt', (e, el) => { sel.gender = el.dataset.g; modalRoot.querySelectorAll('.gender-opt').forEach(b => b.classList.toggle('sel', b === el)); }, modalRoot);
  on('.age-opt', (e, el) => { sel.age = +el.dataset.age; modalRoot.querySelectorAll('.age-opt').forEach(b => b.classList.toggle('sel', b === el)); }, modalRoot);
  on('#gadd', () => {
    const name = $('#gnm', modalRoot).value.replace(NAME_RE, '').trim();
    if (!name) { $('#gnm', modalRoot).style.borderColor = 'var(--red)'; return; }
    if (!sel.gender) { $('.genders', modalRoot).animate([{ transform: 'translateX(-8px)' }, { transform: 'none' }], 250); return; }
    if (sel.age === null) { $('.ages', modalRoot).animate([{ transform: 'translateX(-8px)' }, { transform: 'none' }], 250); return; }
    cset.guests.push({ name, avatar: sel.avatar, age: sel.age, gender: sel.gender });
    closeModal(); contestSetup();
  }, modalRoot);
}

function startContest(players) {
  stopMusic();
  const { lang, wi, rounds, level } = cset;
  curLang = lang;
  players = shuffle(players);
  players.forEach(p => { p.qs = makeContest(lang, p.age, level, wi, rounds); p.score = 0; });
  contest = { lang, players, rounds, level, t: 0, busy: false };
  contestTurn();
}

const cL = (ar, en) => (contest.lang === 'ar' ? ar : en);
const cPlayer = () => contest.players[contest.t % contest.players.length];
function scoreStrip() {
  const cur = cPlayer();
  return `<div class="score-strip">${contest.players.map(p => `<span class="sc ${p === cur ? 'cur' : ''}"><span class="emo">${p.avatar}</span><b>${fmtN(p.score, contest.lang)}</b></span>`).join('')}</div>`;
}

function contestTurn() {
  const pl = cPlayer();
  const f = pl.gender === 'f';
  const n = contest.players.length;
  const r = Math.floor(contest.t / n) + 1;
  show('cturn', `
    <section class="screen" dir="${contest.lang === 'ar' ? 'rtl' : 'ltr'}">
      <div class="topbar"><button class="icon-btn" id="close">✖️</button><div class="t">${cL(`السؤال ${fmtN(r)} من ${fmtN(contest.rounds)}`, `Question ${r} of ${contest.rounds}`)}</div><span style="width:56px"></span></div>
      <div class="turn-body">
      ${scoreStrip()}
      <div class="turn-av emo">${pl.avatar}</div>
      <div class="hello">${cL(`${f ? 'دوركِ' : 'دورك'} يا ${esc(pl.name)}!`, `${esc(pl.name)}'s turn!`)}</div>
      <p class="hint-text">${cL('أعطِ الجهاز للاعب صاحب الدور', 'Pass the device to the player')}</p>
      <button class="btn big yellow" id="ready">${cL(f ? 'أنا جاهزة! 🙋‍♀️' : 'أنا جاهز! 🙋‍♂️', "I'm ready! 🙋")}</button>
      </div>
    </section>`, contestQuit);
  on('#close', contestQuit);
  on('#ready', contestQuestion);
  setTimeout(() => speak(cL(`${f ? 'دَوْرُكِ' : 'دَوْرُكَ'} يَا ${pl.name}!`, `${pl.name}, it's your turn!`), contest.lang), 300);
}

function contestQuit() {
  modal(wrapLang(contest.lang, `<div class="sticker-big" style="font-size:80px">🏆</div><h2>${cL('إنهاء المسابقة؟', 'End the contest?')}</h2>
    <div class="modal-actions"><button class="btn green" data-close>${cL('متابعة', 'Keep playing')}</button><button class="btn red" id="quit">${cL('إنهاء', 'End')}</button></div>`), true);
  on('#quit', () => { closeModal(); contestSetup(); }, modalRoot);
}

function contestQuestion() {
  const pl = cPlayer();
  const f = pl.gender === 'f';
  const n = contest.players.length;
  const q = pl.qs[Math.floor(contest.t / n)];
  const lang = contest.lang;
  contest.busy = false;
  contest.tok = (contest.tok || 0) + 1;
  const r = Math.floor(contest.t / n) + 1;
  show('cquiz', `
    <section class="screen quiz">
      <div class="quiz-top"><button class="icon-btn" id="close">✖️</button>${timerHTML()}${scoreStrip()}<span class="pill qcount" dir="ltr">${fmtN(r, lang)}/${fmtN(contest.rounds, lang)}</span></div>
      <div class="quiz-body" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" lang="${lang}">
        <div class="prompt"><div class="mascot emo" id="mascot">${pl.avatar}</div><div class="bubble" id="bubble"><span>${esc(qText(q, f))}</span>${sayBtn()}</div></div>
        <div class="visual" id="visual">${visualHTML(q.visual, lang)}</div>
        <div class="options n${q.options.length}" id="opts">${q.options.map((o, i) => `<button class="opt" data-i="${i}" aria-label="${esc(o.label || '')}">${optionHTML(o, lang)}</button>`).join('')}</div>
        <div class="qnav"><span></span><button class="btn green nav-btn" id="cnext" style="visibility:hidden">${lang === 'ar' ? 'التالي ←' : 'Next →'}</button></div>
      </div>
    </section>`, contestQuit);
  on('#close', contestQuit);
  const sayQ = () => speak(qSay(q, f), lang);
  $('#say').addEventListener('click', (e) => { e.stopPropagation(); sayQ(); });
  app.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => contestAnswer(q, +b.dataset.i, b, f)));
  on('#cnext', contestNext);
  const tok = contest.tok;
  const alive = () => screen === 'cquiz' && contest.tok === tok && !contest.busy;
  setTimeout(async () => {
    if (!alive()) return;
    await speakThen(sayQ());
    if (alive()) startTimer(timeFor(pl.age, contest.level, q), lang, alive, () => contestAnswer(q, -1, null, f));
  }, 250);
}

// الانتقال إلى الدور التالي (يدوياً بزر «التالي» أو تلقائياً بعد التوضيح)
function contestNext() {
  if (screen !== 'cquiz' || !contest.busy) return;
  contest.tok++;
  stopSpeech();
  contest.t++;
  if (contest.t >= contest.players.length * contest.rounds) contestResults(); else contestTurn();
}

async function contestAnswer(q, i, btn, f) {
  if (contest.busy) return;
  contest.busy = true;
  stopTimer();
  const tok = contest.tok;
  const alive = () => screen === 'cquiz' && contest.tok === tok;
  const last = contest.t + 1 >= contest.players.length * contest.rounds;
  const nb = $('#cnext');
  nb.textContent = contest.lang === 'ar' ? (last ? 'النتيجة 🏆' : 'التالي ←') : (last ? 'Results 🏆' : 'Next →');
  nb.style.visibility = 'visible';
  const lang = contest.lang;
  const pl = cPlayer();
  const bubble = $('#bubble');
  const ci = q.options.findIndex(o => o.correct);
  const cbtn = app.querySelector(`.opt[data-i="${ci}"]`);
  app.querySelectorAll('.opt').forEach(b => { if (b !== btn && b !== cbtn) b.classList.add('faded'); });
  let line;
  if (i === ci) {
    pl.score++;
    btn.classList.add('correct');
    sfx.correct(); burst(btn);
    $('#mascot').className = 'mascot emo jump';
    const praise = pick(PRAISE[lang]);
    bubble.className = 'bubble good';
    bubble.innerHTML = `<span>${lang === 'ar' ? gt(praise, f) : praise} +⭐</span>`;
    line = `${lang === 'ar' ? gv(praise, f) : praise} ${q.answerSay || q.answer || ''}`;
  } else {
    btn?.classList.add('wrong');
    cbtn.classList.add('correct');
    sfx.wrong();
    $('#mascot').className = 'mascot emo sad';
    bubble.className = 'bubble bad';
    bubble.innerHTML = `<span>${i < 0 ? '⏰ ' + cL('انتهى الوقت! ', "Time's up! ") : ''}${cL('الإجابة الصحيحة', 'The answer is')}: ${esc(String(q.answer || '').replace(/\d+/g, d => fmtN(d, lang)))}</span>`;
    line = cL(`الإِجَابَةُ الصَّحِيحَةُ: ${q.answerSay || q.answer || ''}`, `The answer is ${q.answer || ''}`);
  }
  app.querySelector('.score-strip').outerHTML = scoreStrip();
  const t0 = Date.now();
  await speak(line, lang);
  if (alive()) await explain(q, lang, bubble, alive);
  if (!alive()) return;
  setTimeout(() => { if (alive()) contestNext(); }, Math.max(0, 1400 - (Date.now() - t0)) + 300);
}

function contestResults() {
  const lang = contest.lang;
  const ranked = [...contest.players].sort((a, b) => b.score - a.score);
  const top = ranked[0].score;
  const winners = ranked.filter(p => p.score === top);
  const medals = ['🥇', '🥈', '🥉'];
  let rank = 0, prev = null;
  const rows = ranked.map((p, i) => {
    if (p.score !== prev) { rank = prev === null ? 0 : rank + 1; prev = p.score; }
    return `<div class="crow ${p.score === top ? 'win' : ''}" style="animation-delay:${i * 0.12}s">
      <span class="medal emo">${medals[rank] || '🎖️'}</span><span class="emo av">${p.avatar}</span><b>${esc(p.name)}</b>
      <span class="cstars">⭐ ${fmtN(p.score, lang)}</span></div>`;
  }).join('');
  const tie = winners.length > 1;
  const w = winners[0];
  const wf = w.gender === 'f';
  show('cres', `
    <section class="screen" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
      <div class="topbar"><button class="icon-btn" id="back">🏠</button><div class="t">${cL('النتيجة', 'Results')}</div><span style="width:56px"></span></div>
      <div class="scroll"><div class="wrap" style="text-align:center">
        <div class="turn-av emo">${tie ? '🤝' : '👑'}</div>
        <div class="hello">${tie ? cL('تعادل! أحسنتم جميعاً', "It's a tie! Well done everyone") : cL(`${wf ? 'الفائزة' : 'الفائز'}: ${esc(w.name)}`, `The winner is ${esc(w.name)}!`)}</div>
        <div class="crows">${rows}</div>
        <div class="menu-row">
          <button class="btn green" id="again">🔁 ${cL('مسابقة جديدة', 'Play again')}</button>
          <button class="btn white small" id="setup">⚙️ ${cL('تغيير الإعدادات', 'Change settings')}</button>
        </div>
      </div></div>
    </section>`, homeScreen);
  sfx.win(); confetti();
  setTimeout(() => speak(tie ? cL('تَعَادُلْ! أَحْسَنْتُمْ جَمِيعًا', "It's a tie! Well done everyone!") : cL(`${wf ? 'الفَائِزَةُ هِيَ' : 'الفَائِزُ هُوَ'} ${w.name}! مَبْرُوكْ`, `The winner is ${w.name}! Congratulations!`), lang), 700);
  on('#back', () => homeScreen());
  on('#again', () => startContest(contest.players.map(p => ({ name: p.name, avatar: p.avatar, age: p.age, gender: p.gender }))));
  on('#setup', () => contestSetup());
}

// ---------- تنبيه عند غياب صوت اللغة في الجهاز ----------
const voiceWarned = {};
function voiceHelp(lang) {
  const n = lang === 'ar' ? 'العربي' : 'الإنجليزي';
  const L = lang === 'ar' ? 'العربية' : 'الإنجليزية';
  const hidden = !!store.settings.hideVoiceHelp;
  modal(`<div class="vhelp">
    <div class="emo" style="font-size:40px;line-height:1">🔇</div>
    <h2>لا يوجد صوت ${n.slice(2)} في الجهاز</h2>
    <p>التطبيق ينطق بأصوات الجهاز. لتثبيت الصوت ${n}:</p>
    <div class="note">
      <b>أندرويد:</b> الإعدادات ← ابحث عن «تحويل النص إلى كلام» ← المحرك <b>Google</b> ← ⚙️ ← <b>تثبيت بيانات الصوت</b> ← ${L} ← تنزيل.<br>
      <small>(سامسونج: الإدارة العامة ← تحويل النص إلى كلام ← المحرك المفضّل: Google)</small><br>
      <b>آيفون:</b> الإعدادات ← تسهيلات الاستخدام ← المحتوى المنطوق ← الأصوات ← ${L} ← تنزيل صوت.
    </div>
    <p class="hint-text">بعد التثبيت أغلق التطبيق وافتحه من جديد. يُفضّل Chrome على أندرويد وSafari على آيفون.</p>
    <label class="dont-show"><input type="checkbox" id="vhide" ${hidden ? 'checked' : ''}> لا تُظهر هذه الرسالة مرة أخرى</label>
    <button class="btn" data-close>حسناً</button>
  </div>`, true);
  modalRoot.querySelector('#vhide').addEventListener('change', (ev) => { store.settings.hideVoiceHelp = ev.target.checked; save(); });
}

// ---------- النوافذ والاحتفالات ----------
const wrapLang = (lang, html) => (lang === 'ar' ? html : `<div dir="ltr" lang="en">${html}</div>`);
function modal(html, closable = false) {
  modalRoot.dataset.closable = closable ? '1' : '0';
  modalRoot.innerHTML = `<div class="modal-back"><div class="modal">${html}</div></div>`;
  modalRoot.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { sfx.tap(); closeModal(); }));
  if (closable) modalRoot.firstElementChild.addEventListener('click', (e) => { if (e.target === e.currentTarget) closeModal(); });
}
function closeModal() { modalRoot.innerHTML = ''; }

const cv = document.getElementById('confetti');
const cx = cv.getContext('2d');
let parts = [], raf = null;
function confetti() {
  cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
  cx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  const cols = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#facc15'];
  for (let i = 0; i < 160; i++) {
    parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * 0.45, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 6,
      s: 6 + Math.random() * 8, c: pick(cols), r: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 0 });
  }
  if (!raf) loop();
}
function loop() {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  parts.forEach(p => {
    p.vy += 0.42; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore();
  });
  parts = parts.filter(p => p.y < innerHeight + 40 && p.life < 400);
  raf = parts.length ? requestAnimationFrame(loop) : (cx.clearRect(0, 0, innerWidth, innerHeight), null);
}

// إيقاف الأصوات عند إخفاء التطبيق
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { stopMusic(); stopSpeech(); }
  else if (['home', 'map', 'profiles'].includes(screen)) startMusic();
});

// ---------- عامل الخدمة (للعمل دون إنترنت) ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch(() => {}));
  // عند وصول نسخة جديدة: إعادة تحميل الصفحة تلقائياً (إلا أثناء اللعب، فتنتظر حتى العودة للخارطة)
  let hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) { hadController = true; return; }
    const reload = () => (['quiz', 'cturn', 'cquiz', 'cres', 'csetup'].includes(screen) ? setTimeout(reload, 2000) : location.reload());
    reload();
  });
}

startScreen();
