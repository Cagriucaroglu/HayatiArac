using FluentValidation;

namespace HayatiArac.Modules.User.Application.Commands.UpdateProfile;

public sealed class UpdateProfileCommandValidator : AbstractValidator<UpdateProfileCommand>
{
    public const int NameMaxLength = 50;
    public const int LocationMaxLength = 100;
    public const int BioMaxLength = 500;

    public UpdateProfileCommandValidator()
    {
        RuleFor(x => x.FirstName)
            .Must(v => !string.IsNullOrWhiteSpace(v)).WithMessage("Ad gereklidir.")
            .MaximumLength(NameMaxLength).WithMessage($"Ad en fazla {NameMaxLength} karakter olabilir.");

        RuleFor(x => x.LastName)
            .Must(v => !string.IsNullOrWhiteSpace(v)).WithMessage("Soyad gereklidir.")
            .MaximumLength(NameMaxLength).WithMessage($"Soyad en fazla {NameMaxLength} karakter olabilir.");

        RuleFor(x => x.City)
            .MaximumLength(LocationMaxLength).WithMessage($"Şehir en fazla {LocationMaxLength} karakter olabilir.");

        RuleFor(x => x.District)
            .MaximumLength(LocationMaxLength).WithMessage($"İlçe en fazla {LocationMaxLength} karakter olabilir.");

        // Address.Create şehir ve ilçeyi birlikte zorunlu tutar: ya ikisi birden girilir ya hiçbiri.
        RuleFor(x => x.City)
            .Must(v => !string.IsNullOrWhiteSpace(v)).WithMessage("İlçe girildiyse şehir de gereklidir.")
            .When(x => !string.IsNullOrWhiteSpace(x.District));

        RuleFor(x => x.District)
            .Must(v => !string.IsNullOrWhiteSpace(v)).WithMessage("Şehir girildiyse ilçe de gereklidir.")
            .When(x => !string.IsNullOrWhiteSpace(x.City));

        RuleFor(x => x.Bio)
            .MaximumLength(BioMaxLength).WithMessage($"Hakkımda en fazla {BioMaxLength} karakter olabilir.");
    }
}
