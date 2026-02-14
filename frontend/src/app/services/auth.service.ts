import { Injectable, computed, signal } from '@angular/core';
import { map, tap } from 'rxjs/operators';
import { ApiService } from './api.service';
import { AuthPayload, LoginInput, RegisterInput, User } from '../types/auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenSignal = signal<string | null>(localStorage.getItem('token'));
  private roleSignal = signal<string | null>(localStorage.getItem('role'));
  private userIdSignal = signal<string | null>(localStorage.getItem('userId'));
  private userSignal = signal<User | null>(null);

  isAuthed = computed(() => !!this.tokenSignal());
  isAdmin = computed(() => this.roleSignal() === 'admin');

  constructor(private api: ApiService) {}

  get token(): string | null {
    return this.tokenSignal();
  }

  get userId(): string | null {
    return this.userIdSignal();
  }

  login(input: LoginInput) {
    return this.api.post<AuthPayload>('/auth/login', input).pipe(
      map((res) => res.data),
      tap((payload) => this.setSession(payload)),
    );
  }

  register(input: RegisterInput) {
    return this.api.post<AuthPayload>('/auth/register', input).pipe(
      map((res) => res.data),
      tap((payload) => this.setSession(payload)),
    );
  }

  me() {
    return this.api.get<{ user: User }>('/auth/me').pipe(
      map((res) => res.data.user),
      tap((user) => {
        this.userSignal.set(user);
        if (user?.id) {
          localStorage.setItem('userId', user.id);
          this.userIdSignal.set(user.id);
        }
      }),
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    this.tokenSignal.set(null);
    this.roleSignal.set(null);
    this.userIdSignal.set(null);
    this.userSignal.set(null);
  }

  private setSession(payload: AuthPayload) {
    localStorage.setItem('token', payload.token);
    localStorage.setItem('role', payload.user.role);
    localStorage.setItem('userId', payload.user.id);
    this.tokenSignal.set(payload.token);
    this.roleSignal.set(payload.user.role);
    this.userIdSignal.set(payload.user.id);
    this.userSignal.set(payload.user);
  }
}