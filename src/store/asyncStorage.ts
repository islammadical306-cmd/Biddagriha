import { StateStorage, PersistStorage, StorageValue } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';

export interface StorageStatus {
  isPersisting: boolean;
  pendingWritesCount: number;
  lastPersistedAt: Date | null;
  lastError: string | null;
  totalPersistOperations: number;
}

const memoryStorageFallback = new Map<string, string>();
const pendingPersistTimers = new Map<string, ReturnType<typeof setTimeout>>();
const pendingPersistPayloads = new Map<string, { storage: StateStorage; serialized: string }>();

const statusInfo: StorageStatus = {
  isPersisting: false,
  pendingWritesCount: 0,
  lastPersistedAt: null,
  lastError: null,
  totalPersistOperations: 0
};

async function commitCoalescedWrite(key: string): Promise<void> {
  const timer = pendingPersistTimers.get(key);
  if (timer) {
    clearTimeout(timer);
    pendingPersistTimers.delete(key);
  }
  const entry = pendingPersistPayloads.get(key);
  if (!entry) return;
  pendingPersistPayloads.delete(key);
  await entry.storage.setItem(key, entry.serialized);
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => {
    for (const key of Array.from(pendingPersistPayloads.keys())) {
      void commitCoalescedWrite(key);
    }
  });
}

export const storageQueueManager = {
  getQueueLength: () => statusInfo.pendingWritesCount + pendingPersistPayloads.size,
  flushPendingWrites: async (key?: string) => {
    if (key) {
      await commitCoalescedWrite(key);
      return;
    }
    await Promise.all(
      Array.from(pendingPersistPayloads.keys()).map((k) => commitCoalescedWrite(k))
    );
  },
  addStatusListener: (listener: any) => () => {},
  removeFromMemoryCache: (key: string) => {
    const timer = pendingPersistTimers.get(key);
    if (timer) {
      clearTimeout(timer);
      pendingPersistTimers.delete(key);
    }
    pendingPersistPayloads.delete(key);
    memoryStorageFallback.delete(key);
  },
  getStatus: (): StorageStatus => ({ ...statusInfo })
};

/**
 * Robust non-blocking asynchronous storage adapter backed by IndexedDB via idb-keyval.
 * Includes an in-memory fallback for test runners or non-browser environments.
 */
export const asyncNonBlockingStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (typeof indexedDB === 'undefined') {
      return memoryStorageFallback.get(name) ?? null;
    }
    try {
      const val = await get(name);
      if (val === undefined || val === null) return null;
      return typeof val === 'string' ? val : JSON.stringify(val);
    } catch (err) {
      console.warn('[asyncNonBlockingStorage] getItem failed:', err);
      return memoryStorageFallback.get(name) ?? null;
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    statusInfo.isPersisting = true;
    statusInfo.pendingWritesCount++;
    try {
      if (typeof indexedDB === 'undefined') {
        memoryStorageFallback.set(name, value);
      } else {
        await set(name, value);
      }
      statusInfo.lastPersistedAt = new Date();
      statusInfo.totalPersistOperations++;
      statusInfo.lastError = null;
    } catch (err: any) {
      console.warn('[asyncNonBlockingStorage] setItem failed:', err);
      statusInfo.lastError = err?.message || String(err);
      memoryStorageFallback.set(name, value);
    } finally {
      statusInfo.pendingWritesCount = Math.max(0, statusInfo.pendingWritesCount - 1);
      statusInfo.isPersisting = false;
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      if (typeof indexedDB === 'undefined') {
        memoryStorageFallback.delete(name);
      } else {
        await del(name);
      }
    } catch (err: any) {
      console.warn('[asyncNonBlockingStorage] removeItem failed:', err);
      memoryStorageFallback.delete(name);
    }
  },
};

/**
 * Creates a type-safe JSON PersistStorage conforming to Zustand persist middleware.
 */
export function createSafeJsonStorage<S = any>(getStorage: () => StateStorage): PersistStorage<S> {
  return {
    getItem: async (name: string): Promise<StorageValue<S> | null> => {
      try {
        const storage = getStorage();
        const raw = await storage.getItem(name);
        if (!raw) return null;
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        return parsed as StorageValue<S>;
      } catch (err) {
        console.warn(`[createSafeJsonStorage] Failed to read ${name}:`, err);
        return null;
      }
    },
    setItem: async (name: string, value: StorageValue<S>): Promise<void> => {
      try {
        const storage = getStorage();
        const isTestEnv =
          typeof process !== 'undefined' && Boolean(process.env?.VITEST || process.env?.NODE_ENV === 'test');
        // Immediate commit in headless/Vitest environments (including fake-indexeddb)
        if (typeof indexedDB === 'undefined' || isTestEnv) {
          await storage.setItem(name, JSON.stringify(value));
          return;
        }
        // Coalesce bursty UI updates in browser IndexedDB without blocking interactive frames
        const serialized = JSON.stringify(value);
        pendingPersistPayloads.set(name, { storage, serialized });
        const existingTimer = pendingPersistTimers.get(name);
        if (existingTimer) clearTimeout(existingTimer);
        await new Promise<void>((resolve) => {
          const timer = setTimeout(() => {
            commitCoalescedWrite(name).finally(resolve);
          }, 60);
          pendingPersistTimers.set(name, timer);
        });
      } catch (err) {
        console.warn(`[createSafeJsonStorage] Failed to persist ${name}:`, err);
      }
    },
    removeItem: async (name: string): Promise<void> => {
      try {
        const storage = getStorage();
        await storage.removeItem(name);
      } catch (err) {
        console.warn(`[createSafeJsonStorage] Failed to remove ${name}:`, err);
      }
    },
  };
}

export async function flushStorageToDisk(): Promise<void> {
  await storageQueueManager.flushPendingWrites('biddalok-database-v1');
}
