# Demo 2 - Docker Compose

This demo extends the previous mailpit demo by adding RabbitMQ and a .NET 10 worker that consumes messages from a queue and forwards them as emails.

## Services

| Service | URL |
|---|---|
| Mailpit web UI | http://localhost:8025 |
| RabbitMQ management UI | http://127.0.0.1:15672/ (guest/guest) |

## Start everything

```bash
podman compose up --build
```

## Send a test message

Publish a message to the `mail-queue` queue via the RabbitMQ management UI.

The worker picks up the message and sends the email to Mailpit. Check the inbox at http://localhost:8025.

## Message format

Messages must be JSON with the following fields:

```json
{
  "to": "recipient@example.com",
  "subject": "Your subject",
  "body": "Email body text",
  "from": "optional@example.com"
}
```

The `from` field is optional and defaults to `worker@example.com`.

## Stop

```bash
podman compose down
```
