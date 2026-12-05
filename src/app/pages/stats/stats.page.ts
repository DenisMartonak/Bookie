import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonRow,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { bookOutline, documentTextOutline, libraryOutline, star } from 'ionicons/icons';

import { BookCoverComponent } from '../../components/book-cover/book-cover.component';
import { ProgressRingComponent } from '../../components/progress-ring/progress-ring.component';
import { LibraryService } from '../../services/library.service';
import { SettingsService } from '../../services/settings.service';
import { averageRating, finishedInYear, goalProgress, pagesRead } from '../../core/stats';
import type { Book } from '../../models/book';

@Component({
  selector: 'app-stats',
  templateUrl: 'stats.page.html',
  styleUrls: ['stats.page.scss'],
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    BookCoverComponent,
    ProgressRingComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonButton,
  ],
})
export class StatsPage {
  private readonly library = inject(LibraryService);
  private readonly settings = inject(SettingsService);
  private readonly router = inject(Router);

  readonly year = new Date().getFullYear();
  readonly loaded = this.library.loaded;
  readonly goal = this.settings.yearlyGoal;
  readonly hasBooks = computed(() => this.library.books().length > 0);
  readonly finishedThisYear = computed(() => finishedInYear(this.library.books(), this.year));
  readonly progress = computed(() => goalProgress(this.finishedThisYear().length, this.goal()));
  readonly remaining = computed(() => Math.max(0, this.goal() - this.finishedThisYear().length));
  readonly pages = computed(() => pagesRead(this.library.books()));
  readonly rating = computed(() => averageRating(this.library.books()));
  readonly counts = computed(() => {
    const shelves = this.library.byShelf();
    return {
      reading: shelves.reading.length,
      want: shelves.want.length,
      finished: shelves.finished.length,
    };
  });

  constructor() {
    addIcons({ bookOutline, documentTextOutline, libraryOutline, star });
  }

  open(book: Book): void {
    this.router.navigate(['/book', book.id]);
  }
}
