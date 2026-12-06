import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { LibraryService } from '../../services/library.service';
import { NetworkService } from '../../services/network.service';
import { OpenLibraryService } from '../../services/open-library.service';
import type { Book } from '../../models/book';

import { BookDetailPage } from './book-detail.page';

vi.mock('@capacitor/haptics', () => ({
  Haptics: { impact: vi.fn(async () => undefined), notification: vi.fn(async () => undefined) },
  ImpactStyle: { Light: 'LIGHT' },
  NotificationType: { Success: 'SUCCESS' },
}));

const dune: Book = {
  id: 'OL1W',
  title: 'Dune',
  authors: ['Frank Herbert'],
  coverId: null,
  totalPages: 500,
  shelf: 'reading',
  currentPage: 100,
  rating: 3,
  notes: [],
  addedAt: 1,
  startedAt: 1,
  finishedAt: null,
  updatedAt: 1,
};

describe('BookDetailPage', () => {
  let fixture: ComponentFixture<BookDetailPage>;
  let page: BookDetailPage;
  const books = signal<Book[]>([]);
  const library = { books, loaded: signal(true), update: vi.fn(), add: vi.fn(), remove: vi.fn() };
  const openLibrary = { getWork: vi.fn() };
  const online = signal(true);

  beforeEach(() => {
    vi.clearAllMocks();
    books.set([dune]);
    online.set(true);
    openLibrary.getWork.mockReturnValue(of({ id: 'OL1W', description: 'A desert planet.' }));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: LibraryService, useValue: library },
        { provide: OpenLibraryService, useValue: openLibrary },
        { provide: NetworkService, useValue: { online } },
      ],
    });
    fixture = TestBed.createComponent(BookDetailPage);
    page = fixture.componentInstance;
    fixture.componentRef.setInput('id', 'OL1W');
    fixture.detectChanges();
  });

  function text(): string {
    return fixture.nativeElement.textContent;
  }

  it('shows that changes will sync later while offline', () => {
    expect(text()).not.toContain('Offline');
    online.set(false);
    fixture.detectChanges();
    expect(text()).toContain('Offline – changes will sync later');
  });

  it('saves progress through the progress rules', () => {
    page.setPage('500');
    expect(library.update).toHaveBeenCalledWith('OL1W', {
      currentPage: 500,
      shelf: 'finished',
      finishedAt: expect.any(Number),
    });
  });
});
