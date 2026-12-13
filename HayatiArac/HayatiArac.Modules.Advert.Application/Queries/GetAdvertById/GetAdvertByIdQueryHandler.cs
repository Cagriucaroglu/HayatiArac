using HayatiArac.Modules.Advert.Application.DTOs;
using HayatiArac.Modules.Advert.Application.Interfaces;
using HayatiArac.Modules.Advert.Application.Mappings;
using HayatiArac.Modules.Advert.Domain.Enums;
using HayatiArac.SharedKernel.Application;
using MediatR;

namespace HayatiArac.Modules.Advert.Application.Queries.GetAdvertById;

public sealed class GetAdvertByIdQueryHandler : IRequestHandler<GetAdvertByIdQuery, Result<AdvertDto>>
{
    private readonly IAdvertRepository _advertRepository;

    public GetAdvertByIdQueryHandler(IAdvertRepository advertRepository)
    {
        _advertRepository = advertRepository;
    }

    public async Task<Result<AdvertDto>> Handle(GetAdvertByIdQuery request, CancellationToken cancellationToken)
    {
        var advert = await _advertRepository.GetByIdWithDetailsAsync(request.AdvertId, cancellationToken);

        // Silinmiş ilanlar ID bilinse bile görüntülenemez.
        if (advert is null || advert.Status == AdvertStatus.Deleted)
            return Result.Failure<AdvertDto>(Error.NotFound("Advert.NotFound", "İlan bulunamadı."));

        return Result.Success(advert.ToDto());
    }
}
