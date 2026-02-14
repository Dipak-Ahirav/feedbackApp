import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { RouterLink } from '@angular/router';
import {
  BehaviorSubject,
  Subject,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  map,
  startWith,
  switchMap,
  takeUntil,
} from 'rxjs';
import { ApiService } from '../../services/api.service';
import { ApiResponse } from '../../types/api';
import { Post, PaginationMeta } from '../../types/post';
import { SocketService } from '../../services/socket.service';
import { UiCardComponent } from '../../ui/ui-card/ui-card.component';
import { UiButtonComponent } from '../../ui/ui-button/ui-button.component';

interface PostCreatedEvent {
  post: Post;
}

interface PostLikedEvent {
  postId: string;
  likeCount?: number;
}

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatChipsModule,
    MatInputModule,
    MatSelectModule,
    MatButtonToggleModule,
    MatPaginatorModule,
    RouterLink,
    UiCardComponent,
    UiButtonComponent,
  ],
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.scss',
})
export class FeedComponent {
  searchControl = new FormControl<string>('', { nonNullable: true });
  tagControl = new FormControl<string>('all', { nonNullable: true });
  sortControl = new FormControl<'latest' | 'top'>('latest', { nonNullable: true });

  private pageSubject = new BehaviorSubject<{ page: number; limit: number }>({ page: 1, limit: 10 });
  private destroy$ = new Subject<void>();
  loading = false;
  posts: Post[] = [];
  meta: PaginationMeta = { page: 1, limit: 10, total: 0, pages: 1 };
  tags: string[] = ['all'];

  constructor(private api: ApiService, private sockets: SocketService) {
    const search$ = this.searchControl.valueChanges.pipe(
      debounceTime(300),
      map((value) => value.trim()),
      distinctUntilChanged(),
      startWith(this.searchControl.value),
    );

    combineLatest([
      search$,
      this.tagControl.valueChanges.pipe(startWith(this.tagControl.value)),
      this.sortControl.valueChanges.pipe(startWith(this.sortControl.value)),
      this.pageSubject.asObservable(),
    ])
      .pipe(
        switchMap(([q, tag, sort, page]) => {
          this.loading = true;
          return this.api.get<Post[], PaginationMeta>('/posts', {
            q: q || undefined,
            tag: tag === 'all' ? undefined : tag,
            sort,
            page: page.page,
            limit: page.limit,
          });
        }),
      )
      .subscribe({
        next: (payload: ApiResponse<Post[], PaginationMeta>) => {
          this.posts = (payload.data || []).filter((post) => post.status !== 'hidden');
          this.meta = payload.meta ?? { page: 1, limit: 10, total: 0, pages: 1 };
          const nextTags = this.collectTags(this.posts);
          this.tags = Array.from(new Set([...this.tags, ...nextTags]));
          this.loading = false;
        },
        error: (err) => {
          console.error('Failed to load feed', err);
          this.loading = false;
        },
      });

    this.sockets.connect();

    this.sockets
      .on<PostCreatedEvent>('post:created')
      .pipe(takeUntil(this.destroy$))
      .subscribe((event) => {
        if (event?.post?.status === 'hidden') return;
        this.posts = [event.post, ...this.posts];
        this.meta.total += 1;
        const nextTags = this.collectTags(this.posts);
        this.tags = Array.from(new Set([...this.tags, ...nextTags]));
      });

    this.sockets
      .on<PostLikedEvent>('post:liked')
      .pipe(takeUntil(this.destroy$))
      .subscribe((event) => {
        const post = this.posts.find((p) => p._id === event.postId);
        if (!post) return;
        if (typeof event.likeCount === 'number') {
          post.likeCount = event.likeCount;
        } else {
          post.likeCount += 1;
        }
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  refresh() {
    const current = this.pageSubject.value;
    this.pageSubject.next({ ...current });
  }

  onPageChange(event: PageEvent) {
    this.pageSubject.next({ page: event.pageIndex + 1, limit: event.pageSize });
  }

  preview(text: string, max = 160) {
    if (text.length <= max) return text;
    return `${text.slice(0, max).trim()}...`;
  }

  authorName(post: Post) {
    if (typeof post.author === 'string') return 'Unknown';
    return post.author?.name ?? 'Unknown';
  }

  private collectTags(posts: Post[]) {
    const set = new Set<string>();
    posts.forEach((post) => post.tags?.forEach((tag) => set.add(tag)));
    return ['all', ...Array.from(set).sort()];
  }
}