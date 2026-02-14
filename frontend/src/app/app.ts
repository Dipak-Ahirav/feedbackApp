import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { trigger, transition, style, query, group, animate } from '@angular/animations';
import { NavbarComponent } from './shared/navbar/navbar.component';
import { BottomNavComponent } from './components/bottom-nav/bottom-nav.component';
import { FabComponent } from './components/fab/fab.component';
import { AuthService } from './services/auth.service';
import { NetworkService } from './services/network.service';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, NavbarComponent, BottomNavComponent, FabComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  animations: [
    trigger('routeFade', [
      transition('* <=> *', [
        query(
          ':enter, :leave',
          [style({ position: 'absolute', width: '100%', opacity: 0 })],
          { optional: true },
        ),
        group([
          query(
            ':leave',
            [animate('200ms ease', style({ opacity: 0, transform: 'translateY(12px)' }))],
            { optional: true },
          ),
          query(
            ':enter',
            [animate('280ms ease', style({ opacity: 1, transform: 'translateY(0)' }))],
            { optional: true },
          ),
        ]),
      ]),
    ]),
  ],
})
export class App {
  isOnline$: Observable<boolean>;

  constructor(private auth: AuthService, private network: NetworkService) {
    this.isOnline$ = this.network.isOnline$;
    if (this.auth.token) {
      this.auth.me().subscribe({
        error: () => {
          // ignore refresh errors
        },
      });
    }
  }

  prepareRoute(outlet: RouterOutlet) {
    if (!outlet?.isActivated) return '';
    return outlet.activatedRouteData?.['animation'] || outlet.activatedRoute?.snapshot?.routeConfig?.path;
  }
}
