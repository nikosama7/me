import { TestBed } from '@angular/core/testing';
import { AboutPageComponent } from './about-page';

describe('AboutPageComponent', () => {
  it('credits the API source and discloses AI assistance', async () => {
    await TestBed.configureTestingModule({
      imports: [AboutPageComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(AboutPageComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('f1api.dev');
    expect(fixture.nativeElement.textContent).toContain('FlagsAPI');
    expect(fixture.nativeElement.textContent).toContain('Created with AI');
    expect(fixture.nativeElement.textContent).toContain('MIT License');
    expect(fixture.nativeElement.textContent).toContain('Amartolos Nikolaos');
    expect(fixture.nativeElement.querySelector('a[href="https://flagsapi.com"]')).toBeTruthy();
  });
});
