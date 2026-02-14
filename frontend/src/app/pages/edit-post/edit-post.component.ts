import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule, MatChipInputEvent } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ApiResponse } from '../../types/api';
import { Post } from '../../types/post';
import { UiCardComponent } from '../../ui/ui-card/ui-card.component';
import { UiButtonComponent } from '../../ui/ui-button/ui-button.component';

@Component({
  selector: 'app-edit-post',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatIconModule,
    UiCardComponent,
    UiButtonComponent,
  ],
  templateUrl: './edit-post.component.html',
  styleUrl: './edit-post.component.scss',
})
export class EditPostComponent {
  form: FormGroup;
  tags: string[] = [];
  readonly separatorKeysCodes = [ENTER, COMMA];
  loading = true;
  submitting = false;
  postId = '';

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService,
  ) {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(120)]],
      content: ['', [Validators.required, Validators.maxLength(4000)]],
    });

    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) return;
      this.postId = id;
      this.fetchPost();
    });
  }

  fetchPost() {
    this.loading = true;
    this.api.get<Post>(`/posts/${this.postId}`).subscribe({
      next: (res: ApiResponse<Post>) => {
        const post = res.data;
        if (!this.canEdit(post)) {
          this.router.navigate(['/posts', this.postId]);
          return;
        }
        this.form.patchValue({ title: post.title, content: post.content });
        this.tags = post.tags ?? [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load post', err);
        this.loading = false;
      },
    });
  }

  addTag(event: MatChipInputEvent) {
    const value = (event.value || '').trim();
    if (!value) return;
    if (this.tags.length >= 10) return;
    if (!this.tags.includes(value)) {
      this.tags = [...this.tags, value];
    }
    event.chipInput?.clear();
  }

  removeTag(tag: string) {
    this.tags = this.tags.filter((t) => t !== tag);
  }

  submit() {
    if (this.form.invalid || this.submitting) return;
    const { title, content } = this.form.value as { title: string; content: string };
    this.submitting = true;

    this.api.patch<Post>(`/posts/${this.postId}`, { title, content, tags: this.tags }).subscribe({
      next: (res) => {
        this.submitting = false;
        this.router.navigate(['/posts', res.data._id]);
      },
      error: (err) => {
        console.error('Failed to update post', err);
        this.submitting = false;
      },
    });
  }

  private canEdit(post: Post) {
    if (this.auth.isAdmin()) return true;
    const userId = this.auth.userId;
    if (!userId) return false;
    const authorId = typeof post.author === 'string' ? post.author : post.author.id;
    return authorId === userId;
  }
}