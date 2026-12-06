import { computed, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { LibraryService } from '../../services/library.service';
import type { Book, Shelf } from '../../models/book';

import { LibraryPage } from './library.page';

function book(id: string, title: string, shelf: Shelf, extra: Partial<Book> = {}): Book {
  return {
    id,
    title,
    authors: ['Someone'],
    coverId: null,
    totalPages: 200,
    shelf,
    currentPage: 50,
    rating: null,
    notes: [],
    addedAt: 1,
    startedAt: null,
    finishedAt: null,
    updatedAt: 1,
    ...extra,
  };
}

describe('LibraryPage', () => {
  let fixture: ComponentFixture<LibraryPage>;
  const books = signal<Book[]>([]);
  const loaded = signal(false);
  const fakeLibrary = {
    books,
    loaded,
    byShelf: computed(() => ({
      want: books().filter((b) => b.shelf === 'want'),
      reading: books().filter((b) => b.shelf === 'reading'),
      finished: books().filter((b) => b.shelf === 'finished'),
    })),
    remove: vi.fn(),
    restore: vi.fn(),
  };

  beforeEach(() => {
    books.set([]);
    loaded.set(false);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: LibraryService, useValue: fakeLibrary }],
    });
    fixture = TestBed.createComponent(LibraryPage);
    fixture.detectChanges();
  });

  function text(): string {
    return fixture.nativeElement.textContent;
  }

  it('shows an empty state with a link to search', () => {
    loaded.set(true);
    fixture.detectChanges();

    expect(text()).toContain('Nothing here yet');
    expect(text()).toContain("You're not reading anything right now.");
    expect(text()).toContain('Find a book');
  });

  it('shows only the books on the selected shelf', () => {
    books.set([
      book('1', 'Dune', 'reading'),
      book('2', 'Emma', 'want'),
      book('3', 'Ulysses', 'finished', { rating: 4, finishedAt: 5 }),
    ]);
    loaded.set(true);
    fixture.detectChanges();
    expect(text()).toContain('Dune');
    expect(text()).not.toContain('Emma');

    fixture.componentInstance.shelf.set('finished');
    fixture.detectChanges();
    expect(text()).toContain('Ulysses');
    expect(text()).not.toContain('Dune');
  });
});
