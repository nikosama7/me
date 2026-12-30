# Apex — Formula One Race Centre

A responsive Angular dashboard for Formula One seasons, championship standings, race results, and circuits.

## Features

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

API requests are centralized in `F1ApiService`; shared controls and data tables live in `src/app/shared`.

## Data source

Race data, driver details, and driver portrait images are provided through [f1api.dev](https://f1api.dev). Country flag images are served by [FlagsAPI](https://flagsapi.com). No API key is required; an internet connection is needed, and external services and assets remain subject to their providers' terms.

## License and attribution

The original project code is licensed under the [MIT License](./LICENSE). This license does not cover third-party F1 data, images, or trademarks. The application was created with AI assistance and is an independent project, not affiliated with or endorsed by Formula 1.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:4200/`.

## Build and tests

```bash
npm run build
npm test
```
