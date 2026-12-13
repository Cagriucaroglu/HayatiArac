using HayatiArac.Modules.Advert.IntegrationEvents;
using HayatiArac.Modules.Favorite.Application.Interfaces;
using MassTransit;

namespace HayatiArac.Modules.Favorite.Infrastructure.IntegrationEventHandlers;

/// <summary>Süresi dolan ilanın favori kopyasını "Expired" olarak işaretler.</summary>
public sealed class AdvertExpiredIntegrationEventHandler : IConsumer<AdvertExpiredIntegrationEvent>
{
    private const string ExpiredStatus = "Expired";

    private readonly IAdvertSnapshotRepository _snapshotRepository;
    private readonly IFavoriteUnitOfWork _unitOfWork;

    public AdvertExpiredIntegrationEventHandler(
        IAdvertSnapshotRepository snapshotRepository,
        IFavoriteUnitOfWork unitOfWork)
    {
        _snapshotRepository = snapshotRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Consume(ConsumeContext<AdvertExpiredIntegrationEvent> context)
    {
        var snapshot = await _snapshotRepository.GetByAdvertIdAsync(context.Message.AdvertId, context.CancellationToken);
        if (snapshot is null || snapshot.Status == ExpiredStatus)
            return;

        snapshot.UpdateStatus(ExpiredStatus);

        await _snapshotRepository.UpdateAsync(snapshot, context.CancellationToken);
        await _unitOfWork.SaveChangesAsync(context.CancellationToken);
    }
}
