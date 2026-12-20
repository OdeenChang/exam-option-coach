import React from 'react';
import { Printer, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { DISTRACTOR_TELLS } from '../constants/tells';

export default function CheatSheet() {
  const tells = [
    'scope_overreach',
    'symmetry_decoy',
    'tone_premise_clash',
    'focus_shift',
    'over_extrapolation_trap',
  ];

  return (
    <div>
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: '0 0 2px', fontSize: 20 }}>📄 1 页考前速查卡（可打印 A4）</h2>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
            考前 5 分钟扫一眼，把 5 类干扰项标签和防翻车盲解顺序装进短期记忆。
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={15} /> 打印 / 导出为 1 页 PDF
        </button>
      </div>

      <div className="card">
        <div style={{ borderBottom: '2px solid #1c1917', paddingBottom: 8, marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Exam Option Coach · 选项解码与极限盲解速查卡</h2>
          <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>适用于 CET-4/6 · 考研 · 雅思 · 行测</span>
        </div>

        <h3 style={{ margin: '0 0 8px', fontSize: 14.5 }}>一、考场双轨执行协议（30 秒动作）</h3>
        <div className="grid-2" style={{ marginBottom: 14 }}>
          <div className="card-muted" style={{ fontSize: 13 }}>
            <strong style={{ color: '#0f766e' }}><CheckCircle2 size={14} style={{ verticalAlign: 'text-bottom' }} /> 常规核验流（有时间听/读）：</strong>
            <ol style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              <li><strong>扫同篇 3–5 题选项</strong>：先划掉范围过满/语境违和的陪跑项，圈出 4 项共同争议轴。</li>
              <li><strong>带着预判听/读</strong>：耳朵和眼睛专门抓转折词（but/however）与争议轴对应的核心句。</li>
              <li><strong>原文一票否决</strong>：只要原文明确说了，立刻推翻预判，不恋战。</li>
            </ol>
          </div>
          <div className="card-muted" style={{ fontSize: 13, background: '#fff1f2', borderColor: '#fda4af' }}>
            <strong style={{ color: '#be123c' }}><ShieldAlert size={14} style={{ verticalAlign: 'text-bottom' }} /> 极限盲解流（没听清 / 只剩 3 分钟）：</strong>
            <ol style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              <li><strong>单题先砍</strong>：只看本题 4 选项，用下方 5 标签砍掉 2 个最像人造凑数的选项（4→2）。</li>
              <li><strong>仅二选一再借跨题</strong>：如果单题已经很稳，<strong>绝不</strong>借同篇故事改答案！</li>
              <li><strong>优先动词前提</strong>：如相邻题出现「恢复」，则本题锁死「暂停」；出现「标签被扯掉」，则锁死「无标签」。</li>
            </ol>
          </div>
        </div>

        <h3 style={{ margin: '0 0 8px', fontSize: 14.5 }}>二、5 类跨考试通用干扰项标签（Distractor Tells）</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.8, marginBottom: 14 }}>
          <thead>
            <tr style={{ background: '#f2f0ea', textAlign: 'left' }}>
              <th style={{ padding: '7px 8px', border: '1px solid #e5e2d9', width: '22%' }}>标签</th>
              <th style={{ padding: '7px 8px', border: '1px solid #e5e2d9', width: '38%' }}>典型特征（怎么一眼认出来）</th>
              <th style={{ padding: '7px 8px', border: '1px solid #e5e2d9', width: '40%' }}>考场排坑口诀</th>
            </tr>
          </thead>
          <tbody>
            {tells.map((k) => {
              const t = DISTRACTOR_TELLS[k];
              return (
                <tr key={k}>
                  <td style={{ padding: '7px 8px', border: '1px solid #e5e2d9', fontWeight: 700, color: t.color }}>
                    {t.zh}
                    <div style={{ fontSize: 11, fontWeight: 500, color: '#57534e' }}>{t.en}</div>
                  </td>
                  <td style={{ padding: '7px 8px', border: '1px solid #e5e2d9' }}>{t.rule}</td>
                  <td style={{ padding: '7px 8px', border: '1px solid #e5e2d9' }}>{t.examTip}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <h3 style={{ margin: '0 0 8px', fontSize: 14.5 }}>三、考前必看：1 个救回原型 vs 1 个翻车原型</h3>
        <div className="grid-2" style={{ fontSize: 12.5 }}>
          <div className="card-muted">
            <strong>✅ 正面救回（2026-06 四级听力）：</strong>Q5 只有四个动作（调整/暂停/重评/扩大），单看极难猜；相邻 Q7 出现「Resume（恢复补贴）」，逻辑前提直接锁死 Q5 =「Suspending（暂停）」。
          </div>
          <div className="card-muted">
            <strong>❌ 脑补翻车（2026-06 四级听力）：</strong>Q21 是「吃得更快」，极易诱使人把 Q20 错选成「暴食欲望」——故事很顺但层级错了，Q20 问的是研究挂钩的长期疾病风险（癌症与肥胖）。
          </div>
        </div>
      </div>
    </div>
  );
}
