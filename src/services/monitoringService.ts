const recentErrorTimestamps = new Map<string, number>();
const DEDUPE_WINDOW_MS = 5000;
let listenersAttached = false;

function sanitizeErrorString(raw: unknown, maxLen: number): string {
  const str = typeof raw === 'string' ? raw : raw instanceof Error ? raw.message : String(raw || '');
  return str
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .trim()
    .slice(0, maxLen);
}

export function reportClientError(
  message: string,
  source = 'client_runtime',
  extra?: { view?: string; stack?: string }
): void {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  const cleanMessage = sanitizeErrorString(message, 400);
  if (!cleanMessage) return;

  const now = Date.now();
  const prev = recentErrorTimestamps.get(cleanMessage) || 0;
  if (now - prev < DEDUPE_WINDOW_MS) return;
  recentErrorTimestamps.set(cleanMessage, now);

  if (recentErrorTimestamps.size > 60) {
    const oldestKey = recentErrorTimestamps.keys().next().value;
    if (oldestKey) recentErrorTimestamps.delete(oldestKey);
  }

  const inferredView =
    extra?.view ||
    (typeof window !== 'undefined' ? window.location.hash.replace('#', '') || window.location.pathname : 'unknown');

  void fetch('/api/telemetry/error', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: cleanMessage,
      source: sanitizeErrorString(source, 64),
      view: sanitizeErrorString(inferredView, 64),
      stack: extra?.stack ? sanitizeErrorString(extra.stack, 1200) : undefined,
    }),
    keepalive: true,
  }).catch(() => {
    // Telemetry is strictly best-effort and must never throw
  });
}

export function initGlobalErrorMonitoring(): () => void {
  if (typeof window === 'undefined' || listenersAttached) {
    return () => {};
  }
  listenersAttached = true;

  const onWindowError = (event: ErrorEvent) => {
    const msg = event?.message || event?.error?.message;
    if (!msg) return;
    // Ignore benign ResizeObserver browser loop notifications or WebSocket HMR noise
    if (msg.includes('ResizeObserver loop') || msg.includes('WebSocket')) return;
    reportClientError(msg, 'window_onerror', {
      stack: event?.error?.stack || (event?.filename ? `${event.filename}:${event.lineno}:${event.colno}` : undefined),
    });
  };

  const onUnhandledRejection = (event: PromiseRejectionEvent) => {
    const reason = event?.reason;
    const msg =
      reason instanceof Error
        ? reason.message
        : typeof reason === 'string'
        ? reason
        : 'Unhandled promise rejection';
    if (!msg || msg.includes('AbortError')) return;
    reportClientError(msg, 'unhandled_rejection', {
      stack: reason instanceof Error ? reason.stack : undefined,
    });
  };

  window.addEventListener('error', onWindowError);
  window.addEventListener('unhandledrejection', onUnhandledRejection);

  return () => {
    window.removeEventListener('error', onWindowError);
    window.removeEventListener('unhandledrejection', onUnhandledRejection);
    listenersAttached = false;
  };
}
