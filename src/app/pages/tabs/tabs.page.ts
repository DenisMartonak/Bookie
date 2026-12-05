import { Component, EnvironmentInjector, inject } from '@angular/core';
import { IonBadge, IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cloudOfflineOutline, library, search, settings, statsChart } from 'ionicons/icons';

import { LibraryService } from '../../services/library.service';
import { NetworkService } from '../../services/network.service';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, IonBadge],
})
export class TabsPage {
  public environmentInjector = inject(EnvironmentInjector);
  readonly network = inject(NetworkService);
  readonly library = inject(LibraryService);

  constructor() {
    addIcons({ library, search, statsChart, settings, cloudOfflineOutline });
  }
}
