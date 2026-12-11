import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import {
  getDuels,
  saveDuels,
  getDuelById,
  computeDuelSnapshot,
  startDuelTransition,
  passDuelTurnTransition,
  togglePauseDuelTransition,
  resetDuelTransition,
} from '@/utils/duelStorage';
import { isAdminRequest } from '@/utils/adminAuth';

export const dynamic = 'force-dynamic';

function readDuelHostToken(request: Request, id: string): string | null {
  const { searchParams } = new URL(request.url);
  const qToken = searchParams.get('host_token');
  if (qToken) return qToken;
  const cookieHeader = request.headers.get('cookie') || '';
  const cookieName = `cssc_duel_host_${id}=`;
  const match = cookieHeader
    .split(';')
    .map((p) => p.trim())
    .find((p) => p.startsWith(cookieName));
  return match ? match.slice(cookieName.length) : null;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const duel = getDuelById(id);
  if (!duel) {
    return NextResponse.json({ error: 'Duel not found' }, { status: 404 });
  }

  const nowMs = Date.now();
  const snap = computeDuelSnapshot(duel, nowMs);

  // Persist countdown->running or running->finished transitions
  if (
    (snap.state === 'finished' && duel.state === 'running') ||
    (snap.state === 'running' && duel.state === 'countdown')
  ) {
    const duels = getDuels();
    const idx = duels.findIndex((d) => d.id === id);
    if (idx !== -1) {
      duels[idx] = { ...snap, updated_at: new Date(nowMs).toISOString() };
      saveDuels(duels);
    }
  }

  const isAdmin = isAdminRequest(request);
  const callerToken = readDuelHostToken(request, id);
  const hasMatchingHostToken =
    Boolean(snap.host_session_token) && callerToken === snap.host_session_token;

  // If the duel has already started (or finished) and caller does not hold the active lobby token,
  // display Invalid Lobby – Game Already Started.
  if (snap.state !== 'lobby' && !hasMatchingHostToken && !isAdmin) {
    return NextResponse.json(
      {
        id: snap.id,
        invalid_lobby: true,
        state: snap.state,
        error: 'Invalid Lobby – Game Already Started',
      },
      {
        status: 403,
        headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
      }
    );
  }

  const { host_session_token: _secretToken, ...publicSnap } = snap;
  return NextResponse.json(
    {
      ...publicSnap,
      is_admin: isAdmin,
      serverTimeMs: nowMs,
    },
    {
      headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
    }
  );
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await request.json();
    const { action, player1_name, player2_name, host_token } = body;

    const duels = getDuels();
    const idx = duels.findIndex((d) => d.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Duel not found' }, { status: 404 });
    }

    const current = duels[idx];
    const nowMs = Date.now();
    const isAdmin = isAdminRequest(request);
    const callerToken = (typeof host_token === 'string' && host_token) || readDuelHostToken(request, id);

    if (action === 'reset') {
      if (!isAdmin) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const updated = resetDuelTransition(current, nowMs);
      duels[idx] = updated;
      saveDuels(duels);
      const { host_session_token: _t, ...pub } = updated;
      return NextResponse.json({ ...pub, is_admin: isAdmin, serverTimeMs: nowMs });
    }

    if (action === 'start') {
      if (current.state !== 'lobby') {
        return NextResponse.json(
          { error: 'Invalid Lobby – Game Already Started', invalid_lobby: true },
          { status: 409 }
        );
      }
      const newHostToken = randomUUID();
      const updated = startDuelTransition(
        current,
        String(player1_name || ''),
        String(player2_name || ''),
        newHostToken,
        nowMs
      );
      duels[idx] = updated;
      saveDuels(duels);

      const { host_session_token: _t, ...pub } = updated;
      const res = NextResponse.json({
        ...pub,
        host_token: newHostToken,
        is_admin: isAdmin,
        serverTimeMs: nowMs,
      });
      res.cookies.set(`cssc_duel_host_${id}`, newHostToken, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 8,
      });
      return res;
    }

    // Active game controls (pass / toggle_pause / expire) require either active lobby token or admin
    const hasMatchingHostToken =
      Boolean(current.host_session_token) && callerToken === current.host_session_token;
    if (!hasMatchingHostToken && !isAdmin) {
      return NextResponse.json(
        { error: 'Invalid Lobby – Game Already Started', invalid_lobby: true },
        { status: 403 }
      );
    }

    let updated = current;
    if (action === 'pass') {
      updated = passDuelTurnTransition(current, nowMs);
    } else if (action === 'toggle_pause') {
      updated = togglePauseDuelTransition(current, nowMs);
    } else if (action === 'sync') {
      updated = computeDuelSnapshot(current, nowMs);
      if (updated.state === 'finished' && current.state === 'running') {
        updated.updated_at = new Date(nowMs).toISOString();
      }
    } else {
      return NextResponse.json({ error: 'Invalid duel action' }, { status: 400 });
    }

    duels[idx] = updated;
    saveDuels(duels);
    const { host_session_token: _t, ...pub } = updated;
    return NextResponse.json({ ...pub, is_admin: isAdmin, serverTimeMs: nowMs });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to update duel' },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const duels = getDuels();
  const filtered = duels.filter((d) => d.id !== id);
  if (filtered.length === duels.length) {
    return NextResponse.json({ error: 'Duel not found' }, { status: 404 });
  }
  saveDuels(filtered);
  return NextResponse.json({ success: true });
}
