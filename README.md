# MediQueue Client

![Angular 18](https://img.shields.io/badge/Angular-18-DD0031?logo=angular&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?logo=tailwind-css&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)

Web client for **MediQueue**, a multi-tenant clinic management and electronic medical record (EMR) system. It talks to the [MediQueue-Server](https://github.com/jodx19/MediQueue-Server) API and receives live updates over SignalR.

## Features

The app is organised by feature, under `src/app/features`:

| Area | What it covers |
|---|---|
| Landing and auth | Public landing page, login, clinic (tenant) registration |
| Dashboard | Daily overview with charts (Chart.js) |
| Patients | Patient records and medical history |
| Doctors | Doctor profiles and schedules |
| Appointments | Booking and status tracking |
| Clinical visits | Visit notes and prescriptions |
| Invoices | Invoicing and payments |
| Reports | Reports with PDF (jsPDF) and Excel (xlsx) export |
| Audit | Audit log view |
| Settings, Admin, Super admin | Clinic settings and administration screens |
| Patient portal | Separate shell for patients |
| Real time | Notifications through `@microsoft/signalr` |

## Tech stack

- Angular 18 with standalone components and an `app.config.ts` bootstrap
- Tailwind CSS and SCSS, Lucide icons
- RxJS, Chart.js, jsPDF with jspdf-autotable, xlsx
- API client generated with NSwag (`npm run generate:api`)
- Unit tests with Jest, end-to-end tests with Playwright (auth, appointments, invoices)
- Ready to deploy on Vercel (`vercel.json` rewrites all routes to `index.html` and sets security headers)

## Project structure

```text
src/app/
├── core/       API client, auth, guards, interceptors, models, services, validators
├── features/   Feature areas listed above
├── layout/     Staff shell and patient shell
└── shared/     Components, directives, pipes, animations
e2e/            Playwright tests
```

## Getting started

Requirements: Node.js 18 or newer and a running [MediQueue-Server](https://github.com/jodx19/MediQueue-Server).

```bash
git clone https://github.com/jodx19/MediQueue-Client.git
cd MediQueue-Client
npm install
npm start
```

The dev server runs at `http://localhost:4200`.

## Configuration

API and SignalR addresses are set in `src/environments/environment.ts` (the dev defaults point to `http://localhost:5000` and `http://localhost:5000/hubs/clinic`). Change them there for your own backend. The production values live in `src/environments/environment.prod.ts`.

To regenerate the typed API client after the backend changes, start the server and run:

```bash
npm run generate:api
```

## Scripts

| Command | Purpose |
|---|---|
| `npm start` | Dev server |
| `npm run build` | Production build |
| `npm test` | Jest unit tests |
| `npm run test:ci` | Jest in CI mode |
| `npm run e2e` | Playwright end-to-end tests |

## Author

Mahmoud El Safi. Built as an ITI graduation project.
