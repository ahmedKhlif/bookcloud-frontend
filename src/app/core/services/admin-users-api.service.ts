import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { CreateAdminUserRequestDto } from '../../dto/create-admin-user-request.dto';
import { environment } from '../../../environments/environment';
import { UpdateAdminUserRequestDto } from '../../dto/update-admin-user-request.dto';
import { Role } from '../../enums/role.enum';
import { AdminUserRow } from '../../models/admin-user-row.model';

@Injectable({ providedIn: 'root' })
export class AdminUsersApiService {
  private readonly base = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  listAll(): Observable<AdminUserRow[]> {
    return this.http.get<AdminUserRow[]>(`${this.base}/api/users`);
  }

  get(uid: string): Observable<AdminUserRow> {
    return this.http.get<AdminUserRow>(
      `${this.base}/api/users/${encodeURIComponent(uid)}`,
    );
  }

  create(body: CreateAdminUserRequestDto): Observable<AdminUserRow> {
    return this.http.post<AdminUserRow>(`${this.base}/api/users`, body);
  }

  update(
    uid: string,
    body: UpdateAdminUserRequestDto,
  ): Observable<AdminUserRow> {
    return this.http.put<AdminUserRow>(
      `${this.base}/api/users/${encodeURIComponent(uid)}`,
      body,
    );
  }

  updateRole(uid: string, role: Role): Observable<AdminUserRow> {
    return this.http.put<AdminUserRow>(
      `${this.base}/api/users/${encodeURIComponent(uid)}/role`,
      { role },
    );
  }

  setBlocked(uid: string, blocked: boolean): Observable<AdminUserRow> {
    return this.http.put<AdminUserRow>(
      `${this.base}/api/users/${encodeURIComponent(uid)}/blocked/${blocked}`,
      {},
    );
  }

  delete(uid: string): Observable<void> {
    return this.http.delete<void>(
      `${this.base}/api/users/${encodeURIComponent(uid)}`,
    );
  }
}
