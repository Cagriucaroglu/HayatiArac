using HayatiArac.Modules.Messaging.Application.DTOs;
using HayatiArac.Modules.Messaging.Application.Events;
using HayatiArac.Modules.Messaging.Application.Interfaces;
using HayatiArac.Modules.Messaging.Domain.Entities;
using HayatiArac.SharedKernel.Application;
using HayatiArac.SharedKernel.Application.Interfaces;
using MassTransit;
using MediatR;

namespace HayatiArac.Modules.Messaging.Application.Commands.StartConversation;

public sealed class StartConversationCommandHandler(
        IConversationRepository conversationRepository,
        IMessageRepository messageRepository,
        IAdvertSnapshotRepository advertSnapshotRepository,
        IMessagingUnitOfWork unitOfWork,
        ICurrentUserService currentUserService,
        IPublishEndpoint publishEndpoint) : IRequestHandler<StartConversationCommand, Result<Guid>>
{
    private const string FallbackDisplayName = "Kullanıcı";

    public async Task<Result<Guid>> Handle(StartConversationCommand request, CancellationToken cancellationToken)
    {
        Guid? buyerId = currentUserService.UserId;
        if (!buyerId.HasValue)
            return Result.Failure<Guid>(Error.Unauthorized("User.Unauthorized", "Kullanıcı doğrulanamadı"));

        StartConversationDto dto = request.Dto;

        Error? contentError = MessageContentRules.Validate(dto.InitialMessage);
        if (contentError is not null)
            return Result.Failure<Guid>(contentError);

        // İlan bilgisi istemciden değil, Advert modülünden gelen kopyadan okunur
        AdvertSnapshot? advert = await advertSnapshotRepository.GetByAdvertIdAsync(dto.AdvertId, cancellationToken);
        if (advert is null)
            return Result.Failure<Guid>(Error.NotFound("Advert.NotFound", "İlan bulunamadı."));

        if (buyerId.Value == advert.SellerId)
            return Result.Failure<Guid>(Error.Validation("Messaging.SelfMessage", "Kendi ilanınıza mesaj gönderemezsiniz"));

        Conversation? conversation = await conversationRepository.GetByParticipantsAndAdvertAsync(
            buyerId.Value, advert.SellerId, advert.AdvertId, cancellationToken);

        // Alıcının e-postası hiçbir zaman isim olarak kaydedilmez
        string buyerName = currentUserService.DisplayName ?? FallbackDisplayName;

        if (conversation is null)
        {
            conversation = Conversation.Create(
                advert.AdvertId,
                advert.Title,
                buyerId.Value,
                buyerName,
                advert.SellerId,
                string.IsNullOrWhiteSpace(advert.SellerDisplayName) ? FallbackDisplayName : advert.SellerDisplayName);
            await conversationRepository.AddAsync(conversation, cancellationToken);
        }
        else
        {
            conversation.UpdateLastMessageAt();
        }

        Message message = Message.Create(conversation.Id, buyerId.Value, dto.InitialMessage);
        await messageRepository.AddAsync(message, cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);

        await publishEndpoint.Publish(new MessageSentEvent(
            conversation.Id,
            advert.SellerId,
            buyerId.Value,
            conversation.BuyerDisplayName,
            dto.InitialMessage,
            message.CreatedAt), cancellationToken);

        return Result.Success(conversation.Id);
    }
}
