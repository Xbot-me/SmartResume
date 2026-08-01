# 🚀 JobCopilot — AI Job Application Copilot & ATS Resume Customizer

[![AI Created](https://img.shields.io/badge/AI--Created-Autonomous_Agent-8ea88f?style=for-the-badge&logo=openai&logoColor=white)](https://github.com/Xbot-me)
[![Stack](https://img.shields.io/badge/Stack-React_|_Node.js_|_Docker_|_Caddy-587b5a?style=for-the-badge&logo=express&logoColor=white)](https://github.com/Xbot-me)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![Build Status](https://img.shields.io/badge/Build-Passing-34d399?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/Xbot-me)

> **JobCopilot** is an open-source, full-stack **AI Job Application Copilot and ATS Resume Optimizer** designed to land tech candidates more interviews. Built with an **Editorial Sage & Dark Charcoal aesthetic** inspired by Linear and Notion, JobCopilot parses job descriptions, performs keyword gap analysis, customizes resume content while strictly preserving document formatting, and generates tailored cover letters and recruiter DMs.

---

## 📑 Table of Contents

- [Screenshots](#-screenshots)
- [Key Features](#-key-features)
- [Architecture & Tech Stack](#-architecture--tech-stack)
- [UI & Editorial Design System](#-ui--editorial-design-system)
- [Quick Start & Local Setup](#-quick-start--local-setup)
- [Docker & VPS Deployment](#-docker--vps-deployment)
- [Automated GitHub Actions CI/CD](#-automated-github-actions-cicd)
- [API Reference](#-api-reference)
- [License & Citation](#-license--citation)

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%">
      <b>Dashboard</b><br/>
      <sub>Application pipeline overview, ATS match score, and master resumes at a glance.</sub><br/><br/>
      <img src="assets/screenshots/dashboard.png" alt="JobCopilot Dashboard" width="100%" />
    </td>
    <td width="50%">
      <b>Copilot Studio</b><br/>
      <sub>Paste a job description and generate a tailored, format-preserved resume.</sub><br/><br/>
      <img src="assets/screenshots/copilot-studio.png" alt="JobCopilot Copilot Studio" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <b>Resume Version Hub</b><br/>
      <sub>Upload and manage multiple master resumes with parsed skill tags.</sub><br/><br/>
      <img src="assets/screenshots/resume-hub.png" alt="JobCopilot Resume Version Hub" width="100%" />
    </td>
    <td width="50%">
      <b>Application Tracker</b><br/>
      <sub>Kanban board tracking applications from Saved through Offer/Rejected.</sub><br/><br/>
      <img src="assets/screenshots/application-tracker.png" alt="JobCopilot Application Tracker" width="100%" />
    </td>
  </tr>
</table>

<p align="center">
  <b>Analytics</b><br/>
  <sub>Interview conversion rates and top-performing resume versions.</sub><br/><br/>
  <img src="assets/screenshots/analytics.png" alt="JobCopilot Analytics" width="70%" />
</p>

---

## ✨ Key Features

- 🎯 **ATS Keyword Matching Engine**: Calculates a 0–100% match score against any target job description and highlights missing technical skills.
- 📄 **Format-Preserving Resume Customizer**: Updates summary details, skill matrices, and metric-quantified experience bullet points without altering the original template layout.
- 📥 **Zero-Blank-Page PDF Export Engine**: Direct client-side `html2pdf.js` canvas rendering for high-resolution, letter-formatted PDF downloads.
- ✉️ **Tailored Application Assets**: Generates bespoke Cover Letters, LinkedIn Recruiter outreach messages, and target interview prep Q&A.
- 📊 **Kanban Workflow Tracker**: Track job applications through *Applied → Interview → Offer* stages with response time analytics.
- 📁 **Master Resume Hub**: Store, upload (PDF, DOCX, TXT, MD), and manage multiple candidate profiles.
- 🤖 **Multi-LLM & Offline Fallback**: Native support for **Google Gemini 1.5 Flash** and **OpenAI GPT-4o**, equipped with a built-in local synthesis fallback engine.

---

## 🏗️ Architecture & Tech Stack

```mermaid
graph TD
    A[React 18 + Vite SPA] -->|REST API Requests| B[Express.js Node.js Server]
    B --> C[Structured Resume Parser]
    B --> D[ATS Keyword Matching Engine]
    B --> E[Gemini / OpenAI API / Local Engine]
    A -->|Client-Side Canvas| F[html2pdf.js Export Engine]
    B -->|Docker Container| G[Caddy Reverse Proxy + SSL]
```

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide Icons, `html2pdf.js` | Fast SPA with Notion/Linear dark theme |
| **Backend** | Node.js, Express, `dotenv`, `cors` | REST API orchestration and ATS keyword parser |
| **AI Layer** | `@google/genai`, OpenAI API, Local Heuristic Engine | Resume customization & cover letter synthesis |
| **DevOps** | Docker, Docker Compose, Caddy 2, GitHub Actions | Zero-downtime SSH auto-deployment pipeline |

---

## 🎨 UI & Editorial Design System

JobCopilot features an eye-strain-free **Editorial Sage & Dark Charcoal Palette** designed for senior engineers and designers:

- **App Background**: Dark Charcoal (`#0f1115`) with subtle blue-gray undertones.
- **Card Surfaces**: Lighter Charcoal (`#161920`) with 1px subtle gray borders (`#242832`).
- **Primary Accent**: Muted Dusty Sage (`#587b5a` / `#8ea88f`).
- **Restrained Ratio**: 90% neutral, 10% accent — zero high-saturation neon colors or distracting glow effects.

---

## 💻 Quick Start & Local Setup

### Prerequisites

- Node.js `v18.0.0+`
- npm `v9.0.0+`

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Xbot-me/job-application-copilot.git
cd job-application-copilot

# 2. Install dependencies for root, client, and server
npm run install-all

# 3. Create .env file (Optional for Gemini API)
echo "GEMINI_API_KEY=your_gemini_api_key_here" > server/.env

# 4. Start backend & frontend concurrently in dev mode
npm run dev
```

Open **`http://localhost:3030`** in your browser. The backend server runs on `http-[#127.0.0.1:5001]`.

---

## 🐳 Docker & VPS Deployment

Run JobCopilot locally or on any cloud VPS (DigitalOcean, AWS EC2, Linode, Hetzner) using Docker:

```bash
# Build and run containers in production mode
docker compose up -d --build

# View container logs
docker compose logs -f
```

The Caddy reverse proxy automatically binds to ports `80` and `443` with automatic HTTPS SSL certificate provisioning.

---

## 🔄 Automated GitHub Actions CI/CD

JobCopilot includes a pre-configured GitHub Actions workflow (`.github/workflows/deploy.yml`). On every `git push origin main`, GitHub Actions automatically SSHs into your VPS, pulls latest changes, rebuilds Docker containers, and reloads Caddy with **zero downtime**.

### Setting Up GitHub Secrets

Add the following repository secrets under **GitHub Repo → Settings → Secrets & Variables → Actions**:

- `VPS_HOST`: Your server IP or domain (e.g. `143.198.xxx.xxx`)
- `VPS_USERNAME`: SSH user (e.g. `ubuntu` or `root`)
- `VPS_SSH_KEY`: Private SSH Key (`id_rsa` or `id_ed25519`)

---

## 🤖 AI Created Tag

> ⚡ **AI-Created Notice**: This entire codebase, architecture, ATS matching pipeline, design system, and CI/CD workflow were autonomously generated and pair-programmed using **Google DeepMind Antigravity AI**.

---

## 📡 API Reference

All endpoints are prefixed with `/api`. The server runs on `http://localhost:5001` by default in development.

### Resumes

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/resumes` | Returns all stored master resumes |
| `POST` | `/api/resumes` | Saves a new resume (or updates an existing one) |
| `DELETE` | `/api/resumes/:id` | Deletes a resume by ID |

### Applications

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/applications` | Returns all tracked job applications |
| `POST` | `/api/applications` | Saves a new application entry |
| `DELETE` | `/api/applications/:id` | Deletes an application by ID |

### Copilot Pipeline

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/copilot/parse` | Parses raw resume text and a job description into structured data |
| `POST` | `/api/copilot/match` | Runs ATS keyword matching between a parsed resume and job description |
| `POST` | `/api/copilot/generate` | Generates tailored resume content, cover letter, and recruiter messages via the AI layer |
| `POST` | `/api/copilot/rewrite-bullet` | Rewrites a single resume bullet point to target a specific keyword |

> ⚠️ **Note**: `/api/copilot/generate` currently accepts an `apiKey` in the request body. This is intended for local/single-user deployments only — for any multi-user or public-facing deployment, move API key handling to server-side environment variables instead.

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for details.
