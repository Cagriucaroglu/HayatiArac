using HayatiArac.Modules.Advert.Application.DTOs;

namespace HayatiArac.Modules.Advert.Application.Mappings;

public static class AdvertMappings
{
    /// <summary>Category, OwnerInfo ve Images yüklenmiş (Include) bir ilanı DTO'ya çevirir.</summary>
    public static AdvertDto ToDto(this Domain.Entities.Advert advert) => new(
        advert.Id,
        advert.Title,
        advert.Description,
        advert.Price.Amount,
        advert.Price.Currency.ToString(),
        advert.Location.City,
        advert.Location.District,
        advert.Status.ToString(),
        advert.Condition.ToString(),
        advert.Category.Name,
        advert.CategoryId,
        advert.OwnerInfo.DisplayName,
        advert.OwnerUserId,
        advert.ShowPhoneNumber ? advert.OwnerInfo.PhoneNumber : null, // Telefon yalnızca izin verildiyse
        advert.ShowPhoneNumber,
        advert.Images.Select(img => img.Url).ToList(),
        advert.CreatedAt,
        advert.ExpiresAt,
        advert.UpdatedAt,
        advert.Brand,
        advert.Model,
        advert.Year,
        advert.Mileage,
        advert.FuelType.ToString(),
        advert.TransmissionType.ToString(),
        advert.HasHeavyDamageRecord);
}
