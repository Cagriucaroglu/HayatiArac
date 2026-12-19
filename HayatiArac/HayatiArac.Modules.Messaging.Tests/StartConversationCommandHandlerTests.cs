using HayatiArac.Modules.Messaging.Application.Commands.StartConversation;
using HayatiArac.Modules.Messaging.Application.DTOs;
using HayatiArac.Modules.Messaging.Application.Events;
using HayatiArac.Modules.Messaging.Application.Interfaces;
using HayatiArac.Modules.Messaging.Domain.Entities;
using HayatiArac.SharedKernel.Application;
using HayatiArac.SharedKernel.Application.Interfaces;
using MassTransit;
using NSubstitute;

namespace HayatiArac.Modules.Messaging.Tests;

public class StartConversationCommandHandlerTests
{
    private static readonly Guid BuyerId = Guid.NewGuid();
    private static readonly Guid SellerId = Guid.NewGuid();
    private static readonly Guid AdvertId = Guid.NewGuid();
    private const string BuyerEmail = "alici@example.com";

    private readonly IConversationRepository _conversations = Substitute.For<IConversationRepository>();
    private readonly IMessageRepository _messages = Substitute.For<IMessageRepository>();
    private readonly IAdvertSnapshotRepository _adverts = Substitute.For<IAdvertSnapshotRepository>();
    private readonly IMessagingUnitOfWork _unitOfWork = Substitute.For<IMessagingUnitOfWork>();
    private readonly ICurrentUserService _currentUser = Substitute.For<ICurrentUserService>();
    private readonly IPublishEndpoint _publish = Substitute.For<IPublishEndpoint>();

    private Conversation? _addedConversation;
    private Message? _addedMessage;

    public StartConversationCommandHandlerTests()
    {
        _currentUser.UserId.Returns(BuyerId);
        _currentUser.Email.Returns(BuyerEmail);
        _currentUser.DisplayName.Returns("Ayşe Yılmaz");

        _adverts.GetByAdvertIdAsync(AdvertId, Arg.Any<CancellationToken>())
            .Returns(AdvertSnapshot.Create(AdvertId, "2018 Fiat Egea", SellerId, "Mehmet Demir"));

        _conversations.AddAsync(Arg.Do<Conversation>(c => _addedConversation = c), Arg.Any<CancellationToken>());
        _messages.AddAsync(Arg.Do<Message>(m => _addedMessage = m), Arg.Any<CancellationToken>());
    }

    private StartConversationCommandHandler CreateHandler() =>
        new(_conversations, _messages, _adverts, _unitOfWork, _currentUser, _publish);

    private Task<Result<Guid>> Send(string message = "Merhaba, araç duruyor mu?", Guid? advertId = null) =>
        CreateHandler().Handle(new StartConversationCommand(new StartConversationDto(advertId ?? AdvertId, message)), CancellationToken.None);

    [Fact]
    public async Task Stores_buyer_full_name_not_email()
    {
        Result<Guid> result = await Send();

        Assert.True(result.IsSuccess);
        Assert.NotNull(_addedConversation);
        Assert.Equal("Ayşe Yılmaz", _addedConversation!.BuyerDisplayName);
        Assert.DoesNotContain("@", _addedConversation.BuyerDisplayName);
    }

    [Fact]
    public async Task Falls_back_to_generic_name_when_token_has_no_name_never_email()
    {
        _currentUser.DisplayName.Returns((string?)null);

        await Send();

        Assert.Equal("Kullanıcı", _addedConversation!.BuyerDisplayName);
    }

    [Fact]
    public async Task Takes_advert_title_seller_and_seller_name_from_server_snapshot()
    {
        await Send();

        Assert.Equal(AdvertId, _addedConversation!.AdvertId);
        Assert.Equal("2018 Fiat Egea", _addedConversation.AdvertTitle);
        Assert.Equal(SellerId, _addedConversation.SellerId);
        Assert.Equal("Mehmet Demir", _addedConversation.SellerDisplayName);
    }

    [Fact]
    public async Task Rejects_unknown_advert()
    {
        Result<Guid> result = await Send(advertId: Guid.NewGuid());

        Assert.True(result.IsFailure);
        Assert.Equal("Advert.NotFound", result.Error.Code);
        await _conversations.DidNotReceiveWithAnyArgs().AddAsync(default!, default);
        await _unitOfWork.DidNotReceiveWithAnyArgs().SaveChangesAsync(default);
    }

    [Fact]
    public async Task Rejects_messaging_own_advert()
    {
        _currentUser.UserId.Returns(SellerId);

        Result<Guid> result = await Send();

        Assert.True(result.IsFailure);
        Assert.Equal("Messaging.SelfMessage", result.Error.Code);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public async Task Rejects_empty_message(string content)
    {
        Result<Guid> result = await Send(content);

        Assert.True(result.IsFailure);
        Assert.Equal("Messaging.EmptyContent", result.Error.Code);
    }

    [Fact]
    public async Task Rejects_message_over_2000_characters()
    {
        Result<Guid> result = await Send(new string('a', 2001));

        Assert.True(result.IsFailure);
        Assert.Equal("Messaging.ContentTooLong", result.Error.Code);
    }

    [Fact]
    public async Task Publishes_event_to_seller_with_buyer_name_not_email()
    {
        await Send();

        await _publish.Received(1).Publish(
            Arg.Is<MessageSentEvent>(e =>
                e.RecipientId == SellerId &&
                e.SenderId == BuyerId &&
                e.SenderName == "Ayşe Yılmaz"),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Reuses_existing_conversation()
    {
        Conversation existing = Conversation.Create(AdvertId, "2018 Fiat Egea", BuyerId, "Ayşe Yılmaz", SellerId, "Mehmet Demir");
        _conversations.GetByParticipantsAndAdvertAsync(BuyerId, SellerId, AdvertId, Arg.Any<CancellationToken>())
            .Returns(existing);

        Result<Guid> result = await Send();

        Assert.Equal(existing.Id, result.Value);
        Assert.Null(_addedConversation);
        Assert.Equal(existing.Id, _addedMessage!.ConversationId);
    }
}
