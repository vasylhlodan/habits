# Habits — Modern Trello Power-Up

A complete reimagining of [Streak](https://github.com/emgoto/streak) — a Trello Power-Up for habit tracking with a polished UI and modern habit science built in.

![Habits concept](docs/img/icon.svg)

## What's new vs Streak

| Feature | Streak (2019) | Habits (2026) |
|---------|---------------|---------------|
| UI | Basic calendar picker | Progress ring, heatmap, weekly strip |
| Scheduling | Days per week (0–7) | Daily, flexible X/week, specific weekdays |
| Philosophy | Streak counting | Identity, minimum viable habit, grace days |
| Metrics | Streak only | Habit score + 30-day consistency rate |
| Logging | Calendar clicks | One-tap "Log today" + heatmap + comments |
| Design | Pikaday + default styles | Modern CSS, dark mode, micro-interactions |

## Modern habit concepts

- **Identity-based framing** — "I am someone who…" anchors motivation
- **Implementation intentions** — "After X, I will Y" when/then plans
- **Minimum viable habit** — the 2-minute version that prevents all-or-nothing failure
- **Grace days** — flexible weekly targets with allowed misses
- **Habit score** — weighted blend of 7-day, 30-day, and weekly progress
- **12-week heatmap** — GitHub-style consistency visualization
- **Progress over perfection** — insights nudge you forward, not shame missed days

## Setup

### 1. Create a Trello Power-Up

1. Go to [Trello Power-Ups Admin](https://trello.com/power-ups/admin)
2. Create a new Power-Up and note your **API Key**
3. Set the iframe connector URL to your hosted `index.html` (see below)

### 2. Configure the API key

Replace `YOUR_TRELLO_APP_KEY` in:

- `src/config.js`
- `docs/settings.html` (Trello client script)

### 3. Install & build

```bash
npm install
npm run build
```

Built assets land in `docs/js/`. The `docs/` folder is ready for **GitHub Pages**.

### 4. Host on GitHub Pages

Enable Pages from the `docs/` folder on your repo. Your connector URL becomes:

```
https://<username>.github.io/<repo>/
```

Add capability URLs in Trello admin:

| Capability | URL |
|------------|-----|
| Connector | `https://…/` (index.html) |
| Settings popup | `./settings.html` |
| Card back | `./habit-view.html` |

## Local development

Trello requires HTTPS. Use [ngrok](https://ngrok.com/) or similar:

```bash
npm run dev          # watch build
npx serve docs       # or jekyll serve
ngrok http 3000      # point Trello admin at ngrok URL
```

See [Testing Trello Power-Ups](https://www.emgoto.com/testing-trello-power-ups-on-github-pages/) for details.

## Usage

1. Add the Power-Up to a board
2. Open any card → click **Habits** → **Enable on this card**
3. Configure schedule, identity, and minimum viable habit
4. Log via **Log today** button, card back panel, or Trello comments

## Project structure

```
src/
  index.js           Power-Up connector (badges, buttons, card back)
  config.js          API key & defaults
  lib/               dates, streak, stats, storage
  panels/            settings & habit view iframes
  styles/            shared CSS
docs/                GitHub Pages (HTML + built JS)
```

## License

MIT — forked concept from [emgoto/streak](https://github.com/emgoto/streak).
