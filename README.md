# Finance Tracker

A powerful, high-performance web application designed to help users regain consciousness of their financial health in the age of seamless digital transactions.

## 🚀 The Vision & Impact

In today's world of "one-click" payments and services like GPay, spending money has become almost frictionless. While convenient, this ease of transaction often leads to a loss of financial consciousness, where users lose track of their micro-expenditures and cumulative spending habits.

**Finance Tracker** is built to solve this by:
- **Promoting Mindfulness**: Forcing a deliberate action of logging transactions to help users stay aware of every rupee spent or earned.
- **Cross-Device Accessibility**: Accessible from any preferred device, allowing users to log transactions on the go.
- **Hybrid Data Storage**: Flexible data management that caters to both casual users and those seeking long-term synchronization.
  - **Local System**: Data is stored securely in your browser's local storage for immediate use without an account.
  - **Cloud Sync (MongoDB)**: Logged-in users can sync their data across devices using their Google ID, ensuring their financial history is never lost.

![Mobile View2](public/mb2.jpg)
![Desktop View](public/dv.png)


## 🛠 Technical Stack

This project leverages modern web technologies to provide a premium, responsive, and secure experience:

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router) for a fast, SEO-friendly React foundation.
- **Authentication**: [NextAuth.js](https://next-auth.js.org/) with Google Provider for secure, passwordless login.
- **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/) for reliable and scalable data persistence.
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) for high-performance, utility-first UI design.
- **Theming**: Custom Dark Mode infrastructure using CSS Variables and React Context for a seamless, high-contrast low-light experience.
- **Data Visualization**: [Recharts](https://recharts.org/) for beautiful, interactive analytics, area charts, and bar graphs.
- **Icons**: [React Icons](https://react-icons.github.io/react-icons/) for a consistent and intuitive visual language.

## ✨ Key Features

- **Dashboard**: A bird's-eye view of your financial health with dynamic activity spheres, monthly comparisons, and detailed overview graphs.
- **Income & Expense Management**: Dedicated modules to track earnings and spendings with real-time analytics and status badges.
- **Dark Mode**: A beautiful, premium dark theme that respects system preferences and persists across sessions.
- **Responsive Design**: Fully optimized for desktops, tablets, and smartphones.
- **Search & Filter**: Quickly find any transaction in your history with real-time filtering.

## 🏁 Getting Started

### Option 1: Docker (Recommended for Deployment)

#### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- A MongoDB database (e.g. [MongoDB Atlas](https://www.mongodb.com/atlas) or an external MongoDB instance — MongoDB is not bundled in `docker-compose.yml`)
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
   > **Note:** Since Caddy serves the app on port `80` by default, set `NEXTAUTH_URL=http://localhost` for local Docker usage (or `https://your-domain.com` in production) and add the corresponding callback URL (`http://localhost/api/auth/callback/google`) to your Google OAuth authorized redirect URIs.

3. Build and start the containers:
   ```bash
   docker compose up -d --build
   ```

4. Open [http://localhost](http://localhost) in your browser.

#### Useful Docker Commands

- **View logs**: `docker compose logs -f`
- **Stop containers**: `docker compose down`
- **Rebuild after changes**: `docker compose up -d --build`

#### Custom Domain & HTTPS

By default, `Caddyfile` listens on `:80` and proxies traffic to `app:3000`. To serve the app over HTTPS with a custom domain, replace `:80` in `Caddyfile` with your domain name (e.g., `finance.example.com`) and ensure ports `80` and `443` are reachable. Caddy will automatically provision and renew TLS certificates, persisting them in the `caddy_data` volume.

---

### Option 2: Local Development (without Docker)

#### Prerequisites

- Node.js 18.x or later (Dockerfile uses Node 22)
- A MongoDB database (local or Atlas)
- Google OAuth credentials (for authentication)

#### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/RamSivaSundaraKarthykeyan/finance-tracker-the-actual.git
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

## 🐳 Docker Architecture & Project Changes

The following files and changes were added to support containerized deployment:

- **`Dockerfile`**: Multi-stage `node:22-alpine` build (`deps` → `builder` → `runner`) that produces a minimal production image, disables Next.js telemetry, and runs the standalone server as a non-root `nextjs` user on port `3000`.
- **`docker-compose.yml`**: Orchestrates two services:
  - `app`: Runs the Next.js container with runtime variables from `.env`, exposing port `3000` only to the internal Docker network.
  - `proxy`: Runs `caddy:2-alpine` on ports `80` and `443`, reverse-proxying to `app:3000` with persistent `caddy_data` and `caddy_config` volumes.
- **`Caddyfile`**: Reverse-proxy configuration for Caddy (`:80` → `app:3000`).
- **`.dockerignore`**: Excludes `node_modules`, `.next`, `.git`, `.env*` (except `.env.example`), Docker files, and `README.md` from the build context so secrets are never baked into the image.
- **`next.config.mjs`**: Enabled `output: 'standalone'` so Next.js outputs a self-contained `.next/standalone` bundle for the Docker runner stage.
- **`src/lib/db.js`**: Moved the `MONGODB_URI` check from module top-level into `connectDB()` so `npm run build` can complete inside the Docker build stage without requiring runtime database credentials.
