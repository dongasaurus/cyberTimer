// What people do on the card itself: the chosen time and title, and which alarm they have
// already seen (quietAt) or cleared (clearedAt). Home Assistant keeps it for the signed-in
// user, so it needs neither edit mode nor admin rights and reaches their other screens.

const storageKey = (entity) => `cyber-timer-card.${entity}`;

function clean(value) {
  const { seconds, title, quietAt, clearedAt } = value ?? {};
  return {
    ...(seconds > 0 && Number.isFinite(seconds) ? { seconds } : {}),
    ...(typeof title === 'string' ? { title } : {}),
    ...(quietAt > 0 ? { quietAt } : {}),
    ...(clearedAt > 0 ? { clearedAt } : {}),
  };
}

/** Calls onChange now and on every later change. Resolves to a function that stops it. */
export async function watchSettings(hass, entity, onChange) {
  const key = storageKey(entity);
  const receive = ({ value }) => onChange(clean(value));
  try {
    return await hass.connection.subscribeMessage(receive, { type: 'frontend/subscribe_user_data', key });
  } catch {
    // Older Home Assistant: read once, without live updates from other screens.
    await hass.callWS({ type: 'frontend/get_user_data', key }).then(receive, () => onChange({}));
    return () => {};
  }
}

export function saveSettings(hass, entity, settings) {
  return hass.callWS({ type: 'frontend/set_user_data', key: storageKey(entity), value: settings });
}
