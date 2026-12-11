import { NextResponse } from 'next/server';
import { getDuels, saveDuels, computeDuelSnapshot } from '@/utils/duelStorage';
import { DuelGame } from '@/types/duel';
import { isAdminRequest } from '@/utils/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const nowMs = Date.now();
  const duels = getDuels().map((d) => computeDuelSnapshot(d, nowMs));
  return NextResponse.json(duels, {
    headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
  });
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const rawQuestion = typeof body.question === 'string' ? body.question.trim() : '';
    if (!rawQuestion) {
      return NextResponse.json({ error: 'Question or category is required' }, { status: 400 });
    }

    const parsedDuration = Math.floor(Number(body.duration_seconds));
    const durationSeconds = Number.isFinite(parsedDuration)
      ? Math.min(3600, Math.max(5, parsedDuration))
      : 60;

    const now = new Date().toISOString();
    const id = `duel-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newDuel: DuelGame = {
      id,
      question: rawQuestion,
      duration_seconds: durationSeconds,
      player1_name: '',
      player2_name: '',
      player1_remaining_ms: durationSeconds * 1000,
      player2_remaining_ms: durationSeconds * 1000,
      active_player: 1,
      state: 'lobby',
      turn_started_at: null,
      winner: null,
      loser: null,
      host_session_token: null,
      created_at: now,
      updated_at: now,
    };

    const duels = getDuels();
    duels.unshift(newDuel);
    saveDuels(duels);

    return NextResponse.json(newDuel);
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to create duel' },
      { status: 500 }
    );
  }
}
