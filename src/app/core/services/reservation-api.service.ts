import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  AdminReservationDetail,
  AdminReservationRow,
} from '../../models/reservation-admin.model';
import { Reservation } from '../../models/reservation.model';

@Injectable({ providedIn: 'root' })
export class ReservationApiService {
  constructor(private readonly http: HttpClient) {}
  private readonly base = environment.apiBaseUrl;

  myReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.base}/api/reservations/me`);
  }

  listAll(): Observable<AdminReservationRow[]> {
    return this.http.get<AdminReservationRow[]>(
      `${this.base}/api/reservations`,
    );
  }

  getById(id: string): Observable<Reservation> {
    return this.http.get<Reservation>(
      `${this.base}/api/reservations/${encodeURIComponent(id)}`,
    );
  }

  getAdminDetail(reservationId: string): Observable<AdminReservationDetail> {
    return this.http.get<AdminReservationDetail>(
      `${this.base}/api/reservations/${encodeURIComponent(reservationId)}/admin-detail`,
    );
  }

  create(
    bookId: string,
    pickupBranchId?: string | null,
  ): Observable<Reservation> {
    const body: { bookId: number; pickupBranchId?: number } = {
      bookId: Number(bookId),
    };
    if (pickupBranchId) {
      body.pickupBranchId = Number(pickupBranchId);
    }
    return this.http.post<Reservation>(`${this.base}/api/reservations`, body);
  }

  cancel(id: string): Observable<Reservation> {
    return this.http.post<Reservation>(
      `${this.base}/api/reservations/${encodeURIComponent(id)}/cancel`,
      {},
    );
  }

  complete(id: string): Observable<Reservation> {
    return this.http.post<Reservation>(
      `${this.base}/api/reservations/${encodeURIComponent(id)}/complete`,
      {},
    );
  }

  approve(reservationId: string): Observable<Reservation> {
    return this.http.post<Reservation>(
      `${this.base}/api/reservations/${encodeURIComponent(reservationId)}/approve`,
      {},
    );
  }

  reject(reservationId: string): Observable<Reservation> {
    return this.http.post<Reservation>(
      `${this.base}/api/reservations/${encodeURIComponent(reservationId)}/reject`,
      {},
    );
  }

  convertToLoan(reservationId: string): Observable<string> {
    return this.http.post(
      `${this.base}/api/reservations/${encodeURIComponent(reservationId)}/convert-to-loan`,
      {},
      { responseType: 'text' as const },
    );
  }
}
