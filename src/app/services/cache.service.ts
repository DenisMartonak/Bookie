import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

const PREFIX = 'cache:';

export interface CacheEntry<T> {
  value: T;
  savedAt: number;
}

@Injectable({ providedIn: 'root' })
export class CacheService {
  async set<T>(key: string, value: T): Promise<void> {
    const entry: CacheEntry<T> = { value, savedAt: Date.now() };
    await Preferences.set({ key: PREFIX + key, value: JSON.stringify(entry) });
  }

  async get<T>(key: string, maxAgeMs?: number): Promise<CacheEntry<T> | null> {
    const { value } = await Preferences.get({ key: PREFIX + key });
    if (value === null) {
      return null;
    }

    const entry = this.parse<T>(value);
    if (!entry) {
      await Preferences.remove({ key: PREFIX + key });
      return null;
    }

    if (maxAgeMs !== undefined && Date.now() - entry.savedAt > maxAgeMs) {
      return null;
    }
    return entry;
  }

  async clear(): Promise<void> {
    const { keys } = await Preferences.keys();
    await Promise.all(
      keys.filter((k) => k.startsWith(PREFIX)).map((key) => Preferences.remove({ key })),
    );
  }

  private parse<T>(raw: string): CacheEntry<T> | null {
    try {
      const data: unknown = JSON.parse(raw);
      if (
        typeof data === 'object' &&
        data !== null &&
        'value' in data &&
        'savedAt' in data &&
        typeof data.savedAt === 'number'
      ) {
        return data as CacheEntry<T>;
      }
      return null;
    } catch {
      return null;
    }
  }
}
