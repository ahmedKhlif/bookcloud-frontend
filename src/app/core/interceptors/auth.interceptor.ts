import { Injectable } from '@angular/core';
import {
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { from, switchMap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private readonly auth: AuthService) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler) {
    const isApi = req.url.startsWith(environment.apiBaseUrl);
    if (!isApi) {
      return next.handle(req);
    }

    // Do not attach tokens to public endpoints; invalid tokens would force a 401 even if backend permits anonymous.
    const path = req.url.slice(environment.apiBaseUrl.length);
    if (path.startsWith('/api/public/')) {
      return next.handle(req);
    }

    return from(this.auth.getIdToken()).pipe(
      switchMap((token) => {
        if (!token) {
          return next.handle(req);
        }

        return next.handle(
          req.clone({
            setHeaders: {
              Authorization: `Bearer ${token}`,
            },
          }),
        );
      }),
    );
  }
}
