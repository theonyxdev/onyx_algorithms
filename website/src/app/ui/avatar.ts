import {ChangeDetectionStrategy, Component, input} from '@angular/core';

/** The series' character: a rounded square with eyes, in the algorithm's colour. "?" when not revealed yet. */
@Component({
  selector: 'onyx-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 64 64" aria-hidden="true">
      <rect x="3" y="3" width="58" height="58" rx="17" [attr.fill]="color()" />
      @if (mystery()) {
        <text x="32" y="43" text-anchor="middle" font-size="30" font-weight="900" fill="#0b1119">?</text>
      } @else {
        <circle cx="23" cy="28" r="7.5" fill="#fff" />
        <circle cx="25.6" cy="28" r="3.4" fill="#0b1119" />
        <circle cx="41" cy="28" r="7.5" fill="#fff" />
        <circle cx="43.6" cy="28" r="3.4" fill="#0b1119" />
      }
    </svg>
  `,
  styles: `
    :host { display: inline-flex; flex: none; }
    svg { display: block; width: 100%; height: auto; }
    text { font-family: var(--sans); }
  `,
  host: {'[style.width.px]': 'size()'},
})
export class Avatar {
  readonly color = input('#ff5c5c');
  readonly size = input(64);
  readonly mystery = input(false);
}
