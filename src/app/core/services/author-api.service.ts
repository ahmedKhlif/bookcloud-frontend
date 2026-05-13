import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { IdResponseDto } from '../../dto/id-response.dto';
import { environment } from '../../../environments/environment';
import { CreateAuthorRequestDto } from '../../dto/create-author-request.dto';
import { UpdateAuthorRequestDto } from '../../dto/update-author-request.dto';
import { AuthorDetail } from '../../models/author-detail.model';

@Injectable({ providedIn: 'root' })
export class AuthorApiService {
  constructor(private readonly http: HttpClient) {}
  private readonly base = `${environment.apiBaseUrl}/api/authors`;

  list(): Observable<AuthorDetail[]> {
    return this.http.get<AuthorDetail[]>(this.base);
  }

  getById(id: string): Observable<AuthorDetail> {
    return this.http.get<AuthorDetail>(
      `${this.base}/${encodeURIComponent(id)}`,
    );
  }

  create(body: CreateAuthorRequestDto): Observable<IdResponseDto> {
    return this.http.post<IdResponseDto>(this.base, this.buildFormData(body));
  }

  update(id: string, body: UpdateAuthorRequestDto): Observable<void> {
    return this.http.put<void>(
      `${this.base}/${encodeURIComponent(id)}`,
      this.buildFormData(body),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${encodeURIComponent(id)}`);
  }

  private buildFormData(
    body: CreateAuthorRequestDto | UpdateAuthorRequestDto,
  ): FormData {
    const formData = new FormData();
    formData.append('name', (body.name ?? '').trim());

    const bio = (body.bio ?? '').trim();
    if (bio) {
      formData.append('bio', bio);
    }

    const country = (body.country ?? '').trim();
    if (country) {
      formData.append('country', country);
    }

    if (body.image) {
      formData.append('image', body.image, body.image.name);
    }

    return formData;
/*  */  }
}
