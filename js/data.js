// محتوى التطبيق: الأشياء والأسماء بالعربية والإنجليزية
// كل عنصر: id, e (الرسم), ar, en, cat, و arDef (الاسم المعرّف) عند الحاجة

export const COLORS = [
  { id: 'red',    ar: 'أحمر',   arDef: 'الأحمر',   en: 'red',    hex: '#ef4444' },
  { id: 'blue',   ar: 'أزرق',   arDef: 'الأزرق',   en: 'blue',   hex: '#3b82f6' },
  { id: 'yellow', ar: 'أصفر',   arDef: 'الأصفر',   en: 'yellow', hex: '#facc15' },
  { id: 'green',  ar: 'أخضر',   arDef: 'الأخضر',   en: 'green',  hex: '#22c55e' },
  { id: 'orange', ar: 'برتقالي', arDef: 'البرتقالي', en: 'orange', hex: '#fb923c' },
  { id: 'purple', ar: 'بنفسجي', arDef: 'البنفسجي', en: 'purple', hex: '#a855f7' },
  { id: 'pink',   ar: 'وردي',   arDef: 'الوردي',   en: 'pink',   hex: '#f472b6' },
  { id: 'brown',  ar: 'بني',    arDef: 'البني',    en: 'brown',  hex: '#92400e' },
  { id: 'white',  ar: 'أبيض',   arDef: 'الأبيض',   en: 'white',  hex: '#ffffff' },
  { id: 'black',  ar: 'أسود',   arDef: 'الأسود',   en: 'black',  hex: '#1f2937' },
  { id: 'grey',   ar: 'رمادي',  arDef: 'الرمادي',  en: 'grey',   hex: '#9ca3af' },
];
// مستوى الصعوبة: أي الألوان تظهر لكل عمر
export const COLOR_LEVELS = [
  ['red', 'blue', 'yellow', 'green'],
  ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink', 'brown'],
  COLORS.map(c => c.id),
];

export const COLOR_MIX = [
  { a: 'red', b: 'yellow', r: 'orange' },
  { a: 'blue', b: 'yellow', r: 'green' },
  { a: 'red', b: 'blue', r: 'purple' },
  { a: 'red', b: 'white', r: 'pink' },
  { a: 'black', b: 'white', r: 'grey' },
];

export const SHAPES = [
  { id: 'circle',    ar: 'دائرة',   arDef: 'الدائرة',  en: 'circle',    sides: 0, lvl: 0 },
  { id: 'square',    ar: 'مربع',    arDef: 'المربع',   en: 'square',    sides: 4, lvl: 0 },
  { id: 'triangle',  ar: 'مثلث',    arDef: 'المثلث',   en: 'triangle',  sides: 3, lvl: 0 },
  { id: 'star',      ar: 'نجمة',    arDef: 'النجمة',   en: 'star',      sides: -1, lvl: 0 },
  { id: 'heart',     ar: 'قلب',     arDef: 'القلب',    en: 'heart',     sides: -1, lvl: 0 },
  { id: 'rectangle', ar: 'مستطيل',  arDef: 'المستطيل', en: 'rectangle', sides: 4, lvl: 1 },
  { id: 'diamond',   ar: 'معيّن',   arDef: 'المعيّن',  en: 'diamond',   sides: 4, lvl: 1 },
  { id: 'oval',      ar: 'شكل بيضاوي', arDef: 'الشكل البيضاوي', en: 'oval', sides: -1, lvl: 1 },
  { id: 'pentagon',  ar: 'شكل خماسي', arDef: 'الشكل الخماسي', en: 'pentagon', sides: 5, lvl: 2 },
  { id: 'hexagon',   ar: 'شكل سداسي', arDef: 'الشكل السداسي', en: 'hexagon',  sides: 6, lvl: 2 },
];

// أشياء من الحياة لأشكالها
export const SHAPE_OBJECTS = [
  { e: '⚽', shape: 'circle' }, { e: '🍕', shape: 'triangle' }, { e: '🚪', shape: 'rectangle' },
  { e: '🥚', shape: 'oval' }, { e: '🎲', shape: 'square' }, { e: '🍩', shape: 'circle' },
  { e: '⭐', shape: 'star' }, { e: '💝', shape: 'heart' }, { e: '📱', shape: 'rectangle' },
];

const I = (id, e, ar, en, cat, extra = {}) => ({ id, e, ar, en, cat, ...extra });

