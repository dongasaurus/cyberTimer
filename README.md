# Cyber Timer Card

A calm visual countdown for Home Assistant. A disc shrinks as time passes, so a child can see how much is left without reading a clock. The card is always horizontal: picture on the left, words and buttons on the right.

One card can hold several timers. Waiting timers are one short line each. A running timer grows to full size, so it stands out.

Built for children who benefit from visual timers, including autistic children:

- No flashing, no sound, no red. "Almost done" is a calm colour change.
- When time is up: "All done", a ringing alarm clock in the circle, and moving bars above and below. A tap anywhere on that timer stops the bars. The clock stays for 5 minutes, or until **Reset** or **Start**.
- If the device is set to reduce motion, the bars stay still.
- Shows "8 min", not ticking seconds, until the last minute.
- Same words, buttons and layout in every theme. Only the look changes.

## Set it on the dashboard

No edit mode needed. Before the countdown begins:

- **Several timers:** tap a timer's time to open it. Only one is open at once.
- **Time:** tap a quick time, tap − or +, or tap the number and type (`0.5` is 30 seconds).
- **Title:** off by default. Tap the pencil to add, change or remove one.

Both are remembered for the Home Assistant login that set them.

## Themes

| Theme | `theme:` value |
| --- | --- |
| Home Assistant (follows your dashboard) | `home-assistant` |
| Subtle Cyberpunk (dark and light) | `subtle-cyberpunk` |
| Vibrant Cyberpunk (always dark) | `vibrant-cyberpunk` |

All colours, the font and the corner sizes live in `src/themes.js`.

## Install

1. In Home Assistant, make one or more timers: **Settings > Devices & services > Helpers > Timer**.
2. Copy `dist/cyber-timer-card.js` to `/config/www/`.
3. **Settings > Dashboards > Resources > Add**: `/local/cyber-timer-card.js`, type **JavaScript module**.
4. Edit a dashboard, add **Cyber Timer Card**, and pick your timers and theme. Drag to reorder them.

## Options

All of these are in the visual editor.

| Option | Default | What it does |
| --- | --- | --- |
| `entities` | required | The `timer.*` helpers to show, in order |
| `theme` | `home-assistant` | See above |
| `presets` | `[5, 10, 15, 30]` | Quick times in minutes. `[]` hides them |
| `show_names` | `false` | `true` uses each timer's name as its title, until one is set on the card |
| `lock_title` | `false` | `true` stops titles being changed on the card |
| `time_format` | `minutes` | `minutes`, `clock` (7:42) or `none` (picture only) |
| `notice_percent` | `20` | When "Almost done" starts. `0` turns it off |
| `done_text` | `All done` | Words shown at the end |
| `display_only` | `false` | `true` hides all buttons |

```yaml
type: custom:cyber-timer-card
theme: subtle-cyberpunk
entities:
  - timer.story
  - timer.bath
```

## Develop

```bash
npm install
npm test
npm run demo   # then open http://localhost:8000/demo/
```

`npm run build` updates `dist/`, which is committed so Home Assistant can use it directly.

## Credits

Inspired by [simple-timer-card](https://github.com/eyalgal/simple-timer-card), [ha-visual-timer-card](https://github.com/sdunster/ha-visual-timer-card), [visual-countdown](https://github.com/minthemiddle/visual-countdown) and [visualtimer.com](https://visualtimer.com/). No code was copied.
Font: Chakra Petch, SIL Open Font License 1.1, embedded so nothing loads from the internet.
