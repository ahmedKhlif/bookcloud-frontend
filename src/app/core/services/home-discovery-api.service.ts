import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, of, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { FavoriteToggleResponseDto } from '../../dto/favorite-toggle-response.dto';
import { BookCatalogItem } from '../../models/catalogue.model';

@Injectable({ providedIn: 'root' })
export class HomeDiscoveryApiService {
  constructor(private readonly http: HttpClient) {}
  private readonly base = environment.apiBaseUrl;

  getPopular(limit: number): Observable<BookCatalogItem[]> {
    const clamped = Math.min(48, Math.max(1, Math.floor(limit)));
    const params = new HttpParams().set('limit', String(clamped));
    return this.http.get<BookCatalogItem[]>(
      `${this.base}/api/discovery/popular`,
      { params },
    );
  }

  getRecommendations(limit: number): Observable<BookCatalogItem[]> {
    const clamped = Math.min(48, Math.max(1, Math.floor(limit)));
    const params = new HttpParams().set('limit', String(clamped));
    return this.http
      .get<
        BookCatalogItem[]
      >(`${this.base}/api/discovery/recommendations`, { params })
      .pipe(
        catchError((err: { status?: number }) => {
          if (err?.status === 401) {
            return of([]);
          }
          return throwError(() => err);
        }),
      );
  }

  toggleFavorite(bookId: string): Observable<FavoriteToggleResponseDto> {
    return this.http.post<FavoriteToggleResponseDto>(
      `${this.base}/api/favorites/toggle`,
      { bookId },
    );
  }
}
