using FluentAssertions;
using HayatiArac.Modules.User.Application.Commands.UpdateProfile;

namespace HayatiArac.Modules.User.UnitTests.Profile;

public class UpdateProfileCommandValidatorTests
{
    private readonly UpdateProfileCommandValidator _validator = new();

    private static UpdateProfileCommand Command(
        string firstName = "Ali",
        string lastName = "Veli",
        string? city = "İstanbul",
        string? district = "Kadıköy",
        string? bio = "Araba meraklısı.") =>
        new(firstName, lastName, city, district, bio);

    [Fact]
    public void Accepts_FullProfile()
    {
        _validator.Validate(Command()).IsValid.Should().BeTrue();
    }

    [Fact]
    public void Accepts_EmptyOptionalFields()
    {
        _validator.Validate(Command(city: null, district: "  ", bio: null)).IsValid.Should().BeTrue();
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void Rejects_BlankFirstName(string firstName)
    {
        var result = _validator.Validate(Command(firstName: firstName));

        result.Errors.Should().ContainSingle(e => e.PropertyName == "FirstName");
    }

    [Fact]
    public void Rejects_LastNameLongerThan50()
    {
        var result = _validator.Validate(Command(lastName: new string('a', 51)));

        result.Errors.Should().ContainSingle(e => e.PropertyName == "LastName");
    }

    [Fact]
    public void Rejects_CityWithoutDistrict()
    {
        var result = _validator.Validate(Command(district: null));

        result.Errors.Should().ContainSingle(e => e.PropertyName == "District");
    }

    [Fact]
    public void Rejects_DistrictWithoutCity()
    {
        var result = _validator.Validate(Command(city: ""));

        result.Errors.Should().ContainSingle(e => e.PropertyName == "City");
    }

    [Fact]
    public void Rejects_BioLongerThan500()
    {
        var result = _validator.Validate(Command(bio: new string('a', 501)));

        result.Errors.Should().ContainSingle(e => e.PropertyName == "Bio");
    }
}
