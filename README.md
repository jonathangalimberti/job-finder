# JobFinder

JobFinder is a frontend-only job search portfolio project built with React. Users can browse sample job listings, save opportunities, manage a local profile, and keep a local record of applications.

## Features

- **Account flow:** register and sign in with an email address. There are no passwords or server-side authentication.
- **Profile:** view and edit the account's first and last name. The email address remains the account identifier.
- **Dashboard:** view job, saved-job, and application counts, recent applications, and latest opportunities.
- **Job search:** search by title, company, or location; filter by work mode, experience level, and salary availability; and sort by most recent, oldest, title A–Z, or highest listed salary.
- **Saved jobs:** save and remove listings, with saved IDs persisted per local account.
- **Job details:** view listing information and open an external source when one is provided.
- **Applications:** submit applicant details and a cover letter, keep a selected resume filename, prevent duplicate applications per account and job, and view or change application statuses.
- **Responsive layouts:** CSS breakpoints adapt the main navigation, forms, cards, and page sections to narrower screens.

The local listing data contains five entries: four are labeled as sample listings and one links to an external Freehire listing. The external listing may change or become unavailable; this project does not verify its current status. Local sample data is not presented as a verified live job feed.

## Technologies

- React 19 and React DOM
- Vite 8
- React Router DOM 7
- Context API
- JavaScript (ES modules)
- CSS
- ESLint
- Vitest, React Testing Library, user-event and jsdom
- Browser `localStorage`

## Requirements

- Node.js and npm

## Setup

Clone the repository and enter its directory:

```bash
git clone https://github.com/jonathangalimberti/job-finder.git
cd job-finder
```

Install dependencies, run the automated tests, and start the development server:

```bash
npm install
npm test
npm run dev
```

Open the local URL printed by Vite.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run lint` | Run ESLint. |
| `npm test` | Run the Vitest suite once in jsdom. |
| `npm run test:watch` | Run Vitest in watch mode. |
| `npm run build` | Create a production build in `dist/`. |
| `npm run preview` | Preview the production build locally. |

Tests cover local account/storage service behavior, saved-job and application provider behavior, route guards, listing search/filter behavior, and deterministic listing sorting. Browser rendering at specific viewport sizes remains a manual check.

## Project structure

```text
.
├── index.html
├── src/
│   ├── components/
│   │   ├── applications/           # Application form
│   │   ├── auth/                   # Public and protected route guards
│   │   ├── jobs/                   # Reusable job cards
│   │   └── layout/                 # Header, sidebar, and main layout
│   ├── constants/                  # Shared application status values
│   ├── context/                    # Contexts, providers, and custom hooks
│   ├── data/                       # Local job listing data
│   ├── pages/                      # Route-level screens
│   ├── services/                   # Authentication and job lookup logic
│   ├── App.jsx                     # Route configuration
│   ├── App.css
│   ├── index.css
│   └── main.jsx                    # React entry point and provider setup
├── eslint.config.js
├── package.json
├── package-lock.json
└── vite.config.js
```

## Application limitations

- Authentication is simulated in the browser. Email-only sign-in is not verified by an authentication server and does not provide production-grade security.
- Protected routes are client-side navigation guards; they do not provide server-side authorization.
- There is no backend or remote database. Account profiles, the active session, saved jobs, and applications are stored in browser `localStorage` on the current device and browser.
- Clearing browser storage or using another browser/device removes or does not carry over this local data.
- Selecting a resume does not upload or retain the file contents. The application record stores only the selected filename.
- Application statuses are local and user-editable; they do not come from an employer.
- Job listings are local project data, not a live job feed. The external listing link may change or expire.
