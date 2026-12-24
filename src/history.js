/** What an entity's state was just before a moment, or undefined if Home Assistant kept no history. */
export async function stateBefore(hass, entity, moment) {
  try {
    const found = await hass.callWS({
      type: 'history/history_during_period',
      start_time: new Date(moment - 2).toISOString(),
      end_time: new Date(moment - 1).toISOString(),
      entity_ids: [entity],
      minimal_response: true,
      no_attributes: true,
    });
    return found[entity]?.[0]?.s;
  } catch {
    return undefined;
  }
}
