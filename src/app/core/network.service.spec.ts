import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NetworkService } from './network.service';

type StatusListener = (status: { connected: boolean; connectionType: string }) => void;

const handlers = vi.hoisted(() => ({ listener: null as StatusListener | null, remove: vi.fn() }));

vi.mock('@capacitor/network', () => ({
  Network: {
    getStatus: vi.fn(async () => ({ connected: true, connectionType: 'wifi' })),
    addListener: vi.fn(async (_event: string, listener: StatusListener) => {
      handlers.listener = listener;
      return { remove: handlers.remove };
    }),
  },
}));

describe('NetworkService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    handlers.listener = null;
  });

  async function create(): Promise<NetworkService> {
    const service = TestBed.inject(NetworkService);
    await service.ready;
    return service;
  }

  it('follows connection changes', async () => {
    const network = await create();

    handlers.listener!({ connected: false, connectionType: 'none' });
    expect(network.online()).toBe(false);

    handlers.listener!({ connected: true, connectionType: 'cellular' });
    expect(network.online()).toBe(true);
  });
});
