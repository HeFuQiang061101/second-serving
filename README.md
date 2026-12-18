# SecondServing

**Rescue dorm food before it expires.** Built for GenHacks 2026 (Healthcare & Environmental track).

19% of food available to consumers is wasted, and 60% of that comes from households (UNEP Food Waste Index Report 2024). Dorm fridges are where it happens: yogurt bought with good intentions, spinach forgotten behind the milk, chicken expiring while its owner is home for the weekend. Students throw away food they paid for while the neighbour two doors down orders takeout. The problem is not motivation — it is visibility and timing.

SecondServing is a dorm food-rescue board with a complete loop: **post → match → claim → pick up → confirm → measure**.

<!-- Screenshots are uploaded directly to the Devpost project page. -->

## Features

- **Expiry risk score (0–100)** — transparent formula: 55% time pressure (steep inside 48 h), 20% category perishability, 15% amount/value at stake, 10% low visibility. Explained in-app ("How scoring works"); countdowns tick live.
- **Safety-first matching** — allergies are a hard filter (unsafe items are flagged and cannot be claimed); diet (vegetarian/vegan) is enforced; match % comes with reasons (same building, favourites, urgency, money saved).
- **Food-safety dates** — protein and dairy carry *use-by* dates (safety); shelf-stable food carries *best-before* dates (quality). Expired items are blocked from claiming and routed to compost logging.
- **Expiry alerts** — anything expiring within 12 hours and still unclaimed raises an alert with a one-tap message for the dorm group chat.
- **Guided pickup with verification** — Posted → Claimed → Picked up → Confirmed, with a 4-digit pickup code the claimer shows the owner, progress steppers, release-back-to-board and an activity feed.
- **Use it tonight meal planner** — combination search balances urgency saved against protein/vegetable/carb nutrition, then generates a recipe with steps, kcal, protein, servings and kg/$/CO₂e saved, plus an allergy cross-check.
- **Impact dashboard** — kg rescued, estimated CO₂e avoided, money saved, an honest **rescue rate** (confirmed vs expired/composted — losses counted too), 6-week trend, category breakdown, building leaderboard and an adoption simulator with printed assumptions.
- **Data tools** — live search, filters, five sort modes, JSON import/export, CSV ledger export for sustainability offices, one-click demo scenario generator.
- Accessible: skip link, ARIA meters and live regions, keyboard focus states, reduced-motion support, mobile-responsive, XSS-safe rendering.


## Run it

Live demo (GitHub Pages, deployed from this repo): https://hefuqiang061101.github.io/second-serving/ — if it 404s, enable Settings → Pages → Source: GitHub Actions once.

Or open `index.html` in any browser. No build step, no dependencies. Judges: press **▶ 60-second judge tour** on the hero for the four judging beats.

Or serve it locally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Tests

Core logic (risk scoring, allergen hard filter, pickup state machine, meal combination search, rescue-rate accounting, XSS escaping, safety tags, ledger maths, recipe generation) is covered by 14 headless tests, run in CI on every push (`.github/workflows/test.yml`):

```bash
node tests/logic.test.mjs
```

## Tech & honesty notes

Vanilla HTML, CSS and JavaScript in a single file. State persists in `localStorage` — this is a front-end prototype; a shared per-building backend with accounts and push notifications is the next step. The 6-week impact history is a **labelled demo ledger** until a real pilot replaces it. CO₂e uses simplified per-category factors in the range published by Poore & Nemecek (2018) via Our World in Data, and is labelled as an estimate everywhere it appears.

Built with AI assistance (Muse) for code generation and copy, as permitted by the GenHacks rules; the idea, scope and final decisions are the author's.

## What's next

Real accounts and a shared backend per dorm building, expiry push notifications, photo-based posting with automatic expiry estimation, campus sustainability-office partnerships using the CSV ledger, and a pilot measuring rescued kg and rescue rate per building per term.
