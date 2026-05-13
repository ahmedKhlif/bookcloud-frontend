import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { IdResponseDto } from '../../dto/id-response.dto';
import { environment } from '../../../environments/environment';
import { CreateNewsRequestDto } from '../../dto/create-news-request.dto';
import { UpdateNewsRequestDto } from '../../dto/update-news-request.dto';
import { NewsDto, NewsType } from '../../models/news.model';

@Injectable({ providedIn: 'root' })
export class AdminNewsApiService {
  private readonly base = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  listAdmin(q?: {
    active?: boolean | null;
    type?: NewsType | null;
  }): Observable<NewsDto[]> {
    let params = new HttpParams();
    if (q?.active != null) {
      params = params.set('active', String(q.active));
    }
    if (q?.type) {
      params = params.set('type', q.type);
    }
    return this.http.get<NewsDto[]>(`${this.base}/api/news/admin`, { params });
  }

  getAdmin(id: string): Observable<NewsDto> {
    return this.http.get<NewsDto>(
      `${this.base}/api/news/admin/${encodeURIComponent(id)}`,
    );
  }

  create(body: CreateNewsRequestDto): Observable<IdResponseDto> {
    return this.http.post<IdResponseDto>(`${this.base}/api/news`, body);
  }

  update(id: string, body: UpdateNewsRequestDto): Observable<NewsDto> {
    return this.http.put<NewsDto>(
      `${this.base}/api/news/${encodeURIComponent(id)}`,
      body,
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(
      `${this.base}/api/news/${encodeURIComponent(id)}`,
    );
  }

  setImage(id: string, file: File): Observable<NewsDto> {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<NewsDto>(
      `${this.base}/api/news/${encodeURIComponent(id)}/image`,
      fd,
    );
  }
}
