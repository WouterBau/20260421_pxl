window.__pSlidesHandler(
[
  {
    "type": "section",
    "section": "aspire",
    "estimatedMin": 0,
    "sectionNumber": "03",
    "title": "Aspire",
    "subtitle": "Developer-first orchestration with observability built in",
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 5,
    "title": "What is Aspire?",
    "content": [
      { "type": "split", "leftFlex": "1.2", "rightStyle": "flex: 2", "alignItems": "flex-start",
        "left": [
          { "type": "bullets", "items": [
            { "text": "Microsoft's framework for building cloud-ready distributed apps", "sub": ["Released with .NET 9, matured in .NET 10"] },
            { "text": "AppHost project: orchestrate all services in code", "sub": ["Type-safe, IntelliSense, no more YAML typos"] },
            { "text": "Runs anything with a Dockerfile or container image", "sub": ["Not .NET-only: Java, Node, Rust, databases, ..., whatever you need"] },
            { "text": "Built-in development dashboard", "sub": ["Logs, distributed traces, metrics; all via OpenTelemetry"] },
            { "text": "Rich ecosystem of integration packages", "sub": ["Redis, RabbitMQ, PostgreSQL, AI models, ..."] },
            { "text": "Part of your solution, version controlled alongside your code", "sub": ["git clone → dotnet run → everything starts"] }
          ]}
        ],
        "right": [
          { "type": "photos", "items": [{ "label": "Aspire Dashboard – Resources view", "src": "assets/aspire-dashboard-resources.png", "alt": "Aspire Dashboard Resources view showing all services and their status" }
          ]}
        ]
      }
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 5,
    "title": "The AppHost Project",
    "content": [
      { "type": "split", "alignItems": "center", "leftFlex": "1", "rightStyle": "flex: 1; width: 50%; max-width: 50%",
        "left": [
          { "type": "bullets", "items": [
            { "text": "A regular .NET app in your solution", "sub": ["dotnet new aspire-apphost"] },
            { "text": "Aspire.Hosting.* integration NuGet packages for well-known services", "sub": ["AddRabbitMQ(), AddRedis(), AddPostgres() : typed, IntelliSense-friendly, no magic strings"] },
            { "text": "AddProject<T>() for .NET apps, AddContainer() for anything else", "sub": ["Any Dockerfile or registry image works"] },
            { "text": "WithReference() wires services together", "sub": ["Connection strings injected automatically, no hardcoded localhost"] },
            { "text": "Connect shared or online services via AddConnectionString()", "sub": ["Ideal for cloud databases, SaaS APIs, or shared staging resources", "Value comes from config / environment variables, never hardcoded"] },
            { "text": "Runs your whole stack during local development", "sub": ["Can also be used to create cloud resource manifest files"] }
          ]}
        ],
        "right": [
          { "type": "code", "style": "max-height: 62vh; width: 100%; font-size: clamp(11px, 1.15vw, 15px)", "code": "var builder = DistributedApplication.CreateBuilder(args);\n\n// Integration packages (Aspire.Hosting.RabbitMQ NuGet)\n// Aspire starts and manages these locally\nvar messaging = builder.AddRabbitMQ(\"messaging\");\n\n// Raw container - any Dockerfile or registry image\nvar mailpit = builder\n    .AddContainer(\"mailpit\", \"axllent/mailpit\")\n    .WithHttpEndpoint(8025, name: \"web\")\n    .WithEndpoint(1025, name: \"smtp\");\n\n// Shared / online service - Aspire does NOT start this\n// Connection string comes from config or env var\nvar cosmos = builder.AddConnectionString(\"cosmosdb\");\n\nbuilder\n    .AddProject<Projects.MailApp_Web>(\"web\")\n    .WithReference(messaging)\n    .WithReference(mailpit)\n    .WithReference(cosmos);\n\nbuilder\n    .AddProject<Projects.MailApp_Worker>(\"worker\")\n    .WithReference(messaging)\n    .WithReference(cosmos);\n\nbuilder.Run();" }
        ]
      }
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 4,
    "title": "The ServiceDefaults Project",
    "content": [
      { "type": "split", "alignItems": "flex-start",
        "left": [
          { "type": "bullets", "items": [
            { "text": "A shared .NET class library added to your solution", "sub": ["dotnet new aspire-servicedefaults -o ServiceDefaults"] },
            { "text": "Referenced by every service in the solution", "sub": ["One place to maintain cross-cutting configuration"] },
            { "text": "One line to opt in per service", "sub": ["builder.AddServiceDefaults() in Program.cs"] },
            { "text": "Configures OpenTelemetry out of the box", "sub": ["Traces, metrics, and logs forwarded to the Aspire Dashboard"] },
            { "text": "Adds health check endpoints", "sub": ["/health and /alive - ready for load balancers and orchestrators"] },
            { "text": "Sets HTTP client resiliency defaults", "sub": ["Retry policies via Microsoft.Extensions.Http.Resilience"] }
          ]}
        ],
        "right": [
          { "type": "code", "code": "// In every service's Program.cs\nvar builder = WebApplication.CreateBuilder(args);\n\n// One line - that's it\nbuilder.AddServiceDefaults();\n\n// ... rest of your setup\nvar app = builder.Build();\n\n// Auto-maps /health and /alive endpoints\napp.MapDefaultEndpoints();\n\napp.Run();" }
        ]
      }
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 4,
    "title": "Client Integration Packages",
    "content": [
      { "type": "split", "alignItems": "flex-start",
        "left": [
          { "type": "bullets", "items": [
            { "text": "Aspire.* NuGet packages for consuming services in your app", "sub": ["Counterpart to the Aspire.Hosting.* packages in the AppHost"] },
            { "text": "Add to the project that needs the dependency", "sub": ["Aspire.RabbitMQ.Client, Aspire.StackExchange.Redis, Aspire.Npgsql, ..."] },
            { "text": "Single line to register and configure via DI", "sub": ["Reads the named connection string injected by the AppHost"] },
            { "text": "Includes built-in health checks, telemetry, and resiliency", "sub": ["Observability wired up automatically - no boilerplate"] },
            { "text": "Resolves the configured client from the DI container as normal", "sub": ["IConnection, IOutputCacheStore, NpgsqlConnection, etc."] }
          ]}
        ],
        "right": [
          { "type": "code", "code": "// NuGet: Aspire.RabbitMQ.Client\nbuilder.AddRabbitMQClient(\"messaging\");\n\n// NuGet: Aspire.StackExchange.Redis\nbuilder.AddRedisOutputCache(\"cache\");\n\n// NuGet: Aspire.Npgsql\nbuilder.AddNpgsqlDataSource(\"db\");\n\n\n// Inject anywhere via DI as usual:\npublic class MyService(\n    IConnection rabbit,\n    NpgsqlDataSource db)\n{\n    // ready to use - connection string\n    // was injected by Aspire AppHost\n}" }
        ]
      }
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 3,
    "title": "The Aspire CLI",
    "content": [
      { "type": "split", "alignItems": "flex-start",
        "left": [
          { "type": "bullets", "items": [
            { "text": "Cross-platform standalone tool - install once, works everywhere", "sub": ["curl -sSL https://aspire.dev/install.sh | bash  (macOS/Linux)", "irm https://aspire.dev/install.ps1 | iex  (Windows)"] },
            { "text": "Scaffold & initialise", "sub": ["aspire new : interactive template picker (aspire-ts-starter, aspire-ts-empty, …)", "aspire init : add Aspire to an existing project (--language typescript)"] },
            { "text": "Run & manage AppHosts", "sub": ["aspire run : starts everything + opens the dashboard (attached)", "aspire start / stop / ps : detached background mode, list running hosts", "aspire wait : block until a resource is healthy (great for CI)"] },
            { "text": "Manage integrations & packages", "sub": ["aspire add <name> : interactive integration picker, no NuGet search needed", "aspire update : keep Aspire packages current", "aspire restore : regenerate the TypeScript SDK after package changes"] },
            { "text": "Publish & deploy", "sub": ["aspire publish : generate Bicep, Docker Compose, or Kubernetes Helm artifacts", "aspire deploy : publish + push to a staging/test environment in one command"] },
            { "text": "Inspect & diagnose", "sub": ["aspire logs / aspire otel : stream logs and OpenTelemetry data from the terminal", "aspire describe : inspect live resources", "aspire doctor : verify your environment", "aspire docs : search the official docs without leaving the terminal"] }
          ]}
        ],
        "right": [
          { "type": "code", "style": "max-height: 62vh; width: 100%; font-size: clamp(11px, 1.15vw, 15px)", "code": "# Install\ncurl -sSL https://aspire.dev/install.sh | bash\n\n# Scaffold a new TypeScript starter\naspire new aspire-ts-starter --name my-app --output ./my-app\ncd my-app\n\n# OR add Aspire to an existing project\naspire init --language typescript\n\n# Add an integration\naspire add redis\n\n# Start everything (opens the dashboard)\naspire run\n\n# Background mode for CI\naspire start\naspire wait api --status healthy\naspire stop\n\n# Generate deployment artifacts\naspire publish\n\n# Search the docs\naspire docs search \"service discovery\"" }
        ]
      }
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 3,
    "title": "Aspire 13.2 (March 2026) introduced TypeScript AppHost",
    "content": [
      { "type": "split", "alignItems": "flex-start",
        "left": [
          { "type": "bullets", "items": [
            { "text": "Same app model, different authoring syntax", "sub": ["Write your AppHost in TypeScript, run it with Node.js", "No .NET SDK required if the AppHost is TypeScript-only"] },
            { "text": "All the same Aspire goodness", "sub": ["Same dashboard, service discovery, health checks, and deployment artifacts"] },
            { "text": "JavaScript-native resource types", "sub": ["addNodeApp(), addViteApp() alongside addRedis(), addPostgres(), …"] },
            { "text": "Mix runtimes in one graph", "sub": ["TypeScript AppHost can manage .NET projects, Node apps, containers, all together"] },
            { "text": "Get started with the Aspire CLI", "sub": ["aspire new aspire-ts-starter", "aspire init --language typescript  (add to existing project)"] }
          ]}
        ],
        "right": [
          { "type": "code", "style": "max-height: 62vh; width: 100%; font-size: clamp(11px, 1.15vw, 15px)", "code": "// C# AppHost\nvar builder = DistributedApplication.CreateBuilder(args);\nvar cache = builder.AddRedis(\"cache\");\nbuilder.AddProject<Projects.Api>(\"api\")\n       .WithReference(cache);\nbuilder.Build().Run();\n\n\n// TypeScript AppHost  (apphost.ts)\nimport { createBuilder } from './.modules/aspire.js';\n\nconst builder = await createBuilder();\n\nconst cache = await builder.addRedis(\"cache\");\n\nconst api = await builder\n    .addNodeApp(\"api\", \"./api\", \"src/index.ts\")\n    .withHttpEndpoint({ env: \"PORT\" })\n    .withReference(cache);\n\nawait builder.build().run();" }
        ]
      }
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 3,
    "title": "Aspire vs Compose",
    "content": [
      { "type": "comparison",
        "left":  { "title": "📄 Compose", "items": [
          "YAML configuration",
          "SDK-agnostic (any language)",
          "Minimal IDE integration",
          "Manual service discovery",
          "No built-in observability"
        ]},
        "right": { "title": "🌟 Aspire", "items": [
          "Code configuration",
          ".NET / TypeScript project, but can run any container",
          "Full IntelliSense & type safety",
          "Service discovery built in",
          "Dashboard: logs, traces, metrics"
        ]}
      }
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 5,
    "title": "Part of Your Git Repository",
    "content": [
      { "type": "bullets", "items": [
        { "text": "AppHost & ServiceDefaults are just projects in your solution", "sub": ["Like any other project - get committed, reviewed, and versioned"] },
        { "text": "git clone  →  run AppHost  →  done!", "sub": ["No README, no tribal knowledge, no surprises"] },
        { "text": "New team member on Monday morning?", "sub": ["Clone the repo, start Aspire, be productive in minutes"] },
        { "text": "CI/CD uses the same environment definition", "sub": ["Consistent setup from local dev to staging"] },
        { "text": "Only real machine dependencies: container runtime + .NET / Node.js", "sub": ["Or run it in a devcontainer, export it as a compose file or host the dashboard container only"] }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 1,
    "title": "Dashboard: Resources",
    "content": [
      { "type": "photos", "items": [
        { "label": "Aspire Dashboard – Resources view", "src": "assets/aspire-dashboard-resources-bigger.png", "alt": "Aspire Dashboard Resources view showing all services and their status", "fit": "contain" }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 1,
    "title": "Dashboard: Console Logs",
    "content": [
      { "type": "photos", "items": [
        { "label": "Aspire Dashboard – Structured Logs", "src": "assets/aspire-dashboard-logs.png", "alt": "Aspire Dashboard Logs view with structured log filtering", "fit": "contain" }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 1,
    "title": "Dashboard:Structured Logs",
    "content": [
      { "type": "photos", "items": [
        { "label": "Aspire Dashboard – Structured Logs", "src": "assets/aspire-dashboard-logs-structured.png", "alt": "Aspire Dashboard Logs view with structured log filtering", "fit": "contain" }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 1,
    "title": "Dashboard: Traces",
    "content": [
      { "type": "photos", "items": [
        { "label": "Aspire Dashboard – Distributed Traces", "src": "assets/aspire-dashboard-traces.png", "alt": "Aspire Dashboard Traces view showing a distributed trace waterfall", "fit": "contain" }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 1,
    "title": "Dashboard: Traces",
    "content": [
      { "type": "photos", "items": [
        { "label": "Aspire Dashboard – Distributed Traces", "src": "assets/aspire-dashboard-traces-detail.png", "alt": "Aspire Dashboard Traces view showing a distributed trace waterfall", "fit": "contain" }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "aspire",
    "estimatedMin": 1,
    "title": "Dashboard: Metrics",
    "content": [
      { "type": "photos", "items": [
        { "label": "Aspire Dashboard – Metrics", "src": "assets/aspire-dashboard-metrics.png", "alt": "Aspire Dashboard Metrics view showing counters and gauges", "fit": "contain" }
      ]}
    ],
  },

  {
    "type": "demo",
    "section": "aspire",
    "estimatedMin": 20,
    "title": "Demo: Building the Full Stack with Aspire",
    "subtitle": "Solution → Worker → API → Aspire → RabbitMQ → MailPit → end-to-end flow",
    "demoSteps": [
      "Scaffold solution with worker + API projects, then aspire init to add the AppHost and ServiceDefaults",
      "Wire both projects in AppHost, aspire run - show traces of API traffic in the dashboard",
      "aspire add rabbitmq - add RabbitMQ client to both projects, add a shared Models library, wire up /send-email endpoint",
      "aspire run - POST an email, watch it flow through RabbitMQ in traces and the management UI",
      "aspire add communitytoolkit-mailpit - wire to worker, implement SMTP relay in Worker.ExecuteAsync",
      "aspire run - full end-to-end: API → RabbitMQ → Worker → MailPit, one distributed trace 📬"
    ],
  }
]
);
