using HayatiArac.Modules.Advert.Application.Interfaces;
using HayatiArac.Modules.Advert.Domain.Enums;
using HayatiArac.Modules.Advert.IntegrationEvents;
using HayatiArac.SharedKernel.Application;
using HayatiArac.SharedKernel.Application.Interfaces;
using MassTransit;
using MediatR;

namespace HayatiArac.Modules.Advert.Application.Commands.DeactivateAdvert;

public sealed class DeactivateAdvertCommandHandler : IRequestHandler<DeactivateAdvertCommand, Result>
{
    private readonly IAdvertRepository _advertRepository;
    private readonly ICurrentUserService _currentUserService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPublishEndpoint _publishEndpoint;

    public DeactivateAdvertCommandHandler(
        IAdvertRepository advertRepository,
        ICurrentUserService currentUserService,
        IUnitOfWork unitOfWork,
        IPublishEndpoint publishEndpoint)
    {
        _advertRepository = advertRepository;
        _currentUserService = currentUserService;
        _unitOfWork = unitOfWork;
        _publishEndpoint = publishEndpoint;
    }

    public async Task<Result> Handle(DeactivateAdvertCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.UserId;
        if (!userId.HasValue)
            return Result.Failure<Unit>(Error.Unauthorized("User.Unauthorized", "Kullanıcı doğrulanamadı."));

        var advert = await _advertRepository.GetByIdAsync(request.AdvertId, cancellationToken);
        if (advert is null)
            return Result.Failure<Unit>(Error.NotFound("Advert.NotFound", "İlan bulunamadı."));

        // Authorization: only owner can deactivate
        if (advert.OwnerUserId != userId.Value)
            return Result.Failure<Unit>(Error.Forbidden("Advert.NotOwner", "Bu ilanı pasifleştirme yetkiniz yok."));

        // Domain metodu Active dışındaki ilanlarda sessizce hiçbir şey yapmaz; istemciye açıkça bildirilir.
        if (advert.Status != AdvertStatus.Active)
            return Result.Failure<Unit>(Error.Conflict("Advert.NotActive", "Yalnızca yayındaki ilanlar pasife alınabilir."));

        advert.Deactivate();

        await _advertRepository.UpdateAsync(advert, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Favori listelerindeki ilan kopyası "Pasif" olarak güncellenir.
        await _publishEndpoint.Publish(new AdvertStatusChangedIntegrationEvent
        {
            AdvertId = advert.Id,
            Status = advert.Status.ToString()
        }, cancellationToken);

        return Result.Success();
    }
}
