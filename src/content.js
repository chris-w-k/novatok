/* The word list, the made-up creators, the places and the clip manifest.

   WORD LIST
   Band 1 starts with the scenario vocabulary that a clip can show (source:
   natty-language/public/content.js, with its Spanish and Portuguese forms),
   then adds common nouns for objects. Bands 2 to 4 follow the requirements:
   verbs and adjectives, groups of two or three words, short functional
   phrases (the phrases are the scenario patterns).

   `emoji`  the placeholder picture only. A real clip replaces it.
   `pos`    n (noun), v (verb), adj (adjective). It selects the spoken lines.
   `a`      the article of a noun: 'a', 'an', or '' for a noun with no article.
   `cast`   the creators who say this item, one for each clip slot (three or
            more). The item fits their world.
   `caps`   three captions for the social post, one for each of the first
            three clips. A later clip has its caption in its own record.
   `tags`   the hashtags of the post.
   `accept` other spellings that the speech check must accept.
   `avoid`  items that must not be wrong answers for this item. */
var ITEMS = [
  /* ---- band 1: single nouns for objects ---- */
  { id: 'ticket',   band: 1, type: 'word', pos: 'n', a: 'a',  en: 'ticket',   emoji: '🎫', es: 'entrada',          pt: 'bilhete',         src: 'scenario',
    cast: ['lena', 'ani', 'nell'], caps: ['I have my ticket!', 'ticket for tonight', 'one ticket, please'], tags: ['ticket', 'gig'] },
  { id: 'water',    band: 1, type: 'word', pos: 'n', a: '',   en: 'water',    emoji: '💧', es: 'agua',             pt: 'água',            src: 'scenario',
    cast: ['kofi', 'rafa', 'cam', 'heist'], caps: ['water time', 'I love water', 'water, please'], tags: ['water', 'drink'] },
  { id: 'soda',     band: 1, type: 'word', pos: 'n', a: 'a',  en: 'soda',     emoji: '🥤', es: 'refresco',         pt: 'refrigerante',    src: 'scenario',
    cast: ['tom', 'dev', 'lena'], caps: ['soda time', 'my soda', 'one soda, please'], tags: ['soda', 'drink'] },
  { id: 'sandwich', band: 1, type: 'word', pos: 'n', a: 'a',  en: 'sandwich', emoji: '🥪', es: 'sándwich',         pt: 'sandes',          src: 'scenario',
    cast: ['tom', 'ani', 'rot'], caps: ['big sandwich', 'my sandwich', 'sandwich time'], tags: ['sandwich', 'lunch'] },
  { id: 'tshirt',   band: 1, type: 'word', pos: 'n', a: 'a',  en: 'T-shirt',  emoji: '👕', es: 'camiseta',         pt: 't-shirt',         src: 'scenario', accept: ['t shirt', 'tee shirt', 'teeshirt', 'tshirt'],
    cast: ['maya', 'kofi', 'lena'], caps: ['new T-shirt', 'my T-shirt', 'T-shirt of the day'], tags: ['tshirt', 'style'] },
  { id: 'hotdog',   band: 1, type: 'word', pos: 'n', a: 'a',  en: 'hot dog',  emoji: '🌭', es: 'perrito caliente', pt: 'cachorro-quente', src: 'scenario', accept: ['hotdog'], avoid: ['hot', 'dog'],
    cast: ['tom', 'nell', 'cam'], caps: ['hot dog time', 'my hot dog', 'one hot dog, please'], tags: ['hotdog', 'food'] },
  { id: 'popcorn',  band: 1, type: 'word', pos: 'n', a: '',   en: 'popcorn',  emoji: '🍿', es: 'palomitas',        pt: 'pipocas',         src: 'scenario', accept: ['pop corn'],
    cast: ['dev', 'tom', 'lena'], caps: ['popcorn time', 'I love popcorn', 'popcorn and a film'], tags: ['popcorn', 'film'] },
  { id: 'scarf',    band: 1, type: 'word', pos: 'n', a: 'a',  en: 'scarf',    emoji: '🧣', es: 'bufanda',          pt: 'cachecol',        src: 'scenario',
    cast: ['maya', 'nell', 'rafa'], caps: ['my new scarf', 'scarf day', 'I love this scarf'], tags: ['scarf', 'style'] },
  { id: 'card',     band: 1, type: 'word', pos: 'n', a: 'a',  en: 'card',     emoji: '💳', es: 'tarjeta',          pt: 'cartão',          src: 'scenario', avoid: ['cash'],
    cast: ['maya', 'nell', 'dev'], caps: ['card, please', 'my card', 'I have my card'], tags: ['card', 'shop'] },
  { id: 'cash',     band: 1, type: 'word', pos: 'n', a: '',   en: 'cash',     emoji: '💵', es: 'efectivo',         pt: 'dinheiro',        src: 'scenario', accept: ['cache'], avoid: ['card'],
    cast: ['nell', 'maya', 'tom'], caps: ['cash only', 'my cash', 'I have cash'], tags: ['cash', 'money'] },
  { id: 'film',     band: 1, type: 'word', pos: 'n', a: 'a',  en: 'film',     emoji: '🎬', es: 'película',         pt: 'filme',           src: 'scenario', accept: ['films'],
    cast: ['dev', 'suki', 'lena'], caps: ['film night', 'a good film', 'I love this film'], tags: ['film', 'cinema'] },
  { id: 'shoe',     band: 1, type: 'word', pos: 'n', a: 'a',  en: 'shoe',     emoji: '👟', es: 'zapato',           pt: 'sapato',          src: 'common', accept: ['shoes', 'shoo'],
    cast: ['kofi', 'maya', 'rot', 'rafa'], caps: ['new shoe!', 'my shoe', 'where is my shoe?'], tags: ['shoe', 'style'] },
  { id: 'phone',    band: 1, type: 'word', pos: 'n', a: 'a',  en: 'phone',    emoji: '📱', es: 'móvil',            pt: 'telemóvel',       src: 'common',
    cast: ['suki', 'ani', 'lena'], caps: ['new phone', 'my phone', 'where is my phone?'], tags: ['phone', 'tech'] },
  { id: 'apple',    band: 1, type: 'word', pos: 'n', a: 'an', en: 'apple',    emoji: '🍎', es: 'manzana',          pt: 'maçã',            src: 'common',
    cast: ['tom', 'lena', 'rot', 'kofi', 'heist'], caps: ['big red apple', 'my apple', 'apple time'], tags: ['apple', 'food'] },
  { id: 'dog',      band: 1, type: 'word', pos: 'n', a: 'a',  en: 'dog',      emoji: '🐶', es: 'perro',            pt: 'cão',             src: 'common', avoid: ['hotdog'],
    cast: ['rafa', 'wild', 'cam', 'nell', 'ani', 'dev', 'heist'], caps: ['good dog', 'my dog', 'I love my dog'], tags: ['dog', 'pets'] },
  { id: 'book',     band: 1, type: 'word', pos: 'n', a: 'a',  en: 'book',     emoji: '📕', es: 'libro',            pt: 'livro',           src: 'common',
    cast: ['suki', 'tom', 'maya', 'dev', 'maya', 'kofi', 'heist'], caps: ['a good book', 'my book', 'book time'], tags: ['book', 'read'] },
  /* Round 2 ("Do you have a ...?"): things that a person asks a friend for.
     No word is almost the same in the two languages. In Spain people say
     "boli" (the long form is "bolígrafo"). */
  { id: 'pen',      band: 1, type: 'word', pos: 'n', a: 'a',  en: 'pen',      emoji: '🖊️', es: 'boli',             pt: 'caneta',          src: 'common', accept: ['penn', 'pens'],
    cast: ['suki', 'nell', 'rot', 'ani', 'lena', 'heist'], caps: ['I need a pen', 'my pen', 'where is my pen?'], tags: ['pen', 'school'] },
  { id: 'key',      band: 1, type: 'word', pos: 'n', a: 'a',  en: 'key',      emoji: '🔑', es: 'llave',            pt: 'chave',           src: 'common', accept: ['keys', 'quay', 'ki'],
    cast: ['rafa', 'ani', 'cam', 'ani', 'tom', 'heist'], caps: ['where is my key?', 'my key', 'I have the key'], tags: ['key', 'home'] },
  { id: 'bag',      band: 1, type: 'word', pos: 'n', a: 'a',  en: 'bag',      emoji: '🛍️', es: 'bolsa',            pt: 'saco',            src: 'common', accept: ['bags'],
    cast: ['maya', 'dev', 'wild', 'ani', 'heist'], caps: ['I need a bag', 'my bag', 'a very small bag'], tags: ['bag', 'shop'] },

  /* ---- band 2: verbs and adjectives ---- */
  { id: 'run',   band: 2, type: 'word', pos: 'v',   en: 'run',   emoji: '🏃', es: 'correr',   pt: 'correr',  src: 'common', accept: ['running'],
    cast: ['ani', 'rafa', 'nell'], caps: ['run with me', 'I run', 'run, run, run'], tags: ['run', 'sport'] },
  { id: 'dance', band: 2, type: 'word', pos: 'v',   en: 'dance', emoji: '💃', es: 'bailar',   pt: 'dançar',  src: 'common', accept: ['dancing'],
    cast: ['lena', 'maya', 'kofi'], caps: ['dance with me', 'I dance', 'dance time'], tags: ['dance', 'music'] },
  { id: 'swim',  band: 2, type: 'word', pos: 'v',   en: 'swim',  emoji: '🏊', es: 'nadar',    pt: 'nadar',   src: 'common', accept: ['swimming'],
    cast: ['kofi', 'rafa', 'nell'], caps: ['swim with me', 'I swim', 'swim time'], tags: ['swim', 'sport'] },
  { id: 'sleep', band: 2, type: 'word', pos: 'v',   en: 'sleep', emoji: '😴', es: 'dormir',   pt: 'dormir',  src: 'common', accept: ['sleeping'],
    cast: ['rot', 'dev', 'tom'], caps: ['sleep time', 'I sleep', 'sleep, please'], tags: ['sleep', 'night'] },
  { id: 'cold',  band: 2, type: 'word', pos: 'adj', en: 'cold',  emoji: '🥶', es: 'frío',     pt: 'frio',    src: 'common', avoid: ['coldwater'],
    cast: ['rafa', 'nell', 'rot'], caps: ['so cold', 'cold day', 'I am cold'], tags: ['cold', 'winter'] },
  { id: 'hot',   band: 2, type: 'word', pos: 'adj', en: 'hot',   emoji: '🥵', es: 'calor',    pt: 'quente',  src: 'common', avoid: ['hotdog'],
    cast: ['tom', 'ani', 'rafa'], caps: ['so hot', 'hot day', 'I am hot'], tags: ['hot', 'summer'] },
  { id: 'happy', band: 2, type: 'word', pos: 'adj', en: 'happy', emoji: '😄', es: 'feliz',    pt: 'feliz',   src: 'common',
    cast: ['lena', 'suki', 'maya'], caps: ['so happy', 'happy day', 'I am happy'], tags: ['happy', 'smile'] },
  { id: 'sad',   band: 2, type: 'word', pos: 'adj', en: 'sad',   emoji: '😢', es: 'triste',   pt: 'triste',  src: 'common',
    cast: ['dev', 'suki', 'lena'], caps: ['so sad', 'sad day', 'I am sad'], tags: ['sad', 'mood'] },

  /* ---- band 3: groups of two or three words ---- */
  { id: 'coldwater',  band: 3, type: 'phrase', en: 'cold water',     emoji: '🥶💧', es: 'agua fría',               pt: 'água fria',         src: 'scenario', avoid: ['cold', 'water'],
    cast: ['kofi', 'tom', 'rafa'], caps: ['cold water, please', 'I love cold water', 'cold water time'], tags: ['coldwater', 'drink'] },
  { id: 'twotickets', band: 3, type: 'phrase', en: 'two tickets',    emoji: '🎫🎫', es: 'dos entradas',            pt: 'dois bilhetes',     src: 'scenario', accept: ['2 tickets', 'to tickets', 'too tickets'], avoid: ['ticket'],
    cast: ['lena', 'cam', 'kofi'], caps: ['two tickets, please', 'I have two tickets', 'two tickets for tonight'], tags: ['tickets', 'gig'] },
  { id: 'redtshirt',  band: 3, type: 'phrase', en: 'red T-shirt',    emoji: '🔴👕', es: 'camiseta roja',           pt: 't-shirt vermelha',  src: 'scenario', accept: ['red t shirt', 'red tee shirt', 'red tshirt'], avoid: ['tshirt'],
    cast: ['maya', 'kofi', 'lena'], caps: ['my red T-shirt', 'red T-shirt day', 'I love my red T-shirt'], tags: ['red', 'style'] },
  { id: 'newshoes',   band: 3, type: 'phrase', en: 'new shoes',      emoji: '✨👟', es: 'zapatos nuevos',          pt: 'sapatos novos',     src: 'common', avoid: ['shoe'],
    cast: ['maya', 'kofi', 'nell'], caps: ['new shoes!', 'I love my new shoes', 'new shoes day'], tags: ['newshoes', 'style'] },
  { id: 'imhungry',   band: 3, type: 'phrase', en: "I'm hungry", key: 'hungry', emoji: '🤤',   es: 'tengo hambre',            pt: 'tenho fome',        src: 'common', accept: ['i am hungry', 'im hungry'],
    cast: ['ani', 'suki', 'rafa'], caps: ["I'm hungry", 'so hungry', "I'm hungry again"], tags: ['hungry', 'food'] },
  { id: 'ilikepop',   band: 3, type: 'phrase', en: 'I like popcorn', key: 'like', emoji: '❤️🍿', es: 'me gustan las palomitas', pt: 'gosto de pipocas',  src: 'scenario', avoid: ['popcorn'],
    cast: ['dev', 'tom', 'lena'], caps: ['I like popcorn', 'popcorn? yes!', 'I like popcorn a lot'], tags: ['popcorn', 'film'] },

  /* ---- band 4: short functional phrases (the scenario patterns) ---- */
  { id: 'excuseme',  band: 4, type: 'phrase', pic: false, en: 'Excuse me.', key: 'Excuse me',              emoji: '🙋',   es: 'Perdona.',                        pt: 'Desculpe.',                     src: 'scenario',
    cast: ['cam', 'maya', 'dev'], caps: ['excuse me!', 'say excuse me', 'excuse me, please'], tags: ['excuseme', 'polite'] },
  { id: 'sorry',     band: 4, type: 'phrase', pic: false, en: 'Sorry.', key: 'Sorry',        emoji: '🙇',   es: 'Lo siento.',                      pt: 'Desculpa.',                     src: 'scenario',
    cast: ['tom', 'nell', 'dev'], caps: ['sorry!', 'say sorry', 'so sorry'], tags: ['sorry', 'polite'] },
  { id: 'thankyou',  band: 4, type: 'phrase', pic: false, en: 'Thank you.', key: 'Thank you', emoji: '🙏',   es: 'Gracias.',                        pt: 'Obrigado.',                     src: 'scenario', accept: ['thanks'],
    cast: ['tom', 'nell', 'maya'], caps: ['thank you!', 'say thank you', 'thank you so much'], tags: ['thankyou', 'polite'] },
  { id: 'canihave',  band: 4, type: 'phrase', pic: false, en: 'Can I have a ticket, please?', key: 'Can I have', emoji: '🎫🙏', es: '¿Me das una entrada, por favor?', pt: 'Dás-me um bilhete, por favor?', src: 'scenario',
    cast: ['dev', 'lena', 'nell'], caps: ['at the cinema', 'one ticket, please', 'can I have a ticket?'], tags: ['ticket', 'cinema'] },
  { id: 'doyouhave', band: 4, type: 'phrase', pic: false, en: 'Do you have water?', key: 'Do you have', emoji: '💧❓', es: '¿Tienes agua?',                   pt: 'Tens água?',                    src: 'scenario',
    cast: ['maya', 'tom', 'kofi'], caps: ['at the shop', 'water, please', 'do you have water?'], tags: ['water', 'shop'] },
  { id: 'howmuch',   band: 4, type: 'phrase', pic: false, en: 'How much is it?', key: 'How much', emoji: '💵❓', es: '¿Cuánto cuesta?',                 pt: 'Quanto é?',                     src: 'scenario',
    cast: ['maya', 'nell', 'tom'], caps: ['at the shop', 'how much?', 'how much is it?'], tags: ['shop', 'money'] },
  { id: 'nocash',    band: 4, type: 'phrase', pic: false, en: "I don't have cash.", key: "don't have", emoji: '🚫💵', es: 'No tengo efectivo.',              pt: 'Não tenho dinheiro.',           src: 'scenario', accept: ['i do not have cash'],
    cast: ['nell', 'maya', 'ani'], caps: ['no cash today', 'card only', "I don't have cash"], tags: ['cash', 'card'] }
];

