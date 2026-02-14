import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { Subject, takeUntil } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ApiResponse } from '../../types/api';
import { Post, PaginationMeta } from '../../types/post';
import { Comment } from '../../types/comment';
import { SocketService } from '../../services/socket.service';
import { UiCardComponent } from '../../ui/ui-card/ui-card.component';
import { UiButtonComponent } from '../../ui/ui-button/ui-button.component';

interface CommentCreatedEvent {
  postId: string;
  comment: Comment;
}

@Component({
  selector: 'app-post-details',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatChipsModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatIconModule,
    UiCardComponent,
    UiButtonComponent,
  ],
  templateUrl: './post-details.component.html',
  styleUrl: './post-details.component.scss',
})
export class PostDetailsComponent {
  post: Post | null = null;
  loadingPost = true;
  likedByMe = false;

  comments: Comment[] = [];
  loadingComments = false;
  commentMeta: PaginationMeta = { page: 1, limit: 5, total: 0, pages: 1 };

  commentForm = new FormGroup({
    content: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(1000)],
    }),
  });

  editingCommentId: string | null = null;
  editControl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(1000)],
  });

  private postId = '';
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private auth: AuthService,
    private sockets: SocketService,
  ) {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) return;
      this.postId = id;
      this.commentMeta = { ...this.commentMeta, page: 1 };
      this.fetchPost();
      this.loadComments();
    });

    this.sockets.connect();
    this.sockets
      .on<CommentCreatedEvent>('comment:created')
      .pipe(takeUntil(this.destroy$))
      .subscribe((event) => {
        if (!event || event.postId !== this.postId) return;
        if (this.commentMeta.page === 1) {
          this.comments = [event.comment, ...this.comments];
        }
        if (this.post) {
          this.post.commentCount += 1;
        }
        this.commentMeta.total += 1;
        this.commentMeta.pages = Math.ceil(this.commentMeta.total / this.commentMeta.limit) || 1;
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  fetchPost() {
    this.loadingPost = true;
    this.api.get<Post>(`/posts/${this.postId}`).subscribe({
      next: (res: ApiResponse<Post>) => {
        this.post = res.data;
        this.loadingPost = false;
      },
      error: (err) => {
        console.error('Failed to load post', err);
        this.loadingPost = false;
      },
    });
  }

  loadComments() {
    this.loadingComments = true;
    this.api
      .get<Comment[], PaginationMeta>(`/posts/${this.postId}/comments`, {
        page: this.commentMeta.page,
        limit: this.commentMeta.limit,
      })
      .subscribe({
        next: (res: ApiResponse<Comment[], PaginationMeta>) => {
          this.comments = res.data ?? [];
          this.commentMeta = res.meta ?? { page: 1, limit: 5, total: 0, pages: 1 };
          this.loadingComments = false;
        },
        error: (err) => {
          console.error('Failed to load comments', err);
          this.loadingComments = false;
        },
      });
  }

  onCommentPage(event: PageEvent) {
    this.commentMeta = {
      ...this.commentMeta,
      page: event.pageIndex + 1,
      limit: event.pageSize,
    };
    this.loadComments();
  }

  canInteract() {
    return this.auth.isAuthed();
  }

  canEditPost() {
    if (!this.post) return false;
    if (this.auth.isAdmin()) return true;
    const userId = this.auth.userId;
    if (!userId) return false;
    const authorId = typeof this.post.author === 'string' ? this.post.author : this.post.author.id;
    return authorId === userId;
  }

  toggleLike() {
    if (!this.canInteract()) {
      this.router.navigate(['/login'], { queryParams: { redirect: this.router.url } });
      return;
    }

    if (!this.post) return;

    if (this.likedByMe) {
      const prev = this.post.likeCount;
      this.post.likeCount = Math.max(0, this.post.likeCount - 1);
      this.likedByMe = false;

      this.api.delete<{ liked: false }>(`/posts/${this.postId}/like`).subscribe({
        error: (err) => {
          console.error('Failed to unlike', err);
          this.post!.likeCount = prev;
          this.likedByMe = true;
        },
      });
    } else {
      const prev = this.post.likeCount;
      this.post.likeCount += 1;
      this.likedByMe = true;

      this.api.post<{ liked: true; alreadyLiked?: boolean }>(`/posts/${this.postId}/like`, {}).subscribe({
        next: (res) => {
          if (res.data?.alreadyLiked) {
            this.post!.likeCount = Math.max(prev + 1, this.post!.likeCount);
          }
        },
        error: (err) => {
          console.error('Failed to like', err);
          this.post!.likeCount = prev;
          this.likedByMe = false;
        },
      });
    }
  }

  submitComment() {
    if (!this.canInteract()) {
      this.router.navigate(['/login'], { queryParams: { redirect: this.router.url } });
      return;
    }

    if (this.commentForm.invalid || !this.post) return;

    const content = this.commentForm.value.content?.trim();
    if (!content) return;

    const optimisticComment: Comment = {
      _id: `optimistic-${Date.now()}`,
      post: this.postId,
      author: { id: this.auth.userId ?? '', name: 'You' },
      content,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (this.commentMeta.page === 1) {
      this.comments = [optimisticComment, ...this.comments];
    }

    this.post.commentCount += 1;
    this.commentMeta.total += 1;
    this.commentMeta.pages = Math.ceil(this.commentMeta.total / this.commentMeta.limit) || 1;
    this.commentForm.reset({ content: '' });

    this.api.post<Comment>(`/posts/${this.postId}/comments`, { content }).subscribe({
      next: (res) => {
        if (this.commentMeta.page === 1) {
          this.comments = this.comments.map((c) => (c._id === optimisticComment._id ? res.data : c));
        }
      },
      error: (err) => {
        console.error('Failed to add comment', err);
        this.comments = this.comments.filter((c) => c._id !== optimisticComment._id);
        this.post!.commentCount = Math.max(0, this.post!.commentCount - 1);
        this.commentMeta.total = Math.max(0, this.commentMeta.total - 1);
        this.commentMeta.pages = Math.ceil(this.commentMeta.total / this.commentMeta.limit) || 1;
      },
    });
  }

  startEdit(comment: Comment) {
    this.editingCommentId = comment._id;
    this.editControl.setValue(comment.content);
  }

  cancelEdit() {
    this.editingCommentId = null;
  }

  saveEdit(comment: Comment) {
    const content = this.editControl.value.trim();
    if (!content) return;

    const prev = comment.content;
    comment.content = content;

    this.api.patch<Comment>(`/comments/${comment._id}`, { content }).subscribe({
      next: (res) => {
        comment.content = res.data.content;
        this.editingCommentId = null;
      },
      error: (err) => {
        console.error('Failed to update comment', err);
        comment.content = prev;
      },
    });
  }

  deleteComment(comment: Comment) {
    if (!this.post) return;

    const prev = this.comments;
    this.comments = this.comments.filter((c) => c._id !== comment._id);
    this.post.commentCount = Math.max(0, this.post.commentCount - 1);
    this.commentMeta.total = Math.max(0, this.commentMeta.total - 1);
    this.commentMeta.pages = Math.ceil(this.commentMeta.total / this.commentMeta.limit) || 1;

    this.api.delete<{ id: string }>(`/comments/${comment._id}`).subscribe({
      error: (err) => {
        console.error('Failed to delete comment', err);
        this.comments = prev;
        this.post!.commentCount += 1;
        this.commentMeta.total += 1;
        this.commentMeta.pages = Math.ceil(this.commentMeta.total / this.commentMeta.limit) || 1;
      },
    });
  }

  canEdit(comment: Comment) {
    if (this.auth.isAdmin()) return true;
    const userId = this.auth.userId;
    if (!userId) return false;
    const authorId = typeof comment.author === 'string' ? comment.author : comment.author.id;
    return authorId === userId;
  }

  authorName(comment: Comment) {
    if (typeof comment.author === 'string') return 'Unknown';
    return comment.author?.name ?? 'Unknown';
  }

  postAuthorName() {
    if (!this.post) return 'Unknown';
    if (typeof this.post.author === 'string') return 'Unknown';
    return this.post.author?.name ?? 'Unknown';
  }
}