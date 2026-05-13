import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { environment } from '../../../environments/environment';
import { NotificationItemDto } from '../../dto/notification-item.dto';
import { NavNotification } from '../../models/nav-notification.model';
import { AuthStateService } from './auth-state.service';

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  readonly items$ = new BehaviorSubject<NavNotification[]>([]);
  readonly unreadCount$ = new BehaviorSubject(0);

  constructor(
    private readonly http: HttpClient,
    private readonly authState: AuthStateService,
  ) {
    this.authState.currentUser$.subscribe((user) => {
      this.items$.next([]);
      this.unreadCount$.next(0);
      if (!user) {
        return;
      }

      this.http
        .get<
          NotificationItemDto[]
        >(`${environment.apiBaseUrl}/api/notifications/me`)
        .subscribe({
          next: (items) => {
            const mapped = (items ?? []).map((item) => ({
              id: item.id,
              message: item.message ?? '',
              createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
              read: !!item.read,
            }));
            this.items$.next(mapped);
            this.unreadCount$.next(mapped.filter((item) => !item.read).length);
          },
          error: () => {
            this.items$.next([]);
            this.unreadCount$.next(0);
          },
        });
    });
  }
}
