import { Routes } from '@angular/router';

export const F1_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./app-shell/app-shell').then((project) => project.AppShellComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./overview-page/overview-page').then((project) => project.OverviewPageComponent),
      },
      {
        path: 'standings',
        loadComponent: () =>
          import('./standings-page/standings-page').then(
            (project) => project.StandingsPageComponent,
          ),
      },
      {
        path: 'race/:season/:round',
        loadComponent: () =>
          import('./race-details-page/race-details-page').then(
            (project) => project.RaceDetailsPageComponent,
          ),
      },
      {
        path: 'team/:season/:teamId',
        loadComponent: () =>
          import('./team-details-page/team-details-page').then(
            (project) => project.TeamDetailsPageComponent,
          ),
      },
      {
        path: 'driver/:season/:driverId',
        loadComponent: () =>
          import('./driver-details-page/driver-details-page').then(
            (project) => project.DriverDetailsPageComponent,
          ),
      },
      {
        path: 'about',
        loadComponent: () =>
          import('./about-page/about-page').then((project) => project.AboutPageComponent),
      },
    ],
  },
];
