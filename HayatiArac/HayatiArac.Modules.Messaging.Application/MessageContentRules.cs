using HayatiArac.SharedKernel.Application;

namespace HayatiArac.Modules.Messaging.Application;

internal static class MessageContentRules
{
    // MessageConfiguration'daki HasMaxLength(2000) ile aynı olmalı
    public const int MaxLength = 2000;

    public static Error? Validate(string? content)
    {
        if (string.IsNullOrWhiteSpace(content))
            return Error.Validation("Messaging.EmptyContent", "Mesaj boş olamaz.");

        if (content.Length > MaxLength)
            return Error.Validation("Messaging.ContentTooLong", $"Mesaj en fazla {MaxLength} karakter olabilir.");

        return null;
    }
}
