import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { PointsComparisonRow } from '../../models/points.models';

interface ComparisonPlotPoint extends PointsComparisonRow {
  xPercent: number;
  firstY: number;
  secondY: number;
}

@Component({
  selector: 'app-points-comparison',
  imports: [TranslatePipe],
  templateUrl: './points-comparison.html',
  styleUrl: './points-comparison.scss',
})
export class PointsComparisonComponent {
  readonly firstId = input<string | null>(null);
  readonly secondId = input<string | null>(null);
  readonly firstName = input<string | null>(null);
  readonly secondName = input<string | null>(null);
  readonly firstTotal = input(0);
  readonly secondTotal = input(0);
  readonly rows = input<PointsComparisonRow[]>([]);
  readonly loading = input(false);
  readonly calendarLoading = input(false);
  readonly error = input<string | null>(null);
  readonly firstIdChange = output<string | null>();
  readonly secondIdChange = output<string | null>();

  readonly gap = computed(() => this.firstTotal() - this.secondTotal());
  readonly chartWidth = computed(() => Math.max(760, this.rows().length * 58 + 80));
  readonly plotPoints = computed<ComparisonPlotPoint[]>(() => {
    const rows = this.rows();
    const maximum = Math.max(1, ...rows.flatMap((row) => [row.firstTotal, row.secondTotal]));
    const left = 32;
    const right = 968;
    const top = 24;
    const bottom = 220;

    return rows.map((row, index) => {
      const x = rows.length === 1 ? 500 : left + (index / (rows.length - 1)) * (right - left);
      return {
        ...row,
        xPercent: x / 10,
        firstY: bottom - (row.firstTotal / maximum) * (bottom - top),
        secondY: bottom - (row.secondTotal / maximum) * (bottom - top),
      };
    });
  });
  readonly firstLine = computed(() =>
    this.plotPoints()
      .map((point) => `${point.xPercent * 10},${point.firstY}`)
      .join(' '),
  );
  readonly secondLine = computed(() =>
    this.plotPoints()
      .map((point) => `${point.xPercent * 10},${point.secondY}`)
      .join(' '),
  );

  formatGap(gap: number): string {
    return gap > 0 ? `+${gap}` : String(gap);
  }
}
