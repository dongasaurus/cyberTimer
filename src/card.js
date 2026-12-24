import { LitElement, css, html, nothing, svg } from 'lit';
import { live } from 'lit/directives/live.js';
import { installFont } from './font.js';
import { saveSettings, watchSettings } from './settings.js';
import { DEFAULT_THEME, THEMES, cutCorners, themeTokens } from './themes.js';
import {
  MAX_MINUTES, clampMinutes, dialMarks, formatTime, minutesText, parseDuration,
  parsePresets, remainingSeconds, stepSeconds, toDuration,
} from './time.js';

const DEFAULTS = {
  theme: DEFAULT_THEME,
  presets: [5, 10, 15, 30],
  time_format: 'minutes',
  notice_percent: 20,
  done_text: 'All done',
  // Off unless switched on: the settings form shows an unset switch as off.
  lock_title: false,
  display_only: false,
};

const PHASE_LABEL = {
  ready: 'Ready',
  running: 'Time left',
  notice: 'Almost done',
  paused: 'Paused',
  done: '',
};

const ICONS = {
  minus: svg`<path d="M5 12h14" />`,
  plus: svg`<path d="M5 12h14M12 5v14" />`,
  pencil: svg`<path d="M4 20l1-4L16 5l3 3L8 19zM13.5 7.5l3 3" />`,
};
const drawn = (name) => html`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

class CyberTimerCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _now: { state: true },
    _finished: { state: true },
    _saved: { state: true },
    _editingTitle: { state: true },
  };

  constructor() {
    super();
    this._saved = {};
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states ?? {}).find((id) => id.startsWith('timer.'));
    const { theme, presets, time_format, notice_percent, done_text } = DEFAULTS;
    // Written out in full so the settings form shows what a new card really uses.
    return { entity: entity ?? '', theme, presets: presets.map(String), time_format, notice_percent, done_text };
  }

  // Home Assistant builds the visual editor from this.
  static getConfigForm() {
    const labels = {
      entity: 'Timer',
      theme: 'Theme',
      presets: 'Quick times (minutes)',
      name: 'Title (optional)',
      icon: 'Icon (shown with a title)',
      lock_title: 'Lock the title (hides the pencil on the card)',
      time_format: 'Time shown',
      notice_percent: 'Show "Almost done" for the last (0 turns it off)',
      done_text: 'Text when finished',
      display_only: 'Display only (hides all buttons)',
    };
    const select = (options) => ({ select: { mode: 'dropdown', options } });
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: { domain: 'timer' } } },
        { name: 'theme', selector: select(Object.entries(THEMES).map(([value, { label }]) => ({ value, label }))) },
        {
          name: 'presets',
          selector: { select: { multiple: true, custom_value: true, options: ['1', '2', '5', '10', '15', '20', '30', '45', '60'] } },
        },
        { name: 'name', selector: { text: {} } },
        { name: 'icon', selector: { icon: {} } },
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
      this._saved = {};
    }
    this._config = { ...DEFAULTS, ...config };
    this._presets = parsePresets(this._config.presets);
  }

  getCardSize() {
    return 4;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 9, rows: 'auto' };
  }

  connectedCallback() {
    super.connectedCallback();
    installFont(this.ownerDocument);
    this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._stopTicking();
    if (this._saveTimer) this._save();
    this._watch();
  }

  get _timer() {
    return this.hass?.states[this._config?.entity];
  }

  // Follow the saved time and title for as long as the card is on screen.
  _watch() {
    const entity = this.isConnected && this.hass?.connection ? this._config?.entity : undefined;
    if (entity === this._watching) return;
    this._watching = entity;
    this._unwatch?.then((stop) => stop()).catch(() => {});
    this._unwatch = entity && watchSettings(this.hass, entity, (saved) => {
      if (this._watching === entity && !this._saveTimer) this._saved = saved;
    });
  }

  // Show a change at once, but save only when the tapping stops.
  _set(change) {
    this._saved = { ...this._saved, ...change };
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => this._save(), 400);
  }

  _save() {
    clearTimeout(this._saveTimer);
    this._saveTimer = undefined;
    saveSettings(this.hass, this._config.entity, this._saved).catch((error) => {
      console.warn('Cyber Timer Card could not save the time and title:', error);
    });
  }

  willUpdate() {
    this._now = Date.now();
    this._watch();
    const timer = this._timer;
    if (timer?.state !== 'idle') this._editingTitle = false;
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

  get _chosen() {
    return this._saved.seconds ?? parseDuration(this._timer.attributes.duration);
  }

  _call(service) {
    this._finished = false;
    if (service === 'cancel' && this._timer.state === 'idle') return; // just clears "All done"
    const data = { entity_id: this._config.entity };
    // Resuming must not send a time, or the countdown would begin again.
    if (service === 'start' && this._timer.state === 'idle') data.duration = toDuration(this._chosen);
    this.hass.callService('timer', service, data);
  }

  render() {
    if (!this._config || !this.hass) return nothing;
    const { theme, entity, time_format: format, done_text: doneText, display_only: displayOnly } = this._config;
    const look = THEMES[theme];
    const shell = [theme, look.cut ? 'cut' : '', this.hass.themes?.darkMode ? 'dark' : 'light'].join(' ');

    const timer = this._timer;
    if (!timer || timer.state === 'unavailable') {
      return html`<ha-card class="${shell} ready">
        <p class="missing">${timer ? 'Timer unavailable' : 'Timer not found'}: ${entity}</p>
      </ha-card>`;
    }

    const idle = timer.state === 'idle';
    const duration = idle ? this._chosen : parseDuration(timer.attributes.duration);
    const remaining = idle ? duration : remainingSeconds(timer, this._now);
    const progress = duration ? Math.min(1, remaining / duration) : 0;
    const phase = this._phase(timer, progress);
    const time = formatTime(remaining, format);
    const value = phase === 'done' ? doneText : format === 'none' ? '' : time;
    const spoken = phase === 'done' ? doneText : `${PHASE_LABEL[phase]}, ${formatTime(remaining, 'minutes')}`;
    const settingUp = phase === 'ready' && !displayOnly;

    return html`<ha-card class="${shell} ${phase}">
      <i class="dash top"></i><i class="dash bottom"></i>
      <div class="layout">
        ${this._dial(look, duration, phase === 'done' ? 0 : progress, phase, spoken)}
        <div class="side">
          ${this._header(settingUp)}
          ${settingUp
            ? this._timeSetter(duration)
            : html`<div class="readout">
                <span class="label">${PHASE_LABEL[phase]}</span>
                <span class="value">${this._digits(value, format, phase)}</span>
              </div>`}
          ${displayOnly ? nothing : this._controls(timer.state, phase)}
        </div>
      </div>
      <p class="sr" aria-live="polite">${phase === 'done' ? doneText : PHASE_LABEL[phase]}</p>
    </ha-card>`;
  }

  // No title unless someone adds one, here or in the card settings.
  _header(settingUp) {
    const title = this._saved.title ?? this._config.name ?? '';
    const icon = this._config.icon ?? this._timer.attributes.icon;
    if (settingUp && this._editingTitle) {
      return html`<div class="field title-field">
        <input
          type="text" maxlength="40" placeholder="Title (optional)" aria-label="Title" .value=${title}
          @keydown=${this._titleKey} @blur=${this._titleDone}
        />
      </div>`;
    }
    if (!title && !settingUp) return nothing;
    return html`<header>
      ${title && icon ? html`<ha-icon .icon=${icon}></ha-icon>` : nothing}
      ${title ? html`<h2>${title}</h2>` : html`<span class="label">${PHASE_LABEL.ready}</span>`}
      ${settingUp && !this._config.lock_title
        ? html`<button class="plain" aria-label=${title ? 'Change title' : 'Add a title'} @click=${this._editTitle}>
            ${drawn('pencil')}
          </button>`
        : nothing}
    </header>`;
  }

  async _editTitle() {
    this._editingTitle = true;
    await this.updateComplete;
    this.renderRoot.querySelector('.title-field input')?.select();
  }

  _titleKey(event) {
    if (event.key === 'Escape') this._editingTitle = false;
    if (event.key === 'Enter') event.target.blur();
  }

  _titleDone(event) {
    if (!this._editingTitle) return; // cancelled with Escape
    this._editingTitle = false;
    this._set({ title: event.target.value.trim() });
  }

  _timeSetter(seconds) {
    const text = minutesText(seconds);
    const setTo = (next) => this._set({ seconds: next });
    return html`<div class="stepper">
        <button aria-label="One minute less" ?disabled=${seconds <= 60} @click=${() => setTo(stepSeconds(seconds, -1))}>
          ${drawn('minus')}
        </button>
        <label class=${text.length > 3 ? 'field long' : 'field'}>
          <input
            type="number" inputmode="decimal" step="any" min="0.1" max=${MAX_MINUTES} aria-label="Minutes"
            .value=${live(text)}
            @focus=${(e) => e.target.select()}
            @keydown=${(e) => e.key === 'Enter' && e.target.blur()}
            @change=${this._typedMinutes}
          />
          min
        </label>
        <button aria-label="One minute more" ?disabled=${seconds >= MAX_MINUTES * 60} @click=${() => setTo(stepSeconds(seconds, 1))}>
          ${drawn('plus')}
        </button>
      </div>
      ${this._presets.length
        ? html`<div class="presets" role="group" aria-label="Quick times">
            ${this._presets.map((minutes) => html`<button
              aria-label="${minutes} minutes" aria-pressed=${String(minutes * 60 === seconds)}
              @click=${() => setTo(minutes * 60)}
            >${minutes}</button>`)}
          </div>`
        : nothing}`;
  }

  _typedMinutes({ target }) {
    const minutes = target.valueAsNumber;
    if (minutes > 0) this._set({ seconds: Math.round(clampMinutes(minutes) * 60) });
    this.requestUpdate(); // puts the last good time back if the entry made no sense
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
          <text x=${100 + 89 * Math.sin(a)} y=${100 - 89 * Math.cos(a)}>${label}</text>`;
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
      ${phase === 'ready' ? nothing : html`<button @click=${() => this._call('cancel')}>Reset</button>`}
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
      /* Always side by side: picture on the left, words and buttons on the right. */
      .layout {
        display: grid;
        grid-template-columns: clamp(96px, 42cqi, 230px) minmax(0, 1fr);
        gap: 14px;
        align-items: center;
      }
      .side {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
        align-content: center;
        min-height: 184px; /* the tallest stage, so the card never changes height */
      }
      header {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 32px;
      }
      header > :nth-last-child(2) { flex: 1; }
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
        font-size: 15px; /* in dial units, about 11px on a phone */
        text-anchor: middle;
        dominant-baseline: central;
      }
      .ready .wedge,
      .ready .rim { opacity: 0.45; }

      .readout { display: grid; }
      .label {
        min-height: 20px;
        font-size: 14px;
        line-height: 20px;
        color: var(--muted);
      }
      .value {
        min-height: 1.2em;
        font-size: min(var(--value-size), 11cqi);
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

      .stepper,
      .presets,
      .controls {
        display: flex;
        gap: 6px;
      }
      .presets { flex-wrap: wrap; }
      button {
        flex: 1;
        min-height: 44px;
        padding: 0 6px;
        font: inherit;
        font-size: 16px;
        color: var(--text);
        background: var(--tile);
        border: 1px solid var(--edge);
        border-radius: var(--button-radius);
        cursor: pointer;
      }
      .stepper button { flex: 0 0 44px; }
      .presets button {
        min-width: 32px;
        min-height: 40px;
        font-size: 15px;
      }
      .cut .presets [aria-pressed='true'],
      .presets [aria-pressed='true'] {
        --edge: var(--accent);
        border-color: var(--accent);
        font-weight: 700;
      }
      .plain {
        flex: none;
        width: 32px;
        min-height: 32px;
        padding: 0;
        color: var(--muted);
        background: none;
        border: 0;
      }
      .plain:focus-visible { outline-offset: -2px; }
      .icon {
        display: block;
        width: 20px;
        margin: auto;
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
      }

      .field {
        display: flex;
        flex: 1;
        align-items: baseline;
        justify-content: center;
        gap: 4px;
        box-sizing: border-box;
        min-width: 0;
        height: 44px;
        padding: 0 4px;
        font-size: 14px;
        line-height: 40px;
        color: var(--muted);
        border: 1px solid var(--edge);
        border-radius: var(--field-radius);
      }
      .field:focus-within {
        outline: 2px solid var(--text);
        outline-offset: -5px;
      }
      input {
        width: 2.4em;
        min-width: 0;
        padding: 0;
        font: inherit;
        font-size: 20px;
        font-weight: 700;
        text-align: center;
        color: var(--text);
        background: none;
        border: 0;
        outline: none;
        appearance: textfield;
      }
      input::-webkit-inner-spin-button { appearance: none; }
      @supports (field-sizing: content) {
        .stepper input { width: auto; field-sizing: content; }
      }
      .title-field { height: 32px; line-height: 28px; padding: 0 10px; }
      .title-field input {
        width: 100%;
        font-size: 16px;
        text-align: start;
      }
      .title-field input::placeholder { color: var(--muted); font-weight: 500; opacity: 1; }
      .primary {
        font-weight: 700;
        color: var(--primary-text, var(--text));
        background: var(--primary-fill);
      }
      .cut .primary { --edge: var(--primary-edge, var(--accent)); }
      .home-assistant .primary { border-color: transparent; }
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

      /* Phones: make room so a time such as 120 is never cut off. */
      @container (max-width: 439px) {
        .stepper button { flex-basis: 40px; }
        .stepper .field { gap: 2px; padding: 0; font-size: 12px; }
        .stepper input { font-size: 18px; }
        .stepper .long input { font-size: 15px; }
      }
      @container (max-width: 345px) {
        .layout {
          grid-template-columns: 34cqi minmax(0, 1fr);
          gap: 10px;
        }
        .stepper button { flex-basis: 34px; }
        .presets button { min-width: 28px; padding: 0; }
        .controls button { font-size: 15px; padding: 0 2px; }
      }
      @container (min-width: 440px) {
        .layout { gap: 24px; }
        .stepper,
        .presets,
        .controls { gap: 8px; }
        .dial text { font-size: 12px; }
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
