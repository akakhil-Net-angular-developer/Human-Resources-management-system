# 🏢 HR Management System

A full-stack **HR Management System** built with **Angular 17 + .NET 8 Web API + SQL Server**.  
Designed to showcase real-world enterprise skills for a Qatar-based job application.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 17, Angular Material, TypeScript |
| Backend | .NET 8 Web API, C#, Entity Framework Core 8 |
| Database | SQL Server (auto-migrated with seed data) |
| Auth | JWT Bearer Token, Role-based Access Control |
| API Docs | Swagger / OpenAPI |

---

## ✨ Features

- **JWT Authentication** with 3 roles: Admin, HR, Employee
- **Employee Management** — Full CRUD with search, filter by department & status
- **Department Management** — Card-based UI with employee counts
- **Leave Request System** — Submit, approve, reject with full audit trail
- **Dashboard** — Live stats, department breakdown, leave summary, recent employees
- **Hardcoded Seed Data** — 10 Qatar-based employees, 5 departments, 6 leave requests, 3 users ready to go

---

## 🔐 Demo Login Credentials

| Username | Password | Role |
|----------|----------|------|
| `admin` | `Admin@123` | Admin (full access) |
| `hr.sarah` | `HR@123` | HR (manage employees & leaves) |
| `emp.ahmed` | `Emp@123` | Employee (view & submit leaves) |

---

## ⚙️ Setup Instructions

### Prerequisites
- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/)
- [SQL Server](https://www.microsoft.com/sql-server) (Express is fine)
- [Angular CLI](https://angular.io/cli): `npm install -g @angular/cli`

---

### 🔵 Backend Setup (.NET Web API)

```bash
cd backend/HRManagement.API
```

1. **Update connection string** in `appsettings.json`:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=YOUR_SERVER;Database=HRManagementDB;Trusted_Connection=True;TrustServerCertificate=True;"
}
```
> For SQL Server Express: `Server=localhost\\SQLEXPRESS;...`

2. **Install EF tools** (if not already):
```bash
dotnet tool install --global dotnet-ef
```

3. **Run migrations** (creates DB + seeds all data automatically):
```bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

4. **Start the API**:
```bash
dotnet run
```
API runs at: `http://localhost:5000`  
Swagger UI: `http://localhost:5000/swagger`

---

### 🟠 Frontend Setup (Angular)

```bash
cd frontend
npm install
ng serve
```
App runs at: `http://localhost:4200`

---

## 📁 Project Structure

```
hr-management/
├── backend/
│   └── HRManagement.API/
│       ├── Controllers/       ← Auth, Employees, Departments, Leaves, Dashboard
│       ├── Models/            ← Entity models
│       ├── DTOs/              ← Request/Response DTOs
│       ├── Services/          ← JWT service
│       ├── Data/              ← DbContext + seed data
│       └── Program.cs         ← App config, DI, middleware
│
├── frontend/
│   └── src/app/
│       ├── auth/              ← Login page
│       ├── dashboard/         ← Dashboard with stats
│       ├── employees/         ← Employee CRUD
│       ├── departments/       ← Department management
│       ├── leaves/            ← Leave request management
│       └── shared/            ← Models, services, guards
│
└── database/
    └── setup.sql              ← Manual SQL script (optional)
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/employees` | List employees (filter: search, dept, status) |
| POST | `/api/employees` | Create employee (Admin/HR) |
| PUT | `/api/employees/{id}` | Update employee (Admin/HR) |
| DELETE | `/api/employees/{id}` | Delete employee (Admin only) |
| GET | `/api/departments` | List departments |
| GET | `/api/leaverequests` | List leave requests |
| POST | `/api/leaverequests` | Submit leave request |
| PATCH | `/api/leaverequests/{id}/action` | Approve/Reject leave (Admin/HR) |
| GET | `/api/dashboard` | Dashboard statistics |

---

## 👨‍💻 Developer

**Akilan S** — Full Stack Developer (.NET + Angular)  
📧 [Your Email]  
🌐 [https://akilans-portfolio.netlify.app](https://akilans-portfolio.netlify.app)  
💼 3.5 Years Experience | Doha, Qatar (Available)

---

## 📄 License
MIT
