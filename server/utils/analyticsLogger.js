function analyticsEvent(event, payload = {}) {
  // eslint-disable-next-line no-console
  console.log(
    JSON.stringify({
      type: "ANALYTICS",
      event,
      payload,
      ts: new Date().toISOString(),
    })
  );
}

module.exports = { analyticsEvent };
