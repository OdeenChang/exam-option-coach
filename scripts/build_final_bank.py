#!/usr/bin/env python3
"""Builds the curated 12-passage (48-question) Exam Option Coach bank from local CET-4/6 sources."""
import json
import pathlib
import re

ROOT = pathlib.Path("/home/odeen/.gemini/antigravity/scratch/exam-option-coach")
PARSED = json.loads((ROOT / "scripts/parsed_12.json").read_text())

TELL_META = {
    "scope_overreach": "范围过满 (Scope Overreach)",
    "symmetry_decoy": "陪跑对称 (Symmetry Decoy)",
    "tone_premise_clash": "语境/常识违和 (Tone & Premise Clash)",
    "focus_shift": "偷换焦点 (Focus Shift)",
    "over_extrapolation_trap": "脑补连贯陷阱 (Over-Extrapolation Trap)",
}

PASSAGE_META = {
    "G28": {
        "title": "丹佛电动自行车补贴",
        "subtitle": "跨题动词互证：Resume 直接解锁 Suspending",
        "spotlight": "cross_rescue",
        "spotlightLabel": "跨题救回经典",
        "calibrationRole": "micro_lesson_rescue",
        "crossStoryline": "Q5 四个选项只有动作词（调整/暂停/重评/扩大），单看极难下手；但扫一眼 Q7 的 C 项出现「Resume its electric bike incentive program（恢复补贴项目）」，既然明年要“恢复”，现在必然是“暂停（Suspending）”！",
        "overExtrapolationNote": None,
        "reskinDrill": {
            "domain": "中文行测 / 政策新闻（换皮迁移）",
            "prompt": "某地市政策新闻两道相邻题（无原文）：\n第 1 题四个选项：A) 彻底取消该补贴  B) 暂时中止该补贴  C) 扩大补贴适用人群  D) 重新评估补贴标准。\n第 2 题提到明年计划：C) 视财政情况重启该项补贴申请。",
            "options": [
                {"label": "A", "text": "彻底取消该补贴"},
                {"label": "B", "text": "暂时中止该补贴"},
                {"label": "C", "text": "扩大补贴适用人群"},
                {"label": "D", "text": "重新评估补贴标准"},
            ],
            "answer": "B",
            "explanation": "与四级 Q5/Q7 完全同构：「重启（Resume）」在逻辑前提上只能对应「暂时中止（Suspending）」，排除不可逆的“彻底取消”和方向相反的“扩大”。",
            "tellTested": "symmetry_decoy",
        },
    },
    "G11": {
        "title": "高度加工食品的健康陷阱",
        "subtitle": "警惕脑补翻车：流畅故事 ≠ 本题真实设问",
        "spotlight": "over_extrapolation_trap",
        "spotlightLabel": "脑补翻车警示",
        "calibrationRole": "micro_lesson_trap",
        "crossStoryline": "Q21 的正确答案是「Eat more quickly（吃得更快）」。如果不加克制地跨题脑补，很容易顺手把 Q20 错选成 A「A strong desire to overeat（强烈暴食欲望）」——因为“吃得快→吃过量”故事太顺了！但 Q20 实际问的是“其他研究将它与什么健康风险挂钩”，答案是 C「更高的癌症与肥胖风险」。",
        "overExtrapolationNote": "高危警示：本篇就是实验中大模型把原本答对的题改错的原型！盲解时必须先在 Q20 单题内识别学术健康类真题的“长期疾病风险”框架，切忌为了和 Q21 串故事而强行改答案。",
        "reskinDrill": {
            "domain": "职场健康科普（换皮迁移）",
            "prompt": "两道相邻科普题（无原文）：\n第 2 题明确提到“熬夜刷手机的人往往会延迟入睡时间”。\n现在盲解第 1 题（问“多项长期流行病学研究将该习惯与什么关联”）：",
            "options": [
                {"label": "A", "text": "强烈的刷视频冲动"},
                {"label": "B", "text": "缺乏睡前阅读习惯"},
                {"label": "C", "text": "更高的代谢紊乱与心血管风险"},
                {"label": "D", "text": "更长的屏幕亮屏时长"},
            ],
            "answer": "C",
            "explanation": "与四级 Q20/Q21 同构：A 和 D 都能和“延迟入睡”串成极顺的行为故事，属于典型的脑补连贯陷阱；但“长期流行病学研究关联”的真实落点是长期健康后果（C）。",
            "tellTested": "over_extrapolation_trap",
        },
    },
    "G13": {
        "title": "美国跳槽涨薪潮降温",
        "subtitle": "用局部跨题线索约束“通胀”通用常识",
        "spotlight": "cross_rescue",
        "spotlightLabel": "局部线索纠偏",
        "calibrationRole": None,
        "crossStoryline": "单看 Q17 时，D 项「工资增速跑不赢通胀」非常符合日常经济常识，极易吸走注意力；但扫一眼同篇 Q16（跳槽与留任薪资差正在缩小）和 Q18（劳动力市场 Cooling 降温），整篇新闻的焦点是“劳动力市场冷却导致全员涨薪放缓（Q17 B）”，而不是通胀。",
        "overExtrapolationNote": None,
        "reskinDrill": {
            "domain": "商业财经阅读（换皮迁移）",
            "prompt": "某篇科技行业招聘新闻相邻题提到“大厂与小厂的起薪差距正在收窄”且“招聘市场正在降温”。判断另一题关于“行业整体薪资涨幅”最合理的选项：",
            "options": [
                {"label": "A", "text": "在 5% 到 7% 之间剧烈波动"},
                {"label": "B", "text": "面向所有从业者普遍放缓"},
                {"label": "C", "text": "对未跳槽的在职员工反而更快"},
                {"label": "D", "text": "完全不足以抵消一线城市房租上涨"},
            ],
            "answer": "B",
            "explanation": "D 是极有诱惑力的日常常识，但与同篇“差距收窄 + 市场降温”的主线脱节（Focus Shift）；B 与整篇信号高度收敛。",
            "tellTested": "focus_shift",
        },
    },
    "G01": {
        "title": "基因、自私与利他合作",
        "subtitle": "绝对词炮灰大赏：识破 Scope Overreach",
        "spotlight": "scope_overreach",
        "spotlightLabel": "范围过满典型",
        "calibrationRole": "calibration_post",
        "crossStoryline": "整篇是典型的科普学术文风：Q51 的“may bring certain benefits”、Q54 的“may have initially originated”、Q55 的“may be cultivated”全部使用克制的学术限定词；而干扰项大量使用 guarantees、Key factors that determine、born either...or 等满话。",
        "overExtrapolationNote": None,
        "reskinDrill": {
            "domain": "考研英语 / 科普阅读（换皮迁移）",
            "prompt": "某篇关于“大脑可塑性与习惯养成”的学术短文末段推断题，不看原文仅凭学术语境与范围校准盲解：",
            "options": [
                {"label": "A", "text": "一个人天生要么自律、要么彻底散漫。"},
                {"label": "B", "text": "基因完全决定了成年后的专注力上限。"},
                {"label": "C", "text": "刻意练习保证能彻底消除所有拖延行为。"},
                {"label": "D", "text": "持续的环境引导或许可以逐步培养专注习惯。"},
            ],
            "answer": "D",
            "explanation": "A（非黑即白）、B（完全决定）、C（保证彻底消除）全是典型的 Scope Overreach；学术科普文的正确落点几乎总是温和、留有余地的 D。",
            "tellTested": "scope_overreach",
        },
    },
    "G04": {
        "title": "生理厌恶与道德厌恶",
        "subtitle": "发育心理学阅读：排掉极端概括与违背常识项",
        "spotlight": "tone_premise_clash",
        "spotlightLabel": "语境常识校准",
        "calibrationRole": "calibration_pre",
        "crossStoryline": "Q46–Q50 围绕“生理厌恶保护身体 vs 道德厌恶在儿童中发育较晚”展开。Q46 的 D 项（any form of danger）范围过满；Q48 的 D 项（父母很少谈情绪）违背基本育儿常识；Q48/Q50 两题相互印证“道德厌恶对低龄儿童难以理解、需后天社会互动习得”。",
        "overExtrapolationNote": None,
        "reskinDrill": {
            "domain": "教育心理学选择（换皮迁移）",
            "prompt": "某篇探讨“为什么低龄儿童较晚发展出公平意识”的心理学文章，不看原文盲解原因题：",
            "options": [
                {"label": "A", "text": "它需要通过持续的社会互动逐步习得。"},
                {"label": "B", "text": "儿童对任何学习过程都完全失去控制。"},
                {"label": "C", "text": "它过于复杂以至于人类永远无法真正掌握。"},
                {"label": "D", "text": "家长在日常生活中几乎从不和孩子谈论规则。"},
            ],
            "answer": "A",
            "explanation": "B 和 C 属于范围过满（Scope Overreach），D 属于违背基本生活常识（Tone & Premise Clash），直接锁死温和且符合发展心理学框架的 A。",
            "tellTested": "tone_premise_clash",
        },
    },
    "G29": {
        "title": "昼夜节律与最佳服药时间",
        "subtitle": "医学科普标准结构：现状不足 + 结尾呼吁深入研究",
        "spotlight": "scope_overreach",
        "spotlightLabel": "学术结构模型",
        "calibrationRole": None,
        "crossStoryline": "Q46–Q50 是一篇标准医学科普叙事链：节律影响健康（Q46）→ 蛋白质随昼夜对药物反应不同（Q47）→ 医生开药很少考虑时间（Q48）→ 让早晚吃只是为了防忘（Q49）→ 结尾建议做更多研究确定最佳时间（Q50）。",
        "overExtrapolationNote": None,
        "reskinDrill": {
            "domain": "雅思阅读 / 医学科普（换皮迁移）",
            "prompt": "某篇关于“肠道菌群影响营养吸收”的医学科普文章，问作者在文章结尾最可能提出什么建议：",
            "options": [
                {"label": "A", "text": "立即废除现有的所有通用膳食指南。"},
                {"label": "B", "text": "保证每位患者服用益生菌后都能根治慢病。"},
                {"label": "C", "text": "开展更多针对性研究以明确不同人群的最佳干预方案。"},
                {"label": "D", "text": "要求所有医生放弃开具传统处方药物。"},
            ],
            "answer": "C",
            "explanation": "A、B、D 均犯了严重 Scope Overreach 与 Tone Clash；医学/科学科普文结尾的标准落点几乎都是呼吁进一步研究或审慎推进（C）。",
            "tellTested": "scope_overreach",
        },
    },
    "G22": {
        "title": "航空托运行李为何彻底失踪",
        "subtitle": "物理因果链：标签被扯掉 → 无法找到失主",
        "spotlight": "cross_rescue",
        "spotlightLabel": "因果跨题互证",
        "calibrationRole": None,
        "crossStoryline": "单做 Q16 时，C 项「员工把目的地标签编错了码」看起来非常专业具体，很容易把人吸走；但看到相邻的 Q17 A 项「标签可能在传送带上被扯掉（torn off）」，立刻和 Q16 B 项「没有 ID 标签就找不到主人」严丝合缝咬合！",
        "overExtrapolationNote": None,
        "reskinDrill": {
            "domain": "中文常识 / 物流故障分析（换皮迁移）",
            "prompt": "两道关于“快递变成无主死件”的相邻题：\n第 2 题指出“即使有自动分拣线，包裹表面的面单也可能在高速滚筒上被刮落”。\n据此盲解第 1 题（问包裹最终彻底失联的首要原因）：",
            "options": [
                {"label": "A", "text": "收件人所在城市遭遇极端暴雨延误。"},
                {"label": "B", "text": "缺少身份面单导致快递公司无法联系到收寄双方。"},
                {"label": "C", "text": "快递员在揽收时录错了目的地邮编。"},
                {"label": "D", "text": "收件人忘记去驿站取件。"},
            ],
            "answer": "B",
            "explanation": "与六级 Q16/Q17 同构：C 看起来像专业细节，但第 2 题的“面单被刮落”直接指向“缺身份面单→失联”（B）。",
            "tellTested": "focus_shift",
        },
    },
    "G18": {
        "title": "一次长假 vs 分散多次休假",
        "subtitle": "同篇主旨双题锁死：Space out ↔ Multiple breaks",
        "spotlight": "symmetry_decoy",
        "spotlightLabel": "主旨对称互证",
        "calibrationRole": None,
        "crossStoryline": "Q20 的 C 项（把假期均匀分散，而非休一次长假）与 D 项（把所有年假攒成一次大长假）是一对教科书级的「陪跑对称」；同时 Q21 的 D 项（全年规划多次短休提升幸福感）直接从侧面确认了作者站队“分散多次休假”！",
        "overExtrapolationNote": None,
        "reskinDrill": {
            "domain": "职场管理 / 心理研究（换皮迁移）",
            "prompt": "一项关于“番茄工作法与专注力”的研究包含两道相邻题，另一题提到“一天内穿插多次短暂休息能维持更高幸福感”。据此盲解“研究建议如何安排休息”：",
            "options": [
                {"label": "A", "text": "每天严格保证正好 14 分钟的午休。"},
                {"label": "B", "text": "只在周五下午集中休完所有休息时间。"},
                {"label": "C", "text": "将休息均匀分散在一天中，而非攒到最后一次性长休。"},
                {"label": "D", "text": "用连续工作 8 小时来换取彻底的平静。"},
            ],
            "answer": "C",
            "explanation": "C 与 B/D 构成直接对立的争议轴，而相邻题的“多次短暂休息”直接坐实分散策略（C），同时 A 的具体数字 14 分钟常为细节凑数项。",
            "tellTested": "symmetry_decoy",
        },
    },
    "G14": {
        "title": "微习惯与执行意图",
        "subtitle": "剔除“一步到位”的完美主义干扰项",
        "spotlight": "scope_overreach",
        "spotlightLabel": "全称量化排除",
        "calibrationRole": None,
        "crossStoryline": "Q16 问什么事真正困难：A（一次性改掉所有旧习惯）和 C（实现所有人生目标）自带 all/at once 的夸张感，真答案 B（做出持久的生活方式改变）最凝练克制；Q17 中 implementation intentions 与 A 项 implement a particular behavior 直接词根呼应。",
        "overExtrapolationNote": None,
        "reskinDrill": {
            "domain": "行为科学 / 效率类文章（换皮迁移）",
            "prompt": "一篇行为心理学讲座问“刚开始练习一项新技能/新习惯时，最需要什么”：",
            "options": [
                {"label": "A", "text": "第一天就让整个过程完全自动化。"},
                {"label": "B", "text": "一份精确到每秒钟的完美时间表。"},
                {"label": "C", "text": "大量有意识的刻意提醒与专注投入。"},
                {"label": "D", "text": "只盯着最终收益而忽略具体执行。"},
            ],
            "answer": "C",
            "explanation": "A 违背“刚开始练习”的常识前提（Tone & Premise Clash），B 过于死板，D 明显反常识；C 是唯一符合认知科学常态的稳健选项。",
            "tellTested": "tone_premise_clash",
        },
    },
    "G05": {
        "title": "跨国巨头避税天堂困局",
        "subtitle": "3 对 1 论证分叉：唯独一项断言“问题会继续”",
        "spotlight": "symmetry_decoy",
        "spotlightLabel": "3对1结构分叉",
        "calibrationRole": None,
        "crossStoryline": "Q55 是黑盒实验里把国名遮成 X 依然能答对的神题：A（随更多国家降税而解决）、B（随政府意识到严重性而终结）、C（随跨国公司支持而消失）三项都在押注“问题会解决”，唯独 D 断言“问题会因美方不配合而继续”——且和 Q51（协议未达预期）、Q52（美国宽松政策）完美闭环！",
        "overExtrapolationNote": None,
        "reskinDrill": {
            "domain": "国际时政 / 气候谈判（换皮迁移）",
            "prompt": "某篇评论全球碳排放博弈的文章末题问“短期内该僵局预计会如何演变”（无原文）：",
            "options": [
                {"label": "A", "text": "随着更多国家主动放宽排放标准而迎刃而解。"},
                {"label": "B", "text": "随着各国意识到气候危机的严重性而自动终结。"},
                {"label": "C", "text": "随着全球高耗能企业一致主动让利而彻底消失。"},
                {"label": "D", "text": "由于核心排放大国拒绝配合而继续僵持。"},
            ],
            "answer": "D",
            "explanation": "与六级 Q55 完全同构：A/B/C 三项全都假设“问题会自动解决”且理由极其理想化（Tone Clash + 3对1结构分叉），唯独 D 符合现实政治与严肃外刊的批判基调。",
            "tellTested": "symmetry_decoy",
        },
    },
    "G12": {
        "title": "验证码与“温水煮青蛙”",
        "subtitle": "抓主客体角色反转：人用技术 vs 技术反过来用人",
        "spotlight": "symmetry_decoy",
        "spotlightLabel": "主客体反转",
        "calibrationRole": None,
        "crossStoryline": "整篇的核心讽刺轴是“角色倒置”：Q52 正确答案 C（原本用来测试机器的测试，现在被机器用来测试人类）和 Q54 正确答案 A（大量数字技术正在利用人类达成自身目的）形成了跨越两题的主客体反转呼应，远比“选最长项”可靠。",
        "overExtrapolationNote": None,
        "reskinDrill": {
            "domain": "科技评论 / 考研阅读（换皮迁移）",
            "prompt": "一篇批判算法推荐系统的专栏文章问“作者认为当前人机关系最讽刺的一点是什么”：",
            "options": [
                {"label": "A", "text": "推荐算法在画画上已经和人类一样出色。"},
                {"label": "B", "text": "推荐算法能帮人类更快筛选新闻资讯。"},
                {"label": "C", "text": "本为服务人类注意力而设计的工具，如今反过来驯化并收割人类。"},
                {"label": "D", "text": "人类与算法正展开一场公平的体育竞赛。"},
            ],
            "answer": "C",
            "explanation": "遇到题干问 ironic（讽刺）或批判性科技评论时，核心争议轴往往是“主客体反转”（C），B 是平淡正面陈述（Focus Shift），A/D 偏离议题。",
            "tellTested": "symmetry_decoy",
        },
    },
    "G23": {
        "title": "模拟培训与岗位转化",
        "subtitle": "打破“选最异类项”假口诀：用跨题逻辑锁定工作应用",
        "spotlight": "focus_shift",
        "spotlightLabel": "反假口诀典型",
        "calibrationRole": None,
        "crossStoryline": "单做 Q50 时，A 项（把模拟体验当成一场游戏）长得最不像另外三个，容易触发“选最特殊项”的错误口诀；但 Q48 明确说传统讲座“无法改变员工在岗位上的行为（on the job）”，直接照亮 Q50 B 项「立即把所学用到实际工作中（to their jobs）」！",
        "overExtrapolationNote": None,
        "reskinDrill": {
            "domain": "企业管理 / MBA 案例（换皮迁移）",
            "prompt": "某篇探讨“实战沙盘演练为何优于传统PPT培训”的文章，前一题指出传统课堂“普遍无法改变员工回到岗位后的实际操作”。盲解下一题“学员如何从沙盘演练中获益最大”：",
            "options": [
                {"label": "A", "text": "把演练单纯当成一次轻松的团建游戏。"},
                {"label": "B", "text": "将演练中学到的方法迅速应用到真实岗位工作。"},
                {"label": "C", "text": "背诵大量晦涩的管理学理论术语。"},
                {"label": "D", "text": "在演练中尽量与高层领导搞好私人关系。"},
            ],
            "answer": "B",
            "explanation": "与六级 Q48/Q50 同构：A 是典型的“看似特别、实则违背文章严谨基调”的陪跑项（Tone Clash），前一题的“岗位行为改变”直接锁定 B。",
            "tellTested": "tone_premise_clash",
        },
    },
}


