import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Volume2,
  Square,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Flag,
  Clock,
  ArrowRight,
  Compass,
  Crosshair,
} from 'lucide-react';
import { DISTRACTOR_TELLS } from '../constants/tells';
import { isTtsSupported, speakParagraphs, stopSpeech } from '../utils/tts';
import { recordAttempt } from '../utils/storage';

function highlightEvidenceInParagraph(para, evidenceList, focusedQNum) {
  if (!evidenceList.length) return para;
  // Find first matching evidence snippet in this paragraph
  for (const item of evidenceList) {
    const snippet = item.evidence.trim();
    if (!snippet || snippet.length < 16) continue;
    // Try exact match first, then first 50 chars match
    let startIdx = para.indexOf(snippet);
    let matchLen = snippet.length;
    if (startIdx < 0) {
      const prefix = snippet.slice(0, Math.min(48, snippet.length));
      startIdx = para.indexOf(prefix);
      if (startIdx >= 0) {
        // Extend to next sentence boundary
        const endDot = para.indexOf('.', startIdx + prefix.length);
        matchLen = endDot > 0 ? endDot - startIdx + 1 : Math.min(snippet.length, para.length - startIdx);
      }
    }
    if (startIdx >= 0) {
      const before = para.slice(0, startIdx);
      const hit = para.slice(startIdx, startIdx + matchLen);
      const after = para.slice(startIdx + matchLen);
      const isFocused = focusedQNum === item.number;
      return (
        <>
          {before}
          <mark
            className={`evidence-hl ${isFocused ? 'evidence-focused' : ''}`}
            data-qnum={item.number}
          >
            <span className="evidence-tag">Q{item.number}</span>
            {hit}
          </mark>
          {after}
        </>
      );
    }
  }
  return para;
}

