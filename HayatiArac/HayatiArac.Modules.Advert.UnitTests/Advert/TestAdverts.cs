using HayatiArac.Modules.Advert.Domain.Entities;
using HayatiArac.Modules.Advert.Domain.Enums;
using HayatiArac.Modules.Advert.Domain.ValueObjects;

namespace HayatiArac.Modules.Advert.UnitTests.Advert;

internal static class TestAdverts
{
    public static Domain.Entities.Advert Create(Guid ownerUserId, string title = "Test İlan")
    {
        var ownerInfo = AdvertOwnerInfo.Create(ownerUserId, "Test Kullanıcı", "test@example.com");

        var advert = Domain.Entities.Advert.Create(
            title: title,
            description: "Test açıklama",
            price: Money.Create(100_000, CurrencyCode.TRY),
            location: Location.Create("İstanbul", "Kadıköy"),
            condition: AdvertCondition.Used,
            categoryId: Guid.NewGuid(),
            ownerUserId: ownerUserId,
            ownerInfo: ownerInfo,
            brand: "Toyota",
            model: "Corolla",
            year: 2020,
            mileage: 50_000,
            fuelType: FuelType.Gasoline,
            transmissionType: TransmissionType.Automatic,
            showPhoneNumber: false);

        typeof(Domain.Entities.Advert)
            .GetProperty(nameof(Domain.Entities.Advert.Category))!
            .SetValue(advert, Category.Create("Binek Araç", "binek-arac"));

        return advert;
    }
}
