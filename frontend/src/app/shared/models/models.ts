export interface AuthResponse {
  token: string;
  username: string;
  role: string;
  employeeId?: number;
}

export interface Employee {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  position: string;
  salary: number;
  dateOfJoining: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  address: string;
  status: string;
  departmentId: number;
  departmentName: string;
}

export interface Department {
  id: number;
  name: string;
  description: string;
  location: string;
  isActive: boolean;
  employeeCount: number;
}

export interface LeaveRequest {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeCode: string;
  departmentName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: string;
  approvedByName?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface Dashboard {
  totalEmployees: number;
  activeEmployees: number;
  totalDepartments: number;
  pendingLeaves: number;
  approvedLeavesToday: number;
  employeesByDepartment: { department: string; count: number }[];
  leavesByStatus: { status: string; count: number }[];
  recentEmployees: Employee[];
}
