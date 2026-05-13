import { HttpErrorResponse } from '@angular/common/http';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  signal,
} from '@angular/core';
import gsap from 'gsap';

import { AuthToastService } from '../../../../core/services/auth-toast.service';
import { LoanApiService } from '../../../../core/services/loan-api.service';
import { UserLoanItem } from '../../../../models/loan-admin.model';
import { SectionScrollRevealAnimations } from '../../../../shared/animations/gsap/section-scroll-reveal.animations';
import { GridBackdropScene } from '../../../../shared/animations/three/grid-backdrop.scene';

type LoanTab = 'active' | 'history';

@Component({
  selector: 'app-my-loans-page',
  templateUrl: './my-loans-page.component.html',
  styleUrls: ['./my-loans-page.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyLoansPageComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly skelSlots = [1, 2, 3, 4, 5, 6] as const;

  constructor(
    private readonly host: ElementRef<HTMLElement>,

    private readonly loansApi: LoanApiService,

    private readonly toast: AuthToastService,
  ) {}

  @ViewChild('bgCanvas')
  private readonly bgCanvas?: ElementRef<HTMLCanvasElement>;

  readonly loading = signal(true);
  readonly error = signal(false);
  readonly loans = signal<UserLoanItem[]>([]);
  readonly tab = signal<LoanTab>('active');
  readonly pendingIds = signal<ReadonlySet<string>>(new Set());

  readonly filteredLoans = computed(() => {
    const rows = [...this.loans()];
    const t = this.tab();
    const f = rows.filter((l) => {
      const st = String(l.status ?? '').toUpperCase();
      if (t === 'active') {
        return st === 'ACTIVE' || st === 'OVERDUE';
      }
      return st === 'RETURNED';
    });
    if (t === 'active') {
      f.sort((a, b) => this.ts(a.dueAt) - this.ts(b.dueAt));
    } else {
      f.sort((a, b) => this.ts(b.returnedAt) - this.ts(a.returnedAt));
    }
    return f;
  });

  readonly isEmpty = computed(
    () => !this.loading() && !this.error() && this.filteredLoans().length === 0,
  );

  private readonly revealAnimations = new SectionScrollRevealAnimations();
  private backdropScene?: GridBackdropScene;

  ngOnInit(): void {
    this.load();
  }

  coverUrl(loan: UserLoanItem): string | null {
    const raw = (loan.coverUrl ?? '').trim();
    return raw || null;
  }

  ngAfterViewInit(): void {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      const canvas = this.bgCanvas?.nativeElement;
      if (canvas) {
        this.backdropScene = new GridBackdropScene(
          this.host.nativeElement,
          canvas,
          {
            minWidth: 320,
            minHeight: 140,
            fallbackHeight: 200,
            cameraFov: 40,
            cameraPosition: [0, 1.2, 4.5],
            lookAt: [0, 0, 0],
            gridSize: 10,
            gridDivisions: 16,
            gridMajorColor: 0x7b5ea7,
            gridMinorColor: 0x2a3344,
            gridY: -0.5,
            gridRotationX: 0.1,
            ambientColor: 0xd8dce8,
            ambientIntensity: 0.5,
            rotationStep: 0.00035,
          },
        );
        this.backdropScene.init();
      }
      queueMicrotask(() =>
        this.revealAnimations.init(this.host.nativeElement, {
          titleSelector: '[data-loans-head]',
          cardSelector: '[data-loan-card]',
          titleStart: 'top 88%',
          cardsStart: 'top 78%',
          titleOffsetY: 22,
          cardOffsetY: 26,
          titleDuration: 0.5,
          cardDuration: 0.45,
          cardStagger: 0.06,
        }),
      );
    }
  }

  private ts(iso: string | null | undefined): number {
    if (!iso) {
      return 0;
    }
    const n = Date.parse(iso);
    return Number.isFinite(n) ? n : 0;
  }

  private load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.loansApi.myLoans().subscribe({
      next: (rows) => {
        this.loans.set(rows ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  setTab(t: LoanTab): void {
    this.tab.set(t);
  }

  trackLoanId(_index: number, loan: UserLoanItem): string {
    return loan.loanId;
  }

  isPending(id: string): boolean {
    return this.pendingIds().has(id);
  }

  renew(loan: UserLoanItem, ev: Event): void {
    ev.stopPropagation();
    if (!loan.canRenew || this.isPending(loan.loanId)) {
      return;
    }
    this.pendingIds.update((s) => new Set(s).add(loan.loanId));
    this.loansApi.renew(loan.loanId).subscribe({
      next: () => {
        this.toast.showKey('LOANS.RENEW_OK', 'success');
        this.load();
        this.pendingIds.update((s) => {
          const n = new Set(s);
          n.delete(loan.loanId);
          return n;
        });
      },
      error: (err: unknown) => {
        this.toast.showPlain(this.errBody(err), 'error');
        this.pendingIds.update((s) => {
          const n = new Set(s);
          n.delete(loan.loanId);
          return n;
        });
      },
    });
  }

  returnBook(loan: UserLoanItem, ev: Event): void {
    ev.stopPropagation();
    if (!loan.canReturn || this.isPending(loan.loanId)) {
      return;
    }
    this.pendingIds.update((s) => new Set(s).add(loan.loanId));
    this.loansApi.returnLoan(loan.loanId).subscribe({
      next: () => {
        this.toast.showKey('LOANS.RETURN_OK', 'success');
        this.load();
        this.pendingIds.update((s) => {
          const n = new Set(s);
          n.delete(loan.loanId);
          return n;
        });
      },
      error: (err: unknown) => {
        this.toast.showPlain(this.errBody(err), 'error');
        this.pendingIds.update((s) => {
          const n = new Set(s);
          n.delete(loan.loanId);
          return n;
        });
      },
    });
  }

  private errBody(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      const body = err.error;
      if (typeof body === 'string' && body.trim()) {
        return body.trim();
      }
      const o = body as { message?: string; error?: string } | undefined;
      const raw = o?.message ?? o?.error;
      if (typeof raw === 'string' && raw.trim()) {
        return raw.trim();
      }
    }
    return 'Request failed';
  }

  ngOnDestroy(): void {
    this.backdropScene?.destroy();
    this.revealAnimations.destroy(this.host.nativeElement);
  }
}
