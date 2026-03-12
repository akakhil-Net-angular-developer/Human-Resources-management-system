import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Dashboard, Department, Employee, LeaveRequest } from '../models/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private url = `${environment.apiUrl}/employees`;
  constructor(private http: HttpClient) {}

  getAll(search?: string, departmentId?: number, status?: string): Observable<Employee[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (departmentId) params = params.set('departmentId', departmentId);
    if (status) params = params.set('status', status);
    return this.http.get<Employee[]>(this.url, { params });
  }

  getById(id: number): Observable<Employee> { return this.http.get<Employee>(`${this.url}/${id}`); }
  create(emp: Partial<Employee>): Observable<Employee> { return this.http.post<Employee>(this.url, emp); }
  update(id: number, emp: Partial<Employee>): Observable<void> { return this.http.put<void>(`${this.url}/${id}`, emp); }
  updateStatus(id: number, status: string): Observable<void> { return this.http.patch<void>(`${this.url}/${id}/status`, JSON.stringify(status), { headers: { 'Content-Type': 'application/json' } }); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private url = `${environment.apiUrl}/departments`;
  constructor(private http: HttpClient) {}

  getAll(): Observable<Department[]> { return this.http.get<Department[]>(this.url); }
  getById(id: number): Observable<Department> { return this.http.get<Department>(`${this.url}/${id}`); }
  create(dept: Partial<Department>): Observable<Department> { return this.http.post<Department>(this.url, dept); }
  update(id: number, dept: Partial<Department>): Observable<void> { return this.http.put<void>(`${this.url}/${id}`, dept); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class LeaveService {
  private url = `${environment.apiUrl}/leaverequests`;
  constructor(private http: HttpClient) {}

  getAll(status?: string, employeeId?: number): Observable<LeaveRequest[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    if (employeeId) params = params.set('employeeId', employeeId);
    return this.http.get<LeaveRequest[]>(this.url, { params });
  }
  create(leave: Partial<LeaveRequest>): Observable<LeaveRequest> { return this.http.post<LeaveRequest>(this.url, leave); }
  takeAction(id: number, action: string, rejectionReason?: string): Observable<void> {
    return this.http.patch<void>(`${this.url}/${id}/action`, { action, rejectionReason });
  }
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private http: HttpClient) {}
  getData(): Observable<Dashboard> { return this.http.get<Dashboard>(`${environment.apiUrl}/dashboard`); }
}
