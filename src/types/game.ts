export interface GameSession {
  id: string;
  playerId: string;
  categoryId: string;
  score: number;
  correctAnswers: number;
  wrongAnswers: number;
  usedWords: string[];
  startedAt: Date;
  endedAt?: Date;
}

export interface GameResult {
  score: number;
  correctAnswers: number;
  wrongAnswers: number;
  totalWords: number;
}