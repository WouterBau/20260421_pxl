window.__pSlidesHandler(
[
  {
    "type": "section",
    "section": "compose",
    "estimatedMin": 0,
    "sectionNumber": "02",
    "title": "Compose",
    "subtitle": "One YAML file to spin up your entire stack",
  },

  {
    "type": "content",
    "section": "compose",
    "estimatedMin": 3,
    "title": "The Problem: Multiple Containers",
    "content": [
      { "type": "bullets", "items": [
        { "text": "Real apps need more than one container", "sub": ["App + Database + Cache + Message broker + Email testing..."] },
        { "text": "Running each with podman run is tedious", "sub": ["Multiple commands, flags, port numbers to remember"] },
        { "text": "How do containers find and talk to each other?", "sub": ["Manual networking configuration on every machine"] },
        { "text": "After a restart? Start from scratch...", "sub": ["Volumes, networks, env vars, ..."] },
        { "text": "How does a new team member know what to run?", "sub": ["README? Hope they follow every step correctly?"] }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "compose",
    "estimatedMin": 5,
    "title": "What is Compose?",
    "content": [
      { "type": "bullets", "items": [
        { "text": "A tool for defining and running multi-container applications", "sub": ["All services defined in a single compose.yaml file"] },
        { "text": "The file lives in your Git repository", "sub": ["Local infrastructure as code: versioned, reviewed, shared"] },
        { "text": "One command to start and stop the whole stack", "sub": ["podman compose up  /  podman compose down"] },
        { "text": "Automatic networking between services", "sub": ["Containers talk to each other by service name"] },
        { "text": "Supports volumes for persistent data across restarts" }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "compose",
    "estimatedMin": 3,
    "title": "Compose vs Kubernetes",
    "content": [
      { "type": "comparison",
        "left":  { "title": "📄 Compose", "items": [
          "Local development & testing",
          "Simple YAML configuration",
          "Single machine or server",
          "Small to medium deployments",
          "Quick setup, easy to understand",
          "Great for local development ✅"
        ]},
        "right": { "title": "☸️ Kubernetes", "items": [
          "Production at scale",
          "Complex but highly powerful",
          "Cluster of many machines",
          "Large distributed systems",
          "Steep learning curve",
          "When things get serious 🏢"
        ]}
      }
    ],
  },

  {
    "type": "content",
    "section": "compose",
    "estimatedMin": 5,
    "title": "Anatomy of compose.yaml",
    "content": [
      { "type": "code", "language": "yaml", "code": "services:\n  app:\n    build: .                      # Build from Dockerfile in current dir\n    ports:\n      - \"8080:8080\"               # host:container port\n    environment:\n      - DB_HOST=db                # Use service NAME as hostname!\n      - SMTP_HOST=mailpit\n    depends_on: [db, mailpit]\n\n  db:\n    image: postgres:16            # Official image from Docker Hub\n    environment:\n      POSTGRES_PASSWORD: secret\n    volumes:\n      - db-data:/var/lib/postgresql/data   # Persist data!\n\n  mailpit:\n    image: axllent/mailpit\n    ports:\n      - \"8025:8025\"               # Web UI\n      - \"1025:1025\"               # SMTP\n\nvolumes:\n  db-data:                        # Named volume - survives restarts" }
    ],
  },

  {
    "type": "demo",
    "section": "compose",
    "estimatedMin": 24,
    "title": "Demo: Compose with Mailpit + RabbitMQ",
    "subtitle": "Building and running a real multi-service stack together",
    "demoSteps": [
      "Dissect a compose.yaml together: application + mailpit + rabbitmq service entries",
      "podman compose up : watch both services start",
      "Show RabbitMQ Management UI at 127.0.0.1:15672",
      "Publish a message to the queue via the UI",
      "Worker service consumes the message and sends mail via SMTP",
      "Mail arrives in Mailpit - the whole flow end to end! 🎉"
    ],
  }
]
);
