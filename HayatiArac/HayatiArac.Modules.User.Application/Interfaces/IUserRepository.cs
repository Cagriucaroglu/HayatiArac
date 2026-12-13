using HayatiArac.Modules.User.Domain.Entities;

namespace HayatiArac.Modules.User.Application.Interfaces;

public interface IUserRepository
{
    // User operations
    Task<ApplicationUser?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<ApplicationUser?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);
    Task<ApplicationUser?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default);
    Task<ApplicationUser?> GetByPhoneAsync(string phoneNumber, CancellationToken cancellationToken = default);
    Task AddAsync(ApplicationUser user, CancellationToken cancellationToken = default);
    Task UpdateAsync(ApplicationUser user, CancellationToken cancellationToken = default);

    // Profile operations
    /// <summary>Kullanıcıyı profiliyle birlikte (tracked) getirir.</summary>
    Task<ApplicationUser?> GetByIdWithProfileAsync(Guid id, CancellationToken cancellationToken = default);
    /// <summary>Yeni oluşturulan profili açıkça "Added" olarak işaretler.</summary>
    void AddProfile(UserProfile profile);
    /// <summary>Tracked varlıklardaki değişiklikleri kaydeder.</summary>
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
