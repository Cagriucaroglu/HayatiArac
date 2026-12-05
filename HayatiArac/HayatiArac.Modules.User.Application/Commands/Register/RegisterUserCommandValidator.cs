using FluentValidation;
using HayatiArac.Modules.User.Application.Security;

namespace HayatiArac.Modules.User.Application.Commands.Register;

public sealed class RegisterUserCommandValidator : AbstractValidator<RegisterUserCommand>
{
    public RegisterUserCommandValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("E-posta adresi gereklidir.")
            .EmailAddress().WithMessage("Gecerli bir e-posta adresi giriniz.");

        // Sadece yeni kayıtlar için; mevcut kullanıcılar eski (6 karakterlik) şifreleriyle giriş yapabilir.
        RuleFor(x => x.Password)
            .Cascade(CascadeMode.Stop)
            .NotEmpty().WithMessage("Şifre gereklidir.")
            .MinimumLength(8).WithMessage("Şifre en az 8 karakter olmalıdır.")
            .MaximumLength(128).WithMessage("Şifre en fazla 128 karakter olabilir.")
            .Must(password => !CommonPasswords.IsCommon(password))
                .WithMessage("Bu şifre çok yaygın ve kolay tahmin edilir. Lütfen daha güçlü bir şifre seçin.");

        RuleFor(x => x.FirstName)
            .NotEmpty().WithMessage("Ad gereklidir.")
            .MaximumLength(50);

        RuleFor(x => x.LastName)
            .NotEmpty().WithMessage("Soyad gereklidir.")
            .MaximumLength(50);

        RuleFor(x => x.PhoneNumber)
            .NotEmpty().WithMessage("Telefon numarasi gereklidir.")
            .Matches(@"^\d{10}$").WithMessage("Telefon numarasi 10 haneli olmali ve sadece rakam icermeli (baskode olmadan, ornek: 5551234567).");

        RuleFor(x => x.PhoneCountryCode)
            .NotEmpty().WithMessage("Telefon ulke kodu gereklidir.")
            .Matches(@"^\d{1,4}$").WithMessage("Ulke kodu gecersiz (ornek: 90).");
    }
}
