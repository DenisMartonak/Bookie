import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  IonLabel,
  IonList,
  IonNote,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  NavController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { book } from 'ionicons/icons';

import { authErrorMessage } from '../../core/auth-errors';
import { AuthService } from '../../services/auth.service';

type Mode = 'login' | 'register';

@Component({
  selector: 'app-login',
  templateUrl: 'login.page.html',
  styleUrls: ['login.page.scss'],
  imports: [
    ReactiveFormsModule,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonList,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonSpinner,
    IonNote,
    IonIcon,
  ],
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly nav = inject(NavController);

  readonly mode = signal<Mode>('login');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
    confirm: new FormControl('', { nonNullable: true }),
  });

  private readonly value = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });
  private readonly status = toSignal(this.form.statusChanges, { initialValue: this.form.status });

  readonly passwordsMismatch = computed(() => {
    const { password, confirm } = this.value();
    return this.mode() === 'register' && !!confirm && password !== confirm;
  });

  readonly canSubmit = computed(() => {
    const { password, confirm } = this.value();
    const passwordsOk = this.mode() === 'login' || password === confirm;
    return this.status() === 'VALID' && passwordsOk && !this.loading();
  });

  constructor() {
    addIcons({ book });
  }

  setMode(mode: Mode): void {
    this.mode.set(mode);
    this.error.set(null);
  }

  onModeChange(event: CustomEvent): void {
    this.setMode(event.detail.value === 'register' ? 'register' : 'login');
  }

  async submit(): Promise<void> {
    if (!this.canSubmit()) {
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);
    try {
      if (this.mode() === 'register') {
        await this.auth.register(email, password);
      } else {
        await this.auth.login(email, password);
      }
      this.form.reset();
      await this.nav.navigateRoot('/tabs/library');
    } catch (e) {
      const code = (e as { code?: string })?.code ?? '';
      this.error.set(authErrorMessage(code));
    } finally {
      this.loading.set(false);
    }
  }
}
