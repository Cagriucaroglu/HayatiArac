using FluentAssertions;
using HayatiArac.Modules.User.Application.Commands.UpdateProfile;
using HayatiArac.Modules.User.Application.Interfaces;
using HayatiArac.Modules.User.Domain.Entities;
using HayatiArac.Modules.User.Domain.ValueObjects;
using HayatiArac.Modules.User.IntegrationEvents;
using HayatiArac.SharedKernel.Application;
using HayatiArac.SharedKernel.Application.Interfaces;
using MassTransit;
using NSubstitute;

namespace HayatiArac.Modules.User.UnitTests.Profile;

public class UpdateProfileCommandHandlerTests
{
    private readonly ICurrentUserService _currentUser = Substitute.For<ICurrentUserService>();
    private readonly IUserRepository _userRepository = Substitute.For<IUserRepository>();
    private readonly IPublishEndpoint _publishEndpoint = Substitute.For<IPublishEndpoint>();
    private readonly UpdateProfileCommandHandler _handler;
    private readonly ApplicationUser _user = ApplicationUser.Create("ali@test.com", "Ali", "Veli", "hash");

    public UpdateProfileCommandHandlerTests()
    {
        _handler = new UpdateProfileCommandHandler(_currentUser, _userRepository, _publishEndpoint);
        _currentUser.IsAuthenticated.Returns(true);
        _currentUser.UserId.Returns(_user.Id);
        _userRepository.GetByIdWithProfileAsync(_user.Id, Arg.Any<CancellationToken>()).Returns(_user);
    }

    private static UpdateProfileCommand Command(string? city = " İstanbul ", string? district = "Kadıköy", string? bio = "Merhaba") =>
        new(" Ayşe ", "Yılmaz ", city, district, bio);

    [Fact]
    public async Task Handle_CreatesProfile_WhenUserHasNone()
    {
        var result = await _handler.Handle(Command(), default);

        result.IsSuccess.Should().BeTrue();
        _user.FirstName.Should().Be("Ayşe");
        _user.LastName.Should().Be("Yılmaz");
        _user.Profile.Should().NotBeNull();
        _user.Profile!.Address!.City.Should().Be("İstanbul");
        _user.Profile.Address.District.Should().Be("Kadıköy");
        _user.Profile.Bio.Should().Be("Merhaba");
        _userRepository.Received(1).AddProfile(_user.Profile);
        await _userRepository.Received(1).SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_DoesNotAddProfile_WhenUserAlreadyHasOne()
    {
        _user.EnsureProfile(out _);

        await _handler.Handle(Command(), default);

        _userRepository.DidNotReceive().AddProfile(Arg.Any<UserProfile>());
    }

    [Fact]
    public async Task Handle_ClearsAddressAndBio_WhenEmpty()
    {
        var profile = _user.EnsureProfile(out _);
        profile.UpdateAddress(Address.Create("Ankara", "Çankaya"));
        profile.UpdateBio("eski");

        await _handler.Handle(Command(city: "", district: null, bio: "  "), default);

        profile.Address.Should().BeNull();
        profile.Bio.Should().BeNull();
    }

    [Fact]
    public async Task Handle_PublishesProfileUpdated_AfterSaving()
    {
        await _handler.Handle(Command(), default);

        Received.InOrder(() =>
        {
            _userRepository.SaveChangesAsync(Arg.Any<CancellationToken>());
            _publishEndpoint.Publish(
                Arg.Is<UserProfileUpdatedIntegrationEvent>(e =>
                    e.UserId == _user.Id &&
                    e.FirstName == "Ayşe" &&
                    e.LastName == "Yılmaz" &&
                    e.City == "İstanbul"),
                Arg.Any<CancellationToken>());
        });
    }

    [Fact]
    public async Task Handle_ReturnsUnauthorized_WhenNotAuthenticated()
    {
        _currentUser.IsAuthenticated.Returns(false);
        _currentUser.UserId.Returns((Guid?)null);

        var result = await _handler.Handle(Command(), default);

        result.Error.Type.Should().Be(ErrorType.Unauthorized);
        await _publishEndpoint.DidNotReceiveWithAnyArgs().Publish<UserProfileUpdatedIntegrationEvent>(default!, default);
    }

    [Fact]
    public async Task Handle_ReturnsNotFound_WhenUserMissing()
    {
        _userRepository.GetByIdWithProfileAsync(_user.Id, Arg.Any<CancellationToken>()).Returns((ApplicationUser?)null);

        var result = await _handler.Handle(Command(), default);

        result.Error.Type.Should().Be(ErrorType.NotFound);
        await _userRepository.DidNotReceive().SaveChangesAsync(Arg.Any<CancellationToken>());
        await _publishEndpoint.DidNotReceiveWithAnyArgs().Publish<UserProfileUpdatedIntegrationEvent>(default!, default);
    }
}
