import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import { map, of, tap } from 'rxjs';

import type { SearchResult, WorkDetail } from '../models/book';

import { CacheService } from './cache.service';
import { mapSearchDoc, mapWork } from '../core/open-library.mapper';

const API = 'https://openlibrary.org';
const SEARCH_FIELDS = 'key,title,author_name,cover_i,number_of_pages_median,first_publish_year';

@Injectable({ providedIn: 'root' })
export class OpenLibraryService {
  private readonly http = inject(HttpClient);
  private readonly cache = inject(CacheService);

  search(query: string): Observable<SearchResult[]> {
    const q = query.trim();
    if (!q) {
      return of([]);
    }
    const params = new HttpParams().set('q', q).set('fields', SEARCH_FIELDS).set('limit', '20');

    return this.http.get<{ docs?: unknown[] }>(`${API}/search.json`, { params }).pipe(
      map((response) => (response.docs ?? []).map(mapSearchDoc)),
      map((results) => results.filter((r): r is SearchResult => r !== null)),
      tap((results) => void this.cache.set(searchKey(q), results)),
    );
  }

  getWork(id: string): Observable<WorkDetail> {
    return this.http.get<unknown>(`${API}/works/${encodeURIComponent(id)}.json`).pipe(
      map((json) => ({ ...mapWork(json), id })),
      tap((work) => void this.cache.set(workKey(id), work)),
    );
  }
}

function searchKey(query: string): string {
  return `search:${query.trim().toLowerCase()}`;
}

function workKey(id: string): string {
  return `work:${id}`;
}
