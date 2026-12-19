using HayatiArac.SharedKernel.Domain;

namespace HayatiArac.Modules.Messaging.Domain.Entities;

/// <summary>
/// Advert modülünden integration event ile gelen ilan kopyası.
/// Konuşma başlatılırken ilan başlığı, satıcı ve satıcı adı istemciden değil buradan okunur.
/// </summary>
public class AdvertSnapshot : BaseEntity
{
    public Guid AdvertId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public Guid SellerId { get; private set; }
    public string SellerDisplayName { get; private set; } = string.Empty;

    private AdvertSnapshot() { }

    public static AdvertSnapshot Create(Guid advertId, string title, Guid sellerId, string sellerDisplayName)
    {
        return new AdvertSnapshot
        {
            AdvertId = advertId,
            Title = title,
            SellerId = sellerId,
            SellerDisplayName = sellerDisplayName,
            CreatedAt = DateTime.UtcNow
        };
    }

    public void UpdateTitle(string title)
    {
        Title = title;
        UpdatedAt = DateTime.UtcNow;
    }
}
