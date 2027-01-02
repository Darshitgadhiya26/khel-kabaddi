# Khel Kabaddi

A 3D kabaddi game that runs in the browser, on phones and computers.

**Play it:** https://darshitgadhiya26.github.io/khel-kabaddi/

- Raids with touch, kick, dubki, jump and dodge, plus three advanced touches: running touch, toe touch and frog jump
- Defenders who close up, strike in pairs and learn the moves you repeat
- Player confidence and team chemistry that grow as men play together
- Up to 120 frames a second on 120 Hz screens, with full-screen replays
- Real line rules: step out of court and you are out, and the lobby opens only after a touch
- Seven-a-side matches with a toss, combos, star moves, video reviews, referee cards and a five-raid tie-breaker
- 12 clubs with 12 players each, a captain, substitutions and timeouts. You can also create your own club
- Season with a player auction, play-ins, playoffs and awards. Knockout cup, Endless raid and daily missions
- Team performance: matches, raid, bonus and defence points, times out and super raids for every player in a season or cup
- Club records over all seasons, a coach goal with coins before each season match, tired players and injuries
- Player looks: hair, beard, skin, height and headband for every player
- A village ground with a mud court, next to the city stadiums
- Three defence plans, a corner trap lesson, derby matches and a trophy ceremony
- A progress code to move your save to another phone
- Challenge links and share cards
- 12 city stadiums, four difficulty levels, seven camera angles, English and Hindi commentary

## Run it on your computer

There is nothing to build. Serve the folder with any web server and open the address it prints:

```
python -m http.server 8000
```

Opening `index.html` directly from the disk will not play the commentary and music, because browsers block sound files loaded that way.

## Files

| File | What it does |
|---|---|
| `index.html` | Page, menus and styles |
| `main.js` | Match flow, camera, controls, scoreboard and menus |
| `extra.js` | Toss, reviews, cards, two players, auction, challenge links, share cards and club maker |
| `engine.js` | Match rules, rival players and difficulty |
| `physics.js`, `figure.js`, `motion.js` | Body physics, player models and animation |
| `arena.js` | Stadiums, crowd, screens and fireworks |
| `teams.js`, `career.js`, `crest.js` | Clubs and players, season, coins, rewards and logos |
| `talk.js`, `audio.js`, `lines.js`, `voice.js`, `voice/` | Commentary, sound and music |
| `sdk.js` | CrazyGames bridge. It stays off on this site |
| `lib/three.min.js` | three.js r147 |

Built with plain JavaScript and [three.js](https://threejs.org). See `licenses.txt` for third-party material.
