using HayatiArac.Modules.Advert.IntegrationEvents;
using HayatiArac.Modules.Favorite.Application.Interfaces;
using HayatiArac.Modules.Favorite.Domain.Entities;
using HayatiArac.Modules.Favorite.Infrastructure.IntegrationEventHandlers;
using FluentAssertions;
using MassTransit;
using NSubstitute;

namespace HayatiArac.Modules.Advert.UnitTests.Favorite;

public class AdvertStatusChangedIntegrationEventHandlerTests
{
    private readonly IAdvertSnapshotRepository _repository = Substitute.For<IAdvertSnapshotRepository>();
    private readonly IFavoriteUnitOfWork _unitOfWork = Substitute.For<IFavoriteUnitOfWork>();
    private readonly AdvertStatusChangedIntegrationEventHandler _handler;

    public AdvertStatusChangedIntegrationEventHandlerTests()
    {
        _handler = new AdvertStatusChangedIntegrationEventHandler(_repository, _unitOfWork);
    }

    private static ConsumeContext<AdvertStatusChangedIntegrationEvent> Context(AdvertStatusChangedIntegrationEvent @event)
    {
        var context = Substitute.For<ConsumeContext<AdvertStatusChangedIntegrationEvent>>();
        context.Message.Returns(@event);
        context.CancellationToken.Returns(CancellationToken.None);
        return context;
    }

    private static AdvertSnapshot Snapshot(Guid advertId, string status) =>
        AdvertSnapshot.Create(advertId, "BMW", "BMW", "320i", 2020, 10_000, 1_000_000, "TRY", "İstanbul", status, []);

    [Fact]
    public async Task Consume_UpdatesSnapshotStatus()
    {
        var advertId = Guid.NewGuid();
        var snapshot = Snapshot(advertId, "Active");
        _repository.GetByAdvertIdAsync(advertId, Arg.Any<CancellationToken>()).Returns(snapshot);

        await _handler.Consume(Context(new AdvertStatusChangedIntegrationEvent { AdvertId = advertId, Status = "Inactive" }));

        snapshot.Status.Should().Be("Inactive");
        await _unitOfWork.Received(1).SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Consume_DoesNothing_WhenSnapshotMissingOrStatusSame()
    {
        var advertId = Guid.NewGuid();
        _repository.GetByAdvertIdAsync(advertId, Arg.Any<CancellationToken>()).Returns(Snapshot(advertId, "Deleted"));

        await _handler.Consume(Context(new AdvertStatusChangedIntegrationEvent { AdvertId = advertId, Status = "Deleted" }));
        await _handler.Consume(Context(new AdvertStatusChangedIntegrationEvent { AdvertId = Guid.NewGuid(), Status = "Deleted" }));

        await _unitOfWork.DidNotReceive().SaveChangesAsync(Arg.Any<CancellationToken>());
    }
}
