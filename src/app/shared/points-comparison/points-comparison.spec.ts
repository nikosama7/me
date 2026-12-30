import { TestBed } from '@angular/core/testing';
import { PointsComparisonComponent } from './points-comparison';

describe('PointsComparisonComponent', () => {
  it('plots cumulative weekend totals and exposes a gap tooltip per round', async () => {
    await TestBed.configureTestingModule({
      imports: [PointsComparisonComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(PointsComparisonComponent);
    fixture.componentRef.setInput('firstId', 'driver_1');
    fixture.componentRef.setInput('secondId', 'driver_2');
    fixture.componentRef.setInput('firstName', 'Driver One');
    fixture.componentRef.setInput('secondName', 'Driver Two');
    fixture.componentRef.setInput('firstTotal', 33);
    fixture.componentRef.setInput('secondTotal', 17);
    fixture.componentRef.setInput('rows', [
      {
        round: 1,
        raceName: 'Race One',
        firstWeekendPoints: 10,
        secondWeekendPoints: 6,
        firstTotal: 10,
        secondTotal: 6,
        gap: 4,
      },
      {
        round: 2,
        raceName: 'Race Two',
        firstWeekendPoints: 23,
        secondWeekendPoints: 11,
        firstTotal: 33,
        secondTotal: 17,
        gap: 16,
      },
    ]);
    fixture.detectChanges();

    expect(fixture.componentInstance.gap()).toBe(16);
    expect(fixture.nativeElement.querySelectorAll('.weekend-marker').length).toBe(2);
    expect(fixture.nativeElement.querySelector('.weekend-tooltip').textContent).toContain('10 PTS');
    expect(fixture.nativeElement.querySelector('.weekend-tooltip').textContent).toContain(
      'SEASON TOTAL: 10',
    );
    expect(fixture.nativeElement.querySelector('.weekend-tooltip').textContent).toContain(
      'GAP: +4',
    );

    const removed: (string | null)[] = [];
    fixture.componentInstance.firstIdChange.subscribe((id) => removed.push(id));
    (fixture.nativeElement.querySelector('.selection-chip button') as HTMLButtonElement).click();
    expect(removed).toEqual([null]);
  });
});
