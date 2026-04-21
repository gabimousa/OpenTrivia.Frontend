import { QuestionResult } from './question-result';

export interface QuizResult {
  score: number;
  totalQuestions: number;
  results: QuestionResult[];
}
