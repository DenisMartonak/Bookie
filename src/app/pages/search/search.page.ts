import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  IonButton,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSearchbar,
  IonSkeletonText,
  IonThumbnail,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cloudOfflineOutline, refreshOutline, searchOutline, timeOutline } from 'ionicons/icons';
import { Subject, catchError, map, of, startWith, switchMap, tap } from 'rxjs';

import { OpenLibraryService } from '../../services/open-library.service';
import { SettingsService } from '../../services/settings.service';
import type { SearchResult } from '../../models/book';
import { coverUrl } from '../../models/book';

type SearchStatus = 'idle' | 'loading' | 'done' | 'error';

interface SearchState {
  status: SearchStatus;
  results: SearchResult[];
}

@Component({
  selector: 'app-search',
  templateUrl: 'search.page.html',
  styleUrls: ['search.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonList,
    IonItem,
    IonLabel,
    IonThumbnail,
    IonSkeletonText,
    IonButton,
    IonIcon,
    IonChip,
  ],
})
export class SearchPage {
  private readonly openLibrary = inject(OpenLibraryService);
  private readonly router = inject(Router);
  readonly settings = inject(SettingsService);

  private readonly query$ = new Subject<string>();

  readonly query = signal('');
  readonly state = signal<SearchState>({ status: 'idle', results: [] });
  readonly skeletons = [1, 2, 3, 4, 5];
  readonly coverUrl = coverUrl;

  constructor() {
    addIcons({ searchOutline, cloudOfflineOutline, refreshOutline, timeOutline });

    this.query$
      .pipe(
        switchMap((q) => {
          if (!q.trim()) {
            return of<SearchState>({ status: 'idle', results: [] });
          }
          return this.openLibrary.search(q).pipe(
            tap(() => void this.settings.addRecentSearch(q)),
            map((results): SearchState => ({ status: 'done', results })),
            catchError(() => of<SearchState>({ status: 'error', results: [] })),
            startWith<SearchState>({ status: 'loading', results: [] }),
          );
        }),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((state) => this.state.set(state));
  }

  onSearch(event: CustomEvent): void {
    const value = (event.detail?.value as string | null | undefined) ?? '';
    this.query.set(value);
    this.query$.next(value);
  }

  searchFor(query: string): void {
    this.query.set(query);
    this.query$.next(query);
  }

  retry(): void {
    this.query$.next(this.query());
  }

  openBook(result: SearchResult): void {
    this.router.navigate(['/book', result.id], { state: { result } });
  }
}
