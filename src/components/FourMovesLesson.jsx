import React, { useState } from 'react';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { BLIND_MOVES } from '../constants/moves';

const DEMO_CASES = [
  {
    moveId: 'camp_3v1',
    tag: '第 1 招 · 3 对 1 阵营法（最暴力的秒杀技）',
    source: '2026-06 四级听力 Q21（无录音、无题干）',
    options: [
      { label: 'A', text: 'Eat more quickly. （吃得更快）' },
      { label: 'B', text: 'Feel full sooner. （更快觉得饱）' },
      { label: 'C', text: 'Chew thoroughly. （细嚼慢咽）' },
      { label: 'D', text: 'Swallow bit by bit. （一小口一小口咽）' },
    ],
    answer: 'A',
    reveal: '一眼看阵营：B、C、D 三个全在说“慢吃/健康吃法”，只有 A 站在对面（吃得更快）。3 对 1 直接秒选 A！',
  },
  {
    moveId: 'kill_extremes',
    tag: '第 2 招 · 砍满话与假废话（把 4 选 1 变 2 选 1）',
    source: '2026-06 四级阅读 Q54（无原文、无题干）',
    options: [
      { label: 'A', text: 'It may have initially originated in individuals linked by blood.' },
      { label: 'B', text: 'It may have caused the diversification of communities.' },
      { label: 'C', text: 'It helps to build relationships among blood-related people.' },
      { label: 'D', text: 'It guarantees the achievement of goals otherwise unattainable.' },
    ],
    answer: 'A',
    reveal: 'D 的 guarantees（保证实现）是典型满话直接砍掉；A 连用 may + initially 双重克制限定词，完全符合科研文章严谨腔调，选 A！',
  },
  {
    moveId: 'sibling_link',
    tag: '第 3 招 · 相邻题暗线（单题猜不出时救急）',
    source: '2026-06 四级听力 Q5（附相邻 Q7 线索）',
    hint: '相邻的 Q7 C 项写着：Resume its electric bike incentive program（明年恢复电动自行车补贴项目）。',
    options: [
      { label: 'A', text: 'Adjusting it. （调整它）' },
      { label: 'B', text: 'Suspending it. （暂停它）' },
      { label: 'C', text: 'Reevaluating it. （重新评估它）' },
      { label: 'D', text: 'Expanding it. （扩大它）' },
    ],
    answer: 'B',
    reveal: '光看 4 个动词完全猜不出，但 Q7 提到明年要“恢复（Resume）”补贴——能恢复的前提必然是现在“暂停（Suspending）”，直接锁死 B！',
  },
  {
    moveId: 'main_tone',
    tag: '第 4 招 · 主旨腔压碎零碎细节（二选一绝杀）',
    source: '2026-06 六级阅读 Q55（无原文、无题干）',
    options: [
      { label: 'A', text: 'It would be solved with more countries cutting tax rates.' },
      { label: 'B', text: 'It would end with governments\' awareness of its severity.' },
      { label: 'C', text: 'It would cease to exist with worldwide corporate support.' },
      { label: 'D', text: 'It would continue because of noncooperation from the U.S.' },
    ],
    answer: 'D',
    reveal: 'A/B/C 三项全在画“问题会自动解决”的乐观大饼（也是 3 对 1！），唯独 D 符合严肃外刊“问题因现实阻力继续存在”的批判主旨腔，3 秒秒选 D！',
  },
];

export default function FourMovesLesson({ onStartPractice }) {
  const [picks, setPicks] = useState({});

  return (
    <div>
      <div className="card">
        <h2 style={{ margin: '0 0 6px', fontSize: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={20} color="#0f766e" /> 3 分钟学会 4 招：怎么把盲选胜率从 25% 拉到 50%+
        </h2>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>
          别背网上那些 30% 胜率的假口诀。下面 4 道全是 2026 最新四六级真题——你亲自点一遍，立刻就能跟上脑回路。
        </p>
      </div>

      {DEMO_CASES.map((c, idx) => {
        const m = BLIND_MOVES[c.moveId];
        const picked = picks[idx];
        return (
          <div key={idx} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <span className="pill" style={{ color: m.color, background: m.bg, borderColor: m.border }}>
                {c.tag}
              </span>
              <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{c.source}</span>
            </div>

            <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--ink-muted)' }}>
              <strong>核心口诀：</strong>{m.oneLiner}
            </p>

            {c.hint && (
              <div className="callout" style={{ marginBottom: 10 }}>
                <strong>相邻题暗线：</strong>{c.hint}
              </div>
            )}

            {c.options.map((o) => {
              let cls = 'option-row';
              if (picked) {
                if (o.label === c.answer) cls += ' correct-reveal';
                else if (picked === o.label) cls += ' wrong-reveal';
              }
              return (
                <div key={o.label} className={cls}>
                  <button
                    className="option-main"
                    disabled={Boolean(picked)}
                    onClick={() => setPicks((p) => ({ ...p, [idx]: o.label }))}
                  >
                    <strong>{o.label})</strong> {o.text}
                  </button>
                </div>
              );
            })}

            {picked && (
              <div className={`blind-feedback ${picked === c.answer ? 'hit' : 'miss'}`} style={{ marginTop: 10 }}>
                <strong>
                  {picked === c.answer ? <><CheckCircle2 size={15} style={{ verticalAlign: 'text-bottom' }} /> 秒杀成功！</> : `正解是 ${c.answer}：`}
                </strong>{' '}
                {c.reveal}
              </div>
            )}
          </div>
        );
      })}

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
        <button className="btn btn-primary" style={{ padding: '12px 24px', fontSize: 15 }} onClick={onStartPractice}>
          4 招看懂了！马上去刷 10 题冲破 50% <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
