import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Employee, Department } from '../shared/models/models';
import { EmployeeService, DepartmentService } from '../shared/services/api.service';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule, MatSortModule, MatButtonModule, MatIconModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatDialogModule, MatSnackBarModule, MatChipsModule, MatDatepickerModule, MatNativeDateModule, MatTooltipModule],
  template: `
    <mat-card class="toolbar-card">
      <div class="toolbar-row">
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Search employees...</mat-label>
          <input matInput [(ngModel)]="searchTerm" (input)="onSearch()" placeholder="Name, email, position...">
          <mat-icon matPrefix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Department</mat-label>
          <mat-select [(ngModel)]="filterDept" (selectionChange)="loadEmployees()">
            <mat-option [value]="null">All Departments</mat-option>
            <mat-option *ngFor="let d of departments" [value]="d.id">{{ d.name }}</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Status</mat-label>
          <mat-select [(ngModel)]="filterStatus" (selectionChange)="loadEmployees()">
            <mat-option value="">All</mat-option>
            <mat-option value="Active">Active</mat-option>
            <mat-option value="On Leave">On Leave</mat-option>
            <mat-option value="Inactive">Inactive</mat-option>
          </mat-select>
        </mat-form-field>
        <button mat-raised-button color="primary" (click)="openForm()" *ngIf="auth.isHROrAdmin()">
          <mat-icon>add</mat-icon> Add Employee
        </button>
      </div>
    </mat-card>

    <mat-card class="table-card">
      <table mat-table [dataSource]="dataSource" matSort class="full-width">
        <ng-container matColumnDef="employeeCode">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Code</th>
          <td mat-cell *matCellDef="let e"><strong class="emp-code">{{ e.employeeCode }}</strong></td>
        </ng-container>
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
          <td mat-cell *matCellDef="let e">
            <div class="name-cell">
              <div class="avatar" [style.background]="getAvatarColor(e.firstName)">{{ e.firstName[0] }}</div>
              <div><div class="emp-name">{{ e.firstName }} {{ e.lastName }}</div><div class="emp-email">{{ e.email }}</div></div>
            </div>
          </td>
        </ng-container>
        <ng-container matColumnDef="position">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Position</th>
          <td mat-cell *matCellDef="let e">{{ e.position }}</td>
        </ng-container>
        <ng-container matColumnDef="departmentName">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Department</th>
          <td mat-cell *matCellDef="let e">{{ e.departmentName }}</td>
        </ng-container>
        <ng-container matColumnDef="salary">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Salary</th>
          <td mat-cell *matCellDef="let e"><strong>QAR {{ e.salary | number }}</strong></td>
        </ng-container>
        <ng-container matColumnDef="nationality">
          <th mat-header-cell *matHeaderCellDef>Nationality</th>
          <td mat-cell *matCellDef="let e">{{ e.nationality }}</td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let e">
            <span class="status-badge" [class]="'status-' + e.status.toLowerCase().replace(' ','-')">{{ e.status }}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let e">
            <button mat-icon-button color="primary" (click)="openForm(e)" matTooltip="Edit" *ngIf="auth.isHROrAdmin()"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button color="warn" (click)="deleteEmployee(e)" matTooltip="Delete" *ngIf="auth.isAdmin()"><mat-icon>delete</mat-icon></button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="table-row"></tr>
      </table>
      <mat-paginator [pageSizeOptions]="[5, 10, 25]" showFirstLastButtons></mat-paginator>
    </mat-card>

    <!-- Form Dialog -->
    <div *ngIf="showForm" class="modal-overlay" (click)="closeForm()">
      <mat-card class="form-dialog" (click)="$event.stopPropagation()">
        <mat-card-header>
          <mat-card-title>{{ selectedEmployee ? 'Edit Employee' : 'Add New Employee' }}</mat-card-title>
          <button mat-icon-button (click)="closeForm()" style="margin-left:auto"><mat-icon>close</mat-icon></button>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="empForm" class="emp-form">
            <div class="form-row">
              <mat-form-field appearance="outline"><mat-label>First Name</mat-label><input matInput formControlName="firstName"></mat-form-field>
              <mat-form-field appearance="outline"><mat-label>Last Name</mat-label><input matInput formControlName="lastName"></mat-form-field>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline"><mat-label>Email</mat-label><input matInput formControlName="email" type="email"></mat-form-field>
              <mat-form-field appearance="outline"><mat-label>Phone</mat-label><input matInput formControlName="phone"></mat-form-field>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline"><mat-label>Position</mat-label><input matInput formControlName="position"></mat-form-field>
              <mat-form-field appearance="outline"><mat-label>Salary (QAR)</mat-label><input matInput formControlName="salary" type="number"></mat-form-field>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Department</mat-label>
                <mat-select formControlName="departmentId">
                  <mat-option *ngFor="let d of departments" [value]="d.id">{{ d.name }}</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Gender</mat-label>
                <mat-select formControlName="gender">
                  <mat-option value="Male">Male</mat-option>
                  <mat-option value="Female">Female</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline"><mat-label>Nationality</mat-label><input matInput formControlName="nationality"></mat-form-field>
              <mat-form-field appearance="outline"><mat-label>Date of Joining</mat-label><input matInput formControlName="dateOfJoining" type="date"></mat-form-field>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline"><mat-label>Date of Birth</mat-label><input matInput formControlName="dateOfBirth" type="date"></mat-form-field>
              <mat-form-field appearance="outline"><mat-label>Address</mat-label><input matInput formControlName="address"></mat-form-field>
            </div>
          </form>
        </mat-card-content>
        <mat-card-actions align="end">
          <button mat-button (click)="closeForm()">Cancel</button>
          <button mat-raised-button color="primary" (click)="saveEmployee()" [disabled]="empForm.invalid">
            {{ selectedEmployee ? 'Update' : 'Create' }}
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .toolbar-card { margin-bottom: 20px; padding: 16px; border-radius: 12px !important; }
    .toolbar-row { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
    .search-field { flex: 2; }
    .filter-field { flex: 1; }
    .table-card { border-radius: 12px !important; overflow: hidden; }
    .full-width { width: 100%; }
    .emp-code { color: #1976d2; font-family: monospace; }
    .name-cell { display: flex; align-items: center; gap: 12px; }
    .avatar { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 16px; flex-shrink: 0; }
    .emp-name { font-weight: 600; }
    .emp-email { font-size: 12px; color: #666; }
    .status-badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; }
    .status-active { background: #e8f5e9; color: #2e7d32; }
    .status-on-leave { background: #fff3e0; color: #e65100; }
    .status-inactive { background: #fce4ec; color: #c62828; }
    .table-row:hover { background: #f5f7fa; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .form-dialog { width: 660px; max-height: 90vh; overflow-y: auto; border-radius: 12px !important; }
    .emp-form { padding: 8px 0; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    mat-form-field { width: 100%; }
    mat-card-actions { padding: 16px !important; gap: 8px; }
  `]
})
export class EmployeesComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['employeeCode', 'name', 'position', 'departmentName', 'salary', 'nationality', 'status', 'actions'];
  dataSource = new MatTableDataSource<Employee>();
  departments: Department[] = [];
  searchTerm = '';
  filterDept: number | null = null;
  filterStatus = '';
  showForm = false;
  selectedEmployee: Employee | null = null;
  empForm!: FormGroup;

  avatarColors = ['#1976d2', '#388e3c', '#7b1fa2', '#f57c00', '#c62828', '#00796b', '#455a64'];

  constructor(
    private empService: EmployeeService,
    private deptService: DepartmentService,
    public auth: AuthService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadDepartments();
    this.loadEmployees();
    this.initForm();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  initForm(emp?: Employee) {
    this.empForm = this.fb.group({
      firstName: [emp?.firstName || '', Validators.required],
      lastName: [emp?.lastName || '', Validators.required],
      email: [emp?.email || '', [Validators.required, Validators.email]],
      phone: [emp?.phone || '', Validators.required],
      position: [emp?.position || '', Validators.required],
      salary: [emp?.salary || '', Validators.required],
      departmentId: [emp?.departmentId || '', Validators.required],
      gender: [emp?.gender || '', Validators.required],
      nationality: [emp?.nationality || '', Validators.required],
      dateOfJoining: [emp?.dateOfJoining ? emp.dateOfJoining.split('T')[0] : '', Validators.required],
      dateOfBirth: [emp?.dateOfBirth ? emp.dateOfBirth.split('T')[0] : '', Validators.required],
      address: [emp?.address || '', Validators.required]
    });
  }

  loadDepartments() { this.deptService.getAll().subscribe(d => this.departments = d); }
  loadEmployees() {
    this.empService.getAll(this.searchTerm, this.filterDept || undefined, this.filterStatus || undefined)
      .subscribe(e => { this.dataSource.data = e; });
  }
  onSearch() { this.loadEmployees(); }
  openForm(emp?: Employee) { this.selectedEmployee = emp || null; this.initForm(emp); this.showForm = true; }
  closeForm() { this.showForm = false; this.selectedEmployee = null; }

  saveEmployee() {
    if (this.empForm.invalid) return;
    const val = this.empForm.value;
    const obs = this.selectedEmployee
      ? this.empService.update(this.selectedEmployee.id, val)
      : this.empService.create(val);
    obs.subscribe({
      next: () => { this.snackBar.open(`Employee ${this.selectedEmployee ? 'updated' : 'created'}!`, 'Close', { duration: 3000 }); this.closeForm(); this.loadEmployees(); },
      error: () => this.snackBar.open('Error saving employee', 'Close', { duration: 3000 })
    });
  }

  deleteEmployee(emp: Employee) {
    if (confirm(`Delete ${emp.firstName} ${emp.lastName}?`)) {
      this.empService.delete(emp.id).subscribe({
        next: () => { this.snackBar.open('Employee deleted', 'Close', { duration: 3000 }); this.loadEmployees(); },
        error: () => this.snackBar.open('Error deleting', 'Close', { duration: 3000 })
      });
    }
  }

  getAvatarColor(name: string): string { return this.avatarColors[name.charCodeAt(0) % this.avatarColors.length]; }
}
