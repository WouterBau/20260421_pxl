window.__pSlidesHandler(
[
  {
    "type": "section",
    "section": "containers",
    "estimatedMin": 0,
    "sectionNumber": "01",
    "title": "Containers",
    "subtitle": "Ship your app in a box so it works on everyone's machine",
  },

  {
    "type": "content",
    "section": "containers",
    "estimatedMin": 1,
    "title": "\"It Works on My Machine\"",
    "content": [
      { "type": "big-text", "text": "A story older than Git itself..." }
    ],
  },

  {
    "type": "content",
    "section": "containers",
    "estimatedMin": 2,
    "title": "The Runtime Roulette",
    "content": [
      { "type": "bullets", "items": [
        { "text": "\"But I have Node 18, you have Node 20...\"", "sub": ["Subtle syntax differences, deprecated APIs, changed defaults"] },
        { "text": "Same code. Different behavior. No obvious error.", "sub": ["You spend hours debugging before checking node --version"] },
      ]}
    ],
  },

  {
    "type": "content",
    "section": "containers",
    "estimatedMin": 2,
    "title": "The Wrong Database",
    "content": [
      { "type": "bullets", "items": [
        { "text": "\"It worked when I tested it!\"; on Postgres 14, production runs 15", "sub": ["Query planner changes, new reserved keywords, JSON behavior tweaks"] },
        { "text": "Or worse: everyone has a different version installed globally", "sub": ["Alice: MySQL 8.0. Bob: MySQL 5.7. Charlie: MariaDB (not even MySQL!)"] },
        { "text": "Database version is often invisible until something very wrong happens" }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "containers",
    "estimatedMin": 2,
    "title": "The 3-Page README",
    "content": [
      { "type": "bullets", "items": [
        { "text": "Step 1: Install these 7 tools. Step 2: Pray.", "sub": ["Half the steps are outdated. The other half assume prior knowledge."] },
        { "text": "\"Install the correct version of X!\" But which version is correct?", "sub": ["Nobody updated the README when they upgraded 6 months ago"] },
        { "text": "README-driven setup is a maintenance nightmare", "sub": ["The codebase moves. The README doesn't."] }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "containers",
    "estimatedMin": 2,
    "title": "The 2-Day Onboarding",
    "content": [
      { "type": "bullets", "items": [
        { "text": "New developer joins the team on Monday", "sub": ["By Tuesday afternoon they're still not running the app locally"] },
        { "text": "Senior dev spends half a day sitting next to them", "sub": ["\"Oh, you need to set that env var... and install that CLI... and...\""] },
        { "text": "Institutional knowledge that lives nowhere but in people's heads",
          "sub": ["When that senior dev leaves, so does the knowledge"] }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "containers",
    "estimatedMin": 2,
    "title": "\"Works in CI, Not Locally\"",
    "content": [
      { "type": "bullets", "items": [
        { "text": "Your tests pass locally. The pipeline is red. Every time.", "sub": ["CI uses Linux. You develop on Mac. That slash vs backslash path issue..."] },
        { "text": "Or the reverse: green pipeline, broken local development", "sub": ["CI has an env var set. You don't. The failure is silent."] },
        { "text": "Environment drift: the gap between where you build and where you run", "sub": ["The more environments differ, the more surprises you get at deployment"] }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "containers",
    "estimatedMin": 2,
    "title": "Sound Familiar?",
    "content": [
      { "type": "big-text", "text": "Have you ever experienced something like this?" }
    ],
  },

  {
    "type": "content",
    "section": "containers",
    "estimatedMin": 5,
    "title": "What Are Containers?",
    "content": [
      { "type": "split", "leftFlex": "0 0 50%", "alignItems": "center",
        "left": [
          { "type": "bullets", "items": [
            { "text": "A package containing your app AND all its dependencies", "sub": ["Runtime, libraries, config all bundled together"] },
            { "text": "Isolated from the host machine", "sub": ["No conflicts with other apps or system libraries"] },
            { "text": "Built from a Dockerfile: a versioned recipe", "sub": ["Declarative, reproducible, lives in your Git repo"] },
            { "text": "Based on Linux namespaces & cgroups (not new technology!)", "sub": ["Docker made it developer-friendly in 2013"] },
            { "text": "Same container, same behavior, everywhere", "sub": ["Laptop, CI/CD pipeline, staging, production"] },
            { "text": "Stored and shared via container registries", "sub": ["Docker Hub, GitHub Container Registry, Azure Container Registry..."] }
          ]}
        ],
        "right": [
          { "type": "layer-diagram", "layers": [
            { "label": "Your Application", "sub": "the code you write", "group": "container" },
            { "label": "Runtime", "sub": ".NET / Node.js / Python / ...", "group": "container" },
            { "label": "OS Libraries & Dependencies", "sub": "libc, openssl, zlib...", "group": "container" },
            { "label": "Container Engine", "sub": "Docker / containerd", "group": "host" },
            { "label": "Host OS Kernel", "sub": "Linux", "group": "host" }
          ]}
        ]
      }
    ],
  },

  {
    "type": "content",
    "section": "containers",
    "estimatedMin": 5,
    "title": "Anatomy of a Dockerfile",
    "content": [
      { "type": "split", "leftFlex": "0 0 45%", "alignItems": "start",
        "left": [
          { "type": "bullets", "items": [
            { "text": "FROM : pick your base image", "sub": ["The starting point: OS + runtime. e.g. mcr.microsoft.com/dotnet/aspnet:10.0"] },
            { "text": "WORKDIR : set the working directory", "sub": ["All following commands run from here inside the container"] },
            { "text": "COPY : bring your files in", "sub": ["Copy source code, config, or build output into the image"] },
            { "text": "RUN : execute commands at build time", "sub": ["Install packages, restore dependencies, build your app"] },
            { "text": "EXPOSE : document the port", "sub": ["Tells readers (and tools) which port the app listens on"] },
            { "text": "ENTRYPOINT / CMD : define the start command", "sub": ["What runs when the container starts: dotnet MyApp.dll"] }
          ]}
        ],
        "right": [
          { "type": "code", "language": "dockerfile", "code": "# --- Build stage ---\nFROM mcr.microsoft.com/dotnet/sdk:10.0 AS build\nWORKDIR /src\n\nCOPY MyApp.csproj .\nRUN dotnet restore\n\nCOPY . .\nRUN dotnet publish -c Release -o /app/publish\n\n# --- Runtime stage ---\nFROM mcr.microsoft.com/dotnet/aspnet:10.0\nWORKDIR /app\n\nCOPY --from=build /app/publish .\n\nEXPOSE 8080\nENTRYPOINT [\"dotnet\", \"MyApp.dll\"]" }
        ]
      }
    ],
  },

  {
    "type": "content",
    "section": "containers",
    "estimatedMin": 5,
    "title": "Getting Started Locally",
    "content": [
      { "type": "grid", "columns": 2, "items": [
        { "emoji": "<img src='assets/Podman.svg' style='height:2em;vertical-align:middle'>", "title": "Podman Desktop", "desc": "Open-source, rootless, free for commercial use. podman.io" },
        { "emoji": "<img src='assets/docker-mark-ocean-blue.svg' style='height:2em;vertical-align:middle'>", "title": "Docker Desktop", "desc": "Most popular alternative. Free for personal & education use. docker.com" }
      ]},
      { "type": "bullets", "items": [
        { "text": "Both implement the OCI standard - commands are compatible" },
        { "text": "We'll use Podman in this session" },
        { "text": "Docker Desktop requires a paid license for commercial use; Podman Desktop is always free" }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "containers",
    "estimatedMin": 5,
    "title": "Containers for Your Tools Too!",
    "content": [
      { "type": "bullets", "items": [
        { "text": "Not just for your application! Any service can run as a container", "sub": [
          "Databases: PostgreSQL, MySQL, MongoDB, SQLite...",
          "Caches & brokers: Redis, RabbitMQ, Kafka...",
          "Dev tools: Mailpit, Adminer, pgAdmin...",
          "Cloud emulators: Azurite (Azure), LocalStack (AWS)..."
        ]},
        { "text": "No more installing services on your own machine", "sub": ["Start the container, use it, stop it, delete it"] },
        { "text": "Each project can use its own version independently" }
      ]},
      { "type": "code", "language": "bash", "code": "# Start PostgreSQL 16\npodman run -d -e POSTGRES_PASSWORD=secret -p 5432:5432 postgres:16\n\n# Start Redis (Alpine - tiny!)\npodman run -d -p 6379:6379 redis:alpine\n\n# Start Mailpit (local email testing with web UI)\npodman run -d -p 8025:8025 -p 1025:1025 axllent/mailpit" }
    ],
  },

  {
    "type": "demo",
    "section": "containers",
    "estimatedMin": 12,
    "title": "Demo: Mailpit",
    "subtitle": "Spinning up a local email testing server with one command",
    "demoSteps": [
      "podman run -d -p 8025:8025 -p 1025:1025 axllent/mailpit",
      "Open the Mailpit web UI http://localhost:8025",
      "In our .NET app, configure SMTP → host: localhost, port: 1025",
      "Trigger a test email from the application",
      "Watch it arrive in real-time in the Mailpit UI ✉️"
    ],
  }
]
);
