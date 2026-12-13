using FluentAssertions;
using HayatiArac.Modules.Advert.Application.Commands.DeactivateAdvert;
using HayatiArac.Modules.Advert.Application.Interfaces;
using HayatiArac.Modules.Advert.Domain.Enums;
using HayatiArac.Modules.Advert.IntegrationEvents;
using HayatiArac.SharedKernel.Application;
using HayatiArac.SharedKernel.Application.Interfaces;
using MassTransit;
using NSubstitute;

namespace HayatiArac.Modules.Advert.UnitTests.Advert;

public class DeactivateAdvertCommandHandlerTests
{
    private readonly IAdvertRepository _advertRepository = Substitute.For<IAdvertRepository>();
    private readonly ICurrentUserService _currentUser = Substitute.For<ICurrentUserService>();
    private readonly IUnitOfWork _unitOfWork = Substitute.For<IUnitOfWork>();
    private readonly IPublishEndpoint _publishEndpoint = Substitute.For<IPublishEndpoint>();
    private readonly DeactivateAdvertCommandHandler _handler;
    private readonly Guid _ownerId = Guid.NewGuid();
    private readonly Domain.Entities.Advert _advert;

    public DeactivateAdvertCommandHandlerTests()
    {
        _handler = new DeactivateAdvertCommandHandler(_advertRepository, _currentUser, _unitOfWork, _publishEndpoint);
        _advert = TestAdverts.Create(_ownerId);
        _currentUser.UserId.Returns(_ownerId);
        _advertRepository.GetByIdAsync(_advert.Id, Arg.Any<CancellationToken>()).Returns(_advert);
    }

    [Fact]
    public async Task Handle_DeactivatesActiveAdvert_AndPublishesStatusChange()
    {
        var result = await _handler.Handle(new DeactivateAdvertCommand(_advert.Id), default);

        result.IsSuccess.Should().BeTrue();
        _advert.Status.Should().Be(AdvertStatus.Inactive);
        Received.InOrder(() =>
        {
            _unitOfWork.SaveChangesAsync(Arg.Any<CancellationToken>());
            _publishEndpoint.Publish(
                Arg.Is<AdvertStatusChangedIntegrationEvent>(e => e.AdvertId == _advert.Id && e.Status == "Inactive"),
                Arg.Any<CancellationToken>());
        });
    }

    [Fact]
    public async Task Handle_ReturnsConflict_WhenAdvertNotActive()
    {
        _advert.Deactivate();
        _unitOfWork.ClearReceivedCalls();

        var result = await _handler.Handle(new DeactivateAdvertCommand(_advert.Id), default);

        result.Error.Code.Should().Be("Advert.NotActive");
        result.Error.Type.Should().Be(ErrorType.Conflict);
        await _unitOfWork.DidNotReceive().SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ReturnsForbidden_WhenNotOwner()
    {
        _currentUser.UserId.Returns(Guid.NewGuid());

        var result = await _handler.Handle(new DeactivateAdvertCommand(_advert.Id), default);

        result.Error.Type.Should().Be(ErrorType.Forbidden);
        _advert.Status.Should().Be(AdvertStatus.Active);
        await _publishEndpoint.DidNotReceiveWithAnyArgs().Publish<AdvertStatusChangedIntegrationEvent>(default!, default);
    }

    [Fact]
    public async Task Handle_ReturnsNotFound_WhenAdvertMissing()
    {
        var result = await _handler.Handle(new DeactivateAdvertCommand(Guid.NewGuid()), default);

        result.Error.Type.Should().Be(ErrorType.NotFound);
    }
}
