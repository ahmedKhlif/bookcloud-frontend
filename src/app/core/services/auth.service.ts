import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import { parseRole, resolvePrimaryRole, Role } from '../../enums/role.enum';
import { AuthenticatedUser } from '../../models/authenticated-user.model';
import { AuthServiceError } from '../../models/auth-service-error.model';

interface StoredSession {
  accessToken: string;
  refreshToken: string;
  idToken: string | null;
  tokenType: string;
  scope: string | null;
  accessTokenExpiresAt: number;
  refreshTokenExpiresAt: number;
}

interface TokenResponse {
  access_token?: string;
  refresh_token?: string;
  token_type?: string;
  expires_in?: number;
  refresh_expires_in?: number;
  accessToken?: string;
  refreshToken?: string;
  tokenType?: string;
  expiresIn?: number;
  refreshExpiresIn?: number;
}

type JwtPayload = {
  sub?: string;
  email?: string;
  name?: string;
  given_name?: string;
  family_name?: string;
  preferred_username?: string;
  exp?: number;
  roles?: string[];
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userSubject = new BehaviorSubject<AuthenticatedUser | null>(
    null,
  );
  readonly user$ = this.userSubject.asObservable();

  private readonly storageKey = 'bookcloud.auth.session';

  private session: StoredSession | null = null;
  private refreshInFlight?: Promise<string | null>;
  private initPromise?: Promise<void>;

  readonly redirectHandled: Promise<void>;

  constructor(private readonly http: HttpClient) {
    this.redirectHandled = this.initialize();
  }

  initialize(): Promise<void> {
    if (!this.initPromise) {
      this.initPromise = this.bootstrapSession();
    }
    return this.initPromise;
  }

  async authStateReady(): Promise<void> {
    await this.initialize();
  }

  consumeRedirectError(): string | null {
    return null;
  }

  get currentUser(): AuthenticatedUser | null {
    return this.userSubject.value;
  }

  async login(email: string, password: string): Promise<void> {
    await this.authenticateWithPassword(email, password);
  }

  async signInWithEmail(email: string, password: string): Promise<void> {
    await this.login(email, password);
  }

  async signInWithGoogle(): Promise<void> {
    throw {
      code: 'auth/operation-not-allowed',
      message: 'Google sign-in is not available.',
    } satisfies AuthServiceError;
  }

  async registerWithEmail(
    email: string,
    password: string,
    displayName: string,
  ): Promise<void> {
    const normalizedEmail = this.normalizeEmail(email);
    const [firstName, ...rest] = displayName.trim().split(/\s+/);
    const lastName = rest.join(' ').trim();

    try {
      await firstValueFrom(
        this.http.post<void>(
          `${environment.apiBaseUrl}/api/public/auth/register`,
          {
            email: normalizedEmail,
            password,
            displayName: displayName.trim(),
            firstName: firstName?.trim() || null,
            lastName: lastName || null,
          },
        ),
      );
    } catch (error) {
      throw this.mapAuthError(error, 'auth/register-failed');
    }

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await this.authenticateWithPassword(normalizedEmail, password);
        return;
      } catch (error) {
        if (attempt === 2) {
          throw this.mapAuthError(error, 'auth/wrong-password');
        }
        await this.delay(300);
      }
    }
  }

  async sendPasswordReset(email: string): Promise<void> {
    try {
      await firstValueFrom(
        this.http.post<void>(
          `${environment.apiBaseUrl}/api/public/auth/forgot-password`,
          {
            email: this.normalizeEmail(email),
          },
        ),
      );
    } catch (error) {
      throw this.mapAuthError(error, 'auth/password-reset-failed');
    }
  }

  async requestPasswordUpdate(): Promise<void> {
    const email = this.currentUser?.email?.trim();
    if (!email) {
      throw { code: 'auth/user-not-found' } satisfies AuthServiceError;
    }
    await this.sendPasswordReset(email);
  }

  async changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    try {
      await firstValueFrom(
        this.http.post<void>(
          `${environment.apiBaseUrl}/api/auth/change-password`,
          {
            currentPassword,
            newPassword,
          },
        ),
      );
    } catch (error) {
      throw this.mapAuthError(error, 'auth/change-password-failed');
    }
  }

  async deleteCurrentUser(): Promise<void> {
    try {
      await firstValueFrom(
        this.http.delete<void>(`${environment.apiBaseUrl}/api/auth/me`),
      );
    } finally {
      await this.signOutUser();
    }
  }

  openAccountConsole(): void {
    console.warn('[AuthService] Account console is not available.');
  }

  async logout(): Promise<void> {
    await this.signOutUser();
  }

  async signOutUser(): Promise<void> {
    const refreshToken =
      this.session?.refreshToken ?? this.readStoredSession()?.refreshToken;
    this.clearSession();

    try {
      if (refreshToken) {
        await firstValueFrom(
          this.http.post<void>(
            `${environment.apiBaseUrl}/api/public/auth/logout`,
            {
              refreshToken,
            },
          ),
        );
      }
    } catch {
      // Clearing the local session is more important than surfacing logout errors.
    }
  }

  async refreshToken(): Promise<string | null> {
    await this.authStateReady();

    if (!this.session?.refreshToken || !this.isRefreshTokenUsable()) {
      this.clearSession();
      return null;
    }

    if (!this.refreshInFlight) {
      this.refreshInFlight = this.performRefresh().finally(() => {
        this.refreshInFlight = undefined;
      });
    }

    return this.refreshInFlight;
  }

  async getIdToken(forceRefresh = false): Promise<string | null> {
    await this.authStateReady();

    if (!this.session) {
      return null;
    }

    if (forceRefresh || this.isAccessTokenNearExpiry()) {
      const refreshed = await this.refreshToken();
      if (!refreshed) {
        return null;
      }
    }

    return this.session?.accessToken ?? null;
  }

  async isLoggedIn(): Promise<boolean> {
    await this.authStateReady();

    if (!this.session) {
      return false;
    }

    if (this.currentUser) {
      return true;
    }

    if (this.isAccessTokenUsable()) {
      this.refreshUserFromToken();
      return !!this.currentUser;
    }

    if (this.isRefreshTokenUsable()) {
      return !!(await this.refreshToken());
    }

    this.clearSession();
    return false;
  }

  getUserRoles(): Role[] {
    const payload = this.getCurrentPayload();
    const rawRoles = payload?.roles ?? [];
    const roles = rawRoles
      .map((role) => parseRole(role))
      .filter((role, index, all) => all.indexOf(role) === index);
    return roles.length ? roles : [Role.USER];
  }

  getPrimaryRole(): Role {
    return resolvePrimaryRole(...this.getUserRoles());
  }

  hasAnyRole(roles: readonly Role[]): boolean {
    const current = this.getUserRoles();
    return roles.some((role) => current.includes(role));
  }

  updateCachedUser(patch: Partial<AuthenticatedUser>): void {
    const current = this.userSubject.value;
    if (!current) {
      return;
    }
    this.userSubject.next({ ...current, ...patch });
  }

  private async bootstrapSession(): Promise<void> {
    await this.restoreSession();
  }

  private async restoreSession(): Promise<void> {
    const stored = this.readStoredSession();
    if (!stored) {
      this.clearSession();
      return;
    }

    this.session = stored;

    if (this.isAccessTokenUsable()) {
      this.refreshUserFromToken();
      return;
    }

    if (this.isRefreshTokenUsable()) {
      await this.performRefresh();
      return;
    }

    this.clearSession();
  }

  private async authenticateWithPassword(
    email: string,
    password: string,
  ): Promise<void> {
    const normalizedEmail = this.normalizeEmail(email);

    try {
      const response = await firstValueFrom(
        this.http.post<TokenResponse>(
          `${environment.apiBaseUrl}/api/public/auth/login`,
          {
            email: normalizedEmail,
            password,
          },
        ),
      );

      this.storeTokenResponse(response);
    } catch (error) {
      throw this.mapAuthError(error, 'auth/wrong-password');
    }
  }

  private async performRefresh(): Promise<string | null> {
    if (!this.session?.refreshToken) {
      this.clearSession();
      return null;
    }

    try {
      const response = await firstValueFrom(
        this.http.post<TokenResponse>(
          `${environment.apiBaseUrl}/api/public/auth/refresh`,
          {
            refreshToken: this.session.refreshToken,
          },
        ),
      );

      this.storeTokenResponse(response);
      return this.session?.accessToken ?? null;
    } catch {
      this.clearSession();
      return null;
    }
  }

  private storeTokenResponse(response: TokenResponse): void {
    const accessToken = response.access_token ?? response.accessToken;
    const refreshToken = response.refresh_token ?? response.refreshToken;
    const expiresIn = response.expires_in ?? response.expiresIn ?? 0;
    const refreshExpiresIn =
      response.refresh_expires_in ?? response.refreshExpiresIn ?? 0;

    if (!accessToken || !refreshToken) {
      throw {
        code: 'auth/wrong-password',
        message: 'Authentication response returned an empty token.',
      } satisfies AuthServiceError;
    }

    const now = Date.now();
    this.session = {
      accessToken,
      refreshToken,
      idToken: null,
      tokenType: response.token_type ?? response.tokenType ?? 'Bearer',
      scope: null,
      accessTokenExpiresAt: now + Math.max(0, expiresIn) * 1000,
      refreshTokenExpiresAt: now + Math.max(0, refreshExpiresIn) * 1000,
    };

    localStorage.setItem(this.storageKey, JSON.stringify(this.session));
    this.refreshUserFromToken();
  }

  private readStoredSession(): StoredSession | null {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as StoredSession;
    } catch {
      localStorage.removeItem(this.storageKey);
      return null;
    }
  }

  private clearSession(): void {
    this.session = null;
    localStorage.removeItem(this.storageKey);
    this.userSubject.next(null);
  }

  private refreshUserFromToken(): void {
    const payload = this.getCurrentPayload();
    if (!payload?.sub) {
      this.userSubject.next(null);
      return;
    }

    const givenName = this.stringValue(payload.given_name) ?? '';
    const familyName = this.stringValue(payload.family_name) ?? '';
    const fullName = [givenName, familyName].filter(Boolean).join(' ').trim();
    const displayName =
      this.stringValue(payload.name) ??
      (fullName || this.stringValue(payload.preferred_username) || 'Reader');

    this.userSubject.next({
      uid: payload.sub,
      email: this.stringValue(payload.email) ?? '',
      displayName,
      firstName: givenName,
      lastName: familyName,
      photoURL: '',
    });
  }

  private getCurrentPayload(): JwtPayload | null {
    return this.session?.accessToken
      ? this.decodeJwt(this.session.accessToken)
      : null;
  }

  private decodeJwt(token: string): JwtPayload | null {
    const parts = token.split('.');
    if (parts.length < 2) {
      return null;
    }

    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
      const json = decodeURIComponent(
        atob(padded)
          .split('')
          .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
          .join(''),
      );
      return JSON.parse(json) as JwtPayload;
    } catch {
      return null;
    }
  }

  private isAccessTokenUsable(): boolean {
    return (
      !!this.session?.accessToken &&
      this.session.accessTokenExpiresAt - Date.now() > 30_000
    );
  }

  private isAccessTokenNearExpiry(): boolean {
    return (
      !this.session || this.session.accessTokenExpiresAt - Date.now() <= 30_000
    );
  }

  private isRefreshTokenUsable(): boolean {
    return (
      !!this.session?.refreshToken &&
      this.session.refreshTokenExpiresAt - Date.now() > 30_000
    );
  }

  private stringValue(value: unknown): string | null {
    return typeof value === 'string' && value.trim().length > 0 ? value : null;
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private mapAuthError(error: unknown, fallbackCode: string): AuthServiceError {
    if (
      error &&
      typeof error === 'object' &&
      typeof (error as AuthServiceError).code === 'string'
    ) {
      return error as AuthServiceError;
    }

    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return { code: 'auth/network-request-failed' };
      }

      const body = error.error as
        | {
            error?: string;
            error_description?: string;
            message?: string;
            detail?: string;
            title?: string;
          }
        | string
        | null;

      const errorCode = typeof body === 'object' && body ? body.error : null;
      const description = this.extractHttpErrorMessage(error);

      if (error.status === 409) {
        return { code: 'auth/email-already-in-use' };
      }

      if (error.status === 401) {
        return { code: 'auth/wrong-password' };
      }

      if (errorCode === 'invalid_grant') {
        return { code: 'auth/wrong-password' };
      }

      if (error.status === 400 && /user.*not found/i.test(description)) {
        return { code: 'auth/user-not-found' };
      }

      if (description) {
        return { code: fallbackCode, message: description };
      }
    }

    return { code: fallbackCode };
  }

  private extractHttpErrorMessage(error: HttpErrorResponse): string {
    const body = error.error as
      | {
          error?: string;
          error_description?: string;
          message?: string;
          detail?: string;
          title?: string;
        }
      | string
      | null;

    if (typeof body === 'string') {
      return body.trim();
    }

    if (body && typeof body === 'object') {
      return (
        [
          body.error_description,
          body.message,
          body.detail,
          body.error,
          body.title,
        ]
          .find(
            (value): value is string =>
              typeof value === 'string' && value.trim().length > 0,
          )
          ?.trim() ?? ''
      );
    }

    return typeof error.message === 'string' ? error.message.trim() : '';
  }
}
