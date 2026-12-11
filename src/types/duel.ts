export type DuelState = 'lobby' | 'countdown' | 'running' | 'paused' | 'finished';

export interface DuelGame {
  id: string;
  question: string;
  duration_seconds: number;
  countdown_seconds?: number;
  countdown_ends_at?: number | null;
  player1_name: string;
  player2_name: string;
  player1_remaining_ms: number;
  player2_remaining_ms: number;
  active_player: 1 | 2;
  state: DuelState;
  turn_started_at: number | null;
  winner: 1 | 2 | null;
  loser: 1 | 2 | null;
  host_session_token: string | null;
  created_at: string;
  updated_at: string;
}
