export function trackEvent(event, data = {}) {
  // Placeholder analytics sink: swap with GA/PostHog/Sentry later.
  // Keep this lightweight and side-effect free in dev/prod.
  // eslint-disable-next-line no-console
  console.log("ANALYTICS:", event, data);
}
