import { Component, computed, input } from '@angular/core';

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

@Component({
  selector: 'app-progress-ring',
  template: `
    <svg
      viewBox="0 0 120 120"
      role="progressbar"
      [attr.aria-valuenow]="percent()"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <circle class="track" cx="60" cy="60" [attr.r]="radius" />
      <circle
        class="bar"
        cx="60"
        cy="60"
        [attr.r]="radius"
        [attr.stroke-dasharray]="circumference"
        [attr.stroke-dashoffset]="offset()"
      />
    </svg>
    <div class="label"><ng-content /></div>
  `,
  styles: `
    :host {
      position: relative;
      display: inline-block;
      width: 180px;
      height: 180px;
    }
    svg {
      width: 100%;
      height: 100%;
      transform: rotate(-90deg);
    }
    circle {
      fill: none;
      stroke-width: 10;
    }
    .track {
      stroke: rgba(var(--ion-color-primary-rgb), 0.15);
    }
    .bar {
      stroke: var(--ion-color-primary);
      stroke-linecap: round;
      transition: stroke-dashoffset 0.8s ease-out;
    }
    .label {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
    }
  `,
})
export class ProgressRingComponent {
  readonly value = input(0);

  protected readonly radius = RADIUS;
  protected readonly circumference = CIRCUMFERENCE;
  protected readonly clamped = computed(() => Math.min(1, Math.max(0, this.value())));
  protected readonly offset = computed(() => CIRCUMFERENCE * (1 - this.clamped()));
  protected readonly percent = computed(() => Math.round(this.clamped() * 100));
}
