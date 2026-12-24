# Dum Kabaddi

A 3D kabaddi game that runs in the browser, on phones and computers.

**Play it:** https://darshitgadhiya26.github.io/dum-kabaddi/

- Seven-a-side matches with raids, tackles, star moves, substitutions and timeouts
- 12 clubs with 12 players each, rated on skill, speed, agility and strength
- Season, knockout cup, Endless raid, training, daily missions and a star market
- Four difficulty levels, four camera angles, English and Hindi commentary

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
| `engine.js` | Match rules, rival players and difficulty |
| `physics.js`, `figure.js`, `motion.js` | Body physics, player models and animation |
| `arena.js` | Stadium, crowd, screens and fireworks |
| `teams.js`, `career.js` | Clubs and players, season, coins and rewards |
| `audio.js`, `lines.js`, `voice/` | Sound, commentary and music |
| `sdk.js` | CrazyGames bridge. It stays off on this site |
| `lib/three.min.js` | three.js r147 |

Built with plain JavaScript and [three.js](https://threejs.org). See `licenses.txt` for third-party material.
