import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { BookCoverComponent } from './book-cover.component';

describe('BookCoverComponent', () => {
  it('shows the cover and falls back to a placeholder when it fails to load (offline)', () => {
    const fixture = TestBed.createComponent(BookCoverComponent);
    fixture.componentRef.setInput('coverId', 42);
    fixture.detectChanges();
    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(img.getAttribute('src')).toBe('https://covers.openlibrary.org/b/id/42-M.jpg');

    img.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(img.getAttribute('src')).toBe('assets/cover-placeholder.svg');
  });
});
