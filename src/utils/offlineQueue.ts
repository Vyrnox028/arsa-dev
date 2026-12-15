import { OfflineQueuedAction } from '../types';

const QUEUE_KEY = 'arsa_offline_queue_v1';
const PAGE_CACHE_KEY = 'arsa_page_cache_v1';

export function readOfflineQueue(): OfflineQueuedAction[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function writeOfflineQueue(queue: OfflineQueuedAction[]): void {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // ignore storage quota
  }
}

export function enqueueOfflineAction(action: Omit<OfflineQueuedAction, 'id' | 'createdAt'>): OfflineQueuedAction[] {
  const next: OfflineQueuedAction[] = [
    ...readOfflineQueue(),
    {
      ...action,
      id: `oq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString()
    }
  ];
  writeOfflineQueue(next);
  return next;
}

export function cacheRecentPage(tabId: string, snapshot: unknown): void {
  try {
    const raw = localStorage.getItem(PAGE_CACHE_KEY);
    const cache: Record<string, { updatedAt: string; snapshot: unknown }> = raw ? JSON.parse(raw) : {};
    cache[tabId] = { updatedAt: new Date().toISOString(), snapshot };
    const entries = Object.entries(cache).slice(-10);
    localStorage.setItem(PAGE_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // ignore
  }
}

export function getCachedPages(): Record<string, { updatedAt: string; snapshot: unknown }> {
  try {
    const raw = localStorage.getItem(PAGE_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}
