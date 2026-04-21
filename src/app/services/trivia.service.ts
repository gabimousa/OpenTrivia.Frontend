import { HttpClient, HttpParams } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { QuizConfig } from '../models/quiz-config';
import { QuizResult } from '../models/quiz-result';
import { QuizSession } from '../models/quiz-session';
import { SubmitAnswersRequest } from '../models/submit-answers-request';
import { CATEGORY_OPTIONS } from './category-options';

@Injectable({ providedIn: 'root' })
export class TriviaService {
  private readonly http = inject(HttpClient);

  readonly currentSession = signal<QuizSession | null>(null);
  readonly userAnswers = signal<Record<string, string>>({});
  readonly latestResult = signal<QuizResult | null>(null);
  readonly quizConfig = signal<QuizConfig>({
    amount: 10,
    category: null,
    difficulty: null,
  });
  readonly categories = signal(CATEGORY_OPTIONS);

  readonly hasActiveSession = computed(
    () => this.currentSession() !== null && this.currentSession()!.questions.length > 0,
  );

  async startSession(amount: number, category: number | null, difficulty: string | null) {
    let params = new HttpParams().set('amount', amount);

    if (category !== null) {
      params = params.set('category', category);
    }

    if (difficulty) {
      params = params.set('difficulty', difficulty);
    }

    const session = await firstValueFrom(
      this.http.get<QuizSession>('/api/trivia/questions', { params }),
    );

    this.currentSession.set(session);
    this.userAnswers.set({});
    this.latestResult.set(null);
    this.quizConfig.set({ amount, category, difficulty });

    return session;
  }

  setAnswer(questionId: string, answer: string) {
    this.userAnswers.update((current) => ({
      ...current,
      [questionId]: answer,
    }));
  }

  async submitAnswers() {
    const session = this.currentSession();

    if (!session) {
      throw new Error('There is no active trivia session.');
    }

    const payload: SubmitAnswersRequest = {
      sessionId: session.sessionId,
      answers: this.userAnswers(),
    };

    const result = await firstValueFrom(
      this.http.post<QuizResult>('/api/trivia/checkanswers', payload),
    );

    this.latestResult.set(result);
    return result;
  }

  resetState() {
    this.currentSession.set(null);
    this.userAnswers.set({});
    this.latestResult.set(null);
  }
}