/* Made-up creators. No real people.
   They are recurring characters, as in a real social feed. Each has a world
   (`niche`), a home place, a camera style and a sound. A word goes to the
   creators whose world fits it. The voice numbers make the placeholder
   voices sound different from each other; a real clip has its own sound. */
var PERSONAS = [
  { id: 'maya', handle: 'maya.makes',   niche: 'style',    place: 'shop',    format: 'jump',   sound: 'pop beat',     tint: '#ff7a59', lang: 'en-GB', pitch: 1.25, rate: 1.00, claude: 'airy' },
  { id: 'kofi', handle: 'kofi_kicks',   niche: 'sport',    place: 'gym',     format: 'zoom',   sound: 'gym beat',     tint: '#4cc9f0', lang: 'en-GB', pitch: 0.85, rate: 0.95, claude: 'rounded' },
  { id: 'lena', handle: 'lena.loops',   niche: 'music',    place: 'gig',     format: 'pan',    sound: 'live set',     tint: '#b388ff', lang: 'en-US', pitch: 1.10, rate: 1.05, claude: 'glassy' },
  { id: 'tom',  handle: 'big_tom_eats', niche: 'food',     place: 'kitchen', format: 'drop',   sound: 'kitchen jazz', tint: '#ffd166', lang: 'en-US', pitch: 0.70, rate: 0.90, claude: 'buttery' },
  { id: 'suki', handle: 'suki.sketch',  niche: 'study',    place: 'desk',    format: 'selfie', sound: 'lo-fi',        tint: '#ff99c8', lang: 'en-US', pitch: 1.40, rate: 1.00, claude: 'airy' },
  { id: 'rafa', handle: 'rafa.rides',   niche: 'outdoors', place: 'park',    format: 'pan',    sound: 'outdoor mix',  tint: '#80ed99', lang: 'en-US', pitch: 0.95, rate: 1.10, claude: 'rounded' },
  { id: 'nell', handle: 'nell_on_tour', niche: 'travel',   place: 'street',  format: 'selfie', sound: 'city sounds',  tint: '#f4a261', lang: 'en-GB', pitch: 1.15, rate: 0.95, claude: 'glassy' },
  { id: 'dev',  handle: 'dev.daily',    niche: 'films',    place: 'cinema',  format: 'zoom',   sound: 'film score',   tint: '#90e0ef', lang: 'en-GB', pitch: 0.90, rate: 1.00, claude: 'buttery' },
  /* An account with no person: it posts security camera clips of things that go wrong (the cctv format). */
  { id: 'cam',  handle: 'oops.cam',     niche: 'fails',    place: 'shopcam', format: 'cctv',   sound: 'chase music',  tint: '#9fb3a8', lang: 'en-GB', pitch: 1.00, rate: 1.00, claude: 'rounded' },
  /* Three more accounts with no person. Each one posts one type of clip:
     rot   strange 3D animation in the look of an old game console (lowpoly)
     wild  a pet at home, filmed as a serious wildlife documentary (docu)
     ani   a very dramatic anime scene about an ordinary thing (anime) */
  { id: 'rot',  handle: 'lowpoly.exe',   niche: 'weird 3D', place: 'void',    format: 'lowpoly', sound: 'march beat',       tint: '#ff9e5e', lang: 'en-GB', pitch: 1.30, rate: 1.00, claude: 'glassy' },
  { id: 'wild', handle: 'wild.at.home',  niche: 'pets',     place: 'home',    format: 'docu',    sound: 'documentary music', tint: '#d9b26a', lang: 'en-GB', pitch: 0.70, rate: 0.85, claude: 'buttery' },
  { id: 'ani',  handle: 'epic.everyday', niche: 'anime',    place: 'saga',    format: 'anime',   sound: 'epic theme',       tint: '#ff6b6b', lang: 'en-US', pitch: 1.20, rate: 1.05, claude: 'airy' },
  /* One more account with no person (9 December): clips in the look of a crime game with an open world (the game
     format). Two made-up gangsters, Vinnie (small, pink suit) and Tiny (tall, yellow tracksuit), are very serious,
     and their weapons are bananas. Nobody is hurt. It is not a copy of a real game. */
  { id: 'heist', handle: 'pixel.heist',  niche: 'game',     place: 'coast',   format: 'game',    sound: 'trap beat',        tint: '#ff4fa3', lang: 'en-US', pitch: 0.80, rate: 0.95, claude: 'buttery' }
];

/* Places. Each has its own colours so that each card feels different.
   A place caption never contains a target word: a task card shows it before
   the answer, where the item caption would give the answer away. */
var PLACES = [
  { id: 'kitchen', a: '#ff5a36', b: '#ffb347', props: ['🍳', '🧂', '🥄'], captions: ['snack time', 'kitchen chaos'] },
  { id: 'gym',     a: '#1438e0', b: '#27c4f5', props: ['🏋️', '💪', '⏱️'], captions: ['day 12', 'no days off'] },
  { id: 'street',  a: '#f7b500', b: '#ff7a00', props: ['🚦', '🛴', '🏙️'], captions: ['out and about', 'city walk'] },
  { id: 'desk',    a: '#6a2cff', b: '#c56bff', props: ['💻', '✏️', '🎧'], captions: ['study break', 'desk tour'] },
  { id: 'park',    a: '#0a9b62', b: '#9be15d', props: ['🌳', '🪁', '🦆'], captions: ['sunny day', 'park hang'] },
  { id: 'shop',    a: '#ff2e7e', b: '#ff9ac1', props: ['🛍️', '🏷️', '🧾'], captions: ['look what I found', 'shop with me'] },
  { id: 'beach',   a: '#00a6c7', b: '#ffe08a', props: ['🌊', '🐚', '⛱️'], captions: ['beach day', 'salty hair'] },
  { id: 'cinema',  a: '#8b0a2a', b: '#ff5964', props: ['🎞️', '💺', '🎟️'], captions: ['film night', 'front row'] },
  { id: 'shopcam', a: '#2f3d38', b: '#8fa39a', props: ['📹', '🛒', '🚪'], captions: ['caught on camera', 'wait for it'] },
  { id: 'void',    a: '#1b1b1f', b: '#f2a765', props: ['🏁', '🌫️', '👀'], captions: ['they are coming', 'do not look behind you'] },
  { id: 'home',    a: '#7a5c2e', b: '#e9c46a', props: ['🛋️', '🧶', '🌿'], captions: ['wild life at home', 'nature is amazing'] },
  { id: 'saga',    a: '#ff5e3a', b: '#ffc371', props: ['🌇', '💨', '✨'],  captions: ['episode 1', 'this changes everything'] },
  { id: 'gig',     a: '#22124f', b: '#e83f6f', props: ['🎶', '🔊', '✨'],  captions: ['best night', 'front of the crowd'] },
  { id: 'coast',   a: '#ff4fa3', b: '#ffb347', props: ['🌴', '🍌', '🚗'], captions: ['mission 1', 'the big job'] }
];

/* Camera styles for the placeholder clips. */
var FORMATS = ['selfie', 'zoom', 'jump', 'pan', 'drop'];

/* SPOKEN LINES
   A creator does not say one word again and again. Each clip has a short
   line with the target word in it, and the clip loops as a short video does.
   The three clips of a word use three different lines, so the user hears the
   word in three small sentences. A phrase is its own line. */
function linesFor(item) {
  var w = item.en;
  if (item.type === 'phrase') return [w, w, w];
  var W = w.charAt(0).toUpperCase() + w.slice(1);
  if (item.pos === 'v') return [W + '. I ' + w + '.', "Let's " + w + '!', 'I can ' + w + '.'];
  if (item.pos === 'adj') return [W + ". I'm " + w + '.', "I'm so " + w + '!', 'Are you ' + w + '?'];
  var aw = (item.a ? item.a + ' ' : '') + w;
  return [W + '. This is my ' + w + '.', 'Look! ' + aw.charAt(0).toUpperCase() + aw.slice(1) + '!', 'I have ' + aw + '.'];
}

/* REAL CLIPS
   Each item has three clip slots: <item>-p1, -p2, -p3. A slot has a creator,
   a place and a spoken line. A record here puts a real video in one slot;
   the other slots stay placeholders. The files are published with the page.
   `sub` is the subtitle of the line in the help languages (optional):
     sub: { es: 'Este es mi sándwich.', pt: 'Esta é a minha sandes.' } */
