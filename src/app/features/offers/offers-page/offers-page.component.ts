import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { combineLatest } from 'rxjs';

import { AuthStateService } from '../../../core/services/auth-state.service';
import { AuthToastService } from '../../../core/services/auth-toast.service';
import { OffersApiService } from '../../../core/services/offers-api.service';
import { mediaUrl } from '../../../core/utils/media-url.util';
import { OfferDto } from '../../../models/offer.model';

@Component({
  selector: 'app-offers-page',
  templateUrl: './offers-page.component.html',
  styleUrls: ['./offers-page.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OffersPageComponent implements OnInit {
  constructor(
    private readonly api: OffersApiService,

    private readonly auth: AuthStateService,

    private readonly toast: AuthToastService,

    private readonly cdr: ChangeDetectorRef,

    private readonly destroyRef: DestroyRef,
  ) {}

  loading = true;
  error = false;

  offers: OfferDto[] = [];
  recommended: OfferDto[] = [];
  readonly mediaUrl = mediaUrl;

  ngOnInit(): void {
    combineLatest([this.auth.currentUser$, this.auth.userProfile$])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([user]) => {
        this.load(user?.uid ?? null);
      });
  }

  load(uid: string | null): void {
    this.loading = true;
    this.error = false;
    this.offers = [];
    this.recommended = [];
    this.cdr.markForCheck();

    this.api.listActive().subscribe({
      next: (rows) => {
        this.offers = rows ?? [];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.error = true;
        this.toast.showPlain('Impossible de charger les offres.', 'error');
        this.cdr.markForCheck();
      },
    });

    if (uid) {
      this.api.recommended(uid, 10).subscribe({
        next: (rows) => {
          this.recommended = rows ?? [];
          this.cdr.markForCheck();
        },
      });
    }
  }

  badge(o: OfferDto): 'new' | 'limited' | 'for-you' | null {
    if (o.personalized) return 'for-you';
    if (o.endDate) {
      const end = new Date(o.endDate);
      const now = new Date();
      const diffDays = Math.ceil(
        (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );
      if (diffDays >= 0 && diffDays <= 3) return 'limited';
    }
    if (o.startDate) {
      const start = new Date(o.startDate);
      const now = new Date();
      const diffDays = Math.floor(
        (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
      );
      if (diffDays >= 0 && diffDays <= 7) return 'new';
    }
    return null;
  }
}
