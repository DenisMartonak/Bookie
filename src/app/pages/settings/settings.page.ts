import { Component, inject, signal } from '@angular/core';
import {
  AlertController,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonTitle,
  IonToggle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  flagOutline,
  logOutOutline,
  moonOutline,
  personCircleOutline,
  trashOutline,
} from 'ionicons/icons';

import { AuthService } from '../../services/auth.service';
import { CacheService } from '../../services/cache.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-settings',
  templateUrl: 'settings.page.html',
  styleUrls: ['settings.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonInput,
    IonToggle,
    IonNote,
    IonButton,
    IonIcon,
  ],
})
export class SettingsPage {
  readonly settings = inject(SettingsService);
  readonly auth = inject(AuthService);
  private readonly cache = inject(CacheService);
  private readonly nav = inject(NavController);
  private readonly alerts = inject(AlertController);
  private readonly toasts = inject(ToastController);

  readonly goalError = signal<string | null>(null);

  constructor() {
    addIcons({ flagOutline, moonOutline, trashOutline, personCircleOutline, logOutOutline });
  }

  async onGoalChange(event: CustomEvent): Promise<void> {
    const raw = String(event.detail?.value ?? '').trim();
    const goal = Number(raw);
    if (!raw || !Number.isInteger(goal) || goal < 1 || goal > 365) {
      this.goalError.set('Enter a whole number between 1 and 365.');
      return;
    }
    this.goalError.set(null);
    await this.settings.setYearlyGoal(goal);
  }

  async onDarkModeChange(event: CustomEvent): Promise<void> {
    await this.settings.setDarkMode(event.detail.checked === true);
  }

  async confirmClearCache(): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Clear saved data?',
      message: 'Cached search results, book descriptions and recent searches will be removed.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Clear', role: 'destructive', handler: () => void this.clearCache() },
      ],
    });
    await alert.present();
  }

  async confirmLogout(): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Log out?',
      message: 'Your library stays saved in your account.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Log out', role: 'destructive', handler: () => void this.logout() },
      ],
    });
    await alert.present();
  }

  private async logout(): Promise<void> {
    await this.auth.logout();
    await this.nav.navigateRoot('/login');
  }

  private async clearCache(): Promise<void> {
    await this.cache.clear();
    await this.settings.clearRecentSearches();
    const toast = await this.toasts.create({
      message: 'Saved data cleared',
      duration: 2000,
      position: 'bottom',
    });
    await toast.present();
  }
}