var REAL_CLIPS = [
  { id: 'sandwich-p1', src: 'clips/sandwich-p1.mp4', poster: 'clips/sandwich-p1.jpg', seconds: 4.1 },
  { id: 'shoe-p2',     src: 'clips/shoe-p2.mp4',     poster: 'clips/shoe-p2.jpg',     seconds: 4.1 },
  /* batch 2: the produced style */
  { id: 'shoe-p1',     src: 'clips/shoe-p1.mp4',     poster: 'clips/shoe-p1.jpg',     seconds: 5.1 },
  { id: 'tshirt-p1',   src: 'clips/tshirt-p1.mp4',   poster: 'clips/tshirt-p1.jpg',   seconds: 5.1 },
  { id: 'run-p2',      src: 'clips/run-p2.mp4',      poster: 'clips/run-p2.jpg',      seconds: 5.1 },
  { id: 'dance-p1',    src: 'clips/dance-p1.mp4',    poster: 'clips/dance-p1.jpg',    seconds: 5.1 },
  /* batch 3: lo-fi self-shot clips, and one casual clip (soda) */
  { id: 'apple-p1',    src: 'clips/apple-p1.mp4',    poster: 'clips/apple-p1.jpg',    seconds: 4.1 },
  { id: 'book-p1',     src: 'clips/book-p1.mp4',     poster: 'clips/book-p1.jpg',     seconds: 4.1, lead: true },
  { id: 'dog-p1',      src: 'clips/dog-p1.mp4',      poster: 'clips/dog-p1.jpg',      seconds: 4.1 },
  { id: 'soda-p3',     src: 'clips/soda-p3.mp4',     poster: 'clips/soda-p3.jpg',     seconds: 4.1 },   // a live band plays in the venue
  /* batch 4: one test clip for each new format, with the look of a phone camera.
     "hook" is the title for the clip: the feed does not draw it yet.
     The first dance-p3 had sports-brand logos: the clip here is the second version. */
  { id: 'hotdog-p1',   src: 'clips/hotdog-p1.mp4',   poster: 'clips/hotdog-p1.jpg',   seconds: 5.1, format: 'hands',  hook: 'the 10 second lunch' },                 // cropped: the model drew the phone that films
  { id: 'imhungry-p2', src: 'clips/imhungry-p2.mp4', poster: 'clips/imhungry-p2.jpg', seconds: 4.1, format: 'pov',    hook: 'POV: you study for five minutes' },      // burned-in subtitle removed with ffmpeg delogo
  { id: 'happy-p1',    src: 'clips/happy-p1.mp4',    poster: 'clips/happy-p1.jpg',    seconds: 4.1, format: 'selfie', hook: 'good news' },
  { id: 'water-p2',    src: 'clips/water-p2.mp4',    poster: 'clips/water-p2.jpg',    seconds: 4.1, format: 'cute',   hook: 'he found it' },
  { id: 'dance-p3',    src: 'clips/dance-p3.mp4',    poster: 'clips/dance-p3.jpg',    seconds: 4.1, format: 'wide',   hook: 'he thinks he can' },                // second version: plain clothes with no logos
  /* batch 5: rougher, self-shot clips. "latest" puts these clips first in the feed.
     Made again: popcorn-p1 (was too slick) and the three nell clips (looked too
     filmed). New: two clips with friends, and a scrappy dance routine with two creators. */
  { id: 'popcorn-p1',    src: 'clips/popcorn-p1.mp4',    poster: 'clips/popcorn-p1.jpg',    seconds: 4.1, latest: true, format: 'selfie',  hook: 'film night' },
  { id: 'ticket-p3',     src: 'clips/ticket-p3.mp4',     poster: 'clips/ticket-p3.jpg',     seconds: 4.1, latest: true, format: 'selfie',  hook: 'made it' },
  { id: 'scarf-p2',      src: 'clips/scarf-p2.mp4',      poster: 'clips/scarf-p2.jpg',      seconds: 4.1, latest: true, format: 'selfie',  hook: 'found it' },
  { id: 'cold-p2',       src: 'clips/cold-p2.mp4',       poster: 'clips/cold-p2.jpg',       seconds: 4.1, latest: true, format: 'selfie',  hook: 'it is only October' },
  { id: 'twotickets-p1', src: 'clips/twotickets-p1.mp4', poster: 'clips/twotickets-p1.jpg', seconds: 4.1, latest: true, format: 'friends', hook: 'we got in' },
  { id: 'doyouhave-p3',  src: 'clips/doyouhave-p3.mp4',  poster: 'clips/doyouhave-p3.jpg',  seconds: 4.1, latest: true, format: 'friends', hook: 'after the last set' },
  { id: 'dance-p2',      src: 'clips/dance-p2.mp4',      poster: 'clips/dance-p2.jpg',      seconds: 8.1, latest: true, format: 'routine', hook: 'we learned it in ten minutes',
    line: 'Dance!', track: 'maya-pop', spot: true },  // the two say one word at the end; the burned-in word was removed with ffmpeg delogo. The clip has no music (sound check), so it always gets this track: a dance needs music
  /* batch 6: new words with a range of moods, and no happy clip. The clips
     have no music: the feed adds a track for the mood. All clips are one
     pool, so these have no "latest" mark. */
  { id: 'phone-p1',      src: 'clips/phone-p1.mp4',      poster: 'clips/phone-p1.jpg',      seconds: 4.1, format: 'pov',     hook: 'POV: 1% battery',          mood: 'frustrated' },   // model fault: she holds two phones
  { id: 'hot-p1',        src: 'clips/hot-p1.mp4',        poster: 'clips/hot-p1.jpg',        seconds: 4.1, format: 'selfie',  hook: 'the oven is on',           mood: 'annoyed',
    line: "I'm hot." },                                                                                                                                                                        // one short line near the end (speech check): not "Hot. I'm hot."
  { id: 'sad-p1',        src: 'clips/sad-p1.mp4',        poster: 'clips/sad-p1.jpg',        seconds: 3.9, format: 'selfie',  hook: 'it was my ice cream',      mood: 'sad',
    line: 'Sad.' },                                                                                                                                                                            // the second sentence started at the end of the clip and was cut off: the clip now stops before it
  { id: 'newshoes-p3',   src: 'clips/newshoes-p3.mp4',   poster: 'clips/newshoes-p3.jpg',   seconds: 4.1, format: 'selfie',  hook: 'day one',                  mood: 'angry',
    line: 'New shoes.' },                                                                                                                                                                      // model fault: a third, clean shoe lies on the ground
  { id: 'nocash-p2',     src: 'clips/nocash-p2.mp4',     poster: 'clips/nocash-p2.jpg',     seconds: 4.1, format: 'selfie',  hook: 'the stall takes no cards', mood: 'frustrated' },
  { id: 'excuseme-p3',   src: 'clips/excuseme-p3.mp4',   poster: 'clips/excuseme-p3.jpg',   seconds: 4.1, format: 'friends', hook: 'every time',               mood: 'annoyed' },
  { id: 'sleep-p3',      src: 'clips/sleep-p3.mp4',      poster: 'clips/sleep-p3.jpg',      seconds: 4.1, format: 'selfie',  hook: 'after lunch',              mood: 'tired' },
  { id: 'howmuch-p1',    src: 'clips/howmuch-p1.mp4',    poster: 'clips/howmuch-p1.jpg',    seconds: 4.1, format: 'selfie',  hook: 'it is so small',           mood: 'shocked', spot: false },   // the first card of the phrase is the scene at the market (howmuch-p2)
  /* batch 7: the first cctv clip: security camera footage of something that
     goes wrong. The file is the clip of the model with grain, grey-green
     colours and 12 pictures a second added (the model made it too clean).
     "pop": on a watch card the word shows when it is shouted, not from the
     start. "lead": the first card of the word uses this clip. "caption" and
     "tags" replace the caption of the word. The feed draws the camera name
     and the clock on a cctv clip. */
  { id: 'dog-p3',        src: 'clips/dog-p3.mp4',        poster: 'clips/dog-p3.jpg',        seconds: 8.1, format: 'cctv',    hook: 'worst plan of the year',
    line: 'Dog!', pop: true, lead: true, track: 'cam-chase', caption: 'worst plan of the year', tags: ['fail', 'caughtoncamera'] },
  /* batch 8: the first lowpoly clip: a strange 3D animation in the look of an
     old game console. A crowd of sandwich characters walks to the camera and
     chants the word three times, with a drum beat on each step. Then the one
     at the front says it alone, in silence (this last word is 3 dB louder in
     the file than the model made it). "spot": the first card of the word
     uses this clip. */
  { id: 'sandwich-p3',   src: 'clips/sandwich-p3.mp4',   poster: 'clips/sandwich-p3.jpg',   seconds: 8.1, format: 'lowpoly', hook: 'they are coming',
    line: 'Sandwich!', pop: true, spot: true, caption: 'they are coming', tags: ['sandwich', 'lowpoly', 'why'] },
  /* batch 9: more clips for the words of unit 1, so that a unit does not
     show one video again and again. Two new types: docu (a pet at home,
     filmed as a serious wildlife documentary: a narrator says the word at the
     end) and anime (a very dramatic scene about an ordinary thing). In
     book-p2 the chef knocks a glass of wine over his cookbook (Chris asked
     for the wine). "spot: false": a clip with a mood is a spotlight clip, but
     the first card of "book" stays the calm clip with the clear word
     (book-p1 has "lead"). */
  { id: 'dog-p2',        src: 'clips/dog-p2.mp4',        poster: 'clips/dog-p2.jpg',        seconds: 6.1, format: 'docu',    hook: 'the hunter',
    line: 'Dog.', caption: 'the hunter', tags: ['dog', 'wildlife', 'nature'] },
  { id: 'sandwich-p2',   src: 'clips/sandwich-p2.mp4',   poster: 'clips/sandwich-p2.jpg',   seconds: 6.1, format: 'anime',   hook: 'the chosen lunch',
    line: 'This is my sandwich!', caption: 'the chosen lunch', tags: ['sandwich', 'anime', 'epic'] },
  { id: 'book-p2',       src: 'clips/book-p2.mp4',       poster: 'clips/book-p2.jpg',       seconds: 6.1, format: 'pov',     hook: 'it was a new book',        mood: 'frustrated', spot: false,
    line: 'My book!' },
  /* A dance of one second, then the book close to the phone. The clip is 4
     seconds, as Chris asked. (In the first one, the dance was longer and the
     clip ended in the middle of the word.) */
  { id: 'book-p3',       src: 'clips/book-p3.mp4',       poster: 'clips/book-p3.jpg',       seconds: 4.1, format: 'dance',   hook: 'new dance, who is in',
    line: 'Book!' },
  /* batch 10: the three special types for the words of units 2 to 8, two
     clips for each unit.
     cctv: a security camera sees an ordinary accident, and one person shouts
     the line. The files have the grain filter of dog-p3.
     lowpoly: characters chant the word some times, then one says it alone.
     The first card of the word uses a cctv or lowpoly clip ("spot").
     anime: one hero, the same in all clips, shouts the line. Four of them
     say the pattern sentence of their unit (see "more" in UNITS). An anime
     clip is not the first card of its word: the calm clip with the clear
     word comes first. */
  { id: 'apple-p3',      src: 'clips/apple-p3.mp4',      poster: 'clips/apple-p3.jpg',      seconds: 8.1, format: 'lowpoly', hook: 'it is raining apples',
    line: 'Apple!', pop: true, spot: true, caption: 'it is raining apples', tags: ['apple', 'lowpoly', 'why'] },
  { id: 'phone-p2',      src: 'clips/phone-p2.mp4',      poster: 'clips/phone-p2.jpg',      seconds: 6.1, format: 'anime',   hook: 'the storm',
    line: 'This is my phone!', caption: 'the storm', tags: ['phone', 'anime', 'epic'] },
  { id: 'water-p3',      src: 'clips/water-p3.mp4',      poster: 'clips/water-p3.jpg',      seconds: 8.1, format: 'cctv',    hook: 'new bottle day',
    line: 'Water!', pop: true, caption: 'new bottle day', tags: ['water', 'fail', 'office'] },
  { id: 'shoe-p3',       src: 'clips/shoe-p3.mp4',       poster: 'clips/shoe-p3.jpg',       seconds: 8.1, format: 'lowpoly', hook: 'where are the feet',
    line: 'Shoe!', pop: true, spot: true, caption: 'where are the feet', tags: ['shoe', 'lowpoly', 'why'] },
  { id: 'hotdog-p3',     src: 'clips/hotdog-p3.mp4',     poster: 'clips/hotdog-p3.jpg',     seconds: 8.1, format: 'cctv',    hook: 'he did not see it',
    line: 'My hot dog!', pop: true, caption: 'he did not see it', tags: ['hotdog', 'fail', 'seagull'] },
  { id: 'ticket-p2',     src: 'clips/ticket-p2.mp4',     poster: 'clips/ticket-p2.jpg',     seconds: 6.1, format: 'anime',   hook: 'the doors',
    line: 'I have a ticket!', caption: 'the doors', tags: ['ticket', 'anime', 'epic'] },
  { id: 'cold-p3',       src: 'clips/cold-p3.mp4',       poster: 'clips/cold-p3.jpg',       seconds: 8.1, format: 'lowpoly', hook: 'they are not happy',
    line: 'Cold!', pop: true, spot: true, caption: 'they are not happy', tags: ['cold', 'lowpoly', 'winter'] },
  { id: 'hot-p2',        src: 'clips/hot-p2.mp4',        poster: 'clips/hot-p2.jpg',        seconds: 6.1, format: 'anime',   hook: 'the sun',
    line: "I'm hot!", caption: 'the sun', tags: ['hot', 'anime', 'epic'] },
  { id: 'sleep-p1',      src: 'clips/sleep-p1.mp4',      poster: 'clips/sleep-p1.jpg',      seconds: 8.1, format: 'lowpoly', hook: 'count them',
    line: 'Sleep!', pop: true, spot: true, caption: 'count them', tags: ['sleep', 'lowpoly', 'night'] },
  { id: 'run-p1',        src: 'clips/run-p1.mp4',        poster: 'clips/run-p1.jpg',        seconds: 6.1, format: 'anime',   hook: 'the road',
    line: 'I can run!', caption: 'the road', tags: ['run', 'anime', 'epic'] },
  { id: 'twotickets-p2', src: 'clips/twotickets-p2.mp4', poster: 'clips/twotickets-p2.jpg', seconds: 8.1, format: 'cctv',    hook: 'one for each half',
    line: 'Two tickets!', pop: true, caption: 'one for each half', tags: ['cinema', 'tickets', 'fail'] },
  { id: 'imhungry-p1',   src: 'clips/imhungry-p1.mp4',   poster: 'clips/imhungry-p1.jpg',   seconds: 6.1, format: 'anime',   hook: 'the thunder',
    line: "I'm hungry!", caption: 'the thunder', tags: ['hungry', 'anime', 'epic'] },
  { id: 'excuseme-p1',   src: 'clips/excuseme-p1.mp4',   poster: 'clips/excuseme-p1.jpg',   seconds: 8.1, format: 'cctv',    hook: 'she did not stop',
    line: 'Excuse me!', pop: true, caption: 'she did not stop', tags: ['excuseme', 'fail', 'shop'] },
  { id: 'nocash-p3',     src: 'clips/nocash-p3.mp4',     poster: 'clips/nocash-p3.jpg',     seconds: 6.1, format: 'anime',   hook: 'the machine',
    line: "I don't have cash!", caption: 'the machine', tags: ['cash', 'anime', 'epic'] },
  /* batch 11: the scene type. Two people in a small situation that shows
     what a polite phrase is for: a friend films them from the side. One
     person says the line, one time, after the thing that makes the line
     necessary (the model made "Sorry" two times in the English clip).
     sorry-p1: the chef turns round with a pink smoothie and it goes over the
     white T-shirt of his friend. thankyou-p3: the wind takes her hat, and a
     man runs, gets it and puts it on her head. howmuch-p2: she holds up a
     pineapple at a market stall and asks the seller; the price is too high,
     and she takes a lemon. The first card of each phrase uses its scene. */
  { id: 'sorry-p1',      src: 'clips/sorry-p1.mp4',      poster: 'clips/sorry-p1.jpg',      seconds: 6.1, format: 'scene',   hook: 'it was a white T-shirt',
    line: 'Sorry! Sorry!', spot: true, caption: 'it was a white T-shirt', tags: ['sorry', 'smoothie', 'oops'] },
  { id: 'thankyou-p3',   src: 'clips/thankyou-p3.mp4',   poster: 'clips/thankyou-p3.jpg',   seconds: 6.1, format: 'scene',   hook: 'the wind took it',
    line: 'Thank you!', spot: true, caption: 'the wind took it', tags: ['thankyou', 'hat', 'wind'] },
  { id: 'howmuch-p2',    src: 'clips/howmuch-p2.mp4',    poster: 'clips/howmuch-p2.jpg',    seconds: 6.1, format: 'scene',   hook: 'the big one or the small one',
    line: 'How much is it?', spot: true, caption: 'the big one or the small one', tags: ['market', 'fruit', 'price'] },
  /* batch 12 (8 December). Round 1 showed the same three creators again and
     again, because each word had one clip that says "This is my ...". These
     six clips say the sentence with different creators and types (scene,
     anime, hands, cute: a pet, with the voice of the owner). Then the clips
     of round 2: three new words (pen, key, bag) with the question "Do you
     have a ...?". For each word: a scene with two people (the answer of the
     second person shows the meaning: it is the first clip of the word,
     "lead"), a second clip with the question, and one clip of a special type
     that says only the word. The clips with a sentence were made for a mixed
     version (MIX): a short pause before the last word, and no music near the
     line. The two anime clips have no music at all, only wind.
     "spot: false": a clip with a mood is a spotlight clip, but these are not
     the first clip of their word.
     Not in the Spanish feed (ES_CLIPS): pen-p3 (two speech models hear the
     chant as "bali", not "boli") and bag-p3 (the narrator does not say the
     word). 
     (bag-p3 was made again on 9 December: the narrator says the word now,
     and the clip is in the Spanish feed.) */
  { id: 'dog-p4',        src: 'clips/dog-p4.mp4',        poster: 'clips/dog-p4.jpg',        seconds: 6.1, format: 'scene',   hook: 'he found him',
    line: 'This is my dog.', caption: 'he found him', tags: ['dog', 'park', 'lost'] },
  { id: 'dog-p5',        src: 'clips/dog-p5.mp4',        poster: 'clips/dog-p5.jpg',        seconds: 6.1, format: 'anime',   hook: 'the storm dog',
    line: 'This is my dog!', caption: 'the storm dog', tags: ['dog', 'anime', 'epic'] },
  { id: 'apple-p2',      src: 'clips/apple-p2.mp4',      poster: 'clips/apple-p2.jpg',      seconds: 6.1, format: 'scene',   hook: 'he almost did it',          mood: 'annoyed', spot: false,
    line: 'This is my apple.', caption: 'he almost did it', tags: ['apple', 'friends', 'no'] },
  { id: 'apple-p4',      src: 'clips/apple-p4.mp4',      poster: 'clips/apple-p4.jpg',      seconds: 5.1, format: 'hands',   hook: 'nailed it',                 mood: 'proud', spot: false,
    line: 'This is my apple.', caption: 'nailed it', tags: ['apple', 'kitchen', 'chef'] },
  { id: 'book-p5',       src: 'clips/book-p5.mp4',       poster: 'clips/book-p5.jpg',       seconds: 5.1, format: 'cute',    hook: 'every single time',
    line: 'This is my book.', caption: 'every single time', tags: ['book', 'cat', 'pets'] },
  { id: 'pen-p1',        src: 'clips/pen-p1.mp4',        poster: 'clips/pen-p1.jpg',        seconds: 6.1, format: 'scene',   hook: 'be careful what you ask for', lead: true,
    line: 'Do you have a pen?', caption: 'be careful what you ask for', tags: ['pen', 'library', 'big'] },
  { id: 'pen-p2',        src: 'clips/pen-p2.mp4',        poster: 'clips/pen-p2.jpg',        seconds: 4.1, format: 'selfie',  hook: 'he is still waiting',       mood: 'frustrated', spot: false,
    line: 'Do you have a pen?', caption: 'he is still waiting', tags: ['pen', 'delivery', 'help'] },
  { id: 'pen-p3',        src: 'clips/pen-p3.mp4',        poster: 'clips/pen-p3.jpg',        seconds: 8.1, format: 'lowpoly', hook: 'they write the floor',
    line: 'Pen!', pop: true, caption: 'they write the floor', tags: ['pen', 'lowpoly', 'why'] },
  { id: 'key-p1',        src: 'clips/key-p1.mp4',        poster: 'clips/key-p1.jpg',        seconds: 7.1, format: 'scene',   hook: 'so close',                  mood: 'tired', lead: true,
    line: 'Do you have a key?', caption: 'so close', tags: ['key', 'pizza', 'night'] },
  { id: 'key-p2',        src: 'clips/key-p2.mp4',        poster: 'clips/key-p2.jpg',        seconds: 6.1, format: 'anime',   hook: 'the gate',
    line: 'Do you have a key?', caption: 'the gate', tags: ['key', 'anime', 'epic'] },
  { id: 'key-p3',        src: 'clips/key-p3.mp4',        poster: 'clips/key-p3.jpg',        seconds: 8.1, format: 'cctv',    hook: 'the door did it',           spot: false,
    line: 'Key!', pop: true, caption: 'the door did it', tags: ['key', 'fail', 'neighbours'] },
  { id: 'bag-p1',        src: 'clips/bag-p1.mp4',        poster: 'clips/bag-p1.jpg',        seconds: 6.1, format: 'scene',   hook: 'twelve oranges, two arms',  mood: 'nervous', lead: true,
    line: 'Do you have a bag?', caption: 'twelve oranges, two arms', tags: ['bag', 'market', 'oranges'] },
  { id: 'bag-p2',        src: 'clips/bag-p2.mp4',        poster: 'clips/bag-p2.jpg',        seconds: 4.1, format: 'selfie',  hook: 'the box did not make it',   mood: 'sad', spot: false,
    line: 'Do you have a bag?', caption: 'the box did not make it', tags: ['bag', 'popcorn', 'cinema'] },
  { id: 'bag-p3',        src: 'clips/bag-p3.mp4',        poster: 'clips/bag-p3.jpg',        seconds: 6.1, format: 'docu',    hook: 'the trap',
    line: 'Bag.', caption: 'the trap', tags: ['bag', 'cat', 'wildlife'] },
  /* batch 13 (9 December): eight clip types from short-video trends.
     challenge  "say it right": one person says the word wrongly, the other says it right, two times (key-p5).
                The word shows when it is said right ("pop"), and the clip is not the first clip of a new word
                ("notFirst"): the first thing that the user hears must be the right word.
     throwback  now, and then the same person some years before (dog-p6).
     calm       one person is calm in the middle of chaos (pen-p5).
     story      one story in three parts: Mia and Leo are in a school at night, and the caretaker is a zombie. He
                wants a pen. Part 1 is a clip of "key", part 2 of "bag", part 3 of "pen". "after": the part that the
                user must see before this part. So the parts come in sequence or not at all (the engine: shown()).
     switch     an outfit changes in one move (scarf-p1, shoe-p4).
     pov, scene two more of each (happy-p3, sad-p2: a party popper works, and one does not; run-p3; twotickets-p3).
     All clips with a sentence were made for a mixed version (MIX).
     Repaired before the encode (tools/encode_batch13.py): the English shoe-p4 (1 s is cut out: a second shoe
     appeared on the floor), the Spanish key-p5 (zoom to 80%: a second key appeared on the table), the English
     pen-p4 (the name "LEO" was in the picture).
     book-p6 is the third version: in the first two he pulled a red book out of the tower, and a red book was
     still in the tower. Now he puts the one red book on the top. */
  { id: 'key-p5',        src: 'clips/key-p5.mp4',        poster: 'clips/key-p5.jpg',        seconds: 7.1, format: 'challenge', hook: 'say it right',
    line: 'Key. Key!', pop: true, notFirst: true, caption: 'say it right', tags: ['key', 'challenge', 'kitchen'] },
  { id: 'dog-p6',        src: 'clips/dog-p6.mp4',        poster: 'clips/dog-p6.jpg',        seconds: 6.1, format: 'throwback', hook: 'day one',
    line: 'This is my dog!', caption: 'day one', tags: ['dog', 'throwback', 'puppy'] },
  { id: 'pen-p5',        src: 'clips/pen-p5.mp4',        poster: 'clips/pen-p5.jpg',        seconds: 7.1, format: 'calm',    hook: 'everything is fine',         mood: 'bored', spot: false,
    line: 'Do you have a pen?', caption: 'everything is fine', tags: ['pen', 'office', 'calm'] },
  { id: 'book-p6',       src: 'clips/book-p6.mp4',       poster: 'clips/book-p6.jpg',       seconds: 6.1, format: 'challenge', hook: 'do not try this with your homework', mood: 'proud', spot: false,
    line: 'This is my book.', caption: 'do not try this with your homework', tags: ['book', 'challenge', 'tower'] },
  { id: 'key-p4',        src: 'clips/key-p4.mp4',        poster: 'clips/key-p4.jpg',        seconds: 7.1, format: 'story',   hook: 'night school: part 1',       mood: 'nervous', spot: false,
    line: 'Do you have a key?', caption: 'night school: part 1', tags: ['key', 'anime', 'story'] },
  { id: 'bag-p4',        src: 'clips/bag-p4.mp4',        poster: 'clips/bag-p4.jpg',        seconds: 7.1, format: 'story',   hook: 'night school: part 2',       mood: 'nervous', spot: false, after: 'key-p4',
    line: 'Do you have a bag?', caption: 'night school: part 2', tags: ['bag', 'anime', 'story'] },
  { id: 'pen-p4',        src: 'clips/pen-p4.mp4',        poster: 'clips/pen-p4.jpg',        seconds: 7.1, format: 'story',   hook: 'night school: part 3',       mood: 'nervous', spot: false, after: 'bag-p4',
    line: 'Do you have a pen?', caption: 'night school: part 3', tags: ['pen', 'anime', 'story'] },
  { id: 'scarf-p1',      src: 'clips/scarf-p1.mp4',      poster: 'clips/scarf-p1.jpg',      seconds: 6.1, format: 'switch',  hook: 'one clap',                   mood: 'happy',
    line: 'Look! A scarf!', caption: 'one clap', tags: ['scarf', 'style', 'switch'] },
  { id: 'shoe-p4',       src: 'clips/shoe-p4.mp4',       poster: 'clips/shoe-p4.jpg',       seconds: 5.1, format: 'switch',  hook: 'one small jump',
    line: 'Look! A shoe!', caption: 'one small jump', tags: ['shoe', 'run', 'switch'] },
  { id: 'happy-p3',      src: 'clips/happy-p3.mp4',      poster: 'clips/happy-p3.jpg',      seconds: 6.1, format: 'pov',     hook: 'it worked',                  mood: 'happy',
    line: "I'm happy!", caption: 'it worked', tags: ['happy', 'party', 'confetti'] },
  { id: 'sad-p2',        src: 'clips/sad-p2.mp4',        poster: 'clips/sad-p2.jpg',        seconds: 6.1, format: 'pov',     hook: 'it did not work',            mood: 'sad',
    line: "I'm sad.", caption: 'it did not work', tags: ['sad', 'party', 'fail'] },
  { id: 'run-p3',        src: 'clips/run-p3.mp4',        poster: 'clips/run-p3.jpg',        seconds: 6.1, format: 'scene',   hook: 'the bus did not wait',
    line: 'I can run!', caption: 'the bus did not wait', tags: ['run', 'bus', 'city'] },
  { id: 'twotickets-p3', src: 'clips/twotickets-p3.mp4', poster: 'clips/twotickets-p3.jpg', seconds: 6.1, format: 'scene',   hook: 'just in time',
    line: 'Two tickets!', caption: 'just in time', tags: ['tickets', 'cinema', 'lucky'] },
  /* batch 14 (9 December): the game type, account @pixel.heist. Seven clips for the first three rounds. Each clip
     names its trap track ("track"). A clip with music in its own sound gets no track: the English apple-p5
     and book-p7 (their Spanish clips have no music, so the track name is in ES_CLIPS), and the Spanish bag-p5.
     dog-p7, book-p7, bag-p5 and water-p4 are the second clips (see HOLD, below this list). water-p4 has no mixed
     version: "Look! Water!" is very fast and the car is loud, and the speech model did not hear the mixed line.
     So the clip waits for the pattern stage of its unit. In apple-p5 there
     is no banana: the apple must be the only fruit. */
  { id: 'dog-p7',        src: 'clips/dog-p7.mp4',        poster: 'clips/dog-p7.jpg',        seconds: 7.1, format: 'game',    hook: 'nobody touches the dog',     track: 'heist-trap',
    line: 'This is my dog.', caption: 'nobody touches the dog', tags: ['dog', 'game', 'banana'] },
  { id: 'apple-p5',      src: 'clips/apple-p5.mp4',      poster: 'clips/apple-p5.jpg',      seconds: 7.1, format: 'game',    hook: 'not your apple',
    line: 'This is my apple.', caption: 'not your apple', tags: ['apple', 'game', 'boss'] },
  { id: 'book-p7',       src: 'clips/book-p7.mp4',       poster: 'clips/book-p7.jpg',       seconds: 7.1, format: 'game',    hook: 'the deal',
    line: 'This is my book.', caption: 'the deal', tags: ['book', 'game', 'banana'] },
  { id: 'pen-p6',        src: 'clips/pen-p6.mp4',        poster: 'clips/pen-p6.jpg',        seconds: 7.1, format: 'game',    hook: 'the bank job',               track: 'heist-trap-sunset',
    line: 'Do you have a pen?', caption: 'the bank job', tags: ['pen', 'game', 'bank'] },
  { id: 'key-p6',        src: 'clips/key-p6.mp4',        poster: 'clips/key-p6.jpg',        seconds: 7.1, format: 'game',    hook: 'the getaway',                track: 'heist-trap',
    line: 'Do you have a key?', caption: 'the getaway', tags: ['key', 'game', 'car'] },
  { id: 'bag-p5',        src: 'clips/bag-p5.mp4',        poster: 'clips/bag-p5.jpg',        seconds: 7.1, format: 'game',    hook: 'the vault',                  track: 'heist-trap-sunset',
    line: 'Do you have a bag?', caption: 'the vault', tags: ['bag', 'game', 'gold'] },
  { id: 'water-p4',      src: 'clips/water-p4.mp4',      poster: 'clips/water-p4.jpg',      seconds: 7.1, format: 'game',    hook: 'end of the road',            track: 'heist-trap',
    line: 'Look! Water!', caption: 'end of the road', tags: ['water', 'game', 'chase'] }
];
/* CLIPS THAT WAIT
   HOLD lists clips that are complete (files, sound records, Spanish clips, mixed versions) but not in the feed:
   their files are not on the site. To put a clip in the feed, take its id out of the list and copy its files.
   The list is empty now. On 9 December four game clips were in it: the video model put the logo of a sports
   brand on the yellow tracksuit and the badge of a car maker on the pink car. (The first dance-p3 was made again
   for the same reason.) Chris made the four clips again with a "NO BRANDS" line in the prompt. The new clips have
   no logo on the tracksuit. The pink car of water-p4 had the badge again: it is painted over in each frame
   (tools/badge_out.py, tools/badge_out3.py). In apple-p5 the mark on the tracksuit is very small (about 13
   pixels wide in the source). In the English key-p6 the first shot is zoomed: a mark was on the shoes. */
