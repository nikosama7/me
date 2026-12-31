import { TestBed } from '@angular/core/testing';
import { DriverPortraitComponent } from './driver-portrait';

describe('DriverPortraitComponent', () => {
  it('uses the API image and accessible driver name', async () => {
    await TestBed.configureTestingModule({
      imports: [DriverPortraitComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(DriverPortraitComponent);
    fixture.componentRef.setInput('driver', {
      driverId: 'driver_1',
      name: 'Driver',
      surname: 'One',
      image: 'https://example.test/driver.jpg',
    });
    fixture.detectChanges();

    const image = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(image.src).toBe('https://example.test/driver.jpg');
    expect(image.alt).toBe('Driver One');
  });

  it('shows initials when the API has no image URL', async () => {
    await TestBed.configureTestingModule({
      imports: [DriverPortraitComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(DriverPortraitComponent);
    fixture.componentRef.setInput('driver', {
      driverId: 'driver_1',
      name: 'Driver',
      surname: 'One',
      shortName: 'ONE',
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.querySelector('.driver-initials').textContent).toBe('ONE');
  });
});
