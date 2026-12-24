import React, { useState } from 'react';
import { Target, Sparkles, FlaskConical } from 'lucide-react';
import passagesData from './data/passages.json';
import BlindArena from './components/BlindArena';
import FourMovesLesson from './components/FourMovesLesson';
import BlindBenchTest from './components/BlindBenchTest';
import { loadMistakes } from './utils/storage';

export default function App() {
  const [tab, setTab] = useState('arena'); // arena | lesson | bench
  const [mistakesMap, setMistakesMap] = useState(() => loadMistakes());

  const refreshStats = () => {
    setMistakesMap(loadMistakes());
  };

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div className="brand">
          <div className="brand-mark">50+</div>
          <div>
            <h1>四六级盲选提胜率教练</h1>
            <p>第一目标：把纯盲选命中率从 25% 练到 50%+，逼近 AI 的 68.4%</p>
          </div>
        </div>

        <nav className="nav-tabs">
          <button
            className={`nav-btn ${tab === 'arena' ? 'active' : ''}`}
            onClick={() => setTab('arena')}
          >
            <Target size={15} /> 盲选实战闯关
          </button>
          <button
            className={`nav-btn ${tab === 'lesson' ? 'active' : ''}`}
            onClick={() => setTab('lesson')}
          >
            <Sparkles size={15} /> 3 分钟学会 4 招
          </button>
          <button
            className={`nav-btn highlight ${tab === 'bench' ? 'active' : ''}`}
            onClick={() => setTab('bench')}
          >
            <FlaskConical size={15} /> 5 分钟破 50% 盲测
          </button>
        </nav>
      </header>

      {tab === 'arena' && (
        <BlindArena
          passages={passagesData}
          mistakesMap={mistakesMap}
          onStatsChange={refreshStats}
        />
      )}
      {tab === 'lesson' && (
        <FourMovesLesson onStartPractice={() => setTab('arena')} />
      )}
      {tab === 'bench' && <BlindBenchTest passages={passagesData} />}
    </div>
  );
}
