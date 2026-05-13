import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, distinctUntilChanged, map } from 'rxjs';

import { EffectiveRole } from '../../models/role-document.model';
import { Role } from '../../enums/role.enum';

export const DEFAULT_ROLE_PERMISSIONS: Record<Role, string[]> = {
  [Role.USER]: ['catalogue.read', 'profile.self'],
  [Role.BIBLIOTHECAIRE]: [
    'catalogue.read',
    'catalogue.edit',
    'loans.manage',
    'reservations.manage',
    'profile.self',
  ],
  [Role.ADMIN]: ['*'],
};

@Injectable({ providedIn: 'root' })
export class RolesService {
  readonly roleEffective$ = new BehaviorSubject<Map<Role, EffectiveRole>>(
    this.buildDefaults(),
  );

  getCachedRole(role: Role | null | undefined): EffectiveRole | null {
    if (!role) {
      return null;
    }
    return this.roleEffective$.value.get(role) ?? null;
  }

  watchEffectiveRole(role: Role): Observable<EffectiveRole> {
    return this.roleEffective$.pipe(
      map((roles) => roles.get(role) ?? this.fallbackEffective(role)),
      distinctUntilChanged(
        (a, b) => a.permissions.join(',') === b.permissions.join(','),
      ),
    );
  }

  hasPermission(role: Role | null | undefined, permission: string): boolean {
    if (!role) {
      return false;
    }
    const effective =
      this.roleEffective$.value.get(role) ?? this.fallbackEffective(role);
    return (
      effective.permissions.includes('*') ||
      effective.permissions.includes(permission)
    );
  }

  hasPermission$(
    role: Role | null | undefined,
    permission: string,
  ): Observable<boolean> {
    return this.roleEffective$.pipe(
      map(() => this.hasPermission(role, permission)),
      distinctUntilChanged(),
    );
  }

  private buildDefaults(): Map<Role, EffectiveRole> {
    return new Map<Role, EffectiveRole>([
      [Role.ADMIN, this.fallbackEffective(Role.ADMIN)],
      [Role.BIBLIOTHECAIRE, this.fallbackEffective(Role.BIBLIOTHECAIRE)],
      [Role.USER, this.fallbackEffective(Role.USER)],
    ]);
  }

  private fallbackEffective(role: Role): EffectiveRole {
    return {
      id: role,
      label: role,
      permissions: DEFAULT_ROLE_PERMISSIONS[role],
    };
  }
}
