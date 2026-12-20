import React, { useState } from 'react';
import { KeyRound, Sparkles, AlertTriangle } from 'lucide-react';

export default function ByokAnalyzer() {
  const [baseUrl, setBaseUrl] = useState(() => localStorage.getItem('eoc_base_url') || 'https://api.openai.com/v1');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('eoc_api_key') || '');
  const [model, setModel] = useState(() => localStorage.getItem('eoc_model') || 'gpt-4o-mini');
  const [rawInput, setRawInput] = useState(
    'A) All employees must be replaced by AI within five years.\nB) AI tools may gradually reshape routine office workflows.\nC) Companies should ban digital tools to protect workers.\nD) Office workers enjoy using spreadsheets more than before.'
  );
  const [siblingInput, setSiblingInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');

  const saveConfig = () => {
    localStorage.setItem('eoc_base_url', baseUrl.trim());
    localStorage.setItem('eoc_api_key', apiKey.trim());
    localStorage.setItem('eoc_model', model.trim());
  };

  const handleAnalyze = async () => {
    setError('');
    setResult('');
    if (!apiKey.trim()) {
      setError('请先填写你的 OpenAI 兼容 API Key（仅保存在本机浏览器 localStorage，不经过任何第三方服务器）。');
      return;
    }
    saveConfig();
    setLoading(true);
    try {
      const prompt = [
        '你是 Exam Option Coach（选项解码教练）。用户只提供了 4 个选项（可能附带同篇其他题选项），没有原文。',
        '请严格按以下 4 步输出简洁中文剖析：',
        '1. 【核心争议轴】：4 个选项到底在争什么？',
        '2. 【逐项 5 标签排坑】：给每个选项贴上唯一标签（原配候选 / 范围过满 / 陪跑对称 / 语境违和 / 偷换焦点 / 脑补连贯陷阱）并一句话说明理由。',
        '3. 【防翻车盲解建议】：遵循“先单题砍坑，仅二选一时再借同篇线索”的纪律，给出最稳预判与风险提醒。',
        '4. 【可迁移规律】：提炼 1 条可迁移到其他标准化考试的通用法则。',
        '',
        '【本题四个选项】：',
        rawInput,
        siblingInput.trim() ? `\n【同篇其他题选项（仅供二选一旁证）】：\n${siblingInput}` : '',
      ].join('\n');

      const resp = await fetch(`${baseUrl.replace(/\/+$/, '')}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: model.trim(),
          temperature: 0.2,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(`HTTP ${resp.status}: ${txt.slice(0, 200)}`);
      }
      const data = await resp.json();
      setResult(data.choices?.[0]?.message?.content || '未返回有效内容');
    } catch (e) {
      setError(`请求失败：${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 style={{ margin: '0 0 6px', fontSize: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
        <KeyRound size={20} color="#4338ca" /> 自带 Key 实时解析新题（BYOK 扩展模式）
      </h2>
      <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--ink-muted)' }}>
        想用这套方法解析你自己的考研、雅思、行测或最新模考题？直接贴入 4 个选项即可实时套用 5 标签解剖。密钥仅存在你自己的浏览器本地。
      </p>

      <div className="grid-3" style={{ marginBottom: 14 }}>
        <div>
          <label style={{ fontSize: 12.5, fontWeight: 600 }}>Base URL (OpenAI 兼容)</label>
          <input className="input-field" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} />
        </div>
        <div>
          <label style={{ fontSize: 12.5, fontWeight: 600 }}>Model 名称</label>
          <input className="input-field" value={model} onChange={(e) => setModel(e.target.value)} />
        </div>
        <div>
          <label style={{ fontSize: 12.5, fontWeight: 600 }}>API Key（仅存本地）</label>
          <input
            type="password"
            className="input-field"
            placeholder="sk-..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>
          粘贴本题四个选项（中英文皆可）：
        </label>
        <textarea className="input-field" value={rawInput} onChange={(e) => setRawInput(e.target.value)} />
      </div>

      <div style={{ marginBottom: 14 }}>
        <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>
          同篇其他题选项（可选，仅用于二选一旁证）：
        </label>
        <textarea
          className="input-field"
          style={{ minHeight: 70 }}
          placeholder="可选：贴入同篇其他题的选项..."
          value={siblingInput}
          onChange={(e) => setSiblingInput(e.target.value)}
        />
      </div>

      <button className="btn btn-primary" disabled={loading} onClick={handleAnalyze}>
        <Sparkles size={15} /> {loading ? '正在用 5 标签解剖选项...' : '运行选项解码剖析'}
      </button>

      {error && (
        <div className="callout callout-danger" style={{ marginTop: 12 }}>
          <AlertTriangle size={14} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {error}
        </div>
      )}

      {result && (
        <div className="card-muted" style={{ marginTop: 14, whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.7 }}>
          {result}
        </div>
      )}
    </div>
  );
}
