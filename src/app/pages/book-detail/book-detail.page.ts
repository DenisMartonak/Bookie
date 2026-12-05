import { DatePipe, PercentPipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonRange,
  IonRefresher,
  IonRefresherContent,
  IonSelect,
  IonSelectOption,
  IonSkeletonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  cloudOfflineOutline,
  star,
  starOutline,
  trashOutline,
} from 'ionicons/icons';

import { BookCoverComponent } from '../../components/book-cover/book-cover.component';
import { LibraryService } from '../../services/library.service';
import { NetworkService } from '../../services/network.service';
import { OpenLibraryService } from '../../services/open-library.service';
import { applyProgress, applyShelf, progressRatio } from '../../core/progress';
import type { Book, SearchResult, Shelf } from '../../models/book';
import { SHELF_LABELS, SHELVES } from '../../models/book';

type DescriptionState =
  { status: 'loading' } | { status: 'done'; text: string | null } | { status: 'error' };

const MAX_NOTE_LENGTH = 1000;

@Component({
  selector: 'app-book-detail',
  templateUrl: 'book-detail.page.html',
  styleUrls: ['book-detail.page.scss'],
  imports: [
    DatePipe,
    PercentPipe,
    FormsModule,
    RouterLink,
    BookCoverComponent,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonRange,
    IonInput,
    IonTextarea,
    IonButton,
    IonIcon,
    IonNote,
    IonSkeletonText,
    IonRefresher,
    IonRefresherContent,
  ],
})
export class BookDetailPage {
  private readonly library = inject(LibraryService);
  readonly network = inject(NetworkService);
  private readonly openLibrary = inject(OpenLibraryService);
  private readonly router = inject(Router);
  private readonly nav = inject(NavController);
  private readonly toasts = inject(ToastController);
  private readonly alerts = inject(AlertController);

  readonly id = input.required<string>();

  private readonly fromSearch: SearchResult | null =
    (this.router.getCurrentNavigation()?.extras.state?.['result'] as SearchResult | undefined) ??
    (history.state?.result as SearchResult | undefined) ??
    null;

  readonly book = computed<Book | undefined>(() =>
    this.library.books().find((b) => b.id === this.id()),
  );
  readonly libraryLoaded = this.library.loaded;

  readonly info = computed(() => {
    const book = this.book();
    if (book) {
      return book;
    }
    return this.fromSearch?.id === this.id() ? this.fromSearch : null;
  });

  readonly description = signal<DescriptionState>({ status: 'loading' });
  readonly descriptionText = computed(() => {
    const d = this.description();
    return d.status === 'done' ? d.text : null;
  });
  readonly noteText = signal('');
  readonly shelves = SHELVES;
  readonly labels = SHELF_LABELS;
  readonly stars = [1, 2, 3, 4, 5];
  readonly maxNoteLength = MAX_NOTE_LENGTH;
  readonly progress = computed(() => {
    const book = this.book();
    return book ? progressRatio(book) : null;
  });
  readonly sortedNotes = computed(() =>
    [...(this.book()?.notes ?? [])].sort((a, b) => b.createdAt - a.createdAt),
  );

  constructor() {
    addIcons({ star, starOutline, trashOutline, addCircleOutline, cloudOfflineOutline });
    effect(() => this.loadDescription(this.id()));
  }

  loadDescription(id: string, done?: () => void): void {
    this.description.set({ status: 'loading' });
    this.openLibrary.getWork(id).subscribe({
      next: (work) => {
        this.description.set({ status: 'done', text: work.description });
        done?.();
      },
      error: () => {
        this.description.set({ status: 'error' });
        done?.();
      },
    });
  }

  refresh(event: CustomEvent): void {
    const refresher = event.target as HTMLIonRefresherElement;
    this.loadDescription(this.id(), () => void refresher.complete());
  }

  addToShelf(shelf: Shelf): void {
    if (this.fromSearch) {
      this.library.add(this.fromSearch, shelf);
      void this.toast(`Added to ${SHELF_LABELS[shelf]}`);
    }
  }

  onShelfChange(event: CustomEvent): void {
    const book = this.book();
    const shelf = event.detail.value as Shelf;
    if (book && SHELVES.includes(shelf) && shelf !== book.shelf) {
      this.save(book, applyShelf(book, shelf, Date.now()));
    }
  }

  setPage(value: unknown): void {
    const book = this.book();
    if (book && value !== null && value !== '') {
      this.save(book, applyProgress(book, Number(value), Date.now()));
    }
  }

  setTotalPages(value: unknown): void {
    const book = this.book();
    if (!book) {
      return;
    }
    const total = Math.round(Number(value));
    const totalPages = value === '' || value === null || !(total > 0) ? null : total;
    this.save(book, {
      totalPages,
      currentPage: totalPages === null ? book.currentPage : Math.min(book.currentPage, totalPages),
    });
  }

  rate(stars: number): void {
    const book = this.book();
    if (!book) {
      return;
    }
    this.save(book, { rating: book.rating === stars ? null : stars });
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined);
  }

  addNote(): void {
    const book = this.book();
    const text = this.noteText().trim().slice(0, MAX_NOTE_LENGTH);
    if (!book || !text) {
      return;
    }
    this.save(book, { notes: [...book.notes, { text, createdAt: Date.now() }] });
    this.noteText.set('');
  }

  deleteNote(createdAt: number): void {
    const book = this.book();
    if (book) {
      this.save(book, { notes: book.notes.filter((n) => n.createdAt !== createdAt) });
    }
  }

  async confirmRemove(): Promise<void> {
    const book = this.book();
    if (!book) {
      return;
    }
    const alert = await this.alerts.create({
      header: 'Remove from library?',
      message: 'Your progress, rating and notes for this book will be deleted.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Remove',
          role: 'destructive',
          handler: () => {
            this.library.remove(book.id);
            void this.nav.navigateBack('/tabs/library');
          },
        },
      ],
    });
    await alert.present();
  }

  private save(book: Book, patch: Partial<Book>): void {
    if (Object.keys(patch).length === 0) {
      return;
    }
    this.library.update(book.id, patch);
    if (patch.shelf === 'finished' && book.shelf !== 'finished') {
      void this.celebrate();
    }
  }

  private async celebrate(): Promise<void> {
    void Haptics.notification({ type: NotificationType.Success }).catch(() => undefined);
    await this.toast('Finished! 🎉 Nice work.');
  }

  private async toast(message: string): Promise<void> {
    const toast = await this.toasts.create({ message, duration: 2000, position: 'bottom' });
    await toast.present();
  }
}
