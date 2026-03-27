const DEFAULT_TIMEOUT_MS = 8000;

/**
 * Fetch wrapper with timeout + upstream abort propagation.
 * @param {string} url
 * @param {{ signal?: AbortSignal, timeoutMs?: number } & RequestInit} [options]
 */
export async function apiFetch(url, options = {}) {
  const { signal, timeoutMs = DEFAULT_TIMEOUT_MS, ...init } = options;
  const timeoutController = new AbortController();
  const timer = window.setTimeout(() => timeoutController.abort(), timeoutMs);

  if (signal) {
    if (signal.aborted) timeoutController.abort();
    else {
      signal.addEventListener("abort", () => timeoutController.abort(), {
        once: true,
      });
    }
  }

  try {
    return await fetch(url, { ...init, signal: timeoutController.signal });
  } finally {
    window.clearTimeout(timer);
  }
}
