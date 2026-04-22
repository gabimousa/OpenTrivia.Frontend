import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Result } from './result';
import { TriviaService } from '../../services';
import { signal } from '@angular/core';
import { vi } from 'vitest';

describe('Result Component', () => {
  let component: Result;
  let fixture: ComponentFixture<Result>;
  let router: Router;
  let mockTriviaService: any;

  beforeEach(async () => {
    mockTriviaService = {
      latestResult: signal({
        score: 8,
        totalQuestions: 10,
        results: []
      }),
      resetState: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [Result],
      providers: [
        provideRouter([]),
        { provide: TriviaService, useValue: mockTriviaService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Result);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);

    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('should create the component', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should redirect to home if no result', () => {
    mockTriviaService.latestResult.set(null);
    fixture.detectChanges();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should calculate score ratio correctly', () => {
    fixture.detectChanges();
    const comp = component as any;
    expect(comp.scoreRatio()).toBe(80);
  });

  it('should call resetState and navigate home on playAgain', async () => {
    fixture.detectChanges();
    const comp = component as any;
    
    await comp.playAgain();

    expect(mockTriviaService.resetState).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });
});
