import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Quiz } from './pages/quiz/quiz';
import { Result } from './pages/result/result';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'OpenTrivia | Start',
  },
  {
    path: 'quiz',
    component: Quiz,
    title: 'OpenTrivia | Quiz',
  },
  {
    path: 'result',
    component: Result,
    title: 'OpenTrivia | Resultaat',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
