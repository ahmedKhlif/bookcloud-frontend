import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AuthToastService } from '../../../../core/services/auth-toast.service';
import { RolesService } from '../../../../core/services/roles.service';
import { Role } from '../../../../enums/role.enum';

type PermissionLevel = 'READ' | 'WRITE' | 'DELETE';
type ModuleKey = 'CATALOGUE' | 'LOANS' | 'RESERVATIONS' | 'USERS' | 'ROLES';

const MODULE_PERMISSIONS: Record<
  ModuleKey,
  { label: string; perms: Record<PermissionLevel, string> }
> = {
  CATALOGUE: {
    label: 'Catalogue',
    perms: {
      READ: 'catalogue.read',
      WRITE: 'catalogue.edit',
      DELETE: 'catalogue.delete',
    },
  },
  LOANS: {
    label: 'Emprunts',
    perms: {
      READ: 'loans.read',
      WRITE: 'loans.manage',
      DELETE: 'loans.delete',
    },
  },
  RESERVATIONS: {
    label: 'Reservations',
    perms: {
      READ: 'reservations.read',
      WRITE: 'reservations.manage',
      DELETE: 'reservations.delete',
    },
  },
  USERS: {
    label: 'Utilisateurs',
    perms: {
      READ: 'users.read',
      WRITE: 'users.manage',
      DELETE: 'users.delete',
    },
  },
  ROLES: {
    label: 'Roles & acces',
    perms: {
      READ: 'roles.read',
      WRITE: 'roles.manage',
      DELETE: 'roles.delete',
    },
  },
};

@Component({
  selector: 'app-admin-roles-page',
  templateUrl: './admin-roles-page.component.html',
  styleUrls: ['./admin-roles-page.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminRolesPageComponent implements OnInit {
  readonly Role = Role;
  readonly modules = Object.entries(MODULE_PERMISSIONS) as [
    ModuleKey,
    (typeof MODULE_PERMISSIONS)[ModuleKey],
  ][];

  constructor(
    private readonly rolesSvc: RolesService,

    private readonly toast: AuthToastService,

    private readonly cdr: ChangeDetectorRef,

    private readonly destroyRef: DestroyRef,
  ) {}

  loading = true;

  label: Record<Role, string> = {
    [Role.ADMIN]: 'ADMIN',
    [Role.BIBLIOTHECAIRE]: 'LIBRARIAN',
    [Role.USER]: 'USER',
  };
  permissions: Record<Role, Set<string>> = {
    [Role.ADMIN]: new Set(['*']),
    [Role.BIBLIOTHECAIRE]: new Set([]),
    [Role.USER]: new Set([]),
  };

  pendingSave: Record<Role, boolean> = {
    [Role.ADMIN]: false,
    [Role.BIBLIOTHECAIRE]: false,
    [Role.USER]: false,
  };

  ngOnInit(): void {
    this.rolesSvc.roleEffective$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((roles) => {
        ([Role.ADMIN, Role.BIBLIOTHECAIRE, Role.USER] as const).forEach(
          (role) => {
            const effective = roles.get(role);
            if (!effective) {
              return;
            }
            this.label[role] = effective.label ?? role;
            this.permissions[role] = new Set(
              Array.isArray(effective.permissions) ? effective.permissions : [],
            );
          },
        );
        this.loading = false;
        this.cdr.markForCheck();
      });
  }

  has(role: Role, perm: string): boolean {
    return (
      this.permissions[role]?.has('*') || this.permissions[role]?.has(perm)
    );
  }

  toggle(role: Role, perm: string): void {
    const set = this.permissions[role] ?? new Set<string>();
    if (set.has('*') && perm !== '*') {
      return;
    }
    if (set.has(perm)) {
      set.delete(perm);
    } else {
      set.add(perm);
    }
    this.permissions[role] = new Set(set);
    this.cdr.markForCheck();
  }

  setWildcard(role: Role, on: boolean): void {
    this.permissions[role] = on ? new Set(['*']) : new Set([]);
    this.cdr.markForCheck();
  }

  async save(role: Role): Promise<void> {
    this.pendingSave[role] = true;
    this.cdr.markForCheck();
    try {
      this.toast.showPlain(
        'Les roles sont maintenant geres par le backend BookCloud.',
        'success',
      );
    } finally {
      this.pendingSave[role] = false;
      this.cdr.markForCheck();
    }
  }
}
