import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import { catchError, from, map, of, tap, timeout } from 'rxjs';

import type { SearchResult, WorkDetail } from '../models/book';

import { CacheService } from './cache.service';
import { mapSearchDoc, mapWork } from '../core/open-library.mapper';

const API = 'https://openlibrary.org';
const SEARCH_FIELDS = 'key,title,author_name,cover_i,number_of_pages_median,first_publish_year';
const REQUEST_TIMEOUT_MS = 15_000;

export interface SearchResponse {
  results: SearchResult[];
  cachedAt: number | null;
}

export type WorkResponse = WorkDetail & { cachedAt: number | null };

@Injectable({ providedIn: 'root' })
export class OpenLibraryService {
  private readonly http = inject(HttpClient);
  private readonly cache = inject(CacheService);

  search(query: string): Observable<SearchResponse> {
    const q = query.trim();
    if (!q) {
      return of({ results: [], cachedAt: null });
    }
    const key = searchKey(q);
    const params = new HttpParams().set('q', q).set('fields', SEARCH_FIELDS).set('limit', '20');

    return this.http.get<{ docs?: unknown[] }>(`${API}/search.json`, { params }).pipe(
      timeout(REQUEST_TIMEOUT_MS),
      map((response) => (response.docs ?? []).map(mapSearchDoc)),
      map((results) => results.filter((r): r is SearchResult => r !== null)),
      tap((results) => void this.cache.set(key, results)),
      map((results) => ({ results, cachedAt: null })),
      catchError((error) =>
        this.fromCache<SearchResult[], SearchResponse>(key, error, (results, cachedAt) => ({
          results,
          cachedAt,
        })),
      ),
    );
  }

  getWork(id: string): Observable<WorkResponse> {
    const key = workKey(id);
    return this.http.get<unknown>(`${API}/works/${encodeURIComponent(id)}.json`).pipe(
      timeout(REQUEST_TIMEOUT_MS),
      map((json) => ({ ...mapWork(json), id })),
      tap((work) => void this.cache.set(key, work)),
      map((work) => ({ ...work, cachedAt: null })),
      catchError((error) =>
        this.fromCache<WorkDetail, WorkResponse>(key, error, (work, cachedAt) => ({
          ...work,
          cachedAt,
        })),
      ),
    );
  }

  private fromCache<T, R>(
    key: string,
    error: unknown,
    wrap: (value: T, cachedAt: number) => R,
  ): Observable<R> {
    return from(this.cache.get<T>(key)).pipe(
      map((entry) => {
        if (!entry) {
          throw error;
        }
        return wrap(entry.value, entry.savedAt);
      }),
    );
  }
}

function searchKey(query: string): string {
  return `search:${query.trim().toLowerCase()}`;
}

function workKey(id: string): string {
  return `work:${id}`;
}
