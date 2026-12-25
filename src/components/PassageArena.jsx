import React, { useState, useEffect, useMemo } from 'react';
import {
  Headphones,
  FileSpreadsheet,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Flag,
  Volume2,
  Square,
  BookOpen,
  Compass,
} from 'lucide-react';
import { BLIND_MOVES, BENCHMARKS, PASSAGE_DRAFT_MOVES, evaluateStrategyMatch } from '../constants/moves';
import { recordAttempt } from '../utils/storage';
import { isTtsSupported, speakParagraphs, stopSpeech } from '../utils/tts';

const CONTRAST_RE = /\b(but|however|yet|although|though|actually|instead|while|still|unfortunately)\b/gi;

function highlightContrast(text) {
  const parts = text.split(CONTRAST_RE);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} style={{ background: '#fef08a', padding: '0 3px', borderRadius: 3, fontWeight: 700 }}>
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export default function PassageArena({ passages, progressMap, onCompletePassage, onStatsChange }) {
  const [selectedId, setSelectedId] = useState(null);
  const [examFilter, setExamFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('ALL');

  const [picks, setPicks] = useState({});
  const [draftMoves, setDraftMoves] = useState({});
  const [flagged, setFlagged] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showZh, setShowZh] = useState(false);
  const [showSource, setShowSource] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState(-1);

  const activePassage = useMemo(
    () => passages.find((p) => p.id === selectedId) || null,
    [passages, selectedId]
  );

  const listeningCount = useMemo(() => passages.filter((p) => p.section === 'listening').length, [passages]);
  const readingCount = useMemo(() => passages.filter((p) => p.section === 'reading').length, [passages]);
  const totalBankQuestions = useMemo(() => passages.reduce((a, p) => a + p.questions.length, 0), [passages]);

  const filtered = useMemo(
    () =>
      passages.filter((p) => {
        if (examFilter !== 'ALL' && p.exam !== examFilter) return false;
        if (sectionFilter !== 'ALL' && p.section !== sectionFilter) return false;
        return true;
      }),
    [passages, examFilter, sectionFilter]
  );

  useEffect(() => () => stopSpeech(), []);

  const openPassage = (id) => {
    stopSpeech();
    setSpeakingIdx(-1);
    setSelectedId(id);
    setPicks({});
    setDraftMoves({});
    setFlagged({});
    setSubmitted(false);
    setShowSource(false);
  };

  const handleSubmit = () => {
    if (!activePassage) return;
    setSubmitted(true);
    let hits = 0;
    activePassage.questions.forEach((q) => {
      const chosen = picks[q.id];
      if (chosen === q.answer) hits += 1;
      recordAttempt({
        questionId: q.id,
        passageId: activePassage.id,
        chosenLabel: chosen,
        answerLabel: q.answer,
        chosenTell: q.blindMove,
        mode: 'passage_blind',
      });
    });
    onStatsChange?.();
    onCompletePassage?.(activePassage.id, {
      blindHits: hits,
      total: activePassage.questions.length,
    });
  };

  const handlePlayTts = () => {
    if (!activePassage) return;
    if (speakingIdx >= 0) {
      stopSpeech();
      setSpeakingIdx(-1);
      return;
    }
    speakParagraphs(activePassage.paragraphs, {
      rate: 0.95,
      onIndexChange: setSpeakingIdx,
      onEnd: () => setSpeakingIdx(-1),
    });
  };

  // Global stats across completed passages
  const doneList = Object.values(progressMap || {});
  const totalQ = doneList.reduce((a, b) => a + (b.total || 0), 0);
  const totalHit = doneList.reduce((a, b) => a + (b.blindHits || 0), 0);
  const globalAcc = totalQ ? Math.round((totalHit / totalQ) * 1000) / 10 : 0;

  if (!activePassage) {
    return (
      <div>
        <div className="card">
          <h2 style={{ margin: '0 0 4px', fontSize: 19 }}>
            📄 整篇同屏盲选（100% 还原真实考卷顺序 + 位置法则）
          </h2>
          <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--ink-muted)' }}>
            经 338 篇四六级听力实测：<strong>98.6% 严格按录音顺序出题</strong>。整篇 3–5 题同屏呈现——
            <strong>🎧 听力第 1 题先扫后题反推（55.6%→83.3%）</strong>，<strong>🎧 听力中/末题守单题 3 招</strong>，
            <strong>📄 阅读末题看前 4 题定全篇立场（50.0%→83.3%）</strong>！
          </p>

          <div className="card-muted">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>
                累计整篇盲选命中率：
                <span style={{ color: globalAcc >= 50 ? '#047857' : '#b45309', fontSize: 18, marginLeft: 4 }}>
                  {totalQ ? `${totalHit}/${totalQ} (${globalAcc}%)` : '挑下面任意一篇开练'}
                </span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                已完成 {doneList.length} / {passages.length} 篇（共 {totalBankQuestions} 道 2025–2026 真题）
              </div>
            </div>
            <div className="benchmark-track">
              <div className="benchmark-fill" style={{ width: `${Math.min(100, globalAcc)}%` }} />
              <div className="benchmark-marker" style={{ left: `${BENCHMARKS.random}%` }}>
                <span>随机 25%</span>
              </div>
              <div className="benchmark-marker target" style={{ left: `${BENCHMARKS.target}%` }}>
                <span>目标 50%</span>
              </div>
              <div className="benchmark-marker ai" style={{ left: `${BENCHMARKS.llmSingle}%` }}>
                <span>AI 68.4%</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {['ALL', 'CET4', 'CET6'].map((e) => (
              <button key={e} className={`btn btn-sm ${examFilter === e ? 'btn-dark' : ''}`} onClick={() => setExamFilter(e)}>
                {e === 'ALL' ? '全部级别' : e}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {[
              { id: 'ALL', label: `全部 (${passages.length} 篇)` },
              { id: 'listening', label: `仅听力 (${listeningCount} 篇)` },
              { id: 'reading', label: `仅阅读 (${readingCount} 篇)` },
            ].map((s) => (
              <button key={s.id} className={`btn btn-sm ${sectionFilter === s.id ? 'btn-dark' : ''}`} onClick={() => setSectionFilter(s.id)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-3">
          {filtered.map((p) => {
            const stat = progressMap?.[p.id];
            return (
              <button key={p.id} className="passage-card" onClick={() => openPassage(p.id)}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <span className="pill">{p.exam} · {p.date}{p.curated ? ' · ⭐精编' : ''}</span>
                    <span className={`pill ${p.section === 'listening' ? 'pill-teal' : 'pill-indigo'}`}>
                      {p.section === 'listening' ? `🎧 听力 ${p.questions.length} 题` : `📄 阅读 ${p.questions.length} 题`}
                    </span>
                  </div>
                  <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>{p.title}</h3>
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-muted)' }}>
                    {p.section === 'listening'
                      ? '第1题扫后题反推 · 中/末题守单题3招 · 提交后可听音验视听一致'
                      : '前4题守单题3招 · 末题看前4题定立场 · 提交后可查转折句'}
                  </p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid var(--border)', fontSize: 12.5 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--ink-muted)' }}>
                    {p.section === 'listening' ? <Headphones size={13} /> : <FileSpreadsheet size={13} />}
                    共 {p.questions.length} 题同屏
                  </span>
                  {stat ? (
                    <span style={{ color: stat.blindHits / stat.total >= 0.5 ? '#047857' : '#b45309', fontWeight: 700 }}>
                      盲选 {stat.blindHits}/{stat.total} ({Math.round((stat.blindHits / stat.total) * 100)}%)
                    </span>
                  ) : (
                    <span style={{ color: 'var(--accent)', fontWeight: 600 }}>开始整篇盲选 →</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const allPicked = activePassage.questions.every((q) => Boolean(picks[q.id]));
  const hits = activePassage.questions.filter((q) => picks[q.id] === q.answer).length;
  const pct = Math.round((hits / activePassage.questions.length) * 100);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <button className="btn btn-sm" onClick={() => { stopSpeech(); setSelectedId(null); }}>
          <ArrowLeft size={14} /> 返回 {passages.length} 篇列表
        </button>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="pill">{activePassage.exam} · {activePassage.date}</span>
          <span className="pill pill-teal">{activePassage.section === 'listening' ? '🎧 听力同屏 3 题' : '📄 阅读同屏 5 题'}</span>
          <button className="btn btn-sm" onClick={() => setShowZh((v) => !v)}>
            {showZh ? '隐藏中文' : '选项中文'}
          </button>
        </div>
      </div>

      <div className="card">
        <h2 style={{ margin: '0 0 6px', fontSize: 19 }}>{activePassage.title}</h2>
        <div className="callout" style={{ margin: 0 }}>
          <Compass size={14} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {activePassage.section === 'listening' ? (
            <span>
              <strong>听力整篇位置法则：</strong>先通扫下方 3 题选项！<strong>第 1 题</strong>借后两题的实词/结局反推开头主题；<strong>第 2、3 题</strong>回归纯单题 3 招，别被脑补改偏。
            </span>
          ) : (
            <span>
              <strong>阅读整篇位置法则：</strong>前 4 题用纯单题 3 招（3对1阵营 / 砍满话 / 主旨腔）；做<strong>第 5 题（末题）</strong>时回看前 4 题选项定全篇作者立场！
            </span>
          )}
        </div>

        {submitted && (
          <div style={{ marginTop: 14 }}>
            <div className="grid-3" style={{ marginBottom: 12 }}>
              <div className="stat-box" style={{ background: pct >= 50 ? '#ecfdf5' : '#fffbeb', borderColor: pct >= 50 ? '#6ee7b7' : '#fcd34d' }}>
                <div className="stat-num" style={{ color: pct >= 50 ? '#047857' : '#b45309' }}>
                  {hits}/{activePassage.questions.length} ({pct}%)
                </div>
                <div className="stat-label">本篇纯盲选命中率</div>
              </div>
              <div className="stat-box">
                <div className="stat-num">+{Math.max(0, pct - 25)} pp</div>
                <div className="stat-label">高于随机瞎蒙 (25%)</div>
              </div>
              <div className="stat-box">
                <div className="stat-num" style={{ color: '#4338ca' }}>68.4%–74.6%</div>
                <div className="stat-label">AI 单题 / 整篇基准</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-sm btn-primary" onClick={() => setShowSource((v) => !v)}>
                <BookOpen size={14} /> {showSource ? '收起原文与视听一致核对' : activePassage.section === 'listening' ? '🎧 展开听力原文 / 语音（验证视听一致）' : '📄 展开阅读原文（标出转折词与原词陷阱）'}
              </button>
              {activePassage.section === 'listening' && isTtsSupported() && (
                <button className="btn btn-sm" onClick={handlePlayTts}>
                  {speakingIdx >= 0 ? <><Square size={12} /> 停止英文朗读</> : <><Volume2 size={14} /> 播放英文语音 (TTS)</>}
                </button>
              )}
            </div>

            {showSource && (
              <div className="card-muted" style={{ marginTop: 10 }}>
                <div style={{ fontSize: 12.5, marginBottom: 8, color: 'var(--ink-muted)' }}>
                  {activePassage.section === 'listening' ? (
                    <>🎧 <strong>听力铁律验证（1,125 题实测）：</strong>黄色高亮为高频转折词（24.6% 出题率）；下方每道题已标出各选项的「录音原词重合率」，感受 68.2% vs 42.1% 的视听一致威力！</>
                  ) : (
                    <>📄 <strong>阅读铁律验证（615 题实测）：</strong>黄色高亮为转折词（30.7% 出题率）；注意阅读里原词照搬仅 22.9% 命中，答案往往靠同义替换！</>
                  )}
                </div>
                <div className="passage-box" style={{ maxHeight: 300 }}>
                  {activePassage.paragraphs.map((para, i) => (
                    <p key={i} className={`passage-para ${speakingIdx === i ? 'speaking' : ''}`}>
                      {highlightContrast(para)}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {activePassage.questions.map((q) => {
        const isPositionHighlight =
          (activePassage.section === 'listening' && q.positionRole === 'first') ||
          (activePassage.section === 'reading' && q.positionRole === 'last');
        const moveInfo = BLIND_MOVES[q.blindMove] || BLIND_MOVES.main_tone;
        const picked = picks[q.id];

        return (
          <div key={q.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <strong>Q{q.number}.</strong>
                <span className={`pill ${isPositionHighlight ? 'pill-indigo' : ''}`}>
                  {q.positionBadge}
                </span>
              </div>
              {submitted && (
                <span className={`pill ${picked === q.answer ? 'pill-teal' : 'pill-danger'}`}>
                  {picked === q.answer ? `✓ 命中 (${q.answer})` : `✗ 选了 ${picked}，正解 ${q.answer}`}
                </span>
              )}
            </div>

            {(activePassage.section === 'reading' || submitted) && (
              <div style={{ fontSize: 14.5, fontWeight: 600, color: 'var(--ink)', marginBottom: 10 }}>
                {activePassage.section === 'listening' ? `录音问句：${q.stem}` : q.stem}
              </div>
            )}

            {q.options.map((opt) => {
              const isFlagged = Boolean(flagged[`${q.id}_${opt.label}`]);
              const isSelected = picked === opt.label;
              let cls = 'option-row';
              if (submitted) {
                if (opt.isCorrect) cls += ' correct-reveal';
                else if (isSelected) cls += ' wrong-reveal';
              } else {
                if (isSelected) cls += ' selected';
                else if (isFlagged) cls += ' flagged';
              }

              return (
                <div key={opt.label} className={cls}>
                  <button
                    className="option-main"
                    disabled={submitted}
                    onClick={() => setPicks((prev) => ({ ...prev, [q.id]: opt.label }))}
                  >
                    <div className={!submitted && isFlagged && !isSelected ? 'option-flagged-text' : ''}>
                      <strong>{opt.label})</strong> {opt.text}
                    </div>
                    {showZh && opt.zh && (
                      <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>{opt.zh}</div>
                    )}
                    {submitted && (
                      <div style={{ marginTop: 5, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                        {opt.blindTag && (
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
                        )}
                        {showSource && (
                          <span className="pill" style={{ fontSize: 11.5 }}>
                            原词重合 {opt.overlapRatio}%
                            {opt.matchedWords?.length ? ` (${opt.matchedWords.slice(0, 3).join(', ')})` : ''}
                          </span>
                        )}
                      </div>
                    )}
                  </button>

                  {!submitted && (
                    <button
                      className="btn btn-sm"
                      onClick={() => setFlagged((f) => ({ ...f, [`${q.id}_${opt.label}`]: !f[`${q.id}_${opt.label}`] }))}
                      style={isFlagged ? { background: '#fef3c7', borderColor: '#f59e0b', color: '#92400e' } : {}}
                    >
                      <Flag size={13} /> {isFlagged ? '已划掉' : '划掉'}
                    </button>
                  )}
                </div>
              );
            })}

            {!submitted && (
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12.5, color: 'var(--ink-muted)', fontWeight: 600 }}>
                  思维草稿（你认为这题用哪招？）：
                </span>
                {PASSAGE_DRAFT_MOVES.map((mid) => {
                  const m = BLIND_MOVES[mid];
                  const active = draftMoves[q.id] === mid;
                  return (
                    <button
                      key={mid}
                      className="btn btn-sm"
                      onClick={() =>
                        setDraftMoves((prev) => ({
                          ...prev,
                          [q.id]: prev[q.id] === mid ? undefined : mid,
                        }))
                      }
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

            {submitted && (() => {
              const validMoves = q.positionRescue ? ['position_rule', q.blindMove] : [q.blindMove];
              const matchRes = evaluateStrategyMatch(draftMoves[q.id], validMoves, picked === q.answer);
              return (
              <div className={`blind-feedback ${picked === q.answer ? 'hit' : 'miss'}`} style={{ marginTop: 10 }}>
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                  <strong style={{ fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    {picked === q.answer ? <CheckCircle2 size={15} color="#047857" /> : <XCircle size={15} color="#be123c" />}
                    纯盲选拆解
                  </strong>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {q.positionRescue && (
                      <span className="pill" style={{ color: BLIND_MOVES.position_rule.color, background: BLIND_MOVES.position_rule.bg, borderColor: BLIND_MOVES.position_rule.border }}>
                        {BLIND_MOVES.position_rule.name}
                      </span>
                    )}
                    <span className="pill" style={{ color: moveInfo.color, background: moveInfo.bg, borderColor: moveInfo.border }}>
                      {moveInfo.name}
                    </span>
                  </div>
                </div>
                <div style={{ fontSize: 13.5, display: 'grid', gap: 5 }}>
                  {q.positionRescue && (
                    <div style={{ color: '#312e81', fontWeight: 600 }}>★ {q.positionRescue}</div>
                  )}
                  <div><strong>① 先砍谁：</strong>{q.cutFirst}</div>
                  <div><strong>② 为什么选 {q.answer}：</strong>{q.whyPick}</div>
                </div>
              </div>
              );
            })()}
          </div>
        );
      })}

      {!submitted && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button className="btn btn-primary" disabled={!allPicked} onClick={handleSubmit}>
            提交本篇 {activePassage.questions.length} 题盲选，看命中率与拆解
          </button>
        </div>
      )}
    </div>
  );
}
