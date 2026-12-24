// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/card.js';
import { THEMES } from '../src/themes.js';

const START = Date.parse('2026-01-01T10:00:00Z');
let card, callService;

const show = async (state, extra = {}) => {
  card.hass = { states: { 'timer.t': { state, attributes: { duration: '0:10:00', friendly_name: 'Bath', ...extra } } }, callService };
  await card.updateComplete;
};
const active = (seconds) => show('active', { finishes_at: new Date(Date.now() + seconds * 1000).toISOString() });
const text = (selector) => card.shadowRoot.querySelector(selector)?.textContent.trim();
const press = async (label) => {
  [...card.shadowRoot.querySelectorAll('button')].find((b) => b.textContent === label).click();
  await card.updateComplete;
};
const setup = (config = {}) => {
  card = document.createElement('cyber-timer-card');
  card.setConfig({ entity: 'timer.t', ...config });
  document.body.append(card);
};

beforeEach(() => {
  vi.useFakeTimers({ now: START });
  callService = vi.fn();
  setup();
});
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('stages', () => {
  it('goes ready, time left, almost done, all done', async () => {
    await show('idle');
    expect([text('.label'), text('.value')]).toEqual(['Ready', '10 min']);
    await active(600);
    expect(text('.label')).toBe('Time left');
    vi.advanceTimersByTime(490_000);
    await card.updateComplete;
    expect([text('.label'), text('.value')]).toEqual(['Almost done', '2 min']);
    vi.advanceTimersByTime(110_000);
    await show('idle');
    expect(text('.value')).toBe('All done');
    expect(card.shadowRoot.querySelector('.tick')).not.toBeNull();
    expect(card.shadowRoot.querySelector('.wedge').getAttribute('stroke-dasharray')).toBe('0.000 100');
  });

  it('does not say "All done" when the timer was reset early', async () => {
    await active(300);
    await show('idle');
    expect(text('.label')).toBe('Ready');
  });

  it('can turn the "Almost done" notice off', async () => {
    card.setConfig({ entity: 'timer.t', notice_percent: 0 });
    await active(5);
    expect(text('.label')).toBe('Time left');
  });

  it('stops ticking when paused or removed', async () => {
    await active(300);
    expect(vi.getTimerCount()).toBe(1);
    await show('paused', { remaining: '0:05:00' });
    expect(vi.getTimerCount()).toBe(0);
    await active(300);
    card.remove();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('buttons', () => {
  it('starts, pauses, resumes and resets the timer', async () => {
    await show('idle');
    await press('Start');
    await active(600);
    await press('Pause');
    await show('paused', { remaining: '0:05:00' });
    await press('Resume');
    await press('Reset');
    expect(callService.mock.calls.map(([, service]) => service)).toEqual(['start', 'pause', 'start', 'cancel']);
    expect(callService).toHaveBeenLastCalledWith('timer', 'cancel', { entity_id: 'timer.t' });
  });

  it('clears "All done" without calling Home Assistant', async () => {
    await active(1);
    vi.advanceTimersByTime(1000);
    await show('idle');
    await press('Reset');
    expect(text('.label')).toBe('Ready');
    expect(callService).not.toHaveBeenCalled();
  });

  it('can be hidden', async () => {
    card.setConfig({ entity: 'timer.t', controls: false });
    await show('idle');
    expect(card.shadowRoot.querySelector('button')).toBeNull();
  });
});

describe('themes', () => {
  it('only change the look: same words and buttons in every theme', async () => {
    const seen = [];
    for (const theme of Object.keys(THEMES)) {
      card.setConfig({ entity: 'timer.t', theme });
      await active(300);
      expect(card.shadowRoot.querySelector('ha-card').classList.contains(theme)).toBe(true);
      seen.push(card.shadowRoot.querySelector('ha-card').textContent.replace(/\s+/g, ' '));
    }
    expect(new Set(seen).size).toBe(1);
  });

  it('are all offered in the visual editor', () => {
    const { schema } = customElements.get('cyber-timer-card').getConfigForm();
    const options = schema.find((f) => f.name === 'theme').selector.select.options;
    expect(options.map((o) => o.label)).toEqual(['Home Assistant', 'Subtle Cyberpunk', 'Vibrant Cyberpunk']);
  });

  it('reject bad config with a clear message', () => {
    expect(() => card.setConfig({ entity: 'light.x' })).toThrow('timer.');
    expect(() => card.setConfig({ entity: 'timer.t', theme: 'nope' })).toThrow('Unknown theme');
  });
});
