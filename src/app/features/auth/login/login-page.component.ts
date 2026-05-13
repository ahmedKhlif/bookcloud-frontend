import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  NgZone,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthToastService } from '../../../core/services/auth-toast.service';
import { LoginPageAnimations } from '../../../shared/animations/gsap/login-page.animations';
import { LoginLibraryScene } from '../../../shared/animations/three/login-library-scene';

@Component({
  selector: 'app-login-page',
  templateUrl: './login-page.component.html',
  styleUrls: ['./login-page.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('canvasHost', { static: true })
  canvasHost!: ElementRef<HTMLDivElement>;
  @ViewChild('emailInput') emailInput?: ElementRef<HTMLInputElement>;
  @ViewChild('pwdInput') pwdInput?: ElementRef<HTMLInputElement>;
  @ViewChild('submitBtn') submitBtn?: ElementRef<HTMLButtonElement>;
  @ViewChild('forgotSheet') forgotSheet?: ElementRef<HTMLElement>;
  @ViewChild('forgotEnvelope') forgotEnvelope?: ElementRef<HTMLElement>;
  @ViewChild('forgotEmailInput')
  forgotEmailInput?: ElementRef<HTMLInputElement>;

  constructor(
    private readonly zone: NgZone,

    private readonly fb: FormBuilder,

    private readonly auth: AuthService,

    private readonly router: Router,

    private readonly toast: AuthToastService,

    private readonly cdr: ChangeDetectorRef,
  ) {}

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    remember: [false],
  });

  readonly forgotEmailForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  loading = false;
  forgotModalOpen = false;
  forgotSuccess = false;
  forgotLoading = false;
  showPassword = false;
  useThree = true;
  emailFocused = false;
  pwdFocused = false;

  private readonly animations = new LoginPageAnimations();
  private scene?: LoginLibraryScene;

  ngOnInit(): void {
    const redirectError = this.auth.consumeRedirectError();
    if (redirectError) {
      this.toast.showPlain(redirectError, 'error');
    }
    void this.redirectIfAlreadySignedIn();
  }

  /** Wait for auth bootstrap, then send signed-in users away from `/login`. */
  private async redirectIfAlreadySignedIn(): Promise<void> {
    await this.auth.redirectHandled;
    await this.auth.authStateReady();
    if (await this.auth.isLoggedIn()) {
      await this.router.navigateByUrl('/home');
    }
  }

  ngAfterViewInit(): void {
    this.useThree =
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 768px)').matches;
    if (this.useThree) {
      this.zone.runOutsideAngular(() => {
        this.scene = new LoginLibraryScene(this.canvasHost.nativeElement);
        this.scene.init();
      });
    }
    this.zone.runOutsideAngular(() => {
      this.animations.init({
        submitButton: this.submitBtn?.nativeElement,
        googleButton: document.querySelector(
          '.btn-google',
        ) as HTMLElement | null,
      });
    });
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(ev: KeyboardEvent): void {
    if (ev.key === 'Escape' && this.forgotModalOpen) {
      ev.preventDefault();
      void this.closeForgotModal();
    }
  }

  togglePwdVisibility(): void {
    this.showPassword = !this.showPassword;
    this.animations.togglePassword(
      document.querySelector('.eye-toggle'),
      this.showPassword,
    );
    this.cdr.markForCheck();
  }

  async submit(): Promise<void> {
    if (this.loginForm.invalid) {
      this.animations.shakeCard(document.querySelector('.login-card'));
      return;
    }
    const { email, password } = this.loginForm.getRawValue();
    this.loading = true;
    this.cdr.markForCheck();
    try {
      await this.auth.signInWithEmail(email, password);
      await this.animations.successTransition(
        document.querySelector('.login-card'),
      );
      await this.router.navigateByUrl('/home');
    } catch (e: unknown) {
      this.showAuthError(e);
      this.animations.shakeCard(document.querySelector('.login-card'));
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  async google(): Promise<void> {
    this.loading = true;
    this.cdr.markForCheck();
    try {
      await this.auth.signInWithGoogle();
      await this.auth.authStateReady();
      if (this.auth.currentUser) {
        await this.animations.successTransition(
          document.querySelector('.login-card'),
        );
        await this.router.navigateByUrl('/home');
      }
    } catch (e: unknown) {
      this.showAuthError(e);
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  openForgotModal(): void {
    const prefilled = this.loginForm.controls.email.value?.trim() ?? '';
    this.forgotEmailForm.reset({ email: prefilled });
    this.forgotSuccess = false;
    this.forgotModalOpen = true;
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
    this.cdr.detectChanges();
    queueMicrotask(() => {
      this.zone.runOutsideAngular(() => {
        this.animations.openForgotModal(
          document.querySelector('.forgot-reset-backdrop'),
          this.forgotSheet?.nativeElement ?? null,
        );
      });
      this.zone.run(() => {
        this.forgotEmailInput?.nativeElement?.focus();
        this.cdr.markForCheck();
      });
    });
  }

  async closeForgotModal(): Promise<void> {
    if (!this.forgotModalOpen) {
      return;
    }
    await this.animations.closeForgotModal(
      document.querySelector('.forgot-reset-backdrop'),
      this.forgotSheet?.nativeElement ?? null,
      this.forgotEnvelope?.nativeElement ?? null,
    );
    this.zone.run(() => {
      this.forgotModalOpen = false;
      this.forgotSuccess = false;
      this.forgotEmailForm.reset({ email: '' });
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
      this.cdr.markForCheck();
    });
  }

  async submitForgotReset(): Promise<void> {
    if (this.forgotEmailForm.invalid) {
      this.forgotEmailForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }
    const email = this.forgotEmailForm.getRawValue().email.trim();
    this.forgotLoading = true;
    this.cdr.markForCheck();
    try {
      await this.auth.sendPasswordReset(email);
      this.forgotSuccess = true;
      this.cdr.detectChanges();
      this.zone.runOutsideAngular(() =>
        this.animations.playForgotSuccess(
          this.forgotEnvelope?.nativeElement ?? null,
        ),
      );
    } catch (e: unknown) {
      this.showAuthError(e);
    } finally {
      this.forgotLoading = false;
      this.cdr.markForCheck();
    }
  }

  private showAuthError(error: unknown): void {
    const authError = error as { code?: string; message?: string };
    if (authError?.message) {
      this.toast.showPlain(authError.message, 'error');
      return;
    }
    this.toast.showAuthError(authError?.code ?? '');
  }

  ripple(ev: MouseEvent): void {
    const btn = ev.currentTarget as HTMLElement;
    this.animations.ripple(btn, ev);
  }

  ngOnDestroy(): void {
    if (this.forgotModalOpen && typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
    this.animations.destroy();
    this.scene?.destroy();
  }
}
