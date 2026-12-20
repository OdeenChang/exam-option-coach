import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Zap,
  FlaskConical,
  FileText,
  KeyRound,
  CheckCircle2,
  Headphones,
  FileSpreadsheet,
} from 'lucide-react';
import passagesData from './data/passages.json';
import StandardDrill from './components/StandardDrill';
import BlindRescueMode from './components/BlindRescueMode';
import CalibrationTest from './components/CalibrationTest';
import CheatSheet from './components/CheatSheet';
import ByokAnalyzer from './components/ByokAnalyzer';
import { DISTRACTOR_TELLS } from './constants/tells';

export default function App() {
  const [tab, setTab] = useState('standard'); // standard | blind | calibration | cheatsheet | byok
  const [activePassageId, setActivePassageId] = useState(null);
  const [examFilter, setExamFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [progress, setProgress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('eoc_progress') || '{}');
    } catch {
      return {};
    }
  });

  const activePassage = useMemo(
    () => passagesData.find((p) => p.id === activePassageId) || null,
    [activePassageId]
  );

  const filteredPassages = useMemo(
    () =>
      passagesData.filter((p) => {
        if (examFilter !== 'ALL' && p.exam !== examFilter) return false;
        if (sectionFilter !== 'ALL' && p.section !== sectionFilter) return false;
        return true;
      }),
    [examFilter, sectionFilter]
  );

  const handleComplete = (passageId, stats) => {
    const next = { ...progress, [passageId]: stats };
    setProgress(next);
    localStorage.setItem('eoc_progress', JSON.stringify(next));
  };

  const completedCount = Object.keys(progress).length;

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div className="brand">
          <div className="brand-mark">OC</div>
          <div>
            <h1>Exam Option Coach</h1>
            <p>选项解码 · 原文核验 · 极限盲解双轨教练</p>
          </div>
        </div>

        <nav className="nav-tabs">
          <button
            className={`nav-btn ${tab === 'standard' ? 'active' : ''}`}
            onClick={() => { setTab('standard'); setActivePassageId(null); }}
          >
            <BookOpen size={15} /> 三段式训练 ({completedCount}/{passagesData.length})
          </button>
          <button
            className={`nav-btn ${tab === 'blind' ? 'active' : ''}`}
            onClick={() => { setTab('blind'); setActivePassageId(null); }}
          >
            <Zap size={15} /> 极限盲解冲刺
          </button>
          <button
            className={`nav-btn highlight ${tab === 'calibration' ? 'active' : ''}`}
            onClick={() => { setTab('calibration'); setActivePassageId(null); }}
          >
            <FlaskConical size={15} /> 15 分钟朋友盲测
          </button>
          <button
            className={`nav-btn ${tab === 'cheatsheet' ? 'active' : ''}`}
            onClick={() => { setTab('cheatsheet'); setActivePassageId(null); }}
          >
            <FileText size={15} /> 考前速查卡
          </button>
          <button
            className={`nav-btn ${tab === 'byok' ? 'active' : ''}`}
            onClick={() => { setTab('byok'); setActivePassageId(null); }}
          >
            <KeyRound size={15} /> 解析新题
          </button>
        </nav>
      </header>

      {tab === 'standard' && activePassage && (
        <StandardDrill
          passage={activePassage}
          onBack={() => setActivePassageId(null)}
          onComplete={handleComplete}
        />
      )}

      {tab === 'standard' && !activePassage && (
        <div>
          <div className="card">
            <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>把大模型的“逆向出题人直觉”，练成你的考场肌肉记忆</h2>
            <p style={{ margin: '0 0 12px', fontSize: 14, color: 'var(--ink-muted)' }}>
              基于 2025–2026 真实四六级精编 <strong>12 篇（48 题）+ 12 道跨考试换皮迁移微测</strong>。
              每一篇都走「先盲解预判 → 再原文/语音核验 → 5 标签陷阱解剖 + 换皮迁移」，同时支持在顶部切到「极限盲解冲刺」专练没听清/时间不够时的兜底胜率。
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {['scope_overreach', 'symmetry_decoy', 'tone_premise_clash', 'focus_shift', 'over_extrapolation_trap'].map((k) => {
                const t = DISTRACTOR_TELLS[k];
                return (
                  <span
                    key={k}
                    className="pill"
                    style={{ color: t.color, background: t.bg, borderColor: t.border }}
                    title={t.rule}
                  >
                    {t.zh}
                  </span>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {['ALL', 'CET4', 'CET6'].map((e) => (
                <button
                  key={e}
                  className={`btn btn-sm ${examFilter === e ? 'btn-dark' : ''}`}
                  onClick={() => setExamFilter(e)}
                >
                  {e === 'ALL' ? '全部级别' : e}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {[
                { id: 'ALL', label: '听力 + 阅读' },
                { id: 'listening', label: '仅听力' },
                { id: 'reading', label: '仅阅读' },
              ].map((s) => (
                <button
                  key={s.id}
                  className={`btn btn-sm ${sectionFilter === s.id ? 'btn-dark' : ''}`}
                  onClick={() => setSectionFilter(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-3">
            {filteredPassages.map((p) => {
              const stat = progress[p.id];
              return (
                <button
                  key={p.id}
                  className="passage-card"
                  onClick={() => setActivePassageId(p.id)}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                      <span className="pill">
                        {p.exam} · {p.date}
                      </span>
                      <span className={`pill ${p.spotlight === 'over_extrapolation_trap' ? 'pill-danger' : 'pill-warn'}`}>
                        {p.spotlightLabel}
                      </span>
                    </div>
                    <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>{p.title}</h3>
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>{p.subtitle}</p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid var(--border)', fontSize: 12.5 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--ink-muted)' }}>
                      {p.section === 'listening' ? <Headphones size={13} /> : <FileSpreadsheet size={13} />}
                      {p.section === 'listening' ? '听力' : '阅读'} · {p.questions.length} 题 + 换皮微测
                    </span>
                    {stat ? (
                      <span style={{ color: '#047857', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <CheckCircle2 size={13} /> 盲{stat.blindHits}/终{stat.finalHits}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--accent)', fontWeight: 600 }}>开始训练 →</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'blind' && <BlindRescueMode passages={passagesData} />}
      {tab === 'calibration' && <CalibrationTest passages={passagesData} />}
      {tab === 'cheatsheet' && <CheatSheet />}
      {tab === 'byok' && <ByokAnalyzer />}
    </div>
  );
}
