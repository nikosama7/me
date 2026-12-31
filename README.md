# Nikolaos Amartolos — Personal Site

Personal portfolio and CV site built with Angular. The Formula 1 race centre is available as an internal project under `/apps/f1`.

## Project structure

- `src/app/projects/portfolio/` — public portfolio and CV experience.
- `src/app/projects/f1/` — Formula 1 race centre, pages, API services, and shared UI.
- `src/app/` — application bootstrap and top-level route registration.
- Add future standalone apps under `src/app/projects/<project-name>/` and register their entry routes in `src/app/app.routes.ts`.

## Portfolio

The public homepage includes a profile portrait, professional experience, skills, education, and selected contact links. It uses the newer Profile CV for current role history and the older CV for education details. Street address, phone numbers, birth date, and conflicting language proficiency details are intentionally excluded.

The supplied LinkedIn profile is linked from the page and was used to verify the professional headline and current role.

## Formula 1 app

The internal F1 project is available at `/apps/f1`. Features include:

- Browse seasons from 1950 through the current year.
- Search races by Grand Prix, circuit, city, or country.
- Filter the calendar by upcoming and completed races.
- Browse driver and constructor championship standings, with favorite drivers and teams highlighted.
- Choose favorite drivers and teams to highlight them in race classifications.
- Open a driver's profile or a team's season page from the standings to see profile details, team drivers, and race-by-race points.
- Compare two drivers or teams by cumulative season points after each race weekend.
- Open completed races for full classifications, grid-to-finish position changes, circuit details, lap records, and the lap-record holder's team.
- Compare teammates' qualifying and race head-to-head records, podiums, and championship points for a season.
- View circuit lap length, race lap count, calculated race distance, and recent winners when the API provides the data.
- View sprint and Grand Prix points separately, with non-finishing statuses shown in classifications.
- Switch the interface between English and Greek; searchable pickers support seasons, drivers, and teams.
- See a featured race with country flags, season summaries, and layouts tuned for mobile and desktop.
- Refresh live data and receive an in-app message if the API is unavailable.

API requests are centralized in `F1ApiService`; shared controls and data tables live in `src/app/projects/f1/shared`.

### F1 data source

Race data, driver details, and driver portrait images are provided through [f1api.dev](https://f1api.dev). Country flag images are served by [FlagsAPI](https://flagsapi.com). No API key is required; an internet connection is needed, and external services and assets remain subject to their providers' terms.

## License and attribution

The original project code is licensed under the [MIT License](./LICENSE). This license does not cover third-party F1 data, images, or trademarks. The F1 project is an independent project, not affiliated with or endorsed by Formula 1.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:4200/` for the portfolio or `http://localhost:4200/apps/f1` for the F1 app.

## Build and tests

```bash
npm run build
npm test
```

## GitHub Pages

The workflow in `.github/workflows/deploy-pages.yml` builds and deploys the site when changes are pushed to `master`. Configure **Settings → Pages → Build and deployment → Source → GitHub Actions**. The site is served at [nikosama7.github.io/me](https://nikosama7.github.io/me/); the workflow builds with the repository-name base path and includes a fallback page for client-side routes.
