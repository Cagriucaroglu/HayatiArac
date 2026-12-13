using FluentAssertions;
using HayatiArac.Modules.Advert.Application.DTOs;
using HayatiArac.Modules.Advert.Application.Interfaces;
using HayatiArac.Modules.Advert.Application.Queries.GetMyAdverts;
using HayatiArac.SharedKernel.Application;
using HayatiArac.SharedKernel.Application.Interfaces;
using NSubstitute;

namespace HayatiArac.Modules.Advert.UnitTests.Advert;

public class GetMyAdvertsQueryHandlerTests
{
    private readonly IAdvertRepository _advertRepository = Substitute.For<IAdvertRepository>();
    private readonly ICurrentUserService _currentUser = Substitute.For<ICurrentUserService>();
    private readonly GetMyAdvertsQueryHandler _handler;
    private readonly Guid _userId = Guid.NewGuid();

    public GetMyAdvertsQueryHandlerTests()
    {
        _handler = new GetMyAdvertsQueryHandler(_advertRepository, _currentUser);
        _currentUser.UserId.Returns(_userId);
    }

    [Fact]
    public async Task Handle_ReturnsUnauthorized_WhenNoUser()
    {
        _currentUser.UserId.Returns((Guid?)null);

        var result = await _handler.Handle(new GetMyAdvertsQuery(), default);

        result.Error.Type.Should().Be(ErrorType.Unauthorized);
        await _advertRepository.DidNotReceiveWithAnyArgs()
            .GetByOwnerPaginatedAsync(default, default, default, default);
    }

    [Fact]
    public async Task Handle_QueriesCurrentUsersAdverts_AndMapsToDto()
    {
        var advert = TestAdverts.Create(_userId, "Benim ilanım");
        _advertRepository.GetByOwnerPaginatedAsync(_userId, 2, 12, Arg.Any<CancellationToken>())
            .Returns(new PagedResultDto<Domain.Entities.Advert>([advert], 13, 2, 12, 2));

        var result = await _handler.Handle(new GetMyAdvertsQuery(2, 12), default);

        result.IsSuccess.Should().BeTrue();
        result.Value.TotalCount.Should().Be(13);
        result.Value.PageNumber.Should().Be(2);
        result.Value.Items.Should().ContainSingle(a =>
            a.Title == "Benim ilanım" && a.OwnerUserId == _userId && a.Status == "Active");
    }
}
