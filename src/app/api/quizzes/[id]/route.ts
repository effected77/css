import { NextResponse } from 'next/server';
import path from 'path';
import { getQuizzes, saveQuizzes, getQuizById, computeScores, normalizeQuizQuestion } from '@/utils/quizStorage';
import { QuizMode } from '@/types/quiz';
import { isAdminRequest } from '@/utils/adminAuth';
import {
  deleteAssetFolder,
  deleteLocalAssetUrl,
  removeAssetFolderIfEmpty,
  stripUrlQuery,
} from '@/utils/mediaCleanup';

function collectQuizMediaUrls(questions: any[]): string[] {
  const urls: string[] = [];
  for (const q of questions || []) {
    if (!q || typeof q !== 'object') continue;
    for (const key of ['image_url', 'audio_url', 'video_url'] as const) {
      if (typeof q[key] === 'string' && q[key].trim()) urls.push(q[key].trim());
    }
    if (Array.isArray(q.options)) {
      for (const opt of q.options) {
        if (!opt || typeof opt !== 'object') continue;
        for (const key of ['image_url', 'audio_url', 'video_url'] as const) {
          if (typeof opt[key] === 'string' && opt[key].trim()) urls.push(opt[key].trim());
        }
      }
    }
  }
  return urls;
}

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
    const nextMode: QuizMode = body.quiz_mode === 'standard' ? 'standard' : body.quiz_mode === 'live' ? 'live' : (current.quiz_mode === 'standard' ? 'standard' : 'live');
    const parseOptTimer = (val: unknown, fallback: number, max = 3600) =>
      val !== undefined && val !== null && val !== '' && Number.isFinite(Number(val))
        ? Math.min(max, Math.max(0, Math.floor(Number(val))))
        : fallback;

    const updated = {
      ...current,
      title: body.title !== undefined ? body.title : current.title,
      description: body.description !== undefined ? body.description : current.description,
      quiz_mode: nextMode,
      allow_retake: body.allow_retake !== undefined ? Boolean(body.allow_retake) : Boolean(current.allow_retake),
      show_answer_immediately:
        nextMode === 'standard'
          ? (body.show_answer_immediately !== undefined ? Boolean(body.show_answer_immediately) : Boolean(current.show_answer_immediately))
          : false,
      randomize_options:
        nextMode === 'standard'
          ? (body.randomize_options !== undefined ? Boolean(body.randomize_options) : Boolean(current.randomize_options))
          : false,
      starting_time: parseOptTimer(body.starting_time, current.starting_time ?? (nextMode === 'standard' ? 0 : 20), 300),
      time_per_question: parseOptTimer(body.time_per_question, current.time_per_question ?? (nextMode === 'standard' ? 0 : 20), 3600),
      time_between_questions: parseOptTimer(body.time_between_questions, current.time_between_questions ?? (nextMode === 'standard' ? 0 : 5), 300),
      is_active: body.is_active !== undefined ? Boolean(body.is_active) : current.is_active,
      state: body.state !== undefined ? body.state : current.state,
      questions: Array.isArray(body.questions)
        ? body.questions.map((q: any, i: number) => normalizeQuizQuestion(q, i))
        : current.questions,
    };

    quizzes[index] = updated;
    saveQuizzes(quizzes);

    const prevUrls = collectQuizMediaUrls(current.questions || []);
    const nextUrlSet = new Set(collectQuizMediaUrls(updated.questions || []).map(stripUrlQuery));
    for (const prevUrl of prevUrls) {
      if (!nextUrlSet.has(stripUrlQuery(prevUrl))) {
        deleteLocalAssetUrl(prevUrl);
      }
    }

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
    const quizzes = getQuizzes();
    const targetQuiz = quizzes.find((q) => q.id === id);
    if (!targetQuiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    const remaining = quizzes.filter((q) => q.id !== id);
    saveQuizzes(remaining);

    const foldersToCheck = new Set<string>();
    for (const url of collectQuizMediaUrls(targetQuiz.questions || [])) {
      const clean = stripUrlQuery(url);
      if (clean.startsWith('/assets/quizzes/')) {
        const sub = clean.slice('/assets/quizzes/'.length).split('/')[0];
        if (sub) foldersToCheck.add(path.join('quizzes', sub));
      }
      deleteLocalAssetUrl(url);
    }
    foldersToCheck.forEach((relFolder) => removeAssetFolderIfEmpty(relFolder));
    const safeQuizFolder = id.replace(/[^a-zA-Z0-9_-]/g, '_');
    if (safeQuizFolder) {
      deleteAssetFolder(path.join('quizzes', safeQuizFolder));
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || 'Failed to delete quiz' }, { status: 500 });
  }
}
