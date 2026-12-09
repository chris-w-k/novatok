/* All tuning numbers for the feed. Change them here, not in the code.
   These are start values from the requirements doc ("Adaptive engine" and
   "Game elements"). */
var CONFIG = {
  version: 'v0.1',

  /* true: the device keeps the progress for each language (word states, the
     open unit, the best score). The start screen then has two buttons: "Tap
     to start" starts from zero, and "Tap to continue" continues from the
     last session. false: each load of the page starts with no progress.
     Settings are always kept. */
  keepProgress: true,
  /* A new word comes first in a frame of the first language ("This is my perro."). The clip plays its full
     version from the pattern stage of its unit. false: all clips play their full version. */
  mixFrames: true,

  /* ---- adaptive engine ---- */
  targetSuccess: 0.80,          // the share of correct answers we aim for
  rateWindow: 10,               // success rate is measured on the last N answers
  pushAbove: 0.85,              // above this: more new words, more mic cards
  supportBelow: 0.70,           // below this: fewer new words, more tap cards
  newChance: { push: 0.34, steady: 0.25, support: 0.17 },   // chance that a card brings a new word (about one in 3, 4, 6)
  maxWaiting: 6,                // most words that can wait for their first task
  firstTaskMin: 3,              // no question on a word in the first N cards after its exposure card
  firstTaskMax: 12,             // the first question comes N cards after the exposure card at the latest
  minChoice: 2,                 // the first question prefers to select from N new words
  soloAskChance: 0.45,          // with fewer: the chance, for each card, that the question comes
  freshShare: 0.6,              // when first questions and reviews are due: the share for first questions
  watchAgainShare: 0.2,         // share of due reviews that are watch-only cards (a known word in a new clip)
  watchAgainShareIdle: 0.45,    // the same share when no word is due
  watchAgainGap: [2, 4],        // after a watch-only card, a due task comes N cards later
  wrongGap: [3, 6],             // a word with a wrong answer comes back in N cards
  sameSessionGap: [8, 14],      // next review later in the same session
  helpedGap: [6, 10],           // a helped answer comes back in N cards
  knownGapDays: [2, 4],         // review interval for Known words, in days
  bandUnlockShare: 0.70,        // next band opens at this share of Recognised words
  fastStartAnswers: 5,          // first N answers all correct: band 2 opens at once
  levelUpStreak: 5,             // N correct answers in sequence open the next level (0: off)
  levelUpWords: 2,              // and the user must have a correct answer on N words of the newest level
  introOrder: true,             // new words come in the first-time order (INTRO in content.js): easy first. false: random
  startWindow: 5,               // a new word is a random one of the first N words of its level in that order, so two sessions do not start the same
  spot: {                       // spotlight words: words with a clip that stands out (an emotion, the security camera, the dance routine)
    share: 0.34,                // the share of new words that are spotlight words, from all levels
    after: 1,                   // not before this number of new words
    by: 3,                      // at the latest, new word number N is a spotlight word
    phraseWeight: 2             // a spotlight phrase is this many times as likely as a spotlight word
  },
  /* The feed teaches in units (UNITS in content.js): some words until the
     user understands them well, then their pattern sentence ("This is my
     ..."), then the next unit. null: the pacing before units (levels, random
     start, spotlight words: the settings above). */
  unit: {
    rightWord: 3,               // the user understands a word after N correct answers with no help
    rightPattern: 2,            // and a pattern sentence after N
    /* The feed adapts to the user. An item with no wrong answer and no help needs fewer correct answers. */
    fastWord: 2,                // a word with no wrong answer: N correct answers (a tap for the meaning, then the mic). 0: off
    fastPattern: 1,             // a pattern sentence with no wrong answer, when the user understands one sentence of the same frame. 0: off
    fastGap: [2, 2],            // after a correct answer, an item that the user learns comes back in N cards (2: one card between)
    maxAnswers: 8,              // after N answers on an item, one correct answer is sufficient: a weak user does not stay in one stage for ever
    gap: [3, 5],                // after a wrong answer or an answer with help, the item comes back in N cards
    reviewGap: [12, 18],        // an item that is understood comes back in N cards
    reviewGrow: 1.6,            // each more correct answer makes that time longer by this factor
    reviewEvery: 4,             // an item of an earlier stage comes back for a review at most one time in each N cards
    reviewIdleAfter: 8,         // when nothing is due: an earlier item can come back if it was not on the last N cards
    micShare: 0.5,              // the share of the later reviews that are mic cards (the other reviews are tap cards)
    newChance: 0.5,             // when a question is due: the chance that the next new item of the unit comes first
    newAfter: 2,                // and it comes first after N cards with no new item
    firstTaskMin: 2,            // no question on an item in the first N cards after its first card
    watchFirst: 2,              // a new word comes in N different videos before its first question (1: the first card only). A word with fewer videos gets the videos that it has
    watchRunMax: 5,             // at most N watch-only cards in sequence: then a question comes
    firstTaskMax: 8,            // the first question comes N cards after the first card at the latest
    watchAgainShare: 0.15,      // the share of due reviews that are watch-only cards (only for a word that has a second clip)
    /* The clips adapt to the user. A word can have many clips: a user gets as many different clips as the user needs cards,
       and no clip must come. A user who needs support gets a clip that the user knows. */
    retrySameClip: true,        // after a wrong answer, the second try uses the clip of the card that went wrong
    patternKnownClip: true      // the first card of a pattern sentence: a video from the word stage, if the user had a wrong answer or used the help on the word
  },
  /* A round is one unit: its words, then its pattern sentences. When the
     user completes a round, the page shows a celebration: confetti, a short
     tune, the words of the round and the result. */
  round: {
    party: true,                // false: only a message ("Level 2!")
    stars: [0.7, 0.9],          // two stars from this share of correct answers, three stars from this
    showAfterMs: 750,           // the celebration comes this long after the last answer
    armMs: 700                  // and its button works after this time, so a tap that was for the card does not close it
  },
  /* "Give me random content" on the start screen: no units and no levels.
     All the words and phrases are one pool, and the next new one is a random
     one. The pattern sentences are not in this mode: they use the videos of
     their words. The questions and the wrong-answer rules stay. This mode
     does not change the saved progress of the course. */
  random: {
    newChance: { push: 0.5, steady: 0.42, support: 0.3 },   // the chance that a card brings a new word: more than in the course, so the user sees many clips
    maxWaiting: 8               // most words that can wait for their first question
  },
  easy: {                       // easy mode: plain words only, no phrases
    wrongRun: 2,                // it starts after N wrong answers in sequence
    rightRun: 3                 // it stops after N correct answers in sequence
  },
  newLevelShare: 0.6,           // when a higher level is open: the share of new words that come from the newest level
  options: { push: 4, steady: 3, support: 2 },     // answers on a tap card
  phraseOptionsMax: 3,          // phrases are long, so a tap card shows fewer
  micShare: { push: 1, steady: 0.6, support: 0.3 },      // reviews that use the mic
  recallShare: { push: 0.6, steady: 0.25, support: 0 },  // mic cards with no spoken hint

  /* ---- game elements ---- */
  timers: { tap: 5, mic: 7 },   // answer timer, seconds
  micListenMinSeconds: 4,       // time left is raised to this when the mic opens
  feedbackMs: 1000,             // time between the answer and the next card
  feedbackWrongMs: 2400,        // after a wrong answer, for a card with no clip
  wrong: {                      // after a wrong answer: the card shows the right answer, the clip plays from its line, then the next card comes
    leadS: 0.3,                 // the clip starts this long before the line
    startMs: 250,               // the clip starts this long after the answer
    afterMs: 500,               // the card stays this long after the end of the line
    minMs: 1900, maxMs: 3200    // limits for the time on the card after a wrong answer
  },
  points: { correct: 100, speedBonus: 50 },
  comboAwards: { 3: 'double', 5: 'shield', 10: 'double' },
  comboRepeatEvery: 5,          // after combo 10: a power-up at each N more
  doublePointsCards: 5,         // counts task cards, because only they give points

  /* ---- clips and feed ---- */
  clip: {
    wordSeconds: 3.2, phraseSeconds: 3.8, maxSpokenLoops: 2,
    leadInS: 1.2,               // answer card, clip with a late line ("sayAt"): the clip starts this long before the line
    tapAfterMs: 300,            // tap card: the answer box opens this long after the card comes
    sayAfterMs: 2600,           // mic card: the answer box opens this long after the sound starts (a swipe up opens it at once)
    timerAfterSoundMs: 600,     // the answer timer starts this long after the sound starts
    soundCapMs: 8000,           // the answer timer never waits longer than this for the sound
    voiceAfterMs: { task: 1500, watch: 3000 },   // a clip later than this: the device voice says the line
    slowMs: 800,                // a clip start slower than this is "slow" in the tester panel
    warmParallel: 2,            // background downloads at the same time
    warmMax: 60                 // most clips fetched in the background
  },
  preload: 3,                   // cards planned in advance; their clips are fetched first
  placeholders: false,          // false: the feed has only words with a real clip, and shows only real clips
  deviceVoice: false,           // false: the feed never uses the voice of the device or of Claude
  music: {
    on: true,                   // background music, from separate files (the MUSIC list in content.js)
    volume: 1,                  // the tracks are quiet by themselves, because an iPhone ignores this value
    startMaxS: 12,              // a track starts at a random time between 0 and this
    afterClips: 8,              // the tracks load in the background when N clips are in memory (a track that a card needs loads at once)
    share: 0.85                 // the part of the clips with no music of their own that get a track: a real feed has some clips with no music
  },
  realClipsFirst: true,         // words with a real clip come first, and their first card uses it
  latestClipsFirst: false,      // false: all clips are one pool, and a word with more than one clip changes its clip each time. true: the words of the latest clips come first (for a review of new clips)
  historyMax: 40,               // previous cards kept for the swipe down
  sessionGapMinutes: 30         // a longer pause than this starts a new session
};
if (typeof module === 'object' && module.exports) module.exports = CONFIG;
