import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule, MatChipInputEvent } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { ApiService } from '../../services/api.service';
import { Post } from '../../types/post';
import { UiCardComponent } from '../../ui/ui-card/ui-card.component';
import { UiButtonComponent } from '../../ui/ui-button/ui-button.component';

@Component({
  selector: 'app-create-post',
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
  templateUrl: './create-post.component.html',
  styleUrl: './create-post.component.scss',
})
export class CreatePostComponent {
  form: FormGroup;
  tags: string[] = [];
  readonly separatorKeysCodes = [ENTER, COMMA];
  submitting = false;

  constructor(private fb: FormBuilder, private api: ApiService, private router: Router) {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(120)]],
      content: ['', [Validators.required, Validators.maxLength(4000)]],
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

    this.api.post<Post>('/posts', { title, content, tags: this.tags }).subscribe({
      next: (res) => {
        this.submitting = false;
        this.router.navigate(['/posts', res.data._id]);
      },
      error: (err) => {
        console.error('Failed to create post', err);
        this.submitting = false;
      },
    });
  }
}