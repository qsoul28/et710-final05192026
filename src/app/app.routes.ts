import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Calculator } from './calculator/calculator';
import { YachtGame } from './yacht-game/yacht-game';
import { Resume } from './resume/resume';

export const routes: Routes = [
  {
    path: '',
    component: Home
  },
  {
    path: 'calculator',
    component: Calculator
  },
  {
    path: 'yahtzee',
    component: YachtGame
  },
  {
    path: 'resume',
    component: Resume
  },
  {
    path: '**',
    redirectTo: ''
  }
];