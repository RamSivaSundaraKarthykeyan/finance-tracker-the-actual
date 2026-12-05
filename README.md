# Finance Tracker (Self-Hosted on AWS EC2)

> **Status: Completed & Cloud-Ready** — Production-ready and containerized with Docker + Caddy, ready to deploy on any cloud instance (AWS EC2, DigitalOcean, Hetzner, etc.).

A full-stack personal finance tracker built with Next.js and MongoDB, containerized with Docker and deployed on a self-managed AWS EC2 instance behind Caddy with automatic HTTPS.

**Live Demo:** [https://3-214-11-31.sslip.io/](https://3-214-11-31.sslip.io/) *(Note: the EC2 instance may be stopped when idle to cut down on cloud costs.)*

---

## 🚀 The Vision & Impact

In today's world of "one-click" payments and services like GPay, spending money has become almost frictionless. While convenient, this ease of transaction often leads to a loss of financial consciousness, where users lose track of their micro-expenditures and cumulative spending habits.

**Finance Tracker** is built to solve this by:
- **Promoting Mindfulness**: Forcing a deliberate action of logging transactions to help users stay aware of every rupee spent or earned.
- **Cross-Device Accessibility**: Accessible from any preferred device, allowing users to log transactions on the go.
- **Hybrid Data Storage**: Flexible data management that caters to both casual users and those seeking long-term synchronization.
  - **Local System**: Data is stored securely in your browser's local storage for immediate use without an account.
  - **Cloud Sync (MongoDB Atlas)**: Logged-in users can sync their data across devices using their Google ID, ensuring their financial history is never lost.

![Mobile View](public/mb2.jpg)
![Desktop View](public/dv.png)

---

## 🏗 Architecture

```mermaid
flowchart LR
  U[Browser] -->|HTTPS 443| C[Caddy reverse proxy]
  C -->|HTTP 3000, Docker network| A[Next.js app container]
  A -->|TLS| M[(MongoDB Atlas)]
  A -.->|IAM role, no stored keys| S3[(S3 bucket: finance-locker)]
  subgraph EC2[EC2 instance: Ubuntu, Docker Compose]
    C
    A
  end
```

### How It Is Deployed
1. A multi-stage [Dockerfile](Dockerfile) builds a minimal production image using Next.js `standalone` output and runs as a non-root `nextjs` user.
2. [docker-compose.yml](docker-compose.yml) orchestrates the `app` and `proxy` (Caddy) containers. Only Caddy is exposed on ports `80` and `443`; the Next.js container is reachable only inside the internal Docker network on port `3000`.
3. [Caddyfile](Caddyfile) automatically provisions and renews a Let's Encrypt TLS certificate for the `sslip.io` hostname (`3-214-11-31.sslip.io` on the live instance).
4. Runtime secrets live in a `.env` file on the server (never committed or baked into the Docker image via [.dockerignore](.dockerignore)).
5. The EC2 instance uses an attached IAM role scoped to a single S3 bucket (`finance-locker`), so no AWS access keys are stored on the machine.

---

## 🛠 Technical Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router, standalone output) & [React](https://react.dev/)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/) with Google OAuth Provider
- **Database**: [MongoDB Atlas](https://www.mongodb.com/atlas) with [Mongoose](https://mongoosejs.com/)
- **Styling & Theming**: [Tailwind CSS](https://tailwindcss.com/) with custom Dark Mode via CSS Variables and React Context
- **Data Visualization**: [Recharts](https://recharts.org/) for interactive analytics, area charts, and bar graphs
- **Icons**: [Lucide React](https://lucide.dev/) & [React Icons](https://react-icons.github.io/react-icons/)
- **Infrastructure & Deployment**: Docker, Docker Compose, [Caddy](https://caddyserver.com/) (reverse proxy & automatic HTTPS), AWS EC2, AWS S3, AWS IAM

---

## ✨ Key Features

- **Dashboard**: A bird's-eye view of your financial health with dynamic activity spheres, monthly comparisons, and detailed overview graphs.
- **Income & Expense Management**: Dedicated modules to track earnings and spendings with real-time analytics and status badges.
- **Google OAuth & Multi-User Sync**: Sign in with Google via NextAuth.js to persist and sync transactions per user email in MongoDB Atlas.
- **Dark Mode**: A premium dark theme that respects system preferences and persists across sessions.
- **Responsive Design**: Optimized for desktops, tablets, and smartphones.
- **Search & Filter**: Quickly find any transaction in your history with real-time filtering.

---

## 🔒 Security

- **EC2 Security Group**: HTTP (`80`) and HTTPS (`443`) open; SSH (`22`) restricted.
- **Container Isolation**: Only Caddy binds host ports (`80`/`443`); the Next.js `app` container is only exposed internally on port `3000`.
- **Least-Privilege IAM Role**: EC2 instance role is scoped strictly to `s3:ListBucket` on `arn:aws:s3:::finance-locker` and `s3:GetObject` / `s3:PutObject` on `arn:aws:s3:::finance-locker/*`—no hardcoded AWS credentials on the server.
- **Database Access**: MongoDB Atlas Network Access restricted to the EC2 instance's public IP.
- **Build Hygiene**: `.env` files are excluded from Docker build contexts via `.dockerignore`.

---

## 🧩 Problems I Hit and How I Fixed Them

| Problem | Cause | Fix |
|---|---|---|
| Docker build failed: `"Please define MONGODB_URI"` | `src/lib/db.js` threw at module import time during `next build` | Moved the `MONGODB_URI` check inside `connectDB()` and passed secrets at runtime via `env_file: .env` |
| `no space left on device` on EC2 (~400 MB free) | Installing `node_modules` and building Docker layers on EC2 exceeded available disk space | Cleaned apt/Docker/journal caches, avoided on-server builds with `output: 'standalone'`, and expanded EBS storage |
| Google OAuth redirected to `localhost` (`ERR_CONNECTION_REFUSED`) | `Caddyfile` hostname, `NEXTAUTH_URL`, and Google OAuth redirect URI were out of sync (or container wasn't recreated after `.env` edits) | Matched `Caddyfile`, `NEXTAUTH_URL=https://3-214-11-31.sslip.io`, and Google redirect URI, then ran `docker compose up -d --force-recreate` |
| IAM Role error: `"Add a Principal element"` / `"Cannot specify a Resource"` | Pasted the S3 permissions JSON into the IAM Trust Policy editor | Created the role with `ec2.amazonaws.com` as the trusted entity and attached the S3 policy under **Permissions** |

---

## 💰 Cost

- **MongoDB Atlas**: Free Tier (`M0` cluster) — \$0/month.
- **Caddy + `sslip.io` + Let's Encrypt**: \$0/month (no custom domain purchase required).
- **AWS EC2 & EBS**: Covered by AWS Free Tier / credits when active; the EC2 instance is stopped when idle to minimize ongoing compute charges.

---

## 🗺 Roadmap (What's Next)

- Automated MongoDB backups to S3 (`finance-locker`) with a tested restore workflow
- CloudWatch alarms for CPU utilization and billing
- Infrastructure as Code with Terraform and automated deployments via GitHub Actions

---

## 🏁 Getting Started

### Option 1: Docker (Recommended for Cloud & Local Deployment)

#### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- A MongoDB database (e.g. [MongoDB Atlas](https://www.mongodb.com/atlas) — MongoDB is not bundled in `docker-compose.yml`)
- Google OAuth credentials (for authentication)

#### Setup & Usage

1. Clone the repository:
   ```bash
   git clone https://github.com/RamSivaSundaraKarthykeyan/finance-tracker-the-actual.git
   cd finance-tracker-the-actual
   ```

2. Create a `.env` file in the root directory (used at runtime by `docker-compose.yml`):
   ```env
   MONGODB_URI=your_mongodb_uri
   NEXTAUTH_SECRET=your_auth_secret
   GOOGLE_CLIENT_ID=your_google_id
   GOOGLE_CLIENT_SECRET=your_google_secret
   NEXTAUTH_URL=http://localhost
   ```
   > **Note:** For local Docker usage on port `80`, set `NEXTAUTH_URL=http://localhost` and add `http://localhost/api/auth/callback/google` to your Google OAuth authorized redirect URIs. For cloud deployment with HTTPS, set `NEXTAUTH_URL=https://<your-domain>` (e.g. `https://3-214-11-31.sslip.io`) and update `Caddyfile` and Google OAuth redirect URIs to match.

3. Build and start the containers:
   ```bash
   docker compose up -d --build
   ```

4. Open [http://localhost](http://localhost) in your browser.

#### Useful Docker Commands

- **View logs**: `docker compose logs -f`
- **Stop containers**: `docker compose down`
- **Recreate containers after `.env` or `Caddyfile` edits**: `docker compose up -d --force-recreate`

---

### Option 2: Local Development (without Docker)

#### Prerequisites

- Node.js 18.x or later (the Docker image uses Node 22)
- A MongoDB database (local or Atlas)
- Google OAuth credentials (for authentication)

#### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/RamSivaSundaraKarthykeyan/finance-tracker-the-actual.git
   cd finance-tracker-the-actual
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure your environment:
   Create a `.env.local` file in the root directory and add:
   ```env
   MONGODB_URI=your_mongodb_uri
   NEXTAUTH_SECRET=your_auth_secret
   GOOGLE_CLIENT_ID=your_google_id
   GOOGLE_CLIENT_SECRET=your_google_secret
   NEXTAUTH_URL=http://localhost:3000
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to explore the app.

---

## 🐳 Docker Architecture & Project Changes

The following files and changes were added to support containerized deployment:

- **`Dockerfile`**: Multi-stage `node:22-alpine` build (`deps` → `builder` → `runner`) that produces a minimal production image, disables Next.js telemetry, and runs the standalone server as a non-root `nextjs` user on port `3000`.
- **`docker-compose.yml`**: Orchestrates `app` (Next.js on internal port `3000`) and `proxy` (`caddy:2-alpine` on ports `80` and `443` with persistent `caddy_data` and `caddy_config` volumes).
- **`Caddyfile`**: Reverse-proxy configuration for Caddy (`:80` → `app:3000` by default; replace `:80` with your domain for automatic HTTPS).
- **`.dockerignore`**: Excludes `node_modules`, `.next`, `.git`, `.env*` (except `.env.example`), Docker files, and `README.md` from the build context so secrets are never baked into the image.
- **`next.config.mjs`**: Enabled `output: 'standalone'` so Next.js outputs a self-contained `.next/standalone` bundle for the Docker runner stage.
- **`src/lib/db.js`**: Moved the `MONGODB_URI` check from module top-level into `connectDB()` so `npm run build` can complete inside the Docker build stage without requiring runtime database credentials.
