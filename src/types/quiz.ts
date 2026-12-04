export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  points?: number;
}

export interface QuizParticipant {
  id: string;
  name: string;
  score: number;
  correct_count: number;
  total_questions: number;
  total_time_seconds: number;
  completed_at: string;
  rank?: number;
}

export interface RegisteredPlayer {
  id: string;
  name: string;
  registered_at: string;
}

export interface PlayerAnswer {
  player_id: string;
  question_index: number;
  selected_option: number;
  time_taken_ms: number;
  is_correct: boolean;
  points_awarded: number;
  submitted_at: string;
}

export type QuizState = 'closed' | 'waiting' | 'started' | 'finished' | 'winners';

export interface Quiz {
  id: string;
  title: string;
  description: string;
  starting_time: number; // in seconds (countdown after Start before Question 1, default 20)
  time_per_question: number; // in seconds
  time_between_questions: number; // in seconds (countdown between questions)
  state: QuizState;
  is_active: boolean;
  created_at: string;
  quiz_started_at?: string | null;
  winners_revealed?: boolean;
  rankings_resolved?: boolean;
  questions: QuizQuestion[];
  registered_players: RegisteredPlayer[];
  player_answers: PlayerAnswer[];
  participants: QuizParticipant[];
}
