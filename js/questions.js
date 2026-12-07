// محرك توليد الأسئلة حسب العالم والمرحلة والعمر واللغة
import {
  ITEMS, ITEM, COLORS, COLOR_LEVELS, COLOR_MIX, SHAPES, SHAPE_OBJECTS, FACTS, CAT_NAMES,
  AR_LETTERS, EN_LETTERS, AR_NUM_WORDS, EN_NUM_WORDS, COUNT_EMOJIS,
} from './data.js';
import { itemV, colorV, colorDefV, colorFemDefV, shapeV, shapeDefV, LETTER_V, NUM_V, numAcc, FACT_V, FACT_EX_V, PHRASE_V, withCase } from './ar-speech.js';

// ---------- أدوات مساعدة ----------
export const rnd = (n) => Math.floor(Math.random() * n);
export const pick = (a) => a[rnd(a.length)];
export const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, k) => shuffle(a).slice(0, k);
const COLOR = Object.fromEntries(COLORS.map(c => [c.id, c]));
const SHAPE = Object.fromEntries(SHAPES.map(s => [s.id, s]));

const nm = (it, lang) => lang === 'ar' ? it.ar : it.en;
const def = (it) => it.arDef || (it.ar.startsWith('ال') ? it.ar : 'ال' + it.ar);
const numWord = (n, lang) => (lang === 'ar' ? AR_NUM_WORDS : EN_NUM_WORDS)[n] ?? String(n);
const T = (lang, ar, en) => (lang === 'ar' ? ar : en);

const itemsIn = (cats) => ITEMS.filter(i => cats.includes(i.cat));
const emojiOpt = (it, lang, correct) => ({ kind: 'emoji', value: it.e, label: nm(it, lang), correct, key: it.id });

function arFirstLetter(word) {
  let c = word[0];
  if ('أإآا'.includes(c)) c = 'أ';
  if (c === 'ة') c = 'ت';
  return AR_LETTERS.find(l => l[0] === c) ? c : null;
}
const arLetterName = (c) => (AR_LETTERS.find(l => l[0] === c) || [c, c])[1];

// صنع خيارات: الصحيح + خيارات خاطئة ثم خلط
function build(correctOpt, wrongOpts) {
  return shuffle([correctOpt, ...wrongOpts]);
}

// أعداد قريبة كخيارات خاطئة
function nearNumbers(correct, k, min = 0, max = 20) {
  const s = new Set();
  let spread = 2;
  let guard = 0;
  while (s.size < k && guard++ < 200) {
    const d = rnd(spread * 2 + 1) - spread;
    const v = correct + d;
    if (v !== correct && v >= min && v <= max) s.add(v);
    if (guard % 10 === 0) spread++;
  }
  return [...s];
}
const numOpt = (n, lang, correct) => ({ kind: 'number', value: n, label: String(n), correct, key: 'n' + n });


// ---------- جُمل التوضيح بعد الإجابة ----------
const CAT_EX = {
  animal: ['الحيوانات', 'الحَيَوَانَاتِ', 'animals'], fruit: ['الفواكه', 'الفَوَاكِهِ', 'fruits'], veg: ['الخضار', 'الخُضَارِ', 'vegetables'],
  body: ['أعضاء الجسم', 'أَعْضَاءِ الجِسْمِ', 'body parts'], transport: ['وسائل المواصلات', 'وَسَائِلِ المُوَاصَلَاتِ', 'vehicles'],
  furniture: ['أثاث البيت', 'أَثَاثِ البَيْتِ', 'furniture'], object: ['الأغراض', 'الأَغْرَاضِ', 'things we use'], clothes: ['الملابس', 'المَلَابِسِ', 'clothes'],
  job: ['أصحاب المهن', 'أَصْحَابِ المِهَنِ', 'jobs'], nature: ['الطبيعة', 'الطَّبِيعَةِ', 'nature'],
};
const minV = (x) => (x.startsWith('ال') ? 'مِنَ ' : 'مِنْ ') + x; // «مِنَ» قبل «ال»
const pausal = (w) => w.replace(/[ًٌٍَُِ]$/, 'ْ');
const itemNomV = (id) => withCase(itemV(id).d, 'ُ'); // المعرفة مرفوعة داخل الجملة
const TIMES_V = ['', 'مَرَّةً وَاحِدَةْ', 'مَرَّتَيْنْ', 'ثَلَاثَ مَرَّاتْ', 'أَرْبَعَ مَرَّاتْ', 'خَمْسَ مَرَّاتْ', 'سِتَّ مَرَّاتْ', 'سَبْعَ مَرَّاتْ', 'ثَمَانِيَ مَرَّاتْ', 'تِسْعَ مَرَّاتْ', 'عَشْرَ مَرَّاتْ'];
const TIMES_T = ['', 'مرة واحدة', 'مرتين', 'ثلاث مرات', 'أربع مرات', 'خمس مرات', 'ست مرات', 'سبع مرات', 'ثماني مرات', 'تسع مرات', 'عشر مرات'];
const LCOUNT_V = ['', 'حَرْفٌ وَاحِدْ', 'حَرْفَانْ', 'ثَلَاثَةُ أَحْرُفْ', 'أَرْبَعَةُ أَحْرُفْ', 'خَمْسَةُ أَحْرُفْ', 'سِتَّةُ أَحْرُفْ', 'سَبْعَةُ أَحْرُفْ', 'ثَمَانِيَةُ أَحْرُفْ', 'تِسْعَةُ أَحْرُفْ', 'عَشَرَةُ أَحْرُفْ', 'أَحَدَ عَشَرَ حَرْفَا', 'اثْنَا عَشَرَ حَرْفَا'];
const lcountT = (n) => (n === 1 ? 'حرف واحد' : n === 2 ? 'حرفان' : n <= 10 ? `${n} أحرف` : `${n} حرفاً`);
const arLetterV = (c) => (c === 'ة' ? 'التَّاءُ المَرْبُوطَةْ' : 'اأإآ'.includes(c) ? 'الأَلِفْ' : c === 'ى' ? 'الأَلِفُ المَقْصُورَةْ' : 'ءؤئ'.includes(c) ? 'الهَمْزَةْ' : LETTER_V[c] || c);

// أخطاء إملائية قريبة من الكلمة الصحيحة
const AR_SIM = { 'ب': 'تث', 'ت': 'ثطب', 'ث': 'تس', 'ج': 'حخ', 'ح': 'جخه', 'خ': 'حج', 'د': 'ذض', 'ذ': 'دزظ', 'ر': 'ز', 'ز': 'رذ', 'س': 'شصث', 'ش': 'س', 'ص': 'ضس', 'ض': 'صد', 'ط': 'ظت', 'ظ': 'طذ', 'ع': 'غأ', 'غ': 'ع', 'ف': 'ق', 'ق': 'فك', 'ك': 'ق', 'ة': 'ته', 'ه': 'ةح', 'أ': 'اع', 'إ': 'ا', };
const REAL_WORDS = new Set([...ITEMS.flatMap(i => [i.ar, i.en]), ...COLORS.flatMap(c => [c.ar, c.en]),
  'فلافل', 'جمال', 'مطار', 'متر', 'ماطر', 'قادم', 'قدام', 'سارة', 'معالم', 'جذر', 'دك', 'قضم', 'أنب', 'جامل', 'كدم', 'حروف', 'صروخ', 'سلج', 'ثالج', 'فرشة', 'درجة', 'شحنة', 'مزة', 'كتب', 'طار', 'تيار', 'عانب', 'هلزون', 'ورد', 'وريد', 'بين', 'بن', 'بنى', 'ثني', 'تين', 'حمر', 'أحمد', 'أخضر', 'زرق', 'صفر', 'سود', 'بيض', 'رماد', 'خضر', 'قلم', 'علم', 'حلم', 'سمك', 'ملك', 'بحر', 'نهر', 'قمر', 'نمر', 'باب', 'ناب', 'شمس', 'رمل', 'جمل', 'حمل', 'بيت', 'زيت', 'توت', 'حوت',
  'gray', 'grey', 'colour', 'donut', 'bear', 'bare', 'pear', 'peer', 'cat', 'cut', 'cot', 'bat', 'hat', 'dog', 'dig', 'bus', 'bud', 'sun', 'son']);
const colOpt = (cc, lang, ok) => ({ kind: 'color', value: cc.hex, label: nm(cc, lang), correct: ok, key: cc.id });
const RECALL = ['banana', 'orange', 'strawberry', 'cherry', 'carrot', 'cucumber', 'eggplant', 'broccoli', 'lettuce', 'corn',
  'garlic', 'elephant', 'frog', 'flamingo', 'firetruck', 'sun', 'cactus', 'coconut', 'tree', 'sea', 'cloud', 'lightning'];
const RAINBOW = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
const LIGHTS = ['الأحمر: قف، والأصفر: استعد، والأخضر: انطلق', 'Red means stop, yellow means get ready, green means go.'];
const LIGHTS_V = 'الأَحْمَرُ: قِفْ، وَالأَصْفَرُ: اسْتَعِدّْ، وَالأَخْضَرُ: انْطَلِقْ';
const COLOR_FACTS = [
  { id: 'stop', c: 'red', e: '🚦', ar: 'في إشارة المرور، أي لون يعني «قف»؟', en: 'At a traffic light, which color means stop?', sv: 'فِي إِشَارَةِ المُرُورِ، أَيُّ لَوْنٍ يَعْنِي: قِفْ؟', ex: LIGHTS, exv: LIGHTS_V },
  { id: 'go', c: 'green', e: '🚦', ar: 'في إشارة المرور، أي لون يعني «انطلق»؟', en: 'At a traffic light, which color means go?', sv: 'فِي إِشَارَةِ المُرُورِ، أَيُّ لَوْنٍ يَعْنِي: انْطَلِقْ؟', ex: LIGHTS, exv: LIGHTS_V },
  { id: 'ready', c: 'yellow', e: '🚦', ar: 'في إشارة المرور، أي لون يعني «استعد»؟', en: 'At a traffic light, which color means get ready?', sv: 'فِي إِشَارَةِ المُرُورِ، أَيُّ لَوْنٍ يَعْنِي: اسْتَعِدّْ؟', ex: LIGHTS, exv: LIGHTS_V, not: ['orange'] },
  { id: 'banana', c: 'green', e: '🍌', ar: 'ما لون الموز قبل أن ينضج؟', en: 'What color is a banana before it is ripe?', sv: 'مَا لَوْنُ المَوْزِ قَبْلَ أَنْ يَنْضَجْ؟', ex: ['يكون الموز أخضر، ثم يصبح أصفر عندما ينضج', 'Bananas are green, then turn yellow when ripe.'], exv: 'يَكُونُ المَوْزُ أَخْضَرَ، ثُمَّ يُصْبِحُ أَصْفَرَ عِنْدَمَا يَنْضَجْ' },
  { id: 'snow', c: 'white', e: '❄️', ar: 'ما لون الثلج؟', en: 'What color is snow?', sv: 'مَا لَوْنُ الثَّلْجْ؟', not: ['grey'] },
  { id: 'milk', c: 'white', e: '🥛', ar: 'ما لون الحليب؟', en: 'What color is milk?', sv: 'مَا لَوْنُ الحَلِيبْ؟', not: ['grey'] },
  { id: 'crow', c: 'black', ar: 'ما لون الغراب؟', en: 'What color is a crow?', sv: 'مَا لَوْنُ الغُرَابْ؟', not: ['grey', 'brown'] },
  { id: 'coal', c: 'black', ar: 'ما لون الفحم؟', en: 'What color is coal?', sv: 'مَا لَوْنُ الفَحْمْ؟', not: ['grey', 'brown'] },
  { id: 'night', c: 'black', e: '🌙', ar: 'ما لون السماء في منتصف الليل؟', en: 'What color is the sky at midnight?', sv: 'مَا لَوْنُ السَّمَاءِ فِي مُنْتَصَفِ اللَّيْلْ؟', not: ['blue', 'grey', 'purple'] },
  { id: 'sky', c: 'blue', ar: 'ما لون السماء في النهار الصافي؟', en: 'What color is a clear daytime sky?', sv: 'مَا لَوْنُ السَّمَاءِ فِي النَّهَارِ الصَّافِي؟', not: ['grey', 'purple', 'white'] },
  { id: 'leaves', c: 'green', ar: 'ما لون أوراق الشجر في الربيع؟', en: 'What color are tree leaves in spring?', sv: 'مَا لَوْنُ أَوْرَاقِ الشَّجَرِ فِي الرَّبِيعْ؟', not: ['yellow', 'brown', 'orange'] },
  { id: 'blood', c: 'red', ar: 'ما لون الدم؟', en: 'What color is blood?', sv: 'مَا لَوْنُ الدَّمْ؟', not: ['pink', 'orange', 'brown'] },
  { id: 'chick', c: 'yellow', e: '🐣', ar: 'ما لون الكتكوت الصغير غالباً؟', en: 'What color is a baby chick usually?', sv: 'مَا لَوْنُ الكَتْكُوتِ الصَّغِيرِ غَالِبًا؟', not: ['orange', 'white'] },
];

// أشياء تتشابه صورها أو أسماؤها: لا تُعرض معاً في أسئلة الاسم والصورة (لئلا تكون للسؤال إجابتان)
const CONFUSE = [
  ['car', 'taxi', 'police_car', 'ambulance', 'firetruck'], ['ship', 'boat'], ['airplane', 'helicopter'], ['bicycle', 'motorcycle'],
  ['truck', 'firetruck'], ['chicken', 'rooster'], ['bear', 'teddy'], ['mountain', 'volcano'], ['cloud', 'rain'], ['cloud', 'snow'],
  ['hand', 'arm'], ['hand', 'finger'], ['leg', 'foot'], ['mouth', 'tongue'], ['mouth', 'tooth'], ['sofa', 'chair'], ['sofa', 'bed'],
  ['lamp', 'sun'], ['starn', 'sun'], ['sea', 'whale'], ['sea', 'dolphin'], ['earth', 'sea'], ['fire', 'volcano'], ['lightning', 'rain'],
  ['flower', 'tree'], ['cactus', 'tree'], ['scarf', 'gloves'], ['coat', 'shirt'], ['dress', 'shirt'], ['cup', 'spoon'],
];
const clash = (a, b) => a.id === b.id || CONFUSE.some(g => g.includes(a.id) && g.includes(b.id));
// أسماء أخرى شائعة (تختلف بين البلدان): لا نضع الشيء خياراً خاطئاً في «تبدأ بحرف…» إذا بدأ أحد أسمائه بالحرف المطلوب
const ALT_AR = {
  taxi: ['تاكسي'], zebra: ['زيبرا'], tomato: ['بندورة'], strawberry: ['فريز'], pear: ['إجاص'], peach: ['دراق'], cat: ['هرة', 'بسة'],
  potato: ['بطاطا'], pants: ['سروال', 'بنطلون'], teddy: ['دب'], shoe: ['جزمة', 'كندرة'], cap: ['طاقية'], sofa: ['كنبة'], tv: ['تلفزيون'],
  lamp: ['لمبة', 'ضوء'], cup: ['كوب'], coat: ['جاكيت'], bicycle: ['بسكليت', 'عجلة'], helicopter: ['هليكوبتر'], motorcycle: ['موتور'],
  bus: ['باص'], airplane: ['طيارة'], snake: ['ثعبان', 'حية'], firetruck: ['إطفائية'], ambulance: ['إسعاف'], truck: ['لوري'],
  boat: ['مركب', 'سفينة'], ship: ['باخرة', 'مركب'], scarf: ['شال'], glasses: ['نظارات'], gloves: ['كفوف'], tooth: ['ضرس'],
  foot: ['رجل'], leg: ['رجل'], hand: ['كف'], arm: ['يد'], finger: ['أصبع'], mouth: ['شفاه'], rain: ['غيمة'], flower: ['وردة'],
  cloud: ['سحابة'], moon: ['هلال'], sea: ['موج'], earth: ['أرض'], sun: ['شمس'], chicken: ['فرخة'], rooster: ['ديك'], rabbit: ['أرنب'],
  car: ['عربية'], gift: ['علبة'], balloon: ['بالونة'], pencil: ['رصاص'], bathtub: ['بانيو'], window: ['شباك'], clock: ['منبه'],
};
const BOTH = ['cucumber', 'pepper', 'eggplant', 'teddy'];
const noClash = (list, it) => list.filter(w => !clash(w, it));

