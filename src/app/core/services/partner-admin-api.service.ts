import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { IdResponseDto } from '../../dto/id-response.dto';
import { PagedPartnersResponseDto } from '../../dto/paged-partners-response.dto';
import { PartnerUpsertRequestDto } from '../../dto/partner-upsert-request.dto';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PartnerAdminApiService {
  private readonly base = `${environment.apiBaseUrl}/api/admin/partners`;

  constructor(private readonly http: HttpClient) {}

  listPaged(params: {
    page: number;
    size: number;
    search?: string;
    includeArchived?: boolean;
  }): Observable<PagedPartnersResponseDto> {
    let httpParams = new HttpParams()
      .set('page', String(params.page))
      .set('size', String(params.size))
      .set('includeArchived', String(!!params.includeArchived));

    const search = (params.search ?? '').trim();
    if (search) {
      httpParams = httpParams.set('search', search);
    }

    return this.http.get<PagedPartnersResponseDto>(`${this.base}/paged`, {
      params: httpParams,
    });
  }

  create(body: PartnerUpsertRequestDto): Observable<IdResponseDto> {
    return this.http.post<IdResponseDto>(this.base, this.buildFormData(body));
  }

  update(id: string, body: PartnerUpsertRequestDto): Observable<void> {
    return this.http.put<void>(
      `${this.base}/${encodeURIComponent(id)}`,
      this.buildFormData(body),
    );
  }

  setArchived(id: string, archived: boolean): Observable<void> {
    const params = new HttpParams().set('archived', String(archived));
    return this.http.patch<void>(
      `${this.base}/${encodeURIComponent(id)}/archive`,
      null,
      { params },
    );
  }

  private buildFormData(body: PartnerUpsertRequestDto): FormData {
    const formData = new FormData();
    formData.append('name', body.name.trim());
    formData.append('tier', body.tier);
    formData.append('archived', String(!!body.archived));

    const website = (body.website ?? '').trim();
    if (website) {
      formData.append('website', website);
    }

    if (body.logo) {
      formData.append('logo', body.logo, body.logo.name);
    }

    return formData;
  }
}
