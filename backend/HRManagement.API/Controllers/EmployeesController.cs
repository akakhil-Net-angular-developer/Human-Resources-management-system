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
    public class EmployeesController : ControllerBase
    {
        private readonly HRDbContext _context;

        public EmployeesController(HRDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] int? departmentId, [FromQuery] string? status)
        {
            var query = _context.Employees.Include(e => e.Department).AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(e => e.FirstName.Contains(search) || e.LastName.Contains(search) ||
                    e.Email.Contains(search) || e.EmployeeCode.Contains(search) || e.Position.Contains(search));

            if (departmentId.HasValue)
                query = query.Where(e => e.DepartmentId == departmentId);

            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(e => e.Status == status);

            var employees = await query.OrderBy(e => e.FirstName).Select(e => MapToDto(e)).ToListAsync();
            return Ok(employees);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var employee = await _context.Employees.Include(e => e.Department).FirstOrDefaultAsync(e => e.Id == id);
            if (employee == null) return NotFound();
            return Ok(MapToDto(employee));
        }

        [HttpPost]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> Create([FromBody] CreateEmployeeDto dto)
        {
            var count = await _context.Employees.CountAsync();
            var emp = new Employee
            {
                EmployeeCode = $"EMP{(count + 1):D3}",
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                Email = dto.Email,
                Phone = dto.Phone,
                Position = dto.Position,
                Salary = dto.Salary,
                DateOfJoining = dto.DateOfJoining,
                DateOfBirth = dto.DateOfBirth,
                Gender = dto.Gender,
                Nationality = dto.Nationality,
                Address = dto.Address,
                DepartmentId = dto.DepartmentId,
                Status = "Active",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Employees.Add(emp);
            await _context.SaveChangesAsync();
            var created = await _context.Employees.Include(e => e.Department).FirstAsync(e => e.Id == emp.Id);
            return CreatedAtAction(nameof(GetById), new { id = emp.Id }, MapToDto(created));
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> Update(int id, [FromBody] CreateEmployeeDto dto)
        {
            var emp = await _context.Employees.FindAsync(id);
            if (emp == null) return NotFound();

            emp.FirstName = dto.FirstName;
            emp.LastName = dto.LastName;
            emp.Email = dto.Email;
            emp.Phone = dto.Phone;
            emp.Position = dto.Position;
            emp.Salary = dto.Salary;
            emp.DateOfJoining = dto.DateOfJoining;
            emp.DateOfBirth = dto.DateOfBirth;
            emp.Gender = dto.Gender;
            emp.Nationality = dto.Nationality;
            emp.Address = dto.Address;
            emp.DepartmentId = dto.DepartmentId;
            emp.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPatch("{id}/status")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
        {
            var emp = await _context.Employees.FindAsync(id);
            if (emp == null) return NotFound();
            emp.Status = status;
            emp.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var emp = await _context.Employees.FindAsync(id);
            if (emp == null) return NotFound();
            _context.Employees.Remove(emp);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private static EmployeeDto MapToDto(Employee e) => new()
        {
            Id = e.Id,
            EmployeeCode = e.EmployeeCode,
            FirstName = e.FirstName,
            LastName = e.LastName,
            Email = e.Email,
            Phone = e.Phone,
            Position = e.Position,
            Salary = e.Salary,
            DateOfJoining = e.DateOfJoining,
            DateOfBirth = e.DateOfBirth,
            Gender = e.Gender,
            Nationality = e.Nationality,
            Address = e.Address,
            Status = e.Status,
            DepartmentId = e.DepartmentId,
            DepartmentName = e.Department?.Name ?? ""
        };
    }
}
