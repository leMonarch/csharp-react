using System.Security.Cryptography;
using Api.Contracts.Common;
using Api.Contracts.Users;
using Api.Data;
using Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;

    public UsersController(AppDbContext db)
    {
        _db = db;
    }

    [HttpPost]
    public async Task<ActionResult<CreateUserResponse>> Create([FromBody] CreateUserRequest request, CancellationToken ct)
    {
        var email = (request.Email ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(email))
            return BadRequest(new ErrorResponse { Message = "Email is required." });

        if (string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new ErrorResponse { Message = "Password is required." });

        if (!TryParseRole(request.Role, out var role))
            return BadRequest(new ErrorResponse { Message = "Role must be one of: Admin, Manager, Viewer." });

        var normalizedEmail = email.ToLowerInvariant();

        var alreadyExists = await _db.Users.AnyAsync(u => u.EmailNormalized == normalizedEmail, ct);
        if (alreadyExists)
            return Conflict(new ErrorResponse { Message = "A user with this email already exists." });

        var user = new User
        {
            Email = email,
            EmailNormalized = normalizedEmail,
            PasswordHash = HashPassword(request.Password),
            Role = role,
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        _db.Users.Add(user);

        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict(new ErrorResponse { Message = "A user with this email already exists." });
        }

        var response = new CreateUserResponse
        {
            Id = user.Id,
            Email = user.Email,
            Role = user.Role,
            IsActive = user.IsActive,
            CreatedAt = user.CreatedAt
        };

        return Created($"/api/users/{user.Id}", response);
    }

    private static bool TryParseRole(string roleRaw, out UserRole role)
    {
        return Enum.TryParse(roleRaw?.Trim(), true, out role)
            && Enum.IsDefined(role);
    }

    private static string HashPassword(string password)
    {
        const int iterations = 100_000;
        const int saltSize = 16;
        const int keySize = 32;

        var salt = RandomNumberGenerator.GetBytes(saltSize);
        var key = Rfc2898DeriveBytes.Pbkdf2(
            password,
            salt,
            iterations,
            HashAlgorithmName.SHA256,
            keySize);

        return $"pbkdf2-sha256:{iterations}:{Convert.ToBase64String(salt)}:{Convert.ToBase64String(key)}";
    }

}
