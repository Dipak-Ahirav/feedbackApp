import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class HapticsService {
  tap() {
    if (navigator && 'vibrate' in navigator) {
      navigator.vibrate(10);
    }
  }
}