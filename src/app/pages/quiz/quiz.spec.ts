import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Quiz } from './quiz';
import { TriviaService } from '../../services';
import { signal } from '@angular/core';
import { vi } from 'vitest';

describe('Quiz Component', () => {
  let component: Quiz;
  let fixture: ComponentFixture<Quiz>;
  let router: Router;
  let mockTriviaService: any;

  beforeEach(async () => {
    mockTriviaService = {
      currentSession: signal({
        sessionId: '123',
        questions: [
          { id: 'q1', questionText: 'Question 1', options: ['A', 'B'], type: 'multiple', category: 'General', difficulty: 'easy' },
          { id: 'q2', questionText: 'Question 2', options: ['True', 'False'], type: 'boolean', category: 'General', difficulty: 'easy' }
        ]
      }),
      userAnswers: signal({}),
      hasActiveSession: vi.fn().mockReturnValue(true),
      setAnswer: vi.fn(),
      submitAnswers: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Quiz],
      providers: [
        provideRouter([]),
        { provide: TriviaService, useValue: mockTriviaService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Quiz);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);

    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('should create the component', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should redirect to home if no active session', () => {
    mockTriviaService.hasActiveSession.mockReturnValue(false);
    fixture.detectChanges(); 
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should set an answer', () => {
    fixture.detectChanges();
    const comp = component as any;
    
    comp.chooseAnswer('A');
    expect(mockTriviaService.setAnswer).toHaveBeenCalledWith('q1', 'A');
    expect(comp.errorMessage()).toBe('');
  });

  it('should navigate through questions', () => {
    fixture.detectChanges();
    const comp = component as any;
    
    mockTriviaService.userAnswers.set({ 'q1': 'A' });
    fixture.detectChanges();

    comp.goNext();
    expect(comp.currentIndex()).toBe(1);

    comp.goBack();
    expect(comp.currentIndex()).toBe(0);
  });

  it('should require choosing an answer before next', async () => {
    fixture.detectChanges();
    const comp = component as any;
    
    await comp.goNext(); 
    
    expect(comp.errorMessage()).toBe('Choose an answer before continuing.');
    expect(comp.currentIndex()).toBe(0);
  });

  it('should submit on last question', async () => {
    fixture.detectChanges();
    const comp = component as any;
    
    comp.currentIndex.set(1); 
    mockTriviaService.userAnswers.set({ 'q1': 'A', 'q2': 'True' });
    fixture.detectChanges();

    await comp.goNext();

    expect(mockTriviaService.submitAnswers).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/result']);
  });

  it('should handle submit error', async () => {
    fixture.detectChanges();
    const comp = component as any;
    
    comp.currentIndex.set(1);
    mockTriviaService.userAnswers.set({ 'q1': 'A', 'q2': 'True' });
    mockTriviaService.submitAnswers.mockRejectedValue(new Error('Submit error'));
    
    await comp.goNext();

    expect(mockTriviaService.submitAnswers).toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(comp.errorMessage()).toBe('Submit error');
  });
});
