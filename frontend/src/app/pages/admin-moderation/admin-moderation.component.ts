import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../services/api.service';
import { ApiResponse } from '../../types/api';
import { Post, PaginationMeta } from '../../types/post';
import { Comment } from '../../types/comment';

@Component({
  selector: 'app-admin-moderation',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatChipsModule,
    MatButtonToggleModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './admin-moderation.component.html',
  styleUrl: './admin-moderation.component.scss',
})
export class AdminModerationComponent {
  postFilter = new FormControl<'all' | 'active' | 'hidden'>('all', { nonNullable: true });
  commentFilter = new FormControl<'all' | 'active' | 'hidden'>('all', { nonNullable: true });

  posts: Post[] = [];
  comments: Comment[] = [];
  postMeta: PaginationMeta = { page: 1, limit: 10, total: 0, pages: 1 };
  commentMeta: PaginationMeta = { page: 1, limit: 10, total: 0, pages: 1 };
  loadingPosts = true;
  loadingComments = true;

  constructor(private api: ApiService) {
    this.postFilter.valueChanges.subscribe(() => {
      this.postMeta = { ...this.postMeta, page: 1 };
      this.loadPosts();
    });

    this.commentFilter.valueChanges.subscribe(() => {
      this.commentMeta = { ...this.commentMeta, page: 1 };
      this.loadComments();
    });

    this.loadPosts();
    this.loadComments();
  }

  loadPosts() {
    this.loadingPosts = true;
    this.api
      .get<Post[], PaginationMeta>('/admin/posts', {
        status: this.postFilter.value,
        page: this.postMeta.page,
        limit: this.postMeta.limit,
      })
      .subscribe({
        next: (res: ApiResponse<Post[], PaginationMeta>) => {
          this.posts = res.data ?? [];
          this.postMeta = res.meta ?? { page: 1, limit: 10, total: 0, pages: 1 };
          this.loadingPosts = false;
        },
        error: (err) => {
          console.error('Failed to load posts', err);
          this.loadingPosts = false;
        },
      });
  }

  loadComments() {
    this.loadingComments = true;
    this.api
      .get<Comment[], PaginationMeta>('/admin/comments', {
        status: this.commentFilter.value,
        page: this.commentMeta.page,
        limit: this.commentMeta.limit,
      })
      .subscribe({
        next: (res: ApiResponse<Comment[], PaginationMeta>) => {
          this.comments = res.data ?? [];
          this.commentMeta = res.meta ?? { page: 1, limit: 10, total: 0, pages: 1 };
          this.loadingComments = false;
        },
        error: (err) => {
          console.error('Failed to load comments', err);
          this.loadingComments = false;
        },
      });
  }

  onPostPage(event: PageEvent) {
    this.postMeta = { ...this.postMeta, page: event.pageIndex + 1, limit: event.pageSize };
    this.loadPosts();
  }

  onCommentPage(event: PageEvent) {
    this.commentMeta = { ...this.commentMeta, page: event.pageIndex + 1, limit: event.pageSize };
    this.loadComments();
  }

  togglePost(post: Post) {
    const action = post.status === 'hidden' ? 'unhide' : 'hide';
    const prev = post.status;
    post.status = prev === 'hidden' ? 'active' : 'hidden';

    this.api.patch<Post>(`/admin/posts/${post._id}/${action}`, {}).subscribe({
      error: (err) => {
        console.error('Failed to update post status', err);
        post.status = prev;
      },
    });
  }

  toggleComment(comment: Comment) {
    const action = comment.status === 'hidden' ? 'unhide' : 'hide';
    const prev = comment.status;
    comment.status = prev === 'hidden' ? 'active' : 'hidden';

    this.api.patch<Comment>(`/admin/comments/${comment._id}/${action}`, {}).subscribe({
      error: (err) => {
        console.error('Failed to update comment status', err);
        comment.status = prev;
      },
    });
  }

  postAuthorName(post: Post) {
    if (typeof post.author === 'string') return 'Unknown';
    return post.author?.name ?? 'Unknown';
  }

  commentAuthorName(comment: Comment) {
    if (typeof comment.author === 'string') return 'Unknown';
    return comment.author?.name ?? 'Unknown';
  }

  commentPostTitle(comment: Comment) {
    if (typeof comment.post === 'string') return 'Unknown';
    return comment.post?.title ?? 'Unknown';
  }
}