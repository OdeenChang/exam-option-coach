const PROGRESS_KEY = 'eoc_progress_v1';
const LEGACY_PROGRESS_KEY = 'eoc_progress';
const MISTAKES_KEY = 'eoc_mistakes_v1';
const TELL_STATS_KEY = 'eoc_tell_stats_v1';

export function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) || localStorage.getItem(LEGACY_PROGRESS_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveProgress(next) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
}

export function loadMistakes() {
  try {
    return JSON.parse(localStorage.getItem(MISTAKES_KEY) || '{}');
  } catch {
    return {};
  }
}

export function loadTellStats() {
  try {
    return JSON.parse(localStorage.getItem(TELL_STATS_KEY) || '{}');
  } catch {
    return {};
  }
}

/**
 * Records a question attempt (from StandardDrill or BlindRescueMode) into
 * weakness stats (which Distractor Tell fooled the learner) and mistake book.
 */
export function recordAttempt({ questionId, passageId, chosenLabel, answerLabel, chosenTell, mode }) {
  const mistakes = loadMistakes();
  const tellStats = loadTellStats();
  const isCorrect = chosenLabel === answerLabel;

  if (!isCorrect) {
    mistakes[questionId] = {
      questionId,
      passageId,
      chosenLabel,
      answerLabel,
      chosenTell: chosenTell || 'focus_shift',
      mode,
      updatedAt: Date.now(),
    };
    const key = chosenTell || 'focus_shift';
    tellStats[key] = (tellStats[key] || 0) + 1;
  } else if (mistakes[questionId]) {
    // Mastered! Remove from active mistake book
    delete mistakes[questionId];
  }

  localStorage.setItem(MISTAKES_KEY, JSON.stringify(mistakes));
  localStorage.setItem(TELL_STATS_KEY, JSON.stringify(tellStats));
  return { mistakes, tellStats };
}

export function clearWeaknessData() {
  localStorage.removeItem(MISTAKES_KEY);
  localStorage.removeItem(TELL_STATS_KEY);
}
