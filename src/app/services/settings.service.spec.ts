import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SettingsService } from './settings.service';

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
  },
}));

describe('SettingsService', () => {
  let settings: SettingsService;

  beforeEach(() => {
    store.clear();
    document.documentElement.classList.remove('ion-palette-dark');
    settings = TestBed.inject(SettingsService);
  });

  it('falls back to defaults when saved data is corrupted', async () => {
    store.set('settings', '{broken');
    store.set('recentSearches', '"not an array"');

    await settings.initialize();

    expect(settings.yearlyGoal()).toBe(12);
    expect(settings.recentSearches()).toEqual([]);
  });

  it('saves the yearly goal and keeps it between 1 and 365', async () => {
    await settings.setYearlyGoal(25);
    expect(settings.yearlyGoal()).toBe(25);
    expect(JSON.parse(store.get('settings')!).yearlyGoal).toBe(25);

    await settings.setYearlyGoal(0);
    expect(settings.yearlyGoal()).toBe(1);

    await settings.setYearlyGoal(1000);
    expect(settings.yearlyGoal()).toBe(365);

    await settings.setYearlyGoal(7.6);
    expect(settings.yearlyGoal()).toBe(8);
  });

  describe('recent searches', () => {
    it('does not keep duplicates, ignoring letter case', async () => {
      await settings.addRecentSearch('Dune');
      await settings.addRecentSearch('hobbit');
      await settings.addRecentSearch('dune');
      expect(settings.recentSearches()).toEqual(['dune', 'hobbit']);
    });
  });
});
