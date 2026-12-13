using HayatiArac.Modules.Advert.Application.DTOs;
using HayatiArac.SharedKernel.Application;
using MediatR;

namespace HayatiArac.Modules.Advert.Application.Queries.GetMyAdverts;

public sealed record GetMyAdvertsQuery(int PageNumber = 1, int PageSize = 20)
    : IRequest<Result<PagedResultDto<AdvertDto>>>;
