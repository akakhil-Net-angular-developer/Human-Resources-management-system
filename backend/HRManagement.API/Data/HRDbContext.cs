using HRManagement.API.Models;
using Microsoft.EntityFrameworkCore;

namespace HRManagement.API.Data
{
    public class HRDbContext : DbContext
    {
        public HRDbContext(DbContextOptions<HRDbContext> options) : base(options) { }

        public DbSet<User> Users => Set<User>();
        public DbSet<Department> Departments => Set<Department>();
        public DbSet<Employee> Employees => Set<Employee>();
        public DbSet<LeaveRequest> LeaveRequests => Set<LeaveRequest>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Employee>()
                .Property(e => e.Salary)
                .HasColumnType("decimal(18,2)");

            // Seed Departments
            modelBuilder.Entity<Department>().HasData(
                new Department { Id = 1, Name = "Engineering", Description = "Software & IT Development", Location = "Floor 3", IsActive = true, CreatedAt = new DateTime(2022, 1, 1) },
                new Department { Id = 2, Name = "Human Resources", Description = "HR & Recruitment", Location = "Floor 1", IsActive = true, CreatedAt = new DateTime(2022, 1, 1) },
                new Department { Id = 3, Name = "Finance", Description = "Finance & Accounting", Location = "Floor 2", IsActive = true, CreatedAt = new DateTime(2022, 1, 1) },
                new Department { Id = 4, Name = "Sales & Marketing", Description = "Business Development", Location = "Floor 4", IsActive = true, CreatedAt = new DateTime(2022, 1, 1) },
                new Department { Id = 5, Name = "Operations", Description = "Operational Management", Location = "Floor 1", IsActive = true, CreatedAt = new DateTime(2022, 1, 1) }
            );

            // Seed Employees (hardcoded Qatar-based realistic data)
            modelBuilder.Entity<Employee>().HasData(
                new Employee { Id = 1, EmployeeCode = "EMP001", FirstName = "Mohammed", LastName = "Al-Rashid", Email = "mohammed.alrashid@hrms.com", Phone = "+974-5511-2233", Position = "Senior Software Engineer", Salary = 18000, DateOfJoining = new DateTime(2021, 3, 15), DateOfBirth = new DateTime(1990, 6, 20), Gender = "Male", Nationality = "Qatari", Address = "Doha, Al Sadd", Status = "Active", DepartmentId = 1, CreatedAt = new DateTime(2021, 3, 15), UpdatedAt = new DateTime(2021, 3, 15) },
                new Employee { Id = 2, EmployeeCode = "EMP002", FirstName = "Priya", LastName = "Sharma", Email = "priya.sharma@hrms.com", Phone = "+974-5522-3344", Position = "Angular Developer", Salary = 12000, DateOfJoining = new DateTime(2021, 7, 1), DateOfBirth = new DateTime(1994, 2, 14), Gender = "Female", Nationality = "Indian", Address = "Doha, The Pearl", Status = "Active", DepartmentId = 1, CreatedAt = new DateTime(2021, 7, 1), UpdatedAt = new DateTime(2021, 7, 1) },
                new Employee { Id = 3, EmployeeCode = "EMP003", FirstName = "Ahmed", LastName = "Hassan", Email = "ahmed.hassan@hrms.com", Phone = "+974-5533-4455", Position = ".NET Developer", Salary = 13500, DateOfJoining = new DateTime(2022, 1, 10), DateOfBirth = new DateTime(1992, 9, 5), Gender = "Male", Nationality = "Egyptian", Address = "Doha, West Bay", Status = "Active", DepartmentId = 1, CreatedAt = new DateTime(2022, 1, 10), UpdatedAt = new DateTime(2022, 1, 10) },
                new Employee { Id = 4, EmployeeCode = "EMP004", FirstName = "Sarah", LastName = "Johnson", Email = "sarah.johnson@hrms.com", Phone = "+974-5544-5566", Position = "HR Manager", Salary = 15000, DateOfJoining = new DateTime(2020, 5, 20), DateOfBirth = new DateTime(1988, 12, 3), Gender = "Female", Nationality = "American", Address = "Doha, Lusail", Status = "Active", DepartmentId = 2, CreatedAt = new DateTime(2020, 5, 20), UpdatedAt = new DateTime(2020, 5, 20) },
                new Employee { Id = 5, EmployeeCode = "EMP005", FirstName = "Khalid", LastName = "Al-Mansoori", Email = "khalid.mansoori@hrms.com", Phone = "+974-5555-6677", Position = "Finance Director", Salary = 25000, DateOfJoining = new DateTime(2019, 8, 1), DateOfBirth = new DateTime(1985, 4, 18), Gender = "Male", Nationality = "Emirati", Address = "Doha, Al Dafna", Status = "Active", DepartmentId = 3, CreatedAt = new DateTime(2019, 8, 1), UpdatedAt = new DateTime(2019, 8, 1) },
                new Employee { Id = 6, EmployeeCode = "EMP006", FirstName = "Fatima", LastName = "Al-Zahra", Email = "fatima.alzahra@hrms.com", Phone = "+974-5566-7788", Position = "HR Officer", Salary = 9000, DateOfJoining = new DateTime(2022, 3, 1), DateOfBirth = new DateTime(1996, 7, 25), Gender = "Female", Nationality = "Jordanian", Address = "Doha, Madinat Khalifa", Status = "Active", DepartmentId = 2, CreatedAt = new DateTime(2022, 3, 1), UpdatedAt = new DateTime(2022, 3, 1) },
                new Employee { Id = 7, EmployeeCode = "EMP007", FirstName = "Rajesh", LastName = "Kumar", Email = "rajesh.kumar@hrms.com", Phone = "+974-5577-8899", Position = "Sales Manager", Salary = 14000, DateOfJoining = new DateTime(2021, 11, 15), DateOfBirth = new DateTime(1987, 3, 11), Gender = "Male", Nationality = "Indian", Address = "Doha, Al Rayyan", Status = "Active", DepartmentId = 4, CreatedAt = new DateTime(2021, 11, 15), UpdatedAt = new DateTime(2021, 11, 15) },
                new Employee { Id = 8, EmployeeCode = "EMP008", FirstName = "Layla", LastName = "Al-Sabah", Email = "layla.alsabah@hrms.com", Phone = "+974-5588-9900", Position = "Operations Manager", Salary = 16000, DateOfJoining = new DateTime(2020, 9, 5), DateOfBirth = new DateTime(1986, 10, 30), Gender = "Female", Nationality = "Kuwaiti", Address = "Doha, Al Wakrah", Status = "Active", DepartmentId = 5, CreatedAt = new DateTime(2020, 9, 5), UpdatedAt = new DateTime(2020, 9, 5) },
                new Employee { Id = 9, EmployeeCode = "EMP009", FirstName = "Omar", LastName = "Farooq", Email = "omar.farooq@hrms.com", Phone = "+974-5599-0011", Position = "Accountant", Salary = 10000, DateOfJoining = new DateTime(2023, 2, 1), DateOfBirth = new DateTime(1995, 1, 8), Gender = "Male", Nationality = "Pakistani", Address = "Doha, Bin Mahmoud", Status = "Active", DepartmentId = 3, CreatedAt = new DateTime(2023, 2, 1), UpdatedAt = new DateTime(2023, 2, 1) },
                new Employee { Id = 10, EmployeeCode = "EMP010", FirstName = "Nour", LastName = "Benali", Email = "nour.benali@hrms.com", Phone = "+974-5500-1122", Position = "Marketing Specialist", Salary = 9500, DateOfJoining = new DateTime(2023, 4, 10), DateOfBirth = new DateTime(1997, 5, 22), Gender = "Female", Nationality = "Tunisian", Address = "Doha, Al Aziziyah", Status = "On Leave", DepartmentId = 4, CreatedAt = new DateTime(2023, 4, 10), UpdatedAt = new DateTime(2023, 4, 10) }
            );

