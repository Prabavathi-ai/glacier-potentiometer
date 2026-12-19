# Glacier Potentiometer

2D HTML5 canvas puzzle: divide voltage between twin motors using crevasse-bridge potentiometers.

## Play online

https://prabavathi-ai.github.io/glacier-potentiometer/

## Run locally

Open the folder in VS Code and use the **Live Server** extension on `index.html`,
or run `npm start`.

## How to play

1. Slide the wiper along the potentiometer to divide the 12V supply between Motor A and Motor B.
2. Hold the wiper inside the green target zone for 1.2 seconds to lock the ratio.
3. On bridge levels, click conveyor blocks to build the bridge. Each block must be the **opposite polarity** of the previous one.
4. Snow cornices shear the wiper sideways and raise ice stress. If stress reaches 100 or the timer runs out, you fall into the crevasse.

## Controls

| Input | Action |
|---|---|
| Mouse drag / `A` `D` / arrows | Slide the wiper |
| `Shift` | Fine control |
| Click a conveyor block | Place it on the bridge (must be opposite polarity) |
| `R` | Instant restart |
| `Enter` | Start / next level / retry |
| `1` to `5` | Jump to a level |
| `M` | Mute / unmute sound |

## Levels

1. Basecamp: single 50/50 split
2. Blue Ice: two uneven ratios
3. Crevasse Crossing: polarity bridge
4. Cornice Wind: one shearing cornice
5. Summit Finale: three ratios, six-block bridge, two cornices

## Features

- Title screen with controls guide
- 5 levels with rising difficulty
- Particle effects, glow and ice cracks
- Ice stress meter with red warning vignette
- Best clear time saved per level (localStorage)
- Level select and mute toggle
- WebAudio sound effects, no asset files needed

## Project structure

```
glacier-potentiometer/
├── index.html
├── style.css
├── package.json
└── src/
    ├── main.js        game loop
    ├── game.js        state, rules, win / lose
    ├── levels.js      level configs
    ├── render.js      all drawing
    ├── input.js       keyboard and pointer
    ├── audio.js       sound effects and mute
    └── particles.js   particle effects
```