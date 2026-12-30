/**
 * FUJIFILM X-T5 (X-Trans CMOS 5 HR / X-Processor 5) Film Simulation Live LUTs & C1-C7 Recipes
 */

export const FUJI_LUTS = [
  {
    id: 'provia',
    code: 'STD',
    name: 'PROVIA / 标准',
    badgeColor: '#E5484D',
    desc: '富士基准反转片色彩，肤色干净通透，全场景百搭直出。',
    cssFilter: 'contrast(1.03) saturate(1.04)',
    recipe: { dr: 'DR200', grain: '关', ccFx: '弱', ccBlue: '关', wb: '自动 R+1 B-1', hi: '-0.5', sh: '0', color: '+1', sharp: '0', nr: '-2' }
  },
  {
    id: 'classic_neg',
    code: 'CN',
    name: 'CLASSIC Neg. 经典负片',
    badgeColor: '#D95F3B',
    desc: '街拍与咖啡馆人像王牌！冷调暗部撞暖调高光，胶片立体感极强。',
    cssFilter: 'contrast(1.16) saturate(0.92) sepia(0.14) hue-rotate(-6deg)',
    recipe: { dr: 'DR400', grain: '弱·小', ccFx: '强', ccBlue: '弱', wb: '自动 R+3 B-4', hi: '-1.5', sh: '+0.5', color: '+2', sharp: '-1', nr: '-4' }
  },
  {
    id: 'nostalgic_neg',
    code: 'NN',
    name: 'NOSTALGIC Neg. 怀旧负片',
    badgeColor: '#E09F3E',
    desc: 'X-T5招牌琥珀暖高光与翡翠厚重暗部，夕阳逆光女友写真封神。',
    cssFilter: 'contrast(1.08) saturate(1.08) sepia(0.24) brightness(1.02)',
    recipe: { dr: 'DR400', grain: '弱·大', ccFx: '强', ccBlue: '弱', wb: '5200K R+2 B-5', hi: '-1', sh: '0', color: '+2', sharp: '-2', nr: '-4' }
  },
  {
    id: 'reala_ace',
    code: 'RA',
    name: 'REALA ACE 写实负片',
    badgeColor: '#3B82F6',
    desc: '第五代处理器固件王牌，低饱和写实高级灰与极致中性清透肤色。',
    cssFilter: 'contrast(1.07) saturate(0.95) brightness(1.02)',
    recipe: { dr: 'DR200', grain: '弱·小', ccFx: '弱', ccBlue: '弱', wb: '自动氛围优先 R+1 B-1', hi: '-1', sh: '-0.5', color: '+1', sharp: '0', nr: '-3' }
  },
  {
    id: 'astia',
    code: 'S',
    name: 'ASTIA / 柔和',
    badgeColor: '#EC4899',
    desc: '专为清透人像调校，粉白肤色过渡丝滑，晴天拍女友零翻车。',
    cssFilter: 'contrast(0.98) saturate(1.08) brightness(1.04) hue-rotate(-3deg)',
    recipe: { dr: 'DR200', grain: '关', ccFx: '弱', ccBlue: '关', wb: '自动白色优先 R+2 B-1', hi: '-1.5', sh: '-1', color: '+1', sharp: '-1', nr: '-2' }
  },
  {
    id: 'classic_chrome',
    code: 'CC',
    name: 'CLASSIC CHROME 经典正片',
    badgeColor: '#64748B',
    desc: '低饱和青蓝天空与纪实杂志质感，适合阴天建筑与日杂街拍。',
    cssFilter: 'contrast(1.12) saturate(0.80) sepia(0.10) hue-rotate(-8deg)',
    recipe: { dr: 'DR400', grain: '弱·小', ccFx: '强', ccBlue: '强', wb: '日光 R+2 B-4', hi: '-1', sh: '+1', color: '+2', sharp: '0', nr: '-4' }
  },
  {
    id: 'velvia',
    code: 'V',
    name: 'Velvia / 鲜艳',
    badgeColor: '#8B5CF6',
    desc: '超高饱和风光反转片，适合晚霞海边大场景逆光人像剪影。',
    cssFilter: 'contrast(1.18) saturate(1.38)',
    recipe: { dr: 'DR200', grain: '关', ccFx: '强', ccBlue: '强', wb: '日光 R+1 B-2', hi: '-1', sh: '+0.5', color: '0', sharp: '+1', nr: '-2' }
  },
  {
    id: 'eterna',
    code: 'E',
    name: 'ETERNA / 影院',
    badgeColor: '#14B8A6',
    desc: '超宽动态范围与克制柔和暗部，阴雨天撑伞拍电影叙事感绝佳。',
    cssFilter: 'contrast(0.90) saturate(0.76) brightness(1.03)',
    recipe: { dr: 'DR400', grain: '弱·小', ccFx: '弱', ccBlue: '强', wb: '自动 R-1 B-2', hi: '-2', sh: '-1', color: '+2', sharp: '-2', nr: '-4' }
  },
  {
    id: 'pro_neg_std',
    code: 'NS',
    name: 'PRO Neg. Std 棚拍负片',
    badgeColor: '#A855F7',
    desc: '极柔和对比度，正午硬光下也能救回面部生硬阴影。',
    cssFilter: 'contrast(0.93) saturate(0.90) brightness(1.04)',
    recipe: { dr: 'DR400', grain: '弱·小', ccFx: '弱', ccBlue: '关', wb: '自动 R+1 B-1', hi: '-1.5', sh: '-1.5', color: '+1', sharp: '-1', nr: '-3' }
  },
  {
    id: 'acros',
    code: 'AC',
    name: 'ACROS+R 黑白颗粒',
    badgeColor: '#E2E8F0',
    desc: '富士传奇银盐黑白层次+红滤镜提亮肤色，光影窗边侧影神级搭配。',
    cssFilter: 'grayscale(1) contrast(1.24) brightness(1.03)',
    recipe: { dr: 'DR200', grain: '强·小', ccFx: '关', ccBlue: '关', wb: '自动', hi: '+1', sh: '+2', color: '黑白+R滤镜', sharp: '+1', nr: '-4' }
  }
];
