using FluentAssertions;
using HayatiArac.Modules.User.Application.Commands.Login;
using HayatiArac.Modules.User.Application.Interfaces;
using HayatiArac.Modules.User.Domain.Entities;
using NSubstitute;

namespace HayatiArac.Modules.User.UnitTests.Auth;

public class LoginCommandHandlerTests
{
    private readonly IUserRepository _userRepository = Substitute.For<IUserRepository>();
    private readonly IPasswordHasher _passwordHasher = Substitute.For<IPasswordHasher>();
    private readonly IJwtTokenService _jwtTokenService = Substitute.For<IJwtTokenService>();
    private readonly LoginCommandHandler _handler;

    public LoginCommandHandlerTests()
    {
        _handler = new LoginCommandHandler(_userRepository, _passwordHasher, _jwtTokenService);
        _passwordHasher.HashPassword(Arg.Any<string>()).Returns("dummy-hash");
    }

    [Fact]
    public async Task Handle_ReturnsInvalidCredentials_WhenUserDoesNotExist()
    {
        var result = await _handler.Handle(Command("nobody@test.com", "x"), default);

        result.Error.Code.Should().Be("Auth.InvalidCredentials");
    }

    [Fact]
    public async Task Handle_DoesNotRevealVerificationStatus_WhenPasswordWrong()
    {
        var user = ApplicationUser.Register("new@test.com", "Yeni", "Kullanici", "real-hash", "5551234567");
        _userRepository.GetByEmailAsync(user.Email, Arg.Any<CancellationToken>()).Returns(user);
        _passwordHasher.VerifyPassword("wrong", "real-hash").Returns(false);

        var result = await _handler.Handle(Command(user.Email, "wrong"), default);

        result.Error.Code.Should().Be("Auth.InvalidCredentials",
            "yanlış şifrede, hesabın doğrulanmamış olduğu bilgisi verilmemeli");
        result.Error.Metadata.Should().BeEmpty("yanlış şifrede userId gibi hesap bilgileri dönmemeli");
    }

    [Fact]
    public async Task Handle_ReturnsNotVerified_OnlyWhenPasswordCorrect()
    {
        var user = ApplicationUser.Register("new@test.com", "Yeni", "Kullanici", "real-hash", "5551234567");
        _userRepository.GetByEmailAsync(user.Email, Arg.Any<CancellationToken>()).Returns(user);
        _passwordHasher.VerifyPassword("correct", "real-hash").Returns(true);

        var result = await _handler.Handle(Command(user.Email, "correct"), default);

        result.Error.Code.Should().Be("Auth.AccountNotVerified");
        result.Error.Metadata["userId"].Should().Be(user.Id);
        result.Error.Metadata["email"].Should().Be(user.Email);
        result.Error.Metadata["emailVerified"].Should().Be(false);
        result.Error.Metadata["phoneVerified"].Should().Be(false);
    }

    [Fact]
    public async Task Handle_ReturnsGenericError_WhenFifthWrongAttemptLocksAccount()
    {
        var user = ApplicationUser.Register("lock@test.com", "Kilit", "Test", "real-hash", "5551234567");
        user.FailedLoginAttempts = 4;
        _userRepository.GetByEmailAsync(user.Email, Arg.Any<CancellationToken>()).Returns(user);
        _passwordHasher.VerifyPassword("wrong", "real-hash").Returns(false);

        var result = await _handler.Handle(Command(user.Email, "wrong"), default);

        user.IsLockedOut().Should().BeTrue();
        result.Error.Code.Should().Be("Auth.InvalidCredentials",
            "kilitlenme mesajı, hesabın var olduğunu sızdırmamalı");
    }

    [Fact]
    public async Task Handle_ReturnsGenericError_WhenAccountLocked_EvenWithCorrectPassword()
    {
        var user = ApplicationUser.Register("lock@test.com", "Kilit", "Test", "real-hash", "5551234567");
        user.LockAccount(15);
        _userRepository.GetByEmailAsync(user.Email, Arg.Any<CancellationToken>()).Returns(user);
        _passwordHasher.VerifyPassword("correct", "real-hash").Returns(true);

        var result = await _handler.Handle(Command(user.Email, "correct"), default);

        result.Error.Code.Should().Be("Auth.InvalidCredentials");
        result.Error.Metadata.Should().BeEmpty();
        await _jwtTokenService.DidNotReceiveWithAnyArgs().GenerateTokensAsync(default!, default!, default);
    }

    private static LoginCommand Command(string email, string password) =>
        new(email, password, RememberMe: false, IpAddress: "127.0.0.1");
}
