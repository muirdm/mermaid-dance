# mermaid.dance

Eleven games that share one mermaid. They all live at [mermaid.dance](https://mermaid.dance), where the front page has a door into each one.

| Game | Teaches | Link straight to it |
| --- | --- | --- |
| The Quiet Lagoon | Touch typing | [mermaid.dance/typing](https://mermaid.dance/typing/) |
| The Rainbow Pearl | Programming, in a small language called [Kelp](docs/KELP.md) | [mermaid.dance/code](https://mermaid.dance/code/) |
| The Detective Agency | Logic, evidence, and fair tests | [mermaid.dance/mystery](https://mermaid.dance/mystery/) |
| Opaline's Potion Shop | Fourth grade math | [mermaid.dance/math](https://mermaid.dance/math/) |
| The Silly Story Theater | Reading Mandarin or Korean (see [story/README.md](story/README.md)) | [mermaid.dance/story](https://mermaid.dance/story/) |
| The Machine Below | Planning, cause and effect, trying again | [mermaid.dance/machine](https://mermaid.dance/machine/) |
| The Leaky Submarine | Explaining and listening, for two to four players | [mermaid.dance/escape](https://mermaid.dance/escape/) |
| The Reef Games | Quick contests, for two to four players | the last door at home |
| The Two of Us | Solving things together, for exactly two players | [mermaid.dance/two](https://mermaid.dance/two/) |
| Merpal | An adventure with creatures to befriend, for one to four players | [mermaid.dance/merpal](https://mermaid.dance/merpal/) |
| The Inside Story | A strategy game about the systems of the body | [mermaid.dance/inside](https://mermaid.dance/inside/) |
| Tradewind | A trading game on the real map of the world, alone or with friends | [mermaid.dance/tradewind](https://mermaid.dance/tradewind/) |

`parents/index.html` (mermaid.dance/parents) says what is saved and who sees what. The game shows the same text (`js/parents.js`). It has to stay true: whenever something new is saved, sent to friends or fetched from another site, change it there.

The links are small pages that remember which game was asked for and then go to the front address. `js/boot.js` opens the right one.

On an iPhone or iPad, `index.html` puts the games in a frame. Apple allows sound only after a tap, and forgets that with every new page; the page around the frame stays, and keeps the sound. `/#plain` turns that off on a device, `/#frame` turns it on anywhere.

## The Quiet Lagoon

A typing adventure under the sea. You wake up as a mermaid with no name, make friends with a dolphin called Biscuit, and learn to touch type along the way.

It is a plain static site: no build step, no server, no tracking, and one bundled library (for connecting friends). GitHub Pages serves the `main` branch as it is.


## Shared by every game

Use these instead of writing the same thing again:

| File | For |
| --- | --- |
| `js/frame.js` | Menus over a game (`show`, `hide`, `menu.esc`), short messages (`toast`), saving (`store`), who she is (`me`, `needMe`) |
| `js/onward.js` | How a story goes on: a tap anywhere, Space, Enter or the right arrow, with the same arrow and the same skip button everywhere |
| `js/drag.js` | Following one finger (`drag`, `follow`), and where it is (`part`, `spot`). Never `getScreenCTM()`: it is wrong on an iPad |
| `js/clock.js` | Anything that moves. At most 60 pictures a second, and it stops when `draw` says `false` |
| `js/ui.js` | `h`, buttons, panels, settings, the customizer |
| `js/party.js` | Playing together |

Code is laid out by Prettier (`.prettierrc.json`). `npm test` runs all the tests, as many at a time as there are processors; `node test/all.mjs two reef` runs only those. A test that says nothing counts as failed. Tests that look into the source use `test/source.mjs`, so that the layout does not matter.

## Run it

```sh
python3 -m http.server 8000   # then open http://localhost:8000
npm test                      # checks all five stories, the language and every puzzle
```

Opening `index.html` directly from disk will not work, because browsers block JavaScript modules on `file://`.

## How it teaches

- New keys arrive in pairs from the home row outwards (F J, D K, S L, A, E I, G H, ...), then Shift, then punctuation.
- Every dialogue choice, practice word and dance line uses only keys that have already been taught. The test enforces this.
- A wrong key never moves on and never costs anything. Accuracy comes before speed.
- The colored keys and hands show which finger to use. Once a key is solid, the hint waits a moment so she can try it from memory.
- Practice words lean towards the keys that are slowest or least accurate.

## Where things are

| File | What it holds |
| --- | --- |
| `js/story.js` | The whole story, as a list of beats. Edit dialogue here. |
| `js/lessons.js` | Key order, word list, lesson builder |
| `js/store.js` | The typing game's saved progress, in `localStorage` |
| `tools/stamp.mjs` | Run before publishing. Gives every script and style an address that changes with it, so that a browser never mixes old and new files |
| `js/online.js` | Friends who are there now. After one party together, two devices know each other's public keys (ECDH), and meet in a room that only the two of them can work out. No list, no server |
| `js/voices.js`, `js/english.js`, `js/debug.js`, `js/voice-kokoro.js` | The voice that reads English aloud (Supertonic 3, the same files as the Korean stories), and a hidden menu to try others: tap "Settings" on the home screen five times, or open `/#debug`. The files of the others are on the `voices` branch |
| `js/backup.js`, `js/safe.js`, `js/words5.js` | Keeping progress safe: encrypted copies with friends, a save file, and the settings for both |
| `js/game.js` | Plays the beats |
| `js/typing.js`, `js/keyboard.js` | Typing input, on-screen keyboard and hands |
| `js/rig.js` | The merfolk puppet and the mermaid dance |
| `js/creatures.js`, `js/scenes.js` | Drawings |
| `js/audio.js` | Music and sound, made in the browser |

## The Two of Us

Four worlds, 71 rooms, and two abilities on every floor. Each room is a map drawn with letters, plus a walkthrough (`sol`) that two robots play in the tests, so that a room nobody can finish never gets published.

| File | What it holds |
| --- | --- |
| `two/sim.js` | The rules of moving, and everything that all worlds share. The whole state of a room is plain numbers and lists |
| `two/s1.js` to `two/s4.js` | The abilities of each world |
| `two/w1.js` to `two/w4.js` | The rooms of each world |
| `two/games.js` | The eight contests |
| `two/net.js` | Two computers, one room: the host decides, and the guest predicts |
| `two/say.js`, `two/scene.js` | The story, and its pictures |
| `two/draw.js`, `two/look.js`, `two/bosses.js`, `two/props.js`, `two/duel.js` | How it looks |
| `two/main.js` | Everything around the rooms |

## Merpal

A region of nine places, 55 creatures, and pirates. Alone or for up to four: the world runs on the computer of whoever invited the others, and everybody keeps her own creatures.

| File | What it does |
| --- | --- |
| `merpal/dex.js` | Every creature, type, move and combination |
| `merpal/grow.js` | Levels, and turning into something else. Also checks creatures that arrive in a message |
| `merpal/battle.js` | A fight, as one plain object. The same picks always give the same fight |
| `merpal/region.js` | The maps of the first world, drawn with letters, and the pirates |
| `merpal/far.js` | The same for the other worlds: the stopped clock, the cold, the forge, the park and the castle |
| `merpal/dex2.js`, `pals2.js`, `folk2.js`, `places2.js`, `story2.js` | Who lives there, what they look like, and what they say |
| `merpal/dex3.js`, `pals3.js` | The pals that need Tradewind: third forms for a rare thing, and those who are met at sea |
| `merpal/world.js` | Who is where, the wild ones, the tide, the night, the story so far. No screen, so robots can play it |
| `merpal/story.js` | What everybody says |
| `merpal/save.js` | What one player has |
| `merpal/pals.js`, `folk.js`, `places.js`, `view.js` | How it looks |
| `merpal/fight.js`, `menus.js`, `main.js` | The battle screen, the book, and everything around it |

`test/merpal.test.mjs` lets robots win the whole story, alone, in pairs and in fours.

## The Inside Story

A small strategy game in which the map is a body. The biology is the rules, so there are no quizzes: oxygen cannot be stored, sugar can, blood only goes one way, and whatever gets more of it does more.

| File | For |
| --- | --- |
| `inside/body.js` | The map: her outline, the organs, and the roads between them |
| `inside/cells.js` | Every cell, germ, meal and upgrade, in numbers |
| `inside/sim.js` | What happens in a twentieth of a second. No screen, so robots can play it |
| `inside/missions.js` | The days: what is there at the start, what happens when, and the stars |
| `inside/days.js` | What only some days have: a cold that hides, the seats in the gut, alarm cells, no air. `w.acts` are the extra buttons on an organ, `w.jobs` what a cell does there |
| `inside/days2.js`, `missions2.js`, `story2.js`, `extra2.js` | The second week: warmth, bones, sugar stores, kidneys, sleep, and the way home. What fills the picture in place of the body is a day's `board` |
| `inside/extra.js` | How those of the first week look |
| `inside/story.js` | What everybody says, before, after and in between |
| `inside/book.js` | The body book. What it says under `real` has been looked up; keep it true |
| `inside/parts.js`, `view.js`, `scene.js` | How it looks |
| `inside/main.js`, `save.js` | The screen around it, and what she has done |

A new day is an entry in `MISSIONS`, with its lines in `story.js`, something to try in `book.js`, and three upgrades in `NIGHT`. `test/inside.test.mjs` lets robots play every day (those of the second week are in `test/robots2.mjs`). A robot who ignores the lesson of the day has to lose it.

## Tradewind

Buy where it is cheap, sell where it is rare, and get there in between. Coastlines are Natural Earth (public domain), winds and currents are simple formulas in the right places.

| File | What |
| --- | --- |
| `tradewind/world.js` | Harbors, goods, rare things, months. What it says under `fact` has been looked up; keep it true |
| `tradewind/ship.js` | Ships, parts, crew, supplies, in numbers |
| `tradewind/market.js` | Every price follows from the captain's `seed`, the place, the season and the news |
| `tradewind/captain.js` | One captain: buying, storing, hiring, owing, and the books |
| `tradewind/wind.js`, `route.js` | Wind and currents, and the way over the sea, with or without them |
| `tradewind/voyage.js`, `events.js`, `fight.js` | A trip, what happens on it, and the cannons |
| `tradewind/reef.js` | Which Merpal helps with what on the ship. A new pal has to be entered here (the test says so) |
| `js/mail.js` | The gull post: one game leaves something for another one |
| `tradewind/deal.js`, `table.js` | Trading with friends: the rules, and the screen |
| `tradewind/story.js` | The great-aunt, the shark, the pirate, the riddles, the goals |
| `tradewind/scenes.js`, `sea.js`, `chart.js`, `goods.js`, `people.js`, `paper.js` | How it looks |
| `tradewind/land.js`, `far.js` | Made by a tool, not by hand. After moving a harbor, run `node tools/distances.mjs` |

`test/tradewind.test.mjs` checks that everything exists, that no harbor is a machine for money, and lets robots live from trading for a year and a half in every home harbor.

## The Rainbow Pearl

| File | What it holds |
| --- | --- |
| `code/quest.js` | The story and all the puzzles, in order. Edit dialogue and puzzles here. |
| `code/kelp.js` | The Kelp language: reader, step-by-step interpreter, memory, friendly errors |
| `code/types.js` | The type checker, which runs before the program does |
| `code/worlds.js` | Puzzle rules: swimming, dancing, painting, sonar, crab racing, bosses, checking answers |
| `code/views.js` | Drawings for dancing, painting, sonar, racing and duels |
| `code/words.js` | The plain-English meanings of the words in each puzzle's first hint |
| `code/bench.js`, `code/editor.js` | The puzzle screen and the code editor |
| `code/memview.js`, `code/board.js` | Drawings of the memory and the maps |
| `code/main.js` | Story player, map, Kelp book, tide pool |
| `code/progress.js` | Saved progress, kept apart from the typing game's |

In the math and mystery games, the first line of a `task` (or its first sentence) is shown big, and the rest is small print.

To add a puzzle, add an `L(...)` entry to `code/quest.js` with a `solution`. In a `task`, the first line is the goal, lines starting with `1. ` or `- ` are steps, and anything else is small print. Backticks mark code. If the puzzle starts with some variables set, list them in `givens` and say where they came from in `givenBy`; they show up as locked lines above her code. `npm test` then checks that the solution works, that the starting code does not already pass, and that nothing uses an idea before the chapter that teaches it.

## Opaline's Potion Shop and The Detective Agency

Both run on the same story engine.

| File | What it holds |
| --- | --- |
| `js/adventure.js` | The engine: story beats, the puzzle desk, bosses, hints, map, menus, saved progress |
| `js/kit.js` | Shorthand for writing stories, and the random number maker |
| `math/shop.js` | The potion shop's story and every customer |
| `math/kinds.js` | The kinds of math puzzle: pouring, number lines, balances, recipes, coins, multi-step problems and so on |
| `math/frac.js` | Exact fractions |
| `mystery/cases.js` | The eight cases, their clues and their puzzles |
| `mystery/kinds.js` | The kinds of detective work: searching, logic grids, codes, fair tests, spotting a lie and so on |
| `mystery/objects.js` | Drawings of clues and rooms |

Every kind of puzzle has a `solve` that works out the answer from what the player can see. `npm test` uses it to check that each mystery has exactly one answer, and tries each math puzzle with hundreds of different numbers. A level with a `make(r)` gets new numbers each time it is opened.

## The party

Up to four players find each other at home and stay together from game to game. The one who invited the others opens the doors for everybody, and doors that this many cannot go through turn gray (`most` in `js/places.js`). Changing games loads the page again, so everybody reconnects on the other side. They already know each other there, so nobody has to knock.

| File | What it does |
| --- | --- |
| `js/party.js` | The invitation, the knock, coming and going, and traveling together. Every game gets its news through it |
| `js/link.js` | Secret words, connecting the browsers, the list of who is in, and voices |

## The adventure, together

Up to four players, each on their own screen, who can come and go in the middle of a level. One player's browser runs the world. The others show it about a tenth of a second late, and each moves its own mermaid at once. There is no server: the browsers find each other through public meeting points and then talk directly, encrypted, and the host lets each friend in.

| File | What it does |
| --- | --- |
| `action/share.js` | The shared world: what the host tells the others, and what they do with it |
| `action/friends.js` | The adventure's side of the party |
| `action/sim.js` | The rules, including the extra and tougher enemies (`crowd`, `extras`) |
| `test/share.test.mjs` | Plays every level and boss with up to four pretend players over a slow connection |

## The Machine Below

An earthquake has dropped a town of hermit crabs into an old machine. Every room is a puzzle: put parts back, press go, and get the crabs to the door.

| File | What it holds |
| --- | --- |
| `machine/sim.js` | The rules: every part, every crab, and how things fall. Fixed steps and no chance, so the same machine always does the same thing |
| `machine/levels.js` | The rooms. `best` is one way through, for the tests |
| `machine/towns.js` | The rooms from 32 on. From 38 on they are long chains of 5 to 13 parts, some of them bigger (24 by 15), put together from small contraptions that a search has found. `node test/machine.test.mjs far` plays them |
| `machine/art.js` | Drawings of the parts, the crabs and the cave |
| `machine/story.js` | The earthquake and the carvings, as little films (played by `action/film.js`) |
| `machine/main.js` | The workbench: carrying, turning, running |
| `test/machine.test.mjs` | Solves every room, checks that no part of the answer is spare, and that everybody can be saved |

A room is a picture of 20 by 12 squares, a list of `things` that are already there, and a `tray` of parts. No two rooms may be about the same trick.

## The Leaky Submarine

Two to four players each see a part of every puzzle. There is still no server: the browsers connect directly with WebRTC, for the game and for voice. [Trystero](https://github.com/dmotz/trystero) introduces them, using public Nostr relays run by volunteers. If the relays or the players' networks do not cooperate, "Share one computer" works without any connection.

| File | What it holds |
| --- | --- |
| `submarine/voyage.js` | The story and all the puzzles, in order |
| `submarine/kinds.js` | The kinds of two-player puzzle. `a` is the engine room and `b` is the map room |
| `submarine/more.js` | More kinds, each with its own way of telling each other things: noises, drawings, nods, no numbers. No kind may come up twice on the voyage, and the tests check that |
| `submarine/escape.js` | The three rooms of the jail break |
| `submarine/rules.js` | What happens next. No screen and no network, so the tests can play the whole voyage |
| `submarine/share.js` | With three or four players, some share a room. This says what each of them gets of it |
| `submarine/main.js` | Everything on the screen |
| `submarine/art.js` | Doodles, portraits, pipes and levers |
| `vendor/trystero.js` | Trystero 0.27.0, bundled with esbuild from `export { joinRoom, getRelaySockets, defaultRelayUrls } from "trystero"` |

The player who opens the room runs the rules, and sends the whole shared state (a few kilobytes) after each move. Voice goes only to the friend who was let in, only while the microphone is on, and is never recorded. There is no TURN relay, so two players who are both behind strict networks may not be able to connect.

## Shared

| File | What it holds |
| --- | --- |
| `js/hub.js` | The front page |
| `js/boot.js`, `js/shells.js` | Opens a game, and the page layout each one needs |
| `js/ui.js` | Buttons, panels, and the "make your mermaid" screen |

## Fonts

Sansita Swashed and Andika are under the SIL Open Font License. Comic Mono is under the MIT License. See `fonts/`.

## Music

The background music is written by the browser, so there are no audio files. `music/tracks.js` holds the seven tunes as text (one mark per step: a note name starts a note, `-` holds it, `.` is a rest) and which place plays which. `music/synth.js` is the synthesizer, `music/worker.js` runs it in the background, and `js/music.js` plays the result, turns it down when something else needs to be heard, and draws the music button. Keep new tunes in C major or A minor so they fit the notes the typing game plays.

## Keeping progress safe

Browsers sometimes throw away what a site has saved. There are two ways to get it back, both in the settings on the home screen. Whoever has made some progress and has no backup is asked about it at home, at most three times, a week apart (`due` and `remind` in `js/safe.js`). `keep/` is the small form that lets a password manager keep the words.

**A file** (`.save`) holds everything as JSON, mixed with a fixed stream of numbers. That only hides the raw text and protects nothing. Old `.json` files still load. **Friends** can each keep an encrypted copy. Turning that on makes up five words. PBKDF2 turns the words into a number and a key, and AES-GCM encrypts a snapshot of every game with that key. Whenever she is in a party, the snapshot goes to everybody in it over the same direct connection as the game (at most every 90 seconds, and only if something changed). A friend's browser stores it under the number and cannot open it: up to 20 people, with the last three copies of each. To bring it back, type the words while in a party with somebody who has a copy.

The words are never sent anywhere. They carry about 39 bits, slowed down by 600,000 rounds, which is right for sparkly hats and not for real secrets. The lists in `js/words5.js` must stay as they are, or old words stop working.
