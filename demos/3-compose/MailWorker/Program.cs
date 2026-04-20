using System.Net;
using System.Net.Mail;
using System.Text;
using System.Text.Json;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

var rabbitHost = Environment.GetEnvironmentVariable("RABBITMQ_HOST") ?? "localhost";
var rabbitUser = Environment.GetEnvironmentVariable("RABBITMQ_USER") ?? "guest";
var rabbitPass = Environment.GetEnvironmentVariable("RABBITMQ_PASS") ?? "guest";
var smtpHost = Environment.GetEnvironmentVariable("SMTP_HOST") ?? "localhost";
var smtpPort = int.Parse(Environment.GetEnvironmentVariable("SMTP_PORT") ?? "1025");
var queueName = Environment.GetEnvironmentVariable("QUEUE_NAME") ?? "mail-queue";

var cts = new CancellationTokenSource();
Console.CancelKeyPress += (_, e) =>
{
    e.Cancel = true;
    cts.Cancel();
};

Console.WriteLine($"Connecting to RabbitMQ at {rabbitHost}...");

var factory = new ConnectionFactory { HostName = rabbitHost, UserName = rabbitUser, Password = rabbitPass };

IConnection? connection = null;
while (connection == null)
{
    try
    {
        connection = await factory.CreateConnectionAsync(cts.Token);
        Console.WriteLine("Connected to RabbitMQ.");
    }
    catch (OperationCanceledException)
    {
        return;
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Connection failed: {ex.Message}. Retrying in 5 seconds...");
        await Task.Delay(5000, cts.Token);
    }
}

await using var channel = await connection.CreateChannelAsync(cancellationToken: cts.Token);

await channel.QueueDeclareAsync(
    queue: queueName,
    durable: true,
    exclusive: false,
    autoDelete: false,
    cancellationToken: cts.Token);

var consumer = new AsyncEventingBasicConsumer(channel);
consumer.ReceivedAsync += async (_, ea) =>
{
    var json = Encoding.UTF8.GetString(ea.Body.ToArray());
    Console.WriteLine($"Received message: {json}");

    try
    {
        var mail = JsonSerializer.Deserialize<MailDto>(json, JsonSerializerOptions.Web)
            ?? throw new InvalidOperationException("Failed to deserialize message.");

        using var smtp = new SmtpClient(smtpHost, smtpPort)
        {
            EnableSsl = false,
            Credentials = CredentialCache.DefaultNetworkCredentials
        };

        using var email = new MailMessage(
            mail.From ?? "worker@example.com",
            mail.To,
            mail.Subject,
            mail.Body);

        await smtp.SendMailAsync(email);
        Console.WriteLine($"Email sent to {mail.To}");

        await channel.BasicAckAsync(ea.DeliveryTag, multiple: false);
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Error processing message: {ex.Message}");
        await channel.BasicNackAsync(ea.DeliveryTag, multiple: false, requeue: false);
    }
};

await channel.BasicConsumeAsync(queue: queueName, autoAck: false, consumer: consumer);

Console.WriteLine($"Waiting for messages on '{queueName}'. Press Ctrl+C to stop.");

try
{
    await Task.Delay(Timeout.Infinite, cts.Token);
}
catch (OperationCanceledException) { }

Console.WriteLine("Shutting down...");

record MailDto(string To, string Subject, string Body, string? From = null);
