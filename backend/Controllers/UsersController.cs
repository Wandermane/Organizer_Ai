using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrganizerAi.Dtos;
using OrganizerAi.Services;

namespace OrganizerAi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;

    public UsersController(AppDbContext db)
    {
        _db = db;
    }

    // GET /api/users
    [HttpGet]
    public async Task<ActionResult<IEnumerable<UserResponseDto>>> GetUsers()
    {
        var users = await _db.Users
            .AsNoTracking()
            .Select(u => ToDto(u))
            .ToListAsync();

        return Ok(users);
    }

    // GET /api/users/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<UserResponseDto>> GetUser(int id)
    {
        var user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.UserId == id);
        if (user is null) return NotFound();

        return Ok(ToDto(user));
    }

    // POST /api/users
    [HttpPost]
    public async Task<ActionResult<UserResponseDto>> CreateUser(UserCreateDto dto)
    {
        // Проверка уникальности логина и email
        if (await _db.Users.AnyAsync(u => u.Login == dto.Login))
            return Conflict(new { message = "Логин уже занят" });

        if (await _db.Users.AnyAsync(u => u.Email == dto.Email))
            return Conflict(new { message = "Email уже занят" });

        // Проверка существования группы, если указана
        if (dto.GroupId is not null &&
            !await _db.Groups.AnyAsync(g => g.GroupId == dto.GroupId))
            return BadRequest(new { message = "Группа не найдена" });

        if (dto.Role is not ("user" or "admin" or "moderator"))
            return BadRequest(new { message = "Недопустимая роль" });

        var user = new User
        {
            GroupId = dto.GroupId,
            Login = dto.Login,
            Email = dto.Email,
            PasswordHash = PasswordHasher.Hash(dto.Password),
            SecondName = dto.SecondName,
            FirstName = dto.FirstName,
            MiddleName = dto.MiddleName,
            Role = dto.Role
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetUser), new { id = user.UserId }, ToDto(user));
    }

    // PUT /api/users/5
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateUser(int id, UserUpdateDto dto)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == id);
        if (user is null) return NotFound();

        // Email должен остаться уникальным
        if (await _db.Users.AnyAsync(u => u.Email == dto.Email && u.UserId != id))
            return Conflict(new { message = "Email уже занят" });

        if (dto.GroupId is not null &&
            !await _db.Groups.AnyAsync(g => g.GroupId == dto.GroupId))
            return BadRequest(new { message = "Группа не найдена" });

        if (dto.Role is not ("user" or "admin" or "moderator"))
            return BadRequest(new { message = "Недопустимая роль" });

        user.Email = dto.Email;
        user.SecondName = dto.SecondName;
        user.FirstName = dto.FirstName;
        user.MiddleName = dto.MiddleName;
        user.GroupId = dto.GroupId;
        user.Role = dto.Role;

        await _db.SaveChangesAsync();

        return NoContent();
    }

    // DELETE /api/users/5
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.UserId == id);
        if (user is null) return NotFound();

        _db.Users.Remove(user);
        await _db.SaveChangesAsync();

        return NoContent();
    }

    private static UserResponseDto ToDto(User u) => new()
    {
        UserId = u.UserId,
        GroupId = u.GroupId,
        Login = u.Login,
        Email = u.Email,
        SecondName = u.SecondName,
        FirstName = u.FirstName,
        MiddleName = u.MiddleName,
        Role = u.Role,
        CreatedAt = u.CreatedAt
    };
}