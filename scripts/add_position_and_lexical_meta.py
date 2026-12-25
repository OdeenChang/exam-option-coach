#!/usr/bin/env python3
"""
Enriches src/data/passages.json with:
1. positionRole ('first' | 'middle' | 'last') and positionTip for every question
2. Exact verbatim lexical overlap ratio + matched words against the passage/script
   (to visually demonstrate Listening 视听一致 vs Reading 原词照搬陷阱 in the optional verify drawer)
3. Restores crisp cross-question rescue notes ONLY for Listening Q1 and Reading Last Q
   (since full passages are now shown together on one screen!).
"""
import json
import pathlib
import re

ROOT = pathlib.Path("/home/odeen/.gemini/antigravity/scratch/exam-option-coach")
BANK_PATH = ROOT / "src/data/passages.json"
data = json.loads(BANK_PATH.read_text())

STOP = set(
    "the a an of to in on for with by at from as is are was were be been being "
    "have has had do does did will would should could may might can its their his "
    "her our your they them it that this these those not no and or but if when "
    "while what who how why about into over more most than some any one two people".split()
)

def toks(s: str) -> list[str]:
    return [w for w in re.findall(r"[a-z]{3,}", s.lower()) if w not in STOP]

# Targeted position-aware cross-question tips ONLY for Listening First Q and Reading Last Q
POSITION_RESCUE = {
    "G28_Q5": "位置法则（听力第1题）：扫一眼同屏末题 Q7 C 项出现「Resume its electric bike incentive program（恢复补贴项目）」，明年要“恢复”，开头第 1 题必然是「暂停（Suspending）」，直接锁死 B！",
    "G13_Q16": "位置法则（听力第1题）：扫一眼同屏 Q17「slowing down（放缓）」和 Q18「Cooling（降温）」，全篇基调是劳动力市场降温，第 1 题直接锁死 A「正在缩小（narrowing）」！",
    "G22_Q16": "位置法则（听力第1题）：扫一眼同屏 Q17 A 项「标签可能在传送带上被扯掉（torn off）」，立刻和本题 B「没有 ID 标签找不到主人」首尾咬合，直接锁死 B！",
    "G05_Q55": "位置法则（阅读末题）：回看前 4 题基调（Q51 协议未达预期、Q52 美国宽松政策），整篇都是现实批判立场；再叠加 3 对 1 阵营（A/B/C 全押问题解决），末题直接锁死 D「因美国不配合而继续」！",
    "G12_Q55": "位置法则（阅读末题）：回看前 4 题（Q52 机器反测人类、Q53 温水煮青蛙、Q54 技术利用人类），末题必然首尾呼应警世主旨，锁死 D「可能来不及意识到危险」！",
    "G23_Q50": "位置法则（阅读末题）：回看 Q48 痛点（传统培训“无法改变员工在岗位上的行为 on the job”），末题问如何获益最大，直接锁死 B「迅速应用到实际岗位工作（to their jobs）」！",
    "G01_Q55": "位置法则（阅读末题）：前 4 题先讲基因与遗传影响，科普文末题几乎总会拉回温和收束（同时砍掉 B 非黑即白、C 绝对决定论），锁死 D「合作行为可以被培养（may be cultivated）」！",
}

for p in data:
    full_text = " ".join(p["paragraphs"])
    ft_set = set(toks(full_text))
    n = len(p["questions"])
    for idx, q in enumerate(p["questions"]):
        if idx == 0:
            role = "first"
        elif idx == n - 1:
            role = "last"
        else:
            role = "middle"
        q["positionRole"] = role

        if p["section"] == "listening":
            if role == "first":
                q["positionBadge"] = "第1题 · 开头位（扫后题反推）"
                q["positionTip"] = "98.6% 顺序出题！单看第 1 题常缺语境，先扫后面几题选项拼出主题（实测从 55.6% → 83.3%，0 翻车）。"
            elif role == "last":
                q["positionBadge"] = "末题 · 结尾位（守单题3招）"
                q["positionTip"] = "末题单题胜率已高，死守单题 3 招，别被脑补改偏；听音时牢记「视听一致」（没听到的项 93% 错）。"
            else:
                q["positionBadge"] = "中间题 · 细节位（守单题3招）"
                q["positionTip"] = "死守单题 3 招，切忌强行串故事改答案；听音时优先选原词重合最高的项（61.6% 命中）。"
        else:
            if role == "last":
                q["positionBadge"] = "末题 · 立场位（看前4题定调）"
                q["positionTip"] = "阅读末题常考全文总结/作者态度，回看前 4 题选项定全篇基调（实测从 50.0% → 83.3%，0 翻车）。"
            elif role == "first":
                q["positionBadge"] = "第1题 · 开头位（守单题3招）"
                q["positionTip"] = "死守单题 3 招；扫读原文时警惕「原词照搬陷阱」（仅 22.9%），优先找同义替换 + 转折句。"
            else:
                q["positionBadge"] = "中间题 · 正文位（守单题3招）"
                q["positionTip"] = "死守单题 3 招；扫读时盯紧转折词（30.7% 出题率），防原词拼凑干扰项。"

        q["positionRescue"] = POSITION_RESCUE.get(q["id"])

        for o in q["options"]:
            ot = list(dict.fromkeys(toks(o["text"])))
            matched = [w for w in ot if w in ft_set]
            o["overlapRatio"] = round(len(matched) / max(1, len(ot)) * 100)
            o["matchedWords"] = matched[:5]

BANK_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2))
print(f"Enriched {len(data)} passages ({sum(len(p['questions']) for p in data)} questions) with position roles & lexical overlap.")