export const ITEMS = [
  // الحيوانات
  I('cat', '🐱', 'قطة', 'cat', 'animal'),
  I('dog', '🐶', 'كلب', 'dog', 'animal'),
  I('cow', '🐮', 'بقرة', 'cow', 'animal'),
  I('sheep', '🐑', 'خروف', 'sheep', 'animal'),
  I('chicken', '🐔', 'دجاجة', 'chicken', 'animal'),
  I('rooster', '🐓', 'ديك', 'rooster', 'animal'),
  I('duck', '🦆', 'بطة', 'duck', 'animal', { fly: 1 }),
  I('horse', '🐴', 'حصان', 'horse', 'animal'),
  I('camel', '🐫', 'جمل', 'camel', 'animal'),
  I('elephant', '🐘', 'فيل', 'elephant', 'animal', { color: 'grey' }),
  I('lion', '🦁', 'أسد', 'lion', 'animal'),
  I('tiger', '🐯', 'نمر', 'tiger', 'animal'),
  I('monkey', '🐒', 'قرد', 'monkey', 'animal'),
  I('giraffe', '🦒', 'زرافة', 'giraffe', 'animal'),
  I('zebra', '🦓', 'حمار وحشي', 'zebra', 'animal', { arDef: 'الحمار الوحشي' }),
  I('bear', '🐻', 'دب', 'bear', 'animal', { color: 'brown' }),
  I('rabbit', '🐰', 'أرنب', 'rabbit', 'animal'),
  I('turtle', '🐢', 'سلحفاة', 'turtle', 'animal'),
  I('fish', '🐟', 'سمكة', 'fish', 'animal', { sea: 1 }),
  I('dolphin', '🐬', 'دلفين', 'dolphin', 'animal', { sea: 1 }),
  I('whale', '🐳', 'حوت', 'whale', 'animal', { sea: 1, color: 'blue' }),
  I('octopus', '🐙', 'أخطبوط', 'octopus', 'animal', { sea: 1 }),
  I('butterfly', '🦋', 'فراشة', 'butterfly', 'animal', { fly: 1 }),
  I('bee', '🐝', 'نحلة', 'bee', 'animal', { fly: 1 }),
  I('frog', '🐸', 'ضفدع', 'frog', 'animal', { color: 'green' }),
  I('owl', '🦉', 'بومة', 'owl', 'animal', { fly: 1 }),
  I('penguin', '🐧', 'بطريق', 'penguin', 'animal'),
  I('snake', '🐍', 'أفعى', 'snake', 'animal'),
  I('crocodile', '🐊', 'تمساح', 'crocodile', 'animal'),
  I('mouse', '🐭', 'فأر', 'mouse', 'animal'),
  I('goat', '🐐', 'ماعز', 'goat', 'animal'),
  I('ant', '🐜', 'نملة', 'ant', 'animal'),
  I('snail', '🐌', 'حلزون', 'snail', 'animal'),
  I('parrot', '🦜', 'ببغاء', 'parrot', 'animal', { fly: 1 }),
  I('flamingo', '🦩', 'طائر الفلامنغو', 'flamingo', 'animal', { fly: 1, color: 'pink' }),

  // الفواكه
  I('apple', '🍎', 'تفاحة', 'apple', 'fruit', { color: 'red' }),
  I('banana', '🍌', 'موزة', 'banana', 'fruit', { color: 'yellow' }),
  I('grapes', '🍇', 'عنب', 'grapes', 'fruit', { color: 'purple' }),
  I('orange', '🍊', 'برتقالة', 'orange', 'fruit', { color: 'orange' }),
  I('strawberry', '🍓', 'فراولة', 'strawberry', 'fruit', { color: 'red' }),
  I('watermelon', '🍉', 'بطيخ', 'watermelon', 'fruit'),
  I('pineapple', '🍍', 'أناناس', 'pineapple', 'fruit'),
  I('mango', '🥭', 'مانجو', 'mango', 'fruit'),
  I('pear', '🍐', 'كمثرى', 'pear', 'fruit', { color: 'green' }),
  I('cherry', '🍒', 'كرز', 'cherries', 'fruit', { color: 'red' }),
  I('lemon', '🍋', 'ليمون', 'lemon', 'fruit', { color: 'yellow' }),
  I('kiwi', '🥝', 'كيوي', 'kiwi', 'fruit'),
  I('coconut', '🥥', 'جوز هند', 'coconut', 'fruit', { arDef: 'جوز الهند', color: 'brown' }),
  I('peach', '🍑', 'خوخ', 'peach', 'fruit'),
  I('blueberry', '🫐', 'توت أزرق', 'blueberries', 'fruit', { arDef: 'التوت الأزرق' }),
  // الخضار
  I('carrot', '🥕', 'جزر', 'carrot', 'veg', { color: 'orange' }),
  I('tomato', '🍅', 'طماطم', 'tomato', 'veg', { color: 'red', amb: 1 }),
  I('cucumber', '🥒', 'خيار', 'cucumber', 'veg', { color: 'green' }),
  I('corn', '🌽', 'ذرة', 'corn', 'veg', { color: 'yellow' }),
  I('potato', '🥔', 'بطاطس', 'potato', 'veg', { color: 'brown' }),
  I('eggplant', '🍆', 'باذنجان', 'eggplant', 'veg', { color: 'purple' }),
  I('broccoli', '🥦', 'بروكلي', 'broccoli', 'veg', { color: 'green' }),
  I('onion', '🧅', 'بصل', 'onion', 'veg'),
  I('pepper', '🫑', 'فلفل', 'pepper', 'veg', { color: 'green' }),
  I('garlic', '🧄', 'ثوم', 'garlic', 'veg', { color: 'white' }),
  I('lettuce', '🥬', 'خس', 'lettuce', 'veg', { color: 'green' }),

  // جسم الإنسان
  I('eye', '👁️', 'عين', 'eye', 'body'),
  I('ear', '👂', 'أذن', 'ear', 'body'),
  I('nose', '👃', 'أنف', 'nose', 'body'),
  I('mouth', '👄', 'فم', 'mouth', 'body'),
  I('hand', '✋', 'يد', 'hand', 'body'),
  I('foot', '🦶', 'قدم', 'foot', 'body'),
  I('tooth', '🦷', 'سن', 'tooth', 'body'),
  I('tongue', '👅', 'لسان', 'tongue', 'body'),
  I('brain', '🧠', 'دماغ', 'brain', 'body'),
  I('arm', '💪', 'ذراع', 'arm', 'body'),
  I('leg', '🦵', 'ساق', 'leg', 'body'),
  I('finger', '☝️', 'إصبع', 'finger', 'body'),

  // المواصلات
  I('car', '🚗', 'سيارة', 'car', 'transport', { color: 'red' }),
  I('bus', '🚌', 'حافلة', 'bus', 'transport'),
  I('bicycle', '🚲', 'دراجة', 'bicycle', 'transport'),
  I('airplane', '✈️', 'طائرة', 'airplane', 'transport', { air: 1 }),
  I('train', '🚂', 'قطار', 'train', 'transport'),
  I('ship', '🚢', 'سفينة', 'ship', 'transport', { water: 1 }),
  I('helicopter', '🚁', 'طائرة مروحية', 'helicopter', 'transport', { air: 1, arDef: 'الطائرة المروحية' }),
  I('ambulance', '🚑', 'سيارة إسعاف', 'ambulance', 'transport', { arDef: 'سيارة الإسعاف' }),
  I('firetruck', '🚒', 'سيارة إطفاء', 'fire truck', 'transport', { arDef: 'سيارة الإطفاء', color: 'red' }),
  I('rocket', '🚀', 'صاروخ', 'rocket', 'transport', { air: 1 }),
  I('motorcycle', '🏍️', 'دراجة نارية', 'motorcycle', 'transport', { arDef: 'الدراجة النارية' }),
  I('tractor', '🚜', 'جرار زراعي', 'tractor', 'transport', { arDef: 'الجرار الزراعي' }),
  I('boat', '⛵', 'قارب', 'sailboat', 'transport', { water: 1 }),
  I('truck', '🚚', 'شاحنة', 'truck', 'transport'),
  I('police_car', '🚓', 'سيارة شرطة', 'police car', 'transport', { arDef: 'سيارة الشرطة' }),
  I('taxi', '🚕', 'سيارة أجرة', 'taxi', 'transport', { arDef: 'سيارة الأجرة', color: 'yellow' }),

  // البيت
  I('bed', '🛏️', 'سرير', 'bed', 'furniture'),
  I('chair', '🪑', 'كرسي', 'chair', 'furniture'),
  I('sofa', '🛋️', 'أريكة', 'sofa', 'furniture'),
  I('door', '🚪', 'باب', 'door', 'furniture'),
  I('window', '🪟', 'نافذة', 'window', 'furniture'),
  I('tv', '📺', 'تلفاز', 'TV', 'furniture'),
  I('lamp', '💡', 'مصباح', 'light bulb', 'furniture'),
  I('clock', '⏰', 'ساعة', 'clock', 'furniture'),
  I('bathtub', '🛁', 'حوض استحمام', 'bathtub', 'furniture', { arDef: 'حوض الاستحمام' }),
  // أغراض
  I('key', '🔑', 'مفتاح', 'key', 'object'),
  I('scissors', '✂️', 'مقص', 'scissors', 'object'),
  I('spoon', '🥄', 'ملعقة', 'spoon', 'object'),
  I('cup', '☕', 'فنجان', 'cup', 'object'),
  I('pencil', '✏️', 'قلم', 'pencil', 'object'),
  I('book', '📕', 'كتاب', 'book', 'object', { color: 'red' }),
  I('ball', '⚽', 'كرة', 'ball', 'object'),
  I('teddy', '🧸', 'دبدوب', 'teddy bear', 'object', { color: 'brown' }),
  I('soap', '🧼', 'صابون', 'soap', 'object'),
  I('toothbrush', '🪥', 'فرشاة أسنان', 'toothbrush', 'object', { arDef: 'فرشاة الأسنان' }),
  I('umbrella', '☂️', 'مظلة', 'umbrella', 'object'),
  I('gift', '🎁', 'هدية', 'gift', 'object'),
  I('balloon', '🎈', 'بالون', 'balloon', 'object', { color: 'red' }),
  // الملابس
  I('shirt', '👕', 'قميص', 'shirt', 'clothes', { color: 'blue' }),
  I('pants', '👖', 'بنطال', 'pants', 'clothes', { color: 'blue' }),
  I('dress', '👗', 'فستان', 'dress', 'clothes'),
  I('socks', '🧦', 'جوارب', 'socks', 'clothes'),
  I('shoe', '👟', 'حذاء', 'shoe', 'clothes'),
  I('cap', '🧢', 'قبعة', 'cap', 'clothes', { color: 'blue' }),
  I('gloves', '🧤', 'قفازات', 'gloves', 'clothes'),
  I('scarf', '🧣', 'وشاح', 'scarf', 'clothes'),
  I('glasses', '👓', 'نظارة', 'glasses', 'clothes'),
  I('coat', '🧥', 'معطف', 'coat', 'clothes'),

  // المهن
  I('doctor', '🧑‍⚕️', 'طبيب', 'doctor', 'job', { tool: '🩺' }),
  I('teacher', '🧑‍🏫', 'معلم', 'teacher', 'job', { tool: '📚' }),
  I('firefighter', '🧑‍🚒', 'رجل إطفاء', 'firefighter', 'job', { tool: '🧯', arDef: 'رجل الإطفاء' }),
  I('police', '👮', 'شرطي', 'police officer', 'job', { tool: '🚓' }),
  I('chef', '🧑‍🍳', 'طباخ', 'chef', 'job', { tool: '🍳' }),
  I('farmer', '🧑‍🌾', 'مزارع', 'farmer', 'job', { tool: '🚜' }),
  I('builder', '👷', 'عامل بناء', 'builder', 'job', { tool: '🧱', arDef: 'عامل البناء' }),
  I('pilot', '🧑‍✈️', 'طيار', 'pilot', 'job', { tool: '✈️' }),
  I('astronaut', '🧑‍🚀', 'رائد فضاء', 'astronaut', 'job', { tool: '🚀', arDef: 'رائد الفضاء' }),
  I('mechanic', '🧑‍🔧', 'ميكانيكي', 'mechanic', 'job', { tool: '🔧' }),
  I('painter', '🧑‍🎨', 'رسام', 'painter', 'job', { tool: '🎨' }),
  I('scientist', '🧑‍🔬', 'عالِم', 'scientist', 'job', { tool: '🔬' }),
  I('programmer', '🧑‍💻', 'مبرمج', 'programmer', 'job', { tool: '💻' }),

  // الطبيعة والطقس
  I('sun', '☀️', 'شمس', 'sun', 'nature', { color: 'yellow' }),
  I('moon', '🌙', 'قمر', 'moon', 'nature'),
  I('starn', '⭐', 'نجمة', 'star', 'nature', { color: 'yellow' }),
  I('cloud', '☁️', 'غيمة', 'cloud', 'nature', { color: 'white' }),
  I('rain', '🌧️', 'مطر', 'rain', 'nature'),
  I('snow', '❄️', 'ثلج', 'snow', 'nature'),
  I('rainbow', '🌈', 'قوس قزح', 'rainbow', 'nature', { arDef: 'قوس قزح' }),
  I('lightning', '⚡', 'برق', 'lightning', 'nature', { color: 'yellow' }),
  I('tree', '🌳', 'شجرة', 'tree', 'nature', { color: 'green' }),
  I('flower', '🌸', 'زهرة', 'flower', 'nature', { color: 'pink' }),
  I('sea', '🌊', 'بحر', 'sea', 'nature', { color: 'blue' }),
  I('mountain', '⛰️', 'جبل', 'mountain', 'nature'),
  I('volcano', '🌋', 'بركان', 'volcano', 'nature'),
  I('fire', '🔥', 'نار', 'fire', 'nature'),
  I('earth', '🌍', 'الكرة الأرضية', 'Earth', 'nature', { arDef: 'الكرة الأرضية' }),
  I('cactus', '🌵', 'صبّار', 'cactus', 'nature', { color: 'green' }),
];