def infer_tell(opt_text: str, raw_reason: str, is_correct: bool, g: str, num: int, lbl: str) -> str:
    if is_correct:
        return "correct"
    # Special curated overrides for star teaching moments
    if g == "G11" and num == 20 and lbl == "A":
        return "over_extrapolation_trap"
    if g == "G13" and num == 17 and lbl == "D":
        return "focus_shift"
    if g == "G05" and num == 55 and lbl in ("A", "B", "C"):
        return "symmetry_decoy"
    if g == "G23" and num == 50 and lbl == "A":
        return "tone_premise_clash"
    if g == "G28" and num == 5 and lbl in ("A", "C", "D"):
        return "symmetry_decoy"

    low_en = opt_text.lower()
    low_zh = raw_reason or ""
    if any(w in low_en for w in ["all ", "any ", "guarantee", "every", "always", "never", "at once", "soon disappear", "either ", "determine", "completely", "only "]) or any(
        w in low_zh for w in ["过度推断", "夸大", "以偏概全", "绝对", "扩大", "拔高"]
    ):
        return "scope_overreach"
    if any(w in low_zh for w in ["反义", "相反", "对立", "反转", "主体", "张冠李戴"]):
        return "symmetry_decoy"
    if any(w in low_zh for w in ["常识", "情绪", "极端", "违背", "轻率", "游戏"]):
        return "tone_premise_clash"
    return "focus_shift"


