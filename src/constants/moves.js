export const BLIND_MOVES = {
  camp_3v1: {
    id: 'camp_3v1',
    name: '3 对 1 阵营法',
    short: '3对1阵营',
    color: '#7c3aed',
    bg: '#f3e8ff',
    border: '#c4b5fd',
    oneLiner: '3 个选项站同一方向/同一类说法，直接秒选唯一反方向！',
    example: 'B 更快饱 / C 细嚼慢咽 / D 一点点咽 全是“慢吃”，唯独 A 是“吃得更快” → 秒选 A。',
  },
  kill_extremes: {
    id: 'kill_extremes',
    name: '砍满话与假废话',
    short: '砍满话/废话',
    color: '#b45309',
    bg: '#fef3c7',
    border: '#fcd34d',
    oneLiner: '先划掉说满话（all/any/guarantee/soon）和“难以确定”式废话，优先挑温和限定词（may/largely）。',
    example: 'D 写着 guarantees（保证实现），直接划掉；A 带 may + initially 双重克制，直接胜出。',
  },
  main_tone: {
    id: 'main_tone',
    name: '主旨腔压碎细节',
    short: '主旨腔',
    color: '#0369a1',
    bg: '#e0f2fe',
    border: '#7dd3fc',
    oneLiner: '完整因果、核心功能、常见社会/健康后果，胜率远高于孤立数字、零碎细节和反常识项。',
    example: '“低价便利损害健康”这种完整主旨句，远胜“占美国饮食近一半”这种零碎比例。',
  },
  position_rule: {
    id: 'position_rule',
    name: '位置法则（扫他题）',
    short: '位置法则',
    color: '#0f766e',
    bg: '#ccfbf1',
    border: '#5eead4',
    oneLiner: '听力第1题扫后题反推开头主题，阅读末题回看前4题定全篇立场。',
    example: 'Q7 出现“恢复补贴”，直接反推 Q5 是“暂停补贴”。',
  },
  hard_item: {
    id: 'hard_item',
    name: '单题硬骨头（纯蒙/二选一）',
    short: '硬骨头/纯蒙',
    color: '#57534e',
    bg: '#f5f5f4',
    border: '#d6d3d1',
    oneLiner: '诚实提醒：少数题只看单题 4 项确实线索极弱，能排成二选一（50%）就算赚，绝不硬编规律。',
    example: '比如 4 个光秃秃的动词（调整/暂停/重评/扩大），单题确实无明显破绽。',
  },
};

export const PASSAGE_DRAFT_MOVES = [
  'camp_3v1',
  'kill_extremes',
  'main_tone',
  'position_rule',
  'hard_item',
];

export const SINGLE_DRAFT_MOVES = [
  'camp_3v1',
  'kill_extremes',
  'main_tone',
  'hard_item',
];

export function evaluateStrategyMatch(draftMoveId, validMoveIds, isAnswerCorrect) {
  if (!draftMoveId) return null;
  const draftName = BLIND_MOVES[draftMoveId]?.short || draftMoveId;
  const primaryId = validMoveIds[0];
  const primaryName = BLIND_MOVES[primaryId]?.name || primaryId;
  const matched = validMoveIds.includes(draftMoveId);

  if (isAnswerCorrect && matched) {
    return {
      matched: true,
      tone: 'hit',
      text: `🎯 答案 + 思路双命中！你精准用对了「${draftName}」`,
    };
  }
  if (isAnswerCorrect && !matched) {
    return {
      matched: false,
      tone: 'warn',
      text: `💡 答案对了，但思路有出入：你草稿选的是「${draftName}」，本题核心主招其实是「${primaryName}」`,
    };
  }
  if (!isAnswerCorrect && matched) {
    return {
      matched: true,
      tone: 'warn',
      text: `🧭 思路方向对了（「${draftName}」），但收口时选偏了——对照下方拆解看差在哪一步`,
    };
  }
  return {
    matched: false,
    tone: 'miss',
    text: `🔄 思维模式偏差：你用了「${draftName}」，但本题真正破局点是「${primaryName}」`,
  };
}

export const BENCHMARKS = {
  random: 25.0,
  target: 50.0,
  llmSingle: 68.4,
};
