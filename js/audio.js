// المؤثرات الصوتية (مولّدة برمجياً) + الموسيقى + النطق الآلي
let ctx = null;
let master = null;
const settings = { sfx: true, music: true, voice: true, rate: 0.9 };

export function configureAudio(s) { Object.assign(settings, s); if (!settings.music) stopMusic(); }

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
}

function tone(freq, start, dur, { type = 'sine', vol = 0.25, slideTo = null, attack = 0.01 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function noise(start, dur, { vol = 0.15, from = 800, to = 4000 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(from, t0);
  f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t0);
}

const N = (n) => 440 * Math.pow(2, (n - 69) / 12); // رقم نغمة MIDI إلى تردد

export const sfx = {
  tap() { if (!settings.sfx) return; unlockAudio(); tone(660, 0, 0.08, { type: 'sine', vol: 0.18, slideTo: 880 }); },
  pop() { if (!settings.sfx) return; tone(500 + Math.random() * 400, 0, 0.09, { type: 'triangle', vol: 0.15, slideTo: 1200 }); },
  correct() {
    if (!settings.sfx) return; unlockAudio();
    [72, 76, 79, 84].forEach((n, i) => tone(N(n), i * 0.08, 0.25, { type: 'triangle', vol: 0.22 }));
    [96, 100].forEach((n, i) => tone(N(n), 0.32 + i * 0.06, 0.2, { type: 'sine', vol: 0.08 }));
  },
  wrong() {
    if (!settings.sfx) return; unlockAudio();
    tone(N(55), 0, 0.18, { type: 'square', vol: 0.08 });
    tone(N(52), 0.18, 0.3, { type: 'square', vol: 0.08, slideTo: N(48) });
  },
  star(i = 0) {
    if (!settings.sfx) return;
    const base = [84, 88, 91][i] || 84;
    tone(N(base), 0, 0.35, { type: 'sine', vol: 0.25 });
    tone(N(base + 12), 0.05, 0.4, { type: 'triangle', vol: 0.1 });
    noise(0, 0.25, { vol: 0.05, from: 3000, to: 8000 });
  },
  win() {
    if (!settings.sfx) return; unlockAudio();
    const mel = [[67, 0], [72, 0.15], [76, 0.3], [79, 0.45], [76, 0.65], [79, 0.8], [84, 0.95]];
    mel.forEach(([n, t]) => { tone(N(n), t, 0.3, { type: 'triangle', vol: 0.22 }); tone(N(n - 12), t, 0.3, { type: 'sine', vol: 0.1 }); });
    tone(N(84), 0.95, 0.8, { type: 'triangle', vol: 0.2 });
    tone(N(88), 0.95, 0.8, { type: 'sine', vol: 0.12 });
  },
  unlock() {
    if (!settings.sfx) return; unlockAudio();
    noise(0, 0.4, { vol: 0.12, from: 300, to: 5000 });
    tone(N(79), 0.3, 0.3, { type: 'triangle', vol: 0.2 });
    tone(N(86), 0.42, 0.45, { type: 'triangle', vol: 0.2 });
  },
  // دقّة العدّاد: هادئة، وفي الثواني الخمس الأخيرة أعلى وأسرع (دقّتان)
  tick(urgent = false) {
    if (!settings.sfx) return;
    if (urgent) { tone(1400, 0, 0.05, { type: 'square', vol: 0.09 }); tone(1400, 0.5, 0.05, { type: 'square', vol: 0.09 }); }
    else tone(900, 0, 0.035, { type: 'triangle', vol: 0.06 });
  },
  timeUp() {
    if (!settings.sfx) return; unlockAudio();
    tone(N(64), 0, 0.15, { type: 'square', vol: 0.09 }); tone(N(60), 0.17, 0.15, { type: 'square', vol: 0.09 }); tone(N(55), 0.34, 0.45, { type: 'square', vol: 0.09, slideTo: N(50) });
  },
  whoosh() { if (!settings.sfx) return; noise(0, 0.3, { vol: 0.08, from: 600, to: 3000 }); },
  locked() { if (!settings.sfx) return; tone(N(50), 0, 0.12, { type: 'square', vol: 0.06 }); tone(N(50), 0.15, 0.12, { type: 'square', vol: 0.06 }); },
};

// ---------- موسيقى خلفية هادئة ----------
let musicTimer = null;
let musicGain = null;
const MELODY = [72, 74, 76, 79, 76, 74, 72, null, 74, 76, 79, 81, 79, 76, 74, null,
  76, 79, 81, 84, 81, 79, 76, 74, 72, 74, 76, 74, 72, null, 67, null];
const BASS = [48, 48, 55, 55, 53, 53, 55, 55];

export function startMusic() {
  if (!settings.music || musicTimer) return;
  unlockAudio();
  if (!ctx) return;
  musicGain = ctx.createGain();
  musicGain.gain.value = 0.0001;
  musicGain.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + 1.5);
  musicGain.connect(master);
  const beat = 0.32;
  let step = 0;
  let next = ctx.currentTime + 0.1;
  const play = (freq, t, dur, type, vol) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(musicGain);
    o.start(t); o.stop(t + dur + 0.05);
  };
  const schedule = () => {
    while (next < ctx.currentTime + 0.6) {
      const n = MELODY[step % MELODY.length];
      if (n) play(N(n), next, beat * 0.9, 'triangle', 0.09);
      if (step % 4 === 0) play(N(BASS[(step / 4) % BASS.length]), next, beat * 3.5, 'sine', 0.1);
      next += beat; step++;
    }
  };
  schedule();
  musicTimer = setInterval(schedule, 150);
}

