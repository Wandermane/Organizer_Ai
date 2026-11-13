namespace OrganizerAi.Dtos;

public class UserCreateDto
{
    public string Login { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;   // сырой пароль, хешируем в сервисе
    public string SecondName { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string? MiddleName { get; set; }
    public int? GroupId { get; set; }
    public string Role { get; set; } = "user";
}

public class UserUpdateDto
{
    public string Email { get; set; } = string.Empty;
    public string SecondName { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string? MiddleName { get; set; }
    public int? GroupId { get; set; }
    public string Role { get; set; } = "user";
}

public class UserResponseDto
{
    public int UserId { get; set; }
    public int? GroupId { get; set; }
    public string Login { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string SecondName { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string? MiddleName { get; set; }
    public string Role { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}