import React, { useState, useEffect } from 'react';
import { FlaskConical, ArrowRight, CheckCircle2, Copy, AlertTriangle, Sparkles, Clock } from 'lucide-react';
import { DISTRACTOR_TELLS } from '../constants/tells';

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}分${String(s).padStart(2, '0')}秒`;
}

export default function CalibrationTest({ passages }) {
  const [track, setTrack] = useState('CET4'); // CET4 | CET6

  const prePassage =
    track === 'CET6'
      ? passages.find((p) => p.calibrationRole === 'calibration_pre_cet6') || passages[11]
      : passages.find((p) => p.calibrationRole === 'calibration_pre') || passages[4];
  const postPassage =
    track === 'CET6'
      ? passages.find((p) => p.calibrationRole === 'calibration_post_cet6') || passages[10]
      : passages.find((p) => p.calibrationRole === 'calibration_post') || passages[3];

  const rescueCase = passages.find((p) => p.calibrationRole === 'micro_lesson_rescue') || passages[0];
  const trapCase = passages.find((p) => p.calibrationRole === 'micro_lesson_trap') || passages[1];

  const [step, setStep] = useState('intro'); // intro | pre | lesson | post_decode | post_verify | report
  const [testerName, setTesterName] = useState('');
  const [preAnswers, setPreAnswers] = useState({});
  const [preTies, setPreTies] = useState({});
  const [preSeconds, setPreSeconds] = useState(0);

  const [postBlind, setPostBlind] = useState({});
  const [postTies, setPostTies] = useState({});
  const [postFinal, setPostFinal] = useState({});
  const [postSeconds, setPostSeconds] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (step !== 'pre') return;
    const t = setInterval(() => setPreSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [step]);

  useEffect(() => {
    if (step !== 'post_decode' && step !== 'post_verify') return;
    const t = setInterval(() => setPostSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [step]);

  const resetAll = (nextTrack = track) => {
    setTrack(nextTrack);
    setStep('intro');
    setPreAnswers({});
    setPreTies({});
    setPreSeconds(0);
    setPostBlind({});
    setPostTies({});
    setPostFinal({});
    setPostSeconds(0);
    setCopied(false);
  };

  const preDone = prePassage.questions.every((q) => Boolean(preAnswers[q.id]));
  const postBlindDone = postPassage.questions.every((q) => Boolean(postBlind[q.id]));
  const postFinalDone = postPassage.questions.every((q) => Boolean(postFinal[q.id]));

  const preHits = prePassage.questions.filter((q) => preAnswers[q.id] === q.answer).length;
  const postBlindHits = postPassage.questions.filter((q) => postBlind[q.id] === q.answer).length;
  const postFinalHits = postPassage.questions.filter((q) => postFinal[q.id] === q.answer).length;

  const preTieQs = prePassage.questions.filter((q) => preTies[q.id]);
  const preTieHits = preTieQs.filter((q) => preAnswers[q.id] === q.answer).length;
  const postTieQs = postPassage.questions.filter((q) => postTies[q.id]);
  const postTieHits = postTieQs.filter((q) => postFinal[q.id] === q.answer).length;

  const buildReportText = () => {
    const prePct = Math.round((preHits / prePassage.questions.length) * 100);
    const blindPct = Math.round((postBlindHits / postPassage.questions.length) * 100);
    const postPct = Math.round((postFinalHits / postPassage.questions.length) * 100);
    return [
      `【Exam Option Coach · 15分钟实战盲测成绩单 (${track})】`,
      `测试者：${testerName || '匿名朋友'}`,
      `1) 前测基准（老办法 ${prePassage.exam} ${prePassage.date} 阅读5题，用时 ${fmtTime(preSeconds)}）：${preHits}/5 (${prePct}%)`,
      `2) 后测 Step 1 纯盲解（未看原文，仅靠选项解码）：${postBlindHits}/5 (${blindPct}%) [对比随机 25%]`,
      `3) 后测 Step 2 原文核验最终成绩（总用时 ${fmtTime(postSeconds)}）：${postFinalHits}/5 (${postPct}%) [相对前测 ${postPct - prePct >= 0 ? '+' : ''}${postPct - prePct} pp]`,
      `4) 二选一纠结题命中：前测 ${preTieQs.length ? `${preTieHits}/${preTieQs.length}` : '无标记'} → 后测 ${postTieQs.length ? `${postTieHits}/${postTieQs.length}` : '无标记'}`,
    ].join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildReportText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="step-bar">
        <div className={`step-chip ${step === 'pre' ? 'active' : ['lesson', 'post_decode', 'post_verify', 'report'].includes(step) ? 'done' : ''}`}>
          1. 前测基准 (5m)
        </div>
        <div className={`step-chip ${step === 'lesson' ? 'active' : ['post_decode', 'post_verify', 'report'].includes(step) ? 'done' : ''}`}>
          2. 速成微课 (3m)
        </div>
        <div className={`step-chip ${['post_decode', 'post_verify'].includes(step) ? 'active' : step === 'report' ? 'done' : ''}`}>
          3. 后测：盲解 + 核验 (7m)
        </div>
        <div className={`step-chip ${step === 'report' ? 'active' : ''}`}>
          4. 对比诊断卡
        </div>
      </div>

      {step === 'intro' && (
        <div className="card">
          <h2 style={{ margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FlaskConical size={21} color="#b45309" /> 15 分钟朋友实战盲测（Friend Calibration Test）
          </h2>
          <p style={{ color: 'var(--ink-muted)', fontSize: 14 }}>
            用同级别、同难度的两篇真题阅读做前后对照，一次测出三个硬指标：
            <strong>① 不看原文前的“纯盲解命中率”有没有远超 25%</strong>；
            <strong>② 加上原文核验后，整体成绩与二选一命中率有没有提高</strong>；
            <strong>③ 做题用时有没有缩短</strong>。
          </p>

          <div style={{ margin: '14px 0' }}>
            <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>
              选择你的备考级别：
            </label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                className={`btn ${track === 'CET4' ? 'btn-dark' : ''}`}
                onClick={() => setTrack('CET4')}
              >
                四级 CET-4 通道（2026-06 同卷两篇）
              </button>
              <button
                className={`btn ${track === 'CET6' ? 'btn-dark' : ''}`}
                onClick={() => setTrack('CET6')}
              >
                六级 CET-6 通道（2025 真题两篇）
              </button>
            </div>
          </div>

          <div style={{ maxWidth: 320, margin: '14px 0' }}>
            <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>
              你的昵称（可选，用于导出成绩单）：
            </label>
            <input
              className="input-field"
              placeholder="例如：小王 / 备考冲 500"
              value={testerName}
              onChange={(e) => setTesterName(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={() => setStep('pre')}>
            开始 {track} 5 分钟前测 <ArrowRight size={15} />
          </button>
        </div>
      )}

      {step === 'pre' && (
        <div>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
              <h3 style={{ margin: 0 }}>阶段 1/3 · 前测基准（按你平时习惯直接做）</h3>
              <span className="pill pill-warn"><Clock size={13} /> 已用时 {fmtTime(preSeconds)}</span>
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--ink-muted)' }}>
              {prePassage.exam} {prePassage.date} · {prePassage.title}（5 题）。如果你在某题陷入「二选一纠结」，顺手点一下右侧标签方便统计。
            </p>
            <div className="passage-box">
              {prePassage.paragraphs.map((p, idx) => (
                <p key={idx} className="passage-para">{p}</p>
              ))}
            </div>
          </div>

          {prePassage.questions.map((q) => (
            <div key={q.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                <strong>Q{q.number}. {q.stem}</strong>
                <button
                  className={`btn btn-sm ${preTies[q.id] ? 'btn-dark' : ''}`}
                  onClick={() => setPreTies((t) => ({ ...t, [q.id]: !t[q.id] }))}
                >
                  {preTies[q.id] ? '已标：二选一纠结' : '标记为二选一纠结'}
                </button>
              </div>
              {q.options.map((o) => (
                <div key={o.label} className={`option-row ${preAnswers[q.id] === o.label ? 'selected' : ''}`}>
                  <button
                    className="option-main"
                    onClick={() => setPreAnswers((a) => ({ ...a, [q.id]: o.label }))}
                  >
                    <strong>{o.label})</strong> {o.text}
                  </button>
                </div>
              ))}
            </div>
          ))}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" disabled={!preDone} onClick={() => setStep('lesson')}>
              提交前测，进入 3 分钟速成微课 <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {step === 'lesson' && (
        <div className="card">
          <h3 style={{ margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={18} color="#0f766e" /> 阶段 2/3 · 3 分钟速成微课：只记 1 个正面救回 + 1 个脑补翻车
          </h3>
          <div className="grid-2" style={{ marginBottom: 14 }}>
            <div className="callout" style={{ margin: 0 }}>
              <strong>✅ 正面救回案例（{rescueCase.title}）：</strong>
              <p style={{ margin: '6px 0 0' }}>{rescueCase.crossStoryline}</p>
            </div>
            <div className="callout callout-danger" style={{ margin: 0 }}>
              <strong>❌ 反面脑补翻车（{trapCase.title}）：</strong>
              <p style={{ margin: '6px 0 0' }}>{trapCase.crossStoryline}</p>
            </div>
          </div>

          <h4 style={{ margin: '12px 0 8px' }}>考场 30 秒口诀：先单题 5 标签砍坑，仅二选一再借同篇，最后原文核验</h4>
          <div className="grid-2">
            {['scope_overreach', 'symmetry_decoy', 'tone_premise_clash', 'focus_shift', 'over_extrapolation_trap'].map((k) => {
              const t = DISTRACTOR_TELLS[k];
              return (
                <div key={k} className="card-muted" style={{ fontSize: 13 }}>
                  <span className="pill" style={{ color: t.color, background: t.bg, borderColor: t.border }}>
                    {t.zh} · {t.en}
                  </span>
                  <div style={{ marginTop: 6 }}>{t.examTip}</div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <button className="btn btn-primary" onClick={() => setStep('post_decode')}>
              我记住了，开始后测 Step 1（纯盲解） <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {step === 'post_decode' && (
        <div>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
              <h3 style={{ margin: 0 }}>阶段 3A · 后测 Step 1（先不看原文，用刚学的方法纯盲解！）</h3>
              <span className="pill pill-warn"><Clock size={13} /> 已用时 {fmtTime(postSeconds)}</span>
            </div>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
              {postPassage.exam} {postPassage.date} · {postPassage.title}（5 题）。先用「范围过满 / 陪跑对称 / 语境违和」砍掉明显炮灰项，选出你的盲解预判。
            </p>
          </div>
          {postPassage.questions.map((q) => (
            <div key={q.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                <strong>Q{q.number}. [先隐藏题干，纯靠选项盲解]</strong>
                <button
                  className={`btn btn-sm ${postTies[q.id] ? 'btn-dark' : ''}`}
                  onClick={() => setPostTies((t) => ({ ...t, [q.id]: !t[q.id] }))}
                >
                  {postTies[q.id] ? '已标：二选一纠结' : '标记为二选一纠结'}
                </button>
              </div>
              {q.options.map((o) => (
                <div key={o.label} className={`option-row ${postBlind[q.id] === o.label ? 'selected' : ''}`}>
                  <button
                    className="option-main"
                    onClick={() => setPostBlind((a) => ({ ...a, [q.id]: o.label }))}
                  >
                    <strong>{o.label})</strong> {o.text}
                  </button>
                </div>
              ))}
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              className="btn btn-primary"
              disabled={!postBlindDone}
              onClick={() => {
                setPostFinal({ ...postBlind });
                setStep('post_verify');
              }}
            >
              锁定盲解预判，放出原文核验 <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {step === 'post_verify' && (
        <div>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
              <h3 style={{ margin: 0 }}>阶段 3B · 后测 Step 2（带着预判读原文核验）</h3>
              <span className="pill pill-warn"><Clock size={13} /> 已用时 {fmtTime(postSeconds)}</span>
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--ink-muted)' }}>
              刚才的盲解预判已经保留，现在扫读原文核验并修正有误的题目。
            </p>
            <div className="passage-box">
              {postPassage.paragraphs.map((p, idx) => (
                <p key={idx} className="passage-para">{p}</p>
              ))}
            </div>
          </div>
          {postPassage.questions.map((q) => (
            <div key={q.id} className="card">
              <div style={{ marginBottom: 10, fontWeight: 700 }}>
                Q{q.number}. {q.stem}{' '}
                <span className="pill pill-teal" style={{ marginLeft: 8 }}>你的盲解预判：{postBlind[q.id]}</span>
              </div>
              {q.options.map((o) => (
                <div key={o.label} className={`option-row ${postFinal[q.id] === o.label ? 'selected' : ''}`}>
                  <button
                    className="option-main"
                    onClick={() => setPostFinal((a) => ({ ...a, [q.id]: o.label }))}
                  >
                    <strong>{o.label})</strong> {o.text}
                  </button>
                </div>
              ))}
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" disabled={!postFinalDone} onClick={() => setStep('report')}>
              生成对比诊断卡 <CheckCircle2 size={15} />
            </button>
          </div>
        </div>
      )}

      {step === 'report' && (
        <div className="card">
          <h2 style={{ margin: '0 0 12px' }}>📊 15 分钟实战盲测对比诊断卡（{track}）</h2>
          <div className="grid-3" style={{ marginBottom: 16 }}>
            <div className="stat-box">
              <div className="stat-num">{preHits}/5 ({Math.round((preHits / 5) * 100)}%)</div>
              <div className="stat-label">前测基准 · 用时 {fmtTime(preSeconds)}</div>
            </div>
            <div className="stat-box" style={{ background: '#fffbeb', borderColor: '#fcd34d' }}>
              <div className="stat-num" style={{ color: '#b45309' }}>
                {postBlindHits}/5 ({Math.round((postBlindHits / 5) * 100)}%)
              </div>
              <div className="stat-label">后测纯盲解命中（对比随机 25%）</div>
            </div>
            <div className="stat-box" style={{ background: '#ecfdf5', borderColor: '#6ee7b7' }}>
              <div className="stat-num" style={{ color: '#047857' }}>
                {postFinalHits}/5 ({Math.round((postFinalHits / 5) * 100)}%)
              </div>
              <div className="stat-label">后测最终命中 · 总用时 {fmtTime(postSeconds)}</div>
            </div>
          </div>

          <div className="card-muted" style={{ whiteSpace: 'pre-line', fontFamily: 'monospace', fontSize: 13 }}>
            {buildReportText()}
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={handleCopy}>
              <Copy size={15} /> {copied ? '已复制！直接粘到微信发给朋友' : '一键复制成绩单'}
            </button>
            <button className="btn" onClick={() => resetAll(track)}>重新测试</button>
          </div>

          <div className="callout" style={{ marginTop: 14 }}>
            <AlertTriangle size={14} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            <strong>逐题核对（后测 {postPassage.title}）：</strong>{' '}
            {postPassage.questions.map((q) => (
              <span key={q.id} style={{ marginRight: 10 }}>
                Q{q.number}: 盲{postBlind[q.id]}→终{postFinal[q.id]}(正解{q.answer})
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
