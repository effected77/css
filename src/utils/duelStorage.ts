import fs from 'fs';
import path from 'path';
import { DuelGame } from '@/types/duel';

const DUELS_FILE = path.join(process.cwd(), 'src', 'duels.json');

export function getDuels(): DuelGame[] {
  try {
    if (!fs.existsSync(DUELS_FILE)) {
      fs.writeFileSync(DUELS_FILE, '[]', 'utf8');
      return [];
    }
    const raw = fs.readFileSync(DUELS_FILE, 'utf8');
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error reading duels.json:', err);
    return [];
  }
}

export function saveDuels(duels: DuelGame[]): void {
  const dir = path.dirname(DUELS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DUELS_FILE, JSON.stringify(duels, null, 2), 'utf8');
}

export function getDuelById(id: string): DuelGame | null {
  const duels = getDuels();
  return duels.find((d) => d.id === id) || null;
}

/**
 * Computes accurate remaining times based on elapsed wall-clock time since turn_started_at.
 * Never mutates the input object; returns a fresh snapshot.
 */
export function computeDuelSnapshot(duel: DuelGame, nowMs = Date.now()): DuelGame {
  let effective = duel;

  if (effective.state === 'countdown' && effective.countdown_ends_at != null) {
    if (nowMs < effective.countdown_ends_at) {
      return {
        ...effective,
        player1_remaining_ms: Math.max(0, effective.player1_remaining_ms),
        player2_remaining_ms: Math.max(0, effective.player2_remaining_ms),
      };
    }
    effective = {
      ...effective,
      state: 'running',
      turn_started_at: effective.countdown_ends_at,
      countdown_ends_at: null,
    };
  }

  if (effective.state !== 'running' || effective.turn_started_at === null) {
    return {
      ...effective,
      player1_remaining_ms: Math.max(0, effective.player1_remaining_ms),
      player2_remaining_ms: Math.max(0, effective.player2_remaining_ms),
    };
  }

  const elapsedMs = Math.max(0, nowMs - effective.turn_started_at);
  let p1Ms = Math.max(0, effective.player1_remaining_ms);
  let p2Ms = Math.max(0, effective.player2_remaining_ms);

  if (effective.active_player === 1) {
    p1Ms = Math.max(0, p1Ms - elapsedMs);
  } else {
    p2Ms = Math.max(0, p2Ms - elapsedMs);
  }

  const activeRemaining = effective.active_player === 1 ? p1Ms : p2Ms;
  if (activeRemaining <= 0) {
    const loser = effective.active_player;
    const winner: 1 | 2 = loser === 1 ? 2 : 1;
    return {
      ...effective,
      player1_remaining_ms: p1Ms,
      player2_remaining_ms: p2Ms,
      state: 'finished',
      turn_started_at: null,
      winner,
      loser,
    };
  }

  return {
    ...effective,
    player1_remaining_ms: p1Ms,
    player2_remaining_ms: p2Ms,
  };
}

export function startDuelTransition(
  duel: DuelGame,
  player1Name: string,
  player2Name: string,
  hostToken: string,
  nowMs = Date.now(),
  startingPlayer?: 1 | 2
): DuelGame {
  const p1 = player1Name.trim();
  const p2 = player2Name.trim();
  if (!p1 || !p2) {
    throw new Error('Both player names are required to start the duel.');
  }
  if (duel.state !== 'lobby') {
    throw new Error('Invalid Lobby – Game Already Started');
  }
  const initialMs = Math.max(1000, duel.duration_seconds * 1000);
  const countdownSec = Math.max(0, duel.countdown_seconds ?? 3);
  const firstPlayer: 1 | 2 = startingPlayer ?? (Math.random() < 0.5 ? 1 : 2);

  if (countdownSec > 0) {
    return {
      ...duel,
      player1_name: p1,
      player2_name: p2,
      player1_remaining_ms: initialMs,
      player2_remaining_ms: initialMs,
      active_player: firstPlayer,
      state: 'countdown',
      countdown_seconds: countdownSec,
      countdown_ends_at: nowMs + countdownSec * 1000,
      turn_started_at: null,
      winner: null,
      loser: null,
      host_session_token: hostToken,
      updated_at: new Date(nowMs).toISOString(),
    };
  }

  return {
    ...duel,
    player1_name: p1,
    player2_name: p2,
    player1_remaining_ms: initialMs,
    player2_remaining_ms: initialMs,
    active_player: firstPlayer,
    state: 'running',
    countdown_seconds: 0,
    countdown_ends_at: null,
    turn_started_at: nowMs,
    winner: null,
    loser: null,
    host_session_token: hostToken,
    updated_at: new Date(nowMs).toISOString(),
  };
}

export function passDuelTurnTransition(duel: DuelGame, nowMs = Date.now()): DuelGame {
  const snap = computeDuelSnapshot(duel, nowMs);
  if (snap.state !== 'running') {
    return snap;
  }
  const nextPlayer: 1 | 2 = snap.active_player === 1 ? 2 : 1;
  return {
    ...snap,
    active_player: nextPlayer,
    state: 'running',
    turn_started_at: nowMs,
    updated_at: new Date(nowMs).toISOString(),
  };
}

export function togglePauseDuelTransition(duel: DuelGame, nowMs = Date.now()): DuelGame {
  const snap = computeDuelSnapshot(duel, nowMs);
  if (snap.state === 'running') {
    return {
      ...snap,
      state: 'paused',
      turn_started_at: null,
      updated_at: new Date(nowMs).toISOString(),
    };
  }
  if (snap.state === 'paused') {
    return {
      ...snap,
      state: 'running',
      turn_started_at: nowMs,
      updated_at: new Date(nowMs).toISOString(),
    };
  }
  return snap;
}

export function resetDuelTransition(duel: DuelGame, nowMs = Date.now()): DuelGame {
  const initialMs = Math.max(1000, duel.duration_seconds * 1000);
  return {
    ...duel,
    player1_name: '',
    player2_name: '',
    player1_remaining_ms: initialMs,
    player2_remaining_ms: initialMs,
    active_player: 1,
    state: 'lobby',
    countdown_ends_at: null,
    turn_started_at: null,
    winner: null,
    loser: null,
    host_session_token: null,
    updated_at: new Date(nowMs).toISOString(),
  };
}
