import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {Catalog} from '../../core/catalog';
import {AlgorithmCard} from './algorithm-card';
import {HeroBoard} from './hero-board';
import {UpcomingCard} from './upcoming-card';

@Component({
  selector: 'onyx-home',
  imports: [RouterLink, HeroBoard, AlgorithmCard, UpcomingCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly catalog = inject(Catalog);

  protected readonly steps = [
    {title: 'Обзор', text: 'Как он думает: идея без воды, где силён и где ошибается.'},
    {title: 'Играть', text: 'Визуализация-игра: ставь препятствия и смотри, как он ищет. Работает с телефона.'},
    {title: 'Код', text: 'Короткая реализация на TypeScript и Python с разбором по шагам и тестами.'},
  ];
}
