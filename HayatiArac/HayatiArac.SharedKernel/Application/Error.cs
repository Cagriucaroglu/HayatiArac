namespace HayatiArac.SharedKernel.Application;

public sealed record Error
{
    public static readonly Error None = new(string.Empty, string.Empty, ErrorType.Failure);
    public static readonly Error NullValue = new("Error.NullValue", "Null value was provided", ErrorType.Failure);

    private Error(string code, string description, ErrorType type)
    {
        Code = code;
        Description = description;
        Type = type;
    }

    public string Code { get; }
    public string Description { get; }
    public string Message => Description; // Alias for endpoint compatibility
    public ErrorType Type { get; }

    // İstemciye ProblemDetails "extensions" olarak giden ek bilgiler (ör. doğrulanmamış hesabın userId'si).
    public IReadOnlyDictionary<string, object?> Metadata { get; private init; } =
        System.Collections.ObjectModel.ReadOnlyDictionary<string, object?>.Empty;

    public Error WithMetadata(string key, object? value) =>
        this with { Metadata = new Dictionary<string, object?>(Metadata) { [key] = value } };

    public static Error Failure(string code, string description) =>
        new(code, description, ErrorType.Failure);

    public static Error Validation(string code, string description) =>
        new(code, description, ErrorType.Validation);

    public static Error Problem(string code, string description) =>
        new(code, description, ErrorType.Problem);

    public static Error NotFound(string code, string description) =>
        new(code, description, ErrorType.NotFound);

    public static Error Conflict(string code, string description) =>
        new(code, description, ErrorType.Conflict);

    public static Error Unauthorized(string code, string description) =>
        new(code, description, ErrorType.Unauthorized);

    public static Error Forbidden(string code, string description) =>
        new(code, description, ErrorType.Forbidden);
}

public enum ErrorType
{
    Failure = 0,
    Validation = 1,
    Problem = 2,
    NotFound = 3,
    Conflict = 4,
    Unauthorized = 5,
    Forbidden = 6
}
