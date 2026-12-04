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
  private readonly yearlyGoalState = signal(DEFAULT_GOAL);
  private readonly darkModeState = signal(false);
  private readonly recentSearchesState = signal<string[]>([]);
  private initializationPromise: Promise<void> | null = null;

  readonly yearlyGoal = this.yearlyGoalState.asReadonly();
  readonly darkMode = this.darkModeState.asReadonly();
  readonly recentSearches = this.recentSearchesState.asReadonly();

  initialize(): Promise<void> {
    this.initializationPromise ??= this.load();
    return this.initializationPromise;
  }

  async setYearlyGoal(goal: number): Promise<void> {
    if (!Number.isFinite(goal)) {
      return;
    }
    await this.initialize();
    this.yearlyGoalState.set(clampGoal(goal));
    await this.saveSettings();
  }

  async setDarkMode(on: boolean): Promise<void> {
    await this.initialize();
    this.darkModeState.set(on);
    this.applyDarkMode();
    await this.saveSettings();
  }

  async addRecentSearch(query: string): Promise<void> {
    const q = query.trim();
    if (!q) {
      return;
    }
    await this.initialize();
    const others = this.recentSearchesState().filter((r) => r.toLowerCase() !== q.toLowerCase());
    const updated = [q, ...others].slice(0, MAX_RECENT);
    this.recentSearchesState.set(updated);
    await Preferences.set({ key: RECENT_KEY, value: JSON.stringify(updated) });
  }

  async clearRecentSearches(): Promise<void> {
    await this.initialize();
    this.recentSearchesState.set([]);
    await Preferences.remove({ key: RECENT_KEY });
  }

  private async load(): Promise<void> {
    const stored = await this.readJson(SETTINGS_KEY);
    if (typeof stored === 'object' && stored !== null) {
      const s = stored as Partial<Record<keyof StoredSettings, unknown>>;
      if (typeof s.yearlyGoal === 'number' && Number.isFinite(s.yearlyGoal)) {
        this.yearlyGoalState.set(clampGoal(s.yearlyGoal));
      }
      if (typeof s.darkMode === 'boolean') {
        this.darkModeState.set(s.darkMode);
      }
    }
    this.applyDarkMode();

    const recent = await this.readJson(RECENT_KEY);
    if (Array.isArray(recent)) {
      this.recentSearchesState.set(
        recent.filter((q): q is string => typeof q === 'string').slice(0, MAX_RECENT),
      );
    }
  }

  private applyDarkMode(): void {
    document.documentElement.classList.toggle('ion-palette-dark', this.darkModeState());
  }

  private async saveSettings(): Promise<void> {
    const data: StoredSettings = {
      yearlyGoal: this.yearlyGoalState(),
      darkMode: this.darkModeState(),
    };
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
