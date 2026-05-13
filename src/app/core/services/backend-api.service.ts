import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { HealthStatusDto } from '../../dto/health-status.dto';
import { environment } from '../../../environments/environment';
import { MeResponseDto } from '../../dto/me-response.dto';
import { AppUser } from '../../models/app-user.model';
import { LibraryHistoryEntry } from '../../models/library-history-entry.model';

@Injectable({ providedIn: 'root' })
export class BackendApiService {
  constructor(private readonly http: HttpClient) {}

  health(): Observable<HealthStatusDto> {
    return this.http.get<HealthStatusDto>(
      `${environment.apiBaseUrl}/api/public/health`,
    );
  }

  me(): Observable<MeResponseDto> {
    return this.http.get<MeResponseDto>(`${environment.apiBaseUrl}/api/me`);
  }

  provision(): Observable<AppUser> {
    return this.http.post<AppUser>(
      `${environment.apiBaseUrl}/api/me/provision`,
      {},
    );
  }

  myHistory(): Observable<LibraryHistoryEntry[]> {
    return this.http.get<LibraryHistoryEntry[]>(
      `${environment.apiBaseUrl}/api/history/me`,
    );
  }
}
