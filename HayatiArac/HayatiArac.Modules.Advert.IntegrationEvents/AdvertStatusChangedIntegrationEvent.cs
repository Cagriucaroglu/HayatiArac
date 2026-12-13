using HayatiArac.SharedKernel.IntegrationEvents;

namespace HayatiArac.Modules.Advert.IntegrationEvents;

/// <summary>
/// İlanın durumu kullanıcı işlemiyle değiştiğinde (pasife alma, silme) yayınlanır.
/// Status, AdvertStatus enum adıdır: "Inactive", "Deleted" vb.
/// </summary>
public sealed record AdvertStatusChangedIntegrationEvent : IntegrationEvent
{
    public required Guid AdvertId { get; init; }
    public required string Status { get; init; }
}
