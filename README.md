# 🚀 PulseReach

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green?logo=node.js)](https://nodejs.org/)
[![Playwright](https://img.shields.io/badge/Playwright-Chromium-orange?logo=playwright)](https://playwright.dev/)
[![Gemini AI](https://img.shields.io/badge/Google_Gemini-3.5_Flash-purple?logo=google)](https://aistudio.google.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-emerald?logo=supabase)](https://supabase.com/)

**Human-in-the-Loop Job Application & Outreach Cockpit (v1.0.0)**

*Tailors resumes, cover letters, and outreach emails from your verified candidate profile, verifies recipient MX records, creates Gmail drafts, and routes every application through a Telegram approval cockpit before anything is sent.*

[**Manual Setup Guide**](docs/SETUP_MANUAL.md) • [**AI Agent Auto-Setup**](docs/SETUP_AI_AGENT.md) • [**Candidate Profile Guide**](docs/PROFILE_GUIDE.md)

</div>

---

## 🌟 What PulseReach v1.0.0 Does

PulseReach automates the repetitive parts of applying to jobs while keeping you in full control of what gets sent:

- **Tailored Resume & Cover Letter Generation:** Evaluates each job description against your structured candidate profile using Google Gemini (`gemini-3.5-flash` with multi-model failover) and compiles single-page A4 PDFs via Playwright/Chromium.
- **4-Tier Email & MX Verification:** Validates syntax, blocks disposable/no-reply/placeholder addresses, and resolves domain MX records before creating outreach drafts.
- **Gmail Draft Creation:** Builds RFC 2822 MIME drafts with your tailored CV and cover letter attached, ready for review.
- **Telegram Mobile Approval Cockpit:** Sends a formatted review card to your private Telegram chat with inline buttons to inspect PDFs, approve sending, or skip.
- **Optional Web Dashboard:** Trigger tailored document generation on demand via a Supabase-authenticated web UI backed by GitHub Actions and Vercel serverless endpoints.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    A[Google Sheet: New Job Lead] --> B[Ingestion & Deduplication]
    B --> C[Candidate Profile Store]
    C --> D[Google Gemini AI Engine]
    D --> E[Tailored Resume & Cover Letter HTML]
    E --> F[Playwright Headless Chromium]
    F --> G[Single-Page A4 PDFs]
    G --> H[Google Drive Archive]
    G --> I[4-Tier MX Check & Gmail Draft]
    I --> J[Telegram Mobile Cockpit]
    J -->|User approves| K[Send Email & Update Status]
```

---

## 🚀 Quickstart

### Prerequisites

- **Node.js** `>= 20.0.0`
- **pnpm** (`npm install -g pnpm`)

### 1. Clone, Install & Build

```bash
git clone https://github.com/AmaanRizwan01/pulsereach.git
cd pulsereach
pnpm install
npx playwright install chromium
pnpm run build
```

### 2. Configure Environment & Candidate Profile

```bash
cp .env.example .env
cp profile.example.json profile.json
```

1. Fill in your API keys and OAuth credentials in `.env` (see [docs/SETUP_MANUAL.md](docs/SETUP_MANUAL.md)).
2. Edit `profile.json` with your real experience, projects, skills, and education (see [docs/PROFILE_GUIDE.md](docs/PROFILE_GUIDE.md)).
3. Seed your profile into Supabase:

```bash
pnpm profile:seed
```

### 3. Run in Dry-Run or Cockpit Mode

```bash
# Test the pipeline without sending emails or uploading to Drive
pnpm pulse -- --dry-run

# Or start the interactive Telegram cockpit listener
pnpm bot:listen
```

> **Prefer AI-assisted setup?** Copy the prompt in [docs/SETUP_AI_AGENT.md](docs/SETUP_AI_AGENT.md) into your coding agent.

---

## 📋 Commands Reference

| Command | Description |
| --- | --- |
| `pnpm run build` | Compile TypeScript (`tsc`) to `dist/` |
| `pnpm typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `pnpm start` | Run compiled entrypoint (`node dist/index.js`) |
| `pnpm profile:seed` | Upsert `profile.json` into Supabase `candidate_profiles` |
| `pnpm pulse` | Run the job ingestion and tailoring pipeline |
| `pnpm pulse:next` | Process only the next unapplied lead (`--single`) |
| `pnpm daemon` | Run the pipeline on a local cron schedule |
| `pnpm bot:listen` | Start the local Telegram polling cockpit |
| `pnpm set-webhook` | Register the Vercel `/api/telegram` webhook with `secret_token` |
| `pnpm webhook:info` | Inspect current Telegram webhook status |
| `pnpm dashboard:local` | Run the dashboard generation worker locally |
| `pnpm auth:storage` | Generate Google OAuth2 refresh token for Drive & Sheets |
| `pnpm auth:outreach` | Generate Google OAuth2 refresh token for Gmail outreach |
| `pnpm auth:refresh` | Generate a combined Google OAuth2 refresh token |
| `pnpm test:candidate` | Verify candidate profile loading and truth-anchoring |
| `pnpm test:deliverability` | Test email verification and sending-window logic |
| `pnpm test:state` | Run state-tracker unit tests |
| `pnpm test:ai` | Test Gemini structured JSON output |
| `pnpm test:resume` | Test resume tailoring |
| `pnpm test:cover-letter` | Test cover letter generation |
| `pnpm test:email` | Test outreach email generation |
| `pnpm test:pdf` | Test Playwright A4 PDF compilation |
| `pnpm test:gmail` | Test RFC 2822 MIME draft builder |
| `pnpm test:telegram` | Test Telegram review card and keyboard formatting |
| `pnpm test:sheets` | Test Google Sheets parsing |
| `pnpm test:live-sheets` | Test live Google Sheets connection |
| `pnpm test:drive` | Test Google Drive upload/download |
| `pnpm test:e2e` | Run the end-to-end pipeline test |

---

## 🔐 Security Best Practices

- **Never commit secrets or personal data:** `.env`, `profile.json`, `state.json`, and `*.pdf` are gitignored. Keep them local.
- **Enable Supabase Row-Level Security (RLS):** Use authenticated per-user policies (`auth.uid() = user_id`) on `candidate_profiles` and revoke `anon` privileges (see [docs/SETUP_MANUAL.md](docs/SETUP_MANUAL.md)).
- **Protect your Telegram webhook:** Always set `TELEGRAM_WEBHOOK_SECRET` and `TELEGRAM_CHAT_ID` so `/api/telegram` rejects unauthorized requests.
- **Keep Drive files private by default:** Leave `DRIVE_PUBLIC_LINKS=false` unless you explicitly need public share links.

---

## 📄 License

Licensed under the [MIT License](LICENSE).
