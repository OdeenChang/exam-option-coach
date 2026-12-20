import React, { useState, useEffect, useMemo } from 'react';
import { Zap, Eye, Flag, RotateCcw, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import { BENCHMARKS, DISTRACTOR_TELLS } from '../constants/tells';

export default function BlindRescueMode({ passages }) {
  const allItems = useMemo(
    () =>
      passages.flatMap((p) =>
        p.questions.map((q) => ({
          ...q,
          passageId: p.id,
          passageTitle: p.title,
          exam: p.exam,
          date: p.date,
          section: p.section,
          siblingQuestions: p.questions.filter((sq) => sq.id !== q.id),
        }))
      ),
    [passages]
  );

  const [filterExam, setFilterExam] = useState('ALL');
  const pool = useMemo(
    () => (filterExam === 'ALL' ? allItems : allItems.filter((x) => x.exam === filterExam)),
    [allItems, filterExam]
  );

  const [index, setIndex] = useState(0);
  const [flagged, setFlagged] = useState({});
  const [showSiblings, setShowSiblings] = useState(false);
  const [picked, setPicked] = useState(null);
  const [seconds, setSeconds] = useState(30);
  const [history, setHistory] = useState([]); // { id, correct, usedSiblings }

  const item = pool[index % pool.length];

  useEffect(() => {
    setIndex(0);
    setPicked(null);
    setShowSiblings(false);
    setFlagged({});
    setSeconds(30);
  }, [filterExam]);

  useEffect(() => {
    if (picked || seconds <= 0) return;
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [picked, seconds]);

  const handlePick = (label) => {
    if (picked) return;
    setPicked(label);
    const correct = label === item.answer;
    setHistory((h) => [...h, { id: item.id, correct, usedSiblings: showSiblings }]);
  };

  const nextQuestion = () => {
    setIndex((i) => (i + 1) % pool.length);
    setPicked(null);
    setShowSiblings(false);
    setFlagged({});
    setSeconds(30);
  };

  const resetStats = () => {
    setHistory([]);
    setPicked(null);
    setShowSiblings(false);
    setFlagged({});
    setSeconds(30);
  };

  const totalDone = history.length;
  const totalCorrect = history.filter((h) => h.correct).length;
  const accuracy = totalDone ? Math.round((totalCorrect / totalDone) * 1000) / 10 : 0;

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Zap size={20} color="#d97706" /> 极限盲解冲刺（Blind Rescue）
            </h2>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
              专为「听力彻底没听清 / 阅读只剩最后 3 分钟」打造：不看原文、30 秒只靠选项练出远超 25% 的兜底胜率。
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {['ALL', 'CET4', 'CET6'].map((e) => (
              <button
                key={e}
                className={`btn btn-sm ${filterExam === e ? 'btn-dark' : ''}`}
                onClick={() => setFilterExam(e)}
              >
                {e === 'ALL' ? '全部 48 题' : e}
              </button>
            ))}
            <button className="btn btn-sm" onClick={resetStats}>
              <RotateCcw size={13} /> 重置战绩
            </button>
          </div>
        </div>

        <div className="card-muted" style={{ marginTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
            <span>你的实时盲解命中率：{totalDone ? `${totalCorrect}/${totalDone} (${accuracy}%)` : '尚未作答'}</span>
            <span style={{ color: 'var(--ink-muted)' }}>
              随机 {BENCHMARKS.random}% · 民间口诀 {BENCHMARKS.whitebox}% · AI单题 {BENCHMARKS.llmSingle}% · AI同篇 {BENCHMARKS.llmCross}%
            </span>
          </div>
          <div className="gauge-track">
            <div className="gauge-fill" style={{ width: `${Math.min(100, accuracy)}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--ink-muted)' }}>
            <span>0%</span>
            <span>随机 25%</span>
            <span>过线兜底 50%</span>
            <span>AI 单题 68.4%</span>
            <span>100%</span>
          </div>
        </div>

        <div className="callout callout-danger" style={{ marginTop: 12, marginBottom: 0 }}>
          <strong>防翻车两步铁律：</strong>① 先在单题内用「排坑」划掉 1–2 个范围过满/语境违和的陪跑项；② <strong>只有卡在二选一时</strong>，再点下方「借同篇其他题旁证」——单题已经稳了就别乱改，防掉进脑补陷阱！
        </div>
      </div>

      {item && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="pill">{item.exam} · {item.date}</span>
              <span className="pill pill-teal">{item.section === 'listening' ? '听力' : '阅读'} Q{item.number}</span>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>第 {(index % pool.length) + 1} / {pool.length} 题</span>
            </div>
            <span className={`pill ${seconds <= 8 ? 'pill-danger' : 'pill-warn'}`}>
              ⏱ {seconds}s
            </span>
          </div>

          {item.options.map((opt) => {
            const isFlagged = Boolean(flagged[opt.label]);
            const isPicked = picked === opt.label;
            const tellInfo = DISTRACTOR_TELLS[opt.tell] || DISTRACTOR_TELLS.focus_shift;
            let cls = 'option-row';
            if (picked) {
              if (opt.isCorrect) cls += ' correct-reveal';
              else if (isPicked) cls += ' wrong-reveal';
            } else if (isFlagged) {
              cls += ' flagged';
            }
            return (
              <div key={opt.label} className={cls}>
                <button className="option-main" disabled={Boolean(picked)} onClick={() => handlePick(opt.label)}>
                  <div className={!picked && isFlagged ? 'option-flagged-text' : ''}>
                    <strong>{opt.label})</strong> {opt.text}
                  </div>
                  {picked && (
                    <div style={{ marginTop: 6, fontSize: 12.5, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span
                        className="pill"
                        style={{ color: tellInfo.color, background: tellInfo.bg, borderColor: tellInfo.border }}
                      >
                        {tellInfo.zh}
                      </span>
                      <span style={{ color: 'var(--ink-muted)' }}>{opt.why}</span>
                    </div>
                  )}
                </button>
                {!picked && (
                  <button
                    className="btn btn-sm"
                    onClick={() => setFlagged((f) => ({ ...f, [opt.label]: !f[opt.label] }))}
                    style={isFlagged ? { background: '#fef3c7', borderColor: '#f59e0b', color: '#92400e' } : {}}
                  >
                    <Flag size={13} /> {isFlagged ? '已排' : '排坑'}
                  </button>
                )}
              </div>
            );
          })}

          {!picked && (
            <div style={{ marginTop: 12 }}>
              <button className="btn btn-sm" onClick={() => setShowSiblings((v) => !v)}>
                <Eye size={14} /> {showSiblings ? '收起同篇旁证' : '二选一卡壳？借同篇其他题选项做旁证'}
              </button>
            </div>
          )}

          {showSiblings && (
            <div className="card-muted" style={{ marginTop: 10, fontSize: 13 }}>
              <strong style={{ display: 'block', marginBottom: 6 }}>
                同篇其他题选项（仅供二选一旁证，注意防脑补）：
              </strong>
              {item.siblingQuestions.map((sq) => (
                <div key={sq.id} style={{ marginBottom: 8 }}>
                  <strong>Q{sq.number}:</strong>{' '}
                  {sq.options.map((o) => `${o.label}) ${o.text}`).join('  |  ')}
                </div>
              ))}
            </div>
          )}

          {picked && (
            <div style={{ marginTop: 14 }}>
              <div className={`callout ${picked === item.answer ? '' : 'callout-danger'}`}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>
                  {picked === item.answer ? (
                    <><CheckCircle2 size={15} style={{ verticalAlign: 'text-bottom' }} /> 盲解命中！正解 {item.answer}</>
                  ) : (
                    <><AlertTriangle size={15} style={{ verticalAlign: 'text-bottom' }} /> 盲解落空（选了 {picked}，正解 {item.answer}）</>
                  )}
                </div>
                <div><strong>真实题干：</strong>{item.stem}</div>
                <div style={{ marginTop: 4 }}><strong>防翻车盲解思路：</strong>{item.blindStrategy}</div>
                {item.crossClue && <div style={{ marginTop: 4 }}><strong>跨题提示：</strong>{item.crossClue.text}</div>}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={nextQuestion}>
                  下一题 <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
