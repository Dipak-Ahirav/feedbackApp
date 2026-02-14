import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, EMPTY } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket: Socket | null = null;
  private connected = false;

  connect() {
    if (this.connected) return;

    try {
      this.socket = io(environment.socketUrl, {
        autoConnect: true,
        transports: ['websocket', 'polling'],
      });
      this.connected = true;

      this.socket.on('connect_error', () => {
        // optional sockets: ignore errors
      });
    } catch {
      this.connected = false;
      this.socket = null;
    }
  }

  on<T>(event: string): Observable<T> {
    if (!this.socket) {
      return EMPTY;
    }
    return new Observable<T>((subscriber) => {
      const handler = (data: T) => subscriber.next(data);
      this.socket?.on(event, handler);
      return () => this.socket?.off(event, handler);
    });
  }
}