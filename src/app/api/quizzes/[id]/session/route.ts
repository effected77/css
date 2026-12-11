import { NextResponse } from 'next/server';
import { getQuizzes, saveQuizzes, getQuizById, getQuizPhase, computeScores, normalizeQuizQuestion } from '@/utils/quizStorage';
import { QuizMode } from '@/types/quiz';
import { isAdminRequest } from '@/utils/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const quiz = getQuizById(id);
  if (!quiz) {
    return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
  }

  const quizMode: QuizMode = quiz.quiz_mode === 'standard' ? 'standard' : 'live';
  const phaseData = getQuizPhase(quiz);

  // If question is active, include current question WITHOUT correct_answer
  let currentQuestion = null;
  if (phaseData.state === 'started' && phaseData.phase === 'question') {
    const rawQ = quiz.questions[phaseData.questionIndex];
    if (rawQ) {
      const q = normalizeQuizQuestion(rawQ, phaseData.questionIndex);
      currentQuestion = {
        id: q.id,
        question: q.question,
        image_url: q.image_url,
        image_large: q.image_large,
        image_scale: q.image_scale,
        audio_url: q.audio_url,
        video_url: q.video_url,
        options: q.options,
        index: phaseData.questionIndex,
        total: quiz.questions.length,
      };
    }
  }

  // For standard solo quizzes, send all questions (include correct_answer ONLY if show_answer_immediately is enabled)
  const includeCorrectForStandard = quizMode === 'standard' && Boolean(quiz.show_answer_immediately);
  const standardQuestions =
    quizMode === 'standard' && quiz.state !== 'closed'
      ? quiz.questions.map((rawQ, idx) => {
          const q = normalizeQuizQuestion(rawQ, idx);
          return {
            id: q.id,
            question: q.question,
            image_url: q.image_url,
            image_large: q.image_large,
            image_scale: q.image_scale,
            audio_url: q.audio_url,
            video_url: q.video_url,
            options: q.options,
            ...(includeCorrectForStandard ? { correct_answer: q.correct_answer } : {}),
            points: q.points ?? 1000,
            index: idx,
            total: quiz.questions.length,
          };
        })
      : null;

  // Only the host's explicit reveal action may publish the rankings.
  const isWinnersRevealed = Boolean(quiz.winners_revealed);

  return NextResponse.json(
    {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      quiz_mode: quizMode,
      allow_retake: Boolean(quiz.allow_retake),
      show_answer_immediately: quizMode === 'standard' ? Boolean(quiz.show_answer_immediately) : false,
      randomize_options: quizMode === 'standard' ? Boolean(quiz.randomize_options) : false,
      starting_time: quiz.starting_time ?? (quizMode === 'standard' ? 0 : 20),
      time_per_question: quiz.time_per_question ?? (quizMode === 'standard' ? 0 : 20),
      time_between_questions: quiz.time_between_questions ?? (quizMode === 'standard' ? 0 : 5),
      state: quiz.state,
      quiz_started_at: quiz.quiz_started_at,
      serverTimeMs: Date.now(),
      totalQuestions: quiz.questions.length,
      registeredCount: (quiz.registered_players || []).length,
      phaseData,
      currentQuestion,
      standardQuestions,
      winners_revealed: isWinnersRevealed,
      participants: isWinnersRevealed ? (quiz.participants?.length ? quiz.participants : computeScores(quiz, true)) : null,
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}

// Player registration: players must register before quiz starts!
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await request.json();
    const { name, player_id } = body;

    const quizzes = getQuizzes();
    const index = quizzes.findIndex((q) => q.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    const quiz = quizzes[index];

    if (quiz.state === 'closed') {
      return NextResponse.json({ error: 'This quiz is currently closed.' }, { status: 403 });
    }

    // Reconnecting player with existing player_id
    if (player_id) {
      const existing = (quiz.registered_players || []).find((p) => p.id === player_id);
      if (existing) {
        return NextResponse.json({
          success: true,
          player_id: existing.id,
          name: existing.name,
          reconnected: true,
        });
      }
    }

    // Late joiner check: if quiz has already started or finished, reject new registrations!
    if (quiz.state !== 'waiting') {
      return NextResponse.json(
        { error: 'Registration closed. The quiz has already started; late participants cannot join.' },
        { status: 403 }
      );
    }

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Name is required to join' }, { status: 400 });
    }

    const trimmedName = name.trim();
    const newPlayerId = `player_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    quiz.registered_players = quiz.registered_players || [];
    quiz.registered_players.push({
      id: newPlayerId,
      name: trimmedName,
      registered_at: new Date().toISOString(),
    });

    quizzes[index] = quiz;
    saveQuizzes(quizzes);

    return NextResponse.json({
      success: true,
      player_id: newPlayerId,
      name: trimmedName,
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || 'Failed to register player' }, { status: 500 });
  }
}

// Admin session control
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const { action } = body;

    const quizzes = getQuizzes();
    const index = quizzes.findIndex((q) => q.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    const quiz = quizzes[index];

    switch (action) {
      case 'open_registration':
        quiz.state = 'waiting';
        quiz.is_active = true;
        break;

      case 'start':
        quiz.state = 'started';
        quiz.quiz_started_at = new Date().toISOString();
        quiz.winners_revealed = false;
        quiz.rankings_resolved = false;
        quiz.participants = [];
        break;

      case 'finish':
        quiz.state = 'finished';
        if (!quiz.rankings_resolved) {
          quiz.participants = computeScores(quiz, true);
          quiz.rankings_resolved = true;
        }
        break;

      case 'reveal_winners':
        // Admin decides to reveal winners/rankings to all participants!
        quiz.winners_revealed = true;
        quiz.state = 'winners';
        if (!quiz.rankings_resolved) {
          quiz.participants = computeScores(quiz, true);
          quiz.rankings_resolved = true;
        }
        break;

      case 'reset':
        quiz.state = 'waiting';
        quiz.quiz_started_at = null;
        quiz.winners_revealed = false;
        quiz.rankings_resolved = false;
        quiz.registered_players = [];
        quiz.player_answers = [];
        quiz.participants = [];
        break;

      case 'close':
        quiz.state = 'closed';
        quiz.is_active = false;
        break;

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    quizzes[index] = quiz;
    saveQuizzes(quizzes);

    return NextResponse.json({
      success: true,
      state: quiz.state,
      winners_revealed: quiz.winners_revealed,
      participants: quiz.participants,
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || 'Failed to update session' }, { status: 500 });
  }
}