const SH_NUM = {
  triangle: { t: ['مثلث', 'مثلثين'], v: [['مُثَلَّثٍ', 'مُثَلَّثْ'], ['مُثَلَّثَيْنِ', 'مُثَلَّثَيْنْ']] },
  square: { t: ['مربع', 'مربعين'], v: [['مُرَبَّعٍ', 'مُرَبَّعْ'], ['مُرَبَّعَيْنِ', 'مُرَبَّعَيْنْ']] },
  rectangle: { t: ['مستطيل', 'مستطيلين'], v: [['مُسْتَطِيلٍ', 'مُسْتَطِيلْ'], ['مُسْتَطِيلَيْنِ', 'مُسْتَطِيلَيْنْ']] },
  pentagon: { t: ['شكل خماسي', 'شكلين خماسيين'], v: [['شَكْلٍ خُمَاسِيٍّ', 'شَكْلٍ خُمَاسِيّ'], ['شَكْلَيْنِ خُمَاسِيَّيْنِ', 'شَكْلَيْنِ خُمَاسِيَّيْنْ']] },
  hexagon: { t: ['شكل سداسي', 'شكلين سداسيين'], v: [['شَكْلٍ سُدَاسِيٍّ', 'شَكْلٍ سُدَاسِيّ'], ['شَكْلَيْنِ سُدَاسِيَّيْنِ', 'شَكْلَيْنِ سُدَاسِيَّيْنْ']] },
};
const SH_LI = { triangle: 'لِلْمُثَلَّثْ', square: 'لِلْمُرَبَّعْ', rectangle: 'لِلْمُسْتَطِيلْ', diamond: 'لِلْمُعَيَّنْ', pentagon: 'لِلشَّكْلِ الخُمَاسِيّ', hexagon: 'لِلشَّكْلِ السُّدَاسِيّ' };
const SIDES_V = { 3: 'ثَلَاثَةُ أَضْلَاعْ', 4: 'أَرْبَعَةُ أَضْلَاعْ', 5: 'خَمْسَةُ أَضْلَاعْ', 6: 'سِتَّةُ أَضْلَاعْ' };
const CORNERS_V = { 3: 'ثَلَاثُ زَوَايَا', 4: 'أَرْبَعُ زَوَايَا', 5: 'خَمْسُ زَوَايَا', 6: 'سِتُّ زَوَايَا' };
const SH_ACC = { circle: ['دائرةً', 'دَائِرَةً'], triangle: ['مثلثاً', 'مُثَلَّثًا'], square: ['مربعاً', 'مُرَبَّعًا'], star: ['نجمةً', 'نَجْمَةً'], heart: ['قلباً', 'قَلْبًا'], hexagon: ['شكلاً سداسياً', 'شَكْلًا سُدَاسِيًّا'] };
const SHAPE_FACTS = [
  { id: 'round', a: 'circle', not: ['oval', 'heart'], ar: 'أي شكل ليس له أضلاع ولا زوايا وكل نقاطه على البعد نفسه من المركز؟', en: 'Which shape has no sides, no corners, and every point the same distance from the center?', sv: 'أَيُّ شَكْلٍ لَيْسَ لَهُ أَضْلَاعٌ وَلَا زَوَايَا، وَكُلُّ نِقَاطِهِ عَلَى البُعْدِ نَفْسِهِ مِنَ المَرْكَزْ؟' },
  { id: 'sq', a: 'square', ar: 'أي شكل أضلاعه الأربعة متساوية وزواياه الأربع قائمة؟', en: 'Which shape has 4 equal sides and 4 right angles?', sv: 'أَيُّ شَكْلٍ أَضْلَاعُهُ الأَرْبَعَةُ مُتَسَاوِيَةٌ، وَزَوَايَاهُ الأَرْبَعُ قَائِمَةْ؟',
    ex: ['المعيّن أضلاعه متساوية لكن زواياه ليست قائمة، والمستطيل زواياه قائمة لكن أضلاعه غير متساوية', 'A diamond has equal sides but no right angles; a rectangle has right angles but unequal sides.'],
    exv: 'المُعَيَّنُ أَضْلَاعُهُ مُتَسَاوِيَةٌ، لَكِنَّ زَوَايَاهُ لَيْسَتْ قَائِمَةْ، وَالمُسْتَطِيلُ زَوَايَاهُ قَائِمَةٌ، لَكِنَّ أَضْلَاعَهُ غَيْرُ مُتَسَاوِيَةْ' },
  { id: 'rect', a: 'rectangle', ar: 'أي شكل له ضلعان طويلان متقابلان وضلعان قصيران متقابلان؟', en: 'Which shape has two long sides and two short sides opposite each other?', sv: 'أَيُّ شَكْلٍ لَهُ ضِلْعَانِ طَوِيلَانِ مُتَقَابِلَانِ، وَضِلْعَانِ قَصِيرَانِ مُتَقَابِلَانْ؟' },
  { id: 'bee', a: 'hexagon', ar: 'أي شكل تبني به النحلة خلايا العسل؟', en: 'Which shape do bees use to build honeycomb cells?', sv: 'أَيُّ شَكْلٍ تَبْنِي بِهِ النَّحْلَةُ خَلَايَا العَسَلْ؟',
    ex: ['خلايا العسل سداسية الشكل: لكل خلية ستة أضلاع', 'Honeycomb cells are hexagons: each has six sides.'], exv: 'خَلَايَا العَسَلِ سُدَاسِيَّةُ الشَّكْلْ: لِكُلِّ خَلِيَّةٍ سِتَّةُ أَضْلَاعْ' },
  { id: 'egg', a: 'oval', not: ['circle'], ar: 'أي شكل يشبه البيضة؟', en: 'Which shape looks like an egg?', sv: 'أَيُّ شَكْلٍ يُشْبِهُ البَيْضَةْ؟' },
  { id: 'kite', a: 'diamond', not: ['square'], ar: 'أي شكل يشبه الطائرة الورقية؟', en: 'Which shape looks like a kite?', sv: 'أَيُّ شَكْلٍ يُشْبِهُ الطَّائِرَةَ الوَرَقِيَّةْ؟' },
  { id: 'tri', a: 'triangle', ar: 'أي شكل له أقل عدد من الأضلاع؟', en: 'Which shape has the fewest sides?', sv: 'أَيُّ شَكْلٍ لَهُ أَقَلُّ عَدَدٍ مِنَ الأَضْلَاعْ؟', not: ['circle', 'oval', 'heart', 'star'],
    ex: ['المثلث له ثلاثة أضلاع فقط، ولا يوجد شكل له ضلعان', 'A triangle has only 3 sides; no shape has just 2.'], exv: 'المُثَلَّثُ لَهُ ثَلَاثَةُ أَضْلَاعٍ فَقَطْ، وَلَا يُوجَدُ شَكْلٌ لَهُ ضِلْعَانْ' },
  { id: 'most', a: 'hexagon', ar: 'أي شكل له أكبر عدد من الأضلاع؟', en: 'Which shape has the most sides?', sv: 'أَيُّ شَكْلٍ لَهُ أَكْبَرُ عَدَدٍ مِنَ الأَضْلَاعْ؟', not: ['circle', 'oval', 'heart', 'star'] },
];
const NEAR = { blue: ['purple', 'grey'], purple: ['blue', 'pink'], pink: ['red', 'purple'], red: ['pink', 'orange'],
  orange: ['red', 'yellow', 'brown'], yellow: ['orange'], brown: ['orange'], grey: ['white', 'blue'], white: ['grey'] };
const nearColor = (a, b) => (NEAR[a] || []).includes(b) || (NEAR[b] || []).includes(a);

// أخطاء صوتية شائعة (تُستخدم في المستوى الصعب بدل تبديل النقاط الواضح)
const AR_PHON = { 'ة': 'هت', 'ه': 'ة', 'ت': 'طة', 'ط': 'ت', 'ض': 'ظد', 'ظ': 'ضز', 'ذ': 'زظ', 'ز': 'ذ', 'س': 'صث', 'ص': 'س', 'ث': 'س', 'ق': 'ك', 'ك': 'ق', 'ح': 'ه', 'أ': 'اإ', 'إ': 'أا', 'ع': 'أ', 'د': 'ض' };
function misspell(w, lang, k, hard = false) {
  const out = new Set();
  const L = [...w];
  const add = (x) => { if (x !== w && x.length >= 2) out.add(x); };
  for (let g = 0; g < 80 && out.size < k * 3; g++) {
    const a = L.slice();
    const i = rnd(a.length);
    const kind = rnd(4);
    if (lang === 'ar') {
      const SIM = hard ? AR_PHON : AR_SIM;
      if ((kind <= 1 || (hard && kind === 2)) && SIM[a[i]]) { a[i] = pick([...SIM[a[i]]]); add(a.join('')); }
      else if (kind === 2 && !hard && i < a.length - 1 && i > 0 && a[i] !== a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; add(a.join('')); }
      else if (kind === 3) { const j = a.findIndex((c, x) => x > 0 && 'اوي'.includes(c)); if (j > 0 && (!hard || a.length >= 5)) { a.splice(j, 1); add(a.join('')); } else if (i > 0 && !hard) { a.splice(i, 0, 'ا'); add(a.join('')); } }
    } else {
      const V = 'aeiou';
      if (kind === 0 && V.includes(a[i])) { a[i] = pick([...V].filter(v => v !== a[i])); add(a.join('')); }
      else if (kind === 1 && i < a.length - 1 && a[i] !== a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; add(a.join('')); }
      else if (kind === 2 && a.length > 3) { a.splice(i, 1); add(a.join('')); }
      else if (kind === 3) { a.splice(i, 0, a[i]); add(a.join('')); }
    }
  }
  // لا نضع «ة» إلا في آخر الكلمة، ولا نضع كلمة حقيقية أخرى كخيار خاطئ
  return shuffle([...out].filter(x => (lang !== 'ar' || !/ة./.test(x)) && !REAL_WORDS.has(x))).slice(0, k);
}

// عناصر أسماؤها قريبة (الحرف الأول نفسه، ثم طول متقارب)
function similarItems(it, lang, k) {
  const w = nm(it, lang);
  const f = (x) => (lang === 'ar' ? x.replace(/^ال/, '')[0] : x[0].toLowerCase());
  const others = ITEMS.filter(i => !clash(i, it) && nm(i, lang) !== w);
  const same = shuffle(others.filter(i => f(nm(i, lang)) === f(w)));
  const close = shuffle(others.filter(i => Math.abs(nm(i, lang).length - w.length) <= 1 && i.cat === it.cat));
  const rest = shuffle(others.filter(i => i.cat === it.cat));
  return [...new Set([...same.slice(0, Math.ceil(k / 2) + 1), ...close, ...rest])].slice(0, k);
}

