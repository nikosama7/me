import { TestBed } from '@angular/core/testing';
import { StandingRow } from '../../models/f1-api.models';
import { StandingsTableComponent } from './standings-table';

describe('StandingsTableComponent', () => {
  it('reserves the driver number column when a number is missing', async () => {
    await TestBed.configureTestingModule({
      imports: [StandingsTableComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(StandingsTableComponent);
    fixture.componentRef.setInput('rows', [
      { position: 1, name: 'Driver One', detail: 'Team One', points: 25, wins: 1, number: 7 },
      { position: 2, name: 'Driver Two', detail: 'Team Two', points: 18, wins: 0 },
    ]);
    fixture.componentRef.setInput('category', 'DRIVER');
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector(
        'tbody tr:nth-child(2) .driver-number-placeholder[aria-hidden="true"]',
      ),
    ).not.toBeNull();
  });

  it('renders standings and the selected category', async () => {
    await TestBed.configureTestingModule({
      imports: [StandingsTableComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(StandingsTableComponent);
    fixture.componentRef.setInput('rows', [
      { position: 1, name: 'Driver One', detail: 'Team One', points: 25, wins: 1, number: 7 },
    ]);
    fixture.componentRef.setInput('category', 'DRIVER');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('th:nth-child(2)').textContent).toContain('DRIVER');
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('Driver One');
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('25');
    expect(fixture.nativeElement.querySelector('.position-cell .position-gold')).not.toBeNull();
  });

  it('emits the selected standing row for keyboard and pointer selection', async () => {
    await TestBed.configureTestingModule({
      imports: [StandingsTableComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(StandingsTableComponent);
    const row = {
      id: 'driver_1',
      position: 1,
      name: 'Driver One',
      detail: 'Team One',
      points: 25,
      wins: 1,
    };
    fixture.componentRef.setInput('rows', [row]);
    const selected: StandingRow[] = [];
    const compared: StandingRow[] = [];
    fixture.componentInstance.rowSelected.subscribe((standing) => selected.push(standing));
    fixture.componentInstance.comparisonToggled.subscribe((standing) => compared.push(standing));
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.compare-action') as HTMLButtonElement).click();
    expect(compared).toEqual([row]);
    expect(selected).toEqual([]);
    expect(
      fixture.nativeElement.querySelector('.compare-action').closest('.standing-competitor'),
    ).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.standing-points-row')).toBeNull();

    const tableRow = fixture.nativeElement.querySelector('tbody tr') as HTMLTableRowElement;
    tableRow.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

    expect(selected).toEqual([row]);
  });
});
