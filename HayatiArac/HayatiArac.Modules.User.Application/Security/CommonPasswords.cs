namespace HayatiArac.Modules.User.Application.Security;

// Saldırganların ilk denediği, en yaygın şifreler. Password spraying'de (çok hesaba az sayıda
// yaygın şifre denemek) hesap kilidi devreye girmediği için bu şifreler kayıtta hiç kabul edilmez.
// Liste en az 8 karakterlik şifreleri içerir (daha kısaları zaten uzunluk kuralına takılır).
// Kaynak: yaygın sızıntı listelerinin (RockYou, NordPass vb.) başı + Türkiye'ye özgü örnekler.
public static class CommonPasswords
{
    private static readonly HashSet<string> Passwords = new(StringComparer.OrdinalIgnoreCase)
    {
        // Rakam dizileri
        "12345678", "123456789", "1234567890", "12345678910", "0123456789", "87654321",
        "987654321", "9876543210", "11111111", "111111111", "1111111111", "00000000",
        "000000000", "0000000000", "22222222", "88888888", "99999999", "12341234",
        "11223344", "12121212", "123123123", "123321123", "147258369", "123654789",
        "159753456", "741852963", "112233445566", "1q2w3e4r", "1q2w3e4r5t", "1qaz2wsx",
        "q1w2e3r4", "a1b2c3d4", "12qwaszx", "123456789a", "12345678a", "a12345678",

        // Klavye dizileri
        "qwertyui", "qwertyuiop", "qwerty123", "qwerty1234", "qwerty12", "asdfghjk",
        "asdfghjkl", "zxcvbnm1", "zxcvbnm123", "1234qwer", "qwer1234", "asdf1234",
        "abcd1234", "abcdefgh", "abc12345", "abc123456", "aaaaaaaa", "asdasdasd",

        // İngilizce yaygınlar
        "password", "password1", "password12", "password123", "passw0rd", "p@ssw0rd",
        "p@ssword", "iloveyou", "iloveyou1", "sunshine", "princess", "football",
        "baseball", "superman", "starwars", "whatever", "trustno1", "letmein1",
        "welcome1", "welcome123", "admin123", "admin1234", "administrator", "changeme",
        "master123", "computer", "internet", "michael1", "jennifer", "1password",
        "loveyou1", "access14", "mustang1", "shadow12", "dragon12", "monkey123",

        // Türkçe yaygınlar
        "sifre123", "sifre1234", "sifresifre", "parola123", "parola1234", "sifrem123",
        "galatasaray", "fenerbahce", "besiktas", "trabzonspor", "galatasaray1905",
        "fenerbahce1907", "besiktas1903", "trabzonspor1967", "cimbom1905", "ankara06",
        "istanbul", "istanbul34", "turkiye1", "turkiye123", "seniseviyorum", "askim123",
        "canimbenim", "bismillah", "allahim1", "mustafa1", "mehmet123", "ahmet123",
        "hayatiarac", "hayatiarac1", "hayatiarac123",
    };

    public static bool IsCommon(string? password) =>
        password is not null && Passwords.Contains(password.Trim());
}
