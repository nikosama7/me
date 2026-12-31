import { TestBed } from '@angular/core/testing';
import { F1Race } from '../../models/f1-api.models';
import { OverviewHeroComponent } from './overview-hero';

function race(date: string): F1Race {
  return {
    raceId: 'race_1',
    raceName: 'Formula 1 Test Grand Prix 2025',
    round: 1,
    schedule: { race: { date } },
    circuit: {
      circuitId: 'circuit_1',
      circuitName: 'Test Circuit',
      city: 'Test City',
      country: 'Belgium',
    },
    winner: { driverId: 'driver_1', name: 'Driver', surname: 'One' },
  };
}

describe('OverviewHeroComponent', () => {
  it('shows the upcoming race and keeps API-provided names unchanged', async () => {
    await TestBed.configureTestingModule({
      imports: [OverviewHeroComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(OverviewHeroComponent);
    fixture.componentRef.setInput('season', 2025);
    fixture.componentRef.setInput('selectedSeason', 2025);
    fixture.componentRef.setInput('races', [
      race(new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)),
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Test Grand Prix');
    expect(fixture.nativeElement.textContent).toContain('Test City, Belgium');
    expect(fixture.nativeElement.querySelector('.feature-flag img').src).toBe(
      'https://flagsapi.com/BE/flat/64.png',
    );
  });
});
