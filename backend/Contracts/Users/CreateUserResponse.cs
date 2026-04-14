using Api.Models;

namespace Api.Contracts.Users;

public sealed class CreateUserResponse
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.Viewer;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}
