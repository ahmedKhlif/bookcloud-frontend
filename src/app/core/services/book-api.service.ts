import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { CreateBookCopyRequestDto } from '../../dto/create-book-copy-request.dto';
import { CreateBookRequestDto } from '../../dto/create-book-request.dto';
import { FavoriteToggleResponseDto } from '../../dto/favorite-toggle-response.dto';
import { IdResponseDto } from '../../dto/id-response.dto';
import { UpdateBookRequestDto } from '../../dto/update-book-request.dto';
import { environment } from '../../../environments/environment';
import { Book } from '../../models/book.model';
import {
  BookCatalogFilters,
  BookCatalogItem,
  BookDetailApi,
  PagedBooksResponse,
  PagedQuery,
} from '../../models/catalogue.model';

@Injectable({ providedIn: 'root' })
export class BookApiService {
  constructor(private readonly http: HttpClient) {}
  private readonly base = environment.apiBaseUrl;

  getPaged(q: PagedQuery): Observable<PagedBooksResponse> {
    const page =
      Number.isFinite(q.page) && q.page >= 0 ? Math.floor(q.page) : 0;
    const sizeRaw = Number.isFinite(q.size) ? Math.floor(q.size) : 12;
    const size = Math.min(48, Math.max(1, sizeRaw));
    let params = new HttpParams()
      .set('page', String(page))
      .set('size', String(size));
    if (q.search) params = params.set('search', q.search);
    if (q.categoryId) params = params.set('categoryId', q.categoryId);
    if (q.language) params = params.set('language', q.language);
    if (q.yearFrom != null && Number.isFinite(q.yearFrom)) {
      params = params.set('yearFrom', String(Math.floor(q.yearFrom)));
    }
    if (q.yearTo != null && Number.isFinite(q.yearTo)) {
      params = params.set('yearTo', String(Math.floor(q.yearTo)));
    }
    if (q.minRating != null && Number.isFinite(q.minRating)) {
      params = params.set('minRating', String(q.minRating));
    }
    if (q.availableOnly) params = params.set('availableOnly', 'true');
    if (q.format) params = params.set('format', q.format);
    if (q.sort) params = params.set('sort', q.sort);
    return this.http.get<PagedBooksResponse>(
      `${this.base}/api/books/catalog/paged`,
      { params },
    );
  }

  getCatalogFilters(): Observable<BookCatalogFilters> {
    return this.http.get<BookCatalogFilters>(`${this.base}/api/books/catalog/filters`);
  }

  getSimilar(id: string): Observable<BookCatalogItem[]> {
    return this.http.get<BookCatalogItem[]>(
      `${this.base}/api/books/${encodeURIComponent(id)}/similar`,
    );
  }

  getFeaturedBooks(): Observable<BookCatalogItem[]> {
    return this.http.get<BookCatalogItem[]>(`${this.base}/api/books/featured`);
  }

  toggleFavorite(bookId: string): Observable<FavoriteToggleResponseDto> {
    return this.http.post<FavoriteToggleResponseDto>(
      `${this.base}/api/books/${encodeURIComponent(bookId)}/favorite`,
      {},
    );
  }

  listAll(filters?: {
    categoryId?: string | null;
    authorId?: string | null;
  }): Observable<Book[]> {
    let params = new HttpParams();
    if (filters?.categoryId)
      params = params.set('categoryId', filters.categoryId);
    if (filters?.authorId) params = params.set('authorId', filters.authorId);
    return this.http.get<Book[]>(`${this.base}/api/books`, { params });
  }

  getBook(id: string): Observable<BookDetailApi> {
    return this.http.get<BookDetailApi>(
      `${this.base}/api/books/${encodeURIComponent(id)}`,
    );
  }

  getById(id: string): Observable<BookDetailApi> {
    return this.getBook(id);
  }

  create(req: CreateBookRequestDto): Observable<IdResponseDto> {
    return this.http.post<IdResponseDto>(
      `${this.base}/api/books`,
      this.buildFormData(req),
    );
  }

  update(id: string, req: UpdateBookRequestDto): Observable<void> {
    return this.http.put<void>(
      `${this.base}/api/books/${encodeURIComponent(id)}`,
      this.buildFormData(req),
    );
  }

  setFeatured(id: string, featured: boolean): Observable<void> {
    return this.http.put<void>(
      `${this.base}/api/books/${encodeURIComponent(id)}/featured/${featured}`,
      {},
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(
      `${this.base}/api/books/${encodeURIComponent(id)}`,
    );
  }

  registerCopy(
    bookId: string,
    req: CreateBookCopyRequestDto,
  ): Observable<IdResponseDto> {
    return this.http.post<IdResponseDto>(
      `${this.base}/api/books/${encodeURIComponent(bookId)}/copies`,
      req,
    );
  }

  private buildFormData(
    body: CreateBookRequestDto | UpdateBookRequestDto,
  ): FormData {
    const formData = new FormData();
    formData.append('title', (body.title ?? '').trim());
    formData.append('categoryId', (body.categoryId ?? '').trim());

    const authorIds = (body.authorIds ?? [])
      .map((id) => String(id).trim())
      .filter(Boolean);
    for (const authorId of authorIds) {
      formData.append('authorIds', authorId);
    }

    const totalCopies =
      body.totalCopies != null && Number.isFinite(body.totalCopies)
        ? Math.floor(body.totalCopies)
        : 1;
    formData.append('totalCopies', String(totalCopies));
    formData.append('featured', String(!!body.featured));

    const description = (body.description ?? '').trim();
    if (description) {
      formData.append('description', description);
    }

    const isbn = (body.isbn ?? '').trim();
    if (isbn) {
      formData.append('isbn', isbn);
    }

    const publisher = (body.publisher ?? '').trim();
    if (publisher) {
      formData.append('publisher', publisher);
    }

    if (body.publicationYear != null && Number.isFinite(body.publicationYear)) {
      formData.append('publicationYear', String(Math.floor(body.publicationYear)));
    }

    const language = (body.language ?? '').trim();
    if (language) {
      formData.append('language', language);
    }

    const defaultBranchId = (body.defaultBranchId ?? '').trim();
    if (defaultBranchId) {
      formData.append('defaultBranchId', defaultBranchId);
    }

    if (body.cover) {
      formData.append('cover', body.cover, body.cover.name);
    }

    return formData;
  }
}
