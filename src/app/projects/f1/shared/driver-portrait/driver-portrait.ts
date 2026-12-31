import { Component, computed, input } from '@angular/core';
import { F1Driver } from '../../models/f1-api.models';
import { driverName } from '../f1-format';

type DriverPortraitVariant = 'row' | 'profile';

@Component({
  selector: 'app-driver-portrait',
  templateUrl: './driver-portrait.html',
  styleUrl: './driver-portrait.scss',
})
export class DriverPortraitComponent {
  readonly driver = input.required<F1Driver>();
  readonly variant = input<DriverPortraitVariant>('row');
  readonly name = computed(() => driverName(this.driver()));
  readonly initials = computed(
    () => this.driver().shortName || this.driver().surname.slice(0, 3).toUpperCase(),
  );

  hideBrokenImage(event: Event): void {
    if (event.target instanceof HTMLImageElement) {
      event.target.hidden = true;
    }
  }
}
