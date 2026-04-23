using AspireDemo.MailWorker;

var builder = Host.CreateApplicationBuilder(args);
builder.Services.AddHostedService<Worker>();

builder.AddOllamaApiClient("ollama-model").AddChatClient();
builder.AddRabbitMQClient(connectionName: "messaging");

var host = builder.Build();
host.Run();
