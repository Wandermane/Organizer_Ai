public class Group
{
    public int GroupId { get; set; }
    public string GroupName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Навигационное свойство: у группы много пользователей
    public ICollection<User> Users { get; set; } = new List<User>();
}