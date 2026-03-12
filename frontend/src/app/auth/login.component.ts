import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
  template: `
    <div class="login-container">
      <div class="login-left">
        <div class="brand">
          <mat-icon class="brand-icon">people</mat-icon>
          <h1>HR<span>Management</span></h1>
        </div>
        <p class="tagline">Streamline your workforce, one click at a time.</p>
        <div class="features">
          <div class="feature"><mat-icon>verified_user</mat-icon><span>Secure JWT Authentication</span></div>
          <div class="feature"><mat-icon>dashboard</mat-icon><span>Real-time Dashboard</span></div>
          <div class="feature"><mat-icon>event_available</mat-icon><span>Leave Management</span></div>
        </div>
      </div>
      <div class="login-right">
        <mat-card class="login-card">
          <mat-card-header>
            <mat-card-title>Welcome Back</mat-card-title>
            <mat-card-subtitle>Sign in to your account</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="demo-credentials">
              <p><strong>Demo Logins:</strong></p>
              <p>Admin: <code>admin / Admin@123</code></p>
              <p>HR: <code>hr.sarah / HR@123</code></p>
              <p>Employee: <code>emp.ahmed / Emp@123</code></p>
            </div>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Username</mat-label>
              <input matInput [(ngModel)]="username" placeholder="Enter username" (keyup.enter)="login()">
              <mat-icon matPrefix>person</mat-icon>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput [type]="showPassword ? 'text' : 'password'" [(ngModel)]="password" (keyup.enter)="login()">
              <mat-icon matPrefix>lock</mat-icon>
              <button mat-icon-button matSuffix (click)="showPassword = !showPassword">
                <mat-icon>{{ showPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </mat-form-field>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary" class="full-width login-btn" (click)="login()" [disabled]="loading">
              <mat-spinner *ngIf="loading" diameter="20"></mat-spinner>
              <span *ngIf="!loading">Sign In</span>
            </button>
          </mat-card-actions>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .login-container { display: flex; min-height: 100vh; }
    .login-left { flex: 1; background: linear-gradient(135deg, #1976d2 0%, #0d47a1 100%); color: white; display: flex; flex-direction: column; justify-content: center; padding: 60px; }
    .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; }
    .brand-icon { font-size: 48px; width: 48px; height: 48px; }
    .brand h1 { font-size: 36px; margin: 0; font-weight: 300; }
    .brand h1 span { font-weight: 700; }
    .tagline { font-size: 18px; opacity: 0.85; margin-bottom: 40px; }
    .features { display: flex; flex-direction: column; gap: 16px; }
    .feature { display: flex; align-items: center; gap: 12px; font-size: 15px; }
    .login-right { flex: 1; display: flex; align-items: center; justify-content: center; background: #f5f7fa; padding: 40px; }
    .login-card { width: 100%; max-width: 420px; padding: 24px; border-radius: 12px !important; box-shadow: 0 8px 32px rgba(0,0,0,0.12) !important; }
    .demo-credentials { background: #e3f2fd; border-radius: 8px; padding: 12px 16px; margin-bottom: 20px; font-size: 13px; }
    .demo-credentials code { background: white; padding: 2px 6px; border-radius: 4px; font-size: 12px; }
    .full-width { width: 100%; }
    .login-btn { height: 48px; font-size: 16px; letter-spacing: 0.5px; display: flex; align-items: center; justify-content: center; gap: 8px; }
    mat-card-header { margin-bottom: 24px; }
    mat-card-title { font-size: 24px !important; }
    mat-card-actions { padding: 0 16px 16px !important; }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  showPassword = false;
  loading = false;

  constructor(private auth: AuthService, private router: Router, private snackBar: MatSnackBar) {}

  login() {
    if (!this.username || !this.password) { this.snackBar.open('Please enter credentials', 'Close', { duration: 3000 }); return; }
    this.loading = true;
    this.auth.login(this.username, this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => { this.snackBar.open('Invalid username or password', 'Close', { duration: 3000 }); this.loading = false; }
    });
  }
}
