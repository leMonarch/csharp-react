using Microsoft.EntityFrameworkCore;

namespace Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Api.Models.Item> Items => Set<Api.Models.Item>();
    public DbSet<Api.Models.Category> Categories => Set<Api.Models.Category>();
    public DbSet<Api.Models.User> Users => Set<Api.Models.User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.Entity<Api.Models.Item>()
            .HasOne(i => i.Category)
            .WithMany()
            .HasForeignKey(i => i.CategoryId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Api.Models.User>()
            .HasIndex(u => u.EmailNormalized)
            .IsUnique();
    }
}
