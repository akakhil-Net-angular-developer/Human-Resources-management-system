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
    public class DepartmentsController : ControllerBase
    {
        private readonly HRDbContext _context;

        public DepartmentsController(HRDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var depts = await _context.Departments
                .Include(d => d.Employees)
                .Where(d => d.IsActive)
                .Select(d => new DepartmentDto
                {
                    Id = d.Id,
                    Name = d.Name,
                    Description = d.Description,
                    Location = d.Location,
                    IsActive = d.IsActive,
                    EmployeeCount = d.Employees.Count(e => e.Status == "Active")
                }).ToListAsync();

            return Ok(depts);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var dept = await _context.Departments.Include(d => d.Employees).FirstOrDefaultAsync(d => d.Id == id);
            if (dept == null) return NotFound();
            return Ok(new DepartmentDto
            {
                Id = dept.Id, Name = dept.Name, Description = dept.Description,
                Location = dept.Location, IsActive = dept.IsActive,
                EmployeeCount = dept.Employees.Count(e => e.Status == "Active")
            });
        }

        [HttpPost]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> Create([FromBody] CreateDepartmentDto dto)
        {
            var dept = new Department { Name = dto.Name, Description = dto.Description, Location = dto.Location, IsActive = true, CreatedAt = DateTime.UtcNow };
            _context.Departments.Add(dept);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { id = dept.Id }, new DepartmentDto { Id = dept.Id, Name = dept.Name, Description = dept.Description, Location = dept.Location, IsActive = dept.IsActive, EmployeeCount = 0 });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> Update(int id, [FromBody] CreateDepartmentDto dto)
        {
            var dept = await _context.Departments.FindAsync(id);
            if (dept == null) return NotFound();
            dept.Name = dto.Name; dept.Description = dto.Description; dept.Location = dto.Location;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var dept = await _context.Departments.FindAsync(id);
            if (dept == null) return NotFound();
            dept.IsActive = false;
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
