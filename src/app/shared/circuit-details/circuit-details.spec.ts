import { TestBed } from '@angular/core/testing';
import { CircuitDetailsComponent } from './circuit-details';

describe('CircuitDetailsComponent', () => {
  it('formats circuit metrics and provides fallbacks for missing data', async () => {
    await TestBed.configureTestingModule({
      imports: [CircuitDetailsComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(CircuitDetailsComponent);
    fixture.componentRef.setInput('circuit', {
      circuitId: 'circuit_1',
      circuitName: 'Test Circuit',
      city: 'Test City',
      country: 'Belgium',
      circuitLength: 5300,
      corners: 12,
      fastestLapDriverId: 'driver_one',
      fastestLapYear: 2020,
      lapRecord: '1:20.000',
      firstParticipationYear: 1950,
    });
    fixture.componentRef.setInput('laps', 57);
    fixture.componentRef.setInput('pastWinners', [
      {
        year: 2019,
        driver: { driverId: 'driver_1', name: 'Driver', surname: 'One' },
      },
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('5.300 km');
    expect(fixture.nativeElement.textContent).toContain('302.100 km');
    expect(fixture.nativeElement.textContent).toContain('57');
    expect(fixture.nativeElement.textContent).toContain('2019');
    expect(fixture.nativeElement.textContent).toContain('Driver One');
    expect(fixture.nativeElement.textContent).toContain('Driver One');
    expect(fixture.nativeElement.textContent).toContain('12');
    expect(fixture.nativeElement.querySelector('.circuit-flag img').src).toBe(
      'https://flagsapi.com/BE/flat/64.png',
    );

    fixture.componentRef.setInput('circuit', {
      circuitId: 'circuit_2',
      circuitName: 'No Data Circuit',
      city: 'Test City',
      country: 'Test Country',
      circuitLength: null,
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Not available');
    expect(fixture.nativeElement.textContent).toContain('—');
  });
});
