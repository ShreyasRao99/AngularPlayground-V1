import { Difficulty } from './questions-type';

export interface ChapterReviewQuestion {
  question: string;
  answer: string;
}

export interface SystemDesignChapter {
  id: string;
  sourceId: string;
  title: string;
  difficulty: Difficulty;
  chapter: string;
  reviewQuestions: ChapterReviewQuestion[];
}
