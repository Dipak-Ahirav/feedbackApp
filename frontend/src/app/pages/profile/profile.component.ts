import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ApiResponse } from '../../types/api';
import { Post, PaginationMeta } from '../../types/post';
import { User } from '../../types/auth';
import { UiCardComponent } from '../../ui/ui-card/ui-card.component';
import { UiButtonComponent } from '../../ui/ui-button/ui-button.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, UiCardComponent, UiButtonComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent {
  user: User | null = null;
  posts: Post[] = [];
  loadingUser = true;
  loadingPosts = true;

  constructor(private auth: AuthService, private api: ApiService, private router: Router) {
    this.loadProfile();
  }

  loadProfile() {
    this.loadingUser = true;
    this.auth.me().subscribe({
      next: (user) => {
        this.user = user;
        this.loadingUser = false;
        this.loadPosts();
      },
      error: (err) => {
        console.error('Failed to load profile', err);
        this.loadingUser = false;
      },
    });
  }

  loadPosts() {
    if (!this.user) return;
    this.loadingPosts = true;
    this.api
      .get<Post[], PaginationMeta>('/posts', {
        author: this.user.id,
        sort: 'latest',
        page: 1,
        limit: 20,
      })
      .subscribe({
        next: (res: ApiResponse<Post[], PaginationMeta>) => {
          this.posts = res.data ?? [];
          this.loadingPosts = false;
        },
        error: (err) => {
          console.error('Failed to load posts', err);
          this.loadingPosts = false;
        },
      });
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  deletePost(post: Post) {
    const prev = this.posts;
    this.posts = this.posts.filter((p) => p._id !== post._id);
    this.api.delete<{ id: string }>(`/posts/${post._id}`).subscribe({
      error: (err) => {
        console.error('Failed to delete post', err);
        this.posts = prev;
      },
    });
  }
}