// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/card.js';
import { THEMES, themeTokens } from '../src/themes.js';

const START = Date.parse('2026-01-01T10:00:00Z');
let card, callService, saved, watchers, history;

const rows = () => [...card.shadowRoot.querySelectorAll('cyber-timer-row')];
const settle = async () => {
  for (let i = 0; i < 2; i++) {
    await card.updateComplete;
    await Promise.all(rows().map((row) => row.updateComplete));
  }
};
const helper = (state, extra) => ({ state, attributes: { duration: '0:10:00', friendly_name: 'Bath', ...extra } });
const showAll = async (states) => {
  card.hass = { states, callService, callWS, connection };
  await settle();
};
const show = (state, extra) => showAll({ 'timer.t': helper(state, extra) });
const query = (selector, row = 0) => rows()[row].shadowRoot.querySelector(selector);
const connection = {
  subscribeMessage: async (callback) => {
    watchers.add(callback);
    callback({ value: saved });
    return () => watchers.delete(callback);
  },
};
const callWS = vi.fn(async ({ type, value }) => {
  if (type === 'history/history_during_period') return history;
  saved = value;
  for (const callback of watchers) callback({ value });
});
const active = (seconds) => show('active', { finishes_at: new Date(Date.now() + seconds * 1000).toISOString() });
const text = (selector, row) => query(selector, row)?.textContent.trim();
const press = async (label, row = 0) => {
  [...rows()[row].shadowRoot.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') ?? b.textContent) === label).click();
  await settle();
};
const minutes = (row) => query('.stepper input', row).value;
const type = async (selector, value, event = 'change') => {
  const input = query(selector);
  input.value = value;
  input.dispatchEvent(new Event(event));
  await settle();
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
  history = { 'timer.t': [{ s: 'active' }], 'timer.b': [{ s: 'active' }] };
  watchers = new Set();
  setup();
});
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('when a timer has finished', () => {
  const MINUTE = 60_000;
  const ended = (how = 'finished', at = Date.now(), extra) => ({
    ...helper('idle', { last_transition: how, ...extra }),
    last_changed: new Date(at).toISOString(),
  });
  const showEnded = (...how) => showAll({ 'timer.t': ended(...how) });
  const bars = (row) => query('.ringing', row) !== null;
  const clock = (row) => query('.clock', row) !== null;
  const wait = async (ms) => {
    await vi.advanceTimersByTimeAsync(ms);
    await settle();
  };
  const reload = async (states) => {
    document.body.replaceChildren();
    setup();
    await showAll(states);
  };

  it('shows bars and a ringing clock for five minutes', async () => {
    await active(1);
    await wait(1000);
    await showEnded();
    expect([bars(), clock()]).toEqual([true, true]);
    await wait(5 * MINUTE - 1000);
    expect([bars(), clock()]).toEqual([true, true]);
    await wait(1100);
    expect([bars(), clock(), text('.label')]).toEqual([false, false, 'Ready']);
  });

  it('stops the bars on a tap anywhere, but keeps the clock', async () => {
    await active(1);
    await wait(1000);
    await showEnded();
    query('.dial').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await settle();
    expect([bars(), clock(), text('.value')]).toEqual([false, true, 'All done']);
    expect(callService).not.toHaveBeenCalled();
    await wait(5 * MINUTE);
    expect(clock()).toBe(false);
  });

  it('rings after a page reload, but not once it was tapped or cleared', async () => {
    const states = { 'timer.t': ended('finished', Date.now() - MINUTE) };
    await showAll(states);
    expect(bars()).toBe(true);
    query('.row').click();
    await wait(500);
    await reload(states);
    expect([bars(), clock()]).toEqual([false, true]);
    await press('Reset');
    await wait(500);
    await reload(states);
    expect(clock()).toBe(false);
  });

  it('waits for what is saved, so a dealt-with alarm does not flash up', async () => {
    const { subscribeMessage } = connection;
    let answer;
    connection.subscribeMessage = async (callback) => ((answer = callback), () => {});
    const timer = ended();
    await showAll({ 'timer.t': timer });
    expect(clock()).toBe(false);
    answer({ value: { quietAt: Date.parse(timer.last_changed) } });
    await settle();
    expect([bars(), clock()]).toEqual([false, true]);
    connection.subscribeMessage = subscribeMessage;
  });

  it('rings again the next time', async () => {
    await showEnded();
    query('.row').click();
    await active(1);
    await wait(1000);
    await showEnded();
    expect(bars()).toBe(true);
  });

  it.each([
    ['was reset', () => ended('cancelled')],
    ['ended over five minutes ago', () => ended('finished', Date.now() - 6 * MINUTE)],
  ])('stays quiet if the timer %s', async (_, timer) => {
    await showAll({ 'timer.t': timer() });
    expect([bars(), clock()]).toEqual([false, false]);
  });

  it('stays quiet if an old finished timer was only edited', async () => {
    history = { 'timer.t': [{ s: 'idle' }] };
    await showEnded();
    expect(clock()).toBe(false);
  });

  it('rings when a sleeping page catches up', async () => {
    await showEnded('cancelled', Date.now() - 60 * MINUTE);
    await showEnded('finished', Date.now() - MINUTE);
    expect(bars()).toBe(true);
  });

  it('keeps ringing if the timer is edited meanwhile', async () => {
    await active(1);
    await wait(1000);
    await showEnded();
    history = { 'timer.t': [{ s: 'idle' }] };
    await wait(MINUTE);
    await showEnded();
    expect(bars()).toBe(true);
  });

  it('without any history, trusts the timer unless a restart could have restored it', async () => {
    history = {};
    await showEnded();
    expect(bars()).toBe(true);
    await reload({ 'timer.t': ended('finished', Date.now(), { restore: true }) });
    expect(bars()).toBe(false);
  });

  it('only the tapped timer goes quiet', async () => {
    card.setConfig({ entities: ['timer.t', 'timer.b'] });
    await showAll({ 'timer.t': ended(), 'timer.b': ended() });
    query('.row', 1).click();
    await settle();
    expect([bars(0), bars(1)]).toEqual([true, false]);
  });
});

