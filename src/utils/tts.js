export function isTtsSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeech() {
  if (isTtsSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakParagraphs(paragraphs, { rate = 0.95, onIndexChange, onEnd } = {}) {
  if (!isTtsSupported() || !paragraphs?.length) return;
  window.speechSynthesis.cancel();

  const voices = window.speechSynthesis.getVoices();
  const enVoice =
    voices.find((v) => /en[-_]US/i.test(v.lang) && /Google|Natural|Samantha|Aria/i.test(v.name)) ||
    voices.find((v) => /^en/i.test(v.lang));

  let idx = 0;
  const playNext = () => {
    if (idx >= paragraphs.length) {
      onIndexChange?.(-1);
      onEnd?.();
      return;
    }
    const utter = new SpeechSynthesisUtterance(paragraphs[idx]);
    utter.lang = 'en-US';
    utter.rate = rate;
    if (enVoice) utter.voice = enVoice;
    const current = idx;
    utter.onstart = () => onIndexChange?.(current);
    utter.onend = () => {
      idx += 1;
      playNext();
    };
    utter.onerror = () => {
      onIndexChange?.(-1);
      onEnd?.();
    };
    window.speechSynthesis.speak(utter);
  };

  playNext();
}
