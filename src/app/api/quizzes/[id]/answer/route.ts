import { NextResponse } from 'next/server';
import { getQuizzes, saveQuizzes, getQuizPhase } from '@/utils/quizStorage';

export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await request.json();
    const { player_id, question_index, selected_option } = body;

    if (!player_id || typeof question_index !== 'number' || typeof selected_option !== 'number') {
      return NextResponse.json({ error: 'Missing answer details' }, { status: 400 });
    }

    const quizzes = getQuizzes();
    const index = quizzes.findIndex((q) => q.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    const quiz = quizzes[index];

    const phase = getQuizPhase(quiz);
    if (phase.state !== 'started' || phase.phase !== 'question' || phase.questionIndex !== question_index) {
      return NextResponse.json({ error: 'This question is no longer accepting answers.' }, { status: 403 });
    }

    // Verify player is registered
    const player = (quiz.registered_players || []).find((p) => p.id === player_id);
    if (!player) {
      return NextResponse.json({ error: 'Player not recognized in this quiz session' }, { status: 403 });
    }

    // Check if player already answered this question (prevent double lock/scoring)
    quiz.player_answers = quiz.player_answers || [];
    const alreadyAnswered = quiz.player_answers.some(
      (a) => a.player_id === player_id && a.question_index === question_index
    );

    if (alreadyAnswered) {
      return NextResponse.json({
        success: true,
        locked: true,
        message: 'Answer already locked for this question',
      });
    }

    const question = quiz.questions[question_index];
    if (!question) {
      return NextResponse.json({ error: 'Question index out of bounds' }, { status: 400 });
    }

    const is_correct = selected_option === question.correct_answer;
    const maxTimeMs = quiz.time_per_question * 1000;
    const startingMs = Math.max(0, quiz.starting_time ?? 20) * 1000;
    // Base speed scoring on the server clock so clients cannot claim an artificially fast response.
    const startTime = new Date(quiz.quiz_started_at || 0).getTime();
    const questionStart = startTime + startingMs + question_index * (maxTimeMs + (quiz.time_between_questions ?? 5) * 1000);
    const elapsedMs = Math.min(Math.max(0, Date.now() - questionStart), maxTimeMs);
    // Preserve answer speed in 10 ms (0.01 s) increments for both scoring and tiebreaks.
    const clampedTimeMs = Math.min(maxTimeMs, Math.round(elapsedMs / 10) * 10);

    // Scoring with speed bonus:
    // Correct answer gives base 500 points + up to 500 bonus points depending on how fast
    const timeFraction = maxTimeMs > 0 ? Math.max(0, 1 - (clampedTimeMs / maxTimeMs)) : 0;
    const points_awarded = is_correct
      ? Math.round((500 + 500 * timeFraction) * 100) / 100
      : 0;

    quiz.player_answers.push({
      player_id,
      question_index,
      selected_option,
      time_taken_ms: clampedTimeMs,
      is_correct,
      points_awarded,
      submitted_at: new Date().toISOString(),
    });

    quizzes[index] = quiz;
    saveQuizzes(quizzes);

    return NextResponse.json({
      success: true,
      locked: true,
      points_awarded,
      is_correct,
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || 'Failed to submit answer' }, { status: 500 });
  }
}
