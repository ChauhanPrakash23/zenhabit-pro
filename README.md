# ZenHabit Pro

A spreadsheet-style habit tracker with a monthly check-in grid, analytics charts, three themes, and optional AI coaching powered by Google Gemini. Built with React 19, TypeScript, and Vite. All data is stored locally in your browser.

> The project folder is named `hebittracker`; the app and npm package are named **ZenHabit Pro** (`zenhabit-pro`). It was generated with Google AI Studio.

## Features

- **Monthly habit grid**: a table with one row per daily habit and one column per day. Click a cell to mark it done. Today's column is highlighted, and the habit name column stays pinned while you scroll sideways.
- **Month navigation**: step backward and forward through months, or jump back with the floating **Today** button.
- **Analytics dashboard** (Recharts), for the selected month:
  - *Daily Trend*: area chart of completions per day.
  - *Habit Distribution*: donut chart showing each habit's share of completions.
  - *Weekly Volume*: bar chart of completions per week.
- **Habit management**: add habits from the input box, then rename them, pick one of 7 pastel colors, switch between `daily` and `weekly`, or delete them.
- **Themes**: light, dark, and sepia. Your choice is remembered.
- **AI coaching**: the **AI** button sends your habits and logs to Gemini and shows a short motivational summary plus 3 actionable suggestions.
- **Local persistence**: habits, logs, and theme are saved in `localStorage`, so no account or backend is needed.

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 19, TypeScript |
| Build tooling | Vite 6, `@vitejs/plugin-react` |
| Charts | Recharts 3 |
| Dates | date-fns 4 |
| AI | `@google/genai` (model `gemini-3-flash-preview`) |
| Styling | Tailwind CSS (via CDN), Inter font (Google Fonts) |

## Project structure

```
hebittracker/
├── index.html                  # Entry page: Tailwind CDN, Inter font, import map
├── index.tsx                   # React root
├── App.tsx                     # Main app: state, header, layout, AI panel
├── types.ts                    # Habit, CompletionLog, AIInsight, AppTheme
├── constants.ts                # Color palette and default habits
├── components/
│   ├── HabitGrid.tsx           # Monthly check-in table
│   ├── Charts.tsx              # Daily trend, distribution, weekly volume charts
│   └── HabitSettingsItem.tsx   # Edit / delete a single habit
├── services/
│   └── geminiService.ts        # Gemini call returning { summary, suggestions }
├── vite.config.ts              # Dev server (port 3000) and env injection
├── package.json
├── tsconfig.json
├── metadata.json               # AI Studio app metadata
└── .env.local                  # GEMINI_API_KEY (not committed)
```

## Getting started

**Prerequisite:** [Node.js](https://nodejs.org/) (a current LTS release is fine).

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create or edit `.env.local` in the project root and add your key from [Google AI Studio](https://aistudio.google.com/apikey):
   ```
   GEMINI_API_KEY=your_key_here
   ```
   The app works without a key. The AI button will just show "AI Insights currently unavailable."
3. Start the dev server:
   ```bash
   npm run dev
   ```
   Then open <http://localhost:3000>.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port 3000 |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |

## How it works

- **State and storage**: `App.tsx` keeps `habits`, `logs`, and `theme` in React state and writes them to `localStorage` under `zenhabits_habits`, `zenhabits_logs`, and `zenhabits_theme`.
- **Data model**: logs are stored as `{ "2026-12-11": { "<habitId>": true } }`, so each date maps to the habits completed that day.
- **AI insights**: `services/geminiService.ts` sends the habits and logs as JSON to Gemini with a structured response schema and returns `{ summary, suggestions[] }`. On any error it falls back to a friendly message.
- **Env injection**: `vite.config.ts` reads `GEMINI_API_KEY` and exposes it to the client as `process.env.API_KEY`.

## Known limitations and suggested fixes

These are things I noticed while reading the code, not guesses about what you intended:

1. **API key is exposed in the browser.** Vite inlines `GEMINI_API_KEY` into the client bundle, so anyone who can load the site can extract it. This is fine for local use, but for a public deployment, proxy Gemini calls through a small backend. Also, the `.env.local` file is inside the archive, so don't share the archive publicly without removing it (and rotate the key if it has been shared).
2. **Weekly habits have no check-in UI.** The grid only shows `daily` habits, so a habit set to `weekly` (like the default "Plan Week Ahead") appears in Manage Habits but can't be ticked off anywhere.
3. **The sepia theme is only partly styled.** The code uses classes like `sepia:bg-...`, but Tailwind has no `sepia` variant by default and the CDN config doesn't define one, so only the page background switches properly.
4. **Missing `index.css`.** `index.html` links `/index.css`, but the file isn't in the project, which causes a harmless 404.
5. **Completion rate is approximate.** The monthly percentage calculation in `App.tsx` assumes 30 days per month and isn't currently displayed in the UI.
6. **Deleting a habit leaves its old log entries** in `localStorage`, despite the confirmation text saying they'll be removed.
7. **CDN dependencies.** `index.html` contains an import map pointing at `esm.sh`, and Tailwind loads from a CDN. Vite bundles the npm packages in normal builds, but the CDN Tailwind setup isn't suitable for production, so consider installing Tailwind properly.

## License

No license file is included. Add one if you plan to share or open-source the project.
