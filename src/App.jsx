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
  Target,
  Trash2,
  X,
} from 'lucide-react';
import passagesData from './data/passages.json';
import StandardDrill from './components/StandardDrill';
import BlindRescueMode from './components/BlindRescueMode';
import CalibrationTest from './components/CalibrationTest';
import CheatSheet from './components/CheatSheet';
import ByokAnalyzer from './components/ByokAnalyzer';
import { DISTRACTOR_TELLS } from './constants/tells';
import {
  loadProgress,
  saveProgress,
  loadMistakes,
  loadTellStats,
  clearWeaknessData,
} from './utils/storage';

const TELL_KEYS = [
  'scope_overreach',
  'symmetry_decoy',
  'tone_premise_clash',
  'focus_shift',
  'over_extrapolation_trap',
];

export default function App() {
  const [tab, setTab] = useState('standard'); // standard | blind | calibration | cheatsheet | byok
  const [activePassageId, setActivePassageId] = useState(null);
  const [examFilter, setExamFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [progress, setProgress] = useState(() => loadProgress());
  const [mistakesMap, setMistakesMap] = useState(() => loadMistakes());
  const [tellStats, setTellStats] = useState(() => loadTellStats());
  const [showOnboarding, setShowOnboarding] = useState(
    () => localStorage.getItem('eoc_hide_onboarding') !== '1'
  );

  const refreshWeakness = () => {
    setMistakesMap(loadMistakes());
    setTellStats(loadTellStats());
  };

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
    saveProgress(next);
  };

  const dismissOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem('eoc_hide_onboarding', '1');
  };

  const completedList = Object.values(progress);
  const completedCount = completedList.length;
  const totalQDone = completedList.reduce((acc, s) => acc + (s.total || 0), 0);
  const totalBlindHits = completedList.reduce((acc, s) => acc + (s.blindHits || 0), 0);
  const totalFinalHits = completedList.reduce((acc, s) => acc + (s.finalHits || 0), 0);
  const mistakeCount = Object.keys(mistakesMap).length;
  const totalTellTraps = TELL_KEYS.reduce((acc, k) => acc + (tellStats[k] || 0), 0);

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
            <Zap size={15} /> 极限盲解冲刺{mistakeCount > 0 ? ` (${mistakeCount}错题)` : ''}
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
          onWeaknessChange={refreshWeakness}
        />
      )}

      {tab === 'standard' && !activePassage && (
        <div>
          {showOnboarding && (
            <div className="card onboarding-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <strong style={{ fontSize: 15, color: '#115e59' }}>👋 第一次来？推荐 3 步快速上手路线：</strong>
                  <div className="grid-3" style={{ marginTop: 10, gap: 10 }}>
                    <button className="onboarding-step" onClick={() => setTab('calibration')}>
                      <strong>Step 1 · 15 分钟盲测</strong>
                      <span>先测老办法 vs 选项解码的真实差距（支持四级/六级）</span>
                    </button>
                    <div className="onboarding-step" style={{ cursor: 'default' }}>
                      <strong>Step 2 · 刷 3 篇三段式</strong>
                      <span>把 5 类干扰项标签和跨题救回练成肌肉记忆</span>
                    </div>
                    <button className="onboarding-step" onClick={() => setTab('blind')}>
                      <strong>Step 3 · 盲解冲刺 + 速查卡</strong>
                      <span>30 秒练没听清/时间不够时的兜底胜率</span>
                    </button>
                  </div>
                </div>
                <button className="btn btn-sm" onClick={dismissOnboarding} title="收起引导">
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {(totalQDone > 0 || totalTellTraps > 0) && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                <strong style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Target size={16} color="#0f766e" /> 我的排坑画像（5 类薄弱标签雷达）
                </strong>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  {totalQDone > 0 && (
                    <span className="pill pill-teal">
                      累计盲解 {Math.round((totalBlindHits / totalQDone) * 100)}% → 核验 {Math.round((totalFinalHits / totalQDone) * 100)}%
                    </span>
                  )}
                  {mistakeCount > 0 && (
                    <button className="btn btn-sm btn-primary" onClick={() => setTab('blind')}>
                      去极限盲解回炉 {mistakeCount} 道错题 →
                    </button>
                  )}
                  {totalTellTraps > 0 && (
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        clearWeaknessData();
                        refreshWeakness();
                      }}
                    >
                      <Trash2 size={13} /> 清空错因记录
                    </button>
                  )}
                </div>
              </div>
              <div className="tell-radar-grid">
                {TELL_KEYS.map((k) => {
                  const t = DISTRACTOR_TELLS[k];
                  const count = tellStats[k] || 0;
                  return (
                    <div key={k} className="tell-radar-item" style={{ borderColor: count > 0 ? t.border : 'var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                        <span style={{ fontSize: 12.5, fontWeight: 700, color: t.color }}>{t.zh}</span>
                        <span style={{ fontSize: 14, fontWeight: 800, color: count > 0 ? t.color : 'var(--ink-muted)' }}>
                          {count} 次
                        </span>
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 3 }}>
                        {count > 0 ? '踩坑偏多，重点防范' : '暂未踩坑'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="card">
            <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>把大模型的“逆向出题人直觉”，练成你的考场肌肉记忆</h2>
            <p style={{ margin: '0 0 12px', fontSize: 14, color: 'var(--ink-muted)' }}>
              基于 2025–2026 真实四六级精编 <strong>12 篇（48 题）+ 12 道跨考试换皮迁移微测</strong>。
              每一篇都走「先盲解预判 → 再原文/语音核验 → 5 标签精准句子定位解剖 + 换皮迁移」，同时支持在顶部切到「极限盲解冲刺」专练没听清/时间不够时的兜底胜率。
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {TELL_KEYS.map((k) => {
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
                      {stat ? (
                        <span className={`pill ${p.spotlight === 'over_extrapolation_trap' ? 'pill-danger' : 'pill-warn'}`}>
                          {p.spotlightLabel}
                        </span>
                      ) : (
                        <span className="pill">未解锁套路</span>
                      )}
                    </div>
                    <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>{p.title}</h3>
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
                      {stat ? p.subtitle : '防剧透已隐藏核心套路，完成训练后解锁完整解剖。'}
                    </p>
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

      {tab === 'blind' && (
        <BlindRescueMode
          passages={passagesData}
          mistakesMap={mistakesMap}
          onWeaknessChange={refreshWeakness}
        />
      )}
      {tab === 'calibration' && <CalibrationTest passages={passagesData} />}
      {tab === 'cheatsheet' && <CheatSheet />}
      {tab === 'byok' && <ByokAnalyzer />}
    </div>
  );
}