var HOLD = [];
REAL_CLIPS = REAL_CLIPS.filter(function (c) { return HOLD.indexOf(c.id) < 0; });

/* THE SOUND OF EACH CLIP, MEASURED
   Each real clip must have a record here, or the tests fail.
   say:   the times in seconds when the spoken line starts and ends (rough,
          from a speech alignment). An answer card starts a clip a little
          before a late line. After a wrong answer, the clip plays from the
          line, so that the user hears the right answer at once.
   music: true if the video has music in its own sound. Two sound-tagging
          models (AudioSet classes) listen to each clip: "music" is true if
          one of them finds music in the clip or in a part of it. The split
          is clear: the clips with music get 0.78 or more, the others 0.08
          or less. A clip with music gets no track from the feed, because two
          tunes at the same time sound bad. The prompt of a clip does not
          tell: a prompt with "very quiet music" gave music that is easy to
          hear, and one prompt with "No music" gave music (howmuch-p1). */
var CLIP_SOUND = {
  'sandwich-p1':   { say: [1.6, 3.6], music: true },
  'shoe-p2':       { say: [2.2, 3.1], music: true },
  'shoe-p1':       { say: [2.5, 4.5], music: true },
  'tshirt-p1':     { say: [0.2, 3.0], music: true },
  'run-p2':        { say: [1.4, 2.2], music: true },
  'dance-p1':      { say: [3.3, 5.0], music: true },
  'apple-p1':      { say: [1.3, 3.2], music: true },
  'book-p1':       { say: [1.2, 2.7], music: true },
  'dog-p1':        { say: [1.6, 3.2], music: true },
  'soda-p3':       { say: [1.0, 2.8], music: true },
  'hotdog-p1':     { say: [3.2, 5.0], music: true },
  'imhungry-p2':   { say: [2.3, 3.1], music: false },
  'happy-p1':      { say: [0.9, 2.9], music: true },
  'water-p2':      { say: [0.1, 1.9], music: false },
  'dance-p3':      { say: [1.3, 2.1], music: true },
  'popcorn-p1':    { say: [1.3, 2.8], music: false },
  'ticket-p3':     { say: [1.6, 2.6], music: false },
  'scarf-p2':      { say: [1.4, 3.0], music: false },
  'cold-p2':       { say: [1.4, 2.3], music: false },
  'twotickets-p1': { say: [1.7, 2.7], music: false },
  'doyouhave-p3':  { say: [0.3, 1.9], music: false },
  'dance-p2':      { say: [6.6, 7.4], music: false },
  'phone-p1':      { say: [2.1, 3.6], music: false },
  'hot-p1':        { say: [3.0, 3.7], music: false },
  'sad-p1':        { say: [2.5, 3.0], music: false },
  'newshoes-p3':   { say: [2.6, 3.4], music: false },
  'nocash-p2':     { say: [2.3, 3.4], music: false },
  'excuseme-p3':   { say: [1.3, 1.8], music: false },
  'sleep-p3':      { say: [2.5, 3.5], music: false },
  'howmuch-p1':    { say: [3.1, 3.9], music: true },
  'dog-p3':        { say: [2.5, 3.0], music: false },  // one model hears a short tone at 3 to 4 s (the bell of the door, 0.41). It is not music.
  'dog-p2':        { say: [5.3, 5.7], music: true },   // documentary music in the video (0.94)
  'sandwich-p2':   { say: [3.2, 4.3], music: true },   // dramatic music and wind in the video (0.51 and 0.70 from the two models)
  'book-p2':       { say: [4.15, 4.95], music: false },
  'book-p3':       { say: [2.8, 3.1], music: true },   // a dance beat in the video (0.93)
  /* batch 10. For a chant clip, "say" is the first chant. The anime clips have dramatic music and wind in the video. */
  'apple-p3':      { say: [0.55, 1.0], music: false },  // chants at 0.6, 1.6, 2.6 and 3.6 s, the last word at 6.9 s. No beat in this one (0.00)
  'phone-p2':      { say: [2.75, 3.8], music: true },
  'water-p3':      { say: [2.15, 2.7], music: false },
  'shoe-p3':       { say: [1.2, 1.75], music: true },   // chants at 1.25, 2.25, 3.25 and 4.2 s, the last word at 6.95 s (1.5 times louder in the file). A drum beat (0.45)
  'hotdog-p3':     { say: [4.3, 5.05], music: false },
  'ticket-p2':     { say: [3.6, 4.5], music: true },
  'cold-p3':       { say: [0.1, 0.75], music: true },   // chants at 0.15, 1.3, 2.35 and 3.4 s, the last word at 7.45 s (1.6 times louder in the file)
  'hot-p2':        { say: [3.1, 4.0], music: true },
  'sleep-p1':      { say: [0.2, 0.6], music: true },    // five chants, and a very quiet last word at 7.35 s (3 times louder in the file)
  'run-p1':        { say: [2.95, 3.85], music: true },
  'twotickets-p2': { say: [3.45, 4.25], music: false },
  'imhungry-p1':   { say: [3.4, 4.5], music: true },
  'excuseme-p1':   { say: [1.65, 2.3], music: false },
  'nocash-p3':     { say: [3.7, 4.9], music: true },    // rain, thunder and quiet music (0.20): no track on top
  /* batch 11. No music in these clips (0.00): the feed adds the track of the creator. */
  'sorry-p1':      { say: [3.4, 5.0], music: false },   // a gasp at 2.2 s, then the word two times (3.5 and 4.3 s)
  'thankyou-p3':   { say: [4.7, 5.7], music: false },
  'howmuch-p2':    { say: [1.65, 2.9], music: false },
  /* batch 12. The clips with a sentence have no music near the line. The
     anime clips (dog-p5, key-p2) have wind and a drum hit, and key-p2 has a
     chime when the key lands (0.30): no track on top of them. In the
     English key-p3 the models find music before the shout (0.77, 0.72). */
  'dog-p4':        { say: [2.55, 4.6], music: false },   // "This is", a pause of 0.7 s, "my dog"
  'dog-p5':        { say: [2.85, 4.9], music: true },
  'apple-p2':      { say: [3.3, 4.2], music: false },
  'apple-p4':      { say: [3.45, 4.45], music: false },
  'book-p5':       { say: [3.55, 4.6], music: false },
  'pen-p1':        { say: [1.8, 2.55], music: false },
  'pen-p2':        { say: [3.0, 3.75], music: false },
  'pen-p3':        { say: [1.3, 1.9], music: true },     // four chants (1.3, 2.4, 3.8 and 5.4 s), and the last word at 7.8 s
  'key-p1':        { say: [1.65, 2.25], music: false },
  'key-p2':        { say: [2.6, 3.9], music: true },
  'key-p3':        { say: [2.8, 3.9], music: true },
  'bag-p1':        { say: [2.35, 3.1], music: false },
  'bag-p2':        { say: [1.75, 2.45], music: false },
  'bag-p3':        { say: [5.3, 5.8], music: true },
  /* batch 13 and 14 (9 December). key-p5: "Kay?" at 2.4 s is the wrong word; "say" starts at the right word.
     The music scores are not as clear as before: the story part 1 and three game clips have music in a part of
     the clip (0.55 to 0.94), all other clips have 0.43 or less. */
  'key-p5':        { say: [4.1, 5.9], music: false },
  'dog-p6':        { say: [3.55, 4.4], music: false },
  'pen-p5':        { say: [5.25, 6.1], music: false },
  'key-p4':        { say: [3.42, 4.3], music: true },
  'bag-p4':        { say: [2.2, 3.2], music: false },
  'pen-p4':        { say: [3.25, 4.85], music: false },   // a slow line, and a long "pennn"
  'scarf-p1':      { say: [2.85, 4.4], music: false },
  'shoe-p4':       { say: [2.15, 3.6], music: false },
  'happy-p3':      { say: [3.95, 4.4], music: false },
  'sad-p2':        { say: [5.05, 5.75], music: false },
  'run-p3':        { say: [3.15, 3.9], music: false },
  'twotickets-p3': { say: [3.5, 4.3], music: false },
  'dog-p7':        { say: [3.47, 4.6], music: false },
  'apple-p5':      { say: [4.0, 4.8], music: true },
  'book-p7':       { say: [3.9, 5.6], music: true },      // a slow line with a pause: "This is", 0.45 s, "my book". Music before the line (0.57)
  'pen-p6':        { say: [3.75, 4.7], music: false },
  'key-p6':        { say: [3.7, 4.45], music: false },
  'bag-p5':        { say: [3.82, 5.0], music: false },
  'water-p4':      { say: [4.4, 4.95], music: false },
  'book-p6':       { say: [2.47, 3.3], music: false },
  'sandwich-p3':  { say: [0.1, 0.7], music: true }    // the chants are at 0.1, 1.6 and 3.4 s, and the last word is at 6.3 s. The video has a drum beat in time with the steps (music score 0.92 in the file of the model).
};

