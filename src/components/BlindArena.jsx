import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Shuffle,
  Flag,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  XCircle,
  BookOpen,
  Volume2,
  Square,
  Keyboard,
} from 'lucide-react';
import { BLIND_MOVES, BENCHMARKS, SINGLE_DRAFT_MOVES, evaluateStrategyMatch } from '../constants/moves';
import { recordAttempt } from '../utils/storage';
import { isTtsSupported, speakParagraphs, stopSpeech } from '../utils/tts';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function BlindArena({ passages, mistakesMap = {}, onStatsChange }) {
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
          paragraphs: p.paragraphs,
        }))
      ),
    [passages]
  );

  const [mode, setMode] = useState('sprint10'); // sprint10 | move | mistakes | full
  const [examFilter, setExamFilter] = useState('ALL');
  const [moveFilter, setMoveFilter] = useState('camp_3v1');
  const [seed, setSeed] = useState(0);

  const pool = useMemo(() => {
    let base = allItems;
    if (examFilter !== 'ALL') base = base.filter((x) => x.exam === examFilter);
    if (mode === 'move') {
      return base.filter((x) => x.blindMove === moveFilter);
    }
    if (mode === 'mistakes') {
      const ids = new Set(Object.keys(mistakesMap));
      return base.filter((x) => ids.has(x.id));
    }
    if (mode === 'sprint10') {
      // Exclude the 4 unsolvable hard_items from random sprint so training stays clean & fair
      const solvable = base.filter((x) => x.blindMove !== 'hard_item');
      return shuffle(solvable).slice(0, Math.min(10, solvable.length));
    }
    return base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allItems, mode, examFilter, moveFilter, seed]);

  const [idx, setIdx] = useState(0);
  const [flagged, setFlagged] = useState({});
  const [draftMove, setDraftMove] = useState(null);
  const [showZh, setShowZh] = useState(false);
  const [showEvidence, setShowEvidence] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState(-1);
  const [picked, setPicked] = useState(null);
  const [history, setHistory] = useState([]);
  const [finished, setFinished] = useState(false);

  const item = pool.length ? pool[idx % pool.length] : null;

  useEffect(() => {
    stopSpeech();
    setSpeakingIdx(-1);
    setIdx(0);
    setFlagged({});
    setDraftMove(null);
    setShowEvidence(false);
    setPicked(null);
    setHistory([]);
    setFinished(false);
  }, [mode, examFilter, moveFilter, seed]);

  useEffect(() => () => stopSpeech(), []);

  const handlePick = useCallback(
    (label) => {
      if (!item || picked) return;
      setPicked(label);
      const isCorrect = label === item.answer;
      recordAttempt({
        questionId: item.id,
        passageId: item.passageId,
        chosenLabel: label,
        answerLabel: item.answer,
        chosenTell: item.blindMove,
        mode: 'blind',
      });
      onStatsChange?.();
      setHistory((h) => [...h, { id: item.id, isCorrect, move: item.blindMove }]);
    },
    [item, picked, onStatsChange]
  );

  const nextItem = useCallback(() => {
    stopSpeech();
    setSpeakingIdx(-1);
    if (idx + 1 >= pool.length) {
      setFinished(true);
      return;
    }
    setIdx((i) => i + 1);
    setPicked(null);
    setFlagged({});
    setDraftMove(null);
    setShowEvidence(false);
  }, [idx, pool.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (!item || finished) return;
      const k = e.key.toUpperCase();
      if (!picked) {
        const map = { A: 'A', B: 'B', C: 'C', D: 'D', '1': 'A', '2': 'B', '3': 'C', '4': 'D' };
        if (map[k]) {
          e.preventDefault();
          handlePick(map[k]);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        nextItem();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, picked, finished, handlePick, nextItem]);

  const doneCount = history.length;
  const hitCount = history.filter((h) => h.isCorrect).length;
  const acc = doneCount ? Math.round((hitCount / doneCount) * 1000) / 10 : 0;
  const mistakeCount = Object.keys(mistakesMap).length;
  const moveInfo = item ? BLIND_MOVES[item.blindMove] || BLIND_MOVES.main_tone : null;

  const handlePlayTts = () => {
    if (!item) return;
    if (speakingIdx >= 0) {
      stopSpeech();
      setSpeakingIdx(-1);
      return;
    }
    speakParagraphs(item.paragraphs, {
      rate: 0.95,
      onIndexChange: setSpeakingIdx,
      onEnd: () => setSpeakingIdx(-1),
    });
  };

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ margin: '0 0 3px', fontSize: 19 }}>🎯 纯单题盲选冲刺：把命中率从 25% 练到 50%+（逼近 AI 68.4%）</h2>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
              不看原文、不听音频（阅读保留卷面题干，听力仅看 4 选项，100% 还原真实考卷），练成 3 秒看穿选项破绽的直觉。
            </p>
          </div>
          <button className="btn btn-sm" onClick={() => setSeed((s) => s + 1)}>
            <RotateCcw size={13} /> 换一批题 / 重来
          </button>
        </div>

        <div className="card-muted" style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>
              当前盲选命中率：
              <span style={{ color: acc >= 50 ? '#047857' : '#b45309', fontSize: 18, marginLeft: 4 }}>
                {doneCount ? `${hitCount}/${doneCount} (${acc}%)` : '等待作答'}
              </span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
              {doneCount === 0 && '先盲选 10 题，看看你离 50% 和 AI 单题 (68.4%) 差多远'}
              {doneCount > 0 && acc < 50 && `距离 50% 第一目标还差 ${(50 - acc).toFixed(1)} 个百分点`}
              {doneCount > 0 && acc >= 50 && acc < 68.4 && '🔥 已突破 50% 目标！正在逼近 AI 单题基准 (68.4%)'}
              {doneCount > 0 && acc >= 68.4 && '🏆 已追平或超越 AI 单题盲选基准 (68.4%)！'}
            </div>
          </div>

          <div className="benchmark-track">
            <div className="benchmark-fill" style={{ width: `${Math.min(100, acc)}%` }} />
            <div className="benchmark-marker" style={{ left: `${BENCHMARKS.random}%` }} title="随机瞎蒙 25%">
              <span>随机 25%</span>
            </div>
            <div className="benchmark-marker target" style={{ left: `${BENCHMARKS.target}%` }} title="第一阶段目标 50%">
              <span>目标 50%</span>
            </div>
            <div className="benchmark-marker ai" style={{ left: `${BENCHMARKS.llmSingle}%` }} title="AI 单题盲选 68.4%">
              <span>AI 单题 68.4%</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button className={`btn btn-sm ${mode === 'sprint10' ? 'btn-primary' : ''}`} onClick={() => setMode('sprint10')}>
              <Shuffle size={13} /> 10 题随机闯关
            </button>
            <button className={`btn btn-sm ${mode === 'move' ? 'btn-primary' : ''}`} onClick={() => setMode('move')}>
              按 3 大招式专项练
            </button>
            <button className={`btn btn-sm ${mode === 'full' ? 'btn-primary' : ''}`} onClick={() => setMode('full')}>
              全部 {allItems.length} 题顺刷
            </button>
            <button className={`btn btn-sm ${mode === 'mistakes' ? 'btn-primary' : ''}`} onClick={() => setMode('mistakes')}>
              错题回炉 ({mistakeCount})
            </button>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {['ALL', 'CET4', 'CET6'].map((e) => (
              <button key={e} className={`btn btn-sm ${examFilter === e ? 'btn-dark' : ''}`} onClick={() => setExamFilter(e)}>
                {e === 'ALL' ? '四+六级' : e}
              </button>
            ))}
          </div>
        </div>

        {mode === 'move' && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {SINGLE_DRAFT_MOVES.map((mid) => {
              const m = BLIND_MOVES[mid];
              return (
                <button
                  key={m.id}
                  className="btn btn-sm"
                  onClick={() => setMoveFilter(m.id)}
                  style={
                    moveFilter === m.id
                      ? { background: m.bg, borderColor: m.border, color: m.color, fontWeight: 700 }
                      : {}
                  }
                >
                  {m.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!pool.length && (
        <div className="card" style={{ textAlign: 'center', padding: 34, color: 'var(--ink-muted)' }}>
          当前筛选下没有题目{mode === 'mistakes' ? '（你的错题已经清空啦！）' : ''}，切回「10 题随机闯关」继续练手。
        </div>
      )}

      {finished && (
        <div className="card" style={{ borderColor: acc >= 50 ? '#10b981' : '#f59e0b', background: acc >= 50 ? '#f0fdfa' : '#fffbeb' }}>
          <h2 style={{ margin: '0 0 8px' }}>
            {acc >= 68.4 ? '🏆 太强了！你已经逼近/追平 AI 单题盲选水平' : acc >= 50 ? '🔥 达成第一目标：纯单题盲选命中率突破 50%！' : '💪 本轮完成，再练一轮冲破 50%！'}
          </h2>
          <div className="grid-3" style={{ margin: '12px 0' }}>
            <div className="stat-box">
              <div className="stat-num" style={{ color: acc >= 50 ? '#047857' : '#b45309' }}>
                {hitCount}/{doneCount} ({acc}%)
              </div>
              <div className="stat-label">本轮纯单题盲选率</div>
            </div>
            <div className="stat-box">
              <div className="stat-num">+{Math.max(0, Math.round((acc - 25) * 10) / 10)} pp</div>
              <div className="stat-label">高于随机瞎蒙 (25%)</div>
            </div>
            <div className="stat-box">
              <div className="stat-num" style={{ color: '#4338ca' }}>68.4%</div>
              <div className="stat-label">AI 单题盲选基准线</div>
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => setSeed((s) => s + 1)}>
            <Shuffle size={14} /> 再刷一轮
          </button>
        </div>
      )}

      {item && !finished && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="pill">{item.exam} · {item.date}</span>
              <span className="pill pill-teal">{item.section === 'listening' ? '听力' : '阅读'} Q{item.number}</span>
              <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>第 {idx + 1} / {pool.length} 题</span>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button className="btn btn-sm" onClick={() => setShowZh((v) => !v)}>
                {showZh ? '隐藏中文' : '选项中文'}
              </button>
              <span style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Keyboard size={13} /> A-D 选答 · Enter 下一题
              </span>
            </div>
          </div>

          {item.section === 'reading' && (
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: 'var(--ink)' }}>
              Q{item.number}. {item.stem}
            </div>
          )}

          {item.options.map((opt) => {
            const isFlagged = Boolean(flagged[opt.label]);
            const isPicked = picked === opt.label;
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
                  {showZh && opt.zh && (
                    <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>{opt.zh}</div>
                  )}
                  {picked && opt.blindTag && (
                    <div style={{ marginTop: 5 }}>
                      <span
                        className="pill"
                        style={
                          opt.isCorrect
                            ? { background: '#d1fae5', color: '#047857', borderColor: '#10b981' }
                            : { background: '#f5f5f4', color: '#57534e', borderColor: '#d6d3d1' }
                        }
                      >
                        {opt.blindTag}
                      </span>
                    </div>
                  )}
                </button>

                {!picked && (
                  <button
                    className="btn btn-sm"
                    onClick={() => setFlagged((f) => ({ ...f, [opt.label]: !f[opt.label] }))}
                    style={isFlagged ? { background: '#fef3c7', borderColor: '#f59e0b', color: '#92400e' } : {}}
                  >
                    <Flag size={13} /> {isFlagged ? '已划掉' : '划掉'}
                  </button>
                )}
              </div>
            );
          })}

          {!picked && (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12.5, color: 'var(--ink-muted)', fontWeight: 600 }}>
                思维草稿（你打算用哪招解这题？）：
              </span>
              {SINGLE_DRAFT_MOVES.map((mid) => {
                const m = BLIND_MOVES[mid];
                const active = draftMove === mid;
                return (
                  <button
                    key={mid}
                    className="btn btn-sm"
                    onClick={() => setDraftMove((prev) => (prev === mid ? null : mid))}
                    style={
                      active
                        ? { background: m.bg, borderColor: m.border, color: m.color, fontWeight: 700 }
                        : {}
                    }
                  >
                    {m.short}
                  </button>
                );
              })}
            </div>
          )}

          {picked && moveInfo && (() => {
            const matchRes = evaluateStrategyMatch(draftMove, [item.blindMove], picked === item.answer);
            return (
            <div style={{ marginTop: 14 }}>
              <div className={`blind-feedback ${picked === item.answer ? 'hit' : 'miss'}`}>
                {matchRes && (
                  <div
                    style={{
                      padding: '7px 10px',
                      borderRadius: 8,
                      marginBottom: 8,
                      fontSize: 13,
                      fontWeight: 600,
                      background:
                        matchRes.tone === 'hit'
                          ? '#d1fae5'
                          : matchRes.tone === 'warn'
                          ? '#fef3c7'
                          : '#ffe4e6',
                      color:
                        matchRes.tone === 'hit'
                          ? '#065f46'
                          : matchRes.tone === 'warn'
                          ? '#92400e'
                          : '#9f1239',
                    }}
                  >
                    {matchRes.text}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                  <strong style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    {picked === item.answer ? (
                      <><CheckCircle2 size={17} color="#047857" /> 盲选命中！（正解 {item.answer}）</>
                    ) : (
                      <><XCircle size={17} color="#be123c" /> 选了 {picked}，正解是 {item.answer}</>
                    )}
                  </strong>
                  <span
                    className="pill"
                    style={{ color: moveInfo.color, background: moveInfo.bg, borderColor: moveInfo.border }}
                  >
                    本招：{moveInfo.name}
                  </span>
                </div>

                <div style={{ fontSize: 14, display: 'grid', gap: 6 }}>
                  <div><strong>① 先砍谁：</strong>{item.cutFirst}</div>
                  <div><strong>② 为什么选 {item.answer}：</strong>{item.whyPick}</div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, flexWrap: 'wrap', gap: 8 }}>
                  <button className="btn btn-sm" onClick={() => setShowEvidence((v) => !v)}>
                    <BookOpen size={13} /> {showEvidence ? '收起题干与原文' : '想确认真实原文？展开查看'}
                  </button>
                  <button className="btn btn-primary" onClick={nextItem}>
                    {idx + 1 >= pool.length ? '查看本轮战绩' : '下一题 (Enter)'} <ArrowRight size={15} />
                  </button>
                </div>

                {showEvidence && (
                  <div className="card-muted" style={{ marginTop: 10, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                      <strong>真实题干：Q{item.number}. {item.stem}</strong>
                      {item.section === 'listening' && isTtsSupported() && (
                        <button className="btn btn-sm" onClick={handlePlayTts}>
                          {speakingIdx >= 0 ? <><Square size={12} /> 停止朗读</> : <><Volume2 size={13} /> 听英文语音</>}
                        </button>
                      )}
                    </div>
                    {item.evidence && (
                      <div style={{ background: '#d1fae5', padding: '6px 9px', borderRadius: 6, marginBottom: 8 }}>
                        <strong>原文定位句：</strong>{item.evidence}
                      </div>
                    )}
                    <div style={{ maxHeight: 180, overflowY: 'auto', color: 'var(--ink-muted)', lineHeight: 1.65 }}>
                      {item.paragraphs.map((para, pIdx) => (
                        <p key={pIdx} style={{ margin: '0 0 8px', background: speakingIdx === pIdx ? '#fef3c7' : 'transparent' }}>
                          {para}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
