import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { updateDoc } from 'firebase/firestore';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Book } from '../models/book';

import { AuthService } from './auth.service';
import { FIRESTORE } from '../core/firebase.client';
import { LibraryService } from './library.service';

interface Listener {
  path: string;
  next: (snapshot: { docs: { id: string; data: () => unknown }[] }) => void;
  unsubscribe: ReturnType<typeof vi.fn>;
}

const listeners = vi.hoisted(() => [] as Listener[]);

vi.mock('firebase/firestore', () => ({
  initializeFirestore: vi.fn(),
  persistentLocalCache: vi.fn(),
  persistentMultipleTabManager: vi.fn(),
  collection: vi.fn((_db: unknown, ...path: string[]) => ({ path: path.join('/') })),
  doc: vi.fn((_db: unknown, ...path: string[]) => ({ path: path.join('/') })),
  onSnapshot: vi.fn((ref: { path: string }, next: Listener['next']) => {
    const unsubscribe = vi.fn();
    listeners.push({ path: ref.path, next, unsubscribe });
    return unsubscribe;
  }),
  setDoc: vi.fn(async () => undefined),
  updateDoc: vi.fn(async () => undefined),
  deleteDoc: vi.fn(async () => undefined),
}));

function snapshotOf(books: Partial<Book>[]) {
  return { docs: books.map(({ id, ...data }) => ({ id: id!, data: () => data })) };
}

describe('LibraryService', () => {
  const userId = signal<string | null>(null);
  let library: LibraryService;

  beforeEach(() => {
    vi.clearAllMocks();
    listeners.length = 0;
    userId.set(null);
    TestBed.configureTestingModule({
      providers: [
        { provide: FIRESTORE, useValue: { name: 'fake-db' } },
        { provide: AuthService, useValue: { userId } },
      ],
    });
    library = TestBed.inject(LibraryService);
  });

  function login(uid: string | null): void {
    userId.set(uid);
    TestBed.tick();
  }

  it('fills the library from a snapshot, newest change first', () => {
    login('alice');
    listeners[0].next(
      snapshotOf([
        { id: 'OL1W', title: 'Old', shelf: 'want', updatedAt: 1 },
        { id: 'OL2W', title: 'New', shelf: 'reading', updatedAt: 5 },
      ]),
    );

    expect(library.loaded()).toBe(true);
    expect(library.books().map((b) => b.title)).toEqual(['New', 'Old']);
    expect(library.byShelf().reading.map((b) => b.id)).toEqual(['OL2W']);
    expect(library.byShelf().want.map((b) => b.id)).toEqual(['OL1W']);
    expect(library.byShelf().finished).toEqual([]);
  });

  it('switches to the new user and forgets the old library', () => {
    login('alice');
    listeners[0].next(snapshotOf([{ id: 'OL1W', title: 'Alice book', shelf: 'want' }]));

    login('bob');

    expect(listeners[0].unsubscribe).toHaveBeenCalled();
    expect(listeners[1].path).toBe('users/bob/books');
    expect(library.books()).toEqual([]);
    expect(library.loaded()).toBe(false);
  });

  it('updates a book and records when it changed', () => {
    login('alice');
    library.update('OL1W', { currentPage: 40 });
    expect(updateDoc).toHaveBeenCalledWith(
      { path: 'users/alice/books/OL1W' },
      { currentPage: 40, updatedAt: expect.any(Number) },
    );
  });
});
