import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthService } from '../../services/auth.service';

import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let fixture: ComponentFixture<LoginPage>;
  let page: LoginPage;
  const auth = {
    login: vi.fn(async () => undefined),
    register: vi.fn(async () => undefined),
  };
  const nav = { navigateRoot: vi.fn(async () => true) };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: NavController, useValue: nav },
      ],
    });
    fixture = TestBed.createComponent(LoginPage);
    page = fixture.componentInstance;
    fixture.detectChanges();
  });

  function submitButton(): HTMLIonButtonElement {
    return fixture.nativeElement.querySelector('ion-button[type="submit"]');
  }

  function fill(values: { email?: string; password?: string; confirm?: string }): void {
    page.form.patchValue(values);
    fixture.detectChanges();
  }

  it('keeps the button disabled until the form is valid', () => {
    expect(submitButton().disabled).toBe(true);

    fill({ email: 'not-an-email', password: 'secret1' });
    expect(submitButton().disabled).toBe(true);

    fill({ email: 'reader@example.com', password: '123' });
    expect(submitButton().disabled).toBe(true);

    fill({ email: 'reader@example.com', password: 'secret1' });
    expect(submitButton().disabled).toBe(false);
  });

  it('shows a readable error when Firebase rejects the login', async () => {
    auth.login.mockRejectedValueOnce({ code: 'auth/invalid-credential' });
    fill({ email: 'reader@example.com', password: 'wrong12' });

    await page.submit();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Wrong email or password.');
    expect(nav.navigateRoot).not.toHaveBeenCalled();
    expect(page.loading()).toBe(false);
  });
});