/* MUSIC
   Background music is separate from the clips, so one clip can have different
   music and no clip is made again for its music. Each track is a short loop.
   "persona" is the creator whose sound it is. "mood" is for clips with that
   mood. A track with no persona and no mood is for all clips. A clip with
   music in its own sound (CLIP_SOUND) gets no track. A clip record can name
   one fixed track ("track").
   The tracks are quiet files: an iPhone does not let a page set the volume.
   Each file is the steady part of a 30-second track from the generator
   (music.json), at about -30 LUFS, 14 dB below the voice of the clips.
   "mood" can be a list. */
var MUSIC = [
  { id: 'tom-kitchen-jazz', src: 'music/tom-kitchen-jazz.mp3', persona: 'tom' },
  { id: 'maya-pop',         src: 'music/maya-pop.mp3',         persona: 'maya' },
  { id: 'lena-indie',       src: 'music/lena-indie.mp3',       persona: 'lena' },
  { id: 'kofi-gym',         src: 'music/kofi-gym.mp3',         persona: 'kofi' },
  { id: 'suki-lofi',        src: 'music/suki-lofi.mp3',        persona: 'suki' },
  { id: 'rafa-acoustic',    src: 'music/rafa-acoustic.mp3',    persona: 'rafa' },
  { id: 'nell-travel',      src: 'music/nell-travel.mp3',      persona: 'nell' },
  { id: 'dev-film',         src: 'music/dev-film.mp3',         persona: 'dev' },
  { id: 'mood-annoyed',     src: 'music/mood-annoyed.mp3',     mood: 'annoyed' },
  { id: 'mood-frustrated',  src: 'music/mood-frustrated.mp3',  mood: 'frustrated' },
  { id: 'mood-angry',       src: 'music/mood-angry.mp3',       mood: 'angry' },
  { id: 'cam-chase',        src: 'music/cam-chase.mp3',        persona: 'cam' },
  { id: 'mood-sad',         src: 'music/mood-sad.mp3',         mood: 'sad' },
  { id: 'mood-tired',       src: 'music/mood-tired.mp3',       mood: 'tired' },
  { id: 'mood-bored',       src: 'music/mood-bored.mp3',       mood: 'bored' },
  { id: 'mood-shocked',     src: 'music/mood-shocked.mp3',     mood: ['shocked', 'nervous'] },
  { id: 'heist-trap',        src: 'music/heist-trap.mp3',        persona: 'heist' },
  { id: 'heist-trap-sunset', src: 'music/heist-trap-sunset.mp3', persona: 'heist' },
  { id: 'any-chill-beat',   src: 'music/any-chill-beat.mp3' },
  { id: 'any-ukulele',      src: 'music/any-ukulele.mp3' }
];

/* THE FIRST-TIME ORDER
   The order of the new words for a new user: easy words first, then harder
   ones. In each level the list also mixes the creators, the camera styles
   and the moods, and it starts with the clips that work best. The level of
   a word (its "band") still decides when the word can come.
   Level 1: one thing. Level 2: an action or a feeling. Level 3: two words.
   Level 4: a full sentence. */
var INTRO = [
  'water', 'book', 'dog', 'popcorn', 'scarf', 'sandwich', 'phone', 'shoe', 'ticket', 'apple', 'pen', 'key', 'bag', 'tshirt', 'soda', 'hotdog',
  'dance', 'happy', 'cold', 'sad', 'run', 'hot', 'sleep',
  'twotickets', 'newshoes', 'imhungry',
  'excuseme', 'sorry', 'thankyou', 'howmuch', 'doyouhave', 'nocash'
];
ITEMS.forEach(function (item) { var n = INTRO.indexOf(item.id); item.order = n < 0 ? 999 : n; });

/* The manifest: for each item, the clips that the feed can show. */
function buildClips(items, real, sound, lang) {
  var out = {};
  sound = sound || CLIP_SOUND; lang = lang || 'en';
  items.forEach(function (item) {
    /* The line patterns are English. A different language has a line for each real clip. */
    var lines = lang === 'en' ? linesFor(item) : [item[lang], item[lang], item[lang]];
    out[item.id] = item.cast.map(function (who_, n) {
      /* The creator sets the place and the camera style: a recurring character keeps one look. */
      var who = PERSONAS.filter(function (p) { return p.id === item.cast[n]; })[0];
      var place = PLACES.filter(function (p) { return p.id === who.place; })[0];
      var slot = { id: item.id + '-p' + (n + 1), item: item.id, type: 'placeholder', line: lines[n] || lines[0],
                   persona: who.id, place: place.id, format: who.format,
                   caption: item.caps[n] || item.caps[n % item.caps.length], tags: item.tags,
                   placeCaption: place.captions[n % place.captions.length], placeCaptionN: n % place.captions.length };
      var video = (real || []).filter(function (c) { return c.id === slot.id; })[0];
      if (video) {
        slot.type = 'video'; slot.format = 'video';
        slot.src = video.src; slot.poster = video.poster || null;
        slot.seconds = video.seconds || null; slot.sub = video.sub || null;
        if (video.line) slot.line = video.line;
        if (video.latest) slot.latest = true;
        if (video.hook) slot.hook = video.hook;
        if (video.format) slot.shot = video.format;
        if (video.mood) slot.mood = video.mood;
        if (video.track) slot.track = video.track;
        if (video.pop) slot.pop = true;
        if (video.lead) slot.lead = true;
        if (video.after) slot.after = video.after;
        if (video.notFirst) slot.notFirst = true;
        /* A spotlight clip: it stands out, and the feed shows it early to a new user. */
        if (video.spot !== false && (video.spot || video.mood || video.format === 'cctv')) slot.spot = true;
        if (video.caption) slot.caption = video.caption;
        if (video.tags) slot.tags = video.tags;
        var snd = sound[slot.id];
        if (snd) { slot.sayAt = snd.say[0]; slot.sayEnd = snd.say[1]; if (snd.music) slot.ownMusic = true; }
      }
      return slot;
    });
  });
  return out;
}
var CLIPS = buildClips(ITEMS, REAL_CLIPS, CLIP_SOUND, 'en');

/* CAPTIONS IN SPANISH
   The caption, the hashtags and the sound label of a creator show in the
   first language of the user, not in the language that the user learns:
   Spanish for a learner of English, English for a learner of Spanish. The
   English texts are in ITEMS (caps, tags), PLACES and PERSONAS. These are the
   Spanish texts (European Spanish), for each real clip: [caption, hashtags]. */
