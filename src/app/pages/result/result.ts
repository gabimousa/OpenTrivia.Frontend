import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TriviaService } from '../../services/trivia.service';

@Component({
  selector: 'app-result',
  imports: [CommonModule],
  templateUrl: './result.html',
  styles: `
    :host {
      display: block;
    }
  `,
})
export class Result {
  private readonly router = inject(Router);
  protected readonly triviaService = inject(TriviaService);

  protected readonly result = this.triviaService.latestResult;
  protected readonly scoreRatio = computed(() => {
    const result = this.result();
    return result ? Math.round((result.score / result.totalQuestions) * 100) : 0;
  });

  constructor() {
    effect(() => {
      if (!this.result()) {
        void this.router.navigate(['/']);
      }
    });
  }

  protected async playAgain() {
    this.triviaService.resetState();
    await this.router.navigate(['/']);
  }
}