def infer_dispute_axis(it: dict) -> str:
    opts = it["options"]
    stem = it["stem"]
    # Concise, readable dispute axis
    clean_stem = re.sub(r"^\d+\.\s*", "", stem).strip()
    if len(clean_stem) > 0:
        return f"围绕「{clean_stem}」，辨别 4 个选项中范围最克制、与同篇语境最贴合的表述"
    return "对比四个选项的核心动作与限定范围，排除极端满话与偏题陪跑项"


def infer_blind_strategy(opts_enriched: list, g: str, num: int) -> str:
    if g == "G28" and num == 5:
        return "单看 4 个动词无法定夺 → 立刻启动盲解第二步：扫 Q7 发现 C 项「Resume（恢复）」，直接反推本题为「Suspending（暂停）」！"
    if g == "G11" and num == 20:
        return "警惕脑补陷阱！别被 Q21 的“吃得更快”吸去选 A（暴食冲动）；营养健康研究题的“linked to”通常落脚在长期疾病风险（C）。"
    if g == "G13" and num == 17:
        return "先排除带精确数字的 A 和反常识的 C；在 B 和 D 二选一时，用同篇 Q18「Cooling（降温）」锁定全员放缓（B），拒绝被通胀常识带偏。"
    if g == "G05" and num == 55:
        return "经典 3 对 1 分叉：A/B/C 三项全都在假设“问题会自动解决”，只有 D 断言“问题会继续”。直接锁死 D！"
    if g == "G22" and num == 16:
        return "单题内 B 和 C 形成二选一 → 借 Q17 A 项「标签在传送带上被扯掉」做旁证，立刻坐实 B（无标签找不到主人）。"
    if g == "G12" and num == 54:
        return "看清主客体反转：B（竞赛）和 C（服务人类）偏常规，A（技术反过来利用人类）与 Q52 讽刺轴完全呼应。"
    if g == "G23" and num == 50:
        return "千万别套“选最异类项”选 A（当成游戏）！借 Q48 提到的「改变岗位行为（on the job）」锁定 B。"

    tells = [o for o in opts_enriched if not o["isCorrect"]]
    over = [o["label"] for o in tells if o["tell"] == "scope_overreach"]
    if over:
        return f"先用「范围过满」砍掉 {'/'.join(over)} 项，把 4 选 1 压缩成二选一，再挑语义最克制、最贴合主流语境的选项。"
    return "先挑出与核心动作偏离最远的 1–2 个陪跑项，再用同篇其他题的高频实词做旁证锁定。"


