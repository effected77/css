import fs from 'fs';
import path from 'path';
import { Quiz, QuizOption, QuizParticipant, QuizQuestion, RegisteredPlayer, PlayerAnswer } from '@/types/quiz';

export function normalizeQuizOption(opt: string | QuizOption): QuizOption {
  if (typeof opt === 'string') {
    return { text: opt };
  }
  const scale = Number(opt?.image_scale);
  return {
    text: typeof opt?.text === 'string' ? opt.text : '',
    image_url: typeof opt?.image_url === 'string' && opt.image_url ? opt.image_url : undefined,
    image_large: Boolean(opt?.image_large) || undefined,
    image_scale: Number.isFinite(scale) && scale > 0 ? Math.min(200, Math.max(30, scale)) : undefined,
    audio_url: typeof opt?.audio_url === 'string' && opt.audio_url ? opt.audio_url : undefined,
    video_url: typeof opt?.video_url === 'string' && opt.video_url ? opt.video_url : undefined,
  };
}

export function normalizeQuizQuestion(q: any, index = 0): QuizQuestion {
  const options: QuizOption[] = Array.isArray(q?.options)
    ? q.options.map((o: any) => normalizeQuizOption(o))
    : [];
  const scale = Number(q?.image_scale);
  return {
    id: q?.id || `q_${index + 1}_${Date.now()}`,
    question: typeof q?.question === 'string' ? q.question : '',
    image_url: typeof q?.image_url === 'string' && q.image_url ? q.image_url : undefined,
    image_large: Boolean(q?.image_large) || undefined,
    image_scale: Number.isFinite(scale) && scale > 0 ? Math.min(200, Math.max(30, scale)) : undefined,
    audio_url: typeof q?.audio_url === 'string' && q.audio_url ? q.audio_url : undefined,
    video_url: typeof q?.video_url === 'string' && q.video_url ? q.video_url : undefined,
    options,
    correct_answer: typeof q?.correct_answer === 'number' ? q.correct_answer : 0,
    points: q?.points || 1000,
  };
}

const QUIZZES_FILE = path.join(process.cwd(), 'src', 'quizzes.json');

export function getQuizzes(): Quiz[] {
  try {
    if (!fs.existsSync(QUIZZES_FILE)) {
      fs.writeFileSync(QUIZZES_FILE, '[]', 'utf8');
      return [];
    }
    const data = fs.readFileSync(QUIZZES_FILE, 'utf8');
    const parsed = JSON.parse(data || '[]');
    if (!Array.isArray(parsed)) return [];

    // Ensure all required fields exist
    return parsed.map((q: any) => {
      const mode = q.quiz_mode === 'standard' ? 'standard' : 'live';
      return {
        ...q,
        quiz_mode: mode,
        allow_retake: Boolean(q.allow_retake),
        show_answer_immediately: Boolean(q.show_answer_immediately),
        randomize_options: Boolean(q.randomize_options),
        starting_time:
          q.starting_time !== undefined && Number.isFinite(Number(q.starting_time))
            ? Math.max(0, Number(q.starting_time))
            : mode === 'standard'
            ? 0
            : 20,
        time_per_question:
          q.time_per_question !== undefined && Number.isFinite(Number(q.time_per_question))
            ? Math.max(0, Number(q.time_per_question))
            : mode === 'standard'
            ? 0
            : 20,
        time_between_questions:
          q.time_between_questions !== undefined && Number.isFinite(Number(q.time_between_questions))
            ? Math.max(0, Number(q.time_between_questions))
            : mode === 'standard'
            ? 0
            : 5,
        state: q.state ?? (q.is_active ? 'waiting' : 'closed'),
        questions: Array.isArray(q.questions) ? q.questions.map((item: any, idx: number) => normalizeQuizQuestion(item, idx)) : [],
        registered_players: Array.isArray(q.registered_players) ? q.registered_players : [],
        player_answers: Array.isArray(q.player_answers) ? q.player_answers : [],
        participants: Array.isArray(q.participants) ? q.participants : [],
        winners_revealed: Boolean(q.winners_revealed),
      };
    });
  } catch (err) {
    console.error('Error reading quizzes.json:', err);
    return [];
  }
}

