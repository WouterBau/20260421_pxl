Thank you for attending the session!

I enjoyed sharing my experiences with you, getting to know you and what you're already being taught at school!
It's great to see you're already having classes on Docker, compose and other topics of it in the future.

I hope you have enjoyed it as well. If you have any questions, feel free to reach out through issues on this repo or other means. :mailbox:

I've collected some more useful information for you based on what we talked about during the session. Get in touch if you have a question or are looking for more links on a subject we touched upon.

# Links on topics we discussed
## Backend for Frontend (BFF) pattern
- [Microsoft Azure Architecture Center: Backends for Frontends](https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends)
- [Backend for Frontend (BFF) pattern](https://samnewman.io/patterns/architectural/bff/)

## Using message brokers
- [RabbitMQ](https://www.rabbitmq.com/)
- [Message Brokers in System Design](https://www.geeksforgeeks.org/system-design/what-are-message-brokers-in-system-design/)
- [Publisher-Subscriber Pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber)
- [Queue-Based Load Leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)

## Other interestig links
- [What is a CDN?](https://www.cloudflare.com/learning/cdn/what-is-a-cdn/)
- [DDoS Mitigation](https://en.wikipedia.org/wiki/DDoS_mitigation)
- [Refactoring Guru, interesting website on Refactoring and Design Patterns](https://refactoring.guru/)

# What was going on during the live demos?
## RabbitMQ not starting during the Compose demo
RabbitMQ did not want to start up through compose during our live demo in a fresh new repo.
But through the compose file from my previous preparation repo, it did work fine to show it during the session.

RabbitMQ did not want to start up because it was trying to read a specific file which it had no access to:
```
rabbitmq   | 2026-04-21 08:15:35.998317+00:00 [error] <0.153.0> Error when reading /var/lib/rabbitmq/.erlang.cookie: eacces
rabbitmq   | 2026-04-21 08:15:36.015074+00:00 [error] <0.153.0>   crasher:
rabbitmq   | 2026-04-21 08:15:36.015074+00:00 [error] <0.153.0>     initial call: auth:init/1
rabbitmq   | 2026-04-21 08:15:36.015074+00:00 [error] <0.153.0>     pid: <0.153.0>
rabbitmq   | 2026-04-21 08:15:36.015074+00:00 [error] <0.153.0>     registered_name: []
rabbitmq   | 2026-04-21 08:15:36.015074+00:00 [error] <0.153.0>     exception error: "Error when reading /var/lib/rabbitmq/.erlang.cookie: eacces"
```
I had seen this same issue before while preparing the demos.

Now I've just started the compose environment from this repo again to figure out what was going on, and it started up just fine without any issues.

### What is erlang.cookie?
The erlang cookie file is used for authentication between nodes in a RabbitMQ cluster. This would be the case if you're having a large size of queues or messages to handle and ensure a high availability setup. In a single node setup, this file is not strictly necessary, but RabbitMQ still tries to read it by default.

### What was the issue?
If the file is missing, RabbitMQ will create it with default permissions.

On a first start up this could cause a race condition where a RabbitMQ process tries to read the file before it has been created or was not assigned the correct rights yet, resulting in the "eacces" error.

This is something the RabbitMQ hosting integration of Aspire takes into account by also making use of health checks and retry policies by default.

## First Aspire Demo
The code for the worker services was showing a syntax error after copying over my prepared code snippets. But a piece of the original implementation of the worker service was still left in the codebase, which caused the issue. So it was but a minor thing.

During the session I continued on with the AI integration slides and my previously prepared demo to show the end result. So we could be sure to finish on time for lunch. :hotdog:

### Takeaways
- Try out or prepare some demos at home first. Have something to fall back on in case of unexpected issues during the live session.
- Taking small stand-up breaks can help to come back and look at an issue with a clear mind. Certainly when you're in a rushed situation.