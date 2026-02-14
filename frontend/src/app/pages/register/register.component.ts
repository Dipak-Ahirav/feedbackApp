import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UiCardComponent } from '../../ui/ui-card/ui-card.component';
import { UiButtonComponent } from '../../ui/ui-button/ui-button.component';
import { UiInputComponent } from '../../ui/ui-input/ui-input.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, UiCardComponent, UiButtonComponent, UiInputComponent],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  form: FormGroup<{
    name: FormControl<string>;
    email: FormControl<string>;
    password: FormControl<string>;
  }>;

  constructor(private auth: AuthService, private router: Router, private route: ActivatedRoute) {
    this.form = new FormGroup({
      name: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(2)],
      }),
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
    const { name, email, password } = this.form.value as {
      name: string;
      email: string;
      password: string;
    };
    if (!name || !email || !password) return;

    this.auth.register({ name, email, password }).subscribe({
      next: () => this.router.navigateByUrl(this.safeRedirect() ?? '/feed'),
      error: (err) => console.error('register failed', err),
    });
  }

  private safeRedirect() {
    const redirect = this.route.snapshot.queryParamMap.get('redirect');
    if (!redirect || !redirect.startsWith('/')) return null;
    if (redirect.startsWith('/login') || redirect.startsWith('/register')) return null;
    return redirect;
  }
}