var CAPTIONS_ES = {
  clips: {
    'ticket-p3':     ['una entrada, por favor', ['entrada', 'concierto']],
    'water-p2':      ['me encanta el agua', ['agua', 'bebida']],
    'soda-p3':       ['un refresco, por favor', ['refresco', 'bebida']],
    'sandwich-p1':   ['sándwich enorme', ['sándwich', 'comida']],
    'tshirt-p1':     ['camiseta nueva', ['camiseta', 'estilo']],
    'hotdog-p1':     ['hora del perrito caliente', ['perritocaliente', 'comida']],
    'popcorn-p1':    ['hora de las palomitas', ['palomitas', 'peli']],
    'scarf-p2':      ['día de bufanda', ['bufanda', 'estilo']],
    'shoe-p1':       ['¡zapato nuevo!', ['zapato', 'estilo']],
    'shoe-p2':       ['mi zapato', ['zapato', 'estilo']],
    'phone-p1':      ['móvil nuevo', ['móvil', 'tecnología']],
    'apple-p1':      ['manzana roja y grande', ['manzana', 'comida']],
    'dog-p1':        ['buen perro', ['perro', 'mascotas']],
    'dog-p3':        ['el peor plan del año', ['fail', 'pillado']],
    'sandwich-p3':   ['ya vienen', ['sándwich', 'lowpoly', 'porqué']],
    'dog-p2':        ['el cazador', ['perro', 'naturaleza', 'documental']],
    'sandwich-p2':   ['el almuerzo elegido', ['sándwich', 'anime', 'épico']],
    'book-p2':       ['era un libro nuevo', ['libro', 'desastre']],
    'book-p3':       ['hora de leer', ['libro', 'baile']],
    'apple-p3':      ['llueven manzanas', ['manzana', 'lowpoly', 'porqué']],
    'phone-p2':      ['la tormenta', ['móvil', 'anime', 'épico']],
    'water-p3':      ['día de botella nueva', ['agua', 'fail', 'oficina']],
    'shoe-p3':       ['¿dónde están los pies?', ['zapato', 'lowpoly', 'porqué']],
    'hotdog-p3':     ['no lo vio', ['perrito', 'fail', 'gaviota']],
    'ticket-p2':     ['las puertas', ['entrada', 'anime', 'épico']],
    'cold-p3':       ['no están contentos', ['frío', 'lowpoly', 'invierno']],
    'hot-p2':        ['el sol', ['calor', 'anime', 'épico']],
    'sleep-p1':      ['cuéntalas', ['dormir', 'lowpoly', 'noche']],
    'run-p1':        ['la carretera', ['correr', 'anime', 'épico']],
    'twotickets-p2': ['una para cada mitad', ['cine', 'entradas', 'fail']],
    'imhungry-p1':   ['el trueno', ['hambre', 'anime', 'épico']],
    'excuseme-p1':   ['no se paró', ['perdona', 'fail', 'tienda']],
    'nocash-p3':     ['la máquina', ['efectivo', 'anime', 'épico']],
    'sorry-p1':      ['era una camiseta blanca', ['losiento', 'batido', 'ups']],
    'thankyou-p3':   ['se lo llevó el viento', ['gracias', 'sombrero', 'viento']],
    'howmuch-p2':    ['la grande o la pequeña', ['mercado', 'fruta', 'precio']],
    'book-p1':      ['un buen libro', ['libro', 'leer']],
    'run-p2':        ['yo corro', ['correr', 'deporte']],
    'dance-p1':      ['baila conmigo', ['bailar', 'música']],
    'dance-p2':      ['yo bailo', ['bailar', 'música']],
    'dance-p3':      ['hora de bailar', ['bailar', 'música']],
    'sleep-p3':      ['a dormir, por favor', ['dormir', 'noche']],
    'cold-p2':       ['día de frío', ['frío', 'invierno']],
    'hot-p1':        ['qué calor', ['calor', 'verano']],
    'happy-p1':      ['qué feliz', ['feliz', 'sonrisa']],
    'sad-p1':        ['qué triste', ['triste', 'mood']],
    'twotickets-p1': ['dos entradas, por favor', ['entradas', 'concierto']],
    'newshoes-p3':   ['día de zapatos nuevos', ['zapatosnuevos', 'estilo']],
    'imhungry-p2':   ['qué hambre', ['hambre', 'comida']],
    'excuseme-p3':   ['perdona, por favor', ['perdona', 'educación']],
    'doyouhave-p3':  ['¿tienes agua?', ['agua', 'gimnasio']],
    'howmuch-p1':    ['en la tienda', ['tienda', 'dinero']],
    'nocash-p2':     ['solo tarjeta', ['efectivo', 'tarjeta']],
    'dog-p4':        ['lo ha encontrado', ['perro', 'parque', 'perdido']],
    'dog-p5':        ['el perro de la tormenta', ['perro', 'anime', 'épico']],
    'apple-p2':      ['casi lo consigue', ['manzana', 'amigos', 'no']],
    'apple-p4':      ['clavado', ['manzana', 'cocina', 'chef']],
    'book-p5':       ['todas las veces', ['libro', 'gato', 'mascotas']],
    'pen-p1':        ['cuidado con lo que pides', ['boli', 'biblioteca', 'enorme']],
    'pen-p2':        ['sigue esperando', ['boli', 'reparto', 'ayuda']],
    'pen-p3':        ['escriben en el suelo', ['boli', 'lowpoly', 'porqué']],
    'key-p1':        ['tan cerca', ['llave', 'pizza', 'noche']],
    'key-p2':        ['la puerta', ['llave', 'anime', 'épico']],
    'key-p3':        ['fue la puerta', ['llave', 'fail', 'vecinos']],
    'bag-p1':        ['doce naranjas, dos brazos', ['bolsa', 'mercado', 'naranjas']],
    'bag-p2':        ['la caja no ha sobrevivido', ['bolsa', 'palomitas', 'cine']],
    'bag-p3':        ['la trampa', ['bolsa', 'gato', 'naturaleza']],
    'key-p5':        ['dilo bien', ['llave', 'reto', 'cocina']],
    'dog-p6':        ['el primer día', ['perro', 'recuerdo', 'cachorro']],
    'pen-p5':        ['todo va bien', ['boli', 'oficina', 'calma']],
    'key-p4':        ['escuela de noche: parte 1', ['llave', 'anime', 'historia']],
    'bag-p4':        ['escuela de noche: parte 2', ['bolsa', 'anime', 'historia']],
    'pen-p4':        ['escuela de noche: parte 3', ['boli', 'anime', 'historia']],
    'scarf-p1':      ['una palmada', ['bufanda', 'estilo', 'cambio']],
    'shoe-p4':       ['un salto pequeño', ['zapato', 'correr', 'cambio']],
    'happy-p3':      ['ha funcionado', ['feliz', 'fiesta', 'confeti']],
    'sad-p2':        ['no ha funcionado', ['triste', 'fiesta', 'fail']],
    'run-p3':        ['el autobús no ha esperado', ['correr', 'autobús', 'ciudad']],
    'twotickets-p3': ['justo a tiempo', ['entradas', 'cine', 'suerte']],
    'dog-p7':        ['nadie toca al perro', ['perro', 'juego', 'plátano']],
    'apple-p5':      ['no es tu manzana', ['manzana', 'juego', 'jefe']],
    'book-p7':       ['el trato', ['libro', 'juego', 'plátano']],
    'pen-p6':        ['el golpe del banco', ['boli', 'juego', 'banco']],
    'key-p6':        ['la huida', ['llave', 'juego', 'coche']],
    'bag-p5':        ['la cámara acorazada', ['bolsa', 'juego', 'oro']],
    'water-p4':      ['fin del camino', ['agua', 'juego', 'persecución']],
    'book-p6':       ['no lo intentes con tus deberes', ['libro', 'reto', 'torre']]
  },
  /* For each place: its hashtag, and its captions (a card with a question shows the caption of the place). */
  places: {
    kitchen: ['cocina', ['hora de picar', 'caos en la cocina']],
    gym:     ['gimnasio', ['día 12', 'sin días libres']],
    street:  ['calle', ['de paseo', 'paseo por la ciudad']],
    desk:    ['escritorio', ['descanso de estudio', 'mi escritorio']],
    park:    ['parque', ['día de sol', 'tarde en el parque']],
    shop:    ['tienda', ['mira lo que he encontrado', 'de compras conmigo']],
    beach:   ['playa', ['día de playa', 'pelo con sal']],
    cinema:  ['cine', ['noche de cine', 'primera fila']],
    shopcam: ['cámaradeseguridad', ['pillado por la cámara', 'espera al final']],
    void:    ['3d', ['ya vienen', 'no mires atrás']],
    home:    ['encasa', ['vida salvaje en casa', 'la naturaleza es increíble']],
    saga:    ['saga', ['episodio 1', 'esto lo cambia todo']],
    gig:     ['concierto', ['la mejor noche', 'en primera fila']],
    coast:   ['costa', ['misión 1', 'el gran golpe']]
  },
  sounds: { maya: 'ritmo pop', kofi: 'ritmo de gimnasio', lena: 'en directo', tom: 'jazz de cocina', suki: 'lo-fi', rafa: 'mix al aire libre',
            nell: 'sonidos de la ciudad', dev: 'música de cine', cam: 'música de persecución',
            rot: 'ritmo de marcha', wild: 'música de documental', ani: 'tema épico', heist: 'ritmo trap' },
  originalSound: 'sonido original'
};

/* SPANISH AS THE LANGUAGE TO LEARN (European Spanish)
   The user can learn English or Spanish. Each language has its own set of
   clips, made from one recipe: the same scene and the same creator, with a
   different spoken line (lang-es.json in the generator). A Spanish clip has
   the id of its English clip, and its files are in clips/es/.
   ES_CLIPS has one record for each Spanish clip that is in the feed:
     line:    what the creator says
     seconds: the length of the clip
     say:     when the line starts and ends (as in CLIP_SOUND)
     music:   true if the video has music in its own sound (as in CLIP_SOUND)
     track:   (optional) the fixed track of the Spanish clip, or null for none
   All other fields (format, mood, pop, lead, track) come from the English
   record. The word of an item is its "es" field. For a phrase, ES.keys has
   the part that shows in yellow, and ES.accept has other answers that the
   speech-to-text can hear for a correct answer. The captions stay in
   English: for a learner of Spanish, they are the help in the first language. */
var ES = {
  keys: { imhungry: 'hambre', doyouhave: 'Tienes', howmuch: 'Cuánto', nocash: 'No tengo', excuseme: 'Perdona', sorry: 'Lo siento', thankyou: 'Gracias' },
  accept: {
    excuseme: ['perdón', 'perdone'], howmuch: ['cuánto es', 'cuánto vale'], phone: ['teléfono'],
    dance: ['baila', 'bailo'], run: ['corre', 'corro'], sleep: ['duermo'], imhungry: ['hambre'],
    sandwich: ['sandwich', 'bocadillo'], happy: ['contento', 'contenta'], nocash: ['no tengo dinero'],
    sorry: ['los siento', 'lo ciento'],
    pen: ['bolígrafo', 'bolis'], key: ['llaves', 'yave', 'la llave'], bag: ['bolsas', 'la bolsa']
  }
};
ITEMS.forEach(function (item) {
  if (ES.keys[item.id]) item.key_es = ES.keys[item.id];
  if (ES.accept[item.id]) item.accept_es = ES.accept[item.id];
});
/* Checked on each Spanish clip: a speech-to-text model wrote down the line
   (the words are right in all clips of this list), a voice detector gave the
   times, and the two sound-tagging models looked for music. All English
   clips have a Spanish clip. (The first Spanish hot-p1 ended in the middle
   of the line. Chris made it again: the new one has the full line.) */
var ES_CLIPS = {
  /* 2 December: the clips of batches 8 and 9, and excuseme-p3 (the model
     wrote "Perdona." in the picture: removed from the file). In sandwich-p3
     the last word is 3.5 dB louder than the model made it. */
  'sandwich-p3':   { line: '¡Sándwich!', seconds: 8.1, say: [0.25, 0.85], music: true },   // four chants (0.25, 1.3, 2.3 and 3.35 s), and the last word at 7.35 s
  'dog-p2':        { line: 'Perro.', seconds: 6.1, say: [5.6, 6.0], music: true },
  'sandwich-p2':   { line: '¡Este es mi sándwich!', seconds: 6.1, say: [2.45, 3.65], music: true },
  'book-p2':       { line: '¡Mi libro!', seconds: 6.1, say: [4.95, 5.8], music: false },
  'book-p3':       { line: '¡Libro!', seconds: 4.1, say: [2.9, 3.6], music: true },
  'excuseme-p3':   { line: 'Perdona.', seconds: 4.1, say: [1.45, 1.95], music: false },
  /* batch 10. apple-p3 and cold-p3 ended in the middle of the last word:
     the two files stop before it. In sleep-p1 the last word was not clear:
     the sound stops before it, and the picture stays. */
  'apple-p3':      { line: '¡Manzana!', seconds: 7.25, say: [1.35, 2.0], music: true },
  'phone-p2':      { line: '¡Este es mi móvil!', seconds: 6.1, say: [3.45, 4.45], music: true },
  'water-p3':      { line: '¡Agua!', seconds: 8.1, say: [2.0, 2.55], music: false },
  'shoe-p3':       { line: '¡Zapato!', seconds: 8.1, say: [0.9, 1.65], music: true },
  'hotdog-p3':     { line: '¡Mi perrito caliente!', seconds: 8.1, say: [4.5, 5.75], music: false },
  'ticket-p2':     { line: '¡Tengo una entrada!', seconds: 6.1, say: [3.6, 4.75], music: true },
  'cold-p3':       { line: '¡Frío!', seconds: 7.4, say: [1.3, 2.0], music: true },
  'hot-p2':        { line: '¡Tengo calor!', seconds: 6.1, say: [2.65, 3.6], music: true },
  'sleep-p1':      { line: '¡A dormir!', seconds: 8.1, say: [0.1, 0.9], music: true },
  'run-p1':        { line: '¡Puedo correr!', seconds: 6.1, say: [2.4, 3.3], music: true },
  'twotickets-p2': { line: '¡Dos entradas!', seconds: 8.1, say: [2.9, 3.7], music: false },
  'imhungry-p1':   { line: '¡Tengo hambre!', seconds: 6.1, say: [2.55, 3.95], music: true },
  'excuseme-p1':   { line: '¡Perdona!', seconds: 8.1, say: [1.95, 2.6], music: false },
  'nocash-p3':     { line: '¡No tengo efectivo!', seconds: 6.1, say: [3.65, 4.85], music: true },
  /* batch 11 (the scene type). In howmuch-p2 the line is at the start of the
     clip, and the sound fades out at the end (the clip ended in the middle
     of a laugh). hot-p1 is the second version: the model wrote "Tengo calor."
     in the picture, and the letters were removed from the file. */
  'sorry-p1':      { line: '¡Lo siento!', seconds: 6.1, say: [3.0, 3.95], music: false },
  'thankyou-p3':   { line: '¡Gracias!', seconds: 6.1, say: [3.7, 4.45], music: false },
  'howmuch-p2':    { line: '¿Cuánto cuesta?', seconds: 6.1, say: [0.05, 1.55], music: false },
  'hot-p1':        { line: 'Tengo calor.', seconds: 4.1, say: [2.6, 3.45], music: false },
  'water-p2':     { line: '¡Mira! ¡Agua!', seconds: 4.1, say: [2.8, 3.95], music: false },
  'book-p1':       { line: 'Libro. Este es mi libro.', seconds: 4.1, say: [1.3, 3.7], music: true },
  'dog-p3':        { line: '¡Perro!', seconds: 8.1, say: [1.9, 2.4], music: false },   // grain, grey-green colours and 12 pictures a second added, as for the English clip
  'dog-p1':        { line: 'Perro. Este es mi perro.', seconds: 4.1, say: [1.6, 3.6], music: true },
  'popcorn-p1':    { line: 'Palomitas. Estas son mis palomitas.', seconds: 4.1, say: [1.5, 3.9], music: false },
  'scarf-p2':      { line: '¡Mira! ¡Una bufanda!', seconds: 4.1, say: [1.2, 2.6], music: false },
  'sandwich-p1':   { line: 'Sándwich. Este es mi sándwich.', seconds: 4.1, say: [1.2, 2.9], music: true },
  'phone-p1':      { line: 'Móvil. Este es mi móvil.', seconds: 4.1, say: [1.5, 3.8], music: false },
  'shoe-p1':       { line: 'Zapato. Este es mi zapato.', seconds: 5.1, say: [2.7, 4.6], music: true },
  'shoe-p2':       { line: '¡Mira! ¡Un zapato!', seconds: 4.1, say: [1.5, 3.3], music: true },
  'ticket-p3':     { line: 'Tengo una entrada.', seconds: 4.1, say: [1.4, 2.2], music: false },
  'apple-p1':      { line: 'Manzana. Esta es mi manzana.', seconds: 4.1, say: [1.6, 3.6], music: true },
  'tshirt-p1':     { line: 'Esta es mi camiseta.', seconds: 5.1, say: [3.6, 4.6], music: true },   // the clip has only the second sentence
  'soda-p3':       { line: 'Tengo un refresco.', seconds: 4.1, say: [2.5, 3.1], music: true },
  'hotdog-p1':     { line: 'Este es mi perrito caliente.', seconds: 5.1, say: [3.8, 4.7], music: true },   // the clip has only the second sentence
  'dance-p1':      { line: 'Bailar. Yo bailo.', seconds: 5.1, say: [2.5, 3.7], music: true },
  'dance-p2':      { line: '¡A bailar!', seconds: 8.1, say: [7.2, 7.8], music: false },
  'dance-p3':      { line: 'Sé bailar.', seconds: 4.1, say: [0.4, 0.9], music: true },   // one model hears music in the second half only (0.71): counted as music
  'happy-p1':      { line: 'Feliz. Estoy feliz.', seconds: 4.1, say: [1.4, 3.3], music: true },
  'cold-p2':       { line: '¡Tengo mucho frío!', seconds: 4.1, say: [1.4, 2.9], music: false },
  'sad-p1':        { line: 'Estoy triste.', seconds: 4.1, say: [2.3, 3.0], music: false },   // a burned-in subtitle was removed (ffmpeg delogo)
  'run-p2':        { line: '¡Vamos a correr!', seconds: 5.1, say: [1.0, 2.3], music: true },
  'sleep-p3':      { line: 'Puedo dormir.', seconds: 4.1, say: [2.5, 3.4], music: false },
  'twotickets-p1': { line: 'Dos entradas.', seconds: 4.1, say: [1.4, 2.0], music: false },
  'newshoes-p3':   { line: 'Zapatos nuevos.', seconds: 4.1, say: [2.6, 3.4], music: false },   // a burned-in subtitle was removed (ffmpeg delogo)
  'imhungry-p2':   { line: 'Tengo hambre.', seconds: 4.1, say: [2.6, 3.3], music: false },   // a burned-in subtitle was removed (ffmpeg delogo)
  'howmuch-p1':    { line: '¿Cuánto cuesta?', seconds: 4.1, say: [2.3, 3.2], music: false },
  'doyouhave-p3':  { line: '¿Tienes agua?', seconds: 4.1, say: [1.2, 1.7], music: false },
  'nocash-p2':     { line: 'No tengo efectivo.', seconds: 4.1, say: [2.6, 3.5], music: false },  // a burned-in subtitle was removed (ffmpeg delogo)
  /* batch 12 (8 December): 13 of the 15 clips. Not here: pen-p3 (the chant
     sounds like "bali": two speech models and the first vowel say so) and
     bag-p3 (no narrator in the sound). In apple-p2 she says "Esta es", then
     a pause of 0.7 s, then "mi manzana". (bag-p3: see the end of this list.) */
  'dog-p4':        { line: 'Este es mi perro.', seconds: 6.1, say: [2.95, 3.75], music: false },
  'dog-p5':        { line: '¡Este es mi perro!', seconds: 6.1, say: [3.0, 4.6], music: true },
  'apple-p2':      { line: 'Esta es mi manzana.', seconds: 6.1, say: [3.4, 5.3], music: true },    // no music in the clip. The line is quick and quiet, so the feed puts no track on top
  'apple-p4':      { line: 'Esta es mi manzana.', seconds: 5.1, say: [3.3, 4.8], music: false },
  'book-p5':       { line: 'Este es mi libro.', seconds: 5.1, say: [3.45, 4.15], music: false },
  'pen-p1':        { line: '¿Tienes un boli?', seconds: 6.1, say: [2.7, 3.3], music: false },
  'pen-p2':        { line: '¿Tienes un boli?', seconds: 4.1, say: [2.3, 2.95], music: false },
  'key-p1':        { line: '¿Tienes una llave?', seconds: 7.1, say: [1.55, 2.3], music: false },
  'key-p2':        { line: '¿Tienes una llave?', seconds: 6.1, say: [2.2, 3.15], music: true },
  'key-p3':        { line: '¡Llave!', seconds: 8.1, say: [3.15, 4.0], music: false },
  'bag-p1':        { line: '¿Tienes una bolsa?', seconds: 6.1, say: [2.45, 3.25], music: false },
  'bag-p2':        { line: '¿Tienes una bolsa?', seconds: 4.1, say: [2.75, 3.55], music: false },
  /* batch 13 and 14 (9 December). In key-p4 one of the two speech models writes the word as "jabe": the first
     sound of "llave" is hard. In apple-p5 Vinnie says the sentence with a pause: "Esta es", 0.45 s, "mi manzana".
     bag-p5: a part of the clip has a music score of 0.78, so the feed puts no track on top. */
  'key-p5':        { line: 'Llave. ¡Llave!', seconds: 7.1, say: [4.25, 6.0], music: false },   // "¿Lave?" at 2.3 s is the wrong word
  'dog-p6':        { line: '¡Este es mi perro!', seconds: 6.1, say: [3.6, 4.7], music: false },
  'pen-p5':        { line: '¿Tienes un boli?', seconds: 7.1, say: [5.45, 6.25], music: false },
  'key-p4':        { line: '¿Tienes una llave?', seconds: 7.1, say: [3.5, 4.3], music: false },
  'bag-p4':        { line: '¿Tienes una bolsa?', seconds: 7.1, say: [2.5, 3.45], music: false },
  'pen-p4':        { line: '¿Tienes un boli?', seconds: 7.1, say: [4.45, 5.7], music: false },
  'scarf-p1':      { line: '¡Mira! ¡Una bufanda!', seconds: 6.1, say: [3.1, 4.55], music: false },
  'shoe-p4':       { line: '¡Mira! ¡Un zapato!', seconds: 6.1, say: [2.65, 4.4], music: false },
  'happy-p3':      { line: '¡Estoy feliz!', seconds: 6.1, say: [3.55, 4.4], music: false },
  'sad-p2':        { line: 'Estoy triste.', seconds: 6.1, say: [4.3, 5.25], music: false },
  'run-p3':        { line: '¡Puedo correr!', seconds: 6.1, say: [2.75, 3.45], music: false },
  'twotickets-p3': { line: '¡Dos entradas!', seconds: 6.1, say: [2.3, 3.3], music: false },
  'dog-p7':        { line: 'Este es mi perro.', seconds: 7.1, say: [3.75, 5.0], music: false },
  'apple-p5':      { line: 'Esta es mi manzana.', seconds: 7.1, say: [4.45, 6.2], music: false, track: 'heist-trap-sunset' },
  'book-p7':       { line: 'Este es mi libro.', seconds: 7.1, say: [3.64, 5.05], music: false, track: 'heist-trap' },
  'pen-p6':        { line: '¿Tienes un boli?', seconds: 7.1, say: [3.75, 4.9], music: false },
  'key-p6':        { line: '¿Tienes una llave?', seconds: 7.1, say: [2.65, 3.45], music: false },
  'bag-p5':        { line: '¿Tienes una bolsa?', seconds: 7.1, say: [3.91, 5.15], music: true, track: null },
  'water-p4':      { line: '¡Mira! ¡Agua!', seconds: 7.1, say: [4.33, 5.1], music: false },
  'book-p6':       { line: 'Este es mi libro.', seconds: 6.1, say: [2.27, 3.15], music: false },
  /* batch 12, made again on 9 December: the narrator says the word now. (pen-p3 was made again too: the chant
     still sounds like "bali", so it is not here.) */
  'bag-p3':        { line: 'Bolsa.', seconds: 6.1, say: [5.25, 5.85], music: true }
};
HOLD.forEach(function (id) { delete ES_CLIPS[id]; });
var CLIP_SOUND_ES = {};
var REAL_CLIPS_ES = REAL_CLIPS.filter(function (c) { return ES_CLIPS[c.id]; }).map(function (c) {
  var t = ES_CLIPS[c.id], o = {};
  Object.keys(c).forEach(function (k) { o[k] = c[k]; });
  o.src = 'clips/es/' + c.id + '.mp4'; o.poster = 'clips/es/' + c.id + '.jpg';
  o.line = t.line; o.seconds = t.seconds;
  /* track: the Spanish clip names its own track, or none (null), when its sound is not as in the English clip. */
  if ('track' in t) o.track = t.track;
  CLIP_SOUND_ES[c.id] = { say: t.say, music: !!t.music };
  return o;
});
var CLIPS_ES = buildClips(ITEMS, REAL_CLIPS_ES, CLIP_SOUND_ES, 'es');

