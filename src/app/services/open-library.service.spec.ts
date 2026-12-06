import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CacheService } from './cache.service';
import { OpenLibraryService } from './open-library.service';

describe('OpenLibraryService', () => {
  let service: OpenLibraryService;
  let http: HttpTestingController;
  const cache = {
    set: vi.fn(async () => undefined),
    get: vi.fn<(key: string) => Promise<{ value: unknown; savedAt: number } | null>>(
      async () => null,
    ),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CacheService, useValue: cache },
      ],
    });
    service = TestBed.inject(OpenLibraryService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  it('searches Open Library and maps the results', async () => {
    const result = firstValueFrom(service.search('lord of the rings'));

    const req = http.expectOne(
      (r) =>
        r.url === 'https://openlibrary.org/search.json' &&
        r.params.get('q') === 'lord of the rings',
    );
    expect(req.request.params.get('limit')).toBe('20');
    expect(req.request.params.get('fields')).toBe(
      'key,title,author_name,cover_i,number_of_pages_median,first_publish_year',
    );
    req.flush({
      docs: [
        { key: '/works/OL27448W', title: 'The Lord of the Rings', author_name: ['J.R.R. Tolkien'] },
        { key: '/works/OL2W' },
      ],
    });

    const { results: books } = await result;
    expect(books.map((b) => b.title)).toEqual(['The Lord of the Rings']);
  });

  it('does not call the API for an empty query', async () => {
    expect(await firstValueFrom(service.search('   '))).toEqual({ results: [], cachedAt: null });
    http.expectNone(() => true);
  });

  describe('offline fallback', () => {
    const cachedDune = [
      { id: 'OL1W', title: 'Dune', authors: [], coverId: null, totalPages: null, year: null },
    ];

    it('returns cached results when the request fails', async () => {
      cache.get.mockResolvedValueOnce({ value: cachedDune, savedAt: 1234 });
      const result = firstValueFrom(service.search('Dune'));
      http.expectOne(() => true).error(new ProgressEvent('error'), { status: 0 });

      expect(await result).toEqual({ results: cachedDune, cachedAt: 1234 });
      expect(cache.get).toHaveBeenCalledWith('search:dune');
    });

    it('fails when there is nothing in the cache', async () => {
      const result = firstValueFrom(service.search('dune'));
      http.expectOne(() => true).error(new ProgressEvent('error'), { status: 0 });

      await expect(result).rejects.toBeTruthy();
    });
  });
});
