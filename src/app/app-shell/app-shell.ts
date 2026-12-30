import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SeasonSelectionService } from '../services/season-selection.service';
import { AppLanguage, I18nService } from '../i18n/i18n.service';
import { TranslatePipe } from '../i18n/translate.pipe';

@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, TranslatePipe],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss',
})
export class AppShellComponent {
  private readonly seasonSelection = inject(SeasonSelectionService);
  readonly i18n = inject(I18nService);
  readonly selectedSeason = this.seasonSelection.selectedSeason;

  toggleLanguage(): void {
    const nextLanguage: AppLanguage = this.i18n.language() === 'en' ? 'el' : 'en';
    this.i18n.setLanguage(nextLanguage);
  }
}
