// The time and title chosen on the card itself. Home Assistant keeps them for the
// signed-in user, so changing them needs neither edit mode nor admin rights.

const storageKey = (entity) => `cyber-timer-card.${entity}`;

function clean(value) {
  const { seconds, title } = value ?? {};
  return {
    ...(seconds > 0 && Number.isFinite(seconds) ? { seconds } : {}),
    ...(typeof title === 'string' ? { title } : {}),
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
    await hass.callWS({ type: 'frontend/get_user_data', key }).then(receive, () => {});
    return () => {};
  }
}

export function saveSettings(hass, entity, settings) {
  return hass.callWS({ type: 'frontend/set_user_data', key: storageKey(entity), value: settings });
}
