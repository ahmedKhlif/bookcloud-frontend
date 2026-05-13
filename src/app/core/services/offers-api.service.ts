import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { OfferDto } from '../../models/offer.model';

@Injectable({ providedIn: 'root' })
export class OffersApiService {
  private readonly base = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  listActive(): Observable<OfferDto[]> {
    return this.http.get<OfferDto[]>(`${this.base}/api/offers`);
  }

  recommended(userId: string, limit = 10): Observable<OfferDto[]> {
    return this.http.get<OfferDto[]>(
      `${this.base}/api/offers/recommended/${encodeURIComponent(userId)}?limit=${encodeURIComponent(String(limit))}`,
    );
  }

  get(id: string): Observable<OfferDto> {
    return this.http.get<OfferDto>(
      `${this.base}/api/offers/${encodeURIComponent(id)}`,
    );
  }
}
