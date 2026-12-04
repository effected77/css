import { NextResponse } from 'next/server';
import { getQuizzes, saveQuizzes, computeScores } from '@/utils/quizStorage';
import { Quiz } from '@/types/quiz';
import { isAdminRequest } from '@/utils/adminAuth';

export const dynamic = 'force-dynamic';

function parseStartingTime(value: unknown, fallback = 20): number {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(300, Math.max(0, n));
}

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const quizzes = getQuizzes();
  // Return summarized list for admin/list view with computed rankings
  const list = quizzes.map((q) => {
    const scores = (q.participants && q.participants.length > 0) ? q.participants : computeScores(q);
    return {
      id: q.id,
      title: q.title,
      description: q.description,
      starting_time: q.starting_time ?? 20,
      time_per_question: q.time_per_question,
      time_between_questions: q.time_between_questions ?? 5,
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
    const { title, description, starting_time, time_per_question, time_between_questions, questions } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Quiz title is required' }, { status: 400 });
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json({ error: 'At least one question is required' }, { status: 400 });
    }

    const quizzes = getQuizzes();
    const id = `quiz-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    const newQuiz: Quiz = {
      id,
      title: title.trim(),
      description: (description || '').trim(),
      starting_time: parseStartingTime(starting_time, 20),
      time_per_question: Math.max(5, parseInt(String(time_per_question), 10) || 20),
      time_between_questions: Math.max(2, parseInt(String(time_between_questions), 10) || 5),
      state: 'waiting',
      is_active: true,
      created_at: new Date().toISOString(),
      quiz_started_at: null,
      winners_revealed: false,
      questions: questions.map((q: any, i: number) => ({
        id: q.id || `q_${i + 1}_${Date.now()}`,
        question: q.question.trim(),
        options: Array.isArray(q.options) ? q.options.map((o: string) => String(o).trim()) : [],
        correct_answer: typeof q.correct_answer === 'number' ? q.correct_answer : 0,
        points: q.points || 1000,
      })),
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
