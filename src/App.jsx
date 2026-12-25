import React, { useState } from 'react';
import { LayoutList, Target, Sparkles, FlaskConical } from 'lucide-react';
import passagesData from './data/passages.json';
import PassageArena from './components/PassageArena';
import BlindArena from './components/BlindArena';
import FourMovesLesson from './components/FourMovesLesson';
import BlindBenchTest from './components/BlindBenchTest';
import { loadMistakes, loadProgress, saveProgress } from './utils/storage';

export default function App() {
  const [tab, setTab] = useState('passage'); // passage | arena | lesson | bench
  const [mistakesMap, setMistakesMap] = useState(() => loadMistakes());
  const [progressMap, setProgressMap] = useState(() => loadProgress());

  const refreshStats = () => {
    setMistakesMap(loadMistakes());
  };

  const handleCompletePassage = (id, stats) => {
    const next = { ...progressMap, [id]: stats };
    setProgressMap(next);
    saveProgress(next);
  };

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div className="brand">
          <div className="brand-mark">50+</div>
          <div>
            <h1>四六级盲选提胜率教练</h1>
            <p>1,740 题实证：整篇顺序位置法则 + 纯单题 3 招 + 听力视听一致</p>
          </div>
        </div>

        <nav className="nav-tabs">
          <button
            className={`nav-btn ${tab === 'passage' ? 'active' : ''}`}
            onClick={() => setTab('passage')}
          >
            <LayoutList size={15} /> 整篇同屏盲选
          </button>
          <button
            className={`nav-btn ${tab === 'arena' ? 'active' : ''}`}
            onClick={() => setTab('arena')}
          >
            <Target size={15} /> 10 题纯单题冲刺
          </button>
          <button
            className={`nav-btn ${tab === 'lesson' ? 'active' : ''}`}
            onClick={() => setTab('lesson')}
          >
            <Sparkles size={15} /> 3 分钟实证铁律
          </button>
          <button
            className={`nav-btn highlight ${tab === 'bench' ? 'active' : ''}`}
            onClick={() => setTab('bench')}
          >
            <FlaskConical size={15} /> 5 分钟破 50% 盲测
          </button>
        </nav>
      </header>

      {tab === 'passage' && (
        <PassageArena
          passages={passagesData}
          progressMap={progressMap}
          onCompletePassage={handleCompletePassage}
          onStatsChange={refreshStats}
        />
      )}
      {tab === 'arena' && (
        <BlindArena
          passages={passagesData}
          mistakesMap={mistakesMap}
          onStatsChange={refreshStats}
        />
      )}
      {tab === 'lesson' && (
        <FourMovesLesson onStartPractice={() => setTab('passage')} />
      )}
      {tab === 'bench' && <BlindBenchTest passages={passagesData} />}
    </div>
  );
}
