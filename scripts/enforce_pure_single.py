#!/usr/bin/env python3
"""
Enforces Plan A (Pure Single-Item Blind Mode):
- ZERO cross-question references ('同篇', '相邻题', 'Q16', 'Q18', etc.)
- Only 3 pure single-item moves + 1 honest 'hard_item' label:
    1. camp_3v1      : 3 对 1 阵营法
    2. kill_extremes : 砍满话与假废话
    3. main_tone     : 主旨腔压碎细节
    4. hard_item     : 单题硬骨头（纯看 4 项确实无解或线索极弱，诚实标注）
"""
import json
import pathlib
import re

ROOT = pathlib.Path("/home/odeen/.gemini/antigravity/scratch/exam-option-coach")
BANK_PATH = ROOT / "src/data/passages.json"
data = json.loads(BANK_PATH.read_text())

PURE_SINGLE_OVERRIDES = {
    "G28_Q5": {
        "move": "hard_item",
        "cutFirst": "诚实说：这 4 个光秃秃的动词（调整/暂停/重评/扩大）没有任何词面破绽，纯单题属于“无解硬骨头”。",
        "whyPick": "真要单题硬蒙，新闻报道更爱报有明确动作变化的「暂停（B）」或「扩大（D）」，但本题单题确实无法稳拿，考场上跳过纠结最划算。",
        "optTags": {"A": "普通动作词", "B": "明确变动(正解) ✓", "C": "偏弱过程词", "D": "明确变动"},
    },
    "G28_Q7": {
        "move": "main_tone",
        "cutFirst": "先砍 A（投放400辆车太具体）和 B（预算涨8%这种精确小数字常是凑数干扰项）。",
        "whyPick": "D（向当地经济投数百万美元）画饼偏空；C（恢复电动自行车补贴项目）具体又完整，最像城市新闻的落地动作，选 C。",
        "optTags": {"A": "具体数量凑数", "B": "精确百分比凑数", "C": "具体落地政策动作 ✓", "D": "画大饼偏空"},
    },
    "G13_Q16": {
        "move": "kill_extremes",
        "cutFirst": "秒砍 D（soon disappear 马上彻底消失，说得太满！）和 C（一直很大，缺乏新闻变化点）。",
        "whyPick": "剩下 A（正在缩小）和 B（继续扩大）二选一：新闻报道跳槽薪资差时，“红利见顶、差距正在收窄（A）”比“继续疯涨”更有新闻反差感，选 A。",
        "optTags": {"A": "反差新闻点 ✓", "B": "惯性延续(二选一)", "C": "无变化缺乏新闻点", "D": "满话(马上消失)"},
    },
    "G13_Q17": {
        "move": "main_tone",
        "cutFirst": "先砍 A（精确区间 5-7% 常是凑数细节）和 C（留任比跳槽涨得更快，明显违背职场常识）。",
        "whyPick": "在 B（全员增速放缓）和 D（跑不赢通胀）二选一时：B 是对“工资增速本身”的直接判断，D 引入了额外的“通胀”概念（容易偏题），选 B。",
        "optTags": {"A": "精确区间凑数", "B": "直击增速本身 ✓", "C": "违背职场常识", "D": "引入新概念(通胀)"},
    },
    "G13_Q18": {
        "move": "main_tone",
        "cutFirst": "先砍 A（Booming 繁荣，语气太乐观夸张）和 C（Struggling 苦苦挣扎，语气太悲观过重）。",
        "whyPick": "在 B（Stabilizing）和 D（Cooling）二选一时，财经新闻形容劳动力市场放缓但没崩盘，最高频、最地道的新闻标准词就是 Cooling（降温），选 D。",
        "optTags": {"A": "过于乐观夸张", "B": "偏静态中性(二选一)", "C": "悲观语气过重", "D": "财经新闻高频标准词 ✓"},
    },
    "G04_Q47": {
        "move": "main_tone",
        "cutFirst": "先砍 B（和生理厌恶一样烦人，太口语情绪化）和 C（老百姓形容愤怒的词，偏轻率）。",
        "whyPick": "A 只说“出现在各种错事中”没点出本质，D（阻止人做不道德的事）直接给出了“道德厌恶”的核心社会功能，结构最完整，选 D。",
        "optTags": {"A": "没说出核心功能", "B": "口语情绪化", "C": "轻率偏题", "D": "清晰点出核心功能 ✓"},
    },
    "G04_Q50": {
        "move": "kill_extremes",
        "cutFirst": "先砍 B（精确划死“8岁以下很少存在”，精确年龄线极易出错）和 C（most parents 多数父母常说，偏绝对）。",
        "whyPick": "A（对儿童而言很难理解的概念）用词克制严谨（hardly comprehensible），符合发展心理学严谨表述，选 A。",
        "optTags": {"A": "克制严谨表述 ✓", "B": "精确年龄线易错", "C": "偏绝对(most)", "D": "范围偏窄"},
    },
    "G29_Q47": {
        "move": "main_tone",
        "cutFirst": "先砍 B（减少药物副作用，太理想化）和 D（蛋白质的“设计”，措辞生硬别扭）。",
        "whyPick": "A（以不同方式改变药效）太笼统，C（对药物的反应在昼夜周期中会变化）给出了明确的时间机制，信息量最具体完整，选 C。",
        "optTags": {"A": "过于笼统", "B": "偏理想化", "C": "明确昼夜机制 ✓", "D": "措辞生硬"},
    },
    "G29_Q49": {
        "move": "kill_extremes",
        "cutFirst": "秒砍 A（阻止病人投诉，荒谬！）、C（strictly 严格遵守，太死板）和 D（guarantee 保证最大药效，超级满话！）。",
        "whyPick": "三项全被常识与满话秒杀，只剩 B（确保病人按医嘱服药——早晚吃最不容易忘），3 秒锁死 B！",
        "optTags": {"A": "荒谬反常识", "B": "唯一合情合理项 ✓", "C": "满话(strictly)", "D": "满话(guarantee)"},
    },
    "G22_Q16": {
        "move": "main_tone",
        "cutFirst": "先砍 A（天气延误顶多晚点，不会让行李彻底失踪）和 D（自己忘了拿不是头号原因）。",
        "whyPick": "B（没有 ID 标签航空公司找不到失主）比 C（员工编错码）解释力更彻底——编错码还能运回来，没标签才是彻底找不回的根本原因，选 B。",
        "optTags": {"A": "因果无关", "B": "直击无法找回的根因 ✓", "C": "次要环节干扰(二选一)", "D": "偏个人疏忽"},
    },
    "G22_Q17": {
        "move": "hard_item",
        "cutFirst": "先砍 D（被别人拿走，和机械化分拣系统无关）和 C（送错目的地，过于笼统）。",
        "whyPick": "在 A（标签在传送带上被扯掉）和 B（标签卡在分拣机里）二选一时，传送带刮掉/扯掉标签是机场行李丢失最经典的物理场景（本题能排成 A/B 二选一就算赢）。",
        "optTags": {"A": "最典型物理故障 ✓", "B": "相近故障(二选一)", "C": "过于笼统", "D": "与分拣系统无关"},
    },
    "G18_Q20": {
        "move": "main_tone",
        "cutFirst": "先砍 A（每年正好 14 天）和 B（每年正好 3 次）——科学研究建议极少把数字卡这么死！",
        "whyPick": "剩下 C（把假期均匀分散，而非休一次长假）和 D（攒成一次大长假）正反对立：心理学科普文章几乎总是反直觉地推荐“化整为零、分散多次（C）”，选 C。",
        "optTags": {"A": "死板数字凑数", "B": "死板次数凑数", "C": "反直觉+均衡策略 ✓", "D": "传统做法陪跑项"},
    },
    "G18_Q21": {
        "move": "main_tone",
        "cutFirst": "先砍 B（减少工作绝望感 despair，情绪词太重！）和 C（每年超过 3 次，死板数字）。",
        "whyPick": "在 A（提升工作效率）和 D（全年规划多次短休能增加幸福感）二选一时，休假类科普的核心落脚点通常是个人幸福感（happiness），选 D。",
        "optTags": {"A": "偏职场功利(二选一)", "B": "情绪词过重(despair)", "C": "死板数字凑数", "D": "休假科普核心落点 ✓"},
    },
    "G05_Q52": {
        "move": "main_tone",
        "cutFirst": "先砍 D（业务快速增长——增长不会直接导致避税）和 A（全球税率波动，太泛）。",
        "whyPick": "在 B（美国宽松政策）和 C（被征收重税）二选一时，外刊分析跨国巨头避税飙升时，具体指向“政策漏洞/宽松监管（B）”比泛泛说“税太重”更有专业深度。",
        "optTags": {"A": "泛泛背景", "B": "直指政策漏洞 ✓", "C": "泛常识诱惑(二选一)", "D": "因果偏弱"},
    },
    "G05_Q53": {
        "move": "kill_extremes",
        "cutFirst": "秒砍 B（逐步废除消费税，现实中几乎不可能，反常识！）和 C（联合征税，过于理想化）。",
        "whyPick": "在 A（逐步降低企业税）和 D（调整全球有效税率）二选一时，各国政府为防税收外流，现实中最常见的是“逐步降企业税（A）”，动作具体实在。",
        "optTags": {"A": "具体现实政策动作 ✓", "B": "废除消费税反常识", "C": "过于理想化", "D": "偏抽象(二选一)"},
    },
    "G12_Q51": {
        "move": "camp_3v1",
        "cutFirst": "先砍 A（随机乱点，行为荒唐）；B（欣然接受）和 C（自信完成）都是正面顺畅情绪。",
        "whyPick": "唯独 D（顺从地乖乖照做 submissively）带有明显的“被支配/反思”色彩——外刊谈验证码几乎都是批判视角，直接选唯一带反思色彩的 D！",
        "optTags": {"A": "行为荒唐", "B": "正面顺畅阵营", "C": "正面顺畅阵营", "D": "唯一带批判反思色彩 ✓"},
    },
    "G12_Q54": {
        "move": "main_tone",
        "cutFirst": "先砍 B（人机争夺世界控制权，太科幻夸张！）和 C（以前所未有的方式服务人类，像广告软文）。",
        "whyPick": "科技伦理批判文章的核心视角往往是“主客体反转”——A（大量数字技术正在利用人类达成自身目的）一针见血，选 A。",
        "optTags": {"A": "主客体反转主旨腔 ✓", "B": "科幻夸张", "C": "过度吹捧像软文", "D": "偏表面分工"},
    },
    "G12_Q55": {
        "move": "main_tone",
        "cutFirst": "秒砍 C（上网搜索答案，纯属搞笑凑数项！）和 B（很难说谁占上风，骑墙无力度）。",
        "whyPick": "科技反思文结尾的经典警世收束：提醒人类“可能来不及意识到数字技术带来的危险（D）”，选 D。",
        "optTags": {"A": "偏局部", "B": "骑墙无力度", "C": "搞笑凑数项", "D": "经典警世结尾腔 ✓"},
    },
    "G23_Q50": {
        "move": "main_tone",
        "cutFirst": "秒砍 A（把模拟当成纯粹的游戏，违背严肃培训常识！）和 D（和领导搞好关系，明显跑题）。",
        "whyPick": "在 B（把所学迅速应用到实际工作）和 C（建立深层理解）二选一时，职场培训追求的终极目标一定是“落地转化到工作（B）”，选 B。",
        "optTags": {"A": "违背严肃语境", "B": "职场培训终极目标 ✓", "C": "偏虚不够落地", "D": "职场跑题凑数"},
    },
}

