# Cyber Timer Card

A calm visual countdown for Home Assistant. A disc shrinks as time passes, so a child can see how much is left without reading a clock.

Built for children who benefit from visual timers, including autistic children:

- No flashing, no sound, no red. "Almost done" is orange, "All done" is a green tick.
- Shows "8 min", not ticking seconds, until the last minute.
- Same words, buttons and layout in every theme. Only the look changes.

## Themes

| Theme | `theme:` value |
| --- | --- |
| Home Assistant (follows your dashboard) | `home-assistant` |
| Subtle Cyberpunk (dark and light) | `subtle-cyberpunk` |
| Vibrant Cyberpunk (always dark) | `vibrant-cyberpunk` |

All colours, the font and the corner sizes live in `src/themes.js`.

## Install

1. In Home Assistant, make a timer: **Settings > Devices & services > Helpers > Timer**.
2. Copy `dist/cyber-timer-card.js` to `/config/www/`.
3. **Settings > Dashboards > Resources > Add**: `/local/cyber-timer-card.js`, type **JavaScript module**.
4. Edit a dashboard, add **Cyber Timer Card**, and pick your timer and theme.

## Options

All of these are in the visual editor.

| Option | Default | What it does |
| --- | --- | --- |
| `entity` | required | The `timer.*` helper to show |
| `theme` | `home-assistant` | See above |
| `name`, `icon` | from the timer | Heading |
| `time_format` | `minutes` | `minutes`, `clock` (7:42) or `none` (picture only) |
| `notice_percent` | `20` | When "Almost done" starts. `0` turns it off |
| `done_text` | `All done` | Words shown at the end |
| `controls` | `true` | `false` hides the buttons |

## Develop

```bash
npm install
npm test
npm run demo   # then open http://localhost:8000/demo/
```

`npm run build` updates `dist/`, which is committed so Home Assistant can use it directly.

## Credits

Inspired by [ha-visual-timer-card](https://github.com/sdunster/ha-visual-timer-card), [visual-countdown](https://github.com/minthemiddle/visual-countdown) and [visualtimer.com](https://visualtimer.com/). No code was copied.
Font: Chakra Petch, SIL Open Font License 1.1, embedded so nothing loads from the internet.
