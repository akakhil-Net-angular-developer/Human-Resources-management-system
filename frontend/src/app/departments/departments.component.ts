import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Department } from '../shared/models/models';
import { DepartmentService } from '../shared/services/api.service';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSnackBarModule],
  template: `
    <div class="page-header">
      <h2>Departments ({{ departments.length }})</h2>
      <button mat-raised-button color="primary" (click)="openForm()" *ngIf="auth.isHROrAdmin()">
        <mat-icon>add</mat-icon> Add Department
      </button>
    </div>

    <div class="dept-grid">
      <mat-card *ngFor="let d of departments" class="dept-card">
        <div class="dept-color-bar" [style.background]="getColor(d.id)"></div>
        <mat-card-content>
          <div class="dept-header">
            <mat-icon class="dept-icon" [style.color]="getColor(d.id)">corporate_fare</mat-icon>
            <div>
              <h3 class="dept-name">{{ d.name }}</h3>
              <span class="dept-location"><mat-icon style="font-size:14px;width:14px;height:14px">location_on</mat-icon> {{ d.location }}</span>
            </div>
          </div>
          <p class="dept-desc">{{ d.description }}</p>
          <div class="dept-footer">
            <div class="emp-count">
              <mat-icon>people</mat-icon>
              <strong>{{ d.employeeCount }}</strong> Employees
            </div>
            <div *ngIf="auth.isHROrAdmin()" class="dept-actions">
              <button mat-icon-button (click)="openForm(d)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="warn" (click)="deleteDept(d)" *ngIf="auth.isAdmin()"><mat-icon>delete</mat-icon></button>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>

    <!-- Form Modal -->
    <div *ngIf="showForm" class="modal-overlay" (click)="closeForm()">
      <mat-card class="form-dialog" (click)="$event.stopPropagation()">
        <mat-card-header>
          <mat-card-title>{{ selected ? 'Edit Department' : 'New Department' }}</mat-card-title>
          <button mat-icon-button (click)="closeForm()" style="margin-left:auto"><mat-icon>close</mat-icon></button>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form">
            <mat-form-field appearance="outline" class="full-width"><mat-label>Name</mat-label><input matInput formControlName="name"></mat-form-field>
            <mat-form-field appearance="outline" class="full-width"><mat-label>Description</mat-label><textarea matInput formControlName="description" rows="3"></textarea></mat-form-field>
            <mat-form-field appearance="outline" class="full-width"><mat-label>Location</mat-label><input matInput formControlName="location"></mat-form-field>
          </form>
        </mat-card-content>
        <mat-card-actions align="end">
          <button mat-button (click)="closeForm()">Cancel</button>
          <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid">Save</button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .dept-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
    .dept-card { border-radius: 12px !important; overflow: hidden; position: relative; }
    .dept-color-bar { height: 4px; width: 100%; }
    .dept-header { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 12px; }
    .dept-icon { font-size: 32px; width: 32px; height: 32px; margin-top: 4px; }
    .dept-name { margin: 0; font-size: 18px; font-weight: 600; }
    .dept-location { font-size: 13px; color: #666; display: flex; align-items: center; gap: 2px; }
    .dept-desc { color: #555; font-size: 14px; margin: 0 0 16px 0; }
    .dept-footer { display: flex; justify-content: space-between; align-items: center; }
    .emp-count { display: flex; align-items: center; gap: 6px; font-size: 14px; color: #555; }
    .dept-actions { display: flex; gap: 4px; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .form-dialog { width: 480px; border-radius: 12px !important; }
    .full-width { width: 100%; }
    mat-card-actions { padding: 16px !important; }
  `]
})
export class DepartmentsComponent implements OnInit {
  departments: Department[] = [];
  showForm = false;
  selected: Department | null = null;
  form!: FormGroup;
  colors = ['#1976d2', '#388e3c', '#7b1fa2', '#f57c00', '#c62828', '#00796b', '#0097a7'];

  constructor(private deptService: DepartmentService, public auth: AuthService, private fb: FormBuilder, private snackBar: MatSnackBar) {}
  ngOnInit() { this.load(); }
  load() { this.deptService.getAll().subscribe(d => this.departments = d); }
  getColor(id: number) { return this.colors[(id - 1) % this.colors.length]; }

  openForm(d?: Department) {
    this.selected = d || null;
    this.form = this.fb.group({ name: [d?.name || '', Validators.required], description: [d?.description || ''], location: [d?.location || '', Validators.required] });
    this.showForm = true;
  }
  closeForm() { this.showForm = false; }
  save() {
    const obs = this.selected ? this.deptService.update(this.selected.id, this.form.value) : this.deptService.create(this.form.value);
    obs.subscribe({ next: () => { this.snackBar.open('Saved!', 'Close', { duration: 3000 }); this.closeForm(); this.load(); }, error: () => this.snackBar.open('Error', 'Close', { duration: 3000 }) });
  }
  deleteDept(d: Department) {
    if (confirm(`Delete ${d.name}?`)) this.deptService.delete(d.id).subscribe({ next: () => { this.snackBar.open('Deleted', 'Close', { duration: 3000 }); this.load(); } });
  }
}
