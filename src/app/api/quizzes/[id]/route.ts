import { NextResponse } from 'next/server';
import { getQuizzes, saveQuizzes, getQuizById, computeScores } from '@/utils/quizStorage';
import { isAdminRequest } from '@/utils/adminAuth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const quiz = getQuizById(id);
  if (!quiz) {
    return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
  }

  // Admin view: returns full quiz with correct_answer and real-time computed participants rankings
  const participants = (quiz.participants && quiz.participants.length > 0)
    ? quiz.participants
    : computeScores(quiz);

  return NextResponse.json({
    ...quiz,
    participants,
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const quizzes = getQuizzes();
    const index = quizzes.findIndex((q) => q.id === id);

    if (index === -1) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    const current = quizzes[index];
    const parsedStarting =
      body.starting_time !== undefined && body.starting_time !== '' && Number.isFinite(Number(body.starting_time))
        ? Math.min(300, Math.max(0, Math.floor(Number(body.starting_time))))
        : (current.starting_time ?? 20);

    const updated = {
      ...current,
      title: body.title !== undefined ? body.title : current.title,
      description: body.description !== undefined ? body.description : current.description,
      starting_time: parsedStarting,
      time_per_question: body.time_per_question !== undefined ? Math.max(5, Number(body.time_per_question)) : current.time_per_question,
      time_between_questions: body.time_between_questions !== undefined ? Math.max(2, Number(body.time_between_questions)) : (current.time_between_questions ?? 5),
      is_active: body.is_active !== undefined ? Boolean(body.is_active) : current.is_active,
      state: body.state !== undefined ? body.state : current.state,
      questions: Array.isArray(body.questions) ? body.questions : current.questions,
    };

    quizzes[index] = updated;
    saveQuizzes(quizzes);

    return NextResponse.json({ success: true, quiz: updated });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || 'Failed to update quiz' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    let quizzes = getQuizzes();
    const initialLen = quizzes.length;
    quizzes = quizzes.filter((q) => q.id !== id);

    if (quizzes.length === initialLen) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    saveQuizzes(quizzes);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || 'Failed to delete quiz' }, { status: 500 });
  }
}
