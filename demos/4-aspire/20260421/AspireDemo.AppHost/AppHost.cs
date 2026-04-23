using Projects;

var builder = DistributedApplication.CreateBuilder(args);

var ollama = builder
    .AddOllama("ollama")
    .WithDataVolume(); // Cache model data on disk to speed up subsequent runs
var phi35 = ollama.AddModel("ollama-model", "phi3.5");

var rabbitmq = builder
    .AddRabbitMQ("messaging")
    .WithManagementPlugin();

var mailpit = builder.AddMailPit("mailpit");

builder
    .AddProject<AspireDemo_MailWorker>("worker")
    .WithReference(rabbitmq)
    .WithReference(mailpit)
    .WithReference(phi35)
    .WaitFor(rabbitmq)
    .WaitFor(mailpit)
    .WaitFor(phi35);
    
builder
    .AddProject<AspireDemo_MailApi>("api")
    .WithReference(rabbitmq)
    .WaitFor(rabbitmq);

builder.Build().Run();
