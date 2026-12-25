import React, { useState } from 'react';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { BLIND_MOVES } from '../constants/moves';

const DEMO_CASES = [
  {
    moveId: 'camp_3v1',
    tag: '第 1 招 · 3 对 1 阵营法（最暴力的秒杀技）',
    source: '2026-06 四级听力真题（只看这 4 个选项）',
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
    source: '2026-06 四级阅读真题（只看这 4 个选项）',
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
    moveId: 'main_tone',
    tag: '第 3 招 · 主旨腔压碎细节（二选一绝杀）',
    source: '2026-06 六级阅读真题（只看这 4 个选项）',
    options: [
      { label: 'A', text: 'It would be solved with more countries cutting tax rates.' },
      { label: 'B', text: 'It would end with governments\' awareness of its severity.' },
      { label: 'C', text: 'It would cease to exist with worldwide corporate support.' },
      { label: 'D', text: 'It would continue because of noncooperation from the U.S.' },
    ],
    answer: 'D',
    reveal: 'A/B/C 三项全在画“问题会自动解决”的乐观大饼（同时触发 3 对 1！），唯独 D 符合严肃外刊“问题因现实阻力继续存在”的批判主旨腔，3 秒秒选 D！',
  },
];

export default function FourMovesLesson({ onStartPractice }) {
  const [picks, setPicks] = useState({});

  return (
    <div>
      <div className="card">
        <h2 style={{ margin: '0 0 6px', fontSize: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={20} color="#0f766e" /> 3 分钟看懂：1,740 道四六级真题验证的 4 条铁律
        </h2>
        <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--ink-muted)' }}>
          以下每一条数字都来自对 2020–2026 真实四六级题库（1,125 道听力 + 615 道仔细阅读）的直接统计，不是拍脑袋口诀：
        </p>

        <div className="grid-2" style={{ marginBottom: 10 }}>
          <div className="card-muted" style={{ fontSize: 13.5, borderColor: '#5eead4', background: '#f0fdfa' }}>
            <strong style={{ color: '#115e59' }}>🎧 铁律 A：听力 98.6% 顺序出题 + 位置法则</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              <li><strong>98.6%</strong> 相邻题严格按录音顺序递增（第1题落在开头 10%，末题落在 79%）。</li>
              <li><strong>听力第 1 题</strong>先扫后题反推主题，盲选从 <strong>55.6% → 83.3%</strong>（0 翻车）；中/末题死守单题 3 招！</li>
              <li><strong>阅读末题</strong>回看前 4 题定全篇立场，盲选从 <strong>50.0% → 83.3%</strong>（0 翻车）！</li>
            </ul>
          </div>

          <div className="card-muted" style={{ fontSize: 13.5, borderColor: '#fcd34d', background: '#fffbeb' }}>
            <strong style={{ color: '#92400e' }}>⚡ 铁律 B：听力 vs 阅读底层机制完全相反！</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              <li><strong>🎧 听力靠「视听一致」</strong>：正确项原词重合 <strong>68.2%</strong>（干扰项 42.1%），光选原词重合最高即达 <strong>61.6%</strong>；几乎没听到的选项 <strong>93.1% 是错的</strong>！</li>
              <li><strong>📄 阅读防「原词照搬」</strong>：阅读里照搬连续原词仅 <strong>22.9%</strong> 命中（低于瞎蒙！），必须找<strong>同义替换</strong>！</li>
              <li><strong>转折信号灯</strong>：阅读 <strong>30.7%</strong>、听力 <strong>24.6%</strong> 的答案句含转折词（but/however/actually）。</li>
            </ul>
          </div>
        </div>
      </div>

      <h3 style={{ margin: '18px 0 10px', fontSize: 16 }}>👇 动手点一遍：纯单题 3 大盲选招式（零原文实战）</h3>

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
          看懂铁律了！马上进入整篇同屏盲选 <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
