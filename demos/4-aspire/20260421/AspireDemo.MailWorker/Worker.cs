using System.Net.Mail;
using AspireDemo.Models;
using Microsoft.Extensions.AI;
using RabbitMQ.Client;
using RabbitMQ.Client.Events;

namespace AspireDemo.MailWorker;

public class Worker(
    ILogger<Worker> logger,
    IConfiguration configuration,
    IConnection rabbitMqConnection,
    IChatClient chatClient
) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // Create an AI agent with specific instructions for rewriting emails
        var aiAgent = chatClient.AsAIAgent(instructions: $"""
            You are an agent responsible of making my emails more comprehensive and professional.
            You will get email content that seems like it was written like a drunkard.
            Rewrite and return only the email content in a more comprehensive and professional way, without changing the meaning of the original email.
            Be concise and to the point, but make sure the email is well written and professional.
            Don't add in placeholders for names or recipient names.
            Hide the fact that I am drunk when writing the email, but keep the original meaning and intent of the email intact.
            Use "To whom it may concern" as the greeting for all emails.
            Do not use the word "Dear" anywhere.
            End it with "Best regards" without any names when an ending is missing.
        """);

        // Get the MailPit connection string from configuration
        var mailpitConnectionString = configuration.GetConnectionString("mailpit");
        if (string.IsNullOrEmpty(mailpitConnectionString))
        {
            logger.LogError("MailPit connection string is not configured.");
            return;
        }

        // Parse the MailPit connection string to get the SMTP host and port
        var smptUri = new Uri(mailpitConnectionString.Split('=')[1]);
        var smtpHost = smptUri.Host;
        var smtpPort = smptUri.Port;

        // Create an SMTP client to send emails to MailPit
        using var smtpClient = new SmtpClient(smtpHost, smtpPort);

        // Get the RabbitMQ connection from DI
        using var channel = await rabbitMqConnection.CreateChannelAsync();
        await channel.QueueDeclareAsync(queue: "email_queue", durable: true, exclusive: false, autoDelete: false);

        // Create a consumer to receive messages from the queue
        var consumer = new AsyncEventingBasicConsumer(channel);
        consumer.ReceivedAsync += async (sender, e) =>
        {
            // Deserialize the message body to an EmailMessage object
            var body = e.Body.ToArray();
            var emailMessage = System.Text.Json.JsonSerializer.Deserialize<EmailMessage>(body);
            if (emailMessage != null)
            {
                // Create a chat message for the AI agent with the email content and subject
                var chatMessage = $"""
                    Subject: {emailMessage.Subject}
                    Body: {emailMessage.Body}
                """;

                // Request the AI agent to rewrite the email content in a more professional way
                var rewrittenContentResponse = await aiAgent.RunAsync<RewrittenMailContent>(chatMessage, cancellationToken: stoppingToken);
                var rewrittenContent = rewrittenContentResponse.Result;
                logger.LogInformation("Rewritten subject: {Subject}", rewrittenContent.Subject);
                logger.LogInformation("Rewritten body: {Body}", rewrittenContent.Body);
                
                // Create a new email message with the rewritten content and send it using the SMTP client
                var rewrittenEmailMessage = new EmailMessage(emailMessage.From, emailMessage.To, rewrittenContent.Subject, rewrittenContent.Body);
                var mailMessage = new MailMessage(rewrittenEmailMessage.From, rewrittenEmailMessage.To, rewrittenEmailMessage.Subject, rewrittenEmailMessage.Body);
                await smtpClient.SendMailAsync(mailMessage);
                logger.LogInformation("Sent email to {To}", rewrittenEmailMessage.To);
            }
            else
            {
                logger.LogWarning("Received invalid email message.");
            }

            // Acknowledge the message so it's removed from the queue
            await channel.BasicAckAsync(e.DeliveryTag, multiple: false);
        };

        // Start consuming messages from the queue
        await channel.BasicConsumeAsync(queue: "email_queue", autoAck: false, consumer: consumer, cancellationToken: stoppingToken);
        logger.LogInformation("Worker started and waiting for messages.");
        
        // Keep the worker running until cancellation is requested
        while (!stoppingToken.IsCancellationRequested)
        {
            logger.LogInformation("Worker is running at: {time}, waiting for messages...", DateTimeOffset.Now);
            await Task.Delay(5000, stoppingToken);
        }
    }
}

public record RewrittenMailContent(string Subject, string Body);