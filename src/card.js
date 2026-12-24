import { LitElement, css, html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { version } from '../package.json';
import { installFont } from './font.js';
import './row.js';
import { DEFAULT_THEME, THEMES, cutCorners, themeClasses, themeTokens } from './themes.js';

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

// The tile and its settings. Each timer inside it is a <cyber-timer-row>.
class CyberTimerCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _open: { state: true },
    _inUse: { state: true },
  };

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
    return {
      schema: [
        { name: 'entities', required: true, selector: { entity: { domain: 'timer', multiple: true, reorder: true } } },
        { name: 'theme', selector: select(Object.entries(THEMES).map(([value, { label }]) => ({ value, label }))) },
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
    };
  }

  setConfig(config) {
    // "entity" is accepted too, for a card with a single timer.
    const listed = [config?.entities?.length ? config.entities : config?.entity].flat().map((item) => item?.entity ?? item);
    if (!listed.every((id) => typeof id === 'string' && id.startsWith('timer.'))) {
      throw new Error('Choose at least one timer (entities that start with "timer.")');
    }
    if (config.theme && !THEMES[config.theme]) {
      throw new Error(`Unknown theme "${config.theme}". Use one of: ${Object.keys(THEMES).join(', ')}`);
    }
    this._config = { ...DEFAULTS, ...config };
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
    this._inUse = true;
    this._stayOpen();
  }

  _stayOpen() {
    if (!this._inUse) return;
    clearTimeout(this._shrinkTimer);
    this._shrinkTimer = setTimeout(() => {
      // Never in the middle of typing a time or title.
      const typing = this.shadowRoot.activeElement?.shadowRoot?.activeElement?.localName === 'input';
      if (typing) this._stayOpen();
      else this._shrink();
    }, OPEN_SECONDS * 1000);
  }

  _shrink() {
    clearTimeout(this._shrinkTimer);
    this._inUse = false;
    this._open = undefined;
  }

  render() {
    if (!this._config || !this.hass) return nothing;
    const several = this._timers.length > 1;
    const compact = this._config.compact && !this._inUse;
    return html`<ha-card
      class="tile ${themeClasses(this._config.theme, this.hass)}"
      @click=${this._tapped} @keydown=${this._stayOpen} @input=${this._stayOpen} @pointermove=${this._stayOpen}
    >
      ${repeat(this._timers, (id) => id, (id) => html`<cyber-timer-row
        .hass=${this.hass} .config=${this._config} .entity=${id}
        .several=${several} .compact=${compact} .open=${this._open === id}
        @setup-toggle=${({ detail }) => (this._open = detail ? id : undefined)}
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
