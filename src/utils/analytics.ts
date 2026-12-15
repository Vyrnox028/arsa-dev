export interface AnalyticsEvent {
  id: string;
  name: string;
  props?: Record<string, string | number | boolean>;
  timestamp: string;
}

const MAX_EVENTS = 100;
const STORAGE_KEY = 'arsa_analytics_stub_v1';

export function trackEvent(name: string, props?: Record<string, string | number | boolean>): void {
  try {
    const entry: AnalyticsEvent = {
      id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      props,
      timestamp: new Date().toISOString()
    };
    const existingRaw = localStorage.getItem(STORAGE_KEY);
    const list: AnalyticsEvent[] = existingRaw ? JSON.parse(existingRaw) : [];
    const next = [entry, ...list].slice(0, MAX_EVENTS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // non-fatal stub
  }
}

export function getAnalyticsHistory(): AnalyticsEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
