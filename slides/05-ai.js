window.__pSlidesHandler(
[
  {
    "type": "section",
    "section": "ai",
    "estimatedMin": 0,
    "sectionNumber": "04",
    "title": "Adding AI Capabilities",
    "subtitle": "Integrating local and cloud AI models through Aspire",
  },

  {
    "type": "content",
    "section": "ai",
    "estimatedMin": 5,
    "title": "AI Integrations in Aspire",
    "content": [
      { "type": "grid", "columns": 2, "items": [
        { "emoji": "🦙", "title": "Ollama",                 "desc": "Local LLMs in a container : no API key, no cost, complete privacy" },
        { "emoji": "🤖", "title": "GitHub Models & OpenAI", "desc": "Azure-hosted and OpenAI API via standard clients" },
        { "emoji": "☁️", "title": "Azure AI Foundry",       "desc": "Enterprise Azure AI with full Aspire integration" },
        { "emoji": "🔌", "title": "Microsoft.Extensions.AI", "desc": "Unified IChatClient interface : swap AI backends without code changes" }
      ]},
      { "type": "bullets", "items": [
        { "text": "Aspire hosting packages make adding AI a one-liner", "sub": ["Aspire.Hosting.Ollama, Aspire.Hosting.Azure.CognitiveServices, ..."] }
      ]}
    ],
  },

  {
    "type": "content",
    "section": "ai",
    "estimatedMin": 5,
    "title": "Ollama - Run LLMs Locally",
    "content": [
      { "type": "bullets", "items": [
        { "text": "Runs large language models locally in a container", "sub": ["No API key, no API costs, completely private, works offline"] },
        { "text": "Supports many popular open-source models", "sub": ["Llama 3.2, Mistral, Phi-4, Gemma 3, Qwen, and many more"] },
        { "text": "Compatible with the OpenAI API format", "sub": ["Drop-in replacement in many scenarios"] },
        { "text": "Aspire hosting package manages the container and model download",  "sub": ["dotnet add package Aspire.Hosting.Ollama"] }
      ]},
      { "type": "code", "language": "csharp", "code": "// In AppHost - add Ollama and pull a model automatically\nvar ollama = builder.AddOllama(\"ollama\")\n                    .WithModel(\"llama3.2\");\n\n// Your app gets the endpoint injected automatically\nbuilder.AddProject<Projects.MailApp_Web>()\n       .WithReference(ollama);" }
    ],
  },

  {
    "type": "funny",
    "section": "ai",
    "estimatedMin": 2,
    "title": "A Night to Remember... or Not 🎓",
    "content": [
      { "type": "bullets", "items": [
        { "text": "A student cantus that starts at 8pm...", "sub": ["But the afterparty ends somewhere around breakfast with kebab"] },
        { "text": "Beer bowling gives a whole new meaning to the game...", "sub": ["Gutter balls provide a shot", "Strikes make the whole table drink"] },
        { "text": "Jenever soccer rules become lost over time...", "sub": ["Shot when you kick the ball out the field", "Opposing team drinks when you score", "Falling asleep in the goal becomes a thing"] }
      ]}
    ],
  },

  {
    "type": "funny",
    "section": "ai",
    "estimatedMin": 2,
    "title": "The Morning After...",
    "content": [
      { "type": "bullets", "items": [
        { "text": "An important project email needed to go out that morning" },
        { "text": "But the mind did not cooperate... 🍻" },
        { "text": "Let's make our demo a tool to help with this!" }
      ]}
    ],
  },

  {
    "type": "demo",
    "section": "ai",
    "estimatedMin": 10,
    "title": "Demo: Integrating Ollama with Aspire",
    "subtitle": "Adding a local LLM to our development stack",
    "demoSteps": [
      "AppHost: add Ollama via aspire add, configure model and wire it to the worker",
      "Worker: add OllamaSharp + Microsoft.Agents.AI packages",
      "Worker: inject IChatClient, build an AI agent that rewrites drunk emails professionally",
      "POST a slurred email and watch a polished version arrive in Mailpit 📬"
    ],
  },
]
);
