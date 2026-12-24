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
  hard_item: {
    id: 'hard_item',
    name: '单题硬骨头（排成二选一即赢）',
    short: '硬骨头',
    color: '#57534e',
    bg: '#f5f5f4',
    border: '#d6d3d1',
    oneLiner: '诚实提醒：少数题只看单题 4 项确实线索极弱，能排成二选一（50%）就算赚，绝不硬编规律。',
    example: '比如 4 个光秃秃的动词（调整/暂停/重评/扩大），单题确实无明显破绽，直接跳过不内耗。',
  },
};

export const BENCHMARKS = {
  random: 25.0,
  target: 50.0,
  llmSingle: 68.4,
};