/* The translation of each line, for the user who taps the subtitle. A clip
   has an English version and a Spanish version with the same line, so the
   line of one version is the translation of the other ("sub": the line in
   the first language of the user). Four clips do not say the same words in
   the two languages: LINE_FIX has their translations.
   en: the Spanish line in English. es: the English line in Spanish. */
var LINE_FIX = {
  'tshirt-p1': { en: 'This is my T-shirt.', es: 'Camiseta. Esta es mi camiseta.' },
  'hotdog-p1': { en: 'This is my hot dog.', es: 'Perrito caliente. Este es mi perrito caliente.' },
  'sad-p1':    { en: "I'm sad.",            es: 'Triste.' },
  'sorry-p1':  { en: 'Sorry!',              es: '¡Lo siento! ¡Lo siento!' },
  /* This English clip has no Spanish clip in the feed (see ES_CLIPS). */
  'pen-p3':    { es: '¡Boli!' }
};
ITEMS.forEach(function (i) {
  var en = CLIPS[i.id] || [], es = CLIPS_ES[i.id] || [];
  en.forEach(function (c) {
    var o = es.filter(function (x) { return x.id === c.id; })[0], fix = LINE_FIX[c.id] || {};
    /* An English clip with no Spanish clip: its translation is in LINE_FIX. */
    if (c.type === 'video' && (!o || o.type !== 'video') && fix.es) { c.sub = Object.assign({}, c.sub, { es: fix.es }); return; }
    if (c.type !== 'video' || !o || o.type !== 'video') return;
    c.sub = Object.assign({}, c.sub, { es: fix.es || o.line });
    o.sub = Object.assign({}, o.sub, { en: fix.en || c.line });
  });
});

/* THE UNITS
   The feed teaches in units. A unit has a small set of words. When the user
   understands these words well, the unit brings in a pattern: a sentence
   frame with the same words ("This is my dog."). The pattern uses the same
   videos again, and the frame shows in yellow ("This is my"). Then the next
   unit starts. So in each unit the user learns some words and one pattern.

   A unit: words (item ids), label (the frame, for the message on the
   screen), and patterns. A pattern: the word, the clip that says the
   sentence, and for each language [the sentence, the part in yellow, the
   times in the clip when the sentence starts and ends]. With no times, the
   language has no clip with this sentence. "more": other clips of the word
   that say the same sentence, with the times for each language.

   Each word and each pattern gets a "stage": unit 1 words are stage 1, unit 1
   patterns are stage 2, unit 2 words are stage 3. A stage opens when all the
   items of the stage before it are understood (CONFIG.unit). The stage is
   the difficulty rank of the curriculum. */
var UNITS = [
  /* Unit 1 had "sandwich". It is almost the same word in the two languages
     ("sandwich", "sándwich"), so it did not show if the user learned a word.
     "Apple" / "manzana" is in its place, and "sandwich" is in unit 2. The
     Spanish frame has two forms in this unit: "Este es mi perro / libro" and
     "Esta es mi manzana". */
  /* Each sentence of unit 1 has three clips, with three creators (batch
     12): before, the pattern stage showed the same three people again and
     again. */
  { words: ['dog', 'apple', 'book'], label: { en: 'This is my …', es: 'Este / Esta es mi …' }, patterns: [
    { word: 'dog',      clip: 'dog-p1',      en: ['This is my dog.', 'This is my', [2.4, 3.2]],      es: ['Este es mi perro.', 'Este es mi', [2.5, 3.6]],
      more: [{ clip: 'dog-p4', en: [2.55, 4.6], es: [2.95, 3.75] }, { clip: 'dog-p5', en: [2.85, 4.9], es: [3.0, 4.6] },
             { clip: 'dog-p6', en: [3.55, 4.4], es: [3.6, 4.7] }, { clip: 'dog-p7', en: [3.47, 4.6], es: [3.75, 5.0] }] },
    { word: 'apple',    clip: 'apple-p1',    en: ['This is my apple.', 'This is my', [2.1, 3.1]],    es: ['Esta es mi manzana.', 'Esta es mi', [2.5, 3.6]],
      more: [{ clip: 'apple-p2', en: [3.3, 4.2], es: [3.4, 5.3] }, { clip: 'apple-p4', en: [3.45, 4.45], es: [3.3, 4.8] }, { clip: 'apple-p5', en: [4.0, 4.8], es: [4.45, 6.2] }] },
    { word: 'book',     clip: 'book-p1',     en: ['This is my book.', 'This is my', [1.8, 2.5]],     es: ['Este es mi libro.', 'Este es mi', [3.0, 3.7]],
      more: [{ clip: 'book-p5', en: [3.55, 4.6], es: [3.45, 4.15] }, { clip: 'book-p6', en: [2.47, 3.3], es: [2.27, 3.15] },
             { clip: 'book-p7', en: [3.9, 5.6], es: [3.64, 5.05] }] }
  ] },
  /* Unit 2 was a second "This is my ..." unit (popcorn, phone, sandwich):
     two units with the same frame in sequence were dull. Now unit 2 has a
     new frame, a question, and three new words. The clip is a scene with
     two people, and the answer of the second person shows the meaning. The
     Spanish frame has two forms: "¿Tienes un boli?" and "¿Tienes una llave /
     una bolsa?". The old unit 2 is unit 5 now: "This is my ..." comes back
     with new words after three other frames. */
  { words: ['pen', 'key', 'bag'], label: { en: 'Do you have a …?', es: '¿Tienes un / una …?' }, patterns: [
    { word: 'pen',      clip: 'pen-p1',      en: ['Do you have a pen?', 'Do you have a', [1.8, 2.55]], es: ['¿Tienes un boli?', '¿Tienes un', [2.7, 3.3]],
      more: [{ clip: 'pen-p2', en: [3.0, 3.75], es: [2.3, 2.95] }, { clip: 'pen-p4', en: [3.25, 4.85], es: [4.45, 5.7] },
             { clip: 'pen-p5', en: [5.25, 6.1], es: [5.45, 6.25] }, { clip: 'pen-p6', en: [3.75, 4.7], es: [3.75, 4.9] }] },
    { word: 'key',      clip: 'key-p1',      en: ['Do you have a key?', 'Do you have a', [1.65, 2.25]], es: ['¿Tienes una llave?', '¿Tienes una', [1.55, 2.3]],
      more: [{ clip: 'key-p2', en: [2.6, 3.9], es: [2.2, 3.15] }, { clip: 'key-p4', en: [3.42, 4.3], es: [3.5, 4.3] }, { clip: 'key-p6', en: [3.7, 4.45], es: [2.65, 3.45] }] },
    { word: 'bag',      clip: 'bag-p1',      en: ['Do you have a bag?', 'Do you have a', [2.35, 3.1]], es: ['¿Tienes una bolsa?', '¿Tienes una', [2.45, 3.25]],
      more: [{ clip: 'bag-p2', en: [1.75, 2.45], es: [2.75, 3.55] }, { clip: 'bag-p4', en: [2.2, 3.2], es: [2.5, 3.45] }, { clip: 'bag-p5', en: [3.82, 5.0], es: [3.91, 5.15] }] }
  ] },
  { words: ['water', 'scarf', 'shoe'], label: { en: 'Look! A …', es: '¡Mira! ¡Un …' }, patterns: [
    { word: 'water',    clip: 'water-p2',    en: ['Look! Water!', 'Look!', [0.1, 1.9]],              es: ['¡Mira! ¡Agua!', '¡Mira!', [2.8, 3.95]],
      more: [{ clip: 'water-p4', en: [4.4, 4.95], es: [4.33, 5.1] }] },
    { word: 'scarf',    clip: 'scarf-p2',    en: ['Look! A scarf!', 'Look! A', [1.4, 3.0]],          es: ['¡Mira! ¡Una bufanda!', '¡Mira! ¡Una', [1.2, 2.6]],
      more: [{ clip: 'scarf-p1', en: [2.85, 4.4], es: [3.1, 4.55] }] },
    { word: 'shoe',     clip: 'shoe-p2',     en: ['Look! A shoe!', 'Look! A', [2.2, 3.1]],           es: ['¡Mira! ¡Un zapato!', '¡Mira! ¡Un', [1.5, 3.3]],
      more: [{ clip: 'shoe-p4', en: [2.15, 3.6], es: [2.65, 4.4] }] }
  ] },
  { words: ['ticket', 'soda', 'tshirt', 'hotdog'], label: { en: 'I have a …', es: 'Tengo un …' }, patterns: [
    { word: 'ticket',   clip: 'ticket-p3',   en: ['I have a ticket.', 'I have a', [1.6, 2.6]],       es: ['Tengo una entrada.', 'Tengo una', [1.4, 2.2]],
      more: [{ clip: 'ticket-p2', en: [3.6, 4.5], es: [3.6, 4.75] }] },
    { word: 'soda',     clip: 'soda-p3',     en: ['I have a soda.', 'I have a', [1.0, 2.8]],         es: ['Tengo un refresco.', 'Tengo un', [2.5, 3.1]] }
  ] },
  { words: ['popcorn', 'phone', 'sandwich'], label: { en: 'This is my …', es: 'Este es mi …' }, patterns: [
    { word: 'popcorn',  clip: 'popcorn-p1',  en: ['This is my popcorn.', 'This is my', [2.0, 2.8]],  es: ['Estas son mis palomitas.', 'Estas son mis', [2.3, 3.9]] },
    { word: 'phone',    clip: 'phone-p1',    en: ['This is my phone.', 'This is my', [2.6, 3.5]],    es: ['Este es mi móvil.', 'Este es mi', [2.7, 3.8]],
      more: [{ clip: 'phone-p2', en: [2.75, 3.8], es: [3.45, 4.45] }] },
    { word: 'sandwich', clip: 'sandwich-p1', en: ['This is my sandwich.', 'This is my', [2.7, 3.6]], es: ['Este es mi sándwich.', 'Este es mi', [2.2, 2.9]],
      more: [{ clip: 'sandwich-p2', en: [3.2, 4.3], es: [2.45, 3.65] }] }
  ] },
  { words: ['happy', 'cold', 'hot', 'sad'], label: { en: "I'm …", es: 'Estoy … / Tengo …' }, patterns: [
    { word: 'happy',    clip: 'happy-p1',    en: ["I'm happy.", "I'm", [2.1, 2.9]],                  es: ['Estoy feliz.', 'Estoy', [2.3, 3.3]],
      more: [{ clip: 'happy-p3', en: [3.95, 4.4], es: [3.55, 4.4] }] },
    { word: 'cold',     clip: 'cold-p2',     en: ["I'm so cold!", "I'm", [1.4, 2.3]],                es: ['¡Tengo mucho frío!', 'Tengo', [1.4, 2.9]] },
    { word: 'hot',      clip: 'hot-p1',      en: ["I'm hot.", "I'm", [3.0, 3.7]],                    es: ['Tengo calor.', 'Tengo', [2.6, 3.45]],
      more: [{ clip: 'hot-p2', en: [3.1, 4.0], es: [2.65, 3.6] }] },
    { word: 'sad',      clip: 'sad-p1',      en: ["I'm sad.", "I'm", null],                          es: ['Estoy triste.', 'Estoy', [2.3, 3.0]],
      more: [{ clip: 'sad-p2', en: [5.05, 5.75], es: [4.3, 5.25] }] }
  ] },
  { words: ['dance', 'sleep', 'run'], label: { en: 'I can …', es: 'Puedo … / Sé …' }, patterns: [
    { word: 'dance',    clip: 'dance-p3',    en: ['I can dance.', 'I can', [1.3, 2.1]],              es: ['Sé bailar.', 'Sé', [0.4, 0.9]] },
    { word: 'sleep',    clip: 'sleep-p3',    en: ['I can sleep.', 'I can', [2.5, 3.5]],              es: ['Puedo dormir.', 'Puedo', [2.5, 3.4]] },
    { word: 'run',      clip: 'run-p1',      en: ['I can run.', 'I can', [2.95, 3.85]],              es: ['Puedo correr.', 'Puedo', [2.4, 3.3]],
      more: [{ clip: 'run-p3', en: [3.15, 3.9], es: [2.75, 3.45] }] }
  ] },
  { words: ['twotickets', 'newshoes', 'imhungry'] },
  /* Polite words, then phrases for a shop. These two units have no pattern:
     each item is a full phrase. */
  { words: ['excuseme', 'sorry', 'thankyou'] },
  { words: ['howmuch', 'doyouhave', 'nocash'] }
];
/* The pattern sentences are items of their own (type "phrase", with "base":
   the word that they come from). They are not in ITEMS: ALL_ITEMS has the
   two lists. */
