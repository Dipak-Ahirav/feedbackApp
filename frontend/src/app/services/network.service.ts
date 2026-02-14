import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NetworkService {
  private onlineSubject = new BehaviorSubject<boolean>(navigator.onLine);
  isOnline$ = this.onlineSubject.asObservable();

  constructor() {
    window.addEventListener('online', () => this.onlineSubject.next(true));
    window.addEventListener('offline', () => this.onlineSubject.next(false));
    document.addEventListener('online', () => this.onlineSubject.next(true), false);
    document.addEventListener('offline', () => this.onlineSubject.next(false), false);
  }

  get isOnline() {
    return this.onlineSubject.value;
  }
}