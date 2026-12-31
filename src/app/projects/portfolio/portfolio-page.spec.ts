import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { PortfolioPageComponent } from './portfolio-page';

describe('PortfolioPageComponent', () => {
  it('presents the public portfolio and its internal F1 app link without sensitive CV details', async () => {
    await TestBed.configureTestingModule({
      imports: [PortfolioPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(PortfolioPageComponent);
    fixture.detectChanges();

    const content = fixture.nativeElement.textContent as string;
    expect(content).toContain('Nikolaos Amartolos');
    expect(content).toContain('Software Engineer');
    expect(content).toContain('Computational Mechanics');
    expect(content).not.toMatch(/\b(?:street address|phone number|date of birth)\b/i);
    expect(content).not.toMatch(/\b\d{2}\/\d{2}\/\d{4}\b/);
    expect(fixture.nativeElement.querySelector('a[href="/apps/f1"]')).toBeTruthy();
    expect(
      fixture.nativeElement
        .querySelector('img[alt="Portrait of Nikolaos Amartolos"]')
        ?.getAttribute('src'),
    ).toBe('images/profile.png');
  });
});
