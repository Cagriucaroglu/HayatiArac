using HayatiArac.Modules.Messaging.Application.Commands.SendMessage;
using HayatiArac.Modules.Messaging.Application.Events;
using HayatiArac.Modules.Messaging.Application.Interfaces;
using HayatiArac.Modules.Messaging.Domain.Entities;
using HayatiArac.SharedKernel.Application;
using HayatiArac.SharedKernel.Application.Interfaces;
using MassTransit;
using NSubstitute;

namespace HayatiArac.Modules.Messaging.Tests;

public class SendMessageCommandHandlerTests
{
    private static readonly Guid BuyerId = Guid.NewGuid();
    private static readonly Guid SellerId = Guid.NewGuid();

    private readonly IConversationRepository _conversations = Substitute.For<IConversationRepository>();
    private readonly IMessageRepository _messages = Substitute.For<IMessageRepository>();
    private readonly IMessagingUnitOfWork _unitOfWork = Substitute.For<IMessagingUnitOfWork>();
    private readonly ICurrentUserService _currentUser = Substitute.For<ICurrentUserService>();
    private readonly IPublishEndpoint _publish = Substitute.For<IPublishEndpoint>();
    private readonly Conversation _conversation =
        Conversation.Create(Guid.NewGuid(), "2018 Fiat Egea", BuyerId, "Ayşe Yılmaz", SellerId, "Mehmet Demir");

    public SendMessageCommandHandlerTests()
    {
        _conversations.GetByIdAsync(_conversation.Id, Arg.Any<CancellationToken>()).Returns(_conversation);
    }

    private Task<Result<Guid>> SendAs(Guid userId, string email, string content = "Pazarlık payı var mı?")
    {
        _currentUser.UserId.Returns(userId);
        _currentUser.Email.Returns(email);
        var handler = new SendMessageCommandHandler(_conversations, _messages, _unitOfWork, _currentUser, _publish);
        return handler.Handle(new SendMessageCommand(_conversation.Id, content), CancellationToken.None);
    }

    [Fact]
    public async Task Buyer_message_reaches_seller_with_buyer_name_not_email()
    {
        await SendAs(BuyerId, "alici@example.com");

        await _publish.Received(1).Publish(
            Arg.Is<MessageSentEvent>(e => e.RecipientId == SellerId && e.SenderName == "Ayşe Yılmaz"),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Seller_message_reaches_buyer_with_seller_name_not_email()
    {
        await SendAs(SellerId, "satici@example.com");

        await _publish.Received(1).Publish(
            Arg.Is<MessageSentEvent>(e => e.RecipientId == BuyerId && e.SenderName == "Mehmet Demir"),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Rejects_empty_message()
    {
        Result<Guid> result = await SendAs(BuyerId, "alici@example.com", " ");

        Assert.True(result.IsFailure);
        Assert.Equal("Messaging.EmptyContent", result.Error.Code);
        await _unitOfWork.DidNotReceiveWithAnyArgs().SaveChangesAsync(default);
    }

    [Fact]
    public async Task Rejects_non_participant()
    {
        Result<Guid> result = await SendAs(Guid.NewGuid(), "baskasi@example.com");

        Assert.True(result.IsFailure);
        Assert.Equal("Messaging.NotParticipant", result.Error.Code);
    }
}
