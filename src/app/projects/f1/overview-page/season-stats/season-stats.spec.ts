import { TestBed } from '@angular/core/testing';
import { F1Race } from '../../models/f1-api.models';
import { SeasonStatsComponent } from './season-stats';

function race(id: string, country: string, date: string | null): F1Race {
  return {
    raceId: id,
    raceName: id,
    round: 1,
    schedule: { race: { date } },
    circuit: {
      circuitId: `circuit_${id}`,
      circuitName: `${id} Circuit`,
      city: `${id} City`,
      country,
    },
  };
}

describe('SeasonStatsComponent', () => {
  it('counts completed and upcoming rounds and distinct host nations', async () => {
    await TestBed.configureTestingModule({
      imports: [SeasonStatsComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(SeasonStatsComponent);
    fixture.componentRef.setInput('races', [
      race('completed', 'Australia', new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)),
      race('upcoming', 'Australia', new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)),
      race('undated', 'Japan', null),
    ]);
    fixture.detectChanges();

    expect(fixture.componentInstance.completedCount()).toBe(1);
    expect(fixture.componentInstance.upcomingCount()).toBe(1);
    expect(fixture.componentInstance.countryCount()).toBe(2);
  });
});
