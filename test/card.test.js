// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/card.js';
import { THEMES } from '../src/themes.js';

const START = Date.parse('2026-01-01T10:00:00Z');
let card, callService, saved, watchers;

const show = async (state, extra = {}) => {
  card.hass = { states: { 'timer.t': { state, attributes: { duration: '0:10:00', friendly_name: 'Bath', ...extra } } }, callService, callWS, connection };
  await card.updateComplete;
};
const connection = {
  subscribeMessage: async (callback) => {
    watchers.add(callback);
    callback({ value: saved });
    return () => watchers.delete(callback);
  },
};
const callWS = vi.fn(async ({ value }) => {
  saved = value;
  for (const callback of watchers) callback({ value });
});
const active = (seconds) => show('active', { finishes_at: new Date(Date.now() + seconds * 1000).toISOString() });
const text = (selector) => card.shadowRoot.querySelector(selector)?.textContent.trim();
const press = async (label) => {
  [...card.shadowRoot.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') ?? b.textContent) === label).click();
  await card.updateComplete;
};
const minutes = () => card.shadowRoot.querySelector('.stepper input').value;
const type = async (selector, value, event = 'change') => {
  const input = card.shadowRoot.querySelector(selector);
  input.value = value;
  input.dispatchEvent(new Event(event));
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
  callWS.mockClear();
  saved = null;
  watchers = new Set();
  setup();
});
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('stages', () => {
  it('goes ready, time left, almost done, all done', async () => {
    await show('idle');
    expect([text('.label'), minutes()]).toEqual(['Ready', '10']);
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
    expect(callService.mock.calls).toEqual([
      ['timer', 'start', { entity_id: 'timer.t', duration: '0:10:00' }],
      ['timer', 'pause', { entity_id: 'timer.t' }],
      ['timer', 'start', { entity_id: 'timer.t' }], // no duration, or it would begin again
      ['timer', 'cancel', { entity_id: 'timer.t' }],
    ]);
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
    card.setConfig({ entity: 'timer.t', display_only: true });
    await show('idle');
    expect(card.shadowRoot.querySelector('button')).toBeNull();
  });
});

describe('setting the time on the card', () => {
  it('starts the time picked with quick times and plus or minus', async () => {
    await show('idle');
    await press('15 minutes');
    await press('One minute more');
    await press('One minute more');
    await press('One minute less');
    expect(minutes()).toBe('16');
    await press('Start');
    expect(callService).toHaveBeenCalledWith('timer', 'start', { entity_id: 'timer.t', duration: '0:16:00' });
  });

  it('accepts a typed time and ignores nonsense', async () => {
    await show('idle');
    await type('.stepper input', '7.5');
    expect(minutes()).toBe('7.5');
    await type('.stepper input', '');
    expect(minutes()).toBe('7.5');
    await type('.stepper input', '0');
    await press('Start');
    expect(callService.mock.calls[0][2].duration).toBe('0:07:30');
  });

  it('saves once after the tapping stops, and remembers it', async () => {
    await show('idle');
    for (let i = 0; i < 3; i++) await press('One minute more');
    vi.advanceTimersByTime(400);
    expect(callWS).toHaveBeenCalledTimes(1);
    expect(callWS).toHaveBeenCalledWith({ type: 'frontend/set_user_data', key: 'cyber-timer-card.timer.t', value: { seconds: 780 } });
    card.remove();
    setup();
    await show('idle');
    await card.updateComplete;
    expect(minutes()).toBe('13');
  });

  it('is only possible before the countdown begins', async () => {
    await active(300);
    expect(card.shadowRoot.querySelector('.stepper, .presets, .plain')).toBeNull();
  });

  it('stops listening for saved settings when removed', async () => {
    await show('idle');
    expect(watchers.size).toBe(1);
    card.remove();
    await vi.advanceTimersByTimeAsync(0);
    expect(watchers.size).toBe(0);
  });
});

describe('title', () => {
  it('is off by default, even when the helper has a name', async () => {
    await show('idle');
    expect(card.shadowRoot.querySelector('h2')).toBeNull();
    await active(300);
    expect(card.shadowRoot.querySelector('header')).toBeNull();
  });

  it('can be added, changed and removed on the card', async () => {
    await show('idle');
    await press('Add a title');
    await type('.title-field input', ' Bath time ', 'blur');
    expect(text('h2')).toBe('Bath time');
    await active(300);
    expect(text('h2')).toBe('Bath time');
    await show('idle');
    await press('Change title');
    await type('.title-field input', '', 'blur');
    expect(card.shadowRoot.querySelector('h2')).toBeNull();
    expect(callWS).not.toHaveBeenCalled(); // still inside the 400 ms wait
    card.remove(); // leaving the page saves straight away
    expect(saved).toEqual({ title: '' });
  });

  it('keeps the old title on Escape', async () => {
    card.setConfig({ entity: 'timer.t', name: 'Story' });
    await show('idle');
    await press('Change title');
    const input = card.shadowRoot.querySelector('.title-field input');
    input.value = 'Oops';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await card.updateComplete;
    expect(text('h2')).toBe('Story');
  });

  it('editing can be switched off', async () => {
    card.setConfig({ entity: 'timer.t', lock_title: true });
    await show('idle');
    expect(card.shadowRoot.querySelector('.plain')).toBeNull();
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

  it('new cards start with every value the settings form shows', () => {
    const stub = customElements.get('cyber-timer-card').getStubConfig({ states: { 'light.a': {}, 'timer.t': {} } });
    expect(stub).toMatchObject({ entity: 'timer.t', theme: 'home-assistant', presets: ['5', '10', '15', '30'], notice_percent: 20 });
    expect(stub).not.toHaveProperty('name');
  });

  it('reject bad config with a clear message', () => {
    expect(() => card.setConfig({ entity: 'light.x' })).toThrow('timer.');
    expect(() => card.setConfig({ entity: 'timer.t', theme: 'nope' })).toThrow('Unknown theme');
  });
});
