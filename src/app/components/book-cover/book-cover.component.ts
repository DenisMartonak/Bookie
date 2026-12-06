import { Component, computed, input, signal } from '@angular/core';

import { coverUrl } from '../../models/book';

const PLACEHOLDER = 'assets/cover-placeholder.svg';

@Component({
  selector: 'app-book-cover',
  template: `<img [src]="src()" [alt]="alt()" loading="lazy" (error)="failed.set(true)" />`,
  styles: `
    :host {
      display: block;
      aspect-ratio: 2 / 3;
      border-radius: 4px;
      overflow: hidden;
      background: var(--ion-background-color-step-100, #eee);
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  `,
})
export class BookCoverComponent {
  readonly coverId = input.required<number | null>();
  readonly size = input<'S' | 'M' | 'L'>('M');
  readonly alt = input('');

  protected readonly failed = signal(false);
  protected readonly src = computed(() =>
    this.failed() ? PLACEHOLDER : (coverUrl(this.coverId(), this.size()) ?? PLACEHOLDER),
  );
}
