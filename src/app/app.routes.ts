import { Routes } from '@angular/router';
import { Home, Quiz, Result } from './pages';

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
