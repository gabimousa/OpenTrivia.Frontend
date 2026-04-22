import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Home } from './home';
import { TriviaService } from '../../services';
import { signal } from '@angular/core';
import { vi } from 'vitest';

describe('Home Component', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;
  let router: Router;
  let mockTriviaService: any;

  beforeEach(async () => {
    mockTriviaService = {
      startSession: vi.fn(),
      categories: signal([{ id: 9, label: 'General Knowledge' }]),
    };

    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([]), { provide: TriviaService, useValue: mockTriviaService }],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);

    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the form with default values', () => {
    const comp = component as any;
    expect(comp.form.value.amount).toBe(10);
    expect(comp.form.value.category).toBe('');
    expect(comp.form.value.difficulty).toBe('');
  });

  it('should not submit if form is invalid', async () => {
    const comp = component as any;
    comp.form.controls.amount.setValue(2);

    await comp.startQuiz();

    expect(mockTriviaService.startSession).not.toHaveBeenCalled();
    expect(comp.form.touched).toBe(true);
  });

  it('should start session and navigate to quiz on successful form submission', async () => {
    const comp = component as any;
    mockTriviaService.startSession.mockResolvedValue({ sessionId: '123', questions: [] });

    comp.form.controls.amount.setValue(15);
    comp.form.controls.category.setValue('9');
    comp.form.controls.difficulty.setValue('hard');

    await comp.startQuiz();

    expect(mockTriviaService.startSession).toHaveBeenCalledWith(15, 9, 'hard');
    expect(router.navigate).toHaveBeenCalledWith(['/quiz']);
    expect(comp.isStarting()).toBe(false);
  });

  it('should handle start session error', async () => {
    const comp = component as any;
    mockTriviaService.startSession.mockRejectedValue(new Error('Network Error'));

    await comp.startQuiz();

    expect(mockTriviaService.startSession).toHaveBeenCalledWith(10, null, null);
    expect(router.navigate).not.toHaveBeenCalled();
    expect(comp.errorMessage()).toBe('Network Error');
    expect(comp.isStarting()).toBe(false);
  });
});
