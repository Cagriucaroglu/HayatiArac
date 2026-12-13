using HayatiArac.Modules.Advert.Application.Interfaces;
using HayatiArac.Modules.Advert.Domain.Enums;
using HayatiArac.Modules.Advert.IntegrationEvents;
using HayatiArac.SharedKernel.Application;
using HayatiArac.SharedKernel.Application.Interfaces;
using MassTransit;
using MediatR;

namespace HayatiArac.Modules.Advert.Application.Commands.DeleteAdvert;

public sealed class DeleteAdvertCommandHandler : IRequestHandler<DeleteAdvertCommand, Result>
{
    private readonly IAdvertRepository _advertRepository;
    private readonly ICurrentUserService _currentUserService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPublishEndpoint _publishEndpoint;

    public DeleteAdvertCommandHandler(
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

    public async Task<Result> Handle(DeleteAdvertCommand request, CancellationToken cancellationToken)
    {
        var userId = _currentUserService.UserId;
        if (!userId.HasValue)
            return Result.Failure<Unit>(Error.Unauthorized("User.Unauthorized", "Kullanıcı doğrulanamadı."));

        var advert = await _advertRepository.GetByIdAsync(request.AdvertId, cancellationToken);
        if (advert is null)
            return Result.Failure<Unit>(Error.NotFound("Advert.NotFound", "İlan bulunamadı."));

        // Authorization: only owner can delete
        if (advert.OwnerUserId != userId.Value)
            return Result.Failure<Unit>(Error.Forbidden("Advert.NotOwner", "Bu ilanı silme yetkiniz yok."));

        await _advertRepository.DeleteAsync(advert, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // İlan kalıcı silinir; favori listelerindeki kopyası "Silindi" olarak işaretlenir.
        await _publishEndpoint.Publish(new AdvertStatusChangedIntegrationEvent
        {
            AdvertId = advert.Id,
            Status = AdvertStatus.Deleted.ToString()
        }, cancellationToken);

        return Result.Success();
    }
}
