<div align="center">

# 🎬 影荐元 · Ingene

**AI-Powered Intelligent Movie Recommendation System**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite)](https://vitejs.dev)
[![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express)](https://expressjs.com)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![Zustand](https://img.shields.io/badge/Zustand-4.5-6C5CE7)](https://github.com/pmndrs/zustand)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**既懂电影，更懂你**

[Features](#features) · [Tech Stack](#tech-stack) · [Quick Start](#quick-start) · [Architecture](#architecture) · [Algorithms](#core-algorithms) · [Screenshots](#screenshots)

</div>

---

## Overview

**影荐元** (Ingene) is a full-stack, AI-enhanced movie recommendation platform built by an independent developer. It goes beyond simple rating-based suggestions — the system combines **collaborative filtering**, **multi-dimensional content matching**, **ε-greedy preference probing**, and **DeepSeek LLM integration** to deliver truly personalized movie discovery.

The project was designed with **graceful degradation** at its core: every external dependency (TMDB API, DeepSeek API, backend server) has an automatic fallback, making the system fully functional even when completely offline.

> ⚡ **7,800+ lines of TypeScript** | **63 source files** | **11 routes** | **25+ UI components**

---

## Features

<table>
<tr>
<td width="50%">

### 🎯 Intelligent Recommendation
- **Collaborative Filtering** — Pearson correlation coefficient analysis across users
- **Multi-Dimensional Content Matching** — 8-factor weighted scoring (title, genre, director, tags, year, rating, popularity, semantic cues)
- **Explainable Recommendations** — Each recommendation tagged with reason type: `tag_match`, `collaborative`, `social`, or `trending`
- **3-Tier Strategy** — Probe-driven → Collaborative filtering → Rating fallback

</td>
<td width="50%">

### 🤖 AI Assistant
- **DeepSeek LLM Integration** — Natural language movie search ("find me a mind-bending sci-fi from Christopher Nolan")
- **Movie Card Embedding** — AI replies parsed for `《Title》` patterns, auto-linked to clickable movie cards
- **Local Fallback** — Keyword matching engine when AI API is unavailable
- **User Portrait Analysis** — Personalized taste analysis based on viewing history

</td>
</tr>
<tr>
<td width="50%">

### 🧬 Movie Probe
- **Tinder-Style Swipe Cards** — Drag left (dislike) / right (like) with Framer Motion spring physics
- **ε-Greedy Strategy Visualization** — Progress bar with segmented colors showing exploit vs explore ratio
- **Taste DNA Report** — 6-dimensional radar chart of genre preferences after 18 rounds

</td>
<td width="50%">

### 📊 Data Dashboard
- **6 ECharts Visualizations** — Trend lines, genre bubbles, radar charts, bar distributions, heatmaps, word clouds
- **Real-Time Statistics** — Auto-refreshing admin panel with TOP 5 rankings
- **User Activity Monitoring** — Weekly activity trends, rating distributions

</td>
</tr>
<tr>
<td width="50%">

### 🎵 Soundtrack Player
- **Vinyl Record Animation** — SVG rotating disc with Framer Motion
- **Scene-Based Playlists** — Switch between sci-fi/epic/rainy-night/romantic moods
- **Seamless Audio Controls** — Play, pause, skip with circular playlist management

</td>
<td width="50%">

### 👥 Social Community
- **Activity Feed** — Timeline of check-ins, reviews, and list sharing
- **Trending Topics** — Tag cloud of popular movie discussions
- **Match-Based Suggestions** — Friend recommendations based on taste similarity

</td>
</tr>
</table>

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 18.3 | UI component library |
| TypeScript | 5.5 | Type safety across the stack |
| Vite | 5.4 | Dev server & production build |
| Tailwind CSS | 3.4 | Utility-first styling |
| Zustand | 4.5 | Lightweight state management (7 stores) |
| Framer Motion | 11.0 | Page & component animations |
| ECharts | 5.5 | Data visualization (6 chart types) |
| React Router | 6.26 | Declarative routing (11 routes) |
| Lucide React | 0.400 | Unified icon system |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Express | 4.x | RESTful API server |
| TypeScript | 5.5 | Type-safe server code |
| JSON File Store | — | User-isolated data persistence |
| Hadoop (optional) | — | MapReduce collaborative filtering microservice |

### External APIs
| Service | Purpose | Fallback |
|---|---|---|
| TMDB API | Global movie database | 16 local mock movies |
| DeepSeek API | AI-powered recommendations | Local keyword matching |
| iTunes API | Movie soundtrack previews | Static playlist data |

---

## Quick Start

### Prerequisites
- **Node.js** 18.x or 20.x LTS
- **npm** 9.x+

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd movie-recommender

# Install frontend dependencies
npm install

# Install backend dependencies
cd server && npm install && cd ..
```

### 2. Configure API Keys (Optional)
```bash
# Frontend: .env.local
VITE_TMDB_API_KEY=your_tmdb_api_key
VITE_DEEPSEEK_API_KEY=your_deepseek_api_key
```

The system works **without any API keys** — it automatically falls back to local mock data.

### 3. Start the Backend
```bash
cd server && npm run dev
# Server runs on http://localhost:3001
```

### 4. Start the Frontend
```bash
# In a new terminal, from project root
npm run dev
# App runs on http://localhost:5173
```

### 5. Admin Access
- **Email:** `admin@qq.com`
- **Password:** `admin`

---

## Project Structure

```
movie-recommender/
├── src/
│   ├── pages/           # 11 route pages
│   │   ├── HomePage.tsx        # Personalized recommendation homepage
│   │   ├── ProbePage.tsx       # Movie probe (swipe interaction)
│   │   ├── DashboardPage.tsx   # Data insight dashboard
│   │   ├── CommunityPage.tsx   # Social community feed
│   │   ├── SoundtrackPage.tsx  # Soundtrack player
│   │   ├── MoviePage.tsx       # Movie detail page
│   │   ├── ProfilePage.tsx     # User profile & activity
│   │   ├── AdminPage.tsx       # Admin dashboard
│   │   ├── LoginPage.tsx       # Authentication
│   │   ├── SearchPage.tsx      # Search results
│   │   └── GenrePage.tsx       # Genre browsing
│   │
│   ├── components/      # 25+ reusable UI components
│   │   ├── ai/           # AI chat panel & button
│   │   ├── home/         # HeroSection, MovieGrid, FeaturedBanner, MovieCard
│   │   ├── probe/        # ProbeCard, ProbeProgress, ProbeActions, TasteReport
│   │   ├── dashboard/    # TrendChart, GenreBubble, MonitorPanel, StatCards
│   │   ├── community/    # FeedCard
│   │   ├── layout/       # Navbar, Layout, MiniPlayer
│   │   └── shared/       # ReviewSection, MovieDetailModal, MarkButton
│   │
│   ├── contexts/         # 7 Zustand stores + React Contexts
│   │   ├── AIProvider.tsx      # AI chat sessions & messages (376 lines)
│   │   ├── TMDBProvider.tsx    # Movie data & API orchestration (341 lines)
│   │   ├── AuthProvider.tsx    # Authentication state (130 lines)
│   │   ├── PlayerProvider.tsx  # Audio player state (132 lines)
│   │   ├── ProbeStore.tsx      # Probe preferences & results (93 lines)
│   │   ├── MarkStore.tsx       # Watch status marks (25 lines)
│   │   └── ReviewStore.tsx     # Review state (25 lines)
│   │
│   ├── services/         # Business logic & API layer
│   │   ├── userDataService.ts  # Core: CF, aggregation, admin (628 lines) 🧠
│   │   ├── userPreferences.ts  # Personalized recommendation engine
│   │   ├── apiClient.ts        # Express API client with fallback
│   │   ├── tmdb.ts             # TMDB API integration (12 functions)
│   │   ├── deepseek.ts         # DeepSeek LLM API wrapper
│   │   └── soundtrack.ts       # Soundtrack data service
│   │
│   ├── data/             # Mock data for offline fallback
│   │   ├── movies.ts           # 16 local movies
│   │   ├── recommendations.ts  # Fallback recommendations
│   │   ├── probeCards.ts       # 18 probe cards
│   │   ├── feeds.ts            # Community feed data
│   │   └── soundtracks.ts      # Playlist data
│   │
│   ├── types/            # TypeScript interfaces
│   │   └── index.ts            # 25+ type definitions
│   │
│   └── hooks/            # Custom React hooks
│       ├── useTypewriter.ts         # Typewriter animation effect
│       └── useNumberAnimation.ts    # Number scroll animation
│
├── server/
│   ├── src/
│   │   ├── index.ts            # Express entry point (port 3001)
│   │   ├── store.ts            # JSON file read/write engine
│   │   └── routes/
│   │       ├── auth.ts              # Registration & login
│   │       ├── marks.ts             # Watch marks CRUD
│   │       ├── reviews.ts           # Reviews CRUD
│   │       ├── chat.ts              # AI chat history
│   │       ├── admin.ts             # Admin stats & user management
│   │       └── recommendation.ts    # Hadoop CF microservice gateway
│   └── data/               # JSON storage (auto-created)
│
├── package.json
└── vite.config.ts
```

---

## Core Algorithms

### 1. Collaborative Filtering (Pearson Correlation)

The system implements **user-based collaborative filtering** entirely on the frontend using TypeScript — a decentralized approach that works without a centralized backend.

```
getAllUserRatings()         → Extract {userId, movieId, rating} triples
  ↓
getSimilarUsers(email)      → For each user: find common movies (≥2 pairs)
  ↓                           → Calculate Pearson correlation coefficient:
Pearson Formula               r = Σ(xi-x̄)(yi-ȳ) / √[Σ(xi-x̄)² · Σ(yi-ȳ)²]
  ↓
getCollaborativeRecs(email)  → Weighted average of similar users' ratings
  ↓                           → Exclude already-rated movies
Top-N Recommendations        → Sorted by predicted score
```

### 2. Multi-Dimensional Content Matching

When users query via natural language, an 8-factor scoring system evaluates every movie:

| Dimension | Weight | Logic |
|---|---|---|
| Title match | +20 | Query contains movie title (CN/EN) |
| Genre match | +15 | 17-genre alias map (e.g., "科幻→sci-fi/scifi") |
| Director match | +15 | Query contains director name |
| Tag match | +10 | Query hits movie tags |
| Year match | +10 | Query contains a specific year |
| "High-rated" semantic | +4~8 | "高分/经典" triggers bonus for 8.0+ movies |
| Base rating | ×2 | All movies rated by quality |
| Popularity | +5 max | Capped popularity bonus |

### 3. ε-Greedy Preference Probe

A **visualized epsilon-greedy multi-armed bandit** strategy for preference elicitation:
- **Exploit** (purple, 15/18 cards) — High-rated popular movies to establish baseline
- **Explore** (cyan, 3/18 cards) — Niche/underrated movies to discover latent preferences
- Progress bar segments visually track the exploit/explore ratio
- After 18 swipes → Taste DNA radar chart → Personalized recommendations

### 4. AI Dual-Path Architecture

```
User Input
  ├─ DeepSeek Available?
  │   ├─ YES: Build system prompt with movie DB snapshot → DeepSeek API
  │   │       → Parse 《Title》 patterns → Local movie lookup
  │   │       → ALSO run local keyword matching (dual-path)
  │   │       → Dedup & merge → Display with embedded movie cards
  │   └─ NO:  Local keyword matching → Top 6 results
```

### 5. Graceful Degradation (3-Level Fallback)

| Failure | Fallback |
|---|---|
| Backend server down | All CRUD falls back to browser localStorage — **zero user impact** |
| TMDB API unavailable | 16 built-in local movies with full type coverage |
| DeepSeek API unavailable | Local keyword matching engine with 8-dimension scoring |

---

## Data Architecture

### Storage Strategy
| Data | Backend | Frontend | Sync |
|---|---|---|---|
| User accounts | `server/data/users.json` | `localStorage.user_{email}` | Backend-first |
| Watch marks | `server/data/marks/{email}.json` | `localStorage.marks_{email}` | Dual-write |
| Reviews | `server/data/reviews/{email}.json` | `localStorage.reviews_{email}` | Dual-write |
| Chat history | `server/data/chat/{email}.json` | `localStorage.chat_sessions_{email}` | Backend flat, frontend structured |
| Probe preferences | — | `localStorage.probe_prefs_{email}` | Frontend only |
| Movie data | — | Zustand store + local mock | TMDB → Store → Render |

### Cross-User Aggregation
- **localStorage traversal**: `getAllGlobalMarks()` scans all `marks_{email}` keys
- **JSON file aggregation**: Backend reads all files in `data/marks/` and `data/reviews/`
- **Merged display**: `fetchAdminStats()` combines backend global counts with frontend title resolution

---

## Screenshots

<div align="center">
<table>
<tr>
<td align="center"><strong>首页 — 智能推荐瀑布流</strong></td>
<td align="center"><strong>AI 问答对话面板</strong></td>
</tr>
<tr>
<td><img src="screenshots/首页推荐.png" alt="Homepage" width="100%"></td>
<td><img src="screenshots/AI问答对话.png" alt="AI Chat" width="100%"></td>
</tr>
<tr>
<td align="center"><strong>电影探针 — 滑动卡片</strong></td>
<td align="center"><strong>数据洞察大屏</strong></td>
</tr>
<tr>
<td><img src="screenshots/电影探针滑动卡片.png" alt="Probe" width="100%"></td>
<td><img src="screenshots/数据洞察大屏.png" alt="Dashboard" width="100%"></td>
</tr>
<tr>
<td align="center"><strong>原声空间播放器</strong></td>
<td align="center"><strong>电影详情页</strong></td>
</tr>
<tr>
<td><img src="screenshots/原声空间播放器.png" alt="Soundtrack" width="100%"></td>
<td><img src="screenshots/电影详情页.png" alt="Movie Detail" width="100%"></td>
</tr>
<tr>
<td align="center"><strong>个人主页</strong></td>
<td align="center"><strong>管理后台</strong></td>
</tr>
<tr>
<td><img src="screenshots/个人主页.png" alt="Profile" width="100%"></td>
<td><img src="screenshots/管理后台.png" alt="Admin" width="100%"></td>
</tr>
</table>
</div>

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <sub>Built with ❤️ by an independent developer</sub>
  <br>
  <sub>影荐元 · 既懂电影，更懂你</sub>
</div>
