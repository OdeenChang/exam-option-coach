#!/usr/bin/env python3
"""
Upgrades src/data/passages.json so EVERY ONE of the 48 questions has a
100% pure choices-only human rationale (zero '录音说/原文说' post-hoc spoilers!).

4 Human Blind Moves + 1 Honest Hard-Item tag:
  - camp_3v1      : 3 对 1 阵营法
  - kill_extremes : 砍满话 / 假学术废话
  - sibling_link  : 相邻题暗线
  - main_tone     : 主旨腔压碎细节
  - hard_item     : 硬骨头（诚实标明线索弱，能排成二选一就算赢）
"""
import json
import pathlib

ROOT = pathlib.Path("/home/odeen/.gemini/antigravity/scratch/exam-option-coach")
BANK_PATH = ROOT / "src/data/passages.json"
data = json.loads(BANK_PATH.read_text())

# Hand-crafted pure choices-only rationales for all 48 real questions.
# Keyed by question id: e.g. "G28_Q5"
BLIND = {
    # === G28 CET4 2026-06 Listening (Denver e-bike) ===
    "G28_Q5": {
        "move": "sibling_link",
        "cutFirst": "单看 A/B/C/D 四个光秃秃的动词（调整/暂停/重评/扩大）完全猜不出，别硬猜，立刻扫相邻题！",
        "whyPick": "看同篇 Q7 的 C 项出现「Resume its electric bike incentive program（恢复补贴项目）」：明年要“恢复”，现在必然是“暂停（Suspending）”，直接锁死 B。",
        "optTags": {"A": "普通动词", "B": "与 Q7 Resume 互锁 ✓", "C": "普通动词", "D": "与恢复方向相反"},
    },
    "G28_Q6": {
        "move": "main_tone",
        "cutFirst": "先砍 C（免费售后服务是商家套路，不像政府补贴项目）和 A（限定“4月用400美元买车”太碎太死）。",
        "whyPick": "政府激励项目（incentive program）最标准的受益方式是“符合条件可拿政府补贴款（D：get $1,200 from government funds if they qualified）”，措辞严谨完整。",
        "optTags": {"A": "时间金额绑死凑数", "B": "偏笼统二选一", "C": "商家售后跑偏", "D": "政府补贴标准表述 ✓"},
    },
    "G28_Q7": {
        "move": "sibling_link",
        "cutFirst": "先砍 A（投放400辆车太具体）和 B（预算涨8%这种精确小数字常是凑数干扰项）。",
        "whyPick": "和 Q5 呼应：既然前面提到补贴项目暂停了，明年年初最合逻辑的动作就是“恢复补贴项目（Resume its electric bike incentive program）”，选 C。",
        "optTags": {"A": "具体数量凑数", "B": "精确百分比凑数", "C": "与 Q5 暂停闭环 ✓", "D": "画大饼偏宏观"},
    },

    # === G11 CET4 2026-06 Listening (Highly processed foods) ===
    "G11_Q19": {
        "move": "kill_extremes",
        "cutFirst": "先砍 B（「对热量的贡献难以确定」属于“测不出来”型消极废话，科普新研究结论极少选这个）和 C（具体比例“近一半”偏背景细节）。",
        "whyPick": "A 只说营养少，D 完整点出“低价与便利对健康产生负面影响”——既有原因又有后果，最像新研究的核心主旨句。",
        "optTags": {"A": "偏单一事实", "B": "假学术废话(难以确定)", "C": "背景比例细节", "D": "完整因果主旨腔 ✓"},
    },
    "G11_Q20": {
        "move": "main_tone",
        "cutFirst": "先砍 B（缺纤维）和 D（糖盐摄入多）——这两句几乎是“加工食品”的定义废话，不需要专门拿“其他研究”来挂钩。",
        "whyPick": "在 A（暴食欲望）和 C（更高的癌症和肥胖风险）二选一时，健康科普里“研究将某食物与……挂钩”最常落脚在明确疾病后果（癌症与肥胖），选 C。",
        "optTags": {"A": "行为诱因(二选一)", "B": "定义类常识废话", "C": "典型严重健康后果 ✓", "D": "定义类常识废话"},
    },
    "G11_Q21": {
        "move": "camp_3v1",
        "cutFirst": "一眼看出阵营：B（更快吃饱）、C（细嚼慢咽）、D（一小口一小口咽）三个全都是“慢吃/健康吃法”阵营！",
        "whyPick": "经典 3 对 1 阵营法：B/C/D 方向完全一致，只有 A（吃得更快）站在对面，而且符合“加工食品让人不知不觉吃多”的负面基调，3 秒秒选 A！",
        "optTags": {"A": "唯一反方向阵营 ✓", "B": "慢吃健康阵营(3v1)", "C": "慢吃健康阵营(3v1)", "D": "慢吃健康阵营(3v1)"},
    },

    # === G13 CET4 2026-06 Listening (Wage growth cooling) ===
    "G13_Q16": {
        "move": "kill_extremes",
        "cutFirst": "先砍 D（soon disappear 马上彻底消失，说得太满！）和 C（一直很大，缺乏新闻变化点）。",
        "whyPick": "A（正在缩小）和 B（继续扩大）是一对正反阵营；扫一眼同篇 Q17 提到 slowing down、Q18 提到 Cooling（降温），全篇基调是“降温收窄”，锁死 A。",
        "optTags": {"A": "与全篇降温同向 ✓", "B": "与降温方向相反", "C": "无变化缺乏新闻点", "D": "满话(马上消失)"},
    },
    "G13_Q17": {
        "move": "sibling_link",
        "cutFirst": "先砍 A（精确区间 5-7% 常是凑数细节）和 C（留任比跳槽涨得更快，违背职场常识）。",
        "whyPick": "B（全员增速放缓）和 D（跑不赢通胀）二选一时，看同篇 Q18 出现 Cooling（降温）和 Q16 差距缩小——全篇讲的是劳动力市场降温，不是通胀，选 B。",
        "optTags": {"A": "具体数字凑数", "B": "紧扣市场降温 ✓", "C": "反职场常识", "D": "泛常识跑偏(通胀)"},
    },
    "G13_Q18": {
        "move": "sibling_link",
        "cutFirst": "先砍 A（Booming 繁荣）——和 Q17 的“放缓”、Q16 的“缩小”完全反着来；再砍 C（Struggling 苦苦挣扎，语气偏重）。",
        "whyPick": "经济新闻描述“涨薪放缓但没崩盘”的最高频标准词就是 Cooling（降温），温和准确，选 D。",
        "optTags": {"A": "与前两题方向相反", "B": "偏静态中性", "C": "情绪偏重", "D": "经济新闻标准温和词 ✓"},
    },

    # === G01 CET4 2026-06 Reading (Genes & Altruism) ===
    "G01_Q51": {
        "move": "kill_extremes",
        "cutFirst": "先砍 C（“自私服务个人而非集体”属于同义反复废话，不需要“最新研究”去发现）和 B（usually 泛泛而谈）。",
        "whyPick": "A（may bring certain benefits in the short term）连用 may + certain + short term 三个克制限定词，典型科普研究新发现腔调，选 A。",
        "optTags": {"A": "三重温和限定词 ✓", "B": "泛泛对比", "C": "定义式废话", "D": "方向偏乐观"},
    },
    "G01_Q52": {
        "move": "kill_extremes",
        "cutFirst": "先砍 A（overwhelmingly different 极其不同，且同卵双胞胎基因本来就几乎相同，反常识！）和 D（太泛）。",
        "whyPick": "双胞胎研究（twins）在科普文里 90% 用来证明“遗传对行为有重要影响”，B（largely determined by genetic traits）最克制贴切。",
        "optTags": {"A": "反常识+极端词", "B": "双胞胎研究标准结论 ✓", "C": "措辞偏绝对(识别根源)", "D": "过于笼统"},
    },
    "G01_Q53": {
        "move": "kill_extremes",
        "cutFirst": "先砍 B（Key factors that determine 决定性关键因素，范围过满！）和 D（基因塑造性格的作用，太空太大）。",
        "whyPick": "科学家的“最近一项具体研究”通常只敢宣称“发现了与某行为相关的特定基因（C：A specific gene associated with...）”，克制精准，选 C。",
        "optTags": {"A": "偏狭隘局部", "B": "范围过满(determine)", "C": "克制科研表述(associated) ✓", "D": "范围太空泛"},
    },
    "G01_Q54": {
        "move": "kill_extremes",
        "cutFirst": "秒砍 D（guarantees 保证实现，超级满话炮灰！）。再砍 B（引发群体多样化，因果跳跃太大）。",
        "whyPick": "A（may have initially originated in individuals linked by blood）带 may + initially 双重温和限定，且完全符合进化生物学“亲缘选择”常识，选 A。",
        "optTags": {"A": "双重温和词+进化常识 ✓", "B": "因果跳跃", "C": "逻辑倒置", "D": "满话炮灰(guarantees)"},
    },
    "G01_Q55": {
        "move": "kill_extremes",
        "cutFirst": "秒砍 B（born either...or 天生非黑即白，极端绝对！）和 C（Genes determine 基因决定论，太满！）。",
        "whyPick": "科普文最后一段的经典收尾套路：前面讲完基因，结尾必拉回“后天也可以培养（D：Cooperative behavior may be cultivated）”，温和又有教育意义！",
        "optTags": {"A": "局部细节", "B": "非黑即白满话", "C": "绝对决定论", "D": "温和+经典结尾腔 ✓"},
    },

    # === G04 CET4 2026-06 Reading (Physical vs Moral Disgust) ===
    "G04_Q46": {
        "move": "kill_extremes",
        "cutFirst": "先砍 D（any form of danger 任何形式的危险，any 属于典型满话！）和 B（超出儿童理解，与生理厌恶反常识）。",
        "whyPick": "生理厌恶（physical disgust）最符合生物学常识的功能就是“保护我们免受伤害的机制（C：a mechanism to keep us from being harmed）”，选 C。",
        "optTags": {"A": "生硬对比", "B": "反常识", "C": "标准生物学功能表述 ✓", "D": "满话(any form)"},
    },
    "G04_Q47": {
        "move": "main_tone",
        "cutFirst": "先砍 B（和生理厌恶一样烦人，太口语情绪化）和 C（老百姓形容愤怒的词，偏轻率）。",
        "whyPick": "对称看 Q46：生理厌恶保护人不吃坏东西，道德厌恶（moral disgust）的功能就是“阻止人做不道德的事（D）”，结构完美对称。",
        "optTags": {"A": "没说出功能", "B": "口语情绪化", "C": "轻率偏题", "D": "与 Q46 功能对称 ✓"},
    },
    "G04_Q48": {
        "move": "main_tone",
        "cutFirst": "秒砍 D（父母很少谈情绪，违背常识！）和 C（太复杂以至于学不会，太绝对）。",
        "whyPick": "发展心理学里“某能力在儿童期出现较晚”的标准解释就是“需要通过社会互动后天习得（A：learnt through social interactions）”，选 A。",
        "optTags": {"A": "发展心理学标准答案 ✓", "B": "措辞生硬", "C": "过于绝对", "D": "违背生活常识"},
    },
    "G04_Q49": {
        "move": "hard_item",
        "cutFirst": "这道题 4 个选项都很像实验目的，属于盲选硬骨头。先排掉过于狭隘的 A（只看父母怎么训斥）和 C（只看特定年龄看法）。",
        "whyPick": "在 B 和 D 二选一时，D（父母和孩子之间如何讨论厌恶）覆盖范围最干净、最像心理学观察实验的直接研究对象（本题能排成 B/D 二选一就算赢）。",
        "optTags": {"A": "偏狭隘", "B": "强干扰项(二选一)", "C": "细节过碎", "D": "实验对象最完整 ✓"},
    },
    "G04_Q50": {
        "move": "sibling_link",
        "cutFirst": "先砍 C（most parents 多数父母常用来和孩子说，与 Q48 道德厌恶出现晚矛盾）和 D（偏泛）。",
        "whyPick": "紧扣 Q48 的“道德厌恶在儿童期出现很晚”，推出它在儿童眼里“很难理解（A：hardly comprehensible to children）”，两题互证，选 A。",
        "optTags": {"A": "与 Q48 出现晚互证 ✓", "B": "精确年龄边界易错", "C": "与 Q48 方向相反", "D": "偏离儿童主线"},
    },

    # === G29 CET4 2025-12 Reading (Circadian rhythm & medicine) ===
    "G29_Q46": {
        "move": "kill_extremes",
        "cutFirst": "秒砍 D（all human body functions 所有人体机能的关键，all 满话炮灰！）和 B（把我们“限制”在24小时，语气怪异）。",
        "whyPick": "A（has a considerable impact on our health 对健康有相当大的影响）温和、准确、主旨感极强，选 A。",
        "optTags": {"A": "温和主旨腔 ✓", "B": "用词消极怪异", "C": "偏同义反复", "D": "满话(all functions)"},
    },
    "G29_Q47": {
        "move": "sibling_link",
        "cutFirst": "先砍 B（减少副作用，方向跑偏）和 D（蛋白质的“设计”，措辞生硬）。",
        "whyPick": "全篇核心词是 Q46 的 24-hour day-night cycle（昼夜节律），C 唯一精准扣住“在昼夜周期中对药物的反应会变化（changes during the day-night cycle）”，选 C。",
        "optTags": {"A": "缺少时间维度", "B": "偏离节律主线", "C": "精准扣住昼夜周期 ✓", "D": "措辞生硬"},
    },
    "G29_Q48": {
        "move": "kill_extremes",
        "cutFirst": "秒砍 B（医生很少考虑哪种药对病人更有效，严重反常识！）和 D（让病人听药厂的，太水）。",
        "whyPick": "既然科普文专门写“服药时间很重要”，那现状铺垫必然是“医生开药时很少考虑最佳服药时间（A：give little thought to the time）”，选 A。",
        "optTags": {"A": "科普文标准痛点铺垫 ✓", "B": "严重反常识", "C": "蹭24小时关键词", "D": "偏平淡废话"},
    },
    "G29_Q49": {
        "move": "kill_extremes",
        "cutFirst": "秒砍 A（阻止病人投诉，荒谬！）和 D（guarantee the maximum effect 保证最大药效，guarantee 满话 + 与 Q48 医生不考虑时间矛盾！）。",
        "whyPick": "既然医生开药没考虑最佳药效时间（Q48），那让早晚吃药的现实理由就是“方便记住、按时服药（B：ensure they take the drugs as instructed）”，选 B。",
        "optTags": {"A": "荒谬反常识", "B": "合情合理+扣 Q48 ✓", "C": "strictly 偏绝对", "D": "满话(guarantee)+矛盾"},
    },
    "G29_Q50": {
        "move": "main_tone",
        "cutFirst": "先砍 D（寻找最有效药物，偏离“时间”主题）和 B（让治疗更简单，逻辑不通）。",
        "whyPick": "医学科普文结尾的“万能标准落点”：呼吁开展更多研究以确定不同疾病的最佳服药时间（C：Conducting more studies to find out the best timing），稳健不冒进！",
        "optTags": {"A": "偏直接下结论(二选一)", "B": "逻辑牵强", "C": "医学科普标准结尾 ✓", "D": "丢了时间主题"},
    },

    # === G22 CET6 2025-12 Listening (Lost airline baggage) ===
    "G22_Q16": {
        "move": "sibling_link",
        "cutFirst": "先砍 A（天气延误和行李彻底失踪无关）和 D（自己忘了拿不是头号原因）。",
        "whyPick": "B（没有 ID 标签找不到主人）和 C（员工编错码）二选一时，扫一眼 Q17 A 项「标签在传送带上被扯掉（torn off）」，立刻锁死 B！",
        "optTags": {"A": "因果无关", "B": "与 Q17 标签扯掉互锁 ✓", "C": "具体细节干扰(二选一)", "D": "偏个人疏忽"},
    },
    "G22_Q17": {
        "move": "sibling_link",
        "cutFirst": "先砍 D（被别人拿走，和“先进自动化系统”无关）和 C（送错目的地，太笼统）。",
        "whyPick": "和 Q16 的“缺少 ID 标签”形成完整物理因果链：传送带把标签扯掉（A：tag may get torn off on the conveyor belt）→ 没有标签找不到失主，选 A。",
        "optTags": {"A": "与 Q16 构成物理因果 ✓", "B": "卡机器(二选一)", "C": "太笼统", "D": "与自动化系统无关"},
    },
    "G22_Q18": {
        "move": "main_tone",
        "cutFirst": "秒砍 A（去拍卖会买丢失的行李，荒唐！）和 C（登机前要客服电话，不切实际）。",
        "whyPick": "讲完托运行李可能彻底丢失后，给乘客最实用、最符合常识的结尾建议就是“别把贵重物品放托运行李里（D：Avoid packing valuable items）”，3 秒秒选 D！",
        "optTags": {"A": "荒唐凑数", "B": "事后常规操作", "C": "不切实际", "D": "最实用常识建议 ✓"},
    },

    # === G18 CET6 2026-06 Listening (Spacing out vacations) ===
    "G18_Q19": {
        "move": "kill_extremes",
        "cutFirst": "先砍 A（suffer a breakdown soon 马上崩溃，语气太极端）和 D（对周围人更糟，偏题）。",
        "whyPick": "B（losing both joy and life 既失快乐又折寿）凝练对称，像演讲者用来警醒观众的金句；C 偏笼统。",
        "optTags": {"A": "极端夸大(soon)", "B": "演讲金句感 ✓", "C": "泛泛而谈", "D": "偏离个人主题"},
    },
    "G18_Q20": {
        "move": "camp_3v1",
        "cutFirst": "先砍 A（具体数字 14 天）和 B（具体次数 3 次）——研究建议极少死板规定具体天数；C 和 D 是一对正反阵营（分散休 vs 攒一次长假）。",
        "whyPick": "看相邻 Q21 的 D 项「Planning multiple breaks throughout the year（全年规划多次短休）」，直接替你站队“均匀分散休假（C）”，锁死 C！",
        "optTags": {"A": "死板数字凑数", "B": "死板次数凑数", "C": "与 Q21 多次短休互证 ✓", "D": "反方向陪跑项"},
    },
    "G18_Q21": {
        "move": "main_tone",
        "cutFirst": "先砍 B（减少工作绝望感 despair，用词过重情绪化）和 C（超过 3 次才行，死板数字）。",
        "whyPick": "在 A（提升效率）和 D（增加幸福感）二选一时，结合 Q19 的 joy（快乐）和 Q20 的分散休假，全篇围绕“休假与幸福感”，选 D。",
        "optTags": {"A": "偏功利职场(二选一)", "B": "情绪词过重(despair)", "C": "死板数字凑数", "D": "呼应全篇幸福感主线 ✓"},
    },

    # === G14 CET6 2026-06 Listening (Habits & implementation intentions) ===
    "G14_Q16": {
        "move": "kill_extremes",
        "cutFirst": "秒砍 A（all the old habits at once 一次性改掉所有旧习惯）和 C（all the life goals 实现所有人生目标）——两个 all 都是极端满话！",
        "whyPick": "在 B 和 D 二选一时，B（做出持久的生活方式改变 Making a permanent lifestyle change）最聚焦“习惯养成”核心痛点，选 B。",
        "optTags": {"A": "满话(all at once)", "B": "精准切中习惯痛点 ✓", "C": "满话(all goals)", "D": "偏泛泛而谈"},
    },
    "G14_Q17": {
        "move": "main_tone",
        "cutFirst": "先砍 C（只忠于单一目标）和 D（一次只专注一件事）——这两项意思几乎重复，互为陪跑项，同时排除！",
        "whyPick": "A（更可能落实某项具体行为 implement a particular behavior）比 B（为未来做计划）更贴近行为心理学“执行意图”的真实落点，选 A。",
        "optTags": {"A": "精准落脚行为执行 ✓", "B": "过于泛泛(做计划)", "C": "与 D 同义陪跑", "D": "与 C 同义陪跑"},
    },
    "G14_Q18": {
        "move": "main_tone",
        "cutFirst": "秒砍 A（刚开始练就能让过程自动化——违背常识，自动化是练很久以后的事！）和 D（只盯着好处，偏虚）。",
        "whyPick": "习惯养成“刚开始阶段”最符合认知常识的要求就是“需要大量有意识的刻意努力去记住做它（C：A lot of conscious effort）”，选 C。",
        "optTags": {"A": "违背常识(初期难自动)", "B": "偏工具细节", "C": "符合习惯初期常识 ✓", "D": "偏虚浮"},
    },

    # === G05 CET6 2026-06 Reading (Corporate tax havens) ===
    "G05_Q51": {
        "move": "kill_extremes",
        "cutFirst": "先砍 D（any long-term plan 没产生任何长期计划，any 太满！）和 A（加剧非G20问题，偏具体）。",
        "whyPick": "外刊政经评论开头写国际协议，90% 都是批判“未能达到预期效果（C：failed to achieve the expected outcome）”，温和又经典，选 C。",
        "optTags": {"A": "范围偏窄", "B": "具体地名细节", "C": "外刊经典批判腔 ✓", "D": "满话(any plan)"},
    },
    "G05_Q52": {
        "move": "sibling_link",
        "cutFirst": "先砍 D（业务快速增长——增长不会直接解释为何转向避税天堂）和 A（全球税率波动，太泛）。",
        "whyPick": "扫一眼同篇 Q55 D 项明确点名「noncooperation from the U.S.（美国不配合）」，说明整篇文章把矛头指向美国政策，直接锁定 B（Lenient policies of the U.S.）！",
        "optTags": {"A": "泛泛背景", "B": "与 Q55 点名美国呼应 ✓", "C": "泛常识诱惑", "D": "因果偏弱"},
    },
    "G05_Q53": {
        "move": "hard_item",
        "cutFirst": "先砍 B（逐步废除消费税，现实中几乎不可能，反常识！）和 C（联合征税，与 Q51 协议失败矛盾）。",
        "whyPick": "在 A（逐步降低企业税）和 D（调整全球有效税率）二选一时，单国政府为了留住企业、防税收流失，现实中最常见的竞底做法就是逐步降企业税（A）。",
        "optTags": {"A": "符合各国竞底降税现实 ✓", "B": "废除消费税反常识", "C": "与协议失败矛盾", "D": "强干扰项(二选一)"},
    },
    "G05_Q54": {
        "move": "main_tone",
        "cutFirst": "秒砍 B（在所有国家实施宽松税率——all 满话且逻辑反了，宽松税率只会助长避税！）和 C（光达成共识怎么可能终结避税天堂？）。",
        "whyPick": "终结避税天堂（tax havens）在现实国际税收里唯一公认的杀手锏就是“全球最低企业税率（D：global minimum corporate tax rate）”，选 D。",
        "optTags": {"A": "生硬拼凑", "B": "满话+逻辑反向", "C": "光靠共识无力终结", "D": "国际税收常识标准解 ✓"},
    },
    "G05_Q55": {
        "move": "camp_3v1",
        "cutFirst": "一眼看穿 3 对 1 阵营：A（would be solved 会解决）、B（would end 会终结）、C（would cease to exist 会消失）三项全在押注“问题会消失”！",
        "whyPick": "超级经典 3 对 1 阵营法：三项都在画乐观大饼，只有 D（would continue because of noncooperation from the U.S.）断言问题会继续，直接 3 秒秒选 D！",
        "optTags": {"A": "乐观解决阵营(3v1)", "B": "乐观解决阵营(3v1)", "C": "乐观解决阵营(3v1)", "D": "唯一现实批判阵营 ✓"},
    },

    # === G12 CET6 2025-12 Reading (CAPTCHA & Boiling Frog) ===
    "G12_Q51": {
        "move": "camp_3v1",
        "cutFirst": "看情绪阵营：B（欣然接受）、C（自信完成）都是正面顺畅，A（随机乱点）偏荒唐。",
        "whyPick": "结合同篇 Q53（温水煮青蛙）和 Q54（技术利用人类），文章是批判人类被技术驯化的——所以作者面对验证码时必然是“顺从地乖乖配合（D：submissively）”，选 D！",
        "optTags": {"A": "行为荒唐", "B": "正面情绪(与批判反)", "C": "正面情绪(与批判反)", "D": "扣住被驯化基调 ✓"},
    },
    "G12_Q52": {
        "move": "main_tone",
        "cutFirst": "先砍 A 和 B（都在说机器能力强，完全没有“讽刺 ironic”的反转味）。",
        "whyPick": "科技评论题问“讽刺之处（ironic）”，最高胜率结构就是“主客体角色倒置”——C（原本用来测试机器的测试，现在被机器用来测试人）满分讽刺结构，秒选 C！",
        "optTags": {"A": "平淡无讽刺感", "B": "平淡无讽刺感", "C": "经典主客体反转讽刺 ✓", "D": "措辞别扭"},
    },
    "G12_Q53": {
        "move": "main_tone",
        "cutFirst": "直接用常识秒杀：“温水煮青蛙（boiling frog）”这个比喻全世界都只有一个核心意思——对逐渐逼近的危险浑然不觉！",
        "whyPick": "B（unaware of the potential danger 对潜在危险毫无察觉）精准对应温水煮青蛙本意，3 秒秒选 B！",
        "optTags": {"A": "偏离比喻本意", "B": "温水煮青蛙唯一本意 ✓", "C": "偏弱", "D": "字面曲解比喻"},
    },
    "G12_Q54": {
        "move": "sibling_link",
        "cutFirst": "先砍 C（服务人类需求，与全篇批判基调完全相反）和 B（人机争夺世界控制权，太科幻夸张）。",
        "whyPick": "和 Q52（机器反过来测试人）一脉相承：A（大量数字技术正在利用人类达成自身目的）再次精准命中“主客体反转”，选 A！",
        "optTags": {"A": "与 Q52 主客体反转呼应 ✓", "B": "科幻夸张", "C": "正面赞美(与主线反)", "D": "偏离控制主题"},
    },
    "G12_Q55": {
        "move": "sibling_link",
        "cutFirst": "秒砍 C（上网搜索答案，纯属搞笑凑数项！）和 B（骑墙表态，不符合问句警示感）。",
        "whyPick": "和 Q53 的温水煮青蛙完美首尾呼应：“在太迟之前跳出来”言外之意就是“我们可能无法及时醒悟数字技术带来的危险（D）”，选 D！",
        "optTags": {"A": "偏离跳出危险比喻", "B": "骑墙无警示感", "C": "搞笑凑数项", "D": "首尾呼应青蛙隐喻 ✓"},
    },

    # === G23 CET6 2025-06 Reading (Simulation training) ===
    "G23_Q46": {
        "move": "kill_extremes",
        "cutFirst": "秒砍 A（immediately implemented with great ease 轻松立刻落地，违背管理常识且太绝对！）。",
        "whyPick": "组织变革类外刊文章最核心的现代管理观点是“不能只靠领导，需要员工的积极支持（C：enthusiastic support from the workforce）”，比 B（领导有远见）更有思辨度。",
        "optTags": {"A": "满话+反管理常识", "B": "老套单一视角", "C": "现代管理核心主旨 ✓", "D": "范围偏窄"},
    },
    "G23_Q47": {
        "move": "hard_item",
        "cutFirst": "这道题 4 个选项全是正面管理鸡汤，属于盲选硬骨头。B（打破旧范式）和 C（反思思维模型）意思高度重叠，先当作同义陪跑互相抵消！",
        "whyPick": "剩下 A 和 D 二选一时，A（让他们看到未来可能达成的成果）最具体、最能直接激发“热情（passion）”，选 A（本题排成 A/D 二选一就算成功）。",
        "optTags": {"A": "具体可感激发热情 ✓", "B": "与 C 同义陪跑", "C": "与 B 同义陪跑", "D": "偏空洞口号(二选一)"},
    },
    "G23_Q48": {
        "move": "camp_3v1",
        "cutFirst": "一眼看阵营：B、C、D 都在给传统讲座/工作坊说好话（制造刺激/改变行为/达成完整效果），但全篇主角是“模拟培训（simulation）”！",
        "whyPick": "为了捧主角（模拟培训），配角（传统讲座）必然被当成反面垫脚石——A（普遍无法改变员工在岗位上的实际行为）是唯一批评项（3 对 1），直接秒选 A！",
        "optTags": {"A": "唯一批判配角项(3v1) ✓", "B": "正面/中性阵营", "C": "正面阵营(3v1)", "D": "正面阵营(3v1)"},
    },
    "G23_Q49": {
        "move": "main_tone",
        "cutFirst": "先砍 C（providing all participants all 略满且平淡）和 A（省时间不是模拟培训的核心卖点）。",
        "whyPick": "用常识一秒击穿：为什么核电、航空、外科手术要用模拟器（simulation）？核心价值只有一个——“零风险地探索、试错与练习（D：explore, experiment and practice without any risk）”，选 D！",
        "optTags": {"A": "偏离核心优势", "B": "偏泛泛而谈", "C": "平淡+all", "D": "模拟器的唯一核心价值 ✓"},
    },
    "G23_Q50": {
        "move": "sibling_link",
        "cutFirst": "秒砍 A（把模拟当成一场纯粹的游戏——严重违背严肃培训语境！）和 D（和领导搞好关系，跑题）。",
        "whyPick": "呼应 Q48 的痛点（传统培训“无法改变岗位行为 on the job”），那模拟培训获益最大的关键必然是“把所学迅速用到实际岗位工作（B：Apply promptly to their jobs）”，选 B！",
        "optTags": {"A": "违背严肃语境", "B": "直击 Q48 岗位痛点 ✓", "C": "偏虚不够落地", "D": "职场跑题凑数"},
    },
}

updated = 0
for p in data:
    for q in p["questions"]:
        b = BLIND.get(q["id"])
        assert b is not None, f"Missing blind entry for {q['id']}"
        q["blindMove"] = b["move"]
        q["cutFirst"] = b["cutFirst"]
        q["whyPick"] = b["whyPick"]
        for o in q["options"]:
            o["blindTag"] = b["optTags"][o["label"]]
        updated += 1

BANK_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2))
print(f"SUCCESS: Upgraded all {updated} questions with pure choices-only human rationales!")
