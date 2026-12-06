import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CacheService } from './cache.service';

const store = vi.hoisted(() => new Map<string, string>());

vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: vi.fn(async ({ key }: { key: string }) => ({ value: store.get(key) ?? null })),
    set: vi.fn(async ({ key, value }: { key: string; value: string }) => {
      store.set(key, value);
    }),
    remove: vi.fn(async ({ key }: { key: string }) => {
      store.delete(key);
    }),
    keys: vi.fn(async () => ({ keys: [...store.keys()] })),
  },
}));

describe('CacheService', () => {
  let cache: CacheService;

  beforeEach(() => {
    store.clear();
    cache = TestBed.inject(CacheService);
  });

  afterEach(() => vi.useRealTimers());

  it('returns a saved value', async () => {
    await cache.set('search:dune', [{ title: 'Dune' }]);
    expect((await cache.get('search:dune'))?.value).toEqual([{ title: 'Dune' }]);
  });

  it('ignores entries older than maxAgeMs', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T10:00:00Z'));
    await cache.set('search:dune', []);
    vi.setSystemTime(new Date('2026-12-01T12:00:00Z'));

    expect(await cache.get('search:dune', 60 * 60 * 1000)).toBeNull();
  });

  it('removes corrupted data instead of crashing', async () => {
    store.set('cache:search:dune', '{oops');

    expect(await cache.get('search:dune')).toBeNull();
    expect(store.has('cache:search:dune')).toBe(false);
  });

  it('clear() removes only cache entries', async () => {
    store.set('settings', '{"yearlyGoal":10}');
    await cache.set('search:dune', []);

    await cache.clear();

    expect([...store.keys()]).toEqual(['settings']);
  });
});
