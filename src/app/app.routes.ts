import { Routes } from '@angular/router';
import { PortfolioPageComponent } from './projects/portfolio/portfolio-page';

export const routes: Routes = [
  { path: '', component: PortfolioPageComponent },
  {
    path: 'apps/f1',
    loadChildren: () => import('./projects/f1/f1.routes').then((project) => project.F1_ROUTES),
  },
  { path: '**', redirectTo: '/' },
];
