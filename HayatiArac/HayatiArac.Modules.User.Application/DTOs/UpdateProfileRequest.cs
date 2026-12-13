namespace HayatiArac.Modules.User.Application.DTOs;

public sealed record UpdateProfileRequest(
    string FirstName,
    string LastName,
    string? City,
    string? District,
    string? Bio
);
