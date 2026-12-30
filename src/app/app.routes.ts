import { Routes } from '@angular/router';
import { AppShellComponent } from './app-shell/app-shell';
import { OverviewPageComponent } from './overview-page/overview-page';
import { RaceDetailsPageComponent } from './race-details-page/race-details-page';
import { StandingsPageComponent } from './standings-page/standings-page';
import { AboutPageComponent } from './about-page/about-page';
import { TeamDetailsPageComponent } from './team-details-page/team-details-page';
import { DriverDetailsPageComponent } from './driver-details-page/driver-details-page';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      { path: '', component: OverviewPageComponent },
      { path: 'standings', component: StandingsPageComponent },
      { path: 'race/:season/:round', component: RaceDetailsPageComponent },
      { path: 'team/:season/:teamId', component: TeamDetailsPageComponent },
      { path: 'driver/:season/:driverId', component: DriverDetailsPageComponent },
      { path: 'about', component: AboutPageComponent },
    ],
  },
  { path: '**', redirectTo: '' },
];
