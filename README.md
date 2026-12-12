# ApplyWise — Job Application Tracker

ApplyWise is a lightweight job-search workspace built with plain HTML, CSS and JavaScript. It helps a student or job seeker keep application details, interview stages and follow-up dates in one place.

## Features

- Dashboard with application, interview, offer and response-rate summaries
- Create, edit and delete application records
- Track Applied, Online Assessment, Interview, Offer, Rejected and Withdrawn stages
- Search, filter and sort the application list
- Follow-up reminders, including overdue follow-ups
- Status breakdown and interview conversion insights
- CSV export for a portable copy of your records
- Browser LocalStorage persistence
- Responsive layout for desktop and mobile

## Run locally

No installation or build step is needed.

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Add a few applications to explore the dashboard.

For a local development server, you can also run:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project structure

```text
applywise/
├── index.html
├── style.css
├── script.js
└── README.md
```

## How it works

The application records are stored as JavaScript objects. `script.js` handles form submission, validation, search, filtering, sorting, rendering and CSV export. After every create, update or delete operation, the records are serialized into LocalStorage so they remain available after a page refresh. The dashboard figures are calculated from the same records rather than being hard-coded.

## Current scope

This is a front-end portfolio project. Data stays in the browser where it was entered; it does not include accounts, cloud sync or a shared database. Clearing browser storage will remove locally saved records, so use CSV export to keep a backup.
