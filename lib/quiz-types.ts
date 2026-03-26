/**
 * Each question carries three distractors that must be the same *kind* of thing
 * as the correct answer (e.g. all animals, all planets, all numbers).
 */
export type QuizItem = {
  id: string;
  subject: "math" | "knowledge";
  /** Short label shown in the UI, e.g. "Animals", "Fractions" */
  category: string;
  question: string;
  correct: string;
  distractors: [string, string, string];
};

export type PreparedQuestion = {
  item: QuizItem;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
};
