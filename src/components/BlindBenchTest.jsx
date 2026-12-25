import React, { useState } from 'react';
import { FlaskConical, ArrowRight, Copy, CheckCircle2 } from 'lucide-react';
import { BLIND_MOVES } from '../constants/moves';

export default function BlindBenchTest({ passages }) {
  const [track, setTrack] = useState('CET4');
  const prePassage =
    track === 'CET6'
      ? passages.find((p) => p.id === 'G23') || passages[11]
      : passages.find((p) => p.id === 'G04') || passages[4];
  const postPassage =
    track === 'CET6'
      ? passages.find((p) => p.id === 'G12') || passages[10]
      : passages.find((p) => p.id === 'G01') || passages[3];

  const [step, setStep] = useState('intro'); // intro | pre | tip | post | report
  const [name, setName] = useState('');
  const [prePicks, setPrePicks] = useState({});
  const [postPicks, setPostPicks] = useState({});
  const [copied, setCopied] = useState(false);

  const preDone = prePassage.questions.every((q) => Boolean(prePicks[q.id]));
  const postDone = postPassage.questions.every((q) => Boolean(postPicks[q.id]));
  const preHits = prePassage.questions.filter((q) => prePicks[q.id] === q.answer).length;
  const postHits = postPassage.questions.filter((q) => postPicks[q.id] === q.answer).length;

  const prePct = Math.round((preHits / prePassage.questions.length) * 100);
  const postPct = Math.round((postHits / postPassage.questions.length) * 100);

  const reportText = [
    `【四六级纯盲选胜率 5 分钟实测 (${track})】`,
    `测试者：${name || '匿名考生'}`,
    `• 裸盲选前测（不看原文 5 题）：${preHits}/5 (${prePct}%) [随机基准 25%]`,
    `• 学完 3 招后盲选（不看原文 5 题）：${postHits}/5 (${postPct}%) [${postPct - prePct >= 0 ? '+' : ''}${postPct - prePct} pp]`,
    `• 对比 AI 单题盲选基准 (68.4%)：${postPct >= 60 ? '已逼近 AI 水平！' : postPct >= 50 ? '已突破 50% 第一目标！' : '继续练 10 题即可破 50%'}`,
  ].join('\n');

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const reset = () => {
    setStep('intro');
    setPrePicks({});
    setPostPicks({});
    setCopied(false);
  };

  return (
    <div>
      <div className="step-bar">
        <div className={`step-chip ${step === 'pre' ? 'active' : ['tip', 'post', 'report'].includes(step) ? 'done' : ''}`}>
          1. 裸盲选前测 (5 题)
        </div>
        <div className={`step-chip ${step === 'tip' ? 'active' : ['post', 'report'].includes(step) ? 'done' : ''}`}>
          2. 1 分钟速览 3 招
        </div>
        <div className={`step-chip ${step === 'post' ? 'active' : step === 'report' ? 'done' : ''}`}>
          3. 学后盲选后测 (5 题)
        </div>
        <div className={`step-chip ${step === 'report' ? 'active' : ''}`}>
          4. 胜率对比成绩单
        </div>
      </div>

      {step === 'intro' && (
        <div className="card">
          <h2 style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FlaskConical size={20} color="#b45309" /> 5 分钟盲选前后对比测（验证你能不能破 50%）
          </h2>
          <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--ink-muted)' }}>
            全程<strong>不看原文（保留卷面题干，还原真实阅读考卷）</strong>：先用直觉裸盲选 5 题测基准，再用 1 分钟记住 3 招，最后盲选同难度 5 题，直接看你的盲选胜率涨了多少！
          </p>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
            <button className={`btn ${track === 'CET4' ? 'btn-dark' : ''}`} onClick={() => setTrack('CET4')}>
              四级 CET-4 盲测
            </button>
            <button className={`btn ${track === 'CET6' ? 'btn-dark' : ''}`} onClick={() => setTrack('CET6')}>
              六级 CET-6 盲测
            </button>
          </div>
          <div style={{ maxWidth: 300, marginBottom: 14 }}>
            <input
              className="input-field"
              placeholder="你的昵称（可选，用于导出成绩单）"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={() => setStep('pre')}>
            开始裸盲选前测 (5 题) <ArrowRight size={15} />
          </button>
        </div>
      )}

      {step === 'pre' && (
        <div>
          <div className="card">
            <h3 style={{ margin: '0 0 4px' }}>阶段 1/3 · 裸盲选前测（{prePassage.exam} 5 题）</h3>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
              不给原文，只看卷面题干和选项，纯按你现在的感觉盲选这 5 道题。
            </p>
          </div>
          {prePassage.questions.map((q) => (
            <div key={q.id} className="card">
              <strong style={{ display: 'block', marginBottom: 8 }}>Q{q.number}. {q.stem}</strong>
              {q.options.map((o) => (
                <div key={o.label} className={`option-row ${prePicks[q.id] === o.label ? 'selected' : ''}`}>
                  <button className="option-main" onClick={() => setPrePicks((p) => ({ ...p, [q.id]: o.label }))}>
                    <strong>{o.label})</strong> {o.text}
                  </button>
                </div>
              ))}
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" disabled={!preDone} onClick={() => setStep('tip')}>
              提交前测，看 1 分钟 3 招速览 <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {step === 'tip' && (
        <div className="card">
          <h3 style={{ margin: '0 0 10px' }}>阶段 2/3 · 1 分钟记住这 3 招，马上用进后测！</h3>
          <div className="grid-3" style={{ marginBottom: 16 }}>
            {['camp_3v1', 'kill_extremes', 'main_tone'].map((k) => {
              const m = BLIND_MOVES[k];
              return (
                <div key={k} className="card-muted" style={{ fontSize: 13.5 }}>
                  <span className="pill" style={{ color: m.color, background: m.bg, borderColor: m.border }}>
                    {m.name}
                  </span>
                  <div style={{ marginTop: 6, fontWeight: 600 }}>{m.oneLiner}</div>
                  <div style={{ marginTop: 4, fontSize: 12.5, color: 'var(--ink-muted)' }}>{m.example}</div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={() => setStep('post')}>
              记住了，开始后测盲选 (5 题) <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}

      {step === 'post' && (
        <div>
          <div className="card">
            <h3 style={{ margin: '0 0 4px' }}>阶段 3/3 · 学后盲选后测（{postPassage.exam} 5 题）</h3>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
              用刚记住的 3 招（先砍满话/废话 → 看 3 对 1 阵营 → 选主旨腔），纯单题盲选这 5 题！
            </p>
          </div>
          {postPassage.questions.map((q) => (
            <div key={q.id} className="card">
              <strong style={{ display: 'block', marginBottom: 8 }}>Q{q.number}. {q.stem}</strong>
              {q.options.map((o) => (
                <div key={o.label} className={`option-row ${postPicks[q.id] === o.label ? 'selected' : ''}`}>
                  <button className="option-main" onClick={() => setPostPicks((p) => ({ ...p, [q.id]: o.label }))}>
                    <strong>{o.label})</strong> {o.text}
                  </button>
                </div>
              ))}
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" disabled={!postDone} onClick={() => setStep('report')}>
              查看盲选胜率成绩单 <CheckCircle2 size={15} />
            </button>
          </div>
        </div>
      )}

      {step === 'report' && (
        <div className="card">
          <h2 style={{ margin: '0 0 12px' }}>📊 5 分钟纯盲选胜率成绩单（{track}）</h2>
          <div className="grid-3" style={{ marginBottom: 14 }}>
            <div className="stat-box">
              <div className="stat-num">{preHits}/5 ({prePct}%)</div>
              <div className="stat-label">前测裸盲选（随机 25%）</div>
            </div>
            <div className="stat-box" style={{ background: postPct >= 50 ? '#ecfdf5' : '#fffbeb', borderColor: postPct >= 50 ? '#6ee7b7' : '#fcd34d' }}>
              <div className="stat-num" style={{ color: postPct >= 50 ? '#047857' : '#b45309' }}>
                {postHits}/5 ({postPct}%)
              </div>
              <div className="stat-label">学完 3 招后盲选</div>
            </div>
            <div className="stat-box">
              <div className="stat-num" style={{ color: '#4338ca' }}>68.4%</div>
              <div className="stat-label">AI 单题盲选基准线</div>
            </div>
          </div>

          <div className="card-muted" style={{ whiteSpace: 'pre-line', fontFamily: 'monospace', fontSize: 13 }}>
            {reportText}
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={copyReport}>
              <Copy size={15} /> {copied ? '已复制！直接发微信给朋友' : '一键复制成绩单'}
            </button>
            <button className="btn" onClick={reset}>重新测一次</button>
          </div>

          <div style={{ marginTop: 14, display: 'grid', gap: 8 }}>
            <strong>后测 5 题盲选复盘：</strong>
            {postPassage.questions.map((q) => (
              <div key={q.id} className="card-muted" style={{ fontSize: 13 }}>
                <strong>Q{q.number}（你选 {postPicks[q.id]} / 正解 {q.answer}）：</strong>
                {q.whyPick}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
