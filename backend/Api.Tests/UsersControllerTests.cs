using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Api.Data;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace Api.Tests;

public class UsersControllerTests : IDisposable
{
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public UsersControllerTests()
    {
        var dbName = "TestUsers_" + Guid.NewGuid();
        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.ConfigureServices(services =>
            {
                var toRemove = services.Where(d =>
                    d.ServiceType == typeof(AppDbContext) ||
                    d.ServiceType == typeof(DbContextOptions<AppDbContext>)).ToList();
                foreach (var d in toRemove) services.Remove(d);

                services.AddDbContext<AppDbContext>(options =>
                    options.UseInMemoryDatabase(dbName));
            });
        });
        _client = _factory.CreateClient();
    }

    public void Dispose() => _factory.Dispose();

    [Fact]
    public async Task CreateUser_Retourne201_QuandPayloadValide()
    {
        var request = new
        {
            Email = "new.user@company.com",
            Password = "StrongPassword123!",
            Role = "Manager",
            IsActive = true
        };

        var response = await _client.PostAsJsonAsync("/api/users", request);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.NotNull(response.Headers.Location);

        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.True(body.RootElement.GetProperty("id").GetInt32() > 0);
        Assert.Equal("new.user@company.com", body.RootElement.GetProperty("email").GetString());
        Assert.Equal("Manager", body.RootElement.GetProperty("role").GetString());
        Assert.True(body.RootElement.GetProperty("isActive").GetBoolean());
        Assert.False(body.RootElement.TryGetProperty("passwordHash", out _));
    }

    [Fact]
    public async Task CreateUser_Retourne400_QuandEmailVide()
    {
        var request = new
        {
            Email = "   ",
            Password = "StrongPassword123!",
            Role = "Viewer",
            IsActive = true
        };

        var response = await _client.PostAsJsonAsync("/api/users", request);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);

        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal("Email is required.", body.RootElement.GetProperty("message").GetString());
    }

    [Fact]
    public async Task CreateUser_Retourne409_QuandEmailDejaExistant_MemeCasseDifferente()
    {
        var first = new
        {
            Email = "Dup@example.com",
            Password = "StrongPassword123!",
            Role = "Admin",
            IsActive = true
        };

        var second = new
        {
            Email = "dup@example.com",
            Password = "StrongPassword123!",
            Role = "Viewer",
            IsActive = true
        };

        var firstResponse = await _client.PostAsJsonAsync("/api/users", first);
        Assert.Equal(HttpStatusCode.Created, firstResponse.StatusCode);

        var secondResponse = await _client.PostAsJsonAsync("/api/users", second);
        Assert.Equal(HttpStatusCode.Conflict, secondResponse.StatusCode);

        using var body = JsonDocument.Parse(await secondResponse.Content.ReadAsStringAsync());
        Assert.Equal("A user with this email already exists.", body.RootElement.GetProperty("message").GetString());
    }

    [Fact]
    public async Task CreateUser_Retourne400_QuandRoleInvalide()
    {
        var request = new
        {
            Email = "bad.role@company.com",
            Password = "StrongPassword123!",
            Role = "SuperAdmin",
            IsActive = true
        };

        var response = await _client.PostAsJsonAsync("/api/users", request);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);

        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal("Role must be one of: Admin, Manager, Viewer.", body.RootElement.GetProperty("message").GetString());
    }
}
