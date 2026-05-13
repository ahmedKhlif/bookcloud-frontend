import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';

import { Role } from '../../enums/role.enum';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  async canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot,
  ): Promise<boolean | UrlTree> {
    await this.auth.authStateReady();

    if (!(await this.auth.isLoggedIn())) {
      return this.router.createUrlTree(['/auth/login'], {
        queryParams: { returnUrl: state.url },
      });
    }

    const requiredRoles = (route.data?.['roles'] as Role[] | undefined) ?? [];
    if (requiredRoles.length === 0 || this.auth.hasAnyRole(requiredRoles)) {
      return true;
    }

    return this.router.createUrlTree(['/403'], {
      queryParams: { returnUrl: state.url },
    });
  }
}
