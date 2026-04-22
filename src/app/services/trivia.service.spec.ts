import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { QuizResult, QuizSession } from '../models';
import { TriviaService } from './trivia.service';

describe('TriviaService', () => {
  let service: TriviaService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TriviaService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start a session and update state correctly', async () => {
    const mockSession: QuizSession = {
      sessionId: '123',
      questions: [
        {
          id: 'q1',
          questionText: 'Q1?',
          options: ['A', 'B'],
          type: 'multiple',
          category: 'General',
          difficulty: 'easy',
        },
      ],
    };

    const promise = service.startSession(10, 9, 'easy');

    const req = httpTestingController.expectOne((request) => {
      return (
        request.url === '/api/trivia/questions' &&
        request.params.get('amount') === '10' &&
        request.params.get('category') === '9' &&
        request.params.get('difficulty') === 'easy'
      );
    });

    expect(req.request.method).toBe('GET');
    req.flush(mockSession);

    const session = await promise;

    expect(session).toEqual(mockSession);
    expect(service.currentSession()).toEqual(mockSession);
    expect(service.hasActiveSession()).toBe(true);
    expect(service.quizConfig()).toEqual({ amount: 10, category: 9, difficulty: 'easy' });
    expect(service.userAnswers()).toEqual({});
    expect(service.latestResult()).toBeNull();
  });

  it('should format params correctly when category and difficulty are null', async () => {
    const promise = service.startSession(5, null, null);

    const req = httpTestingController.expectOne((request) => {
      return (
        request.url === '/api/trivia/questions' &&
        request.params.get('amount') === '5' &&
        !request.params.has('category') &&
        !request.params.has('difficulty')
      );
    });

    req.flush({ sessionId: '123', questions: [] });
    await promise;
  });

  it('should set an answer', () => {
    service.setAnswer('q1', 'Option A');
    expect(service.userAnswers()['q1']).toBe('Option A');

    service.setAnswer('q2', 'Option B');
    expect(service.userAnswers()['q2']).toBe('Option B');
  });

  it('should throw when submitting without an active session', async () => {
    await expect(service.submitAnswers()).rejects.toThrow('There is no active trivia session.');
  });

  it('should submit answers and update state correctly', async () => {
    const mockSession: QuizSession = {
      sessionId: 'session-1',
      questions: [
        {
          id: 'q1',
          questionText: 'Q1?',
          options: ['A', 'B'],
          type: 'multiple',
          category: 'General',
          difficulty: 'easy',
        },
      ],
    };
    const mockResult: QuizResult = {
      score: 1,
      totalQuestions: 1,
      results: [
        {
          questionId: 'q1',
          questionText: 'Q1?',
          isCorrect: true,
          correctAnswer: 'A',
          userAnswer: 'A',
        },
      ],
    };

    const startPromise = service.startSession(1, null, null);
    httpTestingController.expectOne('/api/trivia/questions?amount=1').flush(mockSession);
    await startPromise;
    service.setAnswer('q1', 'A');

    const submitPromise = service.submitAnswers();

    const req = httpTestingController.expectOne('/api/trivia/checkanswers');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      sessionId: 'session-1',
      answers: { q1: 'A' },
    });

    req.flush(mockResult);

    const result = await submitPromise;

    expect(result).toEqual(mockResult);
    expect(service.latestResult()).toEqual(mockResult);
  });

  it('should reset state correctly', async () => {
    const startPromise = service.startSession(1, null, null);
    httpTestingController.expectOne('/api/trivia/questions?amount=1').flush({
      sessionId: 's1',
      questions: [
        {
          id: 'q1',
          questionText: 'Q1',
          options: [],
          type: 'boolean',
          category: 'General',
          difficulty: 'easy',
        },
      ],
    });
    await startPromise;

    service.setAnswer('q1', 'True');

    const submitPromise = service.submitAnswers();
    httpTestingController
      .expectOne('/api/trivia/checkanswers')
      .flush({ score: 1, totalQuestions: 1, results: [] });
    await submitPromise;

    expect(service.currentSession()).not.toBeNull();
    expect(service.latestResult()).not.toBeNull();
    expect(service.userAnswers()).not.toEqual({});

    service.resetState();

    expect(service.currentSession()).toBeNull();
    expect(service.latestResult()).toBeNull();
    expect(service.userAnswers()).toEqual({});
  });
});
