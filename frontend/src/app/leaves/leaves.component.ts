import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LeaveRequest, Employee } from '../shared/models/models';
import { LeaveService, EmployeeService } from '../shared/services/api.service';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-leaves',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule, MatButtonModule, MatIconModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule, MatTooltipModule],
  template: `
    <mat-card class="toolbar-card">
      <div class="toolbar-row">
        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Filter by Status</mat-label>
          <mat-select [(ngModel)]="filterStatus" (selectionChange)="load()">
            <mat-option value="">All</mat-option>
            <mat-option value="Pending">Pending</mat-option>
            <mat-option value="Approved">Approved</mat-option>
            <mat-option value="Rejected">Rejected</mat-option>
          </mat-select>
        </mat-form-field>
        <span class="spacer"></span>
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>add</mat-icon> New Leave Request
        </button>
      </div>
    </mat-card>

    <mat-card class="table-card">
      <table mat-table [dataSource]="dataSource" class="full-width">
        <ng-container matColumnDef="employeeCode">
          <th mat-header-cell *matHeaderCellDef>Code</th>
          <td mat-cell *matCellDef="let l"><strong class="emp-code">{{ l.employeeCode }}</strong></td>
        </ng-container>
        <ng-container matColumnDef="employeeName">
          <th mat-header-cell *matHeaderCellDef>Employee</th>
          <td mat-cell *matCellDef="let l"><div class="bold">{{ l.employeeName }}</div><div class="sub">{{ l.departmentName }}</div></td>
        </ng-container>
        <ng-container matColumnDef="leaveType">
          <th mat-header-cell *matHeaderCellDef>Leave Type</th>
          <td mat-cell *matCellDef="let l"><span class="type-badge type-{{ l.leaveType.toLowerCase() }}">{{ l.leaveType }}</span></td>
        </ng-container>
        <ng-container matColumnDef="dates">
          <th mat-header-cell *matHeaderCellDef>Dates</th>
          <td mat-cell *matCellDef="let l"><div>{{ l.startDate | date:'dd MMM' }} – {{ l.endDate | date:'dd MMM yyyy' }}</div><div class="sub">{{ l.totalDays }} day(s)</div></td>
        </ng-container>
        <ng-container matColumnDef="reason">
          <th mat-header-cell *matHeaderCellDef>Reason</th>
          <td mat-cell *matCellDef="let l"><span class="reason-text">{{ l.reason }}</span></td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let l">
            <span class="status-badge status-{{ l.status.toLowerCase() }}">{{ l.status }}</span>
            <div *ngIf="l.approvedByName" class="sub">By: {{ l.approvedByName }}</div>
            <div *ngIf="l.rejectionReason" class="sub red">{{ l.rejectionReason }}</div>
          </td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let l">
            <ng-container *ngIf="l.status === 'Pending' && auth.isHROrAdmin()">
              <button mat-icon-button color="accent" (click)="approve(l)" matTooltip="Approve"><mat-icon>check_circle</mat-icon></button>
              <button mat-icon-button color="warn" (click)="reject(l)" matTooltip="Reject"><mat-icon>cancel</mat-icon></button>
            </ng-container>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="table-row"></tr>
      </table>
      <mat-paginator [pageSizeOptions]="[10, 25, 50]" showFirstLastButtons></mat-paginator>
    </mat-card>

    <!-- New Leave Form -->
    <div *ngIf="showForm" class="modal-overlay" (click)="closeForm()">
      <mat-card class="form-dialog" (click)="$event.stopPropagation()">
        <mat-card-header>
          <mat-card-title>New Leave Request</mat-card-title>
          <button mat-icon-button (click)="closeForm()" style="margin-left:auto"><mat-icon>close</mat-icon></button>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form">
            <mat-form-field appearance="outline" class="full-width" *ngIf="auth.isHROrAdmin()">
              <mat-label>Employee</mat-label>
              <mat-select formControlName="employeeId">
                <mat-option *ngFor="let e of employees" [value]="e.id">{{ e.firstName }} {{ e.lastName }} ({{ e.employeeCode }})</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Leave Type</mat-label>
              <mat-select formControlName="leaveType">
                <mat-option value="Annual">Annual Leave</mat-option>
                <mat-option value="Sick">Sick Leave</mat-option>
                <mat-option value="Emergency">Emergency Leave</mat-option>
                <mat-option value="Unpaid">Unpaid Leave</mat-option>
              </mat-select>
            </mat-form-field>
            <div class="form-row">
              <mat-form-field appearance="outline"><mat-label>Start Date</mat-label><input matInput formControlName="startDate" type="date"></mat-form-field>
              <mat-form-field appearance="outline"><mat-label>End Date</mat-label><input matInput formControlName="endDate" type="date"></mat-form-field>
            </div>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Reason</mat-label>
              <textarea matInput formControlName="reason" rows="3"></textarea>
            </mat-form-field>
          </form>
        </mat-card-content>
        <mat-card-actions align="end">
          <button mat-button (click)="closeForm()">Cancel</button>
          <button mat-raised-button color="primary" (click)="submit()" [disabled]="form.invalid">Submit Request</button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .toolbar-card { margin-bottom: 20px; padding: 16px; border-radius: 12px !important; }
    .toolbar-row { display: flex; gap: 16px; align-items: center; }
    .filter-field { width: 200px; }
    .spacer { flex: 1; }
    .table-card { border-radius: 12px !important; }
    .full-width { width: 100%; }
    .emp-code { color: #1976d2; font-family: monospace; font-size: 13px; }
    .bold { font-weight: 600; }
    .sub { font-size: 12px; color: #888; }
    .red { color: #c62828 !important; }
    .reason-text { font-size: 13px; max-width: 200px; display: block; }
    .type-badge { padding: 3px 10px; border-radius: 10px; font-size: 12px; font-weight: 600; }
    .type-annual { background: #e3f2fd; color: #1565c0; }
    .type-sick { background: #fce4ec; color: #880e4f; }
    .type-emergency { background: #fff3e0; color: #bf360c; }
    .type-unpaid { background: #f3e5f5; color: #4a148c; }
    .status-badge { padding: 4px 10px; border-radius: 10px; font-size: 12px; font-weight: 600; }
    .status-pending { background: #fff3e0; color: #e65100; }
    .status-approved { background: #e8f5e9; color: #2e7d32; }
    .status-rejected { background: #ffebee; color: #c62828; }
    .table-row:hover { background: #f5f7fa; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .form-dialog { width: 520px; border-radius: 12px !important; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    mat-form-field { width: 100%; }
    mat-card-actions { padding: 16px !important; }
  `]
})
export class LeavesComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  displayedColumns = ['employeeCode', 'employeeName', 'leaveType', 'dates', 'reason', 'status', 'actions'];
  dataSource = new MatTableDataSource<LeaveRequest>();
  employees: Employee[] = [];
  filterStatus = '';
  showForm = false;
  form!: FormGroup;

  constructor(private leaveService: LeaveService, private empService: EmployeeService, public auth: AuthService, private fb: FormBuilder, private snackBar: MatSnackBar) {}

  ngOnInit() { this.load(); this.empService.getAll().subscribe(e => this.employees = e); }
  ngAfterViewInit() { this.dataSource.paginator = this.paginator; }

  load() {
    this.leaveService.getAll(this.filterStatus || undefined).subscribe(l => this.dataSource.data = l);
  }

  openForm() {
    this.form = this.fb.group({
      employeeId: [this.auth.currentUser?.employeeId || '', Validators.required],
      leaveType: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      reason: ['', Validators.required]
    });
    this.showForm = true;
  }
  closeForm() { this.showForm = false; }

  submit() {
    this.leaveService.create(this.form.value).subscribe({
      next: () => { this.snackBar.open('Leave request submitted!', 'Close', { duration: 3000 }); this.closeForm(); this.load(); },
      error: () => this.snackBar.open('Error submitting', 'Close', { duration: 3000 })
    });
  }

  approve(l: LeaveRequest) {
    this.leaveService.takeAction(l.id, 'approve').subscribe({
      next: () => { this.snackBar.open('Leave approved!', 'Close', { duration: 3000 }); this.load(); }
    });
  }

  reject(l: LeaveRequest) {
    const reason = prompt('Rejection reason:');
    if (reason !== null) {
      this.leaveService.takeAction(l.id, 'reject', reason).subscribe({
        next: () => { this.snackBar.open('Leave rejected', 'Close', { duration: 3000 }); this.load(); }
      });
    }
  }
}
