namespace HayatiArac.Modules.Messaging.Application.DTOs;

/// <summary>
/// İlan başlığı, satıcı ve satıcı adı istemciden alınmaz; sunucu AdvertId üzerinden kendisi bulur.
/// </summary>
public sealed record StartConversationDto(
    Guid AdvertId,
    string InitialMessage
);
