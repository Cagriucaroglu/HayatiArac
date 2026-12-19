namespace HayatiArac.SharedKernel.Application.Interfaces;

public interface ICurrentUserService
{
    Guid? UserId { get; }
    string? Email { get; }

    /// <summary>
    /// Kullanıcının adı ve soyadı (JWT given_name/surname claim'lerinden). Claim yoksa null.
    /// </summary>
    string? DisplayName { get; }
    bool IsAuthenticated { get; }
}
