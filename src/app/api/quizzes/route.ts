import { NextResponse } from 'next/server';
import { getQuizzes, saveQuizzes, computeScores, normalizeQuizQuestion } from '@/utils/quizStorage';
import { Quiz, QuizMode } from '@/types/quiz';
import { isAdminRequest } from '@/utils/adminAuth';

export const dynamic = 'force-dynamic';

function parseTimer(value: unknown, fallback: number, max = 3600): number {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(0, n));
}

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const quizzes = getQuizzes();
  // Return summarized list for admin/list view with computed rankings
  const list = quizzes.map((q) => {
    const scores = (q.participants && q.participants.length > 0) ? q.participants : computeScores(q);
    const quizMode: QuizMode = q.quiz_mode === 'standard' ? 'standard' : 'live';
    return {
      id: q.id,
      title: q.title,
      description: q.description,
      quiz_mode: quizMode,
      allow_retake: Boolean(q.allow_retake),
      show_answer_immediately: Boolean(q.show_answer_immediately),
      randomize_options: Boolean(q.randomize_options),
      starting_time: q.starting_time ?? (quizMode === 'standard' ? 0 : 20),
      time_per_question: q.time_per_question ?? (quizMode === 'standard' ? 0 : 20),
      time_between_questions: q.time_between_questions ?? (quizMode === 'standard' ? 0 : 5),
      state: q.state,
      is_active: q.is_active,
      created_at: q.created_at,
      quiz_started_at: q.quiz_started_at ?? null,
      question_count: q.questions.length,
      registered_count: (q.registered_players || []).length,
      participant_count: scores.length,
      winners_revealed: Boolean(q.winners_revealed),
      registered_players: q.registered_players || [],
      participants: scores,
    };
  });

  return NextResponse.json(list);
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const { title, description, quiz_mode, allow_retake, show_answer_immediately, randomize_options, starting_time, time_per_question, time_between_questions, questions } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Quiz title is required' }, { status: 400 });
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json({ error: 'At least one question is required' }, { status: 400 });
    }

    const mode: QuizMode = quiz_mode === 'standard' ? 'standard' : 'live';
    const quizzes = getQuizzes();
    const id = `quiz-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    const newQuiz: Quiz = {
      id,
      title: title.trim(),
      description: (description || '').trim(),
      quiz_mode: mode,
      allow_retake: Boolean(allow_retake),
      show_answer_immediately: mode === 'standard' ? Boolean(show_answer_immediately) : false,
      randomize_options: mode === 'standard' ? Boolean(randomize_options) : false,
      starting_time: parseTimer(starting_time, mode === 'standard' ? 0 : 20, 300),
      time_per_question: parseTimer(time_per_question, mode === 'standard' ? 0 : 20, 3600),
      time_between_questions: parseTimer(time_between_questions, mode === 'standard' ? 0 : 5, 300),
      state: 'waiting',
      is_active: true,
      created_at: new Date().toISOString(),
      quiz_started_at: null,
      winners_revealed: false,
      questions: questions.map((q: any, i: number) => normalizeQuizQuestion(q, i)),
      registered_players: [],
      player_answers: [],
      participants: [],
    };

    quizzes.unshift(newQuiz);
    saveQuizzes(quizzes);

    return NextResponse.json({ success: true, quiz: newQuiz }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || 'Failed to create quiz' }, { status: 500 });
  }
}
