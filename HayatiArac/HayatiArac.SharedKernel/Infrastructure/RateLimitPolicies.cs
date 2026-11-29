namespace HayatiArac.SharedKernel.Infrastructure;

public static class RateLimitPolicies
{
    // Login, register, refresh gibi kimlik doğrulama uçları.
    public const string Auth = "auth";

    // OTP kodu doğrulama uçları (verify-email, verify-phone).
    // Kod başına yanlış deneme sınırı ayrıca RedisOtpService'te (5 yanlışta kod silinir).
    public const string OtpVerify = "otp-verify";

    // OTP kodu yeniden gönderim uçları (resend-email-otp, resend-phone-otp).
    // E-posta/SMS maliyeti ve spam riski nedeniyle daha sıkı ve uzun pencereli.
    // Kullanıcı başına 1/dk sınırı ayrıca handler'larda.
    public const string OtpResend = "otp-resend";
}
