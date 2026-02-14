import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PushService {
  init(): void {
    // Placeholder: Firebase setup required for actual push notifications.
  }

  getToken(): Observable<string | null> {
    return new Observable((subscriber) => {
      if (!window.FirebasePlugin) {
        subscriber.next(null);
        subscriber.complete();
        return;
      }

      window.FirebasePlugin.getToken(
        (token: string) => {
          subscriber.next(token);
          subscriber.complete();
        },
        () => {
          subscriber.next(null);
          subscriber.complete();
        },
      );
    });
  }

  onMessage(): Observable<unknown> {
    return new Observable((subscriber) => {
      if (!window.FirebasePlugin) {
        subscriber.complete();
        return;
      }

      window.FirebasePlugin.onMessageReceived(
        (msg: unknown) => subscriber.next(msg),
        (err: unknown) => subscriber.error(err),
      );
    });
  }
}