forbidden_pat = re.compile(r"(同篇|相邻|Q\d+)")

for p in data:
    for q in p["questions"]:
        ov = PURE_SINGLE_OVERRIDES.get(q["id"])
        if ov:
            q["blindMove"] = ov["move"]
            q["cutFirst"] = ov["cutFirst"]
            q["whyPick"] = ov["whyPick"]
            for o in q["options"]:
                o["blindTag"] = ov["optTags"][o["label"]]
        # Verify zero cross-question leaks across ALL 48 questions!
        assert q["blindMove"] in {"camp_3v1", "kill_extremes", "main_tone", "hard_item"}, f"Bad move on {q['id']}: {q['blindMove']}"
        for field in ("cutFirst", "whyPick"):
            m = forbidden_pat.search(q[field])
            assert not m, f"Cross-ref leak '{m.group(0)}' in {q['id']}.{field}: {q[field]}"
        for o in q["options"]:
            m = forbidden_pat.search(o.get("blindTag", ""))
            assert not m, f"Cross-ref leak '{m.group(0)}' in {q['id']}.{o['label']}: {o['blindTag']}"

BANK_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2))
counts = {}
for p in data:
    for q in p["questions"]:
        counts[q["blindMove"]] = counts.get(q["blindMove"], 0) + 1
print("PURE SINGLE-ITEM AUDIT PASSED! 0 cross-ref leaks. Distribution:", counts)
