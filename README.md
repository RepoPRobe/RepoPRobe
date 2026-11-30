# RepoPRobe Server

**Backend infrastructure powering RepoPRobe.**

RepoPRobe Server handles GitHub integrations, webhook events, pull request processing, potential conflict detection, background jobs, and dashboard API requests.

It processes pull request changes and identifies potentially overlapping modifications across tracked pull requests.

## Features

- **GitHub Webhooks** — Handle GitHub App installation, repository, and pull request events.
- **Installation Management** — Track GitHub App installations and authorized repositories.
- **Pull Request Processing** — Retrieve and process pull request file changes.
- **Conflict Detection** — Identify potentially overlapping changes across pull requests.
- **Background Processing** — Use BullMQ and Redis to process asynchronous jobs.
- **GitHub Interactions** — Post comments and reactions on pull requests.
- **Dashboard APIs** — Provide repository, pull request, conflict, and activity information.
- **Data Cleanup** — Remove associated records when installations, repositories, or pull requests are removed or cleaned up.

## Architecture

```text
                 GitHub
                    |
                    | Webhooks
                    v
             RepoPRobe Server
                    |
          +---------+---------+
          |                   |
          v                   v
      MongoDB              Redis
          |                   |
          |               BullMQ
          |                   |
          |                   v
          |              Workers
          |                   |
          +---------+---------+
                    |
                    v
          Conflict Detection
                    |
          +---------+---------+
          |                   |
          v                   v
      GitHub API         Dashboard API
          |                   |
          v                   v
     PR Comments          Dashboard
```

## Tech Stack

- Runtime: Node.js
- Language: TypeScript
- Database: MongoDB with Mongoose
- Background Jobs: BullMQ
- Queue Storage: Redis Cloud
- Integration: GitHub App API and Webhooks

## How Conflict Detection Works

1. GitHub sends pull request events to the server.
2. The server identifies the relevant installation, repository, and pull request.
3. Pull request file changes and patches are retrieved.
4. File changes are parsed into their respective statuses and changed-line hunks.
5. The conflict detection engine compares changes across tracked pull requests.
6. Potential overlaps are stored and made available to the dashboard.
7. Relevant results can also be communicated through GitHub pull request comments.

**Note:** RepoPRobe identifies potentially overlapping changes. It does not guarantee that an actual Git merge conflict exists.

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB
- Redis
- GitHub App credentials
- GitHub webhook configuration for local development

## Related Repository

- **RepoPRobe Dashboard:** Frontend application for repository monitoring, pull request tracking, conflict visualization, and activity management.

## Links

- GitHub Organization: https://github.com/RepoPRobe
- GitHub App: https://github.com/apps/repoprobe
- Dashboard: https://repoprobe.vercel.app

## License

This project is licensed under the [MIT License](../../LICENSE).