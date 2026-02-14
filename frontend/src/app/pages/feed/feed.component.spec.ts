import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { FeedComponent } from './feed.component';
import { ApiService } from '../../services/api.service';
import { SocketService } from '../../services/socket.service';

class ApiServiceStub {
  get() {
    return of({ data: [], meta: { page: 1, limit: 10, total: 0, pages: 1 } });
  }
}

class SocketServiceStub {
  connect() {}
  on() {
    return of();
  }
}

describe('FeedComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeedComponent],
      providers: [
        { provide: ApiService, useClass: ApiServiceStub },
        { provide: SocketService, useClass: SocketServiceStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(FeedComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});