/* Mixed clips: "first-language frame + new word". A new word comes first in
   a frame that the user knows from the first language ("This is my perro."):
   the word is the only new thing. When the pattern stage of the unit starts,
   the clip plays its full version ("Este es mi perro.").
   The mixed file has the picture and the word of the clip in the new
   language. Its frame sound comes from the version of the same clip in the
   other language (same creator), put in so that the word stays in sync with
   the lips (tools/mix_build.py). For about 0.4 s the lips say the old frame.
     en: the line for a learner of English (Spanish frame + English word).
     es: the line for a learner of Spanish (English frame + Spanish word).
   Not mixed: the anime clips (loud music under a shout), "My hot dog!" and
   "My book!" (the frame is one short sound), dance-p1 ("I dance": the word
   changes its form), sad-p1 (the English clip has no frame), and hot-p1 for
   learners of Spanish (the English clip says only "Hot").
     cut: the number of a later cut of the mixed file, for each language. The
          file of cut 2 is "<id>.2.mp4": a new name, because a browser can keep
          the old file. A clip whose frame has a pause in it ("Esta es ... mi
          manzana") has its first-language frame put in as parts, each part
          where the lips move for it (tools/mix_parts.py). */
var MIX = {
  'dog-p1':      { en: 'Dog. Este es mi dog.',            es: 'Perro. This is my perro.' },
  'sandwich-p1': { en: 'Sandwich. Este es mi sandwich.',  es: 'Sándwich. This is my sándwich.' },
  'book-p1':     { en: 'Book. Este es mi book.',          es: 'Libro. This is my libro.' },
  'popcorn-p1':  { en: 'Popcorn. Estas son mis popcorn.', es: 'Palomitas. This is my palomitas.' },
  'phone-p1':    { en: 'Phone. Este es mi phone.',        es: 'Móvil. This is my móvil.' },
  'apple-p1':    { en: 'Apple. Esta es mi apple.',        es: 'Manzana. This is my manzana.' },
  'shoe-p1':     { en: 'Shoe. Este es mi shoe.',          es: 'Zapato. This is my zapato.' },
  'tshirt-p1':   { en: 'T-shirt. Esta es mi T-shirt.',    es: 'This is my camiseta.' },
  'hotdog-p1':   { en: 'Hot dog. Este es mi hot dog.',    es: 'This is my perrito caliente.' },
  'water-p2':    { en: '¡Mira! Water!',                   es: 'Look! ¡Agua!' },
  'scarf-p2':    { en: '¡Mira! A scarf!',                 es: 'Look! ¡Una bufanda!' },
  'shoe-p2':     { en: '¡Mira! A shoe!',                  es: 'Look! ¡Un zapato!' },
  'ticket-p3':   { en: 'Tengo una ticket.',               es: 'I have a entrada.' },
  'soda-p3':     { en: 'Tengo un soda.',                  es: 'I have a refresco.' },
  'cold-p2':     { en: '¡Tengo mucho cold!',              es: "I'm so frío!" },
  'hot-p1':      { en: 'Tengo hot.' },
  'happy-p1':    { en: 'Happy. Estoy happy.',             es: "Feliz. I'm feliz." },
  'dance-p3':    { en: 'Sé dance.',                       es: 'I can bailar.' },
  'sleep-p3':    { en: 'Puedo sleep.',                    es: 'I can dormir.' },
  'run-p2':      { en: '¡Vamos a run!',                   es: "Let's correr!" },
  /* batch 12: clips made for a mixed version (tools/mix_build.py, 8 December) */
  'dog-p4':      { en: 'Este es mi dog.',                 es: 'This is my perro.', cut: { en: 2, es: 2 } },
  'dog-p5':      { en: '¡Este es mi dog!',                es: 'This is my perro!' },
  'apple-p2':    { en: 'Esta es mi apple.',               es: 'This is my manzana.', cut: { es: 2 } },
  'apple-p4':    { en: 'Esta es mi apple.',               es: 'This is my manzana.' },
  'book-p5':     { en: 'Este es mi book.',                es: 'This is my libro.' },
  'pen-p1':      { en: '¿Tienes un pen?',                 es: 'Do you have a boli?' },
  'pen-p2':      { en: '¿Tienes un pen?',                 es: 'Do you have a boli?' },
  'key-p1':      { en: '¿Tienes una key?',                es: 'Do you have a llave?' },
  'key-p2':      { en: '¿Tienes una key?',                es: 'Do you have a llave?' },
  'bag-p1':      { en: '¿Tienes una bag?',                es: 'Do you have a bolsa?' },
  'bag-p2':      { en: '¿Tienes una bag?',                es: 'Do you have a bolsa?' },
  /* batch 13 and 14 (9 December): tools/mix_build.py. The clips whose frame has a pause in it, or whose frame is
     much longer in one language ("Estoy" / "I'm"), have the frame put in as parts (tools/mix_parts.py): dog-p7,
     apple-p5, happy-p3, sad-p2. */
  'dog-p6':      { en: '¡Este es mi dog!',                es: 'This is my perro!' },
  'dog-p7':      { en: 'Este es mi dog.',                 es: 'This is my perro.' },
  'apple-p5':    { en: 'Esta es mi apple.',               es: 'This is my manzana.' },
  'book-p6':     { en: 'Este es mi book.',                es: 'This is my libro.' },
  'book-p7':     { en: 'Este es mi book.',                es: 'This is my libro.' },
  'pen-p4':      { en: '¿Tienes un pen?',                 es: 'Do you have a boli?' },
  'pen-p5':      { en: '¿Tienes un pen?',                 es: 'Do you have a boli?' },
  'pen-p6':      { en: '¿Tienes un pen?',                 es: 'Do you have a boli?' },
  'key-p4':      { en: '¿Tienes una key?',                es: 'Do you have a llave?' },
  'key-p6':      { en: '¿Tienes una key?',                es: 'Do you have a llave?' },
  'bag-p4':      { en: '¿Tienes una bag?',                es: 'Do you have a bolsa?' },
  'bag-p5':      { en: '¿Tienes una bag?',                es: 'Do you have a bolsa?' },
  'scarf-p1':    { en: '¡Mira! A scarf!',                 es: 'Look! ¡Una bufanda!' },
  'shoe-p4':     { en: '¡Mira! A shoe!',                  es: 'Look! ¡Un zapato!' },
  'happy-p3':    { en: '¡Estoy happy!',                   es: "I'm feliz!" },
  'sad-p2':      { en: 'Estoy sad.',                      es: "I'm triste." },
  'run-p3':      { en: '¡Puedo run!',                     es: 'I can correr!' }
};
HOLD.forEach(function (id) { delete MIX[id]; });
/* Does the line have more than the word ("This is my sandwich!", "My book!")? One letter more is not a frame ("¡A dormir!", "I dance."). */
function hasFrame(line, word) {
  var plain = function (t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  return plain(line).split(plain(word)).join('').replace(/[^a-z]/g, '').length >= 2;
}
var PATTERN_ITEMS = [];
var CLIP_SETS_BY_LANG = { en: CLIPS, es: CLIPS_ES };
(function () {
  var stage = 0, byId = {};
  ITEMS.forEach(function (i) { byId[i.id] = i; });
  UNITS.forEach(function (unit, u) {
    stage += 1;
    unit.words.forEach(function (id, k) { byId[id].unit = u + 1; byId[id].stage = stage; byId[id].rank = stage * 100 + k; });
    if (!unit.patterns || !unit.patterns.length) return;
    stage += 1;
    unit.patterns.forEach(function (pt, k) {
      var w = byId[pt.word];
      /* pic false: the answers on a tap card are the sentences, not pictures
         (the pictures are the same as for the words). must: the user must
         say the word of the sentence, not only the frame. */
      var item = { id: 'p-' + pt.word, band: 2, type: 'phrase', pic: false, base: pt.word, pattern: true, unit: u + 1, stage: stage, rank: stage * 100 + k,
                   emoji: w.emoji, cast: w.cast, caps: w.caps, tags: w.tags, src: 'pattern',
                   en: pt.en[0], es: pt.es[0], key: pt.en[1], key_es: pt.es[1], must: { en: w.en, es: w.es } };
      PATTERN_ITEMS.push(item);
      /* The clip of the pattern is the clip of the word, with the times of the sentence. */
      ['en', 'es'].forEach(function (lang) {
        var set = CLIP_SETS_BY_LANG[lang];
        var uses = [{ clip: pt.clip, times: pt[lang][2] }].concat((pt.more || []).map(function (m) { return { clip: m.clip, times: m[lang] }; }));
        set[item.id] = [];
        uses.forEach(function (use) {
          var base = use.times && (set[pt.word] || []).filter(function (c) { return c.id === use.clip && c.type === 'video'; })[0];
          if (!base) return;
          var slot = {};
          Object.keys(base).forEach(function (key) { slot[key] = base[key]; });
          slot.id = item.id + '-' + use.clip.split('-').pop(); slot.item = item.id; slot.of = base.id;
          slot.sayAt = use.times[0]; slot.sayEnd = use.times[1];
          delete slot.lead; delete slot.spot; delete slot.pop; delete slot.mix; delete slot.late;
          set[item.id].push(slot);
        });
      });
    });
    /* The word clips of this unit that have a mixed version: they play it
       until this stage (the pattern stage of the unit) opens. */
    unit.words.forEach(function (id) {
      ['en', 'es'].forEach(function (lang) {
        (CLIP_SETS_BY_LANG[lang][id] || []).forEach(function (c) {
          var line = c.type === 'video' && MIX[c.id] && MIX[c.id][lang];
          var cut = line && MIX[c.id].cut && MIX[c.id].cut[lang];
          if (line) c.mix = { src: 'clips/' + (lang === 'es' ? 'es/' : '') + 'mix/' + c.id + (cut ? '.' + cut : '') + '.mp4', line: line, until: stage };
          /* A clip with a frame and no mixed version ("¡Este es mi
             sándwich!", the anime clip) waits for this stage: before it, the
             user does not get a frame in the new language. */
          else if (c.type === 'video' && hasFrame(c.line, byId[id][lang])) c.late = stage;
        });
      });
    });
  });
  /* A word that is in no unit comes after all units. */
  ITEMS.forEach(function (i, k) { if (!i.stage) { i.unit = UNITS.length + 1; i.stage = stage + 1; i.rank = i.stage * 100 + k; } });
})();
var ALL_ITEMS = ITEMS.concat(PATTERN_ITEMS);

if (typeof module === 'object' && module.exports) {
  module.exports = { HOLD: HOLD, MIX: MIX, ITEMS: ITEMS, ALL_ITEMS: ALL_ITEMS, PATTERN_ITEMS: PATTERN_ITEMS, UNITS: UNITS, PERSONAS: PERSONAS, PLACES: PLACES, FORMATS: FORMATS, CLIPS: CLIPS, MUSIC: MUSIC, INTRO: INTRO, CLIP_SOUND: CLIP_SOUND, REAL_CLIPS: REAL_CLIPS, CLIPS_ES: CLIPS_ES, CAPTIONS_ES: CAPTIONS_ES, REAL_CLIPS_ES: REAL_CLIPS_ES, ES_CLIPS: ES_CLIPS, CLIP_SOUND_ES: CLIP_SOUND_ES, ES: ES, buildClips: buildClips, linesFor: linesFor };
}
