import { TestBed } from '@angular/core/testing';
import { FavoritePickerComponent } from './favorite-picker';

describe('FavoritePickerComponent', () => {
  const options = [
    { id: 'driver_1', label: 'Driver One' },
    { id: 'driver_2', label: 'Driver Two' },
  ];

  it('emits a favorite selection from its searchable panel', async () => {
    await TestBed.configureTestingModule({
      imports: [FavoritePickerComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(FavoritePickerComponent);
    fixture.componentRef.setInput('label', 'FAVORITE DRIVER');
    fixture.componentRef.setInput('options', options);
    const selected: (string | null)[] = [];
    fixture.componentInstance.selectedIdChange.subscribe((id) => selected.push(id));
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.search-select-trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    const choices = fixture.nativeElement.querySelectorAll('[role="option"]');
    expect(choices.length).toBe(3);
    (choices[1] as HTMLButtonElement).click();

    expect(selected).toEqual(['driver_1']);
  });

  it('locks a selected favorite until its edit icon is pressed', async () => {
    await TestBed.configureTestingModule({
      imports: [FavoritePickerComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(FavoritePickerComponent);
    fixture.componentRef.setInput('label', 'FAVORITE DRIVER');
    fixture.componentRef.setInput('options', options);
    fixture.componentRef.setInput('selectedId', 'driver_1');
    fixture.componentInstance.selectedIdChange.subscribe((id) =>
      fixture.componentRef.setInput('selectedId', id),
    );
    fixture.detectChanges();

    let trigger = fixture.nativeElement.querySelector(
      '.search-select-trigger',
    ) as HTMLButtonElement;
    expect(trigger.disabled).toBe(true);

    const editButton = fixture.nativeElement.querySelector(
      '.favorite-edit-button',
    ) as HTMLButtonElement;
    editButton.click();
    fixture.detectChanges();
    trigger = fixture.nativeElement.querySelector('.search-select-trigger') as HTMLButtonElement;
    expect(trigger.disabled).toBe(false);

    trigger.click();
    fixture.detectChanges();
    const choices = fixture.nativeElement.querySelectorAll('[role="option"]');
    (choices[2] as HTMLButtonElement).click();
    fixture.detectChanges();
    editButton.click();
    fixture.detectChanges();

    trigger = fixture.nativeElement.querySelector('.search-select-trigger') as HTMLButtonElement;
    expect(trigger.textContent).toContain('Driver Two');
    expect(trigger.disabled).toBe(true);
  });
});