describe('stages', () => {
  it('goes ready, time left, almost done, all done', async () => {
    await show('idle');
    expect([text('.label'), minutes()]).toEqual(['Ready', '10']);
    await active(600);
    expect(text('.label')).toBe('Time left');
    vi.advanceTimersByTime(490_000);
    await settle();
    expect([text('.label'), text('.value')]).toEqual(['Almost done', '2 min']);
    vi.advanceTimersByTime(110_000);
    await show('idle');
    expect(text('.value')).toBe('All done');
    expect(query('.clock')).not.toBeNull();
    expect(query('.wedge').getAttribute('stroke-dasharray')).toBe('0.000 100');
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
    expect(query('button')).toBeNull();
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
    await settle();
    expect(minutes()).toBe('13');
  });

  it('is only possible before the countdown begins', async () => {
    await active(300);
    expect(query('.stepper, .presets, .plain')).toBeNull();
  });

  it('stops listening for saved settings when removed', async () => {
    await show('idle');
    expect(watchers.size).toBe(1);
    card.remove();
    await vi.advanceTimersByTimeAsync(0);
    expect(watchers.size).toBe(0);
  });
});

describe('several timers', () => {
  const three = (first = helper('idle')) => ({ 'timer.a': first, 'timer.b': helper('idle', { duration: '0:02:00' }), 'timer.c': helper('idle') });
  beforeEach(() => card.setConfig({ entities: ['timer.a', 'timer.b', 'timer.c'] }));

  it('waits in short lines with the time and Start', async () => {
    await showAll(three());
    expect(rows()).toHaveLength(3);
    expect(rows().map((_, i) => text('.short .value', i))).toEqual(['10 min', '2 min', '10 min']);
    expect(query('.stepper', 1)).toBeNull();
    await press('Start', 1);
    expect(callService).toHaveBeenCalledWith('timer', 'start', { entity_id: 'timer.b', duration: '0:02:00' });
  });

  it('opens one at a time to set the time', async () => {
    await showAll(three());
    await press('10 min, change time', 0);
    await press('15 minutes', 0);
    await press('2 min, change time', 1);
    expect(text('.short .value', 0)).toBe('15 min');
    expect(minutes(1)).toBe('2');
    await press('Close', 1);
    expect(query('.stepper', 1)).toBeNull();
  });

  it('shows a running timer full size and leaves the others alone', async () => {
    await showAll(three());
    await press('10 min, change time', 0);
    await showAll(three(helper('active', { finishes_at: new Date(Date.now() + 300_000).toISOString() })));
    expect(rows().map((_, i) => Boolean(query('.short', i)))).toEqual([false, true, true]);
    expect([text('.label', 0), text('.value', 0)]).toEqual(['Time left', '5 min']);
    await showAll(three());
    expect(query('.short', 0)).not.toBeNull(); // closed again, not left open
  });

  it('saves each time separately', async () => {
    await showAll(three());
    await press('2 min, change time', 1);
    await press('5 minutes', 1);
    vi.advanceTimersByTime(400);
    expect(callWS.mock.calls.map(([message]) => [message.key, message.value])).toEqual([['cyber-timer-card.timer.b', { seconds: 300 }]]);
  });

  it('keeps going when one timer is missing', async () => {
    const { 'timer.b': gone, ...rest } = three();
    await showAll(rest);
    expect(text('.missing', 1)).toContain('timer.b');
    expect(text('.short .value', 2)).toBe('10 min');
  });

  it('names each group for screen readers, even with titles off', async () => {
    await showAll(three());
    expect(query('.row', 0).getAttribute('aria-label')).toBe('Bath');
    expect(query('.name', 0)).toBeNull();
  });

  it('shows a timer listed twice only once', async () => {
    card.setConfig({ entities: ['timer.a', 'timer.a'] });
    await showAll(three());
    expect(rows()).toHaveLength(1);
  });
});