export const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));

// أسماء الفئات (للسؤال: أي واحد لا ينتمي؟)
export const CAT_NAMES = {
  animal: ['الحيوانات', 'animals'], fruit: ['الفواكه', 'fruits'], veg: ['الخضار', 'vegetables'],
  body: ['أعضاء الجسم', 'body parts'], transport: ['المواصلات', 'vehicles'], furniture: ['أثاث البيت', 'furniture'],
  object: ['الأغراض', 'things'], clothes: ['الملابس', 'clothes'], job: ['المهن', 'jobs'], nature: ['الطبيعة', 'nature'],
};

// أسئلة معلومات منتقاة. a = الإجابة، not = عناصر لا تصلح كخيارات خاطئة، from = فئات الخيارات الخاطئة
const F = (ar, en, a, from, age = 0, not = [], ex = null) => ({ ar, en, a, from, age, not, ex });
export const FACTS = {
  animal: [
    // مستوى متقدم (age 3): للمتوسط والصعب، مع جملة توضيح
    F("أي حيوان بحري من الثدييات؟", "Which sea animal is a mammal?", ["dolphin", "whale"], ["fish", "octopus", "turtle", "penguin", "crocodile", "frog"], 3, [], ["الدلفين والحوت من الثدييات: يتنفسان الهواء ويُرضعان صغارهما", "Dolphins and whales are mammals: they breathe air and feed their babies milk."]),
    F("أي حيوان من الزواحف؟", "Which animal is a reptile?", ["crocodile", "snake", "turtle"], ["frog", "fish", "dolphin", "penguin", "mouse", "rabbit", "bee", "octopus"], 3, [], ["الزواحف جلدها مغطى بالحراشف، مثل التمساح والأفعى والسلحفاة", "Reptiles have scaly skin, like crocodiles, snakes and turtles."]),
    F("أي حيوان يتنفس بالخياشيم؟", "Which animal breathes through gills?", ["fish"], ["dolphin", "whale", "turtle", "penguin", "crocodile", "duck", "snake"], 3, [], ["السمكة تأخذ الأكسجين من الماء بالخياشيم، أما الدلفين فيصعد ليتنفس الهواء", "Fish take oxygen from the water with their gills; dolphins swim up to breathe air."]),
    F("أي حيوان يبدأ حياته شرغوفاً في الماء؟", "Which animal starts life as a tadpole?", ["frog"], ["fish", "turtle", "crocodile", "duck", "snail", "butterfly", "penguin"], 3, [], ["الضفدع يبدأ شرغوفاً بذيل في الماء، ثم تنمو له أرجل ويخرج إلى اليابسة", "A frog starts as a tadpole with a tail, then grows legs and hops onto land."]),
    F("أي حيوان يبدأ حياته يرقة ثم يصبح شرنقة؟", "Which animal starts as a caterpillar, then makes a cocoon?", ["butterfly"], ["snail", "mouse", "owl", "parrot", "fish", "rabbit", "frog"], 3, [], ["الفراشة تبدأ يرقة، ثم تصنع شرنقة، ثم تخرج منها فراشة بأجنحة", "A butterfly starts as a caterpillar, makes a cocoon, then comes out with wings."]),
    F("أي حيوان ليس له عظام؟", "Which animal has no bones?", ["octopus", "snail"], ["fish", "frog", "snake", "mouse", "rabbit", "owl", "turtle", "crocodile"], 3, [], ["الأخطبوط والحلزون جسمهما طري بلا عظام، والحلزون تحميه قوقعته الصلبة", "Octopuses and snails have soft bodies with no bones; a snail is protected by its hard shell."]),
    F("أي حيوان يأكل النباتات فقط؟", "Which animal eats only plants?", ["cow", "giraffe", "rabbit", "sheep", "horse", "zebra", "goat", "camel", "elephant"], ["lion", "tiger", "crocodile", "owl", "snake", "penguin", "dolphin"], 3, [], ["الحيوانات العاشبة تأكل النباتات فقط، أما الأسد والنمر فمن آكلات اللحوم", "Herbivores eat only plants, while lions and tigers eat meat."]),
    F("أي حيوان ينام معظم الشتاء؟", "Which animal sleeps through most of the winter?", ["bear"], ["camel", "horse", "cow", "penguin", "owl", "lion", "giraffe", "monkey"], 3, [], ["الدب يأكل كثيراً في الخريف، ثم ينام في الشتاء نوماً طويلاً يسمى السُّبات", "A bear eats a lot in autumn, then sleeps through winter. This long sleep is called hibernation."]),
    F("أي حيوان له ثمانية أذرع؟", "Which animal has eight arms?", ["octopus"], ["ant", "bee", "butterfly", "fish", "snail", "crocodile", "turtle"], 3, [], ["الأخطبوط له ثمانية أذرع، أما الحشرات مثل النملة فلها ستة أرجل", "An octopus has eight arms, while insects like ants have six legs."]),
    F('أي حيوان يعيش في البحر؟', 'Which animal lives in the sea?', ['fish', 'dolphin', 'whale', 'octopus'], ['animal'], 0, ['duck', 'crocodile', 'penguin', 'frog', 'turtle']),
    F('أي حيوان يطير؟', 'Which animal can fly?', ['butterfly', 'bee', 'owl', 'parrot'], ['animal'], 0, ['duck', 'chicken', 'rooster', 'flamingo']),
    F('أي حيوان يعطينا الحليب؟', 'Which animal gives us milk?', ['cow'], ['animal'], 0, ['goat', 'camel', 'sheep', 'horse']),
    F('أي حيوان يعطينا البيض؟', 'Which animal gives us eggs?', ['chicken'], ['animal'], 0, ['duck', 'rooster', 'turtle', 'snake', 'fish', 'frog', 'crocodile', 'owl', 'parrot', 'penguin', 'snail', 'ant', 'bee', 'butterfly', 'flamingo', 'octopus']),
    F('أي حيوان له رقبة طويلة جداً؟', 'Which animal has a very long neck?', ['giraffe'], ['animal'], 0, ['flamingo', 'camel']),
    F('أي حيوان له خرطوم طويل؟', 'Which animal has a long trunk?', ['elephant'], ['animal']),
    F('أي حيوان يصنع العسل؟', 'Which animal makes honey?', ['bee'], ['animal'], 1),
    F('أي حيوان يحمل بيته على ظهره؟', 'Which animal carries its home on its back?', ['turtle', 'snail'], ['animal'], 1),
    F('أي حيوان يحب أكل الجزر؟', 'Which animal loves to eat carrots?', ['rabbit'], ['animal'], 0, ['horse', 'goat', 'sheep', 'cow']),
    F('من هو ملك الغابة؟', 'Who is the king of the jungle?', ['lion'], ['animal'], 1),
    F('أي حيوان يسمونه سفينة الصحراء؟', 'Which animal is called the ship of the desert?', ['camel'], ['animal'], 2),
    F('أي حيوان يحب أكل الموز؟', 'Which animal loves bananas?', ['monkey'], ['animal'], 0, ['parrot', 'elephant']),
    F('أي حيوان مخطط بالأبيض والأسود؟', 'Which animal has black and white stripes?', ['zebra'], ['animal'], 1, ['penguin', 'tiger', 'bee', 'cow']),
    F('أي طائر لا يطير ويعيش في الجليد؟', 'Which bird cannot fly and lives on the ice?', ['penguin'], ['animal'], 2),
    F('أي حيوان يستيقظ في الليل ويرى في الظلام؟', 'Which bird is awake at night?', ['owl'], ['animal'], 2, ['snail', 'frog', 'mouse', 'cat', 'lion', 'tiger', 'bear', 'snake', 'crocodile', 'frog']),
  ],
  food: [
    // مستوى متقدم (age 3): للمتوسط والصعب، مع جملة توضيح
    F("أي نبات نأكل جذره؟", "Which plant do we eat the root of?", ["carrot"], ["lettuce", "broccoli", "corn", "tomato", "apple", "cucumber", "banana", "eggplant"], 3, [], ["الجزر جذر ينمو تحت التراب، ويخزّن الغذاء للنبات", "A carrot is a root. It grows under the soil and stores food for the plant."]),
    F("أي نبات نأكل أوراقه؟", "Which plant do we eat the leaves of?", ["lettuce"], ["carrot", "potato", "corn", "tomato", "apple", "banana", "onion", "eggplant"], 3, [], ["الخس نأكل أوراقه الخضراء، والأوراق تصنع غذاء النبات من ضوء الشمس", "We eat the green leaves of lettuce. Leaves make food for the plant from sunlight."]),
    F("أي نبات نأكل أزهاره؟", "Which plant do we eat the flowers of?", ["broccoli"], ["lettuce", "carrot", "potato", "apple", "onion", "corn", "cucumber"], 3, [], ["البروكلي أزهار صغيرة كثيرة نقطفها قبل أن تتفتح", "Broccoli is lots of tiny flowers picked before they open."]),
    F("أي واحد نطبخه كالخضار لكنه في علم النبات ثمرة لأن فيه بذوراً؟", "Which one do we cook like a vegetable, but is really a fruit because it has seeds?", ["tomato", "cucumber", "pepper", "eggplant"], ["carrot", "potato", "onion", "lettuce", "garlic", "broccoli"], 3, [], ["كل ما فيه بذور هو ثمرة، مثل الطماطم والخيار والفلفل", "Anything with seeds inside is a fruit, like tomatoes, cucumbers and peppers."]),
    F("أي فاكهة بذورها على سطحها من الخارج؟", "Which fruit has its seeds on the outside?", ["strawberry"], ["apple", "banana", "orange", "grapes", "watermelon", "mango", "peach", "cherry"], 3, [], ["الفراولة عليها نحو مئتي بذرة صغيرة من الخارج", "A strawberry has about two hundred tiny seeds on the outside."]),
    F("من أي حبوب نصنع الفشار؟", "Which grain do we make popcorn from?", ["corn"], ["potato", "carrot", "onion", "garlic", "coconut", "broccoli", "apple"], 3, [], ["في حبة الذرة قليل من الماء، فإذا سخنت تحوّل إلى بخار وانفجرت الحبة فشاراً", "A corn kernel has a little water inside. When it gets hot, the water turns to steam and the kernel pops!"]),
    F("أي فاكهة تنمو على نخلة طويلة في البلاد الحارة؟", "Which fruit grows on a tall palm tree in hot countries?", ["coconut"], ["apple", "pear", "cherry", "strawberry", "grapes", "peach", "blueberry"], 3, [], ["جوز الهند ثمرة نخلة جوز الهند، وفي داخله ماء حلو", "A coconut is the fruit of the coconut palm, and it has sweet water inside."]),
    F('أي فاكهة يحبها القرد؟', 'Which fruit do monkeys love?', ['banana'], ['fruit']),
    F('أي واحدة طعمها حامض جداً؟', 'Which one tastes very sour?', ['lemon'], ['fruit', 'veg'], 1, ['kiwi', 'pineapple', 'cherry', 'tomato', 'onion', 'garlic', 'orange', 'strawberry', 'blueberry', 'grapes', 'peach', 'mango']),
    F('أي خضار يحبه الأرنب؟', 'Which vegetable do rabbits love?', ['carrot'], ['veg'], 0, ['lettuce', 'broccoli', 'cucumber']),
    F('من أي شيء نصنع البطاطس المقلية؟', 'What do we make French fries from?', ['potato'], ['veg', 'fruit'], 1),
    F('أي فاكهة كبيرة وخضراء من الخارج وحمراء من الداخل؟', 'Which fruit is green outside and red inside?', ['watermelon'], ['fruit'], 2, ['kiwi', 'pear', 'apple', 'strawberry', 'mango']),
    F('أي فاكهة لها تاج من الأوراق؟', 'Which fruit has a crown of leaves?', ['pineapple'], ['fruit'], 1, ['strawberry']),
    F('أي واحدة تجعلنا نبكي عندما نقطعها؟', 'Which one makes us cry when we cut it?', ['onion'], ['veg', 'fruit'], 2, ['garlic', 'pepper']),
    F('من أي شيء نصنع عصير البرتقال؟', 'What do we make orange juice from?', ['orange'], ['fruit', 'veg'], 0, ['mango', 'peach', 'carrot']),
    F('أي واحدة نصنع منها الزبيب؟', 'Which fruit do we make raisins from?', ['grapes'], ['fruit'], 2, ['blueberry', 'cherry', 'kiwi']),
  ],
  body: [
    // مستوى متقدم (age 3): للمتوسط والصعب، مع جملة توضيح
    F("بأي عضو نفكّر ونتعلّم؟", "Which organ do we think and learn with?", ["brain"], ["eye", "ear", "hand", "foot", "tongue", "nose", "arm"], 3, [], ["الدماغ يتحكم في الجسم كله، ويرسل الأوامر عبر الأعصاب", "The brain controls the whole body and sends messages through the nerves."]),
    F("في أي جزء من الجسم توجد أصغر عظمة؟", "Where is the smallest bone in the body?", ["ear"], ["finger", "foot", "hand", "nose", "leg", "arm"], 3, [], ["أصغر عظمة في الجسم داخل الأذن، واسمها الرِّكاب، وتساعدنا على السمع", "The smallest bone is inside the ear. It is called the stirrup and helps us hear."]),
    F("في أي جزء من الجسم توجد أطول عظمة؟", "Where is the longest bone in the body?", ["leg"], ["arm", "finger", "hand", "nose", "ear", "foot"], 3, [], ["أطول عظمة هي عظمة الفخذ في الساق، وهي أيضاً من أقوى العظام", "The longest bone is the thigh bone in the leg. It is one of the strongest bones too."]),
    F("بأي عضو نميّز الحلو والمالح والحامض؟", "Which part tells sweet, salty and sour apart?", ["tongue"], ["foot", "ear", "leg", "eye", "hand", "finger"], 3, [], ["على اللسان آلاف البراعم الصغيرة التي تتذوق الطعام", "The tongue has thousands of tiny taste buds."]),
    F("أي عضو فيه بؤبؤ يضيق في الضوء القوي؟", "Which part has a pupil that gets smaller in bright light?", ["eye"], ["ear", "nose", "mouth", "hand", "tongue", "finger"], 3, [], ["البؤبؤ فتحة في العين يدخل منها الضوء، فيضيق في الضوء ويتسع في الظلام", "The pupil is the hole that lets light into the eye. It gets smaller in light and bigger in the dark."]),
    F('بماذا نرى؟', 'What do we see with?', ['eye'], ['body']),
    F('بماذا نسمع؟', 'What do we hear with?', ['ear'], ['body']),
    F('بماذا نشمّ الزهور؟', 'What do we smell flowers with?', ['nose'], ['body']),
    F('بماذا نتذوق الطعام؟', 'What do we taste food with?', ['tongue'], ['body'], 0, ['mouth', 'tooth', 'nose']),
    F('بماذا نمشي؟', 'What do we walk with?', ['foot'], ['body'], 0, ['leg']),
    F('بماذا نمسك الأشياء؟', 'What do we hold things with?', ['hand'], ['body'], 0, ['finger', 'arm']),
    F('بماذا نمضغ الطعام؟', 'What do we chew food with?', ['tooth'], ['body'], 0, ['mouth', 'tongue']),
    F('بماذا نفكر؟', 'What do we think with?', ['brain'], ['body'], 1),
    F('ماذا نغسل قبل الأكل؟', 'What do we wash before eating?', ['hand'], ['body'], 0, ['finger', 'arm', 'mouth', 'tooth', 'tongue']),
    F('ماذا ننظف بالفرشاة كل يوم؟', 'What do we brush every day?', ['tooth'], ['body'], 0, ['mouth', 'tongue']),
  ],
  transport: [
    // مستوى متقدم (age 3): للمتوسط والصعب، مع جملة توضيح
    F("أي مركبة تستطيع أن تبقى ثابتة في الهواء؟", "Which vehicle can stay still in the air?", ["helicopter"], ["airplane", "rocket", "ship", "bus", "train"], 3, [], ["الطائرة المروحية ترتفع بمراوحها الدوّارة، فتقف في الهواء وتهبط في مكان صغير", "A helicopter lifts up with spinning blades, so it can hover and land in a small space."]),
    F("أي وسيلة تتحرك بلا وقود ولا كهرباء؟", "Which one moves without fuel or electricity?", ["bicycle"], ["car", "bus", "motorcycle", "airplane", "truck", "train", "rocket"], 3, [], ["الدراجة تتحرك بقوة أرجلنا، فلا تلوّث الهواء وتقوّي أجسامنا", "A bicycle moves with the power of our legs, so it keeps the air clean and makes us strong."]),
    F("أي مركبة تخرج من الغلاف الجوي إلى الفضاء؟", "Which vehicle can leave the atmosphere and go to space?", ["rocket"], ["airplane", "helicopter", "ship", "train", "bus", "car"], 3, [], ["الصاروخ يحرق وقوداً كثيراً جداً، ليندفع بسرعة كبيرة إلى الفضاء", "A rocket burns lots of fuel to push itself very fast into space."]),
    F("أي واحدة ثقيلة جداً لكنها تطفو على الماء؟", "Which one is very heavy but floats on water?", ["ship"], ["train", "car", "truck", "bus", "rocket", "airplane", "motorcycle"], 3, [], ["السفينة تطفو لأن شكلها الواسع يدفع كمية كبيرة من الماء", "A ship floats because its wide shape pushes away lots of water."]),
    F("أي مركبة تحرث الأرض وتساعد المزارع؟", "Which vehicle plows the fields for the farmer?", ["tractor"], ["bus", "taxi", "ambulance", "police_car", "car", "motorcycle"], 3, [], ["الجرار الزراعي له عجلات كبيرة قوية، يجرّ المحراث في الحقول الطينية", "A tractor has big strong wheels to pull the plow through muddy fields."]),
    F('أي واحدة تطير في السماء؟', 'Which one flies in the sky?', ['airplane', 'helicopter', 'rocket'], ['transport']),
    F('أي واحدة تسير في البحر؟', 'Which one sails on the sea?', ['ship', 'boat'], ['transport']),
    F('أي واحدة تسير على سكة حديد؟', 'Which one runs on rails?', ['train'], ['transport']),
    F('أي سيارة تطفئ الحريق؟', 'Which one puts out fires?', ['firetruck'], ['transport']),
    F('أي سيارة تنقل المرضى إلى المستشفى؟', 'Which one takes sick people to hospital?', ['ambulance'], ['transport'], 0, ['helicopter']),
    F('أي واحدة تذهب إلى الفضاء؟', 'Which one goes to space?', ['rocket'], ['transport']),
    F('أي واحدة نحركها بأرجلنا؟', 'Which one do we pedal with our legs?', ['bicycle'], ['transport']),
    F('أي واحدة يستخدمها المزارع في الحقل؟', 'Which one does a farmer use in the field?', ['tractor'], ['transport'], 1, ['truck']),
    F('أي واحدة تنقل الكثير من الركاب في المدينة؟', 'Which one carries many people around the city?', ['bus'], ['transport'], 1, ['train', 'airplane', 'ship']),
  ],
  home: [
    // مستوى متقدم (age 3): للمتوسط والصعب، مع جملة توضيح
    F("أي شيء يعمل بالكهرباء؟", "Which one works with electricity?", ["tv", "lamp"], ["chair", "bed", "book", "spoon", "cup", "ball", "umbrella", "door", "sofa", "pencil"], 3, [], ["التلفاز والمصباح يعملان بالكهرباء، ولا نلمس المقابس أبداً", "TVs and lamps work with electricity. Never touch the sockets!"]),
    F("أي شيء يزيل الجراثيم عن أيدينا؟", "Which one removes germs from our hands?", ["soap"], ["spoon", "cup", "teddy", "book", "pencil", "ball", "umbrella", "gift"], 3, [], ["نغسل أيدينا بالصابون عشرين ثانية لنقضي على الجراثيم", "We wash our hands with soap for twenty seconds to get rid of germs."]),
    F("أي شيء مصنوع من مادة لا ينفذ منها الماء؟", "Which one is made so that water cannot pass through?", ["umbrella"], ["book", "teddy", "pencil", "socks", "shirt", "scarf", "gift", "bed"], 3, [], ["المظلة مصنوعة من قماش خاص لا ينفذ منه الماء، فتحمينا من المطر", "An umbrella is made of special waterproof cloth, so it keeps us dry in the rain."]),
    F("أي شيء له عقربان يدوران؟", "Which one has two hands that go round?", ["clock"], ["lamp", "tv", "chair", "door", "cup", "book", "key"], 3, [], ["في الساعة عقرب قصير للساعات، وعقرب طويل للدقائق", "A clock has a short hand for the hours and a long hand for the minutes."]),
    F('أين ننام؟', 'Where do we sleep?', ['bed'], ['furniture'], 0, ['sofa']),
    F('على ماذا نجلس؟', 'What do we sit on?', ['chair'], ['furniture'], 0, ['sofa', 'bed', 'bathtub']),
    F('ماذا نلبس في أقدامنا؟', 'What do we wear on our feet?', ['shoe'], ['clothes'], 0, ['socks']),
    F('ماذا نلبس على رؤوسنا؟', 'What do we wear on our head?', ['cap'], ['clothes'], 0, ['glasses', 'scarf']),
    F('ماذا نستخدم لنفتح الباب؟', 'What do we use to open a locked door?', ['key'], ['object']),
    F('بماذا نأكل الحساء؟', 'What do we eat soup with?', ['spoon'], ['object'], 0, ['cup']),
    F('ماذا نلبس عندما يكون الجو بارداً؟', 'What do we wear when it is cold?', ['coat'], ['clothes'], 1, ['scarf', 'gloves', 'socks', 'pants', 'cap', 'shoe']),
    F('بماذا نقص الورق؟', 'What do we cut paper with?', ['scissors'], ['object']),
    F('بماذا نكتب؟', 'What do we write with?', ['pencil'], ['object']),
    F('ماذا نلبس في أيدينا في الشتاء؟', 'What do we wear on our hands in winter?', ['gloves'], ['clothes'], 1),
    F('بماذا نغسل أيدينا؟', 'What do we wash our hands with?', ['soap'], ['object']),
    F('بماذا ننظف أسناننا؟', 'What do we clean our teeth with?', ['toothbrush'], ['object']),
    F('ماذا يضيء الغرفة في الليل؟', 'What lights up the room at night?', ['lamp'], ['furniture'], 0, ['tv', 'window']),
    F('ماذا نقرأ؟', 'What do we read?', ['book'], ['object']),
    F('ماذا نستخدم عندما تمطر؟', 'What do we use when it rains?', ['umbrella'], ['object']),
    F('ماذا يخبرنا بالوقت؟', 'What tells us the time?', ['clock'], ['furniture'], 1, ['tv']),
  ],
  job: [
    // مستوى متقدم (age 3): للمتوسط والصعب، مع جملة توضيح
    F("من يلبس بدلة فيها أكسجين ليعمل حيث لا يوجد هواء؟", "Who wears a suit with oxygen to work where there is no air?", ["astronaut"], ["doctor", "teacher", "chef", "farmer", "pilot", "painter", "programmer", "mechanic"], 3, [], ["في الفضاء لا يوجد هواء، فيلبس رائد الفضاء بدلة فيها أكسجين", "There is no air in space, so astronauts wear suits with oxygen."]),
    F("من يكتب الأوامر التي تشغّل الحاسوب والتطبيقات؟", "Who writes the instructions that run computers and apps?", ["programmer"], ["doctor", "teacher", "chef", "farmer", "painter", "builder", "police"], 3, [], ["المبرمج يكتب الأوامر بلغة يفهمها الحاسوب، ومبرمج صنع هذه اللعبة!", "Programmers write instructions in a language computers understand. A programmer made this game!"]),
    F("من يتواصل مع برج المراقبة قبل الإقلاع؟", "Who talks to the control tower before take-off?", ["pilot"], ["chef", "farmer", "teacher", "painter", "doctor", "mechanic", "builder"], 3, [], ["الطيار يأخذ الإذن من برج المراقبة، حتى لا تقترب الطائرات من بعضها", "Pilots get permission from the control tower so planes stay safely apart."]),
    F("من يستخدم المجهر ليرى أشياء صغيرة جداً؟", "Who uses a microscope to see tiny things?", ["scientist"], ["chef", "farmer", "pilot", "painter", "builder", "police", "firefighter"], 3, [], ["المجهر يكبّر الأشياء مئات المرات، فيرى العالِم الجراثيم والخلايا", "A microscope makes things look hundreds of times bigger, so scientists can see germs and cells."]),
    F('من يعالج المرضى؟', 'Who helps sick people get better?', ['doctor'], ['job']),
    F('من يعلّمنا في المدرسة؟', 'Who teaches us at school?', ['teacher'], ['job']),
    F('من يطفئ النار؟', 'Who puts out fires?', ['firefighter'], ['job']),
    F('من يطبخ الطعام في المطعم؟', 'Who cooks food in a restaurant?', ['chef'], ['job']),
    F('من يزرع الخضار والفواكه؟', 'Who grows fruits and vegetables?', ['farmer'], ['job']),
    F('من يقود الطائرة؟', 'Who flies an airplane?', ['pilot'], ['job'], 0, ['astronaut']),
    F('من يسافر إلى الفضاء؟', 'Who travels to space?', ['astronaut'], ['job'], 0, ['pilot']),
    F('من يصلح السيارات؟', 'Who fixes cars?', ['mechanic'], ['job']),
    F('من يبني البيوت؟', 'Who builds houses?', ['builder'], ['job']),
    F('من يحافظ على أمن الناس؟', 'Who keeps people safe?', ['police'], ['job'], 0, ['firefighter', 'doctor']),
    F('من يرسم اللوحات؟', 'Who paints pictures?', ['painter'], ['job']),
    F('من يجري التجارب في المختبر؟', 'Who does experiments in a lab?', ['scientist'], ['job'], 1, ['doctor']),
    F('من يصنع البرامج على الحاسوب؟', 'Who writes computer programs?', ['programmer'], ['job'], 1, ['scientist']),
  ],
  nature: [
    // مستوى متقدم (age 3): للمتوسط والصعب، مع جملة توضيح
    F("أي واحد من هذه نجم؟", "Which one of these is a star?", ["sun"], ["moon", "earth", "cloud", "rainbow", "mountain", "volcano"], 3, [], ["الشمس نجم، وهي أقرب النجوم إلينا، لذلك نراها كبيرة ومضيئة", "The Sun is a star. It is the closest star to us, so it looks big and bright."]),
    F("أي واحد لا يضيء بنفسه بل يعكس ضوء الشمس؟", "Which one does not make its own light but reflects sunlight?", ["moon"], ["sun", "fire", "lightning", "volcano", "starn"], 3, [], ["القمر لا يضيء بنفسه، بل يعكس ضوء الشمس مثل المرآة", "The Moon does not make light. It reflects sunlight like a mirror."]),
    F("أي واحد يتكوّن عندما يمر ضوء الشمس في قطرات المطر؟", "Which one forms when sunlight shines through raindrops?", ["rainbow"], ["cloud", "snow", "lightning", "moon", "tree", "flower", "mountain"], 3, [], ["ضوء الشمس فيه كل الألوان، وقطرات المطر تفرّقها فيظهر قوس قزح", "Sunlight has all the colors in it. Raindrops spread them out into a rainbow."]),
    F("أي واحد يتكوّن من بخار الماء المتجمع في السماء؟", "Which one is made of water vapor gathered in the sky?", ["cloud"], ["sun", "moon", "rainbow", "lightning", "mountain", "tree"], 3, [], ["حرارة الشمس تبخّر الماء، فيصعد ويتجمع غيوماً، ثم ينزل مطراً", "The Sun heats water into vapor. It rises, gathers into clouds, then falls as rain."]),
    F("أي نبات يخزّن الماء في ساقه ليعيش في الصحراء؟", "Which plant stores water in its stem to live in the desert?", ["cactus"], ["tree", "flower", "lettuce", "broccoli", "corn", "carrot"], 3, [], ["الصبار يخزّن الماء في ساقه السميكة، وأشواكه تمنع الحيوانات من أكله", "A cactus stores water in its thick stem, and its spines stop animals from eating it."]),
    F("أي واحد نراه قبل أن نسمع صوت الرعد؟", "Which one do we see before we hear thunder?", ["lightning"], ["snow", "rainbow", "sun", "moon", "volcano", "tree"], 3, [], ["نرى البرق أولاً ثم نسمع الرعد، لأن الضوء أسرع من الصوت", "We see lightning first and hear thunder later, because light is faster than sound."]),
    F("أي واحد يخرج منه صخر منصهر اسمه الحمم؟", "Which one sends out melted rock called lava?", ["volcano"], ["mountain", "sea", "cloud", "tree", "sun"], 3, [], ["تحت الأرض صخور ذائبة حارة جداً، تخرج من فوهة البركان حمماً", "Deep underground there is very hot melted rock. It comes out of a volcano as lava."]),
    F("أي واحد يدور حول الأرض؟", "Which one goes around the Earth?", ["moon"], ["sun", "starn", "cloud", "rainbow", "volcano"], 3, [], ["القمر يدور حول الأرض مرة كل شهر تقريباً، والأرض تدور حول الشمس مرة كل سنة", "The Moon goes around the Earth about once a month, and the Earth goes around the Sun once a year."]),
    F('ماذا نرى في السماء في الليل؟', 'What do we see in the sky at night?', ['moon', 'starn'], ['nature'], 0, ['cloud', 'lightning', 'rain', 'snow', 'fire', 'volcano', 'earth']),
    F('ماذا يضيء السماء في النهار؟', 'What lights up the sky in the day?', ['sun'], ['nature'], 0, ['lightning', 'fire', 'starn', 'moon', 'rainbow', 'volcano']),
    F('ماذا ينزل من الغيوم ويسقي النباتات؟', 'What falls from clouds and waters plants?', ['rain'], ['nature'], 0, ['snow', 'lightning', 'cloud', 'sea']),
    F('ماذا يظهر بعد المطر وله ألوان كثيرة؟', 'What has many colors and appears after rain?', ['rainbow'], ['nature'], 0, ['flower']),
    F('ما الشيء الأبيض البارد في الشتاء؟', 'What is white and cold in winter?', ['snow'], ['nature'], 0, ['cloud', 'rain', 'moon']),
    F('ما الذي يعطينا الظل والثمار؟', 'What gives us shade and fruit?', ['tree'], ['nature'], 0, ['cactus', 'flower']),
    F('أين تعيش الأسماك؟', 'Where do fish live?', ['sea'], ['nature'], 0, ['rain', 'snow', 'cloud']),
    F('أي نبات يعيش في الصحراء وله أشواك؟', 'Which plant lives in the desert and has spines?', ['cactus'], ['nature'], 1),
    F('أي جبل تخرج منه النار؟', 'Which mountain has fire coming out?', ['volcano'], ['nature'], 1, ['fire', 'mountain', 'sun', 'lightning']),
    F('على أي كوكب نعيش؟', 'Which planet do we live on?', ['earth'], ['nature'], 2, ['moon', 'sun', 'starn']),
    F('ماذا يلمع في السماء وقت العاصفة؟', 'What flashes in the sky during a storm?', ['lightning'], ['nature'], 1, ['rain', 'cloud', 'fire', 'sun', 'starn', 'rainbow', 'moon']),
  ],
};

