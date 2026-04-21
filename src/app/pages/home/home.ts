import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TriviaService } from '../../services/trivia.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './home.html',
  styles: `
    :host {
      display: block;
    }
  `,
})
export class Home {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  protected readonly triviaService = inject(TriviaService);

  protected readonly isStarting = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly difficultyOptions = [
    { value: '', label: 'Any difficulty' },
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' },
  ];

  protected readonly form = this.fb.nonNullable.group({
    amount: [10, [Validators.required, Validators.min(5), Validators.max(20)]],
    category: [''],
    difficulty: [''],
  });

  protected async startQuiz() {
    if (this.form.invalid || this.isStarting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isStarting.set(true);
    this.errorMessage.set('');

    const { amount, category, difficulty } = this.form.getRawValue();

    try {
      await this.triviaService.startSession(
        amount,
        category ? Number(category) : null,
        difficulty || null,
      );

      await this.router.navigate(['/quiz']);
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error ? error.message : 'The quiz could not be started. Please try again.',
      );
    } finally {
      this.isStarting.set(false);
    }
  }
}