export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  if (musicGain && ctx) {
    const g = musicGain;
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
    setTimeout(() => g.disconnect(), 600);
    musicGain = null;
  }
}

// ---------- النطق الآلي ----------
let voices = [];
function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
if (window.speechSynthesis) {
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

function bestVoice(lang) {
  const list = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith(lang));
  if (!list.length) return null;
  const score = (v) => (/google|natural|neural|premium|enhanced|siri/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1)
    + (lang === 'en' && /en[-_]us/i.test(v.lang) ? 1 : 0) + (lang === 'ar' && /ar[-_]sa/i.test(v.lang) ? 1 : 0);
  return list.sort((a, b) => score(b) - score(a))[0];
}

export function hasVoice(lang) { loadVoices(); return !!bestVoice(lang); }
export function voiceList() { loadVoices(); const f = (l) => (bestVoice(l)?.name || '—'); return `🗣️ AR: ${f('ar')} | EN: ${f('en')}`; }

export function speak(text, lang = 'ar') {
  return new Promise((resolve) => {
    if (!settings.voice || !window.speechSynthesis || !text) return resolve();
    try {
      speechSynthesis.cancel();
      let clean = text.replace(/[«»“”"–·]/g, ' ').replace(/\s+/g, ' ').trim();
      // الوقف على التاء المربوطة يكون بالهاء: الغابةْ ← الغابهْ
      // وفي الكلمة نفسها نضع سكوناً على حرف المد (و بعد ضمة، ي بعد كسرة) حتى لا يقرأه المحرك حرفاً متحركاً:
      // الصُّورَةْ ← الصُّوْرَهْ
      if (lang === 'ar') {
        // الوقف بالسكون على الكلمة التي تسبق الفاصلة: «أَخْضَرُ،» ← «أَخْضَرْ،» و«شَيْئًا،» ← «شَيْئَا،»
        clean = clean
          .replace(/ً([اى])(\s*[،؛:])/g, 'َ$1$2')
          .replace(/(ّ?)[ٌٍَُِ](ّ?)(\s*[،؛:])/g, '$1$2ْ$3');
        clean = clean.replace(/[^\s،:!?؟.]+ة(?:ْ|(?=[\s،:!?؟.]|$))/g, (w) => w
          .replace(/(\u064F\u0651?)و(?![\u064B-\u0652])/g, '$1وْ')
          .replace(/(\u0650\u0651?)ي(?![\u064B-\u0652])/g, '$1يْ')
          .replace(/ةْ?$/, 'هْ'));
      }
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
      const v = bestVoice(lang);
      if (v) u.voice = v;
      u.rate = settings.rate * (lang === 'en' ? 0.95 : 1);
      u.pitch = 1.1;
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      u.onend = finish; u.onerror = finish;
      setTimeout(finish, 1200 + text.length * 120);
      speechSynthesis.speak(u);
    } catch (e) { resolve(); }
  });
}

export function stopSpeech() { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* */ } }
