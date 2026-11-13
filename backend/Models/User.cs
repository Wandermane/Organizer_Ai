public class User
{
    public int UserId { get; set; }
    public int? GroupId { get; set; } // nullable, т.к. в SQL группа может быть NULL
    public string Login { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string SecondName { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string? MiddleName { get; set; }
    public string Role { get; set; } = "user";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public Group? Group { get; set; }
}
