import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, tap } from 'rxjs';
import { AuthResponse } from '../models/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSubject = new BehaviorSubject<AuthResponse | null>(this.getStoredUser());
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  login(username: string, password: string) {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, { username, password })
      .pipe(tap(res => {
        localStorage.setItem('hr_user', JSON.stringify(res));
        this.currentUserSubject.next(res);
      }));
  }

  logout() {
    localStorage.removeItem('hr_user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  get currentUser(): AuthResponse | null { return this.currentUserSubject.value; }
  get token(): string { return this.currentUser?.token ?? ''; }
  get isLoggedIn(): boolean { return !!this.currentUser; }
  get userRole(): string { return this.currentUser?.role ?? ''; }
  isAdmin(): boolean { return this.userRole === 'Admin'; }
  isHROrAdmin(): boolean { return ['Admin', 'HR'].includes(this.userRole); }

  private getStoredUser(): AuthResponse | null {
    const stored = localStorage.getItem('hr_user');
    return stored ? JSON.parse(stored) : null;
  }
}
