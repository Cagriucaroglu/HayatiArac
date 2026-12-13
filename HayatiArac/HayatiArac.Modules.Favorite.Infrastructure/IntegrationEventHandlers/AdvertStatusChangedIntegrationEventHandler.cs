using HayatiArac.Modules.Advert.IntegrationEvents;
using HayatiArac.Modules.Favorite.Application.Interfaces;
using MassTransit;

namespace HayatiArac.Modules.Favorite.Infrastructure.IntegrationEventHandlers;

/// <summary>
/// İlan pasife alındığında veya silindiğinde favori kopyasının (AdvertSnapshot) durumunu günceller.
/// Aynı olay tekrar gelirse sonuç değişmez (idempotent).
/// </summary>
public sealed class AdvertStatusChangedIntegrationEventHandler : IConsumer<AdvertStatusChangedIntegrationEvent>
{
    private readonly IAdvertSnapshotRepository _snapshotRepository;
    private readonly IFavoriteUnitOfWork _unitOfWork;

    public AdvertStatusChangedIntegrationEventHandler(
        IAdvertSnapshotRepository snapshotRepository,
        IFavoriteUnitOfWork unitOfWork)
    {
        _snapshotRepository = snapshotRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Consume(ConsumeContext<AdvertStatusChangedIntegrationEvent> context)
    {
        var @event = context.Message;

        var snapshot = await _snapshotRepository.GetByAdvertIdAsync(@event.AdvertId, context.CancellationToken);
        if (snapshot is null || snapshot.Status == @event.Status)
            return;

        snapshot.UpdateStatus(@event.Status);

        await _snapshotRepository.UpdateAsync(snapshot, context.CancellationToken);
        await _unitOfWork.SaveChangesAsync(context.CancellationToken);
    }
}
