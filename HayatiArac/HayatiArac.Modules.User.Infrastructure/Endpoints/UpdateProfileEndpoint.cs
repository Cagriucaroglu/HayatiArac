using HayatiArac.Modules.User.Application.Commands.UpdateProfile;
using HayatiArac.Modules.User.Application.DTOs;
using HayatiArac.SharedKernel.Infrastructure;
using MediatR;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Routing;

namespace HayatiArac.Modules.User.Infrastructure.Endpoints;

internal sealed class UpdateProfileEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("api/users/me", async (
            [FromBody] UpdateProfileRequest request,
            ISender sender,
            CancellationToken cancellationToken) =>
        {
            var command = new UpdateProfileCommand(
                request.FirstName,
                request.LastName,
                request.City,
                request.District,
                request.Bio);

            var result = await sender.Send(command, cancellationToken);

            return result.IsSuccess
                ? Results.NoContent()
                : result.ToProblem();
        })
        .WithName("UpdateProfile")
        .WithSummary("Mevcut kullanıcının profilini güncelle")
        .WithTags("Users")
        .RequireAuthorization()
        .Produces(StatusCodes.Status204NoContent)
        .Produces<ValidationProblemDetails>(StatusCodes.Status400BadRequest)
        .Produces<ProblemDetails>(StatusCodes.Status401Unauthorized)
        .Produces<ProblemDetails>(StatusCodes.Status404NotFound);
    }
}
