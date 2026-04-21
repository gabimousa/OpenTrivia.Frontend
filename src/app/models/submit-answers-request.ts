export interface SubmitAnswersRequest {
  sessionId: string;
  answers: Record<string, string>;
}
