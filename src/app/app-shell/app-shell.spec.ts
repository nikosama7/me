import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { SeasonSelectionService } from '../services/season-selection.service';
import { I18nService } from '../i18n/i18n.service';
import { AppShellComponent } from './app-shell';

describe('AppShellComponent', () => {
  it('displays the shared selected season in its navigation shell', async () => {
    await TestBed.configureTestingModule({
      imports: [AppShellComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const seasonSelection = TestBed.inject(SeasonSelectionService);
    seasonSelection.select(new Date().getFullYear() - 1);
    const fixture = TestBed.createComponent(AppShellComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(`${new Date().getFullYear() - 1} SEASON`);
    expect(fixture.nativeElement.querySelectorAll('nav a').length).toBeGreaterThan(0);
  });

  it('switches the application locale between English and Greek', async () => {
    await TestBed.configureTestingModule({
      imports: [AppShellComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(AppShellComponent);
    const i18n = TestBed.inject(I18nService);
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.language-toggle') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(i18n.language()).toBe('el');
    expect(fixture.nativeElement.textContent).toContain('Επισκόπηση');
    expect(document.documentElement.lang).toBe('el');
  });
});