export function saveQuizzes(quizzes: Quiz[]): boolean {
  try {
    fs.writeFileSync(QUIZZES_FILE, JSON.stringify(quizzes, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing quizzes.json:', err);
    return false;
  }
}

export function getQuizById(id: string): Quiz | null {
  const quizzes = getQuizzes();
  return quizzes.find((q) => q.id === id) || null;
}

export function computeScores(quiz: Quiz, resolveTies = false): QuizParticipant[] {
  const players = quiz.registered_players || [];
  const answers = quiz.player_answers || [];
  const totalQuestions = quiz.questions.length;

  const participants: QuizParticipant[] = players.map((player) => {
    const playerAns = answers.filter((a) => a.player_id === player.id);
    let totalScoreCents = 0;
    let correctCount = 0;
    let totalTimeMs = 0;

    playerAns.forEach((ans) => {
      if (ans.is_correct) {
        correctCount += 1;
        totalScoreCents += Math.round(ans.points_awarded * 100);
      }
      totalTimeMs += ans.time_taken_ms;
    });

    return {
      id: player.id,
      name: player.name,
      score: totalScoreCents / 100,
      correct_count: correctCount,
      total_questions: totalQuestions,
      total_time_seconds: Math.round(totalTimeMs / 10) / 100,
      completed_at: new Date().toISOString(),
    };
  });

  if (resolveTies) {
    // Break score ties by randomly promoting one participant by one point. If
    // that lands on another participant's score, keep promoting the same
    // participant until their score is unique.
    while (true) {
      const groups = new Map<number, QuizParticipant[]>();
      for (const participant of participants) {
        const group = groups.get(participant.score) || [];
        group.push(participant);
        groups.set(participant.score, group);
      }

      let tiedGroup: QuizParticipant[] | undefined;
      groups.forEach((group) => {
        if (group.length > 1 && (!tiedGroup || group[0].score > tiedGroup[0].score)) {
          tiedGroup = group;
        }
      });
      if (!tiedGroup) break;

      const promoted = tiedGroup[Math.floor(Math.random() * tiedGroup.length)];
      do {
        promoted.score = Math.round((promoted.score + 1) * 100) / 100;
      } while (participants.some((other) => other !== promoted && other.score === promoted.score));
    }
  }

  // Sort by score descending, then by time ascending for live previews.
  participants.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return a.total_time_seconds - b.total_time_seconds;
  });

  // Assign ranks
  return participants.map((p, idx) => ({
    ...p,
    rank: idx + 1,
  }));
}

export function getQuizPhase(quiz: Quiz) {
  if (quiz.state === 'closed') {
    return { state: 'closed' as const };
  }
  if (quiz.state === 'waiting') {
    return {
      state: 'waiting' as const,
      registeredCount: (quiz.registered_players || []).length,
    };
  }
  if (quiz.state === 'winners') {
    if (!quiz.winners_revealed) {
      return {
        state: 'finished' as const,
        winners_revealed: false,
      };
    }
    return {
      state: 'winners' as const,
      winners_revealed: true,
      participants: quiz.participants || computeScores(quiz, true),
    };
  }
  if (quiz.state === 'finished') {
    return {
      state: 'finished' as const,
      winners_revealed: Boolean(quiz.winners_revealed),
      participants: quiz.winners_revealed ? (quiz.participants || computeScores(quiz, true)) : undefined,
    };
  }

  // Quiz is 'started' (live active session)
  if (!quiz.quiz_started_at) {
    return { state: 'waiting' as const, registeredCount: (quiz.registered_players || []).length };
  }

  const startTime = new Date(quiz.quiz_started_at).getTime();
  const now = Date.now();
  const elapsedMs = Math.max(0, now - startTime);

  const startingMs = Math.max(0, quiz.starting_time ?? 20) * 1000;
  const timePerQMs = quiz.time_per_question * 1000;
  const breakMs = (quiz.time_between_questions ?? 5) * 1000;
  const cycleMs = timePerQMs + breakMs;
  const totalQuestions = quiz.questions.length;

  // Initial synchronized starting countdown after admin clicks Start
  if (elapsedMs < startingMs) {
    return {
      state: 'started' as const,
      phase: 'starting' as const,
      questionIndex: -1,
      totalQuestions,
      timeRemainingMs: Math.max(0, startingMs - elapsedMs),
      timeTotalMs: startingMs,
      phaseElapsedMs: elapsedMs,
    };
  }

  const activeElapsedMs = elapsedMs - startingMs;
  // Breaks occur between questions, never after the final question.
  const totalDurationMs = totalQuestions * timePerQMs + Math.max(0, totalQuestions - 1) * breakMs;

  if (activeElapsedMs >= totalDurationMs) {
    return {
      state: 'finished' as const,
      winners_revealed: Boolean(quiz.winners_revealed),
      participants: quiz.winners_revealed ? (quiz.participants || computeScores(quiz)) : undefined,
    };
  }

  const questionIndex = Math.floor(activeElapsedMs / cycleMs);
  const cycleOffsetMs = activeElapsedMs % cycleMs;

  if (cycleOffsetMs < timePerQMs) {
    // Inside active question
    return {
      state: 'started' as const,
      phase: 'question' as const,
      questionIndex,
      totalQuestions,
      timeRemainingMs: Math.max(0, timePerQMs - cycleOffsetMs),
      timeTotalMs: timePerQMs,
      phaseElapsedMs: cycleOffsetMs,
    };
  } else {
    // Inside break between questions
    return {
      state: 'started' as const,
      phase: 'between' as const,
      questionIndex,
      totalQuestions,
      timeRemainingMs: Math.max(0, cycleMs - cycleOffsetMs),
      timeTotalMs: breakMs,
      phaseElapsedMs: cycleOffsetMs - timePerQMs,
    };
  }
}
