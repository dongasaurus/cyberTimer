import { css } from 'lit';

// The one shared place for colours, font and corner sizes.
// A theme may only change how the card looks, never what it does or says.

export const THEMES = {
  'home-assistant': { label: 'Home Assistant', wedgeRadius: 78, rimWidth: 0 },
  'subtle-cyberpunk': { label: 'Subtle Cyberpunk', wedgeRadius: 70, rimWidth: 5, cut: true },
  'vibrant-cyberpunk': { label: 'Vibrant Cyberpunk', wedgeRadius: 69, rimWidth: 6, cut: true },
};

export const DEFAULT_THEME = 'home-assistant';

/** The setting that gives each status its own theme. Ready uses "theme". */
export const STATUS_THEMES = {
  running: 'theme_running',
  notice: 'theme_almost_done',
  paused: 'theme_paused',
  done: 'theme_finished',
};

/** The theme for a status. Once started, a status without its own theme looks like "running". */
export const themeFor = (config, phase) =>
  phase === 'ready' ? config.theme : config[STATUS_THEMES[phase]] || config.theme_running || config.theme;

/** The classes that switch the colours and corners below on. */
export const themeClasses = (theme, hass) =>
  [theme, THEMES[theme].cut ? 'cut' : '', hass.themes?.darkMode ? 'dark' : 'light'].join(' ');

export const themeTokens = css`
  /* A timer can sit in a card with another theme. Whatever only some themes set is cleared
     first, so that nothing leaks in from the card. */
  .home-assistant,
  .subtle-cyberpunk,
  .vibrant-cyberpunk {
    --button-radius: initial;
    --control-edge: initial;
    --field-radius: initial;
    --line: initial;
    --primary-edge: initial;
    --primary-text: initial;
    --rim: initial;
    --font: initial;
    --cut-size: initial;
    --button-cut: initial;
  }

  .home-assistant {
    --divider: var(--edge);
    --tile: var(--ha-card-background, var(--card-background-color, #fff));
    --edge: var(--divider-color, #e0e0e0);
    --text: var(--primary-text-color, #212121);
    --muted: var(--secondary-text-color, #727272);
    --run: var(--primary-color, #03a9f4);
    --notice: var(--warning-color, #ffa600);
    --alarm: var(--primary-color, #03a9f4);
    --clock-body: var(--tile);
    --clock-line: var(--alarm);
    --clock-bell: var(--alarm);
    --clock-hand: var(--text);
    --clock-wave: var(--alarm);
    --face: color-mix(in srgb, var(--text) 10%, var(--tile));
    --wedge: var(--accent);
    --hand: var(--text);
    --primary-fill: color-mix(in srgb, var(--run) 22%, var(--tile));
    --value-size: 34px;
    --button-radius: 22px;
    --field-radius: 8px;
  }

  .subtle-cyberpunk {
    --tile: #1c1c1c;
    --edge: #333333;
    --text: #e1e1e1;
    --muted: #9b9b9b;
    --run: #00d9ff;
    --notice: #ffa600;
    --alarm: var(--notice);
    --clock-body: var(--tile); /* a neutral clock: only what rings carries the accent */
    --clock-line: var(--text);
    --clock-bell: var(--alarm);
    --clock-hand: var(--text);
    --clock-wave: var(--alarm);
    --face: #262626;
    --wedge: #5c5c5c; /* neutral: only the thin rim and the hand carry the accent */
    --hand: var(--accent);
    --primary-fill: var(--tile);
    --control-edge: var(--edge);
    --divider: var(--edge);
    --value-size: 34px;
  }
  .subtle-cyberpunk.light {
    --tile: #ffffff;
    --edge: #e0e0e0;
    --text: #212121;
    --muted: #727272;
    --run: #0096b0; /* accents darkened to 3:1 on the dial face */
    --notice: #d56a00;
    --face: #f0f0f0;
    --wedge: #c4c4c4;
  }

  /* Always dark. Bright, but steady: no glow, no flashing. */
  .vibrant-cyberpunk {
    --tile: #160a2b;
    --edge: #ff2bd6;
    --text: #ffffff;
    --muted: #c9b8ee;
    --run: #00e5ff;
    --notice: #ffe600;
    --alarm: #ff2bd6;
    --clock-body: #00e5ff;
    --clock-line: #ff2bd6;
    --clock-bell: #ffe600;
    --clock-hand: #160a2b;
    --clock-wave: #39ff14;
    --face: #2b1650;
    --wedge: var(--accent);
    --hand: #ffffff;
    --rim: #ff2bd6;
    --primary-fill: #ff2bd6;
    --primary-text: #160a2b;
    --primary-edge: #ff2bd6;
    --divider: #4a2a80;
    --control-edge: #8f66d9; /* quieter than the frame, so Start stands out */
    --line: 2px;
    --value-size: 40px;
  }

  .cut {
    --font: 'Chakra Petch', 'Segoe UI', sans-serif;
    --cut-size: 14px;
    --button-cut: 8px;
  }

  /* One accent at a time. Red is never used: running out of time is not an emergency. */
  .ready,
  .running { --accent: var(--run); }
  .notice { --accent: var(--notice); }
  .done { --accent: var(--alarm); }
  .paused { --accent: var(--muted); }
`;

// Top right and bottom left shaved at 45 degrees, with a border that follows the cut.
export const cutCorners = css`
  .cut.tile,
  .cut .field,
  .cut button:not(.plain) {
    --c: var(--cut-size);
    --w: var(--line, 1px);
    position: relative;
    box-sizing: border-box;
    border: var(--w) solid var(--edge);
    border-radius: 0;
    box-shadow: none;
    clip-path: polygon(0 0, calc(100% - var(--c)) 0, 100% var(--c), 100% 100%, var(--c) 100%, 0 calc(100% - var(--c)));
  }
  .cut .field,
  .cut button:not(.plain) { --c: var(--button-cut); }
  .cut .field,
  .cut button { --edge: var(--control-edge); }
  .cut.tile::after,
  .cut .field::after,
  .cut button:not(.plain)::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    --d: calc(100% - (var(--c) - 2 * var(--w)) * 0.7071 - var(--w));
    background:
      linear-gradient(45deg, transparent var(--d), var(--edge) var(--d)),
      linear-gradient(225deg, transparent var(--d), var(--edge) var(--d));
  }
`;
