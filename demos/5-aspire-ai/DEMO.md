Continue working in the already existing demo folder
Working with AI models locally uses a lot of RAM memory (That's why it is so expensive these days!)
![image](podman-ollama-memory.png)
Be sure to configure sufficient memory for your podman machine. Look up the requirements for the model you are about to use and give it some extra headroom to be sure it can run smoothly.

# Add Ollama hosting integration to the AppHost project
```sh
aspire add communitytoolkit-ollama
```
```cs
var ollama = builder
    .AddOllama("ollama")
    .WithDataVolume(); // Cache model data on disk to speed up subsequent runs
var phi35 = ollama.AddModel("ollama-model", "phi3.5");
```
```cs
builder
    .AddProject<AspireDemo_MailWorker>("worker")
    .WithReference(rabbitmq)
    .WithReference(mailpit)
    .WithReference(phi35)
    .WaitFor(rabbitmq)
    .WaitFor(mailpit)
    .WaitFor(phi35);
```

Start Aspire, see how everythings gets downloaded and starts up.
```sh
aspire run
```

Note the pulling from docker repository and the model being downloaded (progress shown in resource name at console logs).

# Add Ollama client integration to the worker project
```sh
dotnet add AspireDemo.MailWorker package CommunityToolkit.Aspire.OllamaSharp
```
```csharp
builder.AddOllamaApiClient("ollama-model").AddChatClient();
```

Add Microsoft Agent Framework
```sh
dotnet add AspireDemo.MailWorker package Microsoft.Agents.AI
```

Alter the worker code to use the chat client as an AI agent.
```cs
public class Worker(
    ILogger<Worker> logger,
    IConfiguration configuration,
    IConnection rabbitMqConnection,
    IChatClient chatClient) : BackgroundService
```

```cs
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
```

Add a new record type to have as a response dto from the AI Agent
```cs
public record RewrittenMailContent(string Subject, string Body);
```

Alter the code to request to rewrite the subject and body of the email and send it
```cs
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
```

Add a HTTP call to the http file
```http
###

POST {{AspireDemo.MailApi_HostAddress}}/send-email
Content-Type: application/json

{
    "to": "recipient@example.com",
    "from": "sender@example.com",
    "subject": "Test Email 2",
    "body": "I fogot to send proect. Sorry, drunk."
}
```