            // Seed Users (admin + hr role)
            modelBuilder.Entity<User>().HasData(
                new User { Id = 1, Username = "admin", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"), Role = "Admin", EmployeeId = null, CreatedAt = new DateTime(2022, 1, 1) },
                new User { Id = 2, Username = "hr.sarah", PasswordHash = BCrypt.Net.BCrypt.HashPassword("HR@123"), Role = "HR", EmployeeId = 4, CreatedAt = new DateTime(2022, 1, 1) },
                new User { Id = 3, Username = "emp.ahmed", PasswordHash = BCrypt.Net.BCrypt.HashPassword("Emp@123"), Role = "Employee", EmployeeId = 3, CreatedAt = new DateTime(2022, 1, 1) }
            );

            // Seed Leave Requests
            modelBuilder.Entity<LeaveRequest>().HasData(
                new LeaveRequest { Id = 1, EmployeeId = 2, LeaveType = "Annual", StartDate = new DateTime(2024, 12, 23), EndDate = new DateTime(2024, 12, 27), TotalDays = 5, Reason = "Family vacation during holidays", Status = "Approved", ApprovedByName = "Sarah Johnson", ApprovedAt = new DateTime(2024, 12, 10), CreatedAt = new DateTime(2024, 12, 8) },
                new LeaveRequest { Id = 2, EmployeeId = 3, LeaveType = "Sick", StartDate = new DateTime(2025, 1, 6), EndDate = new DateTime(2025, 1, 8), TotalDays = 3, Reason = "Fever and flu, doctor advised rest", Status = "Approved", ApprovedByName = "Sarah Johnson", ApprovedAt = new DateTime(2025, 1, 6), CreatedAt = new DateTime(2025, 1, 6) },
                new LeaveRequest { Id = 3, EmployeeId = 10, LeaveType = "Annual", StartDate = new DateTime(2025, 2, 1), EndDate = new DateTime(2025, 2, 15), TotalDays = 15, Reason = "Annual leave - visit home country", Status = "Approved", ApprovedByName = "Sarah Johnson", ApprovedAt = new DateTime(2025, 1, 20), CreatedAt = new DateTime(2025, 1, 18) },
                new LeaveRequest { Id = 4, EmployeeId = 7, LeaveType = "Emergency", StartDate = new DateTime(2025, 3, 10), EndDate = new DateTime(2025, 3, 12), TotalDays = 3, Reason = "Family emergency", Status = "Pending", CreatedAt = new DateTime(2025, 3, 9) },
                new LeaveRequest { Id = 5, EmployeeId = 9, LeaveType = "Annual", StartDate = new DateTime(2025, 4, 1), EndDate = new DateTime(2025, 4, 10), TotalDays = 10, Reason = "Eid Al-Fitr holidays", Status = "Pending", CreatedAt = new DateTime(2025, 3, 1) },
                new LeaveRequest { Id = 6, EmployeeId = 1, LeaveType = "Sick", StartDate = new DateTime(2025, 2, 20), EndDate = new DateTime(2025, 2, 21), TotalDays = 2, Reason = "Medical appointment and recovery", Status = "Rejected", RejectionReason = "Critical project deadline", CreatedAt = new DateTime(2025, 2, 19) }
            );
        }
    }
}
