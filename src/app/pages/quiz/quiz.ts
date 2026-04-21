import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TriviaService } from '../../services/trivia.service';

@Component({
  selector: 'app-quiz',
  imports: [CommonModule],
  templateUrl: './quiz.html',
  styles: `
    :host {
      display: block;
    }
  `,
})
export class Quiz {
  private readonly router = inject(Router);
  protected readonly triviaService = inject(TriviaService);

  protected readonly currentIndex = signal(0);
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal('');

  protected readonly session = this.triviaService.currentSession;
  protected readonly questions = computed(() => this.session()?.questions ?? []);
  protected readonly totalQuestions = computed(() => this.questions().length);
  protected readonly currentQuestion = computed(
    () => this.questions()[this.currentIndex()] ?? null,
  );
  protected readonly selectedAnswer = computed(() => {
    const question = this.currentQuestion();
    return question ? (this.triviaService.userAnswers()[question.id] ?? null) : null;
  });
  protected readonly progressValue = computed(() => {
    const total = this.totalQuestions();
    const selectedAnswer = this.selectedAnswer();
    const valueForThisQuestion = +!!selectedAnswer;
    return total ? ((this.currentIndex() + valueForThisQuestion) / total) * 100 : 0;
  });
  protected readonly isLastQuestion = computed(
    () => this.currentIndex() === this.totalQuestions() - 1,
  );

  constructor() {
    effect(() => {
      if (!this.triviaService.hasActiveSession()) {
        void this.router.navigate(['/']);
      }
    });
  }

  protected chooseAnswer(answer: string) {
    const question = this.currentQuestion();

    if (!question) {
      return;
    }

    this.triviaService.setAnswer(question.id, answer);
    this.errorMessage.set('');
  }

  protected async goNext() {
    if (!this.selectedAnswer()) {
      this.errorMessage.set('Choose an answer before continuing.');
      return;
    }

    if (this.isLastQuestion()) {
      await this.submit();
      return;
    }

    this.currentIndex.update((index) => index + 1);
    this.errorMessage.set('');
  }

  protected goBack() {
    if (this.currentIndex() === 0) {
      return;
    }

    this.currentIndex.update((index) => index - 1);
    this.errorMessage.set('');
  }

  private async submit() {
    this.isSubmitting.set(true);
    this.errorMessage.set('');

    try {
      await this.triviaService.submitAnswers();
      await this.router.navigate(['/result']);
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error ? error.message : 'Submitting answers failed. Please try again.',
      );
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
