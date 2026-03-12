-- =====================================================
-- HR Management System - SQL Server Setup Script
-- Run this if you prefer manual DB setup over EF Migrations
-- =====================================================

CREATE DATABASE HRManagementDB;
GO
USE HRManagementDB;
GO

CREATE TABLE Departments (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    Description NVARCHAR(500),
    Location NVARCHAR(100),
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME2 DEFAULT GETUTCDATE()
);

CREATE TABLE Employees (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    EmployeeCode NVARCHAR(20) NOT NULL UNIQUE,
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(200) NOT NULL UNIQUE,
    Phone NVARCHAR(50),
    Position NVARCHAR(100),
    Salary DECIMAL(18,2),
    DateOfJoining DATE,
    DateOfBirth DATE,
    Gender NVARCHAR(20),
    Nationality NVARCHAR(100),
    Address NVARCHAR(500),
    Status NVARCHAR(50) DEFAULT 'Active',
    DepartmentId INT FOREIGN KEY REFERENCES Departments(Id),
    CreatedAt DATETIME2 DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2 DEFAULT GETUTCDATE()
);

CREATE TABLE Users (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Username NVARCHAR(100) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(500) NOT NULL,
    Role NVARCHAR(50) DEFAULT 'Employee',
    EmployeeId INT NULL FOREIGN KEY REFERENCES Employees(Id),
    CreatedAt DATETIME2 DEFAULT GETUTCDATE()
);

CREATE TABLE LeaveRequests (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId INT FOREIGN KEY REFERENCES Employees(Id),
    LeaveType NVARCHAR(50),
    StartDate DATE,
    EndDate DATE,
    TotalDays INT,
    Reason NVARCHAR(500),
    Status NVARCHAR(50) DEFAULT 'Pending',
    ApprovedByName NVARCHAR(100),
    RejectionReason NVARCHAR(500),
    ApprovedAt DATETIME2,
    CreatedAt DATETIME2 DEFAULT GETUTCDATE()
);

-- Seed Departments
INSERT INTO Departments (Name, Description, Location) VALUES
('Engineering', 'Software & IT Development', 'Floor 3'),
('Human Resources', 'HR & Recruitment', 'Floor 1'),
('Finance', 'Finance & Accounting', 'Floor 2'),
('Sales & Marketing', 'Business Development', 'Floor 4'),
('Operations', 'Operational Management', 'Floor 1');

-- Seed Employees
INSERT INTO Employees (EmployeeCode, FirstName, LastName, Email, Phone, Position, Salary, DateOfJoining, DateOfBirth, Gender, Nationality, Address, Status, DepartmentId) VALUES
('EMP001','Mohammed','Al-Rashid','mohammed.alrashid@hrms.com','+974-5511-2233','Senior Software Engineer',18000,'2021-03-15','1990-06-20','Male','Qatari','Doha, Al Sadd','Active',1),
('EMP002','Priya','Sharma','priya.sharma@hrms.com','+974-5522-3344','Angular Developer',12000,'2021-07-01','1994-02-14','Female','Indian','Doha, The Pearl','Active',1),
('EMP003','Ahmed','Hassan','ahmed.hassan@hrms.com','+974-5533-4455','.NET Developer',13500,'2022-01-10','1992-09-05','Male','Egyptian','Doha, West Bay','Active',1),
('EMP004','Sarah','Johnson','sarah.johnson@hrms.com','+974-5544-5566','HR Manager',15000,'2020-05-20','1988-12-03','Female','American','Doha, Lusail','Active',2),
('EMP005','Khalid','Al-Mansoori','khalid.mansoori@hrms.com','+974-5555-6677','Finance Director',25000,'2019-08-01','1985-04-18','Male','Emirati','Doha, Al Dafna','Active',3),
('EMP006','Fatima','Al-Zahra','fatima.alzahra@hrms.com','+974-5566-7788','HR Officer',9000,'2022-03-01','1996-07-25','Female','Jordanian','Doha, Madinat Khalifa','Active',2),
('EMP007','Rajesh','Kumar','rajesh.kumar@hrms.com','+974-5577-8899','Sales Manager',14000,'2021-11-15','1987-03-11','Male','Indian','Doha, Al Rayyan','Active',4),
('EMP008','Layla','Al-Sabah','layla.alsabah@hrms.com','+974-5588-9900','Operations Manager',16000,'2020-09-05','1986-10-30','Female','Kuwaiti','Doha, Al Wakrah','Active',5),
('EMP009','Omar','Farooq','omar.farooq@hrms.com','+974-5599-0011','Accountant',10000,'2023-02-01','1995-01-08','Male','Pakistani','Doha, Bin Mahmoud','Active',3),
('EMP010','Nour','Benali','nour.benali@hrms.com','+974-5500-1122','Marketing Specialist',9500,'2023-04-10','1997-05-22','Female','Tunisian','Doha, Al Aziziyah','On Leave',4);

-- NOTE: Users table needs BCrypt hashed passwords.
-- Use the .NET migration (dotnet ef database update) which auto-seeds with correct BCrypt hashes.
-- Default credentials after migration:
--   admin / Admin@123  (Role: Admin)
--   hr.sarah / HR@123  (Role: HR)
--   emp.ahmed / Emp@123 (Role: Employee)

PRINT 'Database setup complete!';
