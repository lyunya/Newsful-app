# Newsful

**Whose views are in your news?** Newsful shows you how conservative, liberal, and neutral news outlets report on the same stories, so you can spot the bias in what you read.

## How it works

Open the app and you're looking at the news — no account, no login wall.

* **Same story, three ways** — stories several outlets are covering, with each side's headlines side by side and a note when a side isn't covering it
* **When it ran** — a timeline of when each outlet's headline came out
* The latest headlines from each side in three columns (one side at a time on a phone)
* Search any topic (press `/`) and compare how each side covers it; the address can be shared
* Save any headline with one tap — it works without an account (stored on your device), and the Saved page shows how your list splits between the sides
* Optionally create an account, with Google or an email and password, to sync your saved articles across devices; anything you saved as a guest is moved into your account when you log in
* Light and dark mode, following your system preference by default

Home page

![Home page](docs/readme-home-light.jpg)

Dark mode

![Home page, dark mode](docs/readme-home-dark.jpg)

Saved articles

![Saved articles, dark mode](docs/readme-saved-dark.jpg)

*(Screenshots use placeholder headlines.)*

## Application Website

https://newsful.netlify.app/

## Development

```bash
npm install
npm run dev        # start dev server on http://localhost:3000
npm test           # run the test suite (Vitest + Testing Library)
npm run build      # production build to dist/
```

Optional environment variables (put them in `.env.local`):

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_ENDPOINT` | Newsful API base URL | `https://newsful-api.netlify.app/api` |
| `VITE_GOOGLE_CLIENT_ID` | OAuth client ID for Google sign-in; must match the API's `GOOGLE_CLIENT_ID` | Newsful's own client (empty hides the button) |

News comes from the Newsful API, which aggregates free Google News RSS feeds per outlet — there is no news-API key to sign up for or expire.

## Technology

* React 19 + Vite
* React Router 7
* Vitest + React Testing Library
* Plain CSS with custom properties (design tokens, dark mode via `data-theme`)
* Archivo and Newsreader, loaded from Google Fonts

## Design

Newsful looks like a three-color print job. Each side is an ink plate: blue for liberal, yellow for neutral, red for conservative. Tokens live in `src/styles/global.css`: put `data-lane="liberal"` (or `neutral`, `conservative`) on an element and everything inside it can use `--lane-ink`, `--lane-text` and `--lane-fill`.

Outlets' own words are set in Newsreader and Newsful's in Archivo, so it is always clear who is talking.

`src/services/images.js` asks outlets for pictures at the size the page needs. `src/services/outlets.js` lists which outlet sits on which side and mirrors the API's `story-sources.js`.

The companion API lives at [newsful-api](https://github.com/lyunya/newsful-api) — Node 22, Express 5, and Postgres, with JWT auth for the optional accounts.
