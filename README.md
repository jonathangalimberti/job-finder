# JobFinder

A job search application built with React that helps users explore job opportunities, save interesting positions, submit applications, and track their application progress.

## Features

### Dashboard

- Overview of available jobs, saved jobs, and submitted applications.
- Recent application activity with status and submission dates.
- Latest job opportunities.

### Job Search

- Search jobs by title, company, and location.
- Filter opportunities by work mode, experience level, and salary availability.
- Clear all active filters.
- Responsive job listings.

### Saved Jobs

- Save job opportunities for later.
- Remove saved jobs.
- Persist saved jobs across browser sessions.

### Job Details

- View detailed job descriptions and requirements.
- Access external job sources when available.
- Submit applications directly through the application form.
- Prevent duplicate applications to the same position.

### Application Tracking

- Submit applications with personal information and a cover letter.
- Attach a resume filename using PDF, DOC, or DOCX formats.
- Track application progress through four statuses:
  - Pending
  - Reviewed
  - Interview
  - Rejected
- Update application statuses.
- Keep application records across browser sessions.

## Technologies

- **React 19** — UI development.
- **Vite 8** — Development server and build tooling.
- **React Router 7** — Client-side routing.
- **Context API** — Shared application state.
- **localStorage** — Client-side data persistence.
- **JavaScript (ES6+)** — Application logic.
- **CSS** — Responsive styling.
- **ESLint** — Code quality and linting.

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/jonathangalimberti/job-finder.git
```

Navigate to the project directory:

```bash
cd job-finder
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Available Scripts

| Command           | Description                            |
| ----------------- | -------------------------------------- |
| `npm run dev`     | Starts the development server.         |
| `npm run build`   | Creates an optimized production build. |
| `npm run preview` | Previews the production build locally. |
| `npm run lint`    | Runs ESLint to check code quality.     |

## Project Structure

The application follows a modular structure that separates pages, reusable components, shared state, data, and services.

```text
src/
├── components/
│   ├── applications/
│   ├── jobs/
│   └── layout/
├── context/
├── data/
├── pages/
├── services/
├── App.jsx
└── main.jsx
```

- \*\*components
