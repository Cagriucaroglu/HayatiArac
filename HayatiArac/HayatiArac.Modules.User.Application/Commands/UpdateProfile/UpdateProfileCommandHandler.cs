using HayatiArac.Modules.User.Application.Interfaces;
using HayatiArac.Modules.User.Domain.ValueObjects;
using HayatiArac.Modules.User.IntegrationEvents;
using HayatiArac.SharedKernel.Application;
using HayatiArac.SharedKernel.Application.Interfaces;
using MassTransit;
using MediatR;

namespace HayatiArac.Modules.User.Application.Commands.UpdateProfile;

public sealed class UpdateProfileCommandHandler : IRequestHandler<UpdateProfileCommand, Result>
{
    private readonly ICurrentUserService _currentUserService;
    private readonly IUserRepository _userRepository;
    private readonly IPublishEndpoint _publishEndpoint;

    public UpdateProfileCommandHandler(
        ICurrentUserService currentUserService,
        IUserRepository userRepository,
        IPublishEndpoint publishEndpoint)
    {
        _currentUserService = currentUserService;
        _userRepository = userRepository;
        _publishEndpoint = publishEndpoint;
    }

    public async Task<Result> Handle(UpdateProfileCommand request, CancellationToken cancellationToken)
    {
        if (!_currentUserService.IsAuthenticated || _currentUserService.UserId is not { } userId)
            return Result.Failure(Error.Unauthorized("User.Unauthenticated", "Kullanıcı giriş yapmamış."));

        var user = await _userRepository.GetByIdWithProfileAsync(userId, cancellationToken);
        if (user is null)
            return Result.Failure(Error.NotFound("User.NotFound", "Kullanıcı bulunamadı."));

        user.SetName(request.FirstName.Trim(), request.LastName.Trim());

        var profile = user.EnsureProfile(out var created);
        if (created)
            _userRepository.AddProfile(profile);

        var city = Normalize(request.City);
        var district = Normalize(request.District);
        if (city is not null && district is not null)
            profile.UpdateAddress(Address.Create(city, district, profile.Address?.Street));
        else
            profile.ClearAddress();

        profile.UpdateBio(request.Bio);

        await _userRepository.SaveChangesAsync(cancellationToken);

        // Kayıt başarılı olduktan sonra yayınlanır: Advert modülü ilanlardaki satıcı adını (AdvertOwnerInfo) günceller.
        await _publishEndpoint.Publish(new UserProfileUpdatedIntegrationEvent
        {
            UserId = user.Id,
            FirstName = user.FirstName,
            LastName = user.LastName,
            City = profile.Address?.City
        }, cancellationToken);

        return Result.Success();
    }

    private static string? Normalize(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
