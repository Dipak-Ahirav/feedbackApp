import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UiCardComponent } from '../../ui/ui-card/ui-card.component';
import { UiButtonComponent } from '../../ui/ui-button/ui-button.component';
import { UiInputComponent } from '../../ui/ui-input/ui-input.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, UiCardComponent, UiButtonComponent, UiInputComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  form: FormGroup<{
    email: FormControl<string>;
    password: FormControl<string>;
  }>;

  constructor(private auth: AuthService, private router: Router, private route: ActivatedRoute) {
    this.form = new FormGroup({
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
      }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(6)],
      }),
    });
  }

  submit() {
    if (this.form.invalid) return;
    const { email, password } = this.form.value as { email: string; password: string };
    if (!email || !password) return;

    this.auth.login({ email, password }).subscribe({
      next: () => this.router.navigateByUrl(this.safeRedirect() ?? '/feed'),
      error: (err) => console.error('login failed', err),
    });
  }

  private safeRedirect() {
    const redirect = this.route.snapshot.queryParamMap.get('redirect');
    if (!redirect || !redirect.startsWith('/')) return null;
    if (redirect.startsWith('/login') || redirect.startsWith('/register')) return null;
    return redirect;
  }
}
