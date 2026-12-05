# DevLore

A React 19 trivia quiz app with XP progression, timed quests, answer review, and a local per-browser leaderboard.

**Live Demo:** [Add live deployment URL](https://dev-lore-wine.vercel.app/login)

[![CI](https://github.com/RKS-ai-coder/DevLore/actions/workflows/ci.yml/badge.svg)](https://github.com/RKS-ai-coder/DevLore/actions/workflows/ci.yml)

---

## Screenshots

| Desktop Dashboard (1280px) | Mobile Dashboard (375px) | Mobile Quiz (375px) |
|---|---|---|
| ![Desktop Home](docs/screenshots/desktop-home.png) | ![Mobile Home](docs/screenshots/mobile-home.png) | ![Mobile Quiz](docs/screenshots/mobile-quest.png) |

---

## Features

- **Username-Based Sessions**: Enter a username to create a local profile or resume an existing one (case-insensitive). Protected routes redirect unauthenticated visits to `/login`.
- **Configurable Quests**: Choose from 9 trivia categories (Anime & Manga, Politics, Computer Science, History, Sports, General Knowledge, Film, Mathematics, Geography) and 3 difficulty levels (Relaxed/Easy, Focused/Medium, Elite/Hard).
- **Timed Quiz & Auto-Submit**: 10-question multiple-choice quizzes with a 10-minute countdown timer, progress bar, Prev/Next navigation, and automatic submission at `00:00`.
- **Results & Quick Review**: SVG score ring, run summary (category, difficulty, time, attempted, score, XP, level), and question-by-question answer review.
- **Dashboard & Top 5 History**: Displays current level, XP, quests completed, average score, best category, and top 5 runs sorted by score, difficulty, and completion time.
- **Local Leaderboard (Per Browser)**: Ranks profiles stored in the current browser's `localStorage` by level and XP, with cross-tab updates via `storage` events.
- **Responsive Layout**: Mobile-first CSS with a collapsible hamburger navigation menu (`<= 768px`) and stacked history cards (`<= 600px`).

---

## Tech Stack

- **Frontend**: React 19, React Router 7, Context API (`AuthContext`)
- **Styling**: Custom CSS (`src/index.css`), no CSS framework
- **API**: [Open Trivia DB](https://opentdb.com/api.php)
- **Build & Tooling**: Vite 8, ESLint 10
- **Testing & CI**: Vitest, React Testing Library, jsdom, GitHub Actions

---

## Getting Started

### Run Locally

```bash
npm ci
npm run dev
```

### Run Tests & Checks

```bash
npm test
npm run lint
npm run build
```

Run tests with coverage:

```bash
npx vitest run --coverage
```

---

## Project Structure

```text
src/
├── assets/                   # WebP category/stat/rank images and avatar
├── components/
│   ├── Footer.jsx
│   ├── Header.jsx
│   ├── Nav.jsx               # Responsive navbar with mobile drawer
│   ├── ProtectedRoute.jsx    # Redirects unauthenticated users to /login
│   ├── QuestCategory.jsx
│   ├── QuestLevel.jsx
│   ├── QuestSummary.jsx
│   ├── QuickReview.jsx
│   ├── QuizHistoryTable.jsx  # Table on desktop, stacked cards <= 600px
│   ├── ResultDetails.jsx
│   ├── ResultPrizes.jsx
│   ├── ScoreCard.jsx
│   └── Stats.jsx
├── context/
│   ├── AuthContext.jsx       # AuthProvider managing currentUser state
│   └── authContext.js        # Context & useAuth hook
├── test/
│   └── setup.js              # Vitest + Testing Library setup
├── utils/
│   ├── Storage.js            # localStorage / sessionStorage wrapper
│   ├── api.js                # OpenTDB fetch, HTML decode, shuffle, retry
│   └── progress.js           # calculateXp and applyXp helpers
├── App.jsx                   # Routes & ProtectedRoute wrappers
├── Home.jsx
├── Leaderboard.jsx
├── Login.jsx
├── Questpage.jsx
├── Quests.jsx
├── Results.jsx
├── index.css
└── index.jsx
```

---

## Design Decisions

- **Session Handling**: `AuthContext` persists `currentUser` in `sessionStorage` via `Storage(..., { session: true })`. Sessions survive page refreshes, clear automatically when the browser tab closes, and update React state directly without `window.location.reload()`.
- **XP & Level Formula (`src/utils/progress.js`)**: `calculateXp(score, difficulty)` awards `score * 10 * multiplier` XP (`easy`: `1`, `medium`: `2`, `hard`: `3`). `applyXp({ xp, level }, gained)` requires `level * 100` XP to advance from `level` to `level + 1`, carrying remaining XP across single or multi-level jumps.
- **OpenTDB Integration with Retry (`src/utils/api.js`)**: Decodes HTML entities in fetched questions/answers and randomizes options with Fisher-Yates shuffle. When OpenTDB returns rate-limit `response_code: 5`, `fetchQuestions` waits 5 seconds and retries once automatically before surfacing an inline error with a manual `Retry` button on `/quests`.
- **Storage Schema**:
  - `sessionStorage["currentUser"]`: `{ username, xp, level, createdAt }`
  - `localStorage["leaderboardUsers"]`: array of `{ username, xp, level, createdAt }`
  - `localStorage["quizHistory_<username>"]`: array of `{ score, totalQuestions, questions, timeStamp, attempted, selectedOption, category, difficulty, date, completedAt }`
  - `localStorage["latestResult_<username>"]`: latest completed quiz snapshot used as a fallback on `/quests/questpage/results`

---

## Limitations

- **No Backend**: All state and persistence live purely in the browser.
- **No Real Accounts**: Login only checks a username string against local storage with no password, email, or authentication token.
- **Local Leaderboard Only**: Leaderboard rankings and quiz history are per browser (`localStorage`) and are not shared across devices or browsers.
- **External API Dependency**: Starting a quest requires network access to the public OpenTDB API and is subject to its availability and rate limits.

---

## License

MIT — see [LICENSE](LICENSE).
