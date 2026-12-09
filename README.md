# NovaTok

NovaTok is a prototype of a swipe feed that teaches words. It looks like a
short-video feed. Each card is a short clip of a made-up creator who says one
word or one sentence. The user watches, taps the meaning, and says the word.
The feed teaches English to a Spanish speaker, or Spanish to an English
speaker.

All clips are AI-generated. The creators are not real people.

## Run it

The site is in `docs/`. It is static: one page (`docs/index.html`) and its
media (`docs/clips/`, `docs/music/`). Any static server can show it:

```
npx serve docs
```

or

```
python3 -m http.server 8000 --directory docs
```

Then open the address that the server prints. Use a phone, or a narrow
browser window.

## Put it on the web (GitHub Pages)

1. In the repository on GitHub, open **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Set the branch to `main` and the folder to `/docs`. Select **Save**.

After one or two minutes the feed is at
`https://<user>.github.io/<repository>/`.

If the folder is `/ (root)`, the feed is at
`https://<user>.github.io/<repository>/docs/`. The page `index.html` at the
root of the repository sends the browser there, so the short address works
with the two settings.

## Change it

| Folder or file | What it is |
|---|---|
| `src/config.js` | The settings: timers, the rules of a round, the music. |
| `src/content.js` | The words, the creators, the clips, the rounds, and the lines of the mixed clips. |
| `src/engine.js` | The engine that selects the next card. It adapts to the answers of the user. |
| `src/speech.js` | The microphone check and the voice. |
| `src/app.js` | The feed: cards, video, tasks, the round-complete screen. |
| `src/styles.css`, `src/index.template.html` | The look and the page. |
| `build.js` | Puts the source into one page: `docs/index.html`. |
| `test/` | The tests of the engine and of the content. |
| `docs/` | The site: the built page, the clips and the music. |

After a change in `src/`:

```
node build.js
node test/engine.test.js
```

No packages are necessary. Node 18 or later.

## How a round works

A round has three words and one sentence frame, for example "This is my …"
with dog, apple and book.

1. **Word stage.** A new word comes in a sentence of the language that the
   user knows: "This is my perro." Only the word is new. These are the mixed
   clips in `docs/clips/mix/` and `docs/clips/es/mix/`.
2. **Pattern stage.** The full sentence is in the new language: "Este es mi
   perro."

A new word comes in two different videos before its first question
(`watchFirst` in `src/config.js`). A user who gives correct answers gets fewer repeats. A wrong answer brings
the word back sooner and more times. At the end of a round, the feed shows
the result of the round.

A word has more clips than a user sees. The feed selects the clips for each
user: a clip that the user did not see comes first, the second try after a
wrong answer uses the clip of the card that went wrong, and no clip must
come. Three more rules for special clips (`src/engine.js`):

- **A story in parts.** A clip can name the clip that the user must see
  before it (`after` in `src/content.js`). The parts come in sequence, or not
  at all.
- **"Say it right".** A clip that starts with a wrong form of the word
  (`notFirst`) is not the first clip of a new word.
- **Clips that wait.** `HOLD` in `src/content.js` lists clips that are
  complete but not in the feed, with the reason. Their files are not in
  `docs/`. The list is empty now.

## Limits

- The check of what the user says uses a feature of Claude artifacts. In a
  normal browser page, as on GitHub Pages, the feed does not check the
  speech: the user says the word, and the card accepts it.
- The progress of the user stays in the browser of the device
  (`localStorage`). There is no account and no server.
- The clips are made with a separate generator, which is not in this
  repository.