// ---------- رسم الأشكال ----------
export function shapeSVG(id, color = '#3b82f6', stroke = 'rgba(0,0,0,.18)') {
  const st = `fill="${color}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"`;
  const poly = (n, r = 44, rot = -90) => Array.from({ length: n }, (_, i) => {
    const a = (rot + i * 360 / n) * Math.PI / 180;
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  let body = '';
  switch (id) {
    case 'circle': body = `<circle cx="50" cy="50" r="42" ${st}/>`; break;
    case 'square': body = `<rect x="10" y="10" width="80" height="80" rx="4" ${st}/>`; break;
    case 'triangle': body = `<polygon points="50,8 93,88 7,88" ${st}/>`; break;
    case 'rectangle': body = `<rect x="3" y="24" width="94" height="52" rx="3" ${st}/>`; break;
    case 'diamond': body = `<polygon points="50,4 86,50 50,96 14,50" ${st}/>`; break;
    case 'oval': body = `<ellipse cx="50" cy="50" rx="46" ry="30" ${st}/>`; break;
    case 'pentagon': body = `<polygon points="${poly(5, 46)}" ${st}/>`; break;
    case 'hexagon': body = `<polygon points="${poly(6, 46, 0)}" ${st}/>`; break;
    case 'star': {
      const pts = Array.from({ length: 10 }, (_, i) => {
        const r = i % 2 ? 19 : 46, a = (-90 + i * 36) * Math.PI / 180;
        return `${(50 + r * Math.cos(a)).toFixed(1)},${(53 + r * Math.sin(a)).toFixed(1)}`;
      }).join(' ');
      body = `<polygon points="${pts}" ${st}/>`; break;
    }
    case 'heart': body = `<path d="M50 90 C 12 64, 2 40, 18 22 C 32 8, 48 16, 50 30 C 52 16, 68 8, 82 22 C 98 40, 88 64, 50 90 Z" ${st}/>`; break;
  }
  return `<svg viewBox="0 0 100 100" class="shape-svg" aria-hidden="true">${body}</svg>`;
}
const SHAPE_COLORS = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#fb923c', '#a855f7', '#f472b6'];

// ---------- المولّدات ----------
// كل مولّد يأخذ ctx = { lang, age, n, used } ويعيد سؤالاً أو null
const G = {
  find(ctx, { cats }) {
    const pool = itemsIn(cats).filter(i => !ctx.used.has(i.id));
    if (!pool.length) return null;
    const it = pick(pool);
    const wrong = sample(noClash(itemsIn(cats), it), ctx.n - 1);
    return {
      key: it.id,
      text: T(ctx.lang, `أين ${def(it)}؟`, `Find the ${it.en}`),
      sv: `أَيْنَ ${itemV(it.id).d}؟`,
      options: build(emojiOpt(it, ctx.lang, true), wrong.map(w => emojiOpt(w, ctx.lang, false))),
      answer: nm(it, ctx.lang), av: itemV(it.id).v,
    };
  },

  whatIs(ctx, { cats }) {
    const pool = itemsIn(cats).filter(i => !ctx.used.has(i.id));
    if (!pool.length) return null;
    const it = pick(pool);
    const wrong = sample(noClash(itemsIn(cats), it), ctx.n - 1);
    const t = (x, c) => ({ kind: 'text', value: nm(x, ctx.lang), label: nm(x, ctx.lang), correct: c, key: x.id });
    return {
      key: it.id,
      text: T(ctx.lang, 'ما اسم هذه الصورة؟', 'What is this?'),
      visual: { t: 'emoji', v: it.e },
      options: build(t(it, true), wrong.map(w => t(w, false))),
      answer: nm(it, ctx.lang), av: itemV(it.id).v,
    };
  },

  wordToPic(ctx, { cats }) {
    const pool = itemsIn(cats).filter(i => !ctx.used.has(i.id));
    if (!pool.length) return null;
    const it = pick(pool);
    const wrong = sample(noClash(itemsIn(cats), it), ctx.n - 1);
    return {
      key: it.id,
      text: T(ctx.lang, 'اقرأ الكلمة ثم اختر صورتها', 'Read the word and pick its picture'),
      visual: { t: 'word', v: nm(it, ctx.lang) },
      options: build(emojiOpt(it, ctx.lang, true), wrong.map(w => emojiOpt(w, ctx.lang, false))),
      answer: nm(it, ctx.lang), av: itemV(it.id).v,
    };
  },

  fact(ctx, { key }) {
    // المستويات الأعلى (x ≥ 1): أسئلة المعلومات المتقدمة فقط. محتوى ٧–٨: بلا أسهل الأسئلة، وتدخل المتقدمة من المرحلة الثانية
    const okAge = (f) => (ctx.x >= 1 ? f.age === 3 : ctx.age === 2 ? f.age >= 1 && (f.age <= 2 || ctx.stage >= 1) : f.age <= ctx.age);
    const facts = FACTS[key].filter(f => okAge(f) && !ctx.used.has('f:' + f.en));
    if (!facts.length) return null;
    const f = pick(facts);
    const it = ITEM[pick(f.a)];
    const bad = new Set([...f.a, ...f.not]);
    // «from» قد تكون فئات أو معرّفات عناصر محددة
    const pool = ITEMS.filter(i => (f.from.includes(i.cat) || f.from.includes(i.id)) && !bad.has(i.id) && !i.amb);
    const wrong = sample(pool, ctx.n - 1);
    return {
      key: 'f:' + f.en,
      text: T(ctx.lang, f.ar, f.en),
      options: build(emojiOpt(it, ctx.lang, true), wrong.map(w => emojiOpt(w, ctx.lang, false))),
      answer: nm(it, ctx.lang), av: itemV(it.id).v,
      ...(f.ex ? { ex: T(ctx.lang, f.ex[0], f.ex[1]), exv: FACT_EX_V[f.en] } : {}),
    };
  },

  oddOne(ctx, { groups }) {
    let A, B;
    if (groups.length >= 2) { [A, B] = shuffle(groups); }
    else {
      A = groups[0];
      const others = Object.keys(CAT_NAMES).filter(c => !A.includes(c) && !(A.includes('fruit') && c === 'veg') && !(A.includes('veg') && c === 'fruit'));
      B = [pick(others)];
    }
    // نستبعد ما قد يُحسب من المجموعتين: الدبدوب بين الحيوانات، والخيار والفلفل والباذنجان (ثمار في علم النبات)
    const okIt = (i) => !i.amb && !BOTH.includes(i.id);
    const odd = pick(itemsIn(B).filter(i => okIt(i) && !ctx.used.has(i.id) && !itemsIn(A).some(a => clash(a, i))));
    if (!odd) return null;
    const same = sample(itemsIn(A).filter(okIt), Math.max(2, ctx.n - 1));
    const ca = CAT_EX[odd.cat], cb = CAT_EX[same[0].cat];
    return {
      key: odd.id,
      text: T(ctx.lang, 'أي واحد مختلف عن الباقي؟', 'Which one does not belong?'),
      options: build(emojiOpt(odd, ctx.lang, true), same.map(w => emojiOpt(w, ctx.lang, false))),
      answer: nm(odd, ctx.lang), av: itemV(odd.id).v,
      ex: T(ctx.lang, `${def(odd)} من ${ca[0]}، والباقي من ${cb[0]}`, `${odd.en[0].toUpperCase() + odd.en.slice(1)}: ${ca[2]}. The rest: ${cb[2]}.`),
      exv: `${itemNomV(odd.id)} ${minV(ca[1])}، وَالبَاقِي ${minV(pausal(cb[1]))}`,
    };
  },

  tool(ctx) {
    const pool = itemsIn(['job']).filter(i => !ctx.used.has('t:' + i.id));
    if (!pool.length) return null;
    const it = pick(pool);
    // مهن قد تستخدم الأداة نفسها أيضاً (المجهر للطبيب، الحاسوب للعالِم والمعلم...)
    const share = { scientist: ['doctor'], mechanic: ['builder'], programmer: ['scientist', 'teacher', 'pilot', 'astronaut'], teacher: ['scientist', 'programmer'],
      builder: ['mechanic'], doctor: ['scientist'], astronaut: ['scientist'], pilot: ['astronaut'] }[it.id] || [];
    const wrong = sample(itemsIn(['job']).filter(i => i.id !== it.id && !share.includes(i.id)), ctx.n - 1);
    return {
      key: 't:' + it.id,
      text: T(ctx.lang, 'من يستخدم هذا الشيء في عمله؟', 'Who uses this at work?'),
      visual: { t: 'emoji', v: it.tool },
      options: build(emojiOpt(it, ctx.lang, true), wrong.map(w => emojiOpt(w, ctx.lang, false))),
      answer: nm(it, ctx.lang), av: itemV(it.id).v,
    };
  },

  // ---- الحروف ----
  letterFind(ctx) {
    if (ctx.lang === 'ar') {
      const pool = AR_LETTERS.filter(l => !ctx.used.has('L' + l[0]));
      const L = pick(pool);
      const wrong = sample(AR_LETTERS.filter(l => l[0] !== L[0]), ctx.n - 1);
      const o = (l, c) => ({ kind: 'letter', value: l[0], label: 'حرف ' + l[1], correct: c, key: l[0] });
      return { key: 'L' + L[0], text: `أين حرف ${L[1]}؟`, sv: `أَيْنَ حَرْفُ ${LETTER_V[L[0]]}؟`, options: build(o(L, true), wrong.map(w => o(w, false))), answer: 'حرف ' + L[1], av: 'حَرْفُ ' + LETTER_V[L[0]] };
    }
    const L = pick(EN_LETTERS.filter(l => !ctx.used.has('L' + l)));
    if (ctx.age >= 2) {
      const wrong = sample(EN_LETTERS.filter(l => l !== L), ctx.n - 1);
      const o = (l, c) => ({ kind: 'letter', value: l.toLowerCase(), label: l, correct: c, key: l });
      return { key: 'L' + L, text: `Which is the small letter for ${L}?`, say: `Which is the small letter for ${L}?`, visual: { t: 'letter', v: L }, options: build(o(L, true), wrong.map(w => o(w, false))), answer: L };
    }
    const wrong = sample(EN_LETTERS.filter(l => l !== L), ctx.n - 1);
    const o = (l, c) => ({ kind: 'letter', value: l, label: l, correct: c, key: l });
    return { key: 'L' + L, text: `Find the letter ${L}`, options: build(o(L, true), wrong.map(w => o(w, false))), answer: L };
  },

  firstLetter(ctx, { cats } = {}) {
    const all = cats ? itemsIn(cats) : ITEMS;
    const pool = all.filter(i => !ctx.used.has(i.id) && (ctx.lang === 'ar' ? arFirstLetter(i.ar) && !i.ar.startsWith('ال') : /^[a-z]/i.test(i.en)));
    if (!pool.length) return null;
    const it = pick(pool);
    if (ctx.lang === 'ar') {
      const c = arFirstLetter(it.ar);
      const wrong = sample(AR_LETTERS.filter(l => l[0] !== c), ctx.n - 1);
      const o = (ch, c2) => ({ kind: 'letter', value: ch, label: 'حرف ' + arLetterName(ch), correct: c2, key: ch });
      return {
        key: it.id, text: `بأي حرف تبدأ كلمة «${it.ar}»؟`, visual: { t: 'emoji', v: it.e },
        sv: `بِأَيِّ حَرْفٍ تَبْدَأُ كَلِمَةُ: ${itemV(it.id).v}؟`,
        options: build(o(c, true), wrong.map(w => o(w[0], false))), answer: 'حرف ' + arLetterName(c), av: 'حَرْفُ ' + LETTER_V[c],
      };
    }
    const c = it.en[0].toUpperCase();
    const wrong = sample(EN_LETTERS.filter(l => l !== c), ctx.n - 1);
    const o = (ch, c2) => ({ kind: 'letter', value: ch, label: ch, correct: c2, key: ch });
    return {
      key: it.id, text: `Which letter does “${it.en}” start with?`, visual: { t: 'emoji', v: it.e },
      options: build(o(c, true), wrong.map(w => o(w, false))), answer: `${c}, ${it.en}`,
    };
  },

  startsWith(ctx) {
    const ok = (i) => ctx.lang === 'ar' ? arFirstLetter(i.ar) && !i.ar.startsWith('ال') : /^[a-z]/i.test(i.en);
    const first = (i) => ctx.lang === 'ar' ? arFirstLetter(i.ar) : i.en[0].toUpperCase();
    const pool = ITEMS.filter(i => ok(i) && !ctx.used.has(i.id));
    const it = pick(pool);
    const c = first(it);
    const altHit = (i) => ctx.lang === 'ar' && (ALT_AR[i.id] || []).some(a => arFirstLetter(a) === c);
    const wrong = sample(ITEMS.filter(i => ok(i) && first(i) !== c && !altHit(i) && !clash(i, it)), ctx.n - 1);
    return {
      key: it.id,
      text: T(ctx.lang, `أي صورة تبدأ بحرف ${arLetterName(c)}؟`, `Which picture starts with the letter ${c}?`),
      sv: ctx.lang === 'ar' ? `أَيُّ صُورَةٍ تَبْدَأُ بِحَرْفِ ${LETTER_V[c]}؟` : '',
      visual: { t: 'letter', v: c },
      options: build(emojiOpt(it, ctx.lang, true), wrong.map(w => emojiOpt(w, ctx.lang, false))),
      answer: nm(it, ctx.lang), av: itemV(it.id).v,
    };
  },

  missingLetter(ctx) {
    if (ctx.lang === 'ar') {
      const pool = ITEMS.filter(i => !ctx.used.has(i.id) && !i.ar.includes(' ') && i.ar.length >= 3 && arFirstLetter(i.ar) && !i.ar.startsWith('ال'));
      const it = pick(pool);
      const c = arFirstLetter(it.ar);
      const wrong = sample(AR_LETTERS.filter(l => l[0] !== c), ctx.n - 1);
      const o = (ch, c2) => ({ kind: 'letter', value: ch, label: 'حرف ' + arLetterName(ch), correct: c2, key: ch });
      return {
        key: it.id, text: 'أكمل الكلمة بالحرف الناقص', visual: { t: 'emojiWord', e: it.e, w: '؟' + it.ar.slice(1) },
        options: build(o(c, true), wrong.map(w => o(w[0], false))), answer: it.ar, av: itemV(it.id).v,
      };
    }
    const pool = ITEMS.filter(i => !ctx.used.has(i.id) && /^[a-z]{3,7}$/.test(i.en));
    const it = pick(pool);
    const w = it.en;
    const idx = rnd(w.length);
    const c = w[idx];
    const wrong = sample(EN_LETTERS.map(l => l.toLowerCase()).filter(l => l !== c), ctx.n - 1);
    const o = (ch, c2) => ({ kind: 'letter', value: ch, label: ch, correct: c2, key: ch });
    return {
      key: it.id, text: 'Find the missing letter', visual: { t: 'emojiWord', e: it.e, w: w.slice(0, idx) + '_' + w.slice(idx + 1), ltr: true },
      options: build(o(c, true), wrong.map(x => o(x, false))), answer: w,
    };
  },

  // ---- الألوان ----
  colorFind(ctx) {
    const lvl = COLOR_LEVELS[ctx.age];
    const c = COLOR[pick(lvl.filter(x => !ctx.used.has('c' + x)))];
    const wrong = sample(lvl.filter(x => x !== c.id), ctx.n - 1).map(x => COLOR[x]);
    const o = (cc, ok) => ({ kind: 'color', value: cc.hex, label: nm(cc, ctx.lang), correct: ok, key: cc.id });
    return {
      key: 'c' + c.id, text: T(ctx.lang, `أين اللون ${c.arDef}؟`, `Find the color ${c.en}`), sv: `أَيْنَ اللَّوْنُ ${colorDefV(c.id)}؟`,
      options: build(o(c, true), wrong.map(w => o(w, false))), answer: nm(c, ctx.lang), av: colorV(c.id),
    };
  },

  colorOf(ctx) {
    const lvl = COLOR_LEVELS[ctx.age];
    const pool = ITEMS.filter(i => i.color && lvl.includes(i.color) && !ctx.used.has(i.id) && ['fruit', 'veg', 'animal', 'nature', 'transport'].includes(i.cat));
    const it = pick(pool);
    const c = COLOR[it.color];
    const far = lvl.filter(x => x !== c.id && !nearColor(x, c.id));
    const wrong = [...sample(far, ctx.n - 1), ...sample(lvl.filter(x => x !== c.id && nearColor(x, c.id)), Math.max(0, ctx.n - 1 - far.length))].map(x => COLOR[x]);
    const o = (cc, ok) => ({ kind: 'color', value: cc.hex, label: nm(cc, ctx.lang), correct: ok, key: cc.id });
    return {
      key: it.id, text: T(ctx.lang, `ما لون ${def(it)}؟`, `What color is the ${it.en}?`), visual: { t: 'emoji', v: it.e }, sv: `مَا لَوْنُ ${itemV(it.id).g}؟`,
      options: build(o(c, true), wrong.map(w => o(w, false))), answer: nm(c, ctx.lang), av: colorV(c.id),
    };
  },

  colorItem(ctx) {
    const lvl = COLOR_LEVELS[ctx.age];
    const colored = ITEMS.filter(i => i.color && lvl.includes(i.color));
    const cid = pick([...new Set(colored.map(i => i.color))].filter(x => !ctx.used.has('ci' + x)));
    if (!cid) return null;
    const c = COLOR[cid];
    const it = pick(colored.filter(i => i.color === cid));
    const wrong = [];
    const usedColors = new Set([cid]);
    const sh = shuffle(colored);
    for (const far of [true, false]) for (const w of sh) {
      if (wrong.length >= ctx.n - 1) break;
      if (!usedColors.has(w.color) && !(far && nearColor(w.color, cid))) { wrong.push(w); usedColors.add(w.color); }
    }
    return {
      key: 'ci' + cid, text: T(ctx.lang, `أي شيء لونه ${c.ar}؟`, `Which one is ${c.en}?`), sv: `أَيُّ شَيْءٍ لَوْنُهُ ${colorV(cid)}؟`,
      options: build(emojiOpt(it, ctx.lang, true), wrong.map(w => emojiOpt(w, ctx.lang, false))), answer: nm(it, ctx.lang), av: itemV(it.id).v,
    };
  },

  colorMix(ctx) {
    const m = pick(COLOR_MIX.filter(x => !ctx.used.has('m' + x.r)));
    if (!m) return null;
    const [a, b, r] = [COLOR[m.a], COLOR[m.b], COLOR[m.r]];
    const wrong = sample(COLORS.filter(c => ![m.a, m.b, m.r].includes(c.id)), ctx.n - 1);
    const o = (cc, ok) => ({ kind: 'color', value: cc.hex, label: nm(cc, ctx.lang), correct: ok, key: cc.id });
    return {
      key: 'm' + m.r,
      text: T(ctx.lang, `ماذا نحصل إذا خلطنا ${a.arDef} مع ${b.arDef}؟`, `What do we get if we mix ${a.en} and ${b.en}?`),
      visual: { t: 'mix', a: a.hex, b: b.hex },
      sv: `مَاذَا نَحْصُلُ عَلَيْهِ إِذَا خَلَطْنَا ${withCase(colorDefV(m.a), 'َ')} مَعَ ${colorDefV(m.b)}؟`,
      options: build(o(r, true), wrong.map(w => o(w, false))), answer: nm(r, ctx.lang), av: colorV(m.r),
      ex: T(ctx.lang, `${a.arDef} مع ${b.arDef} يعطيان ${r.arDef}`, `${a.en} + ${b.en} = ${r.en}`),
      exv: `${withCase(colorDefV(m.a), 'ُ')} مَعَ ${withCase(colorDefV(m.b), 'ِ')} يُعْطِيَانِ: ${colorDefV(m.r)}`,
    };
  },

  colorWord(ctx) {
    const lvl = COLOR_LEVELS[ctx.age];
    const c = COLOR[pick(lvl.filter(x => !ctx.used.has('c' + x)))];
    const wrong = sample(lvl.filter(x => x !== c.id), ctx.n - 1).map(x => COLOR[x]);
    const o = (cc, ok) => ({ kind: 'color', value: cc.hex, label: nm(cc, ctx.lang), correct: ok, key: cc.id });
    return {
      key: 'c' + c.id, text: T(ctx.lang, 'اقرأ اسم اللون ثم اختره', 'Read the color word and pick it'),
      visual: { t: 'word', v: nm(c, ctx.lang) },
      options: build(o(c, true), wrong.map(w => o(w, false))), answer: nm(c, ctx.lang), av: colorV(c.id),
    };
  },

  // ---- الأشكال ----
  shapeFind(ctx) {
    const lvl = SHAPES.filter(s => s.lvl <= ctx.age);
    const s = pick(lvl.filter(x => !ctx.used.has('s' + x.id)));
    const wrong = sample(lvl.filter(x => x.id !== s.id), ctx.n - 1);
    const cols = shuffle(SHAPE_COLORS);
    const o = (sh, ok, i) => ({ kind: 'shape', value: sh.id, color: cols[i % cols.length], label: nm(sh, ctx.lang), correct: ok, key: sh.id });
    return {
      key: 's' + s.id, text: T(ctx.lang, `أين ${s.arDef}؟`, `Find the ${s.en}`), sv: `أَيْنَ ${shapeDefV(s.id)}؟`,
      options: build(o(s, true, 0), wrong.map((w, i) => o(w, false, i + 1))), answer: nm(s, ctx.lang), av: shapeV(s.id),
    };
  },

  shapeColor(ctx) {
    const lvl = SHAPES.filter(s => s.lvl <= ctx.age);
    const cl = COLORS.filter(c => ['red', 'blue', 'yellow', 'green'].includes(c.id));
    const s = pick(lvl), c = pick(cl);
    if (ctx.used.has('sc' + s.id + c.id)) return null;
    const opts = [{ kind: 'shape', value: s.id, color: c.hex, label: T(ctx.lang, s.ar + ' ' + c.ar, c.en + ' ' + s.en), correct: true, key: 'ok' }];
    // نفس الشكل بلون آخر + أشكال أخرى بنفس اللون
    const other = cl.filter(x => x.id !== c.id);
    const shapesOther = lvl.filter(x => x.id !== s.id);
    const cand = shuffle([
      ...other.map(x => ({ kind: 'shape', value: s.id, color: x.hex, label: '', correct: false, key: s.id + x.id })),
      ...shapesOther.map(x => ({ kind: 'shape', value: x.id, color: c.hex, label: '', correct: false, key: x.id + c.id })),
    ]).slice(0, ctx.n - 1);
    const sName = ctx.lang === 'ar' ? s.arDef + ' ' + (s.id === 'circle' || s.id === 'star' ? femColor(c.id) : c.arDef) : `the ${c.en} ${s.en}`;
    const scV = `${withCase(shapeDefV(s.id), 'ُ')} ${s.id === 'circle' || s.id === 'star' ? colorFemDefV(c.id) : colorDefV(c.id)}`;
    return {
      key: 'sc' + s.id + c.id, text: T(ctx.lang, `أين ${sName}؟`, `Find ${sName}`),
      sv: `أَيْنَ ${scV}؟`,
      options: shuffle([...opts, ...cand]), answer: T(ctx.lang, sName, sName), av: scV,
    };
  },

  shapeName(ctx) {
    const lvl = SHAPES.filter(s => s.lvl <= ctx.age);
    const s = pick(lvl.filter(x => !ctx.used.has('s' + x.id)));
    const wrong = sample(lvl.filter(x => x.id !== s.id), ctx.n - 1);
    const o = (sh, ok) => ({ kind: 'text', value: nm(sh, ctx.lang), label: nm(sh, ctx.lang), correct: ok, key: sh.id });
    return {
      key: 's' + s.id, text: T(ctx.lang, 'ما اسم هذا الشكل؟', 'What is this shape called?'),
      visual: { t: 'shape', id: s.id, color: pick(SHAPE_COLORS) },
      options: build(o(s, true), wrong.map(w => o(w, false))), answer: nm(s, ctx.lang), av: shapeV(s.id),
    };
  },

  shapeSides(ctx) {
    const s = pick(SHAPES.filter(x => x.sides > 0 && x.lvl <= ctx.age && !ctx.used.has('sd' + x.id)));
    if (!s) return null;
    const wrong = sample([3, 4, 5, 6].filter(x => x !== s.sides), Math.min(3, ctx.n - 1));
    return {
      key: 'sd' + s.id, text: T(ctx.lang, 'كم ضلعاً لهذا الشكل؟', 'How many sides does this shape have?'),
      visual: { t: 'shape', id: s.id, color: pick(SHAPE_COLORS) },
      options: build(numOpt(s.sides, ctx.lang, true), wrong.map(w => numOpt(w, ctx.lang, false))), answer: numWord(s.sides, ctx.lang), av: NUM_V[s.sides],
      ex: T(ctx.lang, 'نعدّ الأضلاع: ', "Let's count the sides: ") + Array.from({ length: s.sides }, (_, i) => i + 1).join(T(ctx.lang, '، ', ', ')),
      exv: 'نَعُدُّ الأَضْلَاعَ: ' + Array.from({ length: s.sides }, (_, i) => NUM_V[i + 1]).join('، '),
    };
  },

  shapeObject(ctx) {
    const pool = SHAPE_OBJECTS.filter(o => SHAPE[o.shape].lvl <= ctx.age && !ctx.used.has('so' + o.e));
    const ob = pick(pool);
    if (!ob) return null;
    const s = SHAPE[ob.shape];
    const wrong = sample(SHAPES.filter(x => x.lvl <= ctx.age && x.id !== s.id && !(s.id === 'rectangle' && x.id === 'square') && !(s.id === 'square' && x.id === 'rectangle') && !(s.id === 'circle' && x.id === 'oval') && !(s.id === 'oval' && x.id === 'circle')), ctx.n - 1);
    const cols = shuffle(SHAPE_COLORS);
    const o = (sh, ok, i) => ({ kind: 'shape', value: sh.id, color: cols[i], label: nm(sh, ctx.lang), correct: ok, key: sh.id });
    return {
      key: 'so' + ob.e, text: T(ctx.lang, 'ما شكل هذا الشيء؟', 'What shape is this?'), visual: { t: 'emoji', v: ob.e },
      options: build(o(s, true, 0), wrong.map((w, i) => o(w, false, i + 1))), answer: nm(s, ctx.lang), av: shapeV(s.id),
    };
  },

  // ---- الأرقام ----
  count(ctx) {
    const max = [[3, 5, 5], [6, 8, 10], [10, 15, 20]][ctx.age][ctx.stage] || 5;
    const n = 1 + rnd(max);
    if (ctx.used.has('cnt' + n)) return null;
    const e = pick(COUNT_EMOJIS);
    const wrong = nearNumbers(n, ctx.n - 1, 1, Math.max(max, 4));
    return {
      key: 'cnt' + n, text: T(ctx.lang, 'عُدّ معي! كم عددها؟', 'Let\'s count! How many?'),
      visual: { t: 'emojis', v: Array(n).fill(e) },
      options: build(numOpt(n, ctx.lang, true), wrong.map(w => numOpt(w, ctx.lang, false))), answer: numWord(n, ctx.lang), av: NUM_V[n],
    };
  },

  findNumber(ctx) {
    const max = [[5, 10, 20], [50], [100]][ctx.x][ctx.x ? 0 : ctx.age];
    const n = rnd(max) + 1;
    if (ctx.used.has('fn' + n)) return null;
    const wrong = sample(Array.from({ length: max + 1 }, (_, i) => i).filter(x => x !== n && x > 0), ctx.n - 1);
    return {
      key: 'fn' + n, text: T(ctx.lang, `أين الرقم ${numWord(n, 'ar')}؟`, `Find the number ${numWord(n, 'en')}`), sv: `أَيْنَ الرَّقْمُ ${NUM_V[n]}؟`,
      options: build(numOpt(n, ctx.lang, true), wrong.map(w => numOpt(w, ctx.lang, false))), answer: numWord(n, ctx.lang), av: NUM_V[n],
    };
  },

  more(ctx) {
    const max = ctx.age === 0 ? 5 : 9;
    const nums = sample(Array.from({ length: max }, (_, i) => i + 1), ctx.n);
    const top = Math.max(...nums);
    const e = pick(COUNT_EMOJIS);
    return {
      key: 'more' + nums.join(), text: T(ctx.lang, 'أين المجموعة الأكثر؟', 'Which group has more?'),
      options: shuffle(nums.map(k => ({ kind: 'group', value: e, count: k, label: numWord(k, ctx.lang), correct: k === top, key: 'g' + k }))),
      answer: numWord(top, ctx.lang), av: NUM_V[top],
    };
  },

  bigger(ctx) {
    const max = [[5, 10, 20], [50], [100]][ctx.x][ctx.x ? 0 : ctx.age];
    // في المستويات الأصعب: أعداد متقاربة
    const lo = ctx.x ? rnd(max - 12) + 1 : 1;
    const nums = sample(Array.from({ length: ctx.x ? 12 : max }, (_, i) => i + lo), ctx.n);
    const small = ctx.age >= 2 && Math.random() < 0.4;
    const target = small ? Math.min(...nums) : Math.max(...nums);
    return {
      key: 'big' + nums.join(),
      text: small ? T(ctx.lang, 'أي رقم هو الأصغر؟', 'Which number is the smallest?') : T(ctx.lang, 'أي رقم هو الأكبر؟', 'Which number is the biggest?'),
      options: shuffle(nums.map(k => numOpt(k, ctx.lang, k === target))), answer: numWord(target, ctx.lang), av: NUM_V[target],
    };
  },

  matchGroup(ctx) {
    const n = 1 + rnd(8);
    if (ctx.used.has('mg' + n)) return null;
    const e = pick(COUNT_EMOJIS);
    const wrong = nearNumbers(n, ctx.n - 1, 1, 9);
    return {
      key: 'mg' + n, text: T(ctx.lang, 'أي مجموعة عددها مثل هذا الرقم؟', 'Which group matches this number?'),
      visual: { t: 'number', v: n },
      options: shuffle([n, ...wrong].map(k => ({ kind: 'group', value: e, count: k, label: numWord(k, ctx.lang), correct: k === n, key: 'g' + k }))),
      answer: numWord(n, ctx.lang), av: NUM_V[n],
    };
  },

  add(ctx) {
    const top = [20, 50, 100][ctx.x];
    const lim = ctx.x ? top - 10 : ctx.age <= 1 ? 6 : 12;
    const a = 1 + rnd(lim), b = 1 + rnd(Math.min(lim, top - a));
    const s = a + b;
    if (ctx.used.has('add' + a + b)) return null;
    const wrong = nearNumbers(s, ctx.n - 1, 1, top);
    const visual = ctx.age <= 1 && !ctx.x
      ? { t: 'eq', a, b, op: '+', e: pick(COUNT_EMOJIS) }
      : { t: 'eq', a, b, op: '+' };
    return {
      key: 'add' + a + b, text: T(ctx.lang, 'كم المجموع؟', 'How many altogether?'),
      say: T(ctx.lang, `${a} زائد ${b} يساوي كم؟`, `What is ${a} plus ${b}?`),
      visual, options: build(numOpt(s, ctx.lang, true), wrong.map(w => numOpt(w, ctx.lang, false))),
      answer: T(ctx.lang, `${a} زائد ${b} يساوي ${s}`, `${a} plus ${b} equals ${s}`),
      sv: `${NUM_V[a]} زَائِدْ ${NUM_V[b]}، يُسَاوِي كَمْ؟`, av: `${NUM_V[a]} زَائِدْ ${NUM_V[b]}، يُسَاوِي ${numAcc(s)}`,
    };
  },

  sub(ctx) {
    const a = 3 + rnd([13, 45, 95][ctx.x]), b = 1 + rnd(a - 1);
    const r = a - b;
    if (ctx.used.has('sub' + a + b)) return null;
    const wrong = nearNumbers(r, ctx.n - 1, 0, [20, 50, 100][ctx.x]);
    return {
      key: 'sub' + a + b, text: T(ctx.lang, 'كم يبقى؟', 'What is left?'),
      say: T(ctx.lang, `${a} ناقص ${b} يساوي كم؟`, `What is ${a} minus ${b}?`),
      visual: { t: 'eq', a, b, op: '−' }, options: build(numOpt(r, ctx.lang, true), wrong.map(w => numOpt(w, ctx.lang, false))),
      answer: T(ctx.lang, `${a} ناقص ${b} يساوي ${r}`, `${a} minus ${b} equals ${r}`),
      sv: `${NUM_V[a]} نَاقِصْ ${NUM_V[b]}، يُسَاوِي كَمْ؟`, av: `${NUM_V[a]} نَاقِصْ ${NUM_V[b]}، يُسَاوِي ${numAcc(r)}`,
    };
  },

  after(ctx) {
    const before = Math.random() < 0.4;
    const top = [20, 50, 100][ctx.x];
    const n = before ? 1 + rnd(top - 1) : rnd(top - 1);
    const r = before ? n - 1 : n + 1;
    if (ctx.used.has('af' + n + before)) return null;
    const wrong = nearNumbers(r, ctx.n - 1, 0, top).filter(x => x !== n);
    while (wrong.length < ctx.n - 1) { const x = rnd(top + 1); if (x !== r && x !== n && !wrong.includes(x)) wrong.push(x); }
    return {
      key: 'af' + n + before,
      text: before ? T(ctx.lang, 'ما الرقم الذي يأتي قبل هذا الرقم؟', 'Which number comes before this one?') : T(ctx.lang, 'ما الرقم الذي يأتي بعد هذا الرقم؟', 'Which number comes after this one?'),
      say: before ? T(ctx.lang, `ما الرقم الذي يأتي قبل ${n}؟`, `Which number comes before ${n}?`) : T(ctx.lang, `ما الرقم الذي يأتي بعد ${n}؟`, `Which number comes after ${n}?`),
      visual: { t: 'number', v: n },
      sv: n > 20 ? `هَذَا الرَّقْمُ ${NUM_V[n]}، مَا الرَّقْمُ الَّذِي يَأْتِي ${before ? 'قَبْلَهُ' : 'بَعْدَهُ'}؟` : `مَا الرَّقْمُ الَّذِي يَأْتِي ${before ? 'قَبْلَ' : 'بَعْدَ'} ${NUM_V[n]}؟`,
      options: build(numOpt(r, ctx.lang, true), wrong.map(w => numOpt(w, ctx.lang, false))), answer: numWord(r, ctx.lang), av: NUM_V[r],
    };
  },

  // ---- أسئلة متقدمة (تحتاج قراءة أو تفكيراً) ----
  // اختيار الكتابة الصحيحة لاسم الصورة
  spell(ctx, { cats }) {
    const ok = (i) => (ctx.lang === 'ar' ? !i.ar.includes(' ') && i.ar.length >= (ctx.x >= 2 ? 4 : 3) : /^[a-z]{3,9}$/.test(i.en));
    const pool = itemsIn(cats).filter(i => ok(i) && !ctx.used.has('sp' + i.id));
    if (!pool.length) return null;
    const it = pick(pool);
    const w = nm(it, ctx.lang);
    const wrong = [...misspell(w, ctx.lang, ctx.n - 1, ctx.x >= 2)];
    if (wrong.length < Math.min(2, ctx.n - 1)) return null;
    const o = (v, c) => ({ kind: 'text', value: v, label: v, correct: c, key: v });
    return {
      key: 'sp' + it.id, text: T(ctx.lang, 'اختر الكتابة الصحيحة', 'Pick the correct spelling'), sv: 'اخْتَرِ الكِتَابَةَ الصَّحِيحَةْ',
      visual: { t: 'emoji', v: it.e }, options: build(o(w, true), wrong.map(x => o(x, false))), answer: w, av: ctx.lang === 'ar' ? itemV(it.id).v : w,
    };
  },

// ألوان متقاربة لا تُوضع معاً حتى لا يلتبس الأمر على الطفل
  // أي واحد لونه مختلف؟
  oddColor(ctx, { fixed } = {}) {
    // fixed: أسماء مكتوبة بلا صور — نكتفي بأشياء لونها ثابت (القميص والقبعة قد تكون بأي لون)
    const colored = fixed ? RECALL.map(id => ITEM[id]).filter(i => i && i.color) : ITEMS.filter(i => i.color && !i.amb);
    const byC = {}; for (const i of colored) (byC[i.color] ||= []).push(i);
    const cs = Object.keys(byC).filter(c => byC[c].length >= ctx.n - 1);
    const c = pick(cs);
    if (!c) return null;
    const odd = pick(colored.filter(i => i.color !== c && !nearColor(i.color, c) && !ctx.used.has('oc' + i.id)));
    if (!odd) return null;
    const same = sample(byC[c], ctx.n - 1);
    const C = COLOR[c], O = COLOR[odd.color];
    return {
      key: 'oc' + odd.id, text: T(ctx.lang, 'أي واحد لونه مختلف عن الباقي؟', 'Which one is a different color?'), sv: 'أَيُّ وَاحِدٍ لَوْنُهُ مُخْتَلِفٌ عَنِ البَاقِي؟',
      options: build(emojiOpt(odd, ctx.lang, true), same.map(w => emojiOpt(w, ctx.lang, false))),
      answer: nm(odd, ctx.lang), av: itemV(odd.id).v,
      ex: T(ctx.lang, `لون ${def(odd)} ${O.ar}، ولون الباقي ${C.ar}`, `The ${odd.en} is ${O.en}; the rest are ${C.en}.`),
      exv: `لَوْنُ ${withCase(itemV(odd.id).g, 'ِ')} ${withCase(colorV(odd.color), colorV(odd.color).endsWith('ّ') ? 'ٌ' : 'ُ')}، وَلَوْنُ البَاقِي ${colorV(c)}`,
    };
  },

  // كم شيئاً لونه كذا؟
  colorCount(ctx) {
    const colored = ITEMS.filter(i => i.color && !i.amb);
    const c = pick([...new Set(colored.map(i => i.color))].filter(x => colored.filter(i => i.color === x).length >= 3));
    const n = 1 + rnd(Math.min(5, colored.filter(i => i.color === c).length));
    if (ctx.used.has('cc' + c + n)) return null;
    const yes = sample(colored.filter(i => i.color === c), n);
    const no = sample(colored.filter(i => i.color !== c && !nearColor(i.color, c)), 3 + rnd(3));
    const wrong = nearNumbers(n, ctx.n - 1, 0, 9);
    return {
      key: 'cc' + c + n, text: T(ctx.lang, `كم شيئاً لونه ${COLOR[c].ar}؟`, `How many things are ${COLOR[c].en}?`), sv: `كَمْ شَيْئًا لَوْنُهُ ${colorV(c)}؟`,
      visual: { t: 'emojis', v: shuffle([...yes, ...no]).map(i => i.e) },
      options: build(numOpt(n, ctx.lang, true), wrong.map(w => numOpt(w, ctx.lang, false))), answer: numWord(n, ctx.lang), av: NUM_V[n],
      ex: T(ctx.lang, `نعدّ: ${yes.map(i => i.ar).join('، ')} = ${n}`, `Count: ${yes.map(i => i.en).join(', ')} = ${n}`),
      exv: `نَعُدُّ: ${yes.map(i => itemV(i.id).v).join('، ')}: ${NUM_V[n]}`,
    };
  },

  // ---- لغة للمستوى الصعب ----
  // أي كلمة مختلفة عن الباقي؟ — كلمات مكتوبة بلا صور
  oddWord(ctx, { groups }) {
    if ((ctx.ow = (ctx.ow || 0) + 1) > 3) return null;
    const q = G.oddOne(ctx, { groups });
    if (!q) return null;
    q.key = 'ow:' + q.key;
    q.options = q.options.map(o => ({ kind: 'text', value: o.label, label: o.label, correct: o.correct, key: o.key }));
    q.text = T(ctx.lang, 'أي كلمة مختلفة عن الباقي؟', 'Which word does not belong?');
    q.sv = 'أَيُّ كَلِمَةٍ مُخْتَلِفَةٌ عَنِ البَاقِي؟';
    return q;
  },

  // الترتيب الهجائي: أي كلمة تأتي أولاً / أخيراً؟
  alphaFirst(ctx, { cats }) {
    if ((ctx.af = (ctx.af || 0) + 1) > 2) return null; // سؤالان على الأكثر في المرحلة
    const ar = ctx.lang === 'ar';
    const first = (i) => (ar ? arFirstLetter(i.ar) : i.en[0].toLowerCase());
    const idx = (c) => (ar ? AR_LETTERS.findIndex(l => l[0] === c) : c.charCodeAt(0));
    const pool = shuffle(itemsIn(cats).length >= 12 ? itemsIn(cats) : ITEMS).filter(i => first(i) && !(ar && i.ar.startsWith('ال')));
    const picked = [], seen = new Set();
    for (const i of pool) { if (picked.length >= Math.min(5, ctx.n)) break; if (!seen.has(first(i))) { seen.add(first(i)); picked.push(i); } }
    if (picked.length < 3) return null;
    const last = Math.random() < 0.4;
    const sorted = picked.slice().sort((a, b) => idx(first(a)) - idx(first(b)));
    const ans = last ? sorted[sorted.length - 1] : sorted[0];
    const key = 'ab' + sorted.map(i => i.id).join('') + last;
    if (ctx.used.has(key)) return null;
    const t = (x, c) => ({ kind: 'text', value: nm(x, ctx.lang), label: nm(x, ctx.lang), correct: c, key: x.id });
    return {
      key, text: T(ctx.lang, `أي كلمة تأتي ${last ? 'أخيراً' : 'أولاً'} في ترتيب الحروف الهجائية؟`, `Which word comes ${last ? 'last' : 'first'} in alphabetical order?`),
      sv: `أَيُّ كَلِمَةٍ تَأْتِي ${last ? 'أَخِيرًا' : 'أَوَّلًا'} فِي تَرْتِيبِ الحُرُوفِ الهِجَائِيَّةْ؟`,
      options: build(t(ans, true), picked.filter(x => x !== ans).map(x => t(x, false))), answer: nm(ans, ctx.lang), av: ar ? itemV(ans.id).v : ans.en,
      ex: T(ctx.lang, `الترتيب: ${sorted.map(i => i.ar).join('، ')}`, `Order: ${sorted.map(i => i.en).join(', ')}`),
      exv: `التَّرْتِيبْ: ${sorted.map(i => itemV(i.id).v).join('، ')}`,
    };
  },

  // ---- أشكال للمستوى الأعلى ----
  // كم ضلعاً في «مثلثين وشكل سداسي»؟ — بالأسماء فقط بلا رسم: تذكّر عدد الأضلاع ثم الجمع
  sidesByName(ctx) {
    const ids = shuffle(Object.keys(SH_NUM)).slice(0, 2);
    const parts = ids.map(id => ({ s: SHAPE[id], k: 1 + rnd(2) }));
    if (parts.every(p => p.k === 1) && Math.random() < 0.7) parts[rnd(2)].k = 2;
    const sum = parts.reduce((a, p) => a + p.k * p.s.sides, 0);
    const key = 'sn' + parts.map(p => p.s.id + p.k).sort().join('');
    if (ctx.used.has(key)) return null;
    const txt = parts.map(p => SH_NUM[p.s.id].t[p.k - 1]).join(' و');
    const voc = parts.map((p, i) => SH_NUM[p.s.id].v[p.k - 1][i === parts.length - 1 ? 1 : 0]).join(' وَ');
    const terms = parts.flatMap(p => Array(p.k).fill(p.s.sides));
    return {
      key, text: T(ctx.lang, `كم ضلعاً في ${txt}؟`, `How many sides do ${parts.map(p => p.k + ' ' + p.s.en + (p.k > 1 ? 's' : '')).join(' and ')} have altogether?`),
      sv: `كَمْ ضِلْعًا فِي ${voc}؟`,
      options: build(numOpt(sum, ctx.lang, true), nearNumbers(sum, ctx.n - 1, 4, 24).map(w => numOpt(w, ctx.lang, false))), answer: numWord(sum, ctx.lang), av: NUM_V[sum],
      ex: `${terms.join(' + ')} = ${sum}`,
      exv: `${terms.map(x => NUM_V[x]).join(' زَائِدْ ')}، يُسَاوِي ${numAcc(sum)}`,
    };
  },

  // أي شكل له ٣ / ٥ / ٦ أضلاع؟ — الخيارات رسوم بلا أسماء
  shapeBySides(ctx) {
    const k = pick([5, 6].filter(x => !ctx.used.has('bs' + x)));
    if (!k) return null;
    const s = SHAPES.find(x => x.sides === k);
    const wrong = sample(SHAPES.filter(x => x.sides !== k && x.id !== 'star'), ctx.n - 1);
    const cols = shuffle(SHAPE_COLORS);
    const o = (sh, ok, i) => ({ kind: 'shape', value: sh.id, color: cols[i % cols.length], label: nm(sh, ctx.lang), correct: ok, key: sh.id });
    return {
      key: 'bs' + k, text: T(ctx.lang, `أي شكل له ${['', '', '', 'ثلاثة', '', 'خمسة', 'ستة'][k]} أضلاع؟`, `Which shape has ${k} sides?`),
      sv: `أَيُّ شَكْلٍ لَهُ ${SIDES_V[k]}؟`,
      options: build(o(s, true, 0), wrong.map((w, i) => o(w, false, i + 1))), answer: nm(s, ctx.lang), av: shapeV(s.id),
    };
  },

  // مجموع أضلاع شكلين أو ثلاثة
  sidesSum(ctx) {
    const pool = SHAPES.filter(x => x.sides > 0 && x.id !== 'diamond');
    const parts = Array.from({ length: ctx.x >= 2 && Math.random() < 0.5 ? 3 : 2 }, () => pick(pool));
    const sum = parts.reduce((a, x) => a + x.sides, 0);
    const key = 'ss' + parts.map(x => x.id).sort().join('');
    if (ctx.used.has(key)) return null;
    const cols = shuffle(SHAPE_COLORS);
    return {
      key, text: T(ctx.lang, 'كم ضلعاً في هذه الأشكال معاً؟', 'How many sides do these shapes have altogether?'), sv: 'كَمْ ضِلْعًا فِي هَذِهِ الأَشْكَالِ مَعًا؟',
      visual: { t: 'shapes', sum: 1, v: parts.map((x, i) => ({ id: x.id, color: cols[i] })) },
      options: build(numOpt(sum, ctx.lang, true), nearNumbers(sum, ctx.n - 1, 4, 20).map(w => numOpt(w, ctx.lang, false))), answer: numWord(sum, ctx.lang), av: NUM_V[sum],
      ex: `${parts.map(x => x.sides).join(' + ')} = ${sum}`,
      exv: `${parts.map(x => NUM_V[x.sides]).join(' زَائِدْ ')}، يُسَاوِي ${numAcc(sum)}`,
    };
  },

  // كم مثلثاً في الصورة؟ — في المستوى الأعلى: شكل ولون معاً، أو «كم شكلاً له أربعة أضلاع؟»
  shapeCount(ctx) {
    const mode = ctx.x >= 2 ? pick(['color', 'four', 'four']) : 'plain';
    if (mode === 'four') {
      const four = ['square', 'rectangle', 'diamond'], rest = ['triangle', 'circle', 'pentagon', 'hexagon', 'star', 'heart', 'oval'];
      const n = 2 + rnd(5);
      if (ctx.used.has('s4' + n)) return null;
      const items = shuffle([...Array.from({ length: n }, () => pick(four)), ...Array.from({ length: 10 - n }, () => pick(rest))]).map(id => ({ id, color: pick(SHAPE_COLORS) }));
      return {
        key: 's4' + n, text: T(ctx.lang, 'كم شكلاً له أربعة أضلاع؟', 'How many shapes have four sides?'), sv: 'كَمْ شَكْلًا لَهُ أَرْبَعَةُ أَضْلَاعْ؟',
        visual: { t: 'shapes', v: items },
        options: build(numOpt(n, ctx.lang, true), nearNumbers(n, ctx.n - 1, 0, 10).map(w => numOpt(w, ctx.lang, false))), answer: numWord(n, ctx.lang), av: NUM_V[n],
        ex: T(ctx.lang, `المربع والمستطيل والمعيّن لكلٍّ منها أربعة أضلاع: عددها ${n}`, `Squares, rectangles and diamonds have four sides: ${n}`),
        exv: `المُرَبَّعُ وَالمُسْتَطِيلُ وَالمُعَيَّنُ، لِكُلٍّ مِنْهَا أَرْبَعَةُ أَضْلَاعْ: عَدَدُهَا ${NUM_V[n]}`,
      };
    }
    const set = ['circle', 'triangle', 'square', 'star', 'heart', 'hexagon'];
    const t = pick(set);
    const n = 1 + rnd(mode === 'color' ? 4 : 5);
    if (mode === 'color') {
      const cs = ['red', 'blue', 'yellow', 'green'], c = pick(cs);
      if (ctx.used.has('sk' + t + c + n)) return null;
      const hex = (id) => COLOR[id].hex;
      // مشتّتات: الشكل نفسه بألوان أخرى + أشكال أخرى باللون نفسه
      const dis = [...Array.from({ length: 3 }, () => ({ id: t, color: hex(pick(cs.filter(x => x !== c))) })),
        ...Array.from({ length: 3 }, () => ({ id: pick(set.filter(x => x !== t)), color: hex(c) })),
        ...Array.from({ length: Math.max(1, 5 - n) }, () => ({ id: pick(set.filter(x => x !== t)), color: hex(pick(cs.filter(x => x !== c))) }))];
      const items = shuffle([...Array.from({ length: n }, () => ({ id: t, color: hex(c) })), ...dis]);
      const fem = t === 'circle' || t === 'star';
      const adj = fem ? { red: ['حمراء', 'حَمْرَاءَ'], blue: ['زرقاء', 'زَرْقَاءَ'], yellow: ['صفراء', 'صَفْرَاءَ'], green: ['خضراء', 'خَضْرَاءَ'] }[c]
        : { red: ['أحمر', 'أَحْمَرَ'], blue: ['أزرق', 'أَزْرَقَ'], yellow: ['أصفر', 'أَصْفَرَ'], green: ['أخضر', 'أَخْضَرَ'] }[c];
      return {
        key: 'sk' + t + c + n, text: T(ctx.lang, `كم ${SH_ACC[t][0]} ${adj[0]} في الصورة؟`, `How many ${c} ${SHAPE[t].en}s are there?`), sv: `كَمْ ${SH_ACC[t][1]} ${adj[1]} فِي الصُّورَةْ؟`,
        visual: { t: 'shapes', v: items },
        options: build(numOpt(n, ctx.lang, true), nearNumbers(n, ctx.n - 1, 0, 9).map(w => numOpt(w, ctx.lang, false))), answer: numWord(n, ctx.lang), av: NUM_V[n],
      };
    }
    if (ctx.used.has('sh' + t + n)) return null;
    const others = Array.from({ length: Math.max(3, 9 - n) }, () => pick(set.filter(x => x !== t)));
    const items = shuffle([...Array(n).fill(t), ...others]).map(id => ({ id, color: pick(SHAPE_COLORS) }));
    return {
      key: 'sh' + t + n, text: T(ctx.lang, `كم ${SH_ACC[t][0]} في الصورة؟`, `How many ${SHAPE[t].en}s are there?`), sv: `كَمْ ${SH_ACC[t][1]} فِي الصُّورَةْ؟`,
      visual: { t: 'shapes', v: items },
      options: build(numOpt(n, ctx.lang, true), nearNumbers(n, ctx.n - 1, 0, 9).map(w => numOpt(w, ctx.lang, false))), answer: numWord(n, ctx.lang), av: NUM_V[n],
    };
  },

  // معلومات عن الأشكال
  shapeFact(ctx) {
    const f = pick(SHAPE_FACTS.filter(x => !ctx.used.has('sf' + x.id)));
    if (!f) return null;
    const s = SHAPE[f.a];
    const wrong = sample(SHAPES.filter(x => x.id !== f.a && !(f.not || []).includes(x.id)), ctx.n - 1);
    const cols = shuffle(SHAPE_COLORS);
    const o = (sh, ok, i) => ({ kind: 'shape', value: sh.id, color: cols[i % cols.length], label: nm(sh, ctx.lang), correct: ok, key: sh.id });
    return {
      key: 'sf' + f.id, text: T(ctx.lang, f.ar, f.en), sv: f.sv,
      options: build(o(s, true, 0), wrong.map((w, i) => o(w, false, i + 1))), answer: nm(s, ctx.lang), av: shapeV(s.id),
      ...(f.ex ? { ex: T(ctx.lang, f.ex[0], f.ex[1]), exv: f.exv } : {}),
    };
  },

  // ---- أسئلة ألوان للمستوى الأعلى: تحتاج تذكّراً أو قراءة أو تفكيراً ----
  // ما لون الشيء؟ بلا صورة — من الذاكرة
  colorRecall(ctx) {
    // أشياء لونها ثابت فقط (السيارة والبالون والقميص... ألوانها كثيرة فلا تصلح بلا صورة)
    const pool = RECALL.map(id => ITEM[id]).filter(i => i && i.color && !ctx.used.has('cr' + i.id));
    const it = pick(pool);
    if (!it) return null;
    const c = COLOR[it.color];
    const wrong = sample(COLORS.filter(x => x.id !== c.id && !nearColor(x.id, c.id)), ctx.n - 1);
    return {
      key: 'cr' + it.id, text: T(ctx.lang, `ما لون ${def(it)}؟`, `What color is the ${it.en}?`), sv: `مَا لَوْنُ ${itemV(it.id).g}؟`,
      visual: { t: 'word', v: nm(it, ctx.lang) },
      options: build(colOpt(c, ctx.lang, true), wrong.map(w => colOpt(w, ctx.lang, false))), answer: nm(c, ctx.lang), av: colorV(c.id),
    };
  },

  // أي كلمة لونها مختلف؟ — أسماء مكتوبة بلا صور
  oddColorWords(ctx) {
    const q = G.oddColor(ctx, { fixed: true });
    if (!q) return null;
    q.key = 'ow' + q.key.slice(2);
    q.options = q.options.map(o => ({ kind: 'text', value: o.label, label: o.label, correct: o.correct, key: o.key }));
    q.text = T(ctx.lang, 'أي كلمة لون صاحبها مختلف عن الباقي؟', 'Which word names a thing of a different color?');
    q.sv = 'أَيُّ كَلِمَةٍ لَوْنُ صَاحِبِهَا مُخْتَلِفٌ عَنِ البَاقِي؟';
    return q;
  },

  // الخلط بالعكس: الأحمر + ؟ = البرتقالي
  colorMixRev(ctx) {
    const m = pick(COLOR_MIX.filter(x => !ctx.used.has('mr' + x.r)));
    if (!m) return null;
    const [a, b, r] = Math.random() < 0.5 ? [m.a, m.b, m.r] : [m.b, m.a, m.r];
    const A = COLOR[a], B = COLOR[b], Rc = COLOR[r];
    const wrong = sample(COLORS.filter(c => ![a, b, r].includes(c.id)), ctx.n - 1);
    return {
      key: 'mr' + m.r,
      text: T(ctx.lang, `نخلط ${A.arDef} مع أي لون لنحصل على ${Rc.arDef}؟`, `Mix ${A.en} with which color to get ${Rc.en}?`),
      sv: `نَخْلِطُ ${withCase(colorDefV(a), 'َ')} مَعَ أَيِّ لَوْنٍ، لِنَحْصُلَ عَلَى ${colorDefV(r)}؟`,
      visual: { t: 'mixr', a: A.hex, r: Rc.hex },
      options: build(colOpt(B, ctx.lang, true), wrong.map(w => colOpt(w, ctx.lang, false))), answer: nm(B, ctx.lang), av: colorV(b),
      ex: T(ctx.lang, `${A.arDef} مع ${B.arDef} يعطيان ${Rc.arDef}`, `${A.en} + ${B.en} = ${Rc.en}`),
      exv: `${withCase(colorDefV(a), 'ُ')} مَعَ ${withCase(colorDefV(b), 'ِ')} يُعْطِيَانِ: ${colorDefV(r)}`,
    };
  },

  // ترتيب ألوان قوس المطر
  rainbow(ctx) {
    const after = Math.random() < 0.6;
    const i = after ? rnd(RAINBOW.length - 1) : 1 + rnd(RAINBOW.length - 1);
    const c = RAINBOW[i], r = RAINBOW[after ? i + 1 : i - 1];
    if (ctx.used.has('rb' + c + after)) return null;
    const wrong = sample(COLORS.filter(x => x.id !== r && x.id !== c && (RAINBOW.includes(x.id) || Math.random() < 0.3)), ctx.n - 1);
    return {
      key: 'rb' + c + after,
      text: T(ctx.lang, `ما اللون الذي يأتي ${after ? 'بعد' : 'قبل'} ${COLOR[c].arDef} في قوس المطر؟`, `In a rainbow, which color comes ${after ? 'after' : 'before'} ${COLOR[c].en}?`),
      sv: `مَا اللَّوْنُ الَّذِي يَأْتِي ${after ? 'بَعْدَ' : 'قَبْلَ'} ${withCase(colorDefV(c), 'ِ')} فِي قَوْسِ المَطَرْ؟`,
      visual: { t: 'emoji', v: '🌈' },
      options: build(colOpt(COLOR[r], ctx.lang, true), wrong.map(w => colOpt(w, ctx.lang, false))), answer: nm(COLOR[r], ctx.lang), av: colorV(r),
      ex: T(ctx.lang, `ألوان قوس المطر بالترتيب: ${RAINBOW.map(x => COLOR[x].ar).join('، ')}`, `Rainbow order: ${RAINBOW.map(x => COLOR[x].en).join(', ')}`),
      exv: `أَلْوَانُ قَوْسِ المَطَرِ بِالتَّرْتِيبْ: ${RAINBOW.map(colorV).join('، ')}`,
    };
  },

  // كم شيئاً لونه كذا أو كذا؟ — عدّ لونين معاً بين صور كثيرة
  colorCount2(ctx) {
    const colored = ITEMS.filter(i => i.color && !i.amb);
    const cs = [...new Set(colored.map(i => i.color))].filter(x => colored.filter(i => i.color === x).length >= 2);
    const c1 = pick(cs), c2 = pick(cs.filter(x => x !== c1 && !nearColor(x, c1)));
    if (!c2) return null;
    const n1 = 1 + rnd(Math.min(3, colored.filter(i => i.color === c1).length)), n2 = 1 + rnd(Math.min(3, colored.filter(i => i.color === c2).length));
    const n = n1 + n2;
    if (ctx.used.has('c2' + c1 + c2 + n)) return null;
    const yes = [...sample(colored.filter(i => i.color === c1), n1), ...sample(colored.filter(i => i.color === c2), n2)];
    const no = sample(colored.filter(i => ![c1, c2].includes(i.color) && !nearColor(i.color, c1) && !nearColor(i.color, c2)), Math.max(2, 9 - n));
    const nom = (w) => withCase(w, w.endsWith('ّ') ? 'ٌ' : 'ُ');
    return {
      key: 'c2' + c1 + c2 + n,
      text: T(ctx.lang, `كم شيئاً لونه ${COLOR[c1].ar} أو ${COLOR[c2].ar}؟`, `How many things are ${COLOR[c1].en} or ${COLOR[c2].en}?`),
      sv: `كَمْ شَيْئًا لَوْنُهُ ${nom(colorV(c1))} أَوْ ${colorV(c2)}؟`,
      visual: { t: 'emojis', v: shuffle([...yes, ...no]).map(i => i.e) },
      options: build(numOpt(n, ctx.lang, true), nearNumbers(n, ctx.n - 1, 0, 10).map(w => numOpt(w, ctx.lang, false))), answer: numWord(n, ctx.lang), av: NUM_V[n],
      ex: T(ctx.lang, `نعدّ: ${yes.map(i => i.ar).join('، ')} = ${n}`, `Count: ${yes.map(i => i.en).join(', ')} = ${n}`),
      exv: `نَعُدُّ: ${yes.map(i => itemV(i.id).v).join('، ')}: ${NUM_V[n]}`,
    };
  },

  // معلومات عن الألوان
  colorFact(ctx) {
    const f = pick(COLOR_FACTS.filter(x => !ctx.used.has('cf' + x.id)));
    if (!f) return null;
    const c = COLOR[f.c];
    const wrong = sample(COLORS.filter(x => x.id !== f.c && !(f.not || []).includes(x.id)), ctx.n - 1);
    return {
      key: 'cf' + f.id, text: T(ctx.lang, f.ar, f.en), sv: f.sv, visual: f.e ? { t: 'emoji', v: f.e } : undefined,
      options: build(colOpt(c, ctx.lang, true), wrong.map(w => colOpt(w, ctx.lang, false))), answer: nm(c, ctx.lang), av: colorV(c.id),
      ...(f.ex ? { ex: T(ctx.lang, f.ex[0], f.ex[1]), exv: f.exv } : {}),
    };
  },

  // الكتابة الصحيحة لاسم اللون
  spellColor(ctx) {
    const c = pick(COLORS.filter(x => !ctx.used.has('spc' + x.id) && (ctx.lang === 'ar' || x.en.length >= 3)));
    if (!c) return null;
    const w = nm(c, ctx.lang);
    const wrong = [...misspell(w, ctx.lang, ctx.n - 1, ctx.x >= 2)];
    if (wrong.length < Math.min(2, ctx.n - 1)) return null;
    const o = (v, ok) => ({ kind: 'text', value: v, label: v, correct: ok, key: v });
    return {
      key: 'spc' + c.id, text: T(ctx.lang, 'اختر الكتابة الصحيحة', 'Pick the correct spelling'), sv: 'اخْتَرِ الكِتَابَةَ الصَّحِيحَةْ',
      visual: { t: 'swatch', c: c.hex }, options: build(o(w, true), wrong.map(x => o(x, false))), answer: w, av: ctx.lang === 'ar' ? colorV(c.id) : w,
    };
  },

  // اسم الصورة من بين كلمات متشابهة (تبدأ بالحرف نفسه غالباً)
  whatIsHard(ctx, { cats }) {
    const pool = itemsIn(cats).filter(i => !ctx.used.has('wh' + i.id));
    if (!pool.length) return null;
    const it = pick(pool);
    const wrong = similarItems(it, ctx.lang, ctx.n - 1);
    const t = (x, c) => ({ kind: 'text', value: nm(x, ctx.lang), label: nm(x, ctx.lang), correct: c, key: x.id });
    return {
      key: 'wh' + it.id, text: T(ctx.lang, 'ما اسم هذه الصورة؟', 'What is this?'), visual: { t: 'emoji', v: it.e },
      options: build(t(it, true), wrong.map(w => t(w, false))), answer: nm(it, ctx.lang), av: itemV(it.id).v,
    };
  },

  // قراءة كلمة واختيار صورتها من بين صور أسماؤها متشابهة
  readHard(ctx, { cats }) {
    const pool = itemsIn(cats).filter(i => !ctx.used.has('rd' + i.id));
    if (!pool.length) return null;
    const it = pick(pool);
    const wrong = similarItems(it, ctx.lang, ctx.n - 1);
    return {
      key: 'rd' + it.id, text: T(ctx.lang, 'اقرأ الكلمة ثم اختر صورتها', 'Read the word and pick its picture'),
      visual: { t: 'word', v: nm(it, ctx.lang) },
      options: build(emojiOpt(it, ctx.lang, true), wrong.map(w => emojiOpt(w, ctx.lang, false))), answer: nm(it, ctx.lang), av: itemV(it.id).v,
    };
  },

  // كم حرفاً في الكلمة
  letterCount(ctx, { cats }) {
    const ok = (i) => (ctx.lang === 'ar' ? !i.ar.includes(' ') && i.ar.length >= 3 : /^[a-z]{3,9}$/.test(i.en));
    const len = (i) => [...nm(i, ctx.lang).replace(/[\u064B-\u0652]/g, '')].length;
    const pool = itemsIn(cats).filter(i => ok(i) && (ctx.x < 2 || len(i) >= 5) && !ctx.used.has('lc' + i.id));
    if (!pool.length) return null;
    const it = pick(pool);
    const w = nm(it, ctx.lang).replace(/[\u064B-\u0652]/g, '');
    const n = [...w].length;
    const wrong = nearNumbers(n, ctx.n - 1, 1, 12);
    return {
      key: 'lc' + it.id, text: T(ctx.lang, 'كم حرفاً في هذه الكلمة؟', 'How many letters are in this word?'), sv: 'كَمْ حَرْفًا فِي هَذِهِ الكَلِمَةْ؟',
      visual: { t: 'emojiWord', e: it.e, w, ltr: ctx.lang === 'en' },
      options: build(numOpt(n, ctx.lang, true), wrong.map(x => numOpt(x, ctx.lang, false))), answer: numWord(n, ctx.lang), av: NUM_V[n],
      ex: ctx.lang === 'ar' ? `${[...w].join(' - ')}: ${lcountT(n)}` : `${[...w].join(' - ')}: ${n} letters`,
      exv: ctx.lang === 'ar' ? `${[...w].map(arLetterV).join('، ')}: ${LCOUNT_V[n]}` : `${[...w].join(', ')}. ${n} letters`,
    };
  },

  // بأي حرف تنتهي الكلمة
  lastLetter(ctx, { cats }) {
    if (ctx.lang === 'ar') {
      const last = (i) => { const c = i.ar[i.ar.length - 1]; return c === 'ة' ? 'ة' : c === 'ا' ? 'ا' : AR_LETTERS.some(l => l[0] === c) ? c : null; };
      const pool = itemsIn(cats).filter(i => !i.ar.includes(' ') && last(i) && !ctx.used.has('ll' + i.id));
      if (!pool.length) return null;
      const it = pick(pool);
      const c = last(it);
      const name = (ch) => (ch === 'ة' ? 'التاء المربوطة' : arLetterName(ch === 'ا' ? 'أ' : ch));
      const voc = (ch) => (ch === 'ة' ? 'التَّاءِ المَرْبُوطَةْ' : LETTER_V[ch === 'ا' ? 'أ' : ch]);
      const pool2 = [...AR_LETTERS.map(l => l[0]).filter(x => x !== 'أ'), 'ة', 'ا'].filter(x => x !== c);
      // نضع الحروف المشابهة شكلاً ضمن الخيارات لزيادة الصعوبة
      const near = { 'ة': ['ت', 'ه'], 'ت': ['ة', 'ث'], 'ه': ['ة'], 'ب': ['ت', 'ث'], 'ج': ['ح', 'خ'], 'ح': ['ج', 'خ'], 'د': ['ذ'], 'ر': ['ز'], 'س': ['ش', 'ص'], 'ص': ['ض', 'س'], 'ط': ['ظ'], 'ع': ['غ'], 'ف': ['ق'], 'ق': ['ف', 'ك'], 'ك': ['ق'], 'ن': ['ت', 'ب'] }[c] || [];
      const wrong = [...new Set([...shuffle(near), ...shuffle(pool2)])].filter(x => x !== c).slice(0, ctx.n - 1);
      const o = (ch, ok) => ({ kind: 'letter', value: ch, label: 'حرف ' + name(ch), correct: ok, key: ch });
      return {
        key: 'll' + it.id, text: `بأي حرف تنتهي كلمة «${it.ar}»؟`, sv: `بِأَيِّ حَرْفٍ تَنْتَهِي كَلِمَةُ: ${itemV(it.id).v}؟`, visual: { t: 'emoji', v: it.e },
        options: build(o(c, true), wrong.map(x => o(x, false))), answer: 'حرف ' + name(c), av: 'حَرْفُ ' + voc(c),
      };
    }
    const pool = itemsIn(cats).filter(i => /^[a-z]{3,9}$/.test(i.en) && !ctx.used.has('ll' + i.id));
    if (!pool.length) return null;
    const it = pick(pool);
    const c = it.en[it.en.length - 1].toUpperCase();
    const wrong = sample(EN_LETTERS.filter(l => l !== c), ctx.n - 1);
    const o = (ch, ok) => ({ kind: 'letter', value: ch, label: ch, correct: ok, key: ch });
    return {
      key: 'll' + it.id, text: `Which letter does “${it.en}” end with?`, visual: { t: 'emoji', v: it.e },
      options: build(o(c, true), wrong.map(w => o(w, false))), answer: `${c}, ${it.en}`,
    };
  },

  // العدد الناقص: ٧ + ؟ = ١٢
  missingNum(ctx) {
    const top = [20, 50, 100][ctx.x];
    const plus = Math.random() < 0.6;
    const r = plus ? (ctx.x >= 2 ? 20 + rnd(81) : 5 + rnd(top - 4)) : 0;
    let a, b, res;
    if (plus) { a = 1 + rnd(r - 1); b = r - a; res = r; } else { a = (ctx.x >= 2 ? 20 : 5) + rnd(top - (ctx.x >= 2 ? 19 : 4)); b = 1 + rnd(a - 1); res = a - b; }
    if (ctx.used.has('mn' + a + (plus ? '+' : '-') + b)) return null;
    const wrong = nearNumbers(b, ctx.n - 1, 0, top);
    const op = plus ? '+' : '−';
    const opV = plus ? 'زَائِدْ' : 'نَاقِصْ';
    return {
      key: 'mn' + a + (plus ? '+' : '-') + b, text: T(ctx.lang, 'ما العدد الناقص؟', 'What is the missing number?'),
      sv: `${NUM_V[a]} ${opV} كَمْ، يُسَاوِي ${numAcc(res)}؟`, say: T(ctx.lang, '', `${a} ${plus ? 'plus' : 'minus'} what equals ${res}?`),
      visual: { t: 'expr', p: [a, op, '?', '=', res] },
      options: build(numOpt(b, ctx.lang, true), wrong.map(w => numOpt(w, ctx.lang, false))), answer: numWord(b, ctx.lang), av: NUM_V[b],
      ex: T(ctx.lang, `نتحقّق: ${a} ${op} ${b} = ${res}`, `Check: ${a} ${op} ${b} = ${res}`),
      exv: `نَتَحَقَّقُ: ${NUM_V[a]} ${opV} ${NUM_V[b]}، يُسَاوِي ${numAcc(res)}`,
    };
  },

  // ما العدد التالي في السلسلة؟
  sequence(ctx) {
    if (ctx.x >= 2 && Math.random() < 0.5) {
      // أنماط أصعب: المضاعفة، أو زيادة تكبر في كل مرة
      const kind = pick(['double', 'grow']);
      let seq;
      if (kind === 'double') { const a = pick([1, 2, 3, 5]); seq = [a, a * 2, a * 4, a * 8]; }
      else { const a = 1 + rnd(10), d = 1 + rnd(3); seq = [a, a + d, a + 3 * d, a + 6 * d]; }
      const next = kind === 'double' ? seq[3] * 2 : seq[3] + 4 * (seq[1] - seq[0]);
      if (next > 100 || ctx.used.has('sq' + kind + seq[0] + seq[1])) return null;
      const diff = seq[3] - seq[2];
      const wrong = [...new Set([seq[3] + diff, next + 1, next - 1, next + 2, next - 2, next + diff].filter(v => v > 0 && v <= 100 && v !== next && !seq.includes(v)))].slice(0, ctx.n - 1);
      const d0 = seq[1] - seq[0];
      return {
        key: 'sq' + kind + seq[0] + seq[1], text: T(ctx.lang, 'ما العدد التالي؟', 'What number comes next?'), sv: 'مَا العَدَدُ التَّالِي؟',
        visual: { t: 'seq', v: seq },
        options: build(numOpt(next, ctx.lang, true), shuffle(wrong).map(w => numOpt(w, ctx.lang, false))), answer: numWord(next, ctx.lang), av: NUM_V[next],
        ex: kind === 'double' ? T(ctx.lang, 'كل عدد ضعف الذي قبله', 'Each number is double the one before') : T(ctx.lang, `نزيد ${d0} ثم ${2 * d0} ثم ${3 * d0} ثم ${4 * d0}`, `We add ${d0}, then ${2 * d0}, ${3 * d0}, ${4 * d0}`),
        exv: kind === 'double' ? 'كُلُّ عَدَدٍ ضِعْفُ الَّذِي قَبْلَهْ' : `نَزِيدُ ${numAcc(d0)}، ثُمَّ ${numAcc(2 * d0)}، ثُمَّ ${numAcc(3 * d0)}، ثُمَّ ${numAcc(4 * d0)}`,
      };
    }
    const steps = ctx.x >= 2 ? [3, 4, 6, 7, 8, 9, 11, 12] : ctx.x ? [2, 3, 4, 5, 10] : [2, 5, 10];
    const step = pick(steps) * (ctx.x && Math.random() < 0.35 ? -1 : 1);
    const top = [30, 60, 100][ctx.x];
    const len = 4;
    const lo = step > 0 ? 0 : -step * len;
    const hi = step > 0 ? top - step * len : top;
    const start = lo + rnd(Math.max(1, hi - lo));
    const seq = Array.from({ length: len }, (_, i) => start + step * i);
    const next = start + step * len;
    if (next < 0 || next > 100 || ctx.used.has('sq' + start + step)) return null;
    const wrong = [...new Set([next + step, next - 1, next + 1, next - step * 2, next + 2, next - 2].filter(v => v >= 0 && v <= 100 && v !== next && !seq.includes(v)))].slice(0, ctx.n - 1);
    return {
      key: 'sq' + start + step, text: T(ctx.lang, 'ما العدد التالي؟', 'What number comes next?'), sv: 'مَا العَدَدُ التَّالِي؟',
      visual: { t: 'seq', v: seq },
      options: build(numOpt(next, ctx.lang, true), shuffle(wrong).map(w => numOpt(w, ctx.lang, false))), answer: numWord(next, ctx.lang), av: NUM_V[next],
      ex: step > 0 ? T(ctx.lang, `في كل مرة نزيد ${step}`, `We add ${step} each time`) : T(ctx.lang, `في كل مرة ننقص ${-step}`, `We take away ${-step} each time`),
      exv: `فِي كُلِّ مَرَّةٍ ${step > 0 ? 'نَزِيدُ' : 'نُنْقِصُ'} ${numAcc(Math.abs(step))}`,
    };
  },

  // الضرب
  mult(ctx) {
    const a = 2 + rnd(ctx.x >= 2 ? 9 : 4), b = 1 + rnd(ctx.x >= 2 ? 10 : 5);
    const r = a * b;
    if (ctx.used.has('mu' + a + 'x' + b)) return null;
    const wrong = [...new Set([r + a, r - a, r + b, r - b, r + 1, r - 1, (a + 1) * (b + 1), a + b].filter(v => v > 0 && v <= 100 && v !== r))];
    return {
      key: 'mu' + a + 'x' + b, text: T(ctx.lang, 'كم الناتج؟', 'What is the answer?'),
      sv: `${NUM_V[a]} فِي ${NUM_V[b]}، يُسَاوِي كَمْ؟`, say: T(ctx.lang, '', `What is ${a} times ${b}?`),
      visual: { t: 'expr', p: [a, '×', b, '=', '?'] },
      options: build(numOpt(r, ctx.lang, true), sample(wrong, ctx.n - 1).map(w => numOpt(w, ctx.lang, false))),
      answer: T(ctx.lang, `${a} في ${b} يساوي ${r}`, `${a} times ${b} equals ${r}`),
      av: `${NUM_V[a]} فِي ${NUM_V[b]}، يُسَاوِي ${numAcc(r)}`,
      ex: a <= 5 ? `${a} × ${b} = ${Array(a).fill(b).join(' + ')}` : T(ctx.lang, `${a} × ${b}: نجمع ${b}، ${TIMES_T[a]}`, `${a} × ${b}: add ${b}, ${a} times`),
      exv: `يَعْنِي: نَجْمَعُ ${NUM_V[b]}، ${TIMES_V[a]}`,
    };
  },

  // زوجي أم فردي
  evenOdd(ctx) {
    const even = Math.random() < 0.5;
    const top = [20, 50, 100][ctx.x];
    const pool = Array.from({ length: top }, (_, i) => i + 1);
    const good = pick(pool.filter(v => (v % 2 === 0) === even));
    const wrong = sample(pool.filter(v => (v % 2 === 0) !== even), ctx.n - 1);
    return {
      key: 'eo' + good + even, text: even ? T(ctx.lang, 'أي عدد زوجي؟', 'Which number is even?') : T(ctx.lang, 'أي عدد فردي؟', 'Which number is odd?'),
      sv: even ? 'أَيُّ عَدَدٍ زَوْجِيّ؟' : 'أَيُّ عَدَدٍ فَرْدِيّ؟',
      options: build(numOpt(good, ctx.lang, true), wrong.map(w => numOpt(w, ctx.lang, false))), answer: numWord(good, ctx.lang), av: NUM_V[good],
      ex: even ? T(ctx.lang, 'العدد الزوجي ينقسم على ٢ بالتساوي', 'An even number splits into 2 equal groups') : T(ctx.lang, 'العدد الفردي لا ينقسم على ٢ بالتساوي', 'An odd number cannot split into 2 equal groups'),
      exv: even ? 'العَدَدُ الزَّوْجِيُّ يَنْقَسِمُ عَلَى اثْنَيْنِ بِالتَّسَاوِي' : 'العَدَدُ الفَرْدِيُّ لَا يَنْقَسِمُ عَلَى اثْنَيْنِ بِالتَّسَاوِي',
    };
  },
};

function femColor(id) {
  return { red: 'الحمراء', blue: 'الزرقاء', yellow: 'الصفراء', green: 'الخضراء' }[id] || COLOR[id].arDef;
}

// ---------- العوالم (الخارطة) ----------
// pools[age][stage] = قائمة [مولّد, معاملات]
const A = (cats) => ({ cats });
export const WORLDS = [
  {
    id: 'animals', icon: '🐾', ar: 'عالم الحيوانات', en: 'Animals', color: '#22c55e', bg: '#dcfce7', deco: ['🌳', '🌿', '🍄', '🌴'], sticker: '🦁',
    pools: [
      [[['find', A(['animal'])]], [['find', A(['animal'])], ['fact', { key: 'animal' }]], [['fact', { key: 'animal' }], ['find', A(['animal'])]]],
      [[['find', A(['animal'])]], [['fact', { key: 'animal' }], ['find', A(['animal'])]], [['fact', { key: 'animal' }], ['oddOne', { groups: [['animal']] }], ['find', A(['animal'])]]],
      [[['whatIs', A(['animal'])], ['fact', { key: 'animal' }]], [['fact', { key: 'animal' }], ['oddOne', { groups: [['animal']] }], ['wordToPic', A(['animal'])]], [['fact', { key: 'animal' }], ['whatIs', A(['animal'])], ['firstLetter', A(['animal'])]]],
    ],
  },
  {
    id: 'food', icon: '🍎', ar: 'بستان الفواكه والخضار', en: 'Fruits & Veggies', color: '#ef4444', bg: '#fee2e2', deco: ['🧺', '🌱', '🍃', '🌻'], sticker: '🍓',
    pools: [
      [[['find', A(['fruit'])]], [['find', A(['fruit', 'veg'])], ['colorOf']], [['find', A(['fruit', 'veg'])], ['fact', { key: 'food' }]]],
      [[['find', A(['fruit', 'veg'])], ['fact', { key: 'food' }]], [['colorOf'], ['fact', { key: 'food' }], ['find', A(['fruit', 'veg'])]], [['oddOne', { groups: [['fruit'], ['veg']] }], ['fact', { key: 'food' }], ['colorItem']]],
      [[['whatIs', A(['fruit', 'veg'])], ['fact', { key: 'food' }]], [['oddOne', { groups: [['fruit'], ['veg']] }], ['fact', { key: 'food' }], ['wordToPic', A(['fruit', 'veg'])]], [['fact', { key: 'food' }], ['whatIs', A(['fruit', 'veg'])], ['firstLetter', A(['fruit', 'veg'])], ['oddOne', { groups: [['fruit'], ['veg']] }]]],
    ],
  },
  {
    id: 'colors', icon: '🎨', ar: 'مدينة الألوان', en: 'Colors', color: '#a855f7', bg: '#f3e8ff', deco: ['🎈', '🖍️', '🌈', '🎨'], sticker: '🌈',
    pools: [
      [[['colorFind']], [['colorFind'], ['colorOf']], [['colorOf'], ['colorItem']]],
      [[['colorFind'], ['colorOf']], [['colorOf'], ['colorItem']], [['colorItem'], ['colorOf'], ['colorMix']]],
      [[['colorOf'], ['colorWord']], [['colorItem'], ['colorMix']], [['colorMix'], ['colorWord'], ['colorItem']]],
    ],
  },
  {
    id: 'shapes', icon: '🔷', ar: 'جزيرة الأشكال', en: 'Shapes', color: '#3b82f6', bg: '#dbeafe', deco: ['✨', '🔺', '🟡', '🟩'], sticker: '⭐',
    pools: [
      [[['shapeFind']], [['shapeFind']], [['shapeFind'], ['shapeColor']]],
      [[['shapeFind']], [['shapeFind'], ['shapeObject'], ['shapeColor']], [['shapeObject'], ['shapeColor'], ['shapeFind']]],
      [[['shapeName'], ['shapeFind']], [['shapeSides'], ['shapeObject']], [['shapeName'], ['shapeSides'], ['shapeObject']]],
    ],
  },
  {
    id: 'numbers', icon: '🔢', ar: 'وادي الأرقام', en: 'Numbers', color: '#f59e0b', bg: '#fef3c7', deco: ['🧮', '🎲', '🪀', '🧩'], sticker: '🎲',
    pools: [
      [[['count']], [['count'], ['findNumber']], [['more'], ['count'], ['findNumber']]],
      [[['count'], ['findNumber']], [['bigger'], ['matchGroup'], ['count']], [['add'], ['bigger'], ['count']]],
      [[['count'], ['bigger']], [['add'], ['after']], [['add'], ['sub'], ['after'], ['bigger']]],
    ],
  },
  {
    id: 'letters', icon: '🔤', ar: 'قلعة الحروف', en: 'Letters', color: '#ec4899', bg: '#fce7f3', deco: ['📚', '✏️', '📝', '🏰'], sticker: '📚',
    pools: [
      [[['letterFind']], [['letterFind']], [['letterFind'], ['firstLetter']]],
      [[['letterFind']], [['firstLetter'], ['letterFind']], [['startsWith'], ['firstLetter']]],
      [[['firstLetter'], ['startsWith'], ['letterFind']], [['missingLetter'], ['wordToPic', A(['animal', 'fruit', 'object'])]], [['whatIs', A(['animal', 'fruit', 'veg', 'object'])], ['missingLetter'], ['startsWith']]],
    ],
  },
  {
    id: 'body', icon: '🖐️', ar: 'جسمي العجيب', en: 'My Body', color: '#f97316', bg: '#ffedd5', deco: ['💧', '🪥', '🧼', '🍼'], sticker: '💪',
    pools: [
      [[['find', A(['body'])]], [['find', A(['body'])], ['fact', { key: 'body' }]], [['fact', { key: 'body' }]]],
      [[['find', A(['body'])], ['fact', { key: 'body' }]], [['fact', { key: 'body' }], ['find', A(['body'])]], [['fact', { key: 'body' }], ['oddOne', { groups: [['body']] }]]],
      [[['whatIs', A(['body'])], ['fact', { key: 'body' }]], [['fact', { key: 'body' }], ['wordToPic', A(['body'])]], [['fact', { key: 'body' }], ['oddOne', { groups: [['body']] }], ['firstLetter', A(['body'])]]],
    ],
  },
  {
    id: 'transport', icon: '🚗', ar: 'طريق المواصلات', en: 'Vehicles', color: '#0ea5e9', bg: '#e0f2fe', deco: ['🚦', '🛣️', '⛽', '🏁'], sticker: '🚀',
    pools: [
      [[['find', A(['transport'])]], [['find', A(['transport'])], ['fact', { key: 'transport' }]], [['fact', { key: 'transport' }], ['find', A(['transport'])]]],
      [[['find', A(['transport'])], ['fact', { key: 'transport' }]], [['fact', { key: 'transport' }], ['find', A(['transport'])]], [['fact', { key: 'transport' }], ['oddOne', { groups: [['transport']] }]]],
      [[['whatIs', A(['transport'])], ['fact', { key: 'transport' }]], [['fact', { key: 'transport' }], ['wordToPic', A(['transport'])]], [['fact', { key: 'transport' }], ['oddOne', { groups: [['transport']] }], ['whatIs', A(['transport'])]]],
    ],
  },
  {
    id: 'home', icon: '🏠', ar: 'بيتي وملابسي', en: 'Home & Clothes', color: '#14b8a6', bg: '#ccfbf1', deco: ['🪴', '🖼️', '🧸', '🕯️'], sticker: '🧸',
    pools: [
      [[['find', A(['furniture', 'object'])]], [['find', A(['clothes'])], ['fact', { key: 'home' }]], [['fact', { key: 'home' }], ['find', A(['furniture', 'object', 'clothes'])]]],
      [[['find', A(['furniture', 'object', 'clothes'])], ['fact', { key: 'home' }]], [['fact', { key: 'home' }]], [['fact', { key: 'home' }], ['oddOne', { groups: [['clothes'], ['furniture']] }]]],
      [[['whatIs', A(['furniture', 'object', 'clothes'])], ['fact', { key: 'home' }]], [['fact', { key: 'home' }], ['wordToPic', A(['furniture', 'object', 'clothes'])]], [['fact', { key: 'home' }], ['oddOne', { groups: [['clothes'], ['furniture'], ['object']] }], ['whatIs', A(['clothes'])]]],
    ],
  },
  {
    id: 'jobs', icon: '👩‍🚒', ar: 'مدينة المهن', en: 'Jobs', color: '#6366f1', bg: '#e0e7ff', deco: ['🏥', '🏫', '🏢', '🏗️'], sticker: '🧑‍🚀',
    pools: [
      [[['find', A(['job'])]], [['find', A(['job'])], ['tool']], [['fact', { key: 'job' }], ['tool']]],
      [[['find', A(['job'])], ['tool']], [['fact', { key: 'job' }], ['tool']], [['fact', { key: 'job' }], ['tool'], ['find', A(['job'])]]],
      [[['whatIs', A(['job'])], ['tool']], [['fact', { key: 'job' }], ['wordToPic', A(['job'])]], [['fact', { key: 'job' }], ['tool'], ['whatIs', A(['job'])]]],
    ],
  },
  {
    id: 'nature', icon: '🌦️', ar: 'سماء الطبيعة', en: 'Nature & Weather', color: '#10b981', bg: '#d1fae5', deco: ['🌼', '🍂', '🌾', '🦋'], sticker: '🌍',
    pools: [
      [[['find', A(['nature'])]], [['find', A(['nature'])], ['fact', { key: 'nature' }]], [['fact', { key: 'nature' }], ['find', A(['nature'])]]],
      [[['find', A(['nature'])], ['fact', { key: 'nature' }]], [['fact', { key: 'nature' }]], [['fact', { key: 'nature' }], ['oddOne', { groups: [['nature']] }]]],
      [[['whatIs', A(['nature'])], ['fact', { key: 'nature' }]], [['fact', { key: 'nature' }], ['wordToPic', A(['nature'])]], [['fact', { key: 'nature' }], ['whatIs', A(['nature'])], ['oddOne', { groups: [['nature']] }]]],
    ],
  },
  {
    id: 'review', icon: '🏆', ar: 'قمة الأبطال', en: 'Champions Peak', color: '#eab308', bg: '#fef9c3', deco: ['🏆', '🎖️', '👑', '🎉'], sticker: '👑',
    review: true,
  },
];

// أسئلة متقدمة لكل عالم (تُخلط مع الأسئلة العادية في المستويات الأعلى)
// المستوى الصعب: كتابة بأخطاء صوتية، عدّ حروف كلمات طويلة، كلمة مختلفة بلا صور، ترتيب هجائي
const RH = (cats, groups) => [['spell', { cats }], ['spell', { cats }], ['spell', { cats }], ['letterCount', { cats }], ['oddWord', { groups }], ['alphaFirst', { cats }]];
const R = (cats) => [['spell', { cats }], ['whatIsHard', { cats }], ['readHard', { cats }], ['lastLetter', { cats }], ['letterCount', { cats }]];
const ADV = {
  animals: [...R(['animal']), ['fact', { key: 'animal' }]],
  food: [...R(['fruit', 'veg']), ['fact', { key: 'food' }]],
  colors: [['colorWord'], ['colorMix'], ['spellColor'], ['oddColor'], ['oddColor'], ['colorCount'], ['colorCount'], ['spellColor']],
  shapes: [['shapeSides'], ['shapeObject'], ['shapeName'], ['shapeSides']],
  shapesHard: [['sidesByName'], ['shapeBySides'], ['sidesSum'], ['shapeCount'], ['shapeFact'], ['shapeFact'], ['sidesSum'], ['shapeCount'], ['sidesByName']],
  numbers: [['missingNum'], ['sequence'], ['evenOdd'], ['add'], ['sub'], ['missingNum'], ['sequence']],
  letters: [...R(['animal', 'fruit', 'veg', 'object', 'transport']), ['missingLetter'], ['spell', { cats: ['furniture', 'clothes', 'body'] }]],
  body: [...R(['body']), ['fact', { key: 'body' }]],
  transport: [...R(['transport']), ['fact', { key: 'transport' }]],
  home: [...R(['furniture', 'object', 'clothes']), ['fact', { key: 'home' }]],
  jobs: [...R(['job']), ['tool'], ['fact', { key: 'job' }]],
  nature: [...R(['nature']), ['fact', { key: 'nature' }]],
};
// ألوان المستوى الأعلى: تذكّر بلا صور، قراءة، خلط عكسي، قوس المطر، عدّ لونين، معلومات
const COLORS_HARD = [['colorRecall'], ['oddColorWords'], ['colorMixRev'], ['rainbow'], ['colorCount2'], ['colorFact'], ['spellColor'], ['rainbow'], ['colorMixRev'], ['colorCount2'], ['oddColorWords']];
const HARD_LANG = {
  animals: RH(['animal'], [['animal']]), food: RH(['fruit', 'veg'], [['fruit'], ['veg']]), body: RH(['body'], [['body']]),
  transport: RH(['transport'], [['transport']]), home: RH(['furniture', 'object', 'clothes'], [['clothes'], ['furniture']]),
  jobs: RH(['job'], [['job']]), nature: RH(['nature'], [['nature']]),
  letters: RH(['animal', 'fruit', 'veg', 'object', 'transport'], [['animal'], ['transport']]),
};
const advFor = (w, x) => {
  if (w.id === 'colors' && x >= 2) return COLORS_HARD;
  if (w.id === 'shapes' && x >= 2) return ADV.shapesHard;
  if (HARD_LANG[w.id] && x >= 2) return [...HARD_LANG[w.id], ...(ADV[w.id] || []).filter(g => ['fact', 'tool'].includes(g[0])), ...(ADV[w.id] || []).filter(g => g[0] === 'fact')];
  if (w.id === 'shapes' && x === 1) return [...ADV.shapes, ...ADV.shapesHard];
  if (w.id === 'colors' && x === 1) return [...ADV.colors.filter(g => g[0] !== 'colorCount' && g[0] !== 'oddColor'), ['oddColor'], ['colorCount'], ...COLORS_HARD.slice(0, 6)];
  return (ADV[w.id] || []).concat(w.id === 'numbers' && x >= 1 ? [['mult'], ['mult']] : []);
};
// نسبة الأسئلة المتقدمة: تزداد مع المستوى
function mixPool(base, adv, ratio) {
  if (!adv.length || ratio <= 0) return base;
  if (ratio >= 1) return adv;
  const N = 20, k = Math.round(N * ratio);
  const out = [];
  for (let i = 0; i < N - k; i++) out.push(base[i % base.length]);
  for (let i = 0; i < k; i++) out.push(adv[i % adv.length]);
  return out;
}

export const STAGES_PER_WORLD = 3;
export const QUESTIONS_PER_STAGE = [5, 6, 8];

// عدد الخيارات حسب العمر والمرحلة
function optionCount(age, stage) {
  if (age === 0) return stage === 0 ? 2 : 3;
  if (age === 1) return 3;
  return stage === 0 ? 3 : 4;
}

// مستوى الصعوبة: 0 سهل، 1 متوسط، 2 صعب — يرفع العمر الفعلي، وما زاد عن أعلى عمر
// يصبح «زيادة» (x): أعداد أكبر، خيارات أكثر، أسئلة أكثر
export const LEVELS = [
  { id: 0, icon: '🙂', ar: 'سهل', en: 'Easy' },
  { id: 1, icon: '😎', ar: 'متوسط', en: 'Medium' },
  { id: 2, icon: '🔥', ar: 'صعب', en: 'Hard' },
];
// نسبة الأسئلة المتقدمة حسب (العمر + المستوى) والمرحلة
function advRatio(eff, stage, review) {
  if (eff < 2) return 0;
  if (eff === 2) return review ? 0.4 : [0, 0.3, 0.5][stage];
  if (eff === 3) return review ? 0.75 : [0.6, 0.7, 0.8][stage];
  if (eff === 4) return 0.9;
  return 1;
}
// كل درجة صعوبة تقفز مرحلتين عمريتين: متوسط = +٢، صعب = +٤ (بحد أقصى ٥)
const effOf = (age, level) => Math.min(5, age + (level || 0) * 2);
function levelInfo(age, level = 0) {
  const eff = effOf(age, level);
  return { a: Math.min(2, eff), x: Math.min(2, Math.max(0, eff - 2)) };
}

// ذاكرة الأسئلة الأخيرة خلال الجلسة (عبر كل المراحل والإعادات) حتى لا يتكرر السؤال نفسه قريباً
const RECENT = { ar: [], en: [] };
const RECENT_MAX = 150;
// مفتاح العنصر نفسه أياً كان نوع السؤال (الكتابة، اسم الصورة، عدد الحروف...)
const itemKey = (k) => k.replace(/^(sp|wh|rd|lc|ll|t:)/, '');
function buildQuestions(lang, pool, count, ctx) {
  const qs = [];
  const recent = new Set(RECENT[lang]);
  let avoidRecent = true;
  let order = shuffle(pool);
  let guard = 0, fails = 0;
  while (qs.length < count && guard++ < 400) {
    if (!order.length) order = shuffle(pool);
    const [g, args] = order.shift();
    let q = null;
    try { q = G[g](ctx, args || {}); } catch (e) { q = null; } // مجموعة نفدت
    if (!q || ctx.used.has(q.key) || ctx.used.has(itemKey(q.key)) || q.options.length < 2 || (qs.length && qs[qs.length - 1].key === q.key)
      || (avoidRecent && (recent.has(q.key) || recent.has(itemKey(q.key))))) {
      // إذا نفدت العناصر: نسمح أولاً بما ظهر في المراحل السابقة، ثم بالتكرار (مع منع تكرار السؤال نفسه مباشرة)
      if (++fails > 25) {
        if (avoidRecent) avoidRecent = false;
        else ctx.used = new Set(qs.length ? [qs[qs.length - 1].key] : []);
        fails = 0;
      }
      continue;
    }
    ctx.used.add(q.key);
    ctx.used.add(itemKey(q.key));
    q.lang = lang;
    q.gen = g;
    if (lang === 'ar') {
      // النطق المشكول: نص خاص بالسؤال، أو سؤال معلومات، أو عبارة ثابتة
      const sv = q.sv || (q.key.startsWith('f:') && FACT_V[q.key.slice(2)]) || PHRASE_V[q.text];
      if (!sv) console.warn('no vocalized speech for', q.text);
      q.say = sv || q.text;
      q.answerSay = q.av || q.answer;
      if (q.ex) q.exSay = q.exv || q.ex;
    } else {
      q.answerSay = q.answer;
      if (q.ex) q.exSay = q.ex;
    }
    qs.push(q);
  }
  const r = RECENT[lang];
  for (const q of qs) r.push(q.key, itemKey(q.key));
  if (r.length > RECENT_MAX) r.splice(0, r.length - RECENT_MAX);
  return qs;
}

export function makeStage(lang, age, worldIdx, stage, level = 0) {
  const w = WORLDS[worldIdx];
  const { a, x } = levelInfo(age, level);
  if (w.review) {
    // التحدي الأخير: خليط من كل العوالم
    const st = Math.min(2, stage + (a > 0 ? 1 : 0) + x);
    const pool = mixPool(WORLDS.filter(v => !v.review).flatMap(v => v.pools[a][st]), WORLDS.filter(v => !v.review).flatMap(v => advFor(v, x)), advRatio(effOf(age, level), stage, true));
    const ctx = { lang, age: a, x, stage: st, n: Math.min(6, optionCount(a, 2) + x), used: new Set() };
    return buildQuestions(lang, pool, QUESTIONS_PER_STAGE[a] + 2 + x * 2, ctx);
  }
  // مرحلة ممزوجة: موضوع العالم نحو ٤٠٪، والباقي من ٣ مواضيع أخرى (المواضيع السابقة أولاً للمراجعة، ثم القادمة بأسهل أسئلتها)
  const count = QUESTIONS_PER_STAGE[a] + x * 2;
  const st = Math.min(2, stage + x);
  const ctx = { lang, age: a, x, stage: st, n: Math.min(6, optionCount(a, st) + x), used: new Set() };
  const real = WORLDS.filter(v => !v.review);
  const passed = shuffle(real.filter((v, i) => i < worldIdx));
  const future = real.filter((v, i) => i > worldIdx);
  const others = [...passed.slice(0, 3), ...future].slice(0, 3);
  const nMain = Math.ceil(count * 0.4);
  const parts = [{ w, n: nMain, stage, st }];
  others.forEach((v, i) => {
    const n = Math.floor((count - nMain) / others.length) + (i < (count - nMain) % others.length ? 1 : 0);
    const isFuture = WORLDS.indexOf(v) > worldIdx;
    parts.push({ w: v, n, stage: isFuture ? 0 : stage, st: isFuture ? Math.min(2, x) : st });
  });
  const groups = parts.map(p => {
    ctx.stage = p.st;
    const pool = mixPool(p.w.pools[a][p.st], advFor(p.w, x), advRatio(effOf(age, level), p.stage, false));
    const qs = buildQuestions(lang, pool, p.n, ctx);
    qs.forEach(q => { q.world = p.w.id; });
    return qs;
  });
  return interleave(groups);
}

// ترتيب الأسئلة: لا يأتي أكثر من سؤالين متتاليين من الموضوع نفسه، ونبدأ بموضوع العالم
function interleave(groups) {
  const g = groups.map(x => x.slice()).filter(x => x.length);
  const out = [];
  while (g.some(x => x.length)) {
    const n = out.length;
    const blocked = n >= 2 && out[n - 1].world === out[n - 2].world ? out[n - 1].world : null;
    let cand = g.filter(x => x.length && x[0].world !== blocked);
    if (!cand.length) cand = g.filter(x => x.length);
    if (n === 0) cand = [g[0]];
    else if (n >= 1) { const nonLast = cand.filter(x => x[0].world !== out[n - 1].world); if (nonLast.length && Math.random() < 0.75) cand = nonLast; }
    const max = Math.max(...cand.map(x => x.length));
    const pickG = pick(cand.filter(x => x.length >= max - 1));
    out.push(pickG.shift());
  }
  return out;
}

// أسئلة المسابقة: عالم محدد أو خليط (worldIdx = -1)
export function makeContest(lang, age, level, worldIdx, count) {
  const { a, x } = levelInfo(age, level);
  const st = Math.min(2, 1 + x);
  const worlds = worldIdx >= 0 ? [WORLDS[worldIdx]] : WORLDS.filter(v => !v.review);
  const base = worlds.flatMap(v => [...v.pools[a][st], ...(st > 0 ? v.pools[a][st - 1] : [])]);
  const pool = mixPool(base, worlds.flatMap(v => advFor(v, x)), advRatio(effOf(age, level), 1, false));
  const ctx = { lang, age: a, x, stage: st, n: Math.min(6, optionCount(a, st) + x), used: new Set() };
  return buildQuestions(lang, pool, count, ctx);
}
