import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { NewsDto, NewsType } from '../../models/news.model';

export type NewsListType = NewsType | 'ALL' | null | undefined;

@Injectable({ providedIn: 'root' })
export class NewsApiService {
  private readonly base = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  listActive(type?: NewsListType): Observable<NewsDto[]> {
    let params = new HttpParams();
    if (type && type !== 'ALL') {
      params = params.set('type', type);
    }
    return this.http.get<NewsDto[]>(`${this.base}/api/news`, { params });
  }
}
