# Doug & Ben's Excellent Adventure

A zero-build-step static cycling zine ready for **GitHub Pages**, featuring:

- **`index.html`** — Front page with Visma | Lease a Bike black & racing-yellow editorial styling, Minnesota pine/slate secondary accents, pillar cards, and live dispatch search/filter.
- **`jonas.html`** — Rider hub for Jonas Vingegaard (verified through December 2026, including his 2022–2023 Tour de France titles, 2025 Vuelta a España, and 2026 Giro d'Italia Grand Tour trilogy) plus editable commentary cards.
- **`wout.html`** — Rider hub for Wout van Aert (verified through December 2026, including his April 2026 Paris–Roubaix win, 10 Tour de France stages, and cyclocross titles) plus editable classics/race notes.
- **`minnesota.html`** — Guide to Minnesota cycling: Twin Cities greenways, crushed-limestone rail trails, St. Croix and Greater MN gravel classics, verified organizations, winter fat biking, and editable local ride log slots.
- **`journal.html` + `data/posts.json`** — JSON-driven dispatch feed with category filtering, text search, sorting, and expandable entries (ships with 5 clearly marked starter templates).
- **`about.html`** — Clean, friendly starter page with zero private contact info.
- **`.nojekyll`** — Ensures GitHub Pages serves all files as-is without Jekyll processing.

## Preview Locally

Because browsers restrict `fetch()` for local `file://` URLs, preview `data/posts.json` with a tiny local server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Deploy to GitHub Pages (Option A: Web UI Upload)

1. Unzip `doug-and-bens-excellent-adventure.zip` on your computer.
2. On GitHub, create a new **public** repository (for example, `doug-and-bens-excellent-adventure`).
3. Click **uploading an existing file**, drag in **the contents** of the unzipped folder (make sure `index.html`, `.nojekyll`, `css/`, `js/`, and `data/` sit at the repository root), and commit directly to `main`.
4. Go to **Settings → Pages**.
5. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick **`main`** and **`/ (root)`**, then click **Save**.
6. After a minute or two, GitHub will show your live site URL on that Settings page (typically `https://<your-username>.github.io/<repo-name>/`).

## Deploy to GitHub Pages (Option B: Git / `gh` CLI)

```bash
cd doug-and-bens-excellent-adventure
git init -b main
git add .
git commit -m "Initial launch: Doug & Ben's Excellent Adventure"

# Using GitHub CLI (replace <repo-name> with your chosen name):
gh repo create <repo-name> --public --source=. --remote=origin --push

# Or connect to an existing empty repo you created on GitHub:
# git remote add origin https://github.com/<your-username>/<repo-name>.git
# git push -u origin main
```

Then enable Pages either in **Settings → Pages** (`main` branch, `/ (root)` folder) or via `gh`:

```bash
gh api -X POST repos/<your-username>/<repo-name>/pages \
  -f source[branch]=main -f source[path]=/
```

## How to Add a New Journal Post

Open `data/posts.json` and append a new object to the `"posts"` array:

```json
{
  "id": "unique-slug-here",
  "date": "2026-12-28",
  "category": "Minnesota",
  "title": "Your Dispatch Title",
  "author": "Doug & Ben",
  "read_time": "2 min read",
  "starter_template": false,
  "summary": "One or two sentences shown on the card before clicking Read dispatch.",
  "body": [
    "First paragraph of your dispatch.",
    "Second paragraph with route details, favorite climb, or coffee stop."
  ],
  "tags": ["gravel", "twin-cities"]
}
```

Valid `"category"` values matched by the filter pills are `"Jonas"`, `"Wout"`, and `"Minnesota"` (other categories will still appear under `"All"` and in search). Always keep valid JSON syntax—no trailing commas after the last item in an array or object.

## Privacy & Independence

No private email addresses, phone numbers, or street addresses are included in this package. Rider statistics reflect publicly available results through December 2026; this project is an independent fan and ride journal unaffiliated with Team Visma | Lease a Bike.
