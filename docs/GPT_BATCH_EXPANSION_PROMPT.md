# GPT 批量扩库 Prompt（直接复制给 GPT / Codex 使用）

把下面这段提示词连同你新增的真题原文/选项发给 GPT，即可直接生成符合 `docs/PASSAGE_BANK_SCHEMA.json` 的 JSON 片段，追加到 `src/data/passages.json` 即可在网页中自动上线：

```text
请将以下真题（含原文/听力稿、题目、四个选项与标准答案）整理为符合 `docs/PASSAGE_BANK_SCHEMA.json` 的 JSON 对象数组，用于 Exam Option Coach 训练系统。

严格要求：
1. 每个错误选项必须且只能归类到以下 5 个规范 Distractor Tell 之一：
   - `scope_overreach`（范围过满：绝对词、拔高、以偏概全）
   - `symmetry_decoy`（陪跑对称：反义改写、主客体互换、3对1分叉）
   - `tone_premise_clash`（语境/常识违和：情绪化、武断、违背专业/生活常识）
   - `focus_shift`（偷换焦点：蹭原词但答非所问）
   - `over_extrapolation_trap`（脑补连贯陷阱：和同篇其他题串故事很顺但偏离本题真实设问）
2. 每道题必须填写：
   - `disputeAxis`（四项共同争论的核心轴）
   - `blindStrategy`（遵循“先单题排坑，仅二选一时再借同篇线索”的防翻车盲解步骤）
   - `transferLayer.universalRule`（可迁移到考研/雅思/行测的通用原则）与 `transferLayer.cetSpecific`（四六级专属出题习惯）
3. 每篇必须附带 1 道 `reskinDrill`（换皮迁移微测）：用完全不同的中文/职场/考研/时政场景，100% 复刻本篇最典型的一道干扰项逻辑，让考生 15 秒验证自己是否真正掌握迁移能力。
4. 只输出合法 JSON，不编造真题原文或答案。
```
