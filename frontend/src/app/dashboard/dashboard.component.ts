import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { Dashboard } from '../shared/models/models';
import { DashboardService } from '../shared/services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatProgressSpinnerModule, MatTableModule, MatChipsModule],
  template: `
    <div *ngIf="loading" class="loading-center"><mat-spinner></mat-spinner></div>
    <div *ngIf="data" class="dashboard">
      <div class="stats-grid">
        <mat-card class="stat-card blue">
          <div class="stat-content">
            <div><div class="stat-value">{{ data.totalEmployees }}</div><div class="stat-label">Total Employees</div></div>
            <mat-icon class="stat-icon">people</mat-icon>
          </div>
        </mat-card>
        <mat-card class="stat-card green">
          <div class="stat-content">
            <div><div class="stat-value">{{ data.activeEmployees }}</div><div class="stat-label">Active Employees</div></div>
            <mat-icon class="stat-icon">check_circle</mat-icon>
          </div>
        </mat-card>
        <mat-card class="stat-card purple">
          <div class="stat-content">
            <div><div class="stat-value">{{ data.totalDepartments }}</div><div class="stat-label">Departments</div></div>
            <mat-icon class="stat-icon">corporate_fare</mat-icon>
          </div>
        </mat-card>
        <mat-card class="stat-card orange">
          <div class="stat-content">
            <div><div class="stat-value">{{ data.pendingLeaves }}</div><div class="stat-label">Pending Leaves</div></div>
            <mat-icon class="stat-icon">pending_actions</mat-icon>
          </div>
        </mat-card>
      </div>

      <div class="charts-row">
        <mat-card class="chart-card">
          <mat-card-header><mat-card-title>Employees by Department</mat-card-title></mat-card-header>
          <mat-card-content>
            <div *ngFor="let dept of data.employeesByDepartment" class="dept-bar">
              <div class="dept-name">{{ dept.department }}</div>
              <div class="bar-track">
                <div class="bar-fill" [style.width.%]="getBarWidth(dept.count)"></div>
              </div>
              <div class="dept-count">{{ dept.count }}</div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="chart-card">
          <mat-card-header><mat-card-title>Leave Status Summary</mat-card-title></mat-card-header>
          <mat-card-content>
            <div class="leave-status-grid">
              <div *ngFor="let s of data.leavesByStatus" class="leave-status-item" [class]="'status-' + s.status.toLowerCase()">
                <div class="leave-count">{{ s.count }}</div>
                <div class="leave-status-label">{{ s.status }}</div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <mat-card>
        <mat-card-header><mat-card-title>Recently Added Employees</mat-card-title></mat-card-header>
        <mat-card-content>
          <table mat-table [dataSource]="data.recentEmployees" class="full-width">
            <ng-container matColumnDef="code">
              <th mat-header-cell *matHeaderCellDef>Code</th>
              <td mat-cell *matCellDef="let e"><strong>{{ e.employeeCode }}</strong></td>
            </ng-container>
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Name</th>
              <td mat-cell *matCellDef="let e">{{ e.firstName }} {{ e.lastName }}</td>
            </ng-container>
            <ng-container matColumnDef="position">
              <th mat-header-cell *matHeaderCellDef>Position</th>
              <td mat-cell *matCellDef="let e">{{ e.position }}</td>
            </ng-container>
            <ng-container matColumnDef="department">
              <th mat-header-cell *matHeaderCellDef>Department</th>
              <td mat-cell *matCellDef="let e">{{ e.departmentName }}</td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let e">
                <mat-chip [class]="'status-chip-' + e.status.toLowerCase().replace(' ','-')">{{ e.status }}</mat-chip>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .loading-center { display: flex; justify-content: center; margin-top: 80px; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 24px; }
    .stat-card { border-radius: 12px !important; }
    .stat-content { display: flex; justify-content: space-between; align-items: center; padding: 20px; }
    .stat-value { font-size: 36px; font-weight: 700; }
    .stat-label { color: rgba(0,0,0,0.6); font-size: 14px; margin-top: 4px; }
    .stat-icon { font-size: 48px; width: 48px; height: 48px; opacity: 0.3; }
    .blue { border-left: 4px solid #1976d2; }
    .green { border-left: 4px solid #388e3c; }
    .purple { border-left: 4px solid #7b1fa2; }
    .orange { border-left: 4px solid #f57c00; }
    .charts-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
    .chart-card { border-radius: 12px !important; }
    .dept-bar { display: flex; align-items: center; gap: 12px; margin: 12px 0; }
    .dept-name { width: 130px; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .bar-track { flex: 1; background: #e0e0e0; border-radius: 4px; height: 12px; }
    .bar-fill { background: linear-gradient(90deg, #1976d2, #42a5f5); height: 12px; border-radius: 4px; transition: width 0.8s ease; }
    .dept-count { width: 24px; text-align: right; font-weight: 600; font-size: 14px; }
    .leave-status-grid { display: flex; gap: 16px; padding: 16px 0; justify-content: center; }
    .leave-status-item { text-align: center; padding: 20px 32px; border-radius: 12px; }
    .leave-count { font-size: 32px; font-weight: 700; }
    .leave-status-label { font-size: 12px; margin-top: 4px; font-weight: 600; }
    .status-approved { background: #e8f5e9; color: #2e7d32; }
    .status-pending { background: #fff3e0; color: #e65100; }
    .status-rejected { background: #ffebee; color: #c62828; }
    .full-width { width: 100%; }
    .status-chip-active { background: #e8f5e9 !important; color: #2e7d32 !important; }
    .status-chip-on-leave { background: #fff3e0 !important; color: #e65100 !important; }
  `]
})
export class DashboardComponent implements OnInit {
  data: Dashboard | null = null;
  loading = true;
  displayedColumns = ['code', 'name', 'position', 'department', 'status'];
  maxCount = 0;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    this.dashboardService.getData().subscribe({
      next: d => { this.data = d; this.maxCount = Math.max(...d.employeesByDepartment.map(x => x.count)); this.loading = false; },
      error: () => this.loading = false
    });
  }

  getBarWidth(count: number): number { return this.maxCount > 0 ? (count / this.maxCount) * 100 : 0; }
}
