using HRManagement.API.Data;
using HRManagement.API.DTOs;
using HRManagement.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HRManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class LeaveRequestsController : ControllerBase
    {
        private readonly HRDbContext _context;

        public LeaveRequestsController(HRDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? status, [FromQuery] int? employeeId)
        {
            var query = _context.LeaveRequests
                .Include(l => l.Employee).ThenInclude(e => e!.Department)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(status)) query = query.Where(l => l.Status == status);
            if (employeeId.HasValue) query = query.Where(l => l.EmployeeId == employeeId);

            var leaves = await query.OrderByDescending(l => l.CreatedAt).Select(l => MapToDto(l)).ToListAsync();
            return Ok(leaves);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var leave = await _context.LeaveRequests.Include(l => l.Employee).ThenInclude(e => e!.Department).FirstOrDefaultAsync(l => l.Id == id);
            if (leave == null) return NotFound();
            return Ok(MapToDto(leave));
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateLeaveRequestDto dto)
        {
            var totalDays = (int)(dto.EndDate - dto.StartDate).TotalDays + 1;
            var leave = new LeaveRequest
            {
                EmployeeId = dto.EmployeeId,
                LeaveType = dto.LeaveType,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                TotalDays = totalDays,
                Reason = dto.Reason,
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };
            _context.LeaveRequests.Add(leave);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { id = leave.Id }, leave);
        }

        [HttpPatch("{id}/action")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> TakeAction(int id, [FromBody] ApproveLeaveDto dto)
        {
            var leave = await _context.LeaveRequests.Include(l => l.Employee).FirstOrDefaultAsync(l => l.Id == id);
            if (leave == null) return NotFound();

            var approverName = User.Identity?.Name ?? "HR Manager";

            if (dto.Action.ToLower() == "approve")
            {
                leave.Status = "Approved";
                leave.ApprovedByName = approverName;
                leave.ApprovedAt = DateTime.UtcNow;
                if (leave.Employee != null) leave.Employee.Status = "On Leave";
            }
            else
            {
                leave.Status = "Rejected";
                leave.RejectionReason = dto.RejectionReason;
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        private static LeaveRequestDto MapToDto(LeaveRequest l) => new()
        {
            Id = l.Id,
            EmployeeId = l.EmployeeId,
            EmployeeName = l.Employee != null ? $"{l.Employee.FirstName} {l.Employee.LastName}" : "",
            EmployeeCode = l.Employee?.EmployeeCode ?? "",
            DepartmentName = l.Employee?.Department?.Name ?? "",
            LeaveType = l.LeaveType,
            StartDate = l.StartDate,
            EndDate = l.EndDate,
            TotalDays = l.TotalDays,
            Reason = l.Reason,
            Status = l.Status,
            ApprovedByName = l.ApprovedByName,
            RejectionReason = l.RejectionReason,
            CreatedAt = l.CreatedAt
        };
    }

    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly HRDbContext _context;

        public DashboardController(HRDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var today = DateTime.UtcNow.Date;

            var totalEmployees = await _context.Employees.CountAsync();
            var activeEmployees = await _context.Employees.CountAsync(e => e.Status == "Active");
            var totalDepartments = await _context.Departments.CountAsync(d => d.IsActive);
            var pendingLeaves = await _context.LeaveRequests.CountAsync(l => l.Status == "Pending");
            var approvedToday = await _context.LeaveRequests.CountAsync(l => l.Status == "Approved" && l.ApprovedAt.HasValue && l.ApprovedAt.Value.Date == today);

            var byDept = await _context.Departments
                .Include(d => d.Employees)
                .Where(d => d.IsActive)
                .Select(d => new DepartmentCountDto { Department = d.Name, Count = d.Employees.Count(e => e.Status == "Active") })
                .ToListAsync();

            var byStatus = await _context.LeaveRequests
                .GroupBy(l => l.Status)
                .Select(g => new LeaveStatusCountDto { Status = g.Key, Count = g.Count() })
                .ToListAsync();

            var recentEmployees = await _context.Employees
                .Include(e => e.Department)
                .OrderByDescending(e => e.CreatedAt)
                .Take(5)
                .Select(e => new EmployeeDto
                {
                    Id = e.Id, EmployeeCode = e.EmployeeCode, FirstName = e.FirstName, LastName = e.LastName,
                    Email = e.Email, Position = e.Position, Status = e.Status,
                    DepartmentName = e.Department != null ? e.Department.Name : "", DepartmentId = e.DepartmentId,
                    Phone = e.Phone, Salary = e.Salary, Gender = e.Gender, Nationality = e.Nationality,
                    Address = e.Address, DateOfJoining = e.DateOfJoining, DateOfBirth = e.DateOfBirth
                }).ToListAsync();

            return Ok(new DashboardDto
            {
                TotalEmployees = totalEmployees,
                ActiveEmployees = activeEmployees,
                TotalDepartments = totalDepartments,
                PendingLeaves = pendingLeaves,
                ApprovedLeavesToday = approvedToday,
                EmployeesByDepartment = byDept,
                LeavesByStatus = byStatus,
                RecentEmployees = recentEmployees
            });
        }
    }
}