def infer_transfer_layer(g: str, num: int, section: str, opts_enriched: list) -> dict:
    has_over = any(o["tell"] == "scope_overreach" for o in opts_enriched)
    if g in ("G28", "G22", "G18", "G23"):
        return {
            "universalRule": "跨题实词/状态互证：当单题二选一卡壳时，相邻题选项里的动词前提（如“恢复→暂停”“扯掉标签→无标签”）往往构成隐性逻辑闭环，适用于四六级、考研、雅思与行测。",
            "cetSpecific": "四六级听力/阅读同一篇的 3–5 题严格按原文时间顺序出题，相邻两题常共享同一因果链。",
        }
    if g == "G11":
        return {
            "universalRule": "防脑补纪律：流畅的因果故事不等于本题设问层级（行为动机 vs 长期医学后果）。跨题线索只能用于破除二选一，绝不推翻单题内已经稳健的层级判断。",
            "cetSpecific": "四六级科普听力常先讲现象、再讲研究揭示的长期健康风险，最后讲具体行为机制。",
        }
    if g == "G05":
        return {
            "universalRule": "3 对 1 论证分叉：当三个选项都在不同条件下押注同一方向（如“问题会解决”），唯独一个选项给出相反判断且附带现实阻力时，该独项往往是严肃评论的真实立场。",
            "cetSpecific": "六级政经阅读多取材于《经济学人》《大西洋月刊》等外刊，整体偏向现实批判而非盲目乐观。",
        }
    if g == "G12":
        return {
            "universalRule": "主客体反转识别：面对讽刺/反思类文章，真正的高频考点往往是“工具与主体的角色倒置”，而不是表面的字面近义替换。",
            "cetSpecific": "六级阅读常考科技伦理反思题，作者通常对“人被技术反向驯化”持警惕态度。",
        }
    if has_over:
        return {
            "universalRule": "范围校准法则（Scope Calibration）：标准化考试中，带绝对化/全称断言（all/any/guarantee/always）的选项极易成为出题人凑数的“范围过满”干扰项，温和限定词（may/largely/tend to）胜率显著更高。",
            "cetSpecific": "四六级学术科普文严谨度高，正确选项普遍保留情态动词或适度副词。",
        }
    return {
        "universalRule": "语境一致性法则：先剔除情绪化、违背基本常识或明显偏离核心争议轴的陪跑项，保留与文章专业语域最匹配的稳健表达。",
        "cetSpecific": f"四六级{'听力' if section == 'listening' else '阅读'}正确项多为原文核心句的温和同义改写，极少照搬极端词。",
    }


