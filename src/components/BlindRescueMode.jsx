import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Zap, Eye, Flag, RotateCcw, AlertTriangle, CheckCircle2, ArrowRight, Shuffle, Keyboard } from 'lucide-react';
import { BENCHMARKS, DISTRACTOR_TELLS } from '../constants/tells';
import { recordAttempt } from '../utils/storage';

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function BlindRescueMode({ passages, mistakesMap = {}, onWeaknessChange }) {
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

  const [filterExam, setFilterExam] = useState('ALL'); // ALL | CET4 | CET6 | MISTAKES
  const [sprintMode, setSprintMode] = useState('sprint10'); // sprint10 | full
  const [seed, setSeed] = useState(0);

  const pool = useMemo(() => {
    let base = allItems;
    if (filterExam === 'CET4' || filterExam === 'CET6') {
      base = allItems.filter((x) => x.exam === filterExam);
    } else if (filterExam === 'MISTAKES') {
      const ids = new Set(Object.keys(mistakesMap));
      base = allItems.filter((x) => ids.has(x.id));
    }
    if (sprintMode === 'sprint10' && base.length > 0) {
      return shuffleArray(base).slice(0, Math.min(10, base.length));
    }
    return base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allItems, filterExam, sprintMode, seed]);

  const [index, setIndex] = useState(0);
  const [flagged, setFlagged] = useState({});
  const [showSiblings, setShowSiblings] = useState(false);
  const [picked, setPicked] = useState(null);
  const [seconds, setSeconds] = useState(30);
  const [history, setHistory] = useState([]); // { id, correct, usedSiblings }
  const [sprintFinished, setSprintFinished] = useState(false);

  const item = pool.length ? pool[index % pool.length] : null;

  useEffect(() => {
    setIndex(0);
    setPicked(null);
    setShowSiblings(false);
    setFlagged({});
    setSeconds(30);
    setHistory([]);
    setSprintFinished(false);
  }, [filterExam, sprintMode, seed]);

  useEffect(() => {
    if (!item || picked || sprintFinished || seconds <= 0) return;
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [item, picked, sprintFinished, seconds]);

  const handlePick = useCallback(
    (label) => {
      if (!item || picked) return;
      setPicked(label);
      const correct = label === item.answer;
      const chosenOpt = item.options.find((o) => o.label === label);
      recordAttempt({
        questionId: item.id,
        passageId: item.passageId,
        chosenLabel: label,
        answerLabel: item.answer,
        chosenTell: chosenOpt?.tell,
        mode: 'blind',
      });
      onWeaknessChange?.();
      setHistory((h) => [...h, { id: item.id, correct, usedSiblings: showSiblings }]);
    },
    [item, picked, showSiblings, onWeaknessChange]
  );

  const nextQuestion = useCallback(() => {
    if (sprintMode === 'sprint10' && index + 1 >= pool.length) {
      setSprintFinished(true);
      return;
    }
    setIndex((i) => (i + 1) % pool.length);
    setPicked(null);
    setShowSiblings(false);
    setFlagged({});
    setSeconds(30);
  }, [sprintMode, index, pool.length]);

  // Keyboard shortcuts: A/B/C/D (or 1-4) to answer, H to toggle sibling clues, Enter/Space for next
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (!item || sprintFinished) return;
      const k = e.key.toUpperCase();
      if (!picked) {
        const map = { A: 'A', B: 'B', C: 'C', D: 'D', '1': 'A', '2': 'B', '3': 'C', '4': 'D' };
        if (map[k]) {
          e.preventDefault();
          handlePick(map[k]);
        } else if (k === 'H') {
          e.preventDefault();
          setShowSiblings((v) => !v);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        nextQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, picked, sprintFinished, handlePick, nextQuestion]);

  const totalDone = history.length;
  const totalCorrect = history.filter((h) => h.correct).length;
  const accuracy = totalDone ? Math.round((totalCorrect / totalDone) * 1000) / 10 : 0;

  const singleHist = history.filter((h) => !h.usedSiblings);
  const crossHist = history.filter((h) => h.usedSiblings);
  const singleAcc = singleHist.length ? Math.round((singleHist.filter((h) => h.correct).length / singleHist.length) * 100) : null;
  const crossAcc = crossHist.length ? Math.round((crossHist.filter((h) => h.correct).length / crossHist.length) * 100) : null;
  const mistakeCount = Object.keys(mistakesMap).length;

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
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              className={`btn btn-sm ${sprintMode === 'sprint10' ? 'btn-primary' : ''}`}
              onClick={() => setSprintMode('sprint10')}
            >
              <Shuffle size={13} /> 10 题随机冲刺
            </button>
            <button
              className={`btn btn-sm ${sprintMode === 'full' ? 'btn-primary' : ''}`}
              onClick={() => setSprintMode('full')}
            >
              顺序全刷
            </button>
            <button className="btn btn-sm" onClick={() => setSeed((s) => s + 1)}>
              <RotateCcw size={13} /> 换一组/重置
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'ALL', label: '全部 48 题' },
              { id: 'CET4', label: '仅 CET-4' },
              { id: 'CET6', label: '仅 CET-6' },
              { id: 'MISTAKES', label: `错题回炉 (${mistakeCount})` },
            ].map((e) => (
              <button
                key={e.id}
                className={`btn btn-sm ${filterExam === e.id ? 'btn-dark' : ''}`}
                onClick={() => setFilterExam(e.id)}
              >
                {e.label}
              </button>
            ))}
          </div>
          <span style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Keyboard size={13} /> 快捷键：A/B/C/D 选答 · H 看同篇旁证 · Enter 下一题
          </span>
        </div>

        <div className="card-muted" style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, flexWrap: 'wrap', gap: 6 }}>
            <span>
              实时盲解命中率：{totalDone ? `${totalCorrect}/${totalDone} (${accuracy}%)` : '尚未作答'}
              {singleAcc !== null && <span style={{ fontWeight: 500, color: '#0f766e', marginLeft: 10 }}>独立单题 {singleAcc}% ({singleHist.length}题)</span>}
              {crossAcc !== null && <span style={{ fontWeight: 500, color: '#4338ca', marginLeft: 10 }}>借跨题旁证 {crossAcc}% ({crossHist.length}题)</span>}
            </span>
            <span style={{ color: 'var(--ink-muted)' }}>
              随机 {BENCHMARKS.random}% · 口诀 {BENCHMARKS.whitebox}% · AI单题 {BENCHMARKS.llmSingle}% · AI同篇 {BENCHMARKS.llmCross}%
            </span>
          </div>
          <div className="gauge-track">
            <div className="gauge-fill" style={{ width: `${Math.min(100, accuracy)}%` }} />
          </div>
        </div>

        <div className="callout callout-danger" style={{ marginTop: 12, marginBottom: 0 }}>
          <strong>防翻车两步铁律：</strong>① 先在单题内用「排坑」划掉 1–2 个范围过满/语境违和的陪跑项；② <strong>只有卡在二选一时</strong>，再按 `H` 借同篇其他题旁证——单题已经稳了就别乱改！
        </div>
      </div>

      {!pool.length && (
        <div className="card" style={{ textAlign: 'center', padding: 32, color: 'var(--ink-muted)' }}>
          当前筛选下没有错题（说明你已经把错题全部回炉消灭啦！）。点击上方切换回「全部 48 题」继续冲刺。
        </div>
      )}

      {sprintFinished && (
        <div className="card" style={{ borderColor: '#10b981', background: '#f0fdfa' }}>
          <h3 style={{ margin: '0 0 10px' }}>🏁 本轮 10 题盲解冲刺完成！</h3>
          <div className="grid-3" style={{ marginBottom: 14 }}>
            <div className="stat-box">
              <div className="stat-num" style={{ color: '#0f766e' }}>{totalCorrect}/{totalDone} ({accuracy}%)</div>
              <div className="stat-label">本轮总盲解率（随机基准 25%）</div>
            </div>
            <div className="stat-box">
              <div className="stat-num">{singleAcc !== null ? `${singleAcc}%` : '-'}</div>
              <div className="stat-label">纯单题盲解率 ({singleHist.length} 题)</div>
            </div>
            <div className="stat-box">
              <div className="stat-num" style={{ color: '#4338ca' }}>{crossAcc !== null ? `${crossAcc}%` : '-'}</div>
              <div className="stat-label">借跨题旁证盲解率 ({crossHist.length} 题)</div>
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => setSeed((s) => s + 1)}>
            <Shuffle size={14} /> 再来一轮随机 10 题
          </button>
        </div>
      )}

      {item && !sprintFinished && (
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
                <Eye size={14} /> {showSiblings ? '收起同篇旁证 (H)' : '二选一卡壳？借同篇其他题选项做旁证 (H)'}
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
                    <><AlertTriangle size={15} style={{ verticalAlign: 'text-bottom' }} /> 盲解落空（选了 {picked}，正解 {item.answer}，已自动收录进错题回炉）</>
                  )}
                </div>
                <div><strong>真实题干：</strong>{item.stem}</div>
                <div style={{ marginTop: 4 }}><strong>防翻车盲解思路：</strong>{item.blindStrategy}</div>
                {item.crossClue && <div style={{ marginTop: 4 }}><strong>跨题提示：</strong>{item.crossClue.text}</div>}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={nextQuestion}>
                  {sprintMode === 'sprint10' && index + 1 >= pool.length ? '查看本轮结算' : '下一题 (Enter)'} <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
