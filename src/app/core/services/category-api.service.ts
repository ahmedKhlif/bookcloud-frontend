import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { CategoryUpsertPayloadDto } from '../../dto/category-upsert-payload.dto';
import {
  CategoryOption,
  PagedCategoriesResponse,
} from '../../models/catalogue.model';

@Injectable({
  providedIn: 'root',
})
export class CategoryApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/api/categories`;

  constructor(private readonly http: HttpClient) {}

  getAllCategories(): Observable<CategoryOption[]> {
    return this.http.get<CategoryOption[]>(this.baseUrl);
  }

  getCategoriesPaged(params: {
    page: number;
    size: number;
    search?: string | null;
  }): Observable<PagedCategoriesResponse> {
    let httpParams = new HttpParams()
      .set('page', String(Math.max(0, Math.floor(params.page))))
      .set('size', String(Math.max(1, Math.floor(params.size))));

    const search = (params.search ?? '').trim();
    if (search) {
      httpParams = httpParams.set('search', search);
    }

    return this.http.get<PagedCategoriesResponse>(`${this.baseUrl}/paged`, {
      params: httpParams,
    });
  }

  getCategoryById(id: string | number): Observable<CategoryOption> {
    return this.http.get<CategoryOption>(
      `${this.baseUrl}/${encodeURIComponent(String(id))}`,
    );
  }

  createCategory(
    payload: CategoryUpsertPayloadDto,
  ): Observable<CategoryOption> {
    return this.http.post<CategoryOption>(
      this.baseUrl,
      this.buildFormData(payload),
    );
  }

  updateCategory(
    id: string | number,
    payload: CategoryUpsertPayloadDto,
  ): Observable<CategoryOption> {
    return this.http.put<CategoryOption>(
      `${this.baseUrl}/${encodeURIComponent(String(id))}`,
      this.buildFormData(payload),
    );
  }

  deleteCategory(id: string | number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${encodeURIComponent(String(id))}`,
    );
  }

  private buildFormData(payload: CategoryUpsertPayloadDto): FormData {
    const formData = new FormData();
    formData.append('name', payload.name.trim());

    const description = (payload.description ?? '').trim();
    if (description) {
      formData.append('description', description);
    }

    if (payload.image) {
      formData.append('image', payload.image);
    }

    return formData;
  }
}