def build_why(raw_reason: str, tell: str, is_correct: bool) -> str:
    if is_correct:
        if raw_reason:
            cleaned = re.sub(r"^✓\s*正确\s*", "", raw_reason).strip()
            return cleaned[:160] + ("…" if len(cleaned) > 160 else "")
        return "与原文核心句同义对应，语义范围克制且紧扣本题争议轴。"
    if raw_reason:
        cleaned = re.sub(r"^(原词陷阱|偷换概念|过度推断|以偏概全|无中生有|未提及)\s*", "", raw_reason).strip()
        return cleaned[:150] + ("…" if len(cleaned) > 150 else "")
    fallback = {
        "scope_overreach": "把原文的温和表述拔高成了绝对化或范围过宽的结论。",
        "symmetry_decoy": "围绕正确项构造的对称/反义陪跑项，用于制造二选一错觉。",
        "tone_premise_clash": "语气过于极端或与严肃新闻/学术语境及生活常识冲突。",
        "focus_shift": "蹭了语境关键词，但偏离了本题真正询问的核心焦点。",
        "over_extrapolation_trap": "和同篇其他题串起来故事很顺，但悄悄偏离了本题的真实设问层级。",
    }
    return fallback.get(tell, "干扰项偏离原文真实含义。")


passages_out = []
for g, meta in PASSAGE_META.items():
    p = PARSED[g]
    # Clean paragraph numbering prefixes like "P1 "
    clean_paras = [re.sub(r"^P\d+\s+", "", para).strip() for para in p["paragraphs"]]
    # Fix missing evidence in G29 if any
    questions_out = []
    for it in p["items"]:
        raw_an = it.get("raw_analysis", {})
        opts_enriched = []
        # Map Chinese options aligned with original options
        zh_list = it.get("options_zh", [])
        orig_order = it.get("orig_order", "ABCD")
        # In BLACKBOX_ITEM_RESULTS.csv, options_zh is in shuffled order; map back to orig A/B/C/D if needed
        zh_by_orig = {}
        if len(zh_list) == 4 and len(orig_order) == 4:
            for shuf_idx, orig_lbl in enumerate(orig_order):
                zh_by_orig[orig_lbl] = zh_list[shuf_idx]

        for idx, opt_text in enumerate(it["options"]):
            lbl = "ABCD"[idx]
            is_corr = lbl == it["answer"]
            raw_r = raw_an.get(lbl, "")
            tell = infer_tell(opt_text, raw_r, is_corr, g, it["number"], lbl)
            opts_enriched.append(
                {
                    "label": lbl,
                    "text": opt_text,
                    "zh": zh_by_orig.get(lbl, ""),
                    "isCorrect": is_corr,
                    "tell": tell,
                    "why": build_why(raw_r, tell, is_corr),
                }
            )
        ev = it.get("evidence") or (clean_paras[-1] if clean_paras else "")
        cross_clue = None
        if g == "G28" and it["number"] == 5:
            cross_clue = {"type": "rescue", "text": "跨题强线索：看 Q7 C 项「Resume its electric bike incentive program」，能“恢复”前提必然是现在“暂停（Suspending）”。"}
        elif g == "G11" and it["number"] == 20:
            cross_clue = {"type": "trap", "text": "脑补翻车警示：Q21 的「Eat more quickly」极易诱使你把本题错选成 A（暴食冲动）！务必先看清本题问的是长期健康风险（C）。"}
        elif g == "G13" and it["number"] == 17:
            cross_clue = {"type": "rescue", "text": "跨题纠偏：同篇 Q16（薪资差收窄）+ Q18（市场 Cooling 降温）共同锁死 B（全员放缓），避开 D（通胀）常识诱惑。"}
        elif g == "G22" and it["number"] == 16:
            cross_clue = {"type": "rescue", "text": "跨题物理因果：Q17 A 项「标签在传送带上被扯掉」直接印证本题 B（缺少 ID 标签导致找不到主人）。"}
        elif g == "G18" and it["number"] == 20:
            cross_clue = {"type": "rescue", "text": "跨题主旨互证：Q21 D 项「全年多次短休提升幸福感」直接站队本题 C（均匀分散休假）。"}
        elif g == "G23" and it["number"] == 50:
            cross_clue = {"type": "rescue", "text": "跨题反杀假口诀：Q48 提到传统课“无法改变岗位行为（on the job）”，直接照亮本题 B（立即应用到工作）。"}

        questions_out.append(
            {
                "id": f"{g}_Q{it['number']}",
                "number": it["number"],
                "stem": re.sub(r"^\d+\.\s*", "", it["stem"]).strip(),
                "options": opts_enriched,
                "answer": it["answer"],
                "evidence": ev,
                "disputeAxis": infer_dispute_axis(it),
                "blindStrategy": infer_blind_strategy(opts_enriched, g, it["number"]),
                "crossClue": cross_clue,
                "transferLayer": infer_transfer_layer(g, it["number"], p["section"], opts_enriched),
            }
        )

    passages_out.append(
        {
            "id": g,
            "exam": p["exam"],
            "date": p["date"],
            "section": p["section"],
            "subtype": p["subtype"],
            "title": meta["title"],
            "subtitle": meta["subtitle"],
            "spotlight": meta["spotlight"],
            "spotlightLabel": meta["spotlightLabel"],
            "calibrationRole": meta["calibrationRole"],
            "paragraphs": clean_paras,
            "crossStoryline": meta["crossStoryline"],
            "overExtrapolationNote": meta["overExtrapolationNote"],
            "questions": questions_out,
            "reskinDrill": meta["reskinDrill"],
        }
    )

(ROOT / "src/data").mkdir(parents=True, exist_ok=True)
out_path = ROOT / "src/data/passages.json"
out_path.write_text(json.dumps(passages_out, ensure_ascii=False, indent=2))
print(f"Wrote {len(passages_out)} passages, {sum(len(x['questions']) for x in passages_out)} questions -> {out_path}")
