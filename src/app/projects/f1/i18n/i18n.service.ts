import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { clearTranslations, loadTranslations } from '@angular/localize';
import EL_TRANSLATIONS from './messages.el.json';

export type AppLanguage = 'en' | 'el';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);
  readonly language = signal<AppLanguage>('en');

  constructor() {
    this.document.documentElement.lang = this.language();
  }

  setLanguage(language: AppLanguage): void {
    clearTranslations();
    if (language === 'el') {
      loadTranslations(EL_TRANSLATIONS);
    }

    this.language.set(language);
    this.document.documentElement.lang = language;
  }

  translate(key: string, params: Record<string, string | number> = {}): string {
    if (this.language() !== 'el') {
      return this.interpolate(key, params);
    }

    const apiStatus = key.match(
      /^The F1 data service returned an error \((\d+)\)\. Please try again\.$/,
    );
    if (apiStatus) {
      return this.interpolate(
        this.localize('The F1 data service returned an error ({status}). Please try again.'),
        { status: apiStatus[1] },
      );
    }

    return this.interpolate(this.localize(key), params);
  }

  private localize(key: string): string {
    const part = `:@@${key}:${key}`;
    const template = Object.assign([part], { raw: [part] });
    return $localize(template);
  }

  private interpolate(text: string, params: Record<string, string | number>): string {
    return Object.entries(params).reduce(
      (result, [name, value]) => result.replaceAll(`{${name}}`, String(value)),
      text,
    );
  }
}
