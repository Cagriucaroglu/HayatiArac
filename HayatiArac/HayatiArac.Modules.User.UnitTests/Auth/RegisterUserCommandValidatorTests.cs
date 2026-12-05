using FluentAssertions;
using HayatiArac.Modules.User.Application.Commands.Register;

namespace HayatiArac.Modules.User.UnitTests.Auth;

public class RegisterUserCommandValidatorTests
{
    private readonly RegisterUserCommandValidator _validator = new();

    [Theory]
    [InlineData("Gz7!kq2m")]
    [InlineData("araba-sevdasi-42")]
    public void Accepts_StrongPassword(string password)
    {
        _validator.Validate(Command(password)).IsValid.Should().BeTrue();
    }

    [Theory]
    [InlineData("Ab3!xyz")]   // 7 karakter
    [InlineData("gizli1")]    // eski kurala göre geçerliydi (6)
    public void Rejects_PasswordShorterThan8(string password)
    {
        var result = _validator.Validate(Command(password));

        result.IsValid.Should().BeFalse();
        result.Errors.Should().ContainSingle(e => e.PropertyName == "Password");
    }

    [Theory]
    [InlineData("12345678")]
    [InlineData("password")]
    [InlineData("PASSWORD")]        // büyük/küçük harf farkı kurtarmaz
    [InlineData("galatasaray")]
    [InlineData(" qwerty123 ")]     // baştaki/sondaki boşluk kurtarmaz
    public void Rejects_CommonPassword(string password)
    {
        var result = _validator.Validate(Command(password));

        result.IsValid.Should().BeFalse();
        result.Errors.Should().ContainSingle(e => e.PropertyName == "Password")
            .Which.ErrorMessage.Should().Contain("yaygın");
    }

    [Fact]
    public void Rejects_PasswordLongerThan128()
    {
        _validator.Validate(Command(new string('a', 120) + "Bc3!xyz9q")).IsValid.Should().BeFalse();
    }

    private static RegisterUserCommand Command(string password) =>
        new("ayse@example.com", password, "Ayşe", "Yılmaz", "5551234567", "90");
}
