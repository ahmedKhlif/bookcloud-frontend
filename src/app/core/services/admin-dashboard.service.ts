import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  AdminCategoryCount,
  AdminDashboardOverview,
  AdminMonthlySeriesPoint,
  AdminTopBook,
  AdminTopUser,
} from '../../models/admin-dashboard.model';
import { LibraryHistoryEntry } from '../../models/library-history-entry.model';

@Injectable({ providedIn: 'root' })
export class AdminDashboardService {
  constructor(private readonly http: HttpClient) {}

  getOverview(): Observable<AdminDashboardOverview> {
    return this.http.get<AdminDashboardOverview>(
      `${environment.apiBaseUrl}/api/admin/dashboard/overview`,
    );
  }

  getTopBorrowedBooks(limit = 5): Observable<AdminTopBook[]> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http.get<AdminTopBook[]>(
      `${environment.apiBaseUrl}/api/admin/dashboard/top-books/borrowed`,
      {
        params,
      },
    );
  }

  getTopFavoritedBooks(limit = 5): Observable<AdminTopBook[]> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http.get<AdminTopBook[]>(
      `${environment.apiBaseUrl}/api/admin/dashboard/top-books/favorited`,
      {
        params,
      },
    );
  }

  getTopUsers(limit = 5): Observable<AdminTopUser[]> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http.get<AdminTopUser[]>(
      `${environment.apiBaseUrl}/api/admin/dashboard/top-users`,
      { params },
    );
  }

  getMonthlyActivity(months = 12): Observable<AdminMonthlySeriesPoint[]> {
    const params = new HttpParams().set('months', String(months));
    return this.http.get<AdminMonthlySeriesPoint[]>(
      `${environment.apiBaseUrl}/api/admin/dashboard/monthly`,
      {
        params,
      },
    );
  }

  getBooksByCategory(limit = 8): Observable<AdminCategoryCount[]> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http.get<AdminCategoryCount[]>(
      `${environment.apiBaseUrl}/api/admin/dashboard/books-by-category`,
      {
        params,
      },
    );
  }

  getRecentActivity(limit = 12): Observable<LibraryHistoryEntry[]> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http.get<LibraryHistoryEntry[]>(
      `${environment.apiBaseUrl}/api/admin/dashboard/recent-activity`,
      {
        params,
      },
    );
  }
}
