using HayatiArac.Modules.Advert.Application.DTOs;
using HayatiArac.Modules.Advert.Application.Queries.GetMyAdverts;
using HayatiArac.SharedKernel.Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Routing;

namespace HayatiArac.Modules.Advert.Infrastructure.Endpoints;

internal sealed class GetMyAdvertsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        // "mine" sabit bir segment; detay route'u {id:guid} kısıtlı olduğu için çakışmaz.
        app.MapGet("api/adverts/mine", async (
            ISender sender,
            CancellationToken cancellationToken,
            int pageNumber = 1,
            int pageSize = 20) =>
        {
            var result = await sender.Send(new GetMyAdvertsQuery(pageNumber, pageSize), cancellationToken);

            return result.IsSuccess
                ? Results.Ok(result.Value)
                : result.ToProblem();
        })
        .WithName("GetMyAdverts")
        .WithSummary("Oturumdaki kullanıcının ilanları (silinmişler hariç tüm durumlar)")
        .WithTags("Adverts")
        .RequireAuthorization()
        .Produces<PagedResultDto<AdvertDto>>(StatusCodes.Status200OK)
        .Produces<ProblemDetails>(StatusCodes.Status401Unauthorized);
    }
}