describe('compact', () => {
  const small = (row = 0) => query('.row', row).classList.contains('compact');
  const labels = (row = 0) => [...rows()[row].shadowRoot.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') ?? b.textContent);
  const tap = async (row = 0) => {
    query('.expand', row).click();
    await settle();
  };
  const wait = async (ms) => {
    await vi.advanceTimersByTimeAsync(ms);
    await settle();
  };
  beforeEach(() => card.setConfig({ entity: 'timer.t', compact: true }));

  it('is off unless switched on', async () => {
    card.setConfig({ entity: 'timer.t' });
    await show('idle');
    expect(small()).toBe(false);
  });

  it('shows the disc and the time, without numbers or buttons', async () => {
    await active(300);
    expect(query('.wedge')).not.toBeNull();
    expect(query('.dial text')).toBeNull();
    expect([text('.label'), text('.value')]).toEqual(['Time left', '5 min']);
    expect(labels()).toEqual(['Time left, 5 min, show more']);
    await wait(240_000);
    expect(text('.value')).toBe('1 min');
  });

  it('opens on a tap, and shrinks 10 seconds after the last one', async () => {
    await active(300);
    await tap();
    expect(small()).toBe(false);
    expect(query('.dial text')).not.toBeNull();
    expect(labels()).toEqual(['Pause', 'Reset']);
    await wait(8000);
    query('.dial').dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    await wait(8000);
    expect(small()).toBe(false);
    await wait(2100);
    expect(small()).toBe(true);
    expect(callService).not.toHaveBeenCalled();
  });

  it('opens every timer in the card, and closes the time setter again', async () => {
    card.setConfig({ entities: ['timer.t', 'timer.b'], compact: true });
    await showAll({ 'timer.t': helper('idle'), 'timer.b': helper('idle') });
    expect([small(0), small(1)]).toEqual([true, true]);
    await tap(1);
    expect([small(0), small(1)]).toEqual([false, false]);
    await press('10 min, change time', 1);
    expect(query('.stepper', 1)).not.toBeNull();
    await wait(10_100);
    expect([small(0), small(1)]).toEqual([true, true]);
    await tap(1);
    expect(query('.stepper', 1)).toBeNull();
  });

  it('does not shrink while someone is typing', async () => {
    await show('idle');
    await tap();
    await press('Add a title');
    query('.title-field input').value = 'Ba';
    await wait(35_000);
    expect(query('.title-field input').value).toBe('Ba');
    query('.title-field input').blur();
    await wait(10_100);
    expect([small(), text('.name')]).toEqual([true, 'Ba']);
  });

  it('does not stay open for ever after a tap on the time or title box', async () => {
    await show('idle');
    for (const open of [() => query('.stepper input').focus(), () => press('Add a title')]) {
      await tap();
      await open();
      await wait(59_000);
      expect(small()).toBe(false);
      await wait(1100);
      expect(small()).toBe(true);
    }
  });

  describe('a tap somewhere else', () => {
    const pointer = (type, target = document.body) => target.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
    const tapAt = (target) => ['pointerdown', 'pointerup'].forEach((type) => pointer(type, target));

    it('shrinks the card, once the tap has landed', async () => {
      await active(300);
      await tap();
      tapAt(document.body);
      await wait(400);
      expect(small()).toBe(false);
      await wait(200);
      expect(small()).toBe(true);
    });

    it('keeps what was typed, also on a touch screen', async () => {
      await show('idle');
      await tap();
      await press('Add a title');
      query('.title-field input').value = 'Bath';
      tapAt(document.body);
      query('.title-field input').blur(); // touch screens move the focus after the tap
      await wait(600);
      expect([small(), text('.name')]).toEqual([true, 'Bath']);
    });

    it('does not count scrolling, or a tap on the card itself', async () => {
      await active(300);
      await tap();
      pointer('pointerdown');
      pointer('pointercancel');
      tapAt(query('.dial'));
      await wait(1000);
      expect(small()).toBe(false);
    });

    it('is forgotten if the card is tapped again at once', async () => {
      await active(300);
      await tap();
      tapAt(document.body);
      query('.dial').dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
      await wait(1000);
      expect(small()).toBe(false);
    });
  });

  it('keeps "All done", the clock and the bars, and a tap stops the bars', async () => {
    await active(1);
    await wait(1000);
    await show('idle');
    expect([small(), text('.value')]).toEqual([true, 'All done']);
    expect([query('.clock') !== null, query('.ringing') !== null]).toEqual([true, true]);
    await tap();
    expect([small(), query('.ringing')]).toEqual([false, null]);
    expect(labels()).toEqual(['Start', 'Reset']);
    await wait(10_100);
    expect([small(), text('.value'), query('.ringing')]).toEqual([true, 'All done', null]);
  });

  it('says when a titled timer is paused', async () => {
    saved = { title: 'Bath' };
    await show('paused', { remaining: '0:05:00' });
    expect([text('.name'), text('.value'), text('.label')]).toEqual(['Bath', '5 min', 'Paused']);
  });
});

describe('theme by status', () => {
  const SUBTLE = 'subtle-cyberpunk', VIBRANT = 'vibrant-cyberpunk', PLAIN = 'home-assistant';
  const themeOf = (element) => Object.keys(THEMES).find((theme) => element.classList.contains(theme));
  const rowTheme = (row = 0) => themeOf(query('.row', row));
  const frame = () => themeOf(card.shadowRoot.querySelector('ha-card'));
  const framed = (row) => query('.row', row).classList.contains('tile');
  const seen = async (config) => {
    card.setConfig({ entity: 'timer.t', theme: SUBTLE, ...config });
    const themes = [];
    for (const state of [() => show('idle'), () => active(300), () => active(60), () => show('paused', { remaining: '0:05:00' }), () => active(0), () => show('idle')]) {
      await state();
      expect(frame()).toBe(rowTheme()); // a single timer takes the whole card with it
      themes.push(rowTheme());
    }
    return themes;
  };

  it('keeps one theme unless asked', async () => {
    expect(new Set(await seen({}))).toEqual(new Set([SUBTLE]));
  });

  it('uses the running theme from Start until the end', async () => {
    const [ready, ...started] = await seen({ theme_running: VIBRANT });
    expect(ready).toBe(SUBTLE);
    expect(new Set(started.slice(0, 4))).toEqual(new Set([VIBRANT]));
  });

  it('can differ for every stage', async () => {
    const themes = await seen({ theme_running: VIBRANT, theme_almost_done: PLAIN, theme_paused: SUBTLE, theme_finished: PLAIN });
    expect(themes.slice(0, 5)).toEqual([SUBTLE, VIBRANT, PLAIN, SUBTLE, PLAIN]);
  });

  it('gives each timer its own theme when there are several', async () => {
    card.setConfig({ entities: ['timer.t', 'timer.b'], theme: SUBTLE, theme_running: VIBRANT });
    const running = helper('active', { finishes_at: new Date(Date.now() + 300_000).toISOString() });
    await showAll({ 'timer.t': running, 'timer.b': helper('idle') });
    expect([frame(), rowTheme(0), rowTheme(1), framed(0), framed(1)]).toEqual([SUBTLE, VIBRANT, SUBTLE, true, false]);
    await showAll({ 'timer.t': running, 'timer.b': running });
    expect([frame(), framed(0), framed(1)]).toEqual([VIBRANT, false, false]);
  });

  it('lets no colour leak from the card into a timer with another theme', () => {
    const rules = [...themeTokens.cssText.replace(/\/\*[^]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .map(([, selector, body]) => [selector.split(',').map((one) => one.trim()), body.match(/--[\w-]+(?=:)/g) ?? []]);
    const setBy = (theme) => rules.filter(([selectors]) => selectors.includes(`.${theme}`)).flatMap(([, tokens]) => tokens);
    const all = new Set([...Object.keys(THEMES), 'cut'].flatMap(setBy));
    for (const theme of Object.keys(THEMES)) expect([...all].filter((token) => !setBy(theme).includes(token)), theme).toEqual([]);
  });

  it('accepts an emptied setting and refuses an unknown theme', () => {
    expect(() => card.setConfig({ entity: 'timer.t', theme: '', theme_running: undefined, theme_paused: '' })).not.toThrow();
    expect(() => card.setConfig({ entity: 'timer.t', theme_running: 'pink' })).toThrow('Unknown theme "pink"');
  });
});

describe('title', () => {
  it('is off by default, even when the helper has a name', async () => {
    await show('idle');
    expect(query('h2')).toBeNull();
    await active(300);
    expect(query('header')).toBeNull();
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
    expect(query('h2')).toBeNull();
    expect(callWS).not.toHaveBeenCalled(); // still inside the 400 ms wait
    card.remove(); // leaving the page saves straight away
    expect(saved).toEqual({ title: '' });
  });

  it('saves on Enter without reopening the editor', async () => {
    await show('idle');
    await press('Add a title');
    const input = query('.title-field input');
    input.value = 'Bath';
    const enter = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    input.dispatchEvent(enter);
    await settle();
    expect(enter.defaultPrevented).toBe(true);
    expect(text('h2')).toBe('Bath');
  });

  it('keeps the old title on Escape', async () => {
    saved = { title: 'Story' };
    await show('idle');
    await settle();
    await press('Change title');
    const input = query('.title-field input');
    input.value = 'Oops';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await settle();
    expect(text('h2')).toBe('Story');
  });

  it('can come from the timer names instead', async () => {
    card.setConfig({ entity: 'timer.t', show_names: true });
    await show('idle');
    expect(text('h2')).toBe('Bath');
  });

  it('editing can be switched off', async () => {
    card.setConfig({ entity: 'timer.t', lock_title: true });
    await show('idle');
    expect(query('.plain')).toBeNull();
  });
});

describe('themes', () => {
  it('only change the look: same words and buttons in every theme', async () => {
    const seen = [];
    for (const theme of Object.keys(THEMES)) {
      card.setConfig({ entity: 'timer.t', theme });
      await active(300);
      expect(card.shadowRoot.querySelector('ha-card').classList.contains(theme)).toBe(true);
      seen.push(query('.row').textContent.replace(/\s+/g, ' '));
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
    expect(stub).toMatchObject({ entities: ['timer.t'], theme: 'home-assistant', presets: ['5', '10', '15', '30'], notice_percent: 20 });
    expect(stub).not.toHaveProperty('show_names');
  });

  it('reject bad config with a clear message', () => {
    expect(() => card.setConfig({ entity: 'light.x' })).toThrow('timer.');
    expect(() => card.setConfig({ entity: 'timer.t', theme: 'nope' })).toThrow('Unknown theme');
  });
});
