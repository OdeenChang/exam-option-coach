---
status: accepted
---

# Dual-Mode Option Decoding: Passage Verification Plus Guarded Blind Rescue

Phase-0 black-box ablations showed that choices-only LLM inference reached 68.4% on single items and 74.6% with cross-question context (+6.1 pp), rescuing 19 items while corrupting 12 previously correct items through over-extrapolation. We therefore ship a **Dual-Mode** training design: (1) standard **Decode → Verify → Autopsy** when time and text/audio are available, and (2) **Blind Rescue** for emergency missed-audio or time-out situations, enforcing a strict "eliminate single-item distractors first; consult cross-question clues only on ties" discipline to curb the 12-item over-extrapolation failure mode.

## Considered Options

- **Dual-Mode: Verification + Guarded Blind Rescue (chosen)**: Maximizes score ceiling when reading/listening is possible while giving learners a disciplined, measurable emergency fallback.
- **Verification-Only (rejected)**: Leaves learners helpless when listening audio is missed or reading time runs out.
- **Unguarded Blind Guessing (rejected)**: Encourages storyline over-extrapolation that actively flips otherwise correct single-item judgments.
