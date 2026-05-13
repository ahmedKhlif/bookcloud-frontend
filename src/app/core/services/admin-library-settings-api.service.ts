import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { UpdateLibrarySettingsRequestDto } from '../../dto/update-library-settings-request.dto';
import { LibrarySettingsDto } from '../../models/library-settings.model';

@Injectable({ providedIn: 'root' })
export class AdminLibrarySettingsApiService {
  private readonly base = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  get(): Observable<LibrarySettingsDto> {
    return this.http.get<LibrarySettingsDto>(
      `${this.base}/api/admin/settings/library`,
    );
  }

  update(
    body: UpdateLibrarySettingsRequestDto,
  ): Observable<LibrarySettingsDto> {
    return this.http.put<LibrarySettingsDto>(
      `${this.base}/api/admin/settings/library`,
      body,
    );
  }
}
