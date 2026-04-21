import { Question } from './question';

export interface QuizSession {
  sessionId: string;
  questions: Question[];
}
