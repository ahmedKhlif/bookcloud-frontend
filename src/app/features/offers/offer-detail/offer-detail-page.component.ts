import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthToastService } from '../../../core/services/auth-toast.service';
import { BookDetailApi } from '../../../models/catalogue.model';
import { BookApiService } from '../../../core/services/book-api.service';
import { OffersApiService } from '../../../core/services/offers-api.service';
import { mediaUrl } from '../../../core/utils/media-url.util';
import { OfferDto } from '../../../models/offer.model';

@Component({
  selector: 'app-offer-detail-page',
  templateUrl: './offer-detail-page.component.html',
  styleUrls: ['./offer-detail-page.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfferDetailPageComponent implements OnInit {
  constructor(
    private readonly route: ActivatedRoute,
    private readonly api: OffersApiService,
    private readonly bookApi: BookApiService,
    private readonly toast: AuthToastService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  loading = true;
  error = false;
  offer: OfferDto | null = null;
  books: BookDetailApi[] = [];
  readonly mediaUrl = mediaUrl;

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.loading = true;
    this.error = false;
    this.cdr.markForCheck();

    try {
      const offer = await firstValueFrom(this.api.get(id));
      this.offer = offer;

      const ids = (offer.relatedBookIds ?? []).slice(0, 24);
      const hydrated: BookDetailApi[] = [];
      for (const bookId of ids) {
        try {
          hydrated.push(await firstValueFrom(this.bookApi.getBook(bookId)));
        } catch {
          // ignore missing related books
        }
      }

      this.books = hydrated;
      this.loading = false;
      this.cdr.markForCheck();
    } catch {
      this.loading = false;
      this.error = true;
      this.toast.showPlain('Offre introuvable.', 'error');
      this.cdr.markForCheck();
    }
  }
}
