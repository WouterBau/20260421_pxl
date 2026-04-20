using System.Net;
using System.Net.Mail;

var from = "sender@example.com";
var to = "recipient@example.com";
var subject = "Hello from .NET 10!";
var body = "This email was sent from a .NET 10 console app via a local SMTP server.";

using var client = new SmtpClient("localhost", 1025)
{
    EnableSsl = false,
    Credentials = CredentialCache.DefaultNetworkCredentials
};

using var message = new MailMessage(from, to, subject, body);

await client.SendMailAsync(message);

Console.WriteLine($"Email sent to {to}");
