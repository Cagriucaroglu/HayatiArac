using FluentValidation;

namespace HayatiArac.Modules.Advert.Application.Commands.CreateAdvert;

public sealed class CreateAdvertCommandValidator : AbstractValidator<CreateAdvertCommand>
{
    public CreateAdvertCommandValidator()
    {
        RuleFor(x => x.Request.Title)
            .NotEmpty().WithMessage("Başlık gereklidir.")
            .MaximumLength(200).WithMessage("Başlık en fazla 200 karakter olabilir.");

        RuleFor(x => x.Request.Description)
            .NotEmpty().WithMessage("Açıklama gereklidir.")
            .MaximumLength(5000).WithMessage("Açıklama en fazla 5000 karakter olabilir.");

        RuleFor(x => x.Request.Price)
            .GreaterThan(0).WithMessage("Fiyat 0'dan büyük olmalıdır.");

        RuleFor(x => x.Request.City)
            .NotEmpty().WithMessage("Şehir bilgisi gereklidir.")
            .MaximumLength(100).WithMessage("Şehir en fazla 100 karakter olabilir.");

        // Veritabanı sütunu 100 karakter; sınır burada olmazsa uzun değer 500 hatasına dönüşür.
        RuleFor(x => x.Request.District)
            .MaximumLength(100).WithMessage("İlçe en fazla 100 karakter olabilir.");

        RuleFor(x => x.Request.CategoryId)
            .NotEmpty().WithMessage("Kategori seçimi gereklidir.");

        RuleFor(x => x.Request.Brand)
            .NotEmpty().WithMessage("Marka gereklidir.")
            .MaximumLength(100).WithMessage("Marka en fazla 100 karakter olabilir.");

        RuleFor(x => x.Request.Model)
            .NotEmpty().WithMessage("Model gereklidir.")
            .MaximumLength(100).WithMessage("Model en fazla 100 karakter olabilir.");

        RuleFor(x => x.Request.Year)
            .InclusiveBetween(1900, DateTime.UtcNow.Year)
            .WithMessage($"Yıl 1900 ile {DateTime.UtcNow.Year} arasında olmalıdır.");

        RuleFor(x => x.Request.Mileage)
            .GreaterThanOrEqualTo(0).WithMessage("Kilometre 0 veya daha büyük olmalıdır.");

        RuleFor(x => x.Request.ImageUrls)
            .Must(urls => urls is null || urls.Count <= MaxImageCount)
            .WithMessage($"En fazla {MaxImageCount} görsel eklenebilir.");

        // Sadece mutlak https adresleri: javascript:, data: gibi şemalarla XSS veya iç ağ adreslerine yönlendirme engellenir.
        RuleForEach(x => x.Request.ImageUrls)
            .Must(BeSafeHttpsUrl)
            .WithMessage("Görsel adresi geçerli bir https:// URL olmalıdır.");
    }

    private const int MaxImageCount = 10;
    private const int MaxUrlLength = 2048;

    private static bool BeSafeHttpsUrl(string? url) =>
        !string.IsNullOrWhiteSpace(url)
        && url.Length <= MaxUrlLength
        && Uri.TryCreate(url, UriKind.Absolute, out var uri)
        && uri.Scheme == Uri.UriSchemeHttps;
}
