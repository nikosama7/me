import { TestBed } from '@angular/core/testing';
import { RaceResultsTableComponent } from './race-results-table';

describe('RaceResultsTableComponent', () => {
  it('shows positions gained or lost from the grid and an em dash for unclassified drivers', async () => {
    await TestBed.configureTestingModule({
      imports: [RaceResultsTableComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(RaceResultsTableComponent);
    fixture.componentRef.setInput('results', [
      {
        position: 2,
        driverId: 'driver_gain',
        teamId: 'team_1',
        points: 18,
        gridPosition: 5,
        time: '+3.000',
        fastLap: null,
        retired: null,
        driver: { driverId: 'driver_gain', name: 'Driver', surname: 'Gain' },
        team: { teamId: 'team_1', teamName: 'Team One' },
      },
      {
        position: 6,
        driverId: 'driver_loss',
        teamId: 'team_1',
        points: 8,
        gridPosition: 2,
        time: '+5.000',
        fastLap: null,
        retired: null,
        driver: { driverId: 'driver_loss', name: 'Driver', surname: 'Loss' },
        team: { teamId: 'team_1', teamName: 'Team One' },
      },
      {
        position: null,
        driverId: 'driver_dnf',
        teamId: 'team_1',
        points: 0,
        gridPosition: 4,
        time: 'DNF',
        fastLap: null,
        retired: 'DNF',
        driver: { driverId: 'driver_dnf', name: 'Driver', surname: 'DNF' },
        team: { teamId: 'team_1', teamName: 'Team One' },
      },
      {
        position: 7,
        driverId: 'driver_steady',
        teamId: 'team_1',
        points: 6,
        gridPosition: 7,
        time: '+6.000',
        fastLap: null,
        retired: null,
        driver: { driverId: 'driver_steady', name: 'Driver', surname: 'Steady' },
        team: { teamId: 'team_1', teamName: 'Team One' },
      },
    ]);
    fixture.detectChanges();

    const changes = Array.from(
      fixture.nativeElement.querySelectorAll('tbody tr .position-change'),
    ) as HTMLElement[];
    expect(changes.map((cell) => cell.textContent.trim())).toEqual(['+3 ↑', '-4 ↓', '—', '0=']);
    expect(changes[0].classList).toContain('position-gain');
    expect(changes[1].classList).toContain('position-loss');
  });

  it('uses gold, silver, and bronze for the podium positions', async () => {
    await TestBed.configureTestingModule({
      imports: [RaceResultsTableComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(RaceResultsTableComponent);
    fixture.componentRef.setInput(
      'results',
      [1, 2, 3].map((position) => ({
        position,
        driverId: `driver_${position}`,
        teamId: 'team_1',
        points: 0,
        gridPosition: position,
        time: 'Finished',
        fastLap: null,
        retired: null,
        driver: { driverId: `driver_${position}`, name: 'Driver', surname: `${position}` },
        team: { teamId: 'team_1', teamName: 'Team One' },
      })),
    );
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('tbody tr:nth-child(1) .position-gold'),
    ).not.toBeNull();
    expect(
      fixture.nativeElement.querySelector('tbody tr:nth-child(2) .position-silver'),
    ).not.toBeNull();
    expect(
      fixture.nativeElement.querySelector('tbody tr:nth-child(3) .position-bronze'),
    ).not.toBeNull();
  });

  it('highlights a favorite by driver or team and reports a DNF status', async () => {
    await TestBed.configureTestingModule({
      imports: [RaceResultsTableComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(RaceResultsTableComponent);
    const result = {
      position: null,
      driverId: 'driver_1',
      teamId: 'team_1',
      points: 0,
      gridPosition: 4,
      time: 'DNF',
      fastLap: null,
      retired: null,
      driver: { driverId: 'driver_1', name: 'Driver', surname: 'One' },
      team: { teamId: 'team_1', teamName: 'Team One' },
    };
    fixture.componentRef.setInput('results', [result]);
    fixture.componentRef.setInput('favoriteDriverId', 'driver_1');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('tbody tr').classList).toContain('favorite-result');
    expect(fixture.nativeElement.textContent).toContain('FAVORITE');
    expect(fixture.nativeElement.textContent).toContain('DNF');

    fixture.componentRef.setInput('favoriteDriverId', null);
    fixture.componentRef.setInput('favoriteTeamId', 'team_1');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('tbody tr').classList).toContain('favorite-result');
  });
});
