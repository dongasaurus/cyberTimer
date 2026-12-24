import { LitElement, css, html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { version } from '../package.json';
import { installFont } from './font.js';
import './row.js';
import { DEFAULT_THEME, STATUS_THEMES, THEMES, cutCorners, themeClasses, themeTokens } from './themes.js';

const DEFAULTS = {
  theme: DEFAULT_THEME,
  presets: [5, 10, 15, 30],
  time_format: 'minutes',
  notice_percent: 20,
  done_text: 'All done',
  // Off unless switched on: the settings form shows an unset switch as off.
  compact: false,
  show_names: false,
  lock_title: false,
  display_only: false,
};

// With "compact" on, how long the card stays open after the last tap or key press.
const OPEN_SECONDS = 10;
// Longer while a time or title is being typed. Not forever: a tablet keeps the box selected
// after its keyboard is put away.
const TYPING_SECONDS = 60;
// A tap elsewhere shrinks the card, but only once that tap has landed. Shrinking at once would
// move the page under the finger, and press the wrong thing.
const TAP_LANDS_MS = 500;

// The tile and its settings. Each timer inside it is a <cyber-timer-row>.
class CyberTimerCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _open: { state: true },
    _inUse: { state: true },
    _themes: { state: true },
  };

  constructor() {
    super();
    this._themes = {}; // the theme each timer has now, by entity
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states ?? {}).find((id) => id.startsWith('timer.'));
    const { theme, presets, time_format, notice_percent, done_text } = DEFAULTS;
    // Written out in full so the settings form shows what a new card really uses.
    return { entities: entity ? [entity] : [], theme, presets: presets.map(String), time_format, notice_percent, done_text };
  }

  // Home Assistant builds the visual editor from this.
  static getConfigForm() {
    const labels = {
      entities: 'Timers',
      theme: 'Theme',
      theme_running: 'While running',
      theme_almost_done: 'Almost done',
      theme_paused: 'Paused',
      theme_finished: 'Finished',
      presets: 'Quick times (minutes)',
      compact: 'Shrink when not in use (tap the card to open it)',
      show_names: 'Use timer names as titles',
      lock_title: 'Lock titles (hides the title pencil on the card)',
      time_format: 'Time shown',
      notice_percent: 'Show "Almost done" for the last (0 turns it off)',
      done_text: 'Text when finished',
      display_only: 'Display only (hides all buttons)',
      version: `Version ${version}`,
    };
    const select = (options) => ({ select: { mode: 'dropdown', options } });
    const themes = select(Object.entries(THEMES).map(([value, { label }]) => ({ value, label })));
    return {
      schema: [
        { name: 'entities', required: true, selector: { entity: { domain: 'timer', multiple: true, reorder: true } } },
        { name: 'theme', selector: themes },
        {
          name: 'status_themes',
          type: 'expandable',
          flatten: true,
          title: 'Change theme with the timer status',
          schema: Object.values(STATUS_THEMES).map((name) => ({ name, selector: themes })),
        },
        {
          name: 'presets',
          selector: { select: { multiple: true, custom_value: true, options: ['1', '2', '5', '10', '15', '20', '30', '45', '60'] } },
        },
        { name: 'compact', selector: { boolean: {} } },
        { name: 'show_names', selector: { boolean: {} } },
        { name: 'lock_title', selector: { boolean: {} } },
        {
          name: 'time_format',
          selector: select([
            { value: 'minutes', label: 'Minutes (8 min)' },
            { value: 'clock', label: 'Clock (7:42)' },
            { value: 'none', label: 'Picture only' },
          ]),
        },
        { name: 'notice_percent', selector: { number: { min: 0, max: 50, step: 5, mode: 'box', unit_of_measurement: '%' } } },
        { name: 'done_text', selector: { text: {} } },
        { name: 'display_only', selector: { boolean: {} } },
        { name: 'version', type: 'constant' }, // plain text, never saved
      ],
      computeLabel: ({ name }) => labels[name],
      computeHelper: ({ name }) => {
        if (name === 'theme_running') return 'Empty: same as the theme above, which is used when ready';
        return name.startsWith('theme_') ? 'Empty: same as while running' : undefined;
      },
    };
  }

  setConfig(config) {
    // "entity" is accepted too, for a card with a single timer.
    const listed = [config?.entities?.length ? config.entities : config?.entity].flat().map((item) => item?.entity ?? item);
    if (!listed.every((id) => typeof id === 'string' && id.startsWith('timer.'))) {
      throw new Error('Choose at least one timer (entities that start with "timer.")');
    }
    for (const theme of [config.theme, ...Object.values(STATUS_THEMES).map((name) => config[name])]) {
      if (theme && !THEMES[theme]) {
        throw new Error(`Unknown theme "${theme}". Use one of: ${Object.keys(THEMES).join(', ')}`);
      }
    }
    this._config = { ...DEFAULTS, ...config, theme: config.theme || DEFAULT_THEME };
    this._timers = [...new Set(listed)];
  }

  getCardSize() {
    const count = this._timers?.length ?? 1;
    return count === 1 && !this._config?.compact ? 4 : 2 * count;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 9, rows: 'auto' };
  }

  connectedCallback() {
    super.connectedCallback();
    installFont(this.ownerDocument);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._shrink();
  }

  _tapped() {
    if (!this._config.compact) return;
    if (!this._inUse) this._watchOutside(true);
    clearTimeout(this._leaveTimer);
    this._inUse = true;
    this._stayOpen();
  }

  get _typingIn() {
    const focused = this.shadowRoot.activeElement?.shadowRoot?.activeElement;
    return focused?.localName === 'input' ? focused : undefined;
  }

  _stayOpen() {
    if (!this._inUse) return;
    clearTimeout(this._shrinkTimer);
    this._shrinkTimer = setTimeout(() => this._shrink(), (this._typingIn ? TYPING_SECONDS : OPEN_SECONDS) * 1000);
  }

  _shrink() {
    clearTimeout(this._shrinkTimer);
    clearTimeout(this._leaveTimer);
    this._watchOutside(false);
    this._inUse = false;
    this._open = undefined;
    this._typingIn?.blur(); // keeps what was typed
  }

  _watchOutside(on) {
    this._outside ??= (event) => {
      const outside = !event.composedPath().includes(this);
      if (event.type === 'pointerdown') this._pressedOutside = outside;
      // Scrolling ends in "pointercancel" instead, so it does not count as a tap.
      else if (outside && this._pressedOutside) {
        clearTimeout(this._leaveTimer);
        this._leaveTimer = setTimeout(() => this._shrink(), TAP_LANDS_MS);
      }
    };
    for (const type of ['pointerdown', 'pointerup']) {
      window[on ? 'addEventListener' : 'removeEventListener'](type, this._outside, true);
    }
  }

  // The frame wears the timers' theme if they all agree. If not, it keeps the main theme, and
  // each timer that differs gets a frame of its own.
  get _frame() {
    const [first, ...others] = this._timers.map((id) => this._themes[id] ?? this._config.theme);
    return others.every((theme) => theme === first) ? first : this._config.theme;
  }

  render() {
    if (!this._config || !this.hass) return nothing;
    const several = this._timers.length > 1;
    const compact = this._config.compact && !this._inUse;
    const frame = this._frame;
    return html`<ha-card
      class="tile ${themeClasses(frame, this.hass)}"
      @click=${this._tapped} @keydown=${this._stayOpen} @input=${this._stayOpen}
      @focusin=${this._stayOpen} @focusout=${this._stayOpen}
    >
      ${repeat(this._timers, (id) => id, (id) => html`<cyber-timer-row
        .hass=${this.hass} .config=${this._config} .entity=${id}
        .several=${several} .compact=${compact} .open=${this._open === id} .frame=${frame}
        @setup-toggle=${({ detail }) => (this._open = detail ? id : undefined)}
        @theme-change=${({ detail }) => (this._themes = { ...this._themes, [id]: detail })}
      ></cyber-timer-row>`)}
    </ha-card>`;
  }

  static styles = [
    themeTokens,
    cutCorners,
    css`
      :host { display: block; }
      ha-card {
        display: block;
        position: relative;
        padding: 0;
        background: var(--tile);
      }
      .home-assistant { overflow: hidden; } /* keeps the bars inside the rounded corners */
      cyber-timer-row + cyber-timer-row { border-top: 1px solid var(--divider); }
    `,
  ];
}

if (!customElements.get('cyber-timer-card')) {
  customElements.define('cyber-timer-card', CyberTimerCard);
  console.info(`Cyber Timer Card ${version}`);
  (window.customCards ??= []).push({
    type: 'cyber-timer-card',
    name: 'Cyber Timer Card',
    description: 'Calm visual countdowns for one or more timer helpers, with plain and cyberpunk themes.',
    preview: true,
  });
}
