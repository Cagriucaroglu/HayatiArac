using HayatiArac.Modules.Advert.IntegrationEvents;
using HayatiArac.Modules.Messaging.Application.Interfaces;
using HayatiArac.Modules.Messaging.Domain.Entities;
using MassTransit;

namespace HayatiArac.Modules.Messaging.Infrastructure.IntegrationEventHandlers;

/// <summary>
/// Yeni ilanı Messaging modülüne kopyalar; konuşma başlatılırken başlık ve satıcı buradan okunur.
/// Sınıf adı Favorite modülündeki handler ile aynı olmasın diye farklı: MassTransit endpoint adını sınıf adından üretir.
/// </summary>
public sealed class MessagingAdvertCreatedConsumer : IConsumer<AdvertCreatedIntegrationEvent>
{
    private readonly IAdvertSnapshotRepository _snapshotRepository;
    private readonly IMessagingUnitOfWork _unitOfWork;

    public MessagingAdvertCreatedConsumer(
        IAdvertSnapshotRepository snapshotRepository,
        IMessagingUnitOfWork unitOfWork)
    {
        _snapshotRepository = snapshotRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Consume(ConsumeContext<AdvertCreatedIntegrationEvent> context)
    {
        var @event = context.Message;

        var existing = await _snapshotRepository.GetByAdvertIdAsync(@event.AdvertId, context.CancellationToken);
        if (existing is not null)
            return;

        var snapshot = AdvertSnapshot.Create(
            @event.AdvertId,
            @event.Title,
            @event.OwnerUserId,
            @event.OwnerDisplayName ?? string.Empty);

        await _snapshotRepository.AddAsync(snapshot, context.CancellationToken);
        await _unitOfWork.SaveChangesAsync(context.CancellationToken);
    }
}
