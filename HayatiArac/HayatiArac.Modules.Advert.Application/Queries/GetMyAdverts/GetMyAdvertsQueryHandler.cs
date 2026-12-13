using HayatiArac.Modules.Advert.Application.DTOs;
using HayatiArac.Modules.Advert.Application.Interfaces;
using HayatiArac.Modules.Advert.Application.Mappings;
using HayatiArac.SharedKernel.Application;
using HayatiArac.SharedKernel.Application.Interfaces;
using MediatR;

namespace HayatiArac.Modules.Advert.Application.Queries.GetMyAdverts;

public sealed class GetMyAdvertsQueryHandler
    : IRequestHandler<GetMyAdvertsQuery, Result<PagedResultDto<AdvertDto>>>
{
    private readonly IAdvertRepository _advertRepository;
    private readonly ICurrentUserService _currentUserService;

    public GetMyAdvertsQueryHandler(IAdvertRepository advertRepository, ICurrentUserService currentUserService)
    {
        _advertRepository = advertRepository;
        _currentUserService = currentUserService;
    }

    public async Task<Result<PagedResultDto<AdvertDto>>> Handle(
        GetMyAdvertsQuery request,
        CancellationToken cancellationToken)
    {
        if (_currentUserService.UserId is not { } userId)
            return Result.Failure<PagedResultDto<AdvertDto>>(
                Error.Unauthorized("User.Unauthorized", "Kullanıcı doğrulanamadı."));

        var page = await _advertRepository.GetByOwnerPaginatedAsync(
            userId, request.PageNumber, request.PageSize, cancellationToken);

        return Result.Success(new PagedResultDto<AdvertDto>(
            page.Items.Select(a => a.ToDto()).ToList(),
            page.TotalCount,
            page.PageNumber,
            page.PageSize,
            page.TotalPages));
    }
}
