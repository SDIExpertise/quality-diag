import { Component, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { LucideAngularModule, Mail, Lock, AlertCircle, LogIn } from 'lucide-angular'
import { AuthService } from '../../../core/services/auth.service'

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="login-page">
      <div class="login-card">
        <div class="login-logo">
          <div class="logo-badge">QD</div>
          <h1 class="login-title">Quality'Diag</h1>
          <p class="login-subtitle">Espace administration</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">
          <div class="field-group">
            <label for="email" class="field-label">Adresse email</label>
            <div class="field-input-wrapper">
              <lucide-angular [img]="MailIcon" size="16" class="field-icon"></lucide-angular>
              <input
                id="email"
                type="email"
                formControlName="email"
                class="field-input"
                [class.invalid]="isInvalid('email')"
                placeholder="admin@example.com"
                autocomplete="email"
              />
            </div>
            <span class="field-error" *ngIf="isInvalid('email')">
              Veuillez saisir une adresse email valide
            </span>
          </div>

          <div class="field-group">
            <label for="password" class="field-label">Mot de passe</label>
            <div class="field-input-wrapper">
              <lucide-angular [img]="LockIcon" size="16" class="field-icon"></lucide-angular>
              <input
                id="password"
                type="password"
                formControlName="password"
                class="field-input"
                [class.invalid]="isInvalid('password')"
                placeholder="••••••••"
                autocomplete="current-password"
              />
            </div>
            <span class="field-error" *ngIf="isInvalid('password')">
              Le mot de passe est requis
            </span>
          </div>

          <div class="error-banner" *ngIf="errorMessage()">
            <lucide-angular [img]="AlertIcon" size="16"></lucide-angular>
            {{ errorMessage() }}
          </div>

          <button type="submit" class="btn-submit" [disabled]="loading()">
            <lucide-angular [img]="LoginIcon" size="16" *ngIf="!loading()"></lucide-angular>
            <span class="spinner" *ngIf="loading()"></span>
            {{ loading() ? 'Connexion...' : 'Se connecter' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private fb = inject(FormBuilder)
  private authService = inject(AuthService)
  private router = inject(Router)

  MailIcon = Mail
  LockIcon = Lock
  AlertIcon = AlertCircle
  LoginIcon = LogIn

  loading = signal(false)
  errorMessage = signal<string | null>(null)

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  })

  isInvalid(field: string): boolean {
    const control = this.loginForm.get(field)
    return !!(control && control.invalid && control.touched)
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched()
      return
    }

    this.loading.set(true)
    this.errorMessage.set(null)

    const { email, password } = this.loginForm.value

    this.authService.login(email!, password!).subscribe({
      next: () => {
        this.loading.set(false)
        this.router.navigate(['/dashboard'])
      },
      error: (err) => {
        this.loading.set(false)
        if (err.status === 401) {
          this.errorMessage.set('Identifiants incorrects. Veuillez réessayer.')
        } else {
          this.errorMessage.set('Une erreur est survenue. Veuillez réessayer.')
        }
      }
    })
  }
}
