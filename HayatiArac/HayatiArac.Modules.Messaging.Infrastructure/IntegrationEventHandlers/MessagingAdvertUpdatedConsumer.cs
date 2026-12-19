using HayatiArac.Modules.Advert.IntegrationEvents;
using HayatiArac.Modules.Messaging.Application.Interfaces;
using MassTransit;

namespace HayatiArac.Modules.Messaging.Infrastructure.IntegrationEventHandlers;

/// <summary>
/// İlan başlığı değişince Messaging modülündeki kopyayı günceller.
/// </summary>
public sealed class MessagingAdvertUpdatedConsumer : IConsumer<AdvertUpdatedIntegrationEvent>
{
    private readonly IAdvertSnapshotRepository _snapshotRepository;
    private readonly IMessagingUnitOfWork _unitOfWork;

    public MessagingAdvertUpdatedConsumer(
        IAdvertSnapshotRepository snapshotRepository,
        IMessagingUnitOfWork unitOfWork)
    {
        _snapshotRepository = snapshotRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Consume(ConsumeContext<AdvertUpdatedIntegrationEvent> context)
    {
        var @event = context.Message;

        var snapshot = await _snapshotRepository.GetByAdvertIdAsync(@event.AdvertId, context.CancellationToken);
        if (snapshot is null)
            return;

        snapshot.UpdateTitle(@event.Title);
        await _unitOfWork.SaveChangesAsync(context.CancellationToken);
    }
}
