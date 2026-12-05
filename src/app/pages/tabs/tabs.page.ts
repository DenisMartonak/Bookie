import { Component, EnvironmentInjector, inject } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cloudOfflineOutline, library, search, settings, statsChart } from 'ionicons/icons';

import { NetworkService } from '../../services/network.service';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  public environmentInjector = inject(EnvironmentInjector);
  readonly network = inject(NetworkService);

  constructor() {
    addIcons({ library, search, statsChart, settings, cloudOfflineOutline });
  }
}
