import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthToastService } from '../../../core/services/auth-toast.service';
import { RegisterPageAnimations } from '../../../shared/animations/gsap/register-page.animations';
import { RegisterReadingRoomScene } from '../../../shared/animations/three/register-reading-room-scene';
import { passwordsMatchValidator } from './register-validators';

function passwordStrength(p: string): number {
  let s = 0;
  if (p.length >= 8) {
    s++;
  }
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) {
    s++;
  }
  if (/\d/.test(p)) {
    s++;
  }
  if (/[^a-zA-Z0-9]/.test(p)) {
    s++;
  }
  return Math.min(s, 4);
}

@Component({
  selector: 'app-register-page',
  templateUrl: './register-page.component.html',
  styleUrls: ['./register-page.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPageComponent implements AfterViewInit, OnDestroy {
  readonly rainDrops = [0, 1, 2, 3, 4, 5];
  @ViewChild('canvasHost', { static: true })
  canvasHost!: ElementRef<HTMLDivElement>;
  @ViewChild('stepPanels') stepPanels?: ElementRef<HTMLElement>;
  @ViewChild('checkPath') checkPath?: ElementRef<SVGPathElement>;

  readonly accountForm = this.fb.nonNullable.group(
    {
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirm: ['', Validators.required],
    },
    { validators: passwordsMatchValidator },
  );

  readonly profileForm = this.fb.nonNullable.group({
    phone: [''],
  });

  step = 1;
  useThree = true;
  loading = false;
  avatarPreview: string | null = null;
  memberId = '';
  qrPayload = '';
  qrDataUrl = '';
  countdown = 3;
  successName = '';

  private timerId?: ReturnType<typeof setInterval>;
  private readonly animations = new RegisterPageAnimations();
  private scene?: RegisterReadingRoomScene;

  constructor(
    private readonly zone: NgZone,

    private readonly fb: FormBuilder,

    private readonly auth: AuthService,

    private readonly router: Router,

    private readonly toast: AuthToastService,

    private readonly cdr: ChangeDetectorRef,
  ) {
    this.memberId = `MEM-${Date.now().toString(36).toUpperCase()}`;
    this.qrPayload = this.memberId;
  }

  /** Bound to password confirm field micro-animation (group-level match). */
  readonly confirmAnimOk = (): boolean => this.confirmOk();

  ngAfterViewInit(): void {
    this.useThree =
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 768px)').matches;
    if (this.useThree) {
      this.zone.runOutsideAngular(() => {
        this.scene = new RegisterReadingRoomScene(
          this.canvasHost.nativeElement,
        );
        this.scene.init();
      });
    }
    this.zone.runOutsideAngular(() => this.animations.init());
    this.accountForm.controls.password.valueChanges.subscribe(() => {
      this.animations.animateStrength(this.strengthScore());
      this.cdr.markForCheck();
    });
    void this.refreshQrImage();
  }

  private async refreshQrImage(): Promise<void> {
    try {
      const { toDataURL } = await import('qrcode');
      this.qrDataUrl = await toDataURL(this.qrPayload, {
        width: 128,
        margin: 1,
        color: { dark: '#e8e4f2ff', light: '#141018ff' },
      });
      this.cdr.markForCheck();
    } catch {
      this.qrDataUrl = '';
    }
  }

  strengthScore(): number {
    return passwordStrength(this.accountForm.controls.password.value);
  }

  strengthLabelKey(): string {
    const keys = [
      'REGISTER.STRENGTH_WEAK',
      'REGISTER.STRENGTH_FAIR',
      'REGISTER.STRENGTH_GOOD',
      'REGISTER.STRENGTH_STRONG',
    ];
    const s = Math.min(Math.max(this.strengthScore(), 1), 4);
    return keys[s - 1];
  }

  confirmMismatch(): boolean {
    const g = this.accountForm;
    return (
      g.hasError('mismatch') &&
      g.controls.confirm.dirty &&
      g.controls.confirm.value.length > 0
    );
  }

  confirmOk(): boolean {
    const g = this.accountForm;
    return (
      !g.hasError('mismatch') &&
      g.controls.confirm.valid &&
      g.controls.confirm.value === g.controls.password.value &&
      g.controls.confirm.dirty
    );
  }

  onAvatar(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      return;
    }
    if (this.avatarPreview?.startsWith('blob:')) {
      URL.revokeObjectURL(this.avatarPreview);
    }
    this.avatarPreview = URL.createObjectURL(file);
    this.animations.animateAvatarPreview(
      document.querySelector('.avatar-circle'),
    );
    this.cdr.markForCheck();
  }

  nextStep(): void {
    if (this.step !== 1 || this.accountForm.invalid) {
      if (this.accountForm.invalid) {
        this.accountForm.markAllAsTouched();
        this.animations.shake(document.querySelector('.register-card'));
      }
      return;
    }
    this.animations.transitionToProfile(
      document.querySelector('.panel-one'),
      document.querySelector('.panel-two'),
      () => {
        this.step = 2;
        this.memberId = `MEM-${Date.now().toString(36).toUpperCase()}`;
        this.qrPayload = `${this.memberId}|${this.accountForm.controls.email.value}`;
        this.cdr.markForCheck();
        void this.refreshQrImage();
      },
      () =>
        this.animations.flipPreviewCard(
          document.querySelector('.member-card-preview'),
        ),
    );
  }

  async google(): Promise<void> {
    this.loading = true;
    this.cdr.markForCheck();
    try {
      await this.auth.signInWithGoogle();
    } catch (error: unknown) {
      this.showAuthError(error);
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  async submitRegistration(): Promise<void> {
    if (this.accountForm.invalid || this.confirmMismatch()) {
      this.accountForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.cdr.markForCheck();
    const { email, password, fullName } = this.accountForm.getRawValue();
    try {
      await this.auth.registerWithEmail(email, password, fullName);
      this.successName = fullName.split(' ')[0] || fullName;
      this.animations.transitionToSuccess(
        document.querySelector('.panel-two'),
        document.querySelector('.panel-three'),
        () => {
          this.step = 3;
          this.cdr.markForCheck();
        },
        () => {
          requestAnimationFrame(() => {
            this.animations.playSuccess(this.checkPath?.nativeElement ?? null);
            this.loading = false;
            this.cdr.markForCheck();
            this.startRedirectTimer();
          });
        },
      );
    } catch (e: unknown) {
      this.showAuthError(e);
      this.loading = false;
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

  private startRedirectTimer(): void {
    this.countdown = 3;
    clearInterval(this.timerId);
    this.timerId = setInterval(() => {
      this.countdown--;
      this.cdr.markForCheck();
      if (this.countdown <= 0) {
        clearInterval(this.timerId);
        void this.router.navigateByUrl('/home');
      }
    }, 1000);
  }

  goDashboard(): void {
    clearInterval(this.timerId);
    void this.router.navigateByUrl('/home');
  }

  ngOnDestroy(): void {
    clearInterval(this.timerId);
    this.animations.destroy();
    this.scene?.destroy();
    if (this.avatarPreview?.startsWith('blob:')) {
      URL.revokeObjectURL(this.avatarPreview);
    }
  }
}