export default function StandardDrill({ passage, onBack, onComplete, onWeaknessChange }) {
  const [stage, setStage] = useState('decode'); // decode | verify | autopsy
  const [blindPicks, setBlindPicks] = useState({});
  const [finalPicks, setFinalPicks] = useState({});
  const [confidence, setConfidence] = useState({});
  const [flagged, setFlagged] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [timerActive, setTimerActive] = useState(true);

  const [speakingIdx, setSpeakingIdx] = useState(-1);
  const [ttsRate, setTtsRate] = useState(0.95);
  const [showScript, setShowScript] = useState(passage.section === 'reading');

  const [reskinPick, setReskinPick] = useState(null);
  const [showZh, setShowZh] = useState(false);
  const [focusedQNum, setFocusedQNum] = useState(null);
  const passageBoxRef = useRef(null);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  useEffect(() => {
    if (stage !== 'decode' || !timerActive || secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [stage, timerActive, secondsLeft]);

  const toggleFlag = (qid, label) => {
    const key = `${qid}_${label}`;
    setFlagged((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allBlindPicked = passage.questions.every((q) => Boolean(blindPicks[q.id]));
  const allFinalPicked = passage.questions.every((q) => Boolean(finalPicks[q.id]));

  const enterVerify = () => {
    setTimerActive(false);
    setFinalPicks({ ...blindPicks });
    setStage('verify');
  };

  const enterAutopsy = () => {
    stopSpeech();
    setShowScript(true);
    setStage('autopsy');
    const blindHits = passage.questions.filter((q) => blindPicks[q.id] === q.answer).length;
    const finalHits = passage.questions.filter((q) => finalPicks[q.id] === q.answer).length;

    // Record per-question attempts into persistent weakness radar
    passage.questions.forEach((q) => {
      const chosen = finalPicks[q.id];
      const chosenOpt = q.options.find((o) => o.label === chosen);
      recordAttempt({
        questionId: q.id,
        passageId: passage.id,
        chosenLabel: chosen,
        answerLabel: q.answer,
        chosenTell: chosenOpt?.tell,
        mode: 'standard',
      });
    });
    onWeaknessChange?.();

    onComplete?.(passage.id, {
      blindHits,
      finalHits,
      total: passage.questions.length,
    });
  };

  const jumpToEvidence = (qNumber) => {
    setShowScript(true);
    setFocusedQNum(qNumber);
    setTimeout(() => {
      const box = passageBoxRef.current;
      if (!box) return;
      const target = box.querySelector(`mark[data-qnum="${qNumber}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handlePlayTts = () => {
    if (speakingIdx >= 0) {
      stopSpeech();
      setSpeakingIdx(-1);
      return;
    }
    speakParagraphs(passage.paragraphs, {
      rate: ttsRate,
      onIndexChange: setSpeakingIdx,
      onEnd: () => setSpeakingIdx(-1),
    });
  };

  const blindHits = passage.questions.filter((q) => blindPicks[q.id] === q.answer).length;
  const finalHits = passage.questions.filter((q) => finalPicks[q.id] === q.answer).length;
  const evidenceList = passage.questions.map((q) => ({ number: q.number, evidence: q.evidence || '' }));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
        <button className="btn btn-sm" onClick={() => { stopSpeech(); onBack(); }}>
          <ArrowLeft size={15} /> 返回题库
        </button>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="pill">{passage.exam} · {passage.date}</span>
          <span className="pill pill-teal">{passage.section === 'listening' ? '听力 Listening' : '阅读 Reading'}</span>
          {stage === 'autopsy' && <span className="pill pill-warn">{passage.spotlightLabel}</span>}
          {stage === 'decode' && (
            <button className="btn btn-sm" onClick={() => setTimerActive((v) => !v)}>
              <Clock size={14} /> {secondsLeft}s {timerActive ? '倒计时' : '已暂停'}
            </button>
          )}
        </div>
      </div>

      <div className="step-bar">
        <div className={`step-chip ${stage === 'decode' ? 'active' : 'done'}`}>
          1. Decode 盲解预判（仅看选项）
        </div>
        <div className={`step-chip ${stage === 'verify' ? 'active' : stage === 'autopsy' ? 'done' : ''}`}>
          2. Verify 原文/听力核验
        </div>
        <div className={`step-chip ${stage === 'autopsy' ? 'active' : ''}`}>
          3. Autopsy 陷阱解剖 + 换皮迁移
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>{passage.title}</h2>
            <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: 13.5 }}>
              {stage === 'autopsy'
                ? passage.subtitle
                : '做题阶段已隐藏核心套路提示，提交最终答案后揭晓复盘。'}
            </p>
          </div>
          <button className="btn btn-sm" onClick={() => setShowZh((v) => !v)}>
            {showZh ? '隐藏选项中文' : '显示选项中文'}
          </button>
        </div>

        {stage === 'decode' && (
          <div className="callout" style={{ marginTop: 14 }}>
            <strong>盲解预判纪律：</strong>先不看原文和题干！用 45 秒通扫同篇 {passage.questions.length} 题选项：① 点右侧小旗把最像“人造陪跑”的项划掉；② 选出预判答案并标信心度；③ <strong>仅在单题二选一拿不准时</strong>，才借同篇其他题的实词做旁证。
          </div>
        )}

        {(stage === 'verify' || stage === 'autopsy') && (
          <div style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: 14 }}>
                {passage.section === 'listening' ? '🎧 听力原文与语音核验' : '📄 阅读原文核验'}
                {stage === 'autopsy' && (
                  <span style={{ fontWeight: 400, fontSize: 12.5, color: 'var(--ink-muted)', marginLeft: 8 }}>
                    （已精确标出各题证据句，点下方题目「定位原文」可直达）
                  </span>
                )}
              </strong>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {passage.section === 'listening' && isTtsSupported() && (
                  <>
                    <button className="btn btn-sm btn-primary" onClick={handlePlayTts}>
                      {speakingIdx >= 0 ? <><Square size={13} /> 停止朗读</> : <><Volume2 size={14} /> 播放英文语音 (TTS)</>}
                    </button>
                    <button
                      className="btn btn-sm"
                      onClick={() => setTtsRate((r) => (r === 0.95 ? 0.8 : 0.95))}
                    >
                      语速 {ttsRate}x
                    </button>
                  </>
                )}
                {passage.section === 'listening' && (
                  <button className="btn btn-sm" onClick={() => setShowScript((v) => !v)}>
                    {showScript ? '隐藏听力文本（练纯听）' : '显示听力原文核验'}
                  </button>
                )}
              </div>
            </div>
            {showScript ? (
              <div className="passage-box" ref={passageBoxRef}>
                {passage.paragraphs.map((para, idx) => (
                  <p key={idx} className={`passage-para ${speakingIdx === idx ? 'speaking' : ''}`}>
                    {stage === 'autopsy'
                      ? highlightEvidenceInParagraph(para, evidenceList, focusedQNum)
                      : para}
                  </p>
                ))}
              </div>
            ) : (
              <div className="card-muted" style={{ textAlign: 'center', padding: 20, color: 'var(--ink-muted)' }}>
                点击上方「播放英文语音」边听边核验你的预判，或点击「显示听力原文核验」对照文字。
              </div>
            )}
          </div>
        )}
      </div>

      {stage === 'autopsy' && (
        <div className="card">
          <div className="grid-3" style={{ marginBottom: 14 }}>
            <div className="stat-box">
              <div className="stat-num" style={{ color: '#0f766e' }}>
                {blindHits}/{passage.questions.length} ({Math.round((blindHits / passage.questions.length) * 100)}%)
              </div>
              <div className="stat-label">Step 1 纯盲解命中（对比随机 25%）</div>
            </div>
            <div className="stat-box">
              <div className="stat-num" style={{ color: '#047857' }}>
                {finalHits}/{passage.questions.length} ({Math.round((finalHits / passage.questions.length) * 100)}%)
              </div>
              <div className="stat-label">Step 2 原文核验最终命中</div>
            </div>
            <div className="stat-box">
              <div className="stat-num" style={{ color: '#4338ca' }}>
                {finalHits - blindHits >= 0 ? `+${finalHits - blindHits}` : finalHits - blindHits} 题
              </div>
              <div className="stat-label">原文核验净修正</div>
            </div>
          </div>

          <div className="callout callout-indigo">
            <strong>同篇全局线索复盘：</strong>{passage.crossStoryline}
          </div>
          {passage.overExtrapolationNote && (
            <div className="callout callout-danger">
              <AlertTriangle size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              <strong>{passage.overExtrapolationNote}</strong>
            </div>
          )}
        </div>
      )}

      {passage.questions.map((q) => {
        const currentPick = stage === 'decode' ? blindPicks[q.id] : finalPicks[q.id];
        return (
          <div key={q.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>
                Q{q.number}.{' '}
                {stage === 'decode' ? (
                  <span style={{ color: 'var(--ink-muted)', fontWeight: 500 }}>
                    [盲解阶段隐藏题干，仅看 4 个选项]
                  </span>
                ) : (
                  q.stem
                )}
              </div>
              {stage === 'autopsy' && (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <button className="btn btn-sm" onClick={() => jumpToEvidence(q.number)}>
                    <Crosshair size={13} /> 定位原文
                  </button>
                  <span className={`pill ${finalPicks[q.id] === q.answer ? 'pill-teal' : 'pill-danger'}`}>
                    盲解: {blindPicks[q.id] || '-'} → 最终: {finalPicks[q.id] || '-'}（正解 {q.answer}）
                  </span>
                </div>
              )}
            </div>

            {q.options.map((opt) => {
              const isFlagged = Boolean(flagged[`${q.id}_${opt.label}`]);
              const isSelected = currentPick === opt.label;
              const tellInfo = DISTRACTOR_TELLS[opt.tell] || DISTRACTOR_TELLS.focus_shift;

              let rowClass = 'option-row';
              if (stage === 'autopsy') {
                if (opt.isCorrect) rowClass += ' correct-reveal';
                else if (isSelected && !opt.isCorrect) rowClass += ' wrong-reveal';
              } else {
                if (isSelected) rowClass += ' selected';
                else if (isFlagged) rowClass += ' flagged';
              }

              return (
                <div key={opt.label} className={rowClass}>
                  <button
                    className="option-main"
                    disabled={stage === 'autopsy'}
                    onClick={() => {
                      if (stage === 'decode') setBlindPicks((p) => ({ ...p, [q.id]: opt.label }));
                      else if (stage === 'verify') setFinalPicks((p) => ({ ...p, [q.id]: opt.label }));
                    }}
                  >
                    <div className={stage !== 'autopsy' && isFlagged && !isSelected ? 'option-flagged-text' : ''}>
                      <strong>{opt.label})</strong> {opt.text}
                    </div>
                    {showZh && opt.zh && (
                      <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 3 }}>{opt.zh}</div>
                    )}
                    {stage === 'autopsy' && (
                      <div style={{ marginTop: 6, fontSize: 12.5, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                        <span
                          className="pill"
                          style={{
                            color: tellInfo.color,
                            background: tellInfo.bg,
                            borderColor: tellInfo.border,
                          }}
                        >
                          {tellInfo.zh}
                        </span>
                        <span style={{ color: 'var(--ink-muted)' }}>{opt.why}</span>
                      </div>
                    )}
                  </button>

                  {stage !== 'autopsy' && (
                    <button
                      className="btn btn-sm"
                      title="标记为疑似人造陪跑项"
                      onClick={() => toggleFlag(q.id, opt.label)}
                      style={isFlagged ? { background: '#fef3c7', borderColor: '#f59e0b', color: '#92400e' } : {}}
                    >
                      <Flag size={13} /> {isFlagged ? '已排' : '排坑'}
                    </button>
                  )}
                </div>
              );
            })}

            {stage === 'decode' && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>当前信心：</span>
                {[
                  { id: 'high', label: '比较稳' },
                  { id: 'tie', label: '二选一纠结' },
                  { id: 'guess', label: '纯蒙' },
                ].map((c) => (
                  <button
                    key={c.id}
                    className={`btn btn-sm ${confidence[q.id] === c.id ? 'btn-dark' : ''}`}
                    onClick={() => setConfidence((prev) => ({ ...prev, [q.id]: c.id }))}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            )}

            {stage === 'autopsy' && (
              <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
                <div className="card-muted" style={{ fontSize: 13 }}>
                  <div><strong>核心争议轴：</strong>{q.disputeAxis}</div>
                  <div style={{ marginTop: 4 }}><strong>盲解排坑步骤：</strong>{q.blindStrategy}</div>
                </div>
                {q.crossClue && (
                  <div className={`callout ${q.crossClue.type === 'trap' ? 'callout-danger' : ''}`} style={{ margin: 0 }}>
                    {q.crossClue.text}
                  </div>
                )}
                <div className="grid-2" style={{ gap: 8 }}>
                  <div className="card-muted" style={{ fontSize: 12.5, borderColor: '#c7d2fe', background: '#eef2ff' }}>
                    <strong style={{ color: '#3730a3' }}><Compass size={13} style={{ verticalAlign: 'text-bottom' }} /> 跨考试通用法则（可迁移）：</strong>
                    <div style={{ marginTop: 3 }}>{q.transferLayer.universalRule}</div>
                  </div>
                  <div className="card-muted" style={{ fontSize: 12.5 }}>
                    <strong>四六级专属特征：</strong>
                    <div style={{ marginTop: 3 }}>{q.transferLayer.cetSpecific}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {stage === 'decode' && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button className="btn btn-primary" disabled={!allBlindPicked} onClick={enterVerify}>
            完成盲解预判，进入原文核验 <ArrowRight size={15} />
          </button>
        </div>
      )}

      {stage === 'verify' && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button className="btn btn-primary" disabled={!allFinalPicked} onClick={enterAutopsy}>
            提交最终答案，查看陷阱解剖 <CheckCircle2 size={15} />
          </button>
        </div>
      )}

      {stage === 'autopsy' && passage.reskinDrill && (
        <div className="card" style={{ borderColor: '#a5b4fc', background: '#f8fafc' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
            <h3 style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 6, color: '#312e81' }}>
              <Sparkles size={17} /> 15 秒换皮迁移微测（Reskin Transfer Drill）
            </h3>
            <span className="pill pill-indigo">{passage.reskinDrill.domain}</span>
          </div>
          <p style={{ whiteSpace: 'pre-line', fontSize: 14, margin: '8px 0 12px' }}>
            {passage.reskinDrill.prompt}
          </p>
          {passage.reskinDrill.options.map((opt) => {
            const picked = reskinPick === opt.label;
            const isAns = opt.label === passage.reskinDrill.answer;
            let cls = 'option-row';
            if (reskinPick) {
              if (isAns) cls += ' correct-reveal';
              else if (picked) cls += ' wrong-reveal';
            }
            return (
              <div key={opt.label} className={cls}>
                <button className="option-main" disabled={Boolean(reskinPick)} onClick={() => setReskinPick(opt.label)}>
                  <strong>{opt.label})</strong> {opt.text}
                </button>
              </div>
            );
          })}
          {reskinPick && (
            <div className="callout callout-indigo" style={{ marginTop: 10 }}>
              <strong>{reskinPick === passage.reskinDrill.answer ? '✅ 迁移成功！你已经把这套出题逻辑带到新场景了。' : `❌ 正解是 ${passage.reskinDrill.answer}，再看一眼同构逻辑：`}</strong>{' '}
              {passage.reskinDrill.explanation}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
