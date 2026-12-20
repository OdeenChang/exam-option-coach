# Exam Option Coach

将大模型在四六级纯选项实验中的“逆向出题人直觉”，转化为人类考生可训练、可量化、可跨考试迁移的 **选项解码 + 极限盲解** 双轨实战教练。

## 核心功能

1. **三段式训练（Decode → Verify → Autopsy + Reskin Transfer Drill）**：
   - 精编 2025–2026 真实四六级 **12 篇（48 题）**：6 篇 CET-4 + 6 篇 CET-6（听力阅读各半）。
   - 听力支持浏览器内置英文 **TTS 语音朗读 + 逐段高亮文本核验**。
   - 每篇附带 1 道异质场景（考研/雅思/行测/职场）的 **15 秒换皮迁移微测**。
2. **极限盲解冲刺（Blind Rescue）**：
   - 专为“没听清 / 只剩最后 3 分钟”救急设计：30 秒纯选项盲解 + 严格两步防翻车协议 + 实时命中率对标（随机 25% / 民间口诀 30.7% / AI 单题 68.4% / AI 同篇 74.6%）。
3. **15 分钟朋友实战盲测（Friend Calibration Test）**：
   - 5 分钟前测基准 → 3 分钟速成微课 → 7 分钟后测（同屏输出「纯盲解率」与「原文核验最终率」）→ 一键复制微信成绩单。
4. **1 页可打印考前速查卡** + **可选 BYOK 自带 Key 实时解析新题**。

## 本地运行与静态部署

```bash
npm install
npm run dev      # 本地预览（默认 http://localhost:5173）
npm run build    # 生成纯静态 dist/，可直接拖入 Cloudflare Pages / Vercel / GitHub Pages
```

## 领域文档与扩库接口

- 领域术语表：[GLOSSARY.md](./GLOSSARY.md)
- 架构决策记录：[docs/adr/](./docs/adr/)
- 题库 Schema：[docs/PASSAGE_BANK_SCHEMA.json](./docs/PASSAGE_BANK_SCHEMA.json)
- GPT 批量扩库 Prompt：[docs/GPT_BATCH_EXPANSION_PROMPT.md](./docs/GPT_BATCH_EXPANSION_PROMPT.md)
