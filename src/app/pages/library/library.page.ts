import { DatePipe, PercentPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonProgressBar,
  IonSegment,
  IonSegmentButton,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { bookOutline, star, trash } from 'ionicons/icons';

import { BookCoverComponent } from '../../components/book-cover/book-cover.component';
import { LibraryService } from '../../services/library.service';
import { progressRatio } from '../../core/progress';
import type { Book, Shelf } from '../../models/book';
import { SHELF_SHORT_LABELS, SHELVES } from '../../models/book';

const EMPTY_MESSAGES: Record<Shelf, string> = {
  reading: "You're not reading anything right now.",
  want: 'Save books you want to read later.',
  finished: 'Books you finish will show up here.',
};

@Component({
  selector: 'app-library',
  templateUrl: 'library.page.html',
  styleUrls: ['library.page.scss'],
  imports: [
    DatePipe,
    PercentPipe,
    RouterLink,
    BookCoverComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonBadge,
    IonList,
    IonItem,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonProgressBar,
    IonSkeletonText,
    IonButton,
    IonIcon,
  ],
})
export class LibraryPage {
  readonly library = inject(LibraryService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  readonly shelves = SHELVES;
  readonly shortLabels = SHELF_SHORT_LABELS;
  readonly emptyMessages = EMPTY_MESSAGES;
  readonly shelf = signal<Shelf>('reading');
  readonly skeletons = [1, 2, 3];
  readonly stars = [1, 2, 3, 4, 5];
  readonly progressRatio = progressRatio;

  constructor() {
    addIcons({ bookOutline, star, trash });
  }

  onShelfChange(event: CustomEvent): void {
    const value = event.detail.value as Shelf;
    if (SHELVES.includes(value)) {
      this.shelf.set(value);
    }
  }

  open(book: Book): void {
    this.router.navigate(['/book', book.id]);
  }

  async remove(book: Book, sliding: IonItemSliding): Promise<void> {
    await sliding.close();
    this.library.remove(book.id);

    const toast = await this.toasts.create({
      message: `"${book.title}" removed`,
      duration: 4000,
      position: 'bottom',
      buttons: [{ text: 'Undo', role: 'cancel', handler: () => this.library.restore(book) }],
    });
    await toast.present();
  }
}
