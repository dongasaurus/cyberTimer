// Pure time and dial maths. No DOM, no Home Assistant objects beyond a state object.

/** "0:10:00" or "1 day, 2:00:00" to seconds. */
export function parseDuration(text) {
  const m = /^(?:(\d+) days?, )?(\d+):(\d+):(\d+(?:\.\d+)?)$/.exec(text ?? '');
  if (!m) return 0;
  return Number(m[1] ?? 0) * 86400 + Number(m[2]) * 3600 + Number(m[3]) * 60 + Number(m[4]);
}

export function remainingSeconds(stateObj, now) {
  const { duration, remaining, finishes_at: finishesAt } = stateObj.attributes;
  if (stateObj.state === 'active' && finishesAt) {
    return Math.max(0, (Date.parse(finishesAt) - now) / 1000);
  }
  if (stateObj.state === 'paused' && remaining) return parseDuration(remaining);
  return parseDuration(duration);
}

/** Calm by default: whole minutes, then seconds only in the last minute. */
export function formatTime(seconds, format) {
  const s = Math.ceil(seconds);
  const h = Math.floor(s / 3600);
  const pad = (n) => String(n).padStart(2, '0');
  if (format === 'clock') {
    const m = Math.floor((s % 3600) / 60);
    return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
  }
  if (s < 60) return `${s} sec`;
  const minutes = Math.ceil(s / 60);
  if (minutes <= 120) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ''}`;
}

// [seconds between labelled marks, seconds between the small marks]
const STEPS = [
  [5, 5], [10, 10], [15, 15], [30, 30], [60, 60], [300, 60],
  [600, 300], [900, 300], [1800, 600], [3600, 900], [7200, 3600],
];

/** Marks around the dial, clockwise from 0 at the top. At most 12 are labelled. */
export function dialMarks(duration) {
  if (duration <= 0) return [];
  const [major, minor] = STEPS.find(([step]) => duration / step <= 12) ?? [duration / 12, duration / 12];
  const unit = duration <= 120 ? 1 : duration <= 7200 ? 60 : 3600;
  const marks = [];
  for (let at = 0; at < duration; at += minor) {
    const isMajor = at % major === 0;
    const value = at / unit;
    marks.push({
      angle: (at / duration) * 360,
      major: isMajor,
      label: isMajor && Number.isInteger(value) ? String(value) : '',
    });
  }
  return marks;
}
