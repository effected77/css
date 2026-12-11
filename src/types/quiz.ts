export interface QuizOption {
  text: string;
  image_url?: string;
  image_large?: boolean;
  image_scale?: number;
  audio_url?: string;
  video_url?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  image_url?: string;
  image_large?: boolean;
  image_scale?: number;
  audio_url?: string;
  video_url?: string;
  options: (string | QuizOption)[];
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

export type QuizMode = 'live' | 'standard';
export type QuizState = 'closed' | 'waiting' | 'started' | 'finished' | 'winners';

export interface Quiz {
  id: string;
  title: string;
  description: string;
  quiz_mode?: QuizMode; // 'live' (synchronized competition) | 'standard' (solo self-paced)
  allow_retake?: boolean; // allow standard solo quiz participants to retake the quiz
  show_answer_immediately?: boolean; // standard solo quiz only: reveal right answer right after locking
  randomize_options?: boolean; // standard solo quiz only: randomize option order per attempt
  starting_time: number; // in seconds (countdown after Start before Question 1, default 20 for live, 0 for standard)
  time_per_question: number; // in seconds (0 = unlimited in standard mode)
  time_between_questions: number; // in seconds (0 = no wait time)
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
