import { LitElement, css, html, nothing, svg } from 'lit';
import { installFont } from './font.js';
import { DEFAULT_THEME, THEMES, cutCorners, themeTokens } from './themes.js';
import { dialMarks, formatTime, parseDuration, remainingSeconds } from './time.js';

const DEFAULTS = {
  theme: DEFAULT_THEME,
  time_format: 'minutes',
  notice_percent: 20,
  done_text: 'All done',
  controls: true,
};

const PHASE_LABEL = {
  ready: 'Ready',
  running: 'Time left',
  notice: 'Almost done',
  paused: 'Paused',
  done: '',
};

const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

class CyberTimerCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _now: { state: true },
    _finished: { state: true },
  };

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states ?? {}).find((id) => id.startsWith('timer.'));
    return { entity: entity ?? '', theme: DEFAULT_THEME };
  }

  // Home Assistant builds the visual editor from this.
  static getConfigForm() {
    const labels = {
      entity: 'Timer',
      name: 'Name',
      icon: 'Icon',
      theme: 'Theme',
      time_format: 'Time shown',
      notice_percent: 'Show "Almost done" for the last (0 turns it off)',
      done_text: 'Text when finished',
      controls: 'Show buttons',
    };
    const select = (options) => ({ select: { mode: 'dropdown', options } });
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: { domain: 'timer' } } },
        { name: 'theme', selector: select(Object.entries(THEMES).map(([value, { label }]) => ({ value, label }))) },
        { name: 'name', selector: { text: {} } },
        { name: 'icon', selector: { icon: {} } },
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
        { name: 'controls', selector: { boolean: {} } },
      ],
      computeLabel: ({ name }) => labels[name],
    };
  }

  setConfig(config) {
    if (!config?.entity?.startsWith('timer.')) throw new Error('Choose a timer (an entity that starts with "timer.")');
    if (config.theme && !THEMES[config.theme]) {
      throw new Error(`Unknown theme "${config.theme}". Use one of: ${Object.keys(THEMES).join(', ')}`);
    }
    if (config.entity !== this._config?.entity) {
      this._previous = undefined;
      this._finished = false;
    }
    this._config = { ...DEFAULTS, ...config };
  }

  getCardSize() {
    return 7;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: 'auto' };
  }

  connectedCallback() {
    super.connectedCallback();
    installFont(this.ownerDocument);
    this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._stopTicking();
  }

  get _timer() {
    return this.hass?.states[this._config?.entity];
  }

  willUpdate() {
    this._now = Date.now();
    const timer = this._timer;
    if (!timer || timer === this._previous) return;
    const before = this._previous;
    if (timer.state !== 'idle') {
      this._finished = false;
    } else if (before?.state === 'active') {
      // Reset and finished both end as "idle". Only the clock tells them apart.
      this._finished = remainingSeconds(before, this._now) < 1.5;
    }
    this._previous = timer;
  }

  updated() {
    if (this._timer?.state === 'active' && this.isConnected) this._startTicking();
    else this._stopTicking();
  }

  _startTicking() {
    if (this._interval) return;
    this._interval = setInterval(() => (this._now = Date.now()), reducedMotion?.matches ? 1000 : 250);
  }

  _stopTicking() {
    clearInterval(this._interval);
    this._interval = undefined;
  }

  _phase(timer, progress) {
    if (timer.state === 'paused') return 'paused';
    if (timer.state === 'active') {
      if (progress <= 0) return 'done';
      return progress * 100 <= this._config.notice_percent ? 'notice' : 'running';
    }
    return this._finished ? 'done' : 'ready';
  }

  _call(service) {
    this._finished = false;
    if (service === 'cancel' && this._timer.state === 'idle') return; // just clears "All done"
    this.hass.callService('timer', service, { entity_id: this._config.entity });
  }

  render() {
    if (!this._config || !this.hass) return nothing;
    const { theme, entity, name, icon, time_format: format, done_text: doneText, controls } = this._config;
    const look = THEMES[theme];
    const shell = [theme, look.cut ? 'cut' : '', this.hass.themes?.darkMode ? 'dark' : 'light'].join(' ');

    const timer = this._timer;
    if (!timer || timer.state === 'unavailable') {
      return html`<ha-card class="${shell} ready">
        <p class="missing">${timer ? 'Timer unavailable' : 'Timer not found'}: ${entity}</p>
      </ha-card>`;
    }

    const duration = parseDuration(timer.attributes.duration);
    const remaining = remainingSeconds(timer, this._now);
    const progress = duration ? Math.min(1, remaining / duration) : 0;
    const phase = this._phase(timer, progress);
    const time = formatTime(remaining, format);
    const value = phase === 'done' ? doneText : format === 'none' ? '' : time;
    const spoken = phase === 'done' ? doneText : `${PHASE_LABEL[phase]}, ${formatTime(remaining, 'minutes')}`;

    return html`<ha-card class="${shell} ${phase}">
      <i class="dash top"></i><i class="dash bottom"></i>
      <div class="layout">
        <header>
          <ha-icon .icon=${icon ?? timer.attributes.icon ?? 'mdi:timer-outline'}></ha-icon>
          <h2>${name ?? timer.attributes.friendly_name ?? entity}</h2>
        </header>
        ${this._dial(look, duration, phase === 'done' ? 0 : progress, phase, spoken)}
        <div class="readout">
          <span class="label">${PHASE_LABEL[phase]}</span>
          <span class="value">${this._digits(value, format, phase)}</span>
        </div>
        ${controls ? this._controls(timer.state, phase) : nothing}
      </div>
      <p class="sr" aria-live="polite">${phase === 'done' ? doneText : PHASE_LABEL[phase]}</p>
    </ha-card>`;
  }

  // Chakra Petch digits differ in width, so a ticking clock needs fixed cells to stay still.
  _digits(value, format, phase) {
    if (format !== 'clock' || phase === 'done') return value;
    return [...value].map((c) => html`<span class=${c === ':' ? 'colon' : 'digit'}>${c}</span>`);
  }

  _dial({ wedgeRadius, rimWidth }, duration, progress, phase, spoken) {
    const dash = `${(progress * 100).toFixed(3)} 100`;
    const rimRadius = 78 - rimWidth / 2;
    return html`<svg class="dial" viewBox="0 0 200 200" role="img" aria-label=${spoken}>
      <circle class="face" cx="100" cy="100" r=${wedgeRadius} />
      <circle
        class="wedge" cx="100" cy="100" r=${wedgeRadius / 2} stroke-width=${wedgeRadius}
        pathLength="100" stroke-dasharray=${dash} transform="rotate(-90 100 100)"
      />
      ${rimWidth
        ? svg`<circle class="rim-track" cx="100" cy="100" r=${rimRadius} stroke-width=${rimWidth} />
            <circle class="rim" cx="100" cy="100" r=${rimRadius} stroke-width=${rimWidth}
              pathLength="100" stroke-dasharray=${dash} transform="rotate(-90 100 100)" />`
        : nothing}
      ${dialMarks(duration).map(({ angle, major, label }) => {
        const a = (angle * Math.PI) / 180;
        return svg`<line class=${major ? 'mark major' : 'mark'} x1="100" y1="21" x2="100" y2=${major ? 30 : 27.5}
            transform="rotate(${angle} 100 100)" />
          <text x=${100 + 90 * Math.sin(a)} y=${100 - 90 * Math.cos(a)}>${label}</text>`;
      })}
      ${progress > 0 && progress < 1
        ? svg`<line class="hand" x1="100" y1="100" x2="100" y2=${100 - wedgeRadius}
            style="transform: rotate(${progress * 360}deg)" />`
        : nothing}
      ${phase === 'done' ? svg`<path class="tick" d="M64 102 L90 128 L138 76" />` : nothing}
    </svg>`;
  }

  _controls(state, phase) {
    const main = state === 'active' ? ['Pause', 'pause'] : [state === 'paused' ? 'Resume' : 'Start', 'start'];
    return html`<div class="controls">
      <button class="primary" @click=${() => this._call(main[1])}>${main[0]}</button>
      <button ?disabled=${phase === 'ready'} @click=${() => this._call('cancel')}>Reset</button>
    </div>`;
  }

  static styles = [
    themeTokens,
    cutCorners,
    css`
      :host {
        display: block;
        container-type: inline-size;
      }
      ha-card {
        display: block;
        position: relative;
        padding: 16px;
        color: var(--text);
        background: var(--tile);
        font-family: var(--font, inherit);
        font-weight: 500;
      }
      .layout {
        display: grid;
        gap: 12px;
        justify-items: center;
      }
      header {
        display: flex;
        align-items: center;
        gap: 10px;
        justify-self: stretch;
      }
      ha-icon {
        flex: none;
        color: var(--accent);
      }
      h2 {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        line-height: 1.3;
        overflow-wrap: anywhere;
      }

      .dial {
        display: block;
        width: 100%;
        max-width: 320px;
      }
      .dial circle { fill: none; }
      .dial .face { fill: var(--face); }
      .wedge { stroke: var(--wedge); }
      .rim { stroke: var(--rim, var(--accent)); }
      .rim-track { stroke: var(--face); }
      .mark {
        stroke: var(--tile);
        stroke-width: 0.8;
      }
      .mark.major { stroke-width: 1.8; }
      .hand {
        stroke: var(--hand);
        stroke-width: 2;
        transform-origin: 100px 100px;
      }
      .tick {
        fill: none;
        stroke: var(--accent);
        stroke-width: 12;
      }
      .dial text {
        fill: var(--muted);
        font-size: 10px;
        text-anchor: middle;
        dominant-baseline: central;
      }
      .ready .wedge,
      .ready .rim { opacity: 0.45; }

      .readout {
        display: grid;
        justify-items: center;
        text-align: center;
      }
      .label {
        min-height: 20px;
        font-size: 14px;
        line-height: 20px;
        color: var(--muted);
      }
      .value {
        min-height: 1.2em;
        font-size: var(--value-size);
        font-weight: 700;
        line-height: 1.2;
      }
      .digit,
      .colon {
        display: inline-block;
        width: 0.66em;
        text-align: center;
      }
      .colon { width: 0.3em; }

      .controls {
        display: flex;
        gap: 8px;
        width: 100%;
        max-width: 320px;
      }
      button {
        flex: 1;
        min-height: 44px;
        padding: 0 16px;
        font: inherit;
        font-size: 16px;
        color: var(--text);
        background: var(--tile);
        border: 1px solid var(--edge);
        border-radius: var(--button-radius);
        cursor: pointer;
      }
      .primary {
        font-weight: 700;
        color: var(--primary-text, var(--text));
        background: var(--primary-fill);
      }
      .cut .primary { --edge: var(--accent); }
      .home-assistant .primary { border-color: transparent; }
      .vibrant-cyberpunk .primary { --edge: #ff2bd6; }
      button:disabled {
        opacity: 0.45;
        cursor: default;
      }
      /* Inside the edge, because clip-path would cut off an outer ring. */
      button:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: -6px;
      }

      /* Steady stripes, for the "Almost done" notice in the vibrant theme only. */
      .dash { display: none; }
      .vibrant-cyberpunk.notice .dash {
        display: block;
        position: absolute;
        left: 0;
        right: 0;
        height: 6px;
        background: repeating-linear-gradient(-45deg, var(--accent) 0 8px, transparent 8px 16px);
      }
      .dash.top { top: 0; }
      .dash.bottom { bottom: 0; }

      .missing {
        margin: 0;
        color: var(--muted);
      }
      .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: 0;
        overflow: hidden;
        clip-path: inset(50%);
      }

      @media (prefers-reduced-motion: no-preference) {
        .wedge,
        .rim {
          transition: stroke-dasharray 0.25s linear, stroke 0.6s ease;
        }
        .hand { transition: transform 0.25s linear; }
      }

      @container (min-width: 460px) {
        .layout {
          grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
          grid-template-rows: auto 1fr auto;
          column-gap: 24px;
        }
        .dial { grid-column: 1; grid-row: 1 / -1; align-self: center; }
        header { grid-column: 2; }
        .readout { grid-column: 2; align-self: center; justify-self: start; justify-items: start; text-align: start; }
        .controls { grid-column: 2; }
      }
    `,
  ];
}

if (!customElements.get('cyber-timer-card')) {
  customElements.define('cyber-timer-card', CyberTimerCard);
  (window.customCards ??= []).push({
    type: 'cyber-timer-card',
    name: 'Cyber Timer Card',
    description: 'A calm visual countdown for a timer helper, with plain and cyberpunk themes.',
    preview: true,
  });
}