export const AR_LETTERS = [
  ['أ', 'الألف'], ['ب', 'الباء'], ['ت', 'التاء'], ['ث', 'الثاء'], ['ج', 'الجيم'], ['ح', 'الحاء'], ['خ', 'الخاء'],
  ['د', 'الدال'], ['ذ', 'الذال'], ['ر', 'الراء'], ['ز', 'الزاي'], ['س', 'السين'], ['ش', 'الشين'], ['ص', 'الصاد'],
  ['ض', 'الضاد'], ['ط', 'الطاء'], ['ظ', 'الظاء'], ['ع', 'العين'], ['غ', 'الغين'], ['ف', 'الفاء'], ['ق', 'القاف'],
  ['ك', 'الكاف'], ['ل', 'اللام'], ['م', 'الميم'], ['ن', 'النون'], ['ه', 'الهاء'], ['و', 'الواو'], ['ي', 'الياء'],
];
export const EN_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const AR_NUM_WORDS = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة',
  'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر', 'عشرون'];
export const EN_NUM_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

// الأعداد من ٢١ إلى ١٠٠
{
  const arU = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  const arT = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  const enU = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const enT = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  for (let n = 21; n <= 99; n++) {
    const t = Math.floor(n / 10), u = n % 10;
    AR_NUM_WORDS[n] = u ? `${arU[u]} و${arT[t]}` : arT[t];
    EN_NUM_WORDS[n] = u ? `${enT[t]}-${enU[u]}` : enT[t];
  }
  AR_NUM_WORDS[100] = 'مئة'; EN_NUM_WORDS[100] = 'one hundred';
}

