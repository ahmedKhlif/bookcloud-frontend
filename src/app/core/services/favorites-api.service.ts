import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { FavoriteCountResponseDto } from '../../dto/favorite-count-response.dto';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class FavoritesApiService {
  constructor(private readonly http: HttpClient) {}
  private readonly base = environment.apiBaseUrl;

  count(): Observable<FavoriteCountResponseDto> {
    return this.http.get<FavoriteCountResponseDto>(
      `${this.base}/api/favorites/count`,
    );
  }
}
