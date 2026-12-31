import { TestBed } from '@angular/core/testing';
import { RacePointsPanelComponent } from './race-points-panel';

describe('RacePointsPanelComponent', () => {
  it('shows sprint points before race points and displays DNF instead of zero', async () => {
    await TestBed.configureTestingModule({
      imports: [RacePointsPanelComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(RacePointsPanelComponent);
    fixture.componentRef.setInput('selectedName', 'Driver One');
    fixture.componentRef.setInput('rows', [
      {
        round: 1,
        raceName: 'First Grand Prix',
        racePoints: 25,
        raceStatus: null,
        sprintPoints: 10,
        sprintStatus: null,
        total: 35,
      },
      {
        round: 2,
        raceName: 'Second Grand Prix',
        racePoints: 0,
        raceStatus: 'DNF',
        sprintPoints: null,
        sprintStatus: null,
        total: 35,
      },
    ]);
    fixture.componentRef.setInput('chartRows', []);
    fixture.detectChanges();

    const table = fixture.nativeElement.querySelector('.race-points-table') as HTMLTableElement;
    expect(table.textContent).toContain('10+25');
    expect(table.textContent).toContain('DNF');
    const dnfRow = Array.from(table.querySelectorAll('tbody tr')).find((row) =>
      row.textContent?.includes('Second Grand Prix'),
    );
    expect(dnfRow?.querySelector('.points-cell')?.textContent?.trim()).toBe('DNF');
  });
});
