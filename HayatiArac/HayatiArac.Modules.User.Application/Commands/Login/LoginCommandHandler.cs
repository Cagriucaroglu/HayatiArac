using HayatiArac.Modules.User.Application.DTOs;
using HayatiArac.Modules.User.Application.Interfaces;
using HayatiArac.SharedKernel.Application;
using MediatR;

namespace HayatiArac.Modules.User.Application.Commands.Login;

public sealed class LoginCommandHandler : IRequestHandler<LoginCommand, Result<LoginResponse>>
{
    // Var olmayan kullanıcı, yanlış şifre ve kilitli hesap için TEK ve aynı yanıt.
    // "Hesap kilitlendi" demek, kilitlenebilen (yani var olan) bir hesap olduğunu sızdırırdı.
    private static readonly Error InvalidCredentials =
        Error.Validation("Auth.InvalidCredentials",
            "E-posta/kullanıcı adı veya şifre hatalı. Çok sayıda hatalı denemeden sonra giriş geçici olarak engellenir.");

    // Var olmayan kullanıcıda karşılaştırılacak, rastgele bir şifrenin hash'i (ilk ihtiyaçta bir kez üretilir).
    private static string? _dummyPasswordHash;

    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenService _jwtTokenService;

    public LoginCommandHandler(
        IUserRepository userRepository,
        IPasswordHasher passwordHasher,
        IJwtTokenService jwtTokenService)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _jwtTokenService = jwtTokenService;
    }

    public async Task<Result<LoginResponse>> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        // Try to find user by email first, then by username
        var user = await _userRepository.GetByEmailAsync(request.EmailOrUsername, cancellationToken);

        if (user == null)
        {
            user = await _userRepository.GetByUsernameAsync(request.EmailOrUsername, cancellationToken);
        }

        if (user == null)
        {
            // Zamanlama farkından hesap varlığı anlaşılmasın diye yine de bir hash doğrulaması yapılır.
            _dummyPasswordHash ??= _passwordHasher.HashPassword(Guid.NewGuid().ToString());
            _passwordHasher.VerifyPassword(request.Password, _dummyPasswordHash);
            return Result.Failure<LoginResponse>(InvalidCredentials);
        }

        // Kilitliyken şifre doğru olsa bile giriş yapılmaz (brute-force'u durdurur).
        // Hash yine de hesaplanır ama sonucu kullanılmaz: kilitli yanıt diğer hatalardan
        // daha hızlı dönerse, süre farkından hesabın var olduğu anlaşılırdı.
        if (user.IsLockedOut())
        {
            _passwordHasher.VerifyPassword(request.Password, user.PasswordHash);
            return Result.Failure<LoginResponse>(InvalidCredentials);
        }

        // Verify password
        var isPasswordValid = _passwordHasher.VerifyPassword(request.Password, user.PasswordHash);

        if (!isPasswordValid)
        {
            // Increment failed login attempts
            user.IncrementFailedLogin();

            // Lock account after 5 failed attempts for 15 minutes
            if (user.FailedLoginAttempts >= 5)
            {
                user.LockAccount(15);
                await _userRepository.UpdateAsync(user, cancellationToken);
                return Result.Failure<LoginResponse>(InvalidCredentials);
            }

            await _userRepository.UpdateAsync(user, cancellationToken);
            return Result.Failure<LoginResponse>(InvalidCredentials);
        }

        // Hesap durumu bilgisi sadece şifre doğruysa verilir; aksi halde hesabın varlığı sızardı.
        // Şifreyi bilen hesap sahibine, doğrulamaya kaldığı yerden devam edebilmesi için userId ve
        // hangi kanalların doğrulandığı bilgisi verilir.
        if (!user.IsFullyVerified)
            return Result.Failure<LoginResponse>(
                Error.Validation("Auth.AccountNotVerified", "Hesabiniz dogrulanmamis. Lutfen e-posta ve telefon dogrulamasini tamamlayiniz.")
                    .WithMetadata("userId", user.Id)
                    .WithMetadata("email", user.Email)
                    .WithMetadata("emailVerified", user.IsEmailVerified)
                    .WithMetadata("phoneVerified", user.IsPhoneVerified));

        if (!user.IsActive)
            return Result.Failure<LoginResponse>(Error.Validation("Auth.AccountInactive", "Hesabiniz aktif degil."));

        // Successful login - reset failed attempts and update last login
        user.UpdateLastLogin();
        await _userRepository.UpdateAsync(user, cancellationToken);

        // Generate JWT tokens
        var tokens = await _jwtTokenService.GenerateTokensAsync(user, request.IpAddress, cancellationToken);

        return Result.Success(new LoginResponse(
            user.Id,
            user.UserName,
            user.Email,
            user.Role.ToString(),
            tokens.AccessToken,
            tokens.RefreshToken,
            tokens.AccessTokenExpiresAt,
            tokens.RefreshTokenExpiresAt));
    }
}
