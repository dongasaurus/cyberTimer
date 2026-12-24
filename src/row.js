import { LitElement, css, html, nothing, svg } from 'lit';
import { live } from 'lit/directives/live.js';
import { alarmIcon } from './alarm-icon.js';
import { stateBefore } from './history.js';
import { saveSettings, watchSettings } from './settings.js';
import { THEMES, cutCorners, themeClasses, themeFor, themeTokens } from './themes.js';
import {
  ALARM_SECONDS, MAX_MINUTES, clampMinutes, dialMarks, finishTime, formatSetTime, formatTime, minutesText, parseDuration,
  parsePresets, remainingSeconds, stepSeconds, toDuration,
} from './time.js';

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
  close: svg`<path d="M6 15l6-6 6 6" />`,
};
const drawn = (name) => html`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

/**
 * One timer. Alone in a card it always shows everything. Among several, a waiting timer is one
 * short line until it is opened to set the time, and grows to full size when it runs.
 * When the card is compact, every timer is a small disc and its words, without buttons.
 */
class CyberTimerRow extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { attribute: false },
    entity: { attribute: false },
    several: { attribute: false },
    compact: { attribute: false },
    frame: { attribute: false }, // the theme of the card around it
    open: { attribute: false },
    _now: { state: true },
    _saved: { state: true },
    _editingTitle: { state: true },
  };

  constructor() {
    super();
    this._saved = {};
  }

  connectedCallback() {
    super.connectedCallback();
    this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._stopTicking();
    clearTimeout(this._alarmEnd);
    if (this._saveTimer) this._save();
    this._watch();
  }

  get _timer() {
    return this.hass?.states[this.entity];
  }

  // Follow the saved time and title for as long as the card is on screen.
  _watch() {
    const entity = this.isConnected && this.hass?.connection ? this.entity : undefined;
    if (entity === this._watching) return;
    this._watching = entity;
    this._unwatch?.then((stop) => stop()).catch(() => {});
    this._unwatch = entity && watchSettings(this.hass, entity, (saved) => {
      if (this._watching !== entity) return;
      this._loaded = true;
      if (!this._saveTimer) this._saved = saved;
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
    saveSettings(this.hass, this.entity, this._saved).catch((error) => {
      console.warn('Cyber Timer Card could not save the time and title:', error);
    });
  }

  _toggle(open) {
    this.dispatchEvent(new CustomEvent('setup-toggle', { detail: open }));
  }

  willUpdate() {
    this._now = Date.now();
    this._hadFocus = Boolean(this.shadowRoot?.activeElement);
    this._watch();
    const timer = this._timer;
    if (timer?.state !== 'idle') this._editingTitle = false;
    if (!timer || timer === this._previous) return;
    const before = this._previous;
    this._previous = timer;
    if (before?.state === 'idle' && timer.state === 'idle' && before.last_changed === timer.last_changed) return;
    const at = timer.state === 'idle' ? finishTime(timer, before, this._now) : undefined;
    if (at && before?.state !== 'active') this._confirmFinish(timer, at);
    else this._finishedAt = at;
  }

  // The card did not see this timer run out: the page was closed or asleep. Editing a timer
  // or restarting Home Assistant looks the same, so ask the history before ringing.
  async _confirmFinish(timer, at) {
    if (this._now - at >= ALARM_SECONDS * 1000) return;
    const was = await stateBefore(this.hass, this.entity, at);
    const ranOut = was ? was === 'active' || was === 'paused' : !timer.attributes.restore;
    if (!ranOut || this._previous !== timer) return;
    this._finishedAt = at;
    this.requestUpdate();
  }

  updated() {
    // When the button in use goes away, keep keyboard users in this timer.
    if (this._hadFocus && !this.shadowRoot.activeElement) {
      this.renderRoot.querySelector('.expand, header button, .open, .primary')?.focus({ preventScroll: true });
    }
    if (this.open && this._timer && this._timer.state !== 'idle') this._toggle(false);
    if (this._theme !== this._shownTheme) {
      this._shownTheme = this._theme;
      this.dispatchEvent(new CustomEvent('theme-change', { detail: this._theme }));
    }
    if (this._timer?.state === 'active' && this.isConnected) this._startTicking();
    else this._stopTicking();
    clearTimeout(this._alarmEnd);
    if (this._justFinished && this.isConnected) {
      this._alarmEnd = setTimeout(() => this.requestUpdate(), this._finishedAt + ALARM_SECONDS * 1000 - Date.now());
    }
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
      return progress * 100 <= this.config.notice_percent ? 'notice' : 'running';
    }
    return this._justFinished ? 'done' : 'ready';
  }

  // For five minutes, unless someone presses Reset. Waits for what is saved, so that
  // an alarm already dealt with does not flash up when the page is loaded again.
  get _justFinished() {
    const at = this._finishedAt;
    return Boolean(at && this._loaded) && this._saved.clearedAt !== at && this._now - at < ALARM_SECONDS * 1000;
  }

  // Any tap on the timer stops the bars. The ringing clock stays for its five minutes.
  _touched() {
    if (this._justFinished && this._saved.quietAt !== this._finishedAt) this._set({ quietAt: this._finishedAt });
  }

  get _chosen() {
    return this._saved.seconds ?? parseDuration(this._timer.attributes.duration);
  }

  _call(service) {
    if (service === 'cancel' && this._timer.state === 'idle') {
      this._set({ clearedAt: this._finishedAt }); // nothing is running, so just clear "All done"
      return;
    }
    const data = { entity_id: this.entity };
    // Resuming must not send a time, or the countdown would begin again.
    if (service === 'start' && this._timer.state === 'idle') data.duration = toDuration(this._chosen);
    this.hass.callService('timer', service, data);
  }

  // No title unless someone adds one on the card, or asks for timer names in the settings.
  get _title() {
    return this._saved.title ?? (this.config.show_names ? this._timer.attributes.friendly_name : '') ?? '';
  }

  render() {
    if (!this.config || !this.hass) return nothing;
    const { time_format: format, done_text: doneText, display_only: displayOnly } = this.config;
    const timer = this._timer;
    if (!timer || timer.state === 'unavailable') {
      return html`<div class="row ${themeClasses(this.frame, this.hass)} ready">
        <p class="missing">${timer ? 'Timer unavailable' : 'Timer not found'}: ${this.entity}</p>
      </div>`;
    }

    const idle = timer.state === 'idle';
    const duration = idle ? this._chosen : parseDuration(timer.attributes.duration);
    const remaining = idle ? duration : remainingSeconds(timer, this._now);
    const progress = duration ? Math.min(1, remaining / duration) : 0;
    const phase = this._phase(timer, progress);
    const theme = themeFor(this.config, phase);
    const look = THEMES[theme];
    const shell = `row ${themeClasses(theme, this.hass)} ${theme === this.frame ? '' : 'tile'}`;
    this._theme = theme;
    const words = phase === 'ready' ? formatSetTime : formatTime;
    const value = phase === 'done' ? doneText : format === 'none' ? '' : words(remaining, format);
    const spoken = phase === 'done' ? doneText : `${PHASE_LABEL[phase]}, ${words(remaining, 'minutes')}`;
    const settingUp = phase === 'ready' && !displayOnly;
    const { compact } = this;
    const short = this.several && phase === 'ready' && !this.open;
    const dial = this._dial(look, duration, phase === 'done' ? 0 : progress, phase, spoken, short || compact);
    const name = this._title || timer.attributes.friendly_name || this.entity;

    const ringing = phase === 'done' && (!this._finishedAt || this._saved.quietAt !== this._finishedAt);

    return html`<div class="${shell} ${phase} ${ringing ? 'ringing' : ''} ${compact ? 'compact' : ''}" role="group" aria-label=${name} @click=${this._touched}>
      <i class="dash top"></i><i class="dash bottom"></i>
      ${compact
        ? this._compact(dial, this._digits(phase === 'ready' ? words(remaining, format) : value, format, phase), phase, spoken)
        : short
        ? this._waiting(dial, formatSetTime(duration, format), displayOnly)
        : html`<div class="layout">
            ${dial}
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
          </div>`}
      <p class="sr" aria-live="polite">${this.several ? `${name}: ` : ''}${phase === 'done' ? doneText : PHASE_LABEL[phase]}</p>
    </div>`;
  }

  _icon() {
    const { icon } = this._timer.attributes;
    return icon ? html`<ha-icon .icon=${icon}></ha-icon>` : nothing;
  }

  // Only the disc, the title and the time. A tap opens the card, which shows the rest.
  _compact(dial, value, phase, spoken) {
    const title = this._title;
    const label = PHASE_LABEL[phase] ? html`<span class="label">${PHASE_LABEL[phase]}</span>` : nothing;
    return html`<button class="plain expand" aria-label="${title ? `${title}, ` : ''}${spoken}, show more">
      ${dial}
      <span class="readout">
        ${title ? html`<span class="name">${this._icon()}${title}</span>` : label}
        <span class="line">
          ${value ? html`<span class="value">${value}</span>` : nothing}
          ${title ? label : nothing}
        </span>
      </span>
    </button>`;
  }

  // One short line: tap the time to set it, or just start.
  _waiting(dial, time, displayOnly) {
    const title = this._title;
    const words = html`
      ${title ? html`<span class="name">${this._icon()}${title}</span>` : html`<span class="label">${PHASE_LABEL.ready}</span>`}
      <span class="value">${time}${displayOnly ? nothing : drawn('pencil')}</span>`;
    return html`<div class="layout short">
      ${dial}
      ${displayOnly
        ? html`<div class="readout">${words}</div>`
        : html`<button
              class="plain open readout" aria-expanded="false" aria-label="${title ? `${title}, ` : ''}${time}, change time"
              @click=${() => this._toggle(true)}
            >${words}</button>
            <button class="primary" @click=${() => this._call('start')}>Start</button>`}
    </div>`;
  }

  _header(settingUp) {
    const title = this._title;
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
      ${title ? this._icon() : nothing}
      ${title ? html`<h2>${title}</h2>` : html`<span class="label">${PHASE_LABEL.ready}</span>`}
      ${settingUp && !this.config.lock_title
        ? html`<button class="plain" aria-label=${title ? 'Change title' : 'Add a title'} @click=${this._editTitle}>
            ${drawn('pencil')}
          </button>`
        : nothing}
      ${settingUp && this.several
        ? html`<button class="plain" aria-label="Close" aria-expanded="true" @click=${() => this._toggle(false)}>
            ${drawn('close')}
          </button>`
        : nothing}
    </header>`;
  }

  async _editTitle() {
    this._editingTitle = true;
    await this.updateComplete;
    const input = this.renderRoot.querySelector('.title-field input');
    input?.focus();
    input?.select();
  }

  _titleKey(event) {
    if (event.key === 'Escape') this._editingTitle = false;
    if (event.key === 'Enter') {
      event.preventDefault(); // or the same key press would tap the pencil, which gets focus next
      this._titleDone(event);
    }
  }

  _titleDone(event) {
    if (!this._editingTitle) return; // already saved with Enter, or cancelled with Escape
    this._editingTitle = false;
    this._set({ title: event.target.value.trim() });
  }

  _timeSetter(seconds) {
    const presets = parsePresets(this.config.presets);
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
      ${presets.length
        ? html`<div class="presets" role="group" aria-label="Quick times">
            ${presets.map((minutes) => html`<button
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

  _dial(look, duration, progress, phase, spoken, short) {
    const dash = `${(progress * 100).toFixed(3)} 100`;
    const { wedgeRadius, rimWidth } = look;
    const rimRadius = 78 - rimWidth / 2;
    return html`<svg class="dial" viewBox=${short ? '20 20 160 160' : '0 0 200 200'} role="img" aria-label=${spoken}>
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
          ${short ? nothing : svg`<text x=${100 + 89 * Math.sin(a)} y=${100 - 89 * Math.cos(a)}>${label}</text>`}`;
      })}
      ${progress > 0 && progress < 1
        ? svg`<line class="hand" x1="100" y1="100" x2="100" y2=${100 - wedgeRadius}
            style="transform: rotate(${progress * 360}deg)" />`
        : nothing}
      ${phase === 'done' ? alarmIcon(look.cut) : nothing}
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
      .row {
        position: relative;
        padding: 16px;
        color: var(--text);
        font-family: var(--font, inherit);
        font-weight: 500;
      }
      /* In another theme than the card around it: a tile of its own. */
      .row.tile {
        background: var(--tile);
        border: var(--line, 1px) solid var(--edge);
      }
      /* Always side by side: picture on the left, words and buttons on the right. */
      .layout {
        display: grid;
        grid-template-columns: clamp(96px, 42cqi, 230px) minmax(0, 1fr);
        gap: 14px;
        align-items: center;
      }
      .layout.short {
        grid-template-columns: 64px minmax(0, 1fr) auto;
        gap: 12px;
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
      header .label,
      header h2 { flex: 1; }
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
      .clock {
        fill: none;
        stroke-width: 6;
      }
      .clock.round {
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .clock-line { stroke: var(--clock-line); }
      .clock-body { fill: var(--clock-body); }
      .clock-bell { fill: var(--clock-bell); }
      .clock-hand { stroke: var(--clock-hand); }
      .clock-wave {
        stroke: var(--clock-wave);
        stroke-width: 5;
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
      .open {
        justify-items: start;
        width: auto;
        min-height: 60px;
        text-align: start;
        color: var(--text);
      }
      .short .value {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 24px;
      }
      .short .icon {
        flex: none;
        margin: 0;
        color: var(--muted);
      }
      .short .primary { padding: 0 20px; }
      .row.compact { padding: 0; } /* the whole row is one button */
      .expand {
        display: grid;
        grid-template-columns: 56px minmax(0, 1fr);
        gap: 12px;
        align-items: center;
        width: 100%;
        padding: 12px 16px;
        text-align: start;
        color: var(--text);
      }
      .expand .value {
        min-height: 0;
        font-size: 26px;
      }
      .line {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        column-gap: 8px;
      }
      .name {
        display: flex;
        align-items: center;
        gap: 6px;
        font-weight: 700;
        line-height: 20px;
        overflow-wrap: anywhere;
        --mdc-icon-size: 18px;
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

      /* Slanted bars along the top and bottom: moving once a timer has finished, until it is
         tapped. The vibrant theme also has still ones for "Almost done". */
      .dash {
        --slant: 22.627px; /* one stripe and gap, 16px, measured along the bar */
        display: none;
        position: absolute;
        left: 0;
        right: 0;
        height: 6px;
        overflow: hidden;
        pointer-events: none;
      }
      .dash.top { top: 0; }
      .dash.bottom { bottom: 0; }
      .dash::before {
        content: '';
        position: absolute;
        inset: 0 0 0 calc(-1 * var(--slant));
        background: repeating-linear-gradient(-45deg, var(--accent) 0 8px, transparent 8px 16px);
      }
      .vibrant-cyberpunk.notice .dash,
      .ringing .dash { display: block; }
      .ringing { cursor: pointer; }
      .ringing .dash { height: 8px; }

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

      @keyframes slide {
        to { transform: translateX(var(--slant)); }
      }
      @media (prefers-reduced-motion: no-preference) {
        .wedge,
        .rim {
          transition: stroke-dasharray 0.25s linear, stroke 0.6s ease;
        }
        .hand { transition: transform 0.25s linear; }
        .ringing .dash::before { animation: slide 1.2s linear infinite; }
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
        .layout.short {
          grid-template-columns: 52px minmax(0, 1fr) auto;
          gap: 10px;
        }
        .short .value { gap: 6px; font-size: 20px; }
        .short .icon { width: 16px; }
        .short .primary { padding: 0 12px; }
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

if (!customElements.get('cyber-timer-row')) customElements.define('cyber-timer-row', CyberTimerRow);
