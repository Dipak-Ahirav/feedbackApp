import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    if (this.auth.isAuthed()) {
      return true;
    }

    return this.router.createUrlTree(['/login'], { queryParams: { redirect: state.url } });
  }
}

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    if (this.auth.isAuthed() && this.auth.isAdmin()) {
      return true;
    }

    return this.router.createUrlTree(['/feed'], { queryParams: { redirect: state.url } });
  }
}