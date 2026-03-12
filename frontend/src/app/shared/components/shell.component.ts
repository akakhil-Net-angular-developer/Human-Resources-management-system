import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterModule, MatToolbarModule, MatSidenavModule, MatListModule, MatIconModule, MatButtonModule, MatMenuModule, MatDividerModule],
  template: `
    <mat-sidenav-container class="app-container">
      <mat-sidenav #sidenav mode="side" opened class="sidenav">
        <div class="sidenav-header">
          <mat-icon class="logo-icon">people</mat-icon>
          <span class="logo-text">HR<strong>MS</strong></span>
        </div>
        <mat-divider></mat-divider>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active-link">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/employees" routerLinkActive="active-link">
            <mat-icon matListItemIcon>badge</mat-icon>
            <span matListItemTitle>Employees</span>
          </a>
          <a mat-list-item routerLink="/departments" routerLinkActive="active-link">
            <mat-icon matListItemIcon>corporate_fare</mat-icon>
            <span matListItemTitle>Departments</span>
          </a>
          <a mat-list-item routerLink="/leaves" routerLinkActive="active-link">
            <mat-icon matListItemIcon>event_busy</mat-icon>
            <span matListItemTitle>Leave Requests</span>
          </a>
        </mat-nav-list>
        <div class="sidenav-footer">
          <mat-divider></mat-divider>
          <div class="user-info">
            <mat-icon>account_circle</mat-icon>
            <div>
              <div class="username">{{ auth.currentUser?.username }}</div>
              <div class="role-badge" [class]="'role-' + auth.userRole.toLowerCase()">{{ auth.userRole }}</div>
            </div>
          </div>
        </div>
      </mat-sidenav>
      <mat-sidenav-content>
        <mat-toolbar color="primary" class="toolbar">
          <span class="toolbar-title">
            <ng-container *ngIf="router.url.includes('dashboard')">Dashboard</ng-container>
            <ng-container *ngIf="router.url.includes('employees')">Employees</ng-container>
            <ng-container *ngIf="router.url.includes('departments')">Departments</ng-container>
            <ng-container *ngIf="router.url.includes('leaves')">Leave Requests</ng-container>
          </span>
          <span class="spacer"></span>
          <button mat-icon-button [matMenuTriggerFor]="userMenu">
            <mat-icon>account_circle</mat-icon>
          </button>
          <mat-menu #userMenu="matMenu">
            <button mat-menu-item disabled><mat-icon>person</mat-icon>{{ auth.currentUser?.username }} ({{ auth.userRole }})</button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="logout()"><mat-icon>logout</mat-icon>Logout</button>
          </mat-menu>
        </mat-toolbar>
        <div class="page-content">
          <router-outlet></router-outlet>
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .app-container { height: 100vh; }
    .sidenav { width: 240px; background: #1a237e; color: white; }
    .sidenav-header { display: flex; align-items: center; gap: 12px; padding: 20px 16px; }
    .logo-icon { font-size: 32px; width: 32px; height: 32px; color: #64b5f6; }
    .logo-text { font-size: 22px; color: white; }
    mat-nav-list a { color: rgba(255,255,255,0.8) !important; margin: 2px 8px; border-radius: 8px; }
    mat-nav-list a:hover { background: rgba(255,255,255,0.1) !important; color: white !important; }
    .active-link { background: rgba(100,181,246,0.2) !important; color: #64b5f6 !important; border-left: 3px solid #64b5f6; }
    .sidenav-footer { position: absolute; bottom: 0; width: 100%; padding: 0; }
    .user-info { display: flex; align-items: center; gap: 12px; padding: 16px; color: rgba(255,255,255,0.85); }
    .username { font-weight: 600; font-size: 14px; }
    .role-badge { font-size: 11px; padding: 2px 8px; border-radius: 10px; margin-top: 2px; display: inline-block; }
    .role-admin { background: #f44336; color: white; }
    .role-hr { background: #ff9800; color: white; }
    .role-employee { background: #4caf50; color: white; }
    .toolbar { box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
    .toolbar-title { font-size: 18px; font-weight: 500; }
    .spacer { flex: 1; }
    .page-content { padding: 24px; background: #f5f7fa; min-height: calc(100vh - 64px); overflow-y: auto; }
  `]
})
export class ShellComponent {
  constructor(public auth: AuthService, public router: Router) {}
  logout() { this.auth.logout(); }
}
