# Demo: Containers

## Steps

1. **Start Mailpit** - spin up a local email server with a single command
   ```bash
   podman run -d -p 8025:8025 -p 1025:1025 axllent/mailpit
   ```

2. **Open the Mailpit web UI** - browse to http://localhost:8025

3. **Show the .NET app** - open `MailSender/Program.cs`, point out the SMTP config (`localhost`, port `1025`)

4. **Run the app** - send a test email
   ```bash
   dotnet run --project MailSender
   ```

5. **Watch it arrive** - switch to the browser and show the email landing in Mailpit in real time ✉️
