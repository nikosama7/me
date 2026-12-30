import { TestBed } from '@angular/core/testing';
import { I18nService } from './i18n.service';

describe('I18nService', () => {
  it('translates UI labels and interpolates parameters in Greek', () => {
    TestBed.configureTestingModule({});
    const i18n = TestBed.inject(I18nService);
    i18n.setLanguage('el');

    expect(i18n.translate('YOUR {year} RACE SEASON', { year: 2025 })).toBe('ΣΕΖΟΝ ΑΓΩΝΩΝ 2025');
    expect(i18n.translate('Completed')).toBe('Ολοκληρωμένοι');
    expect(i18n.translate('Monaco Grand Prix')).toBe('Monaco Grand Prix');
    expect(i18n.translate('Retired · engine')).toBe('Retired · engine');
  });

  it('keeps the original UI language by default and updates the document language', () => {
    TestBed.configureTestingModule({});
    const i18n = TestBed.inject(I18nService);

    expect(i18n.language()).toBe('en');
    expect(i18n.translate('Completed')).toBe('Completed');
    i18n.setLanguage('el');
    i18n.setLanguage('en');
    expect(document.documentElement.lang).toBe('en');
  });
});
