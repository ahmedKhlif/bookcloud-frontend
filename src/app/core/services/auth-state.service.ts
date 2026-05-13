import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Subscription, firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Role, resolvePrimaryRole } from '../../enums/role.enum';
import { AuthenticatedUser } from '../../models/authenticated-user.model';
import { AppUser } from '../../models/app-user.model';
import { UserProfile } from '../../models/user-profile.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AuthStateService implements OnDestroy {
  readonly currentUser$ = this.auth.user$;
  readonly userProfile$ = new BehaviorSubject<UserProfile | null>(null);

  private readonly sub: Subscription;

  constructor(
    private readonly auth: AuthService,
    private readonly http: HttpClient,
  ) {
    this.sub = this.auth.user$.subscribe((user) => {
      if (!user) {
        this.userProfile$.next(null);
        return;
      }
      void this.refreshProfile();
    });

    void this.auth.initialize().then(() => {
      if (this.auth.currentUser) {
        void this.refreshProfile();
      }
    });
  }

  async refreshProfile(): Promise<void> {
    const user = this.auth.currentUser;
    if (!user) {
      this.userProfile$.next(null);
      return;
    }

    try {
      const appUser = await firstValueFrom(
        this.http.post<AppUser>(
          `${environment.apiBaseUrl}/api/me/provision`,
          {},
        ),
      );
      this.userProfile$.next(this.toUserProfile(user, appUser));
    } catch {
      this.userProfile$.next(this.fallbackProfile(user));
    }
  }

  patchProfile(patch: Partial<UserProfile>): void {
    const current = this.userProfile$.value;
    if (!current) {
      return;
    }
    const next = { ...current, ...patch };
    this.userProfile$.next(next);

    if (patch.displayName || patch.firstName || patch.lastName) {
      this.auth.updateCachedUser({
        displayName: patch.displayName ?? current.displayName,
        firstName: patch.firstName ?? current.firstName,
        lastName: patch.lastName ?? current.lastName,
      });
    }
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  private toUserProfile(
    user: AuthenticatedUser,
    appUser: AppUser,
  ): UserProfile {
    const role = resolvePrimaryRole(appUser.role, ...this.auth.getUserRoles());
    const firstName =
      appUser.firstName ??
      user.firstName ??
      this.firstNameFrom(user.displayName);
    const lastName =
      appUser.lastName ?? user.lastName ?? this.lastNameFrom(user.displayName);

    return {
      uid: appUser.uid,
      email: appUser.email || user.email,
      displayName: appUser.displayName || user.displayName,
      firstName,
      lastName,
      photoURL: user.photoURL ?? '',
      role,
      memberCardId: `MBR-${appUser.uid.slice(-6).toUpperCase()}`,
      activeLoans: 0,
      returnedTotal: 0,
      reservations: 0,
      finesDue: 0,
      createdAt: appUser.createdAt,
      phone: appUser.phone ?? '',
      preferences: this.defaultPreferences(),
    };
  }

  private fallbackProfile(user: AuthenticatedUser): UserProfile {
    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      firstName: user.firstName ?? this.firstNameFrom(user.displayName),
      lastName: user.lastName ?? this.lastNameFrom(user.displayName),
      photoURL: user.photoURL ?? '',
      role: this.auth.getPrimaryRole(),
      memberCardId: `MBR-${user.uid.slice(-6).toUpperCase()}`,
      activeLoans: 0,
      returnedTotal: 0,
      reservations: 0,
      finesDue: 0,
      createdAt: new Date().toISOString(),
      phone: '',
      preferences: this.defaultPreferences(),
    };
  }

  private defaultPreferences(): UserProfile['preferences'] {
    return {
      language: 'en',
      theme: 'dark',
      notifications: true,
      emailAlerts: true,
      emailWhenAvailable: true,
      emailDueReminder: true,
      pushNotifications: false,
      catalogueView: 'grid',
    };
  }

  private firstNameFrom(displayName: string): string {
    return displayName.trim().split(/\s+/)[0] ?? '';
  }

  private lastNameFrom(displayName: string): string {
    const parts = displayName.trim().split(/\s+/);
    return parts.length > 1 ? parts.slice(1).join(' ') : '';
  }
}