export const COUNT_EMOJIS = ['🍎', '⭐', '🐥', '🎈', '🍓', '🐟', '🌸', '🍪', '🚗', '🦋', '⚽', '🍌'];

export const PRAISE = {
  ar: ['أحسنت!', 'رائع!', 'ممتاز!', 'برافو!', 'أنت بطل!', 'عبقري!', 'شاطر!'],
  en: ['Great job!', 'Awesome!', 'Excellent!', 'Well done!', "You're a star!", 'Super!', 'Amazing!'],
};
export const TRY_AGAIN = {
  ar: ['حاول مرة أخرى', 'لا بأس، جرّب ثانية', 'قريب! حاول مجدداً'],
  en: ['Try again', 'Oops! Try once more', 'Almost! Try again'],
};

export const AVATARS = ['🦁', '🐼', '🐰', '🦊', '🐯', '🐨', '🐸', '🦄', '🐵', '🐧', '🐱', '🐶'];

export const AGES = [
  { id: 0, label: '٣ - ٤ سنوات', sub: 'صغيري المستكشف', icon: '🐣' },
  { id: 1, label: '٥ - ٦ سنوات', sub: 'البطل الذكي', icon: '🐥' },
  { id: 2, label: '٧ - ٨ سنوات', sub: 'العبقري الكبير', icon: '🦅' },
];
