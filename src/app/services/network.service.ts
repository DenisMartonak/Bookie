import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import type { PluginListenerHandle } from '@capacitor/core';
import { Network } from '@capacitor/network';

@Injectable({ providedIn: 'root' })
export class NetworkService {
  private readonly onlineState = signal(true);
  readonly online = this.onlineState.asReadonly();

  readonly ready: Promise<void>;

  private handle: PluginListenerHandle | null = null;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      void this.handle?.remove();
    });
    this.ready = this.start();
  }

  private async start(): Promise<void> {
    const status = await Network.getStatus();
    this.onlineState.set(status.connected);

    const handle = await Network.addListener('networkStatusChange', (s) =>
      this.onlineState.set(s.connected),
    );
    if (this.destroyed) {
      void handle.remove();
    } else {
      this.handle = handle;
    }
  }
}
