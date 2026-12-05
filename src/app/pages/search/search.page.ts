import { DatePipe } from '@angular/common';
import { Component, DestroyRef, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  ActionSheetController,
  IonButton,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSkeletonText,
  IonThumbnail,
  ToastController,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  checkmarkCircle,
  cloudOfflineOutline,
  refreshOutline,
  searchOutline,
  timeOutline,
} from 'ionicons/icons';
import { Subject, catchError, map, of, startWith, switchMap, tap } from 'rxjs';

import { BookCoverComponent } from '../../components/book-cover/book-cover.component';
import { LibraryService } from '../../services/library.service';
import { NetworkService } from '../../services/network.service';
import { OpenLibraryService } from '../../services/open-library.service';
import { SettingsService } from '../../services/settings.service';
import type { SearchResult, Shelf } from '../../models/book';
import { SHELF_LABELS, SHELVES } from '../../models/book';

type SearchStatus = 'idle' | 'loading' | 'done' | 'error';

interface SearchState {
  status: SearchStatus;
  results: SearchResult[];
  cachedAt?: number | null;
}

@Component({
  selector: 'app-search',
  templateUrl: 'search.page.html',
  styleUrls: ['search.page.scss'],
  imports: [
    DatePipe,
    BookCoverComponent,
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
    IonRefresher,
    IonRefresherContent,
  ],
})
export class SearchPage {
  private readonly openLibrary = inject(OpenLibraryService);
  private readonly router = inject(Router);
  readonly settings = inject(SettingsService);
  readonly library = inject(LibraryService);
  readonly network = inject(NetworkService);
  private readonly actionSheets = inject(ActionSheetController);
  private readonly toasts = inject(ToastController);

  private readonly query$ = new Subject<string>();

  readonly query = signal('');
  readonly state = signal<SearchState>({ status: 'idle', results: [] });
  readonly skeletons = [1, 2, 3, 4, 5];

  private refresher: HTMLIonRefresherElement | null = null;

  constructor() {
    addIcons({
      searchOutline,
      cloudOfflineOutline,
      refreshOutline,
      timeOutline,
      addCircleOutline,
      checkmarkCircle,
    });

    this.query$
      .pipe(
        switchMap((q) => {
          if (!q.trim()) {
            return of<SearchState>({ status: 'idle', results: [] });
          }
          return this.openLibrary.search(q).pipe(
            tap(() => void this.settings.addRecentSearch(q)),
            map(({ results, cachedAt }): SearchState => ({ status: 'done', results, cachedAt })),
            catchError(() => of<SearchState>({ status: 'error', results: [] })),
            startWith<SearchState>({ status: 'loading', results: [] }),
          );
        }),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((state) => {
        this.state.set(state);
        if (state.status !== 'loading') {
          void this.refresher?.complete();
          this.refresher = null;
        }
      });

    effect(() => {
      if (this.network.online()) {
        untracked(() => {
          const { status, cachedAt } = this.state();
          if (status === 'error' || (status === 'done' && cachedAt)) {
            this.retry();
          }
        });
      }
    });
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

  refresh(event: CustomEvent): void {
    this.refresher = event.target as HTMLIonRefresherElement;
    if (this.query().trim()) {
      this.retry();
    } else {
      void this.refresher.complete();
      this.refresher = null;
    }
  }

  retry(): void {
    this.query$.next(this.query());
  }

  openBook(result: SearchResult): void {
    this.router.navigate(['/book', result.id], { state: { result } });
  }

  async addToLibrary(result: SearchResult, event: Event): Promise<void> {
    event.stopPropagation();
    const sheet = await this.actionSheets.create({
      header: `Add "${result.title}" to…`,
      buttons: [
        ...SHELVES.map((shelf) => ({ text: SHELF_LABELS[shelf], data: shelf })),
        { text: 'Cancel', role: 'cancel' },
      ],
    });
    await sheet.present();
    const { data, role } = await sheet.onDidDismiss();
    if (role === 'cancel' || !SHELVES.includes(data)) {
      return;
    }
    this.library.add(result, data);
    const toast = await this.toasts.create({
      message: `Added to ${SHELF_LABELS[data as Shelf]}`,
      duration: 2000,
      position: 'bottom',
    });
    await toast.present();
  }
}
