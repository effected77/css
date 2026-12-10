import { NextResponse } from 'next/server';
import { getQuizzes, saveQuizzes, normalizeQuizQuestion } from '@/utils/quizStorage';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await request.json();
    const { name, answers } = body as {
      name?: string;
      answers?: Array<{ question_index: number; selected_option: number | null }>;
    };

    const quizzes = getQuizzes();
    const quizIndex = quizzes.findIndex((q) => q.id === id);
    if (quizIndex === -1) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });
    }

    const quiz = quizzes[quizIndex];
    if (quiz.quiz_mode !== 'standard') {
      return NextResponse.json({ error: 'This endpoint is only available for standard solo quizzes' }, { status: 400 });
    }
    if (quiz.state === 'closed') {
      return NextResponse.json({ error: 'This quiz is currently closed' }, { status: 403 });
    }

    if (!quiz.allow_retake) {
      const cookieHeader = request.headers.get('cookie') || '';
      if (cookieHeader.includes(`cssc_solo_done_${id}=1`)) {
        return NextResponse.json(
          { error: 'You have already completed this quiz. Retakes are disabled.' },
          { status: 403 }
        );
      }
    }

    const answerMap = new Map<number, number | null>();
    if (Array.isArray(answers)) {
      for (const item of answers) {
        if (typeof item?.question_index === 'number') {
          answerMap.set(
            item.question_index,
            typeof item.selected_option === 'number' ? item.selected_option : null
          );
        }
      }
    }

    let correctCount = 0;
    let totalScore = 0;

    const results = quiz.questions.map((rawQ, idx) => {
      const q = normalizeQuizQuestion(rawQ, idx);
      const selectedOption = answerMap.has(idx) ? (answerMap.get(idx) ?? null) : null;
      const isCorrect = selectedOption !== null && selectedOption === q.correct_answer;
      const pts = q.points ?? 1000;
      if (isCorrect) {
        correctCount += 1;
        totalScore += pts;
      }

      return {
        question_index: idx,
        id: q.id,
        question: q.question,
        image_url: q.image_url,
        image_large: q.image_large,
        image_scale: q.image_scale,
        audio_url: q.audio_url,
        video_url: q.video_url,
        options: q.options,
        selected_option: selectedOption,
        correct_answer: q.correct_answer,
        is_correct: isCorrect,
        points: pts,
      };
    });

    const trimmedName = (name || '').trim();
    if (trimmedName) {
      quiz.participants = quiz.participants || [];
      quiz.participants.push({
        id: `solo_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: trimmedName,
        score: totalScore,
        correct_count: correctCount,
        total_questions: quiz.questions.length,
        total_time_seconds: 0,
        completed_at: new Date().toISOString(),
      });
      quizzes[quizIndex] = quiz;
      saveQuizzes(quizzes);
    }

    const response = NextResponse.json({
      success: true,
      correct_count: correctCount,
      total_questions: quiz.questions.length,
      score: totalScore,
      results,
    });

    if (!quiz.allow_retake) {
      response.cookies.set(`cssc_solo_done_${id}`, '1', {
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
        sameSite: 'lax',
      });
    }

    return response;
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to submit standard quiz' },
      { status: 500 }
    );
  }
}
