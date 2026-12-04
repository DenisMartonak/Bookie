import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

const SETTINGS_KEY = 'settings';
const RECENT_KEY = 'recentSearches';
const MAX_RECENT = 8;
const DEFAULT_GOAL = 12;

interface StoredSettings {
  yearlyGoal: number;
  darkMode: boolean;
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly _yearlyGoal = signal(DEFAULT_GOAL);
  private readonly _darkMode = signal(false);
  private readonly _recentSearches = signal<string[]>([]);

  readonly yearlyGoal = this._yearlyGoal.asReadonly();
  readonly darkMode = this._darkMode.asReadonly();
  readonly recentSearches = this._recentSearches.asReadonly();

  async load(): Promise<void> {
    const stored = await this.readJson(SETTINGS_KEY);
    if (typeof stored === 'object' && stored !== null) {
      const s = stored as Partial<Record<keyof StoredSettings, unknown>>;
      if (typeof s.yearlyGoal === 'number' && Number.isFinite(s.yearlyGoal)) {
        this._yearlyGoal.set(clampGoal(s.yearlyGoal));
      }
      if (typeof s.darkMode === 'boolean') {
        this._darkMode.set(s.darkMode);
      }
    }
    this.applyDarkMode();

    const recent = await this.readJson(RECENT_KEY);
    if (Array.isArray(recent)) {
      this._recentSearches.set(recent.filter((q): q is string => typeof q === 'string').slice(0, MAX_RECENT));
    }
  }

  async setYearlyGoal(goal: number): Promise<void> {
    if (!Number.isFinite(goal)) {
      return;
    }
    this._yearlyGoal.set(clampGoal(goal));
    await this.saveSettings();
  }

  async setDarkMode(on: boolean): Promise<void> {
    this._darkMode.set(on);
    this.applyDarkMode();
    await this.saveSettings();
  }

  async addRecentSearch(query: string): Promise<void> {
    const q = query.trim();
    if (!q) {
      return;
    }
    const others = this._recentSearches().filter((r) => r.toLowerCase() !== q.toLowerCase());
    const updated = [q, ...others].slice(0, MAX_RECENT);
    this._recentSearches.set(updated);
    await Preferences.set({ key: RECENT_KEY, value: JSON.stringify(updated) });
  }

  async clearRecentSearches(): Promise<void> {
    this._recentSearches.set([]);
    await Preferences.remove({ key: RECENT_KEY });
  }

  private applyDarkMode(): void {
    document.documentElement.classList.toggle('ion-palette-dark', this._darkMode());
  }

  private async saveSettings(): Promise<void> {
    const data: StoredSettings = { yearlyGoal: this._yearlyGoal(), darkMode: this._darkMode() };
    await Preferences.set({ key: SETTINGS_KEY, value: JSON.stringify(data) });
  }

  private async readJson(key: string): Promise<unknown> {
    const { value } = await Preferences.get({ key });
    if (value === null) {
      return null;
    }
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
}

function clampGoal(goal: number): number {
  return Math.min(365, Math.max(1, Math.round(goal)));
}
