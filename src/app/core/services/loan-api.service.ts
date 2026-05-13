import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { CreateLoanRequestDto } from '../../dto/create-loan-request.dto';
import {
  AdminLoanDetail,
  AdminLoanRow,
  UserLoanItem,
} from '../../models/loan-admin.model';
import { Loan } from '../../models/loan.model';

@Injectable({ providedIn: 'root' })
export class LoanApiService {
  constructor(private readonly http: HttpClient) {}
  private readonly base = environment.apiBaseUrl;

  myLoans(): Observable<UserLoanItem[]> {
    return this.http.get<UserLoanItem[]>(`${this.base}/api/loans/me`);
  }

  getById(id: string): Observable<Loan> {
    return this.http.get<Loan>(
      `${this.base}/api/loans/${encodeURIComponent(id)}`,
    );
  }

  listAll(): Observable<AdminLoanRow[]> {
    return this.http.get<AdminLoanRow[]>(`${this.base}/api/loans`);
  }

  getAdminDetail(loanId: string): Observable<AdminLoanDetail> {
    return this.http.get<AdminLoanDetail>(
      `${this.base}/api/loans/${encodeURIComponent(loanId)}/admin-detail`,
    );
  }

  borrow(req: CreateLoanRequestDto): Observable<Loan> {
    return this.http.post<Loan>(`${this.base}/api/loans`, req);
  }

  renew(loanId: string): Observable<unknown> {
    return this.http.post(
      `${this.base}/api/loans/${encodeURIComponent(loanId)}/renew`,
      {},
    );
  }

  returnLoan(loanId: string): Observable<unknown> {
    return this.http.post(
      `${this.base}/api/loans/${encodeURIComponent(loanId)}/return`,
      {},
    );
  }

  deleteLoan(loanId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.base}/api/loans/${encodeURIComponent(loanId)}`,
    );
  }
}
