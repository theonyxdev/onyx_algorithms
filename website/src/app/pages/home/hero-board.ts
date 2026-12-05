import {ChangeDetectionStrategy, Component} from '@angular/core';

const CELL = 44;
const COLS = 9;
const ROWS = 7;
const WALLS = new Set(['6,1', '6,2', '6,3', '6,4', '6,5', '7,5']);
const TRAIL = new Set(['1,4', '2,4', '3,4', '4,4', '5,4', '5,3', '5,2', '5,1', '5,0', '6,0', '7,0', '7,1', '7,2', '7,3']);
const PATH: [number, number][] = [[1, 4], [5, 4], [5, 0], [7, 0], [7, 3]];
const center = (i: number) => i * CELL + CELL / 2;

/** Decorative board for the hero: the enemy's dashed path goes around the wall to you. */
@Component({
  selector: 'onyx-hero-board',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.viewBox]="viewBox" aria-hidden="true">
      @for (cell of cells; track cell.id) {
        <rect [attr.x]="cell.x + 3" [attr.y]="cell.y + 3" [attr.width]="size - 6" [attr.height]="size - 6" rx="8" [attr.fill]="cell.fill" />
      }
      <polyline class="path" [attr.points]="points" />
      <g [attr.transform]="enemyAt">
        <rect x="-18" y="-18" width="36" height="36" rx="10" fill="#ff5c5c" />
        <circle cx="-6.5" cy="-3" r="4.6" fill="#fff" /><circle cx="-5" cy="-3" r="2.1" fill="#0b1119" />
        <circle cx="6.5" cy="-3" r="4.6" fill="#fff" /><circle cx="8" cy="-3" r="2.1" fill="#0b1119" />
      </g>
      <circle [attr.cx]="you.x" [attr.cy]="you.y" r="16" fill="#6dd36b" />
      <text [attr.x]="you.x" [attr.y]="you.y + 5" text-anchor="middle">ты</text>
    </svg>
  `,
  styles: `
    :host {
      display: block; padding: 14px; border-radius: 24px;
      background: linear-gradient(180deg, #121821, #0e131a); border: 1px solid var(--line);
      box-shadow: 0 30px 80px -30px rgb(0 0 0 / .8);
      transform: perspective(1200px) rotateY(-8deg) rotateX(4deg);
    }
    svg { display: block; width: 100%; height: auto; }
    .path {
      fill: none; stroke: var(--red); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round;
      stroke-dasharray: 12 9; animation: march 1.2s linear infinite;
    }
    text { font: 900 14px var(--sans); fill: #0b1119; }
    @keyframes march { to { stroke-dashoffset: -21; } }
    @media (max-width: 900px) { :host { transform: none; } }
  `,
})
export class HeroBoard {
  protected readonly size = CELL;
  protected readonly viewBox = `0 0 ${COLS * CELL} ${ROWS * CELL}`;
  protected readonly cells = Array.from({length: COLS * ROWS}, (_, i) => {
    const x = i % COLS;
    const y = Math.floor(i / COLS);
    const id = `${x},${y}`;
    return {id, x: x * CELL, y: y * CELL, fill: WALLS.has(id) ? '#4a5463' : TRAIL.has(id) ? '#4a1f25' : '#151b24'};
  });
  protected readonly points = PATH.map(([x, y]) => `${center(x)},${center(y)}`).join(' ');
  protected readonly enemyAt = `translate(${center(1)} ${center(4)})`;
  protected readonly you = {x: center(7), y: center(3)};
}
