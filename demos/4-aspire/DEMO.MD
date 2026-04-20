# Create .NET Solution
```sh
dotnet new sln -n AspireDemo
```

# Create worker project
```sh
dotnet new worker -n AspireDemo.MailWorker
dotnet sln add AspireDemo.MailWorker
```

# Create Web API Project
```sh
dotnet new webapi -n AspireDemo.MailApi
dotnet sln add AspireDemo.MailApi
```

# Add Aspire
```sh
aspire init
```
- Select to use C# for the AppHost
- Select to add a reference to both projects from the AppHost project
- Select to add ServiceDefaults to api project
- Ignore the rest, out of scope for this session

# Add ServiceDefaults code to the API project
```csharp
builder.AddServiceDefaults();
```
```cs
app.MapDefaultEndpoints();
```

# Add projects to startup in the AppHost
```csharp
builder.AddProject<AspireDemo_MailWorker>("worker");
builder.AddProject<AspireDemo_MailApi>("api");
```
Run Aspire to verify it works:
```sh
aspire run
```
Show in traces how the API is hit by requests

## Add RabbitMQ to Aspire
```sh
aspire add rabbitmq
```

Add code to configure in AppHost:
```csharp
var rabbitmq = builder
    .AddRabbitMQ("messaging")
    .WithManagementPlugin();

builder
    .AddProject<AspireDemo_MailWorker>("worker")
    .WithReference(rabbitmq)
    .WaitFor(rabbitmq);
builder
    .AddProject<AspireDemo_MailApi>("api")
    .WithReference(rabbitmq)
    .WaitFor(rabbitmq);
```

Add code for client integration in the projects:
```sh
dotnet add AspireDemo.MailWorker package Aspire.RabbitMQ.Client
dotnet add AspireDemo.MailApi package Aspire.RabbitMQ.Client
```
```csharp
builder.AddRabbitMQClient(connectionName: "messaging");
```

# Add a class library for share DTO models
```sh
dotnet new classlib -n AspireDemo.Models
dotnet sln add AspireDemo.Models
```
Add reference to the new class library from both projects:
```sh
dotnet add AspireDemo.MailWorker reference AspireDemo.Models
dotnet add AspireDemo.MailApi reference AspireDemo.Models
```
Add a sample model class to the new library with properties for the email message:
```csharp
namespace AspireDemo.Models;
public record EmailMessage(string To, string From, string Subject, string Body);
```

# Update the API project to publish messages to RabbitMQ
Add a new API endpoint to the controller:
```csharp
app.MapPost("/send-email", async (EmailMessage request, IConnection rabbitMqConnection) =>
{
    using var channel = await rabbitMqConnection.CreateChannelAsync();
    await channel.QueueDeclareAsync(queue: "email_queue", durable: true, exclusive: false, autoDelete: false);
    var body = System.Text.Json.JsonSerializer.SerializeToUtf8Bytes(request);
    await channel.BasicPublishAsync(exchange: "", routingKey: "email_queue", body: body);
    return Results.Ok();
});
```
Add a REST POST call to the http file to test the new endpoint:
```http
POST {{AspireDemo.MailApi_HostAddress}}/send-email
Content-Type: application/json

{
    "to": "recipient@example.com",
    "from": "sender@example.com",
    "subject": "Test Email",
    "body": "This is a test email."
}

###
```
Start Aspire and show how the message is published to RabbitMQ in the traces and in the RabbitMQ UI.
```sh
aspire run
```

# Add MailPit to Aspire
```sh
aspire add communitytoolkit-mailpit
```

Add MailPit to the Aspire AppHost code
```csharp
var mailpit = builder.AddMailPit("mailpit");
```

```cs
builder
    .AddProject<AspireDemo_MailWorker>("worker")
    .WithReference(rabbitmq)
    .WithReference(mailpit)
    .WaitFor(rabbitmq)
    .WaitFor(mailpit);
```

Start Aspire and show how MailPit is running and accessible (+ unusual connectionstring):
```sh
aspire run
```

# Update the worker project to consume messages from RabbitMQ and send them to MailPit
```csharp
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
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
                // Send the email using the SMTP client
                var mailMessage = new MailMessage(emailMessage.From, emailMessage.To, emailMessage.Subject, emailMessage.Body);
                await smtpClient.SendMailAsync(mailMessage);
                logger.LogInformation("Sent email to {to}", emailMessage.To);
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
```