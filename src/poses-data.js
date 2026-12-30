/**
 * XT5-Pose-Plugin — 64 Portrait Pose Wireframe Library & Hidden-Line Vector Renderer
 * Native 3:2 Aspect Ratio (900 x 600 viewBox) tailored for FUJIFILM X-T5 (APS-C).
 * Categories: 半身 (16) · 全身 (16) · 街拍 (16) · 双人 (16) = 64 Poses
 */

export const POSE_CATEGORIES = [
  { id: 'half', zh: '半身', en: 'HALF-BODY', subtitle: '半身人像 · KOMA POSE' },
  { id: 'full', zh: '全身', en: 'FULL-BODY', subtitle: '全身构图 · KOMA POSE' },
  { id: 'street', zh: '街拍', en: 'STREET SNAP', subtitle: '松弛街拍 · KOMA POSE' },
  { id: 'duo', zh: '双人', en: 'COUPLE & DUO', subtitle: '双人互动 · KOMA POSE' },
];

export const POSES = [
  // ==================== 1. 半身 (01 - 16) ====================
  {
    id: 1, cat: 'half', idx: 1, zh: '咖啡托腮', en: 'CAFE GAZE',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.0', comp: '三分偏左', film: 'CLASSIC Neg.',
    score: 96, af: [0.43, 0.36],
    tip: '手肘撑在桌面形成三角支撑，肩膀微沉下巴更松弛；视线落在镜头侧上方，留出杯口与桌面呼吸感。',
    scene: {
      crop: 'half', props: ['table', 'coffeeLeft'],
      p1: { x: 410, y: 215, s: 1.05, hair: 'bob', tilt: -7, turn: 0.1, outfit: 'knit',
            la: [[-48, 86], [-72, 225], [-18, 92], 'cheekL'],
            ra: [[52, 88], [76, 222], [-8, 226], 'tableRest'] }
    }
  },
  {
    id: 2, cat: 'half', idx: 2, zh: '回眸浅笑', en: 'BACK GLANCE',
    focal: '56mm', lens: 'XF 56mm f/1.2', aperture: 'f/1.8', comp: '三分偏右', film: 'NOSTALGIC Neg.',
    score: 95, af: [0.57, 0.34],
    tip: '背对镜头侧身45度，听到快门口令再自然转头回看；下巴轻收贴近后肩线，脖颈线条最修长。',
    scene: {
      crop: 'half', props: ['breezeLines'],
      p1: { x: 515, y: 210, s: 1.06, hair: 'longWave', tilt: 5, turn: -0.55, backTurn: true, outfit: 'blazer',
            la: [[-44, 88], [-64, 218], [-42, 315], 'relaxed'],
            ra: [[36, 92], [58, 205], [22, 168], 'collarTouch'] }
    }
  },
  {
    id: 3, cat: 'half', idx: 3, zh: '双手托腮', en: 'CHIN REST',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.0', comp: '中心对称', film: 'ASTIA',
    score: 94, af: [0.50, 0.36],
    tip: '双肘同时落桌向内收拢，手掌虚托脸颊两侧不挤压肉感；机位略高于视线5度最显脸小。',
    scene: {
      crop: 'half', props: ['table', 'dessertRight'],
      p1: { x: 450, y: 222, s: 1.06, hair: 'shoulderLayer', tilt: 2, turn: 0.0, outfit: 'knit',
            la: [[-50, 86], [-66, 232], [-20, 96], 'cheekL'],
            ra: [[50, 86], [66, 232], [20, 96], 'cheekR'] }
    }
  },
  {
    id: 4, cat: 'half', idx: 4, zh: '窗边侧影', en: 'WINDOW SIDE',
    focal: '56mm', lens: 'XF 56mm f/1.2', aperture: 'f/1.6', comp: '三分偏右', film: 'CLASSIC CHROME',
    score: 93, af: [0.58, 0.35],
    tip: '人物靠近窗框利用侧逆光勾勒鼻梁与发丝轮廓；测光点对准亮部脸颊压暗背景更有胶片电影感。',
    scene: {
      crop: 'half', props: ['windowLeft'],
      p1: { x: 540, y: 215, s: 1.05, hair: 'bun', tilt: -4, turn: -0.75, outfit: 'shirt',
            la: [[-38, 88], [-92, 196], [-150, 175], 'sillTouch'],
            ra: [[44, 90], [52, 224], [18, 290], 'relaxed'] }
    }
  },
  {
    id: 5, cat: 'half', idx: 5, zh: '撩发瞬间', en: 'HAIR TUCK',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.0', comp: '三分偏左', film: 'REALA ACE',
    score: 96, af: [0.44, 0.34],
    tip: '迎风时抬起远端手将碎发别到耳后，头向抬手侧微倾；开启X-T5人眼AF-C连拍抓最自然的中间帧。',
    scene: {
      crop: 'half', props: ['horizonSoft'],
      p1: { x: 405, y: 215, s: 1.04, hair: 'longWave', tilt: 8, turn: 0.22, outfit: 'shirt',
            la: [[-50, 86], [-115, 34], [-42, -6], 'earTuck'],
            ra: [[50, 88], [66, 220], [50, 330], 'bagStrap'] }
    }
  },
  {
    id: 6, cat: 'half', idx: 6, zh: '举机挡脸', en: 'FUJI MASK',
    focal: '35mm', lens: 'XF 35mm f/2.0', aperture: 'f/2.8', comp: '中心偏左', film: 'CLASSIC Neg.',
    score: 95, af: [0.48, 0.28],
    tip: '双手端起复古相机遮住鼻尖以下，只露眉眼或偏头露半张脸；镜头反光做视觉中心，社恐也能秒出片。',
    scene: {
      crop: 'half', props: ['cameraAtFace'],
      p1: { x: 435, y: 212, s: 1.05, hair: 'bob', tilt: -5, turn: 0.05, outfit: 'blazer',
            la: [[-52, 88], [-98, 175], [-34, 46], 'camHoldL'],
            ra: [[52, 88], [96, 172], [32, 46], 'camHoldR'] }
    }
  },
  {
    id: 7, cat: 'half', idx: 7, zh: '吧台侧靠', en: 'BAR LEAN',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/2.0', comp: '对角引导', film: 'NOSTALGIC Neg.',
    score: 92, af: [0.60, 0.34],
    tip: '利用吧台纵深线从左下引向人物，单肘斜倚台面身体微倾；23mm带入暖光吊灯氛围感拉满。',
    scene: {
      crop: 'half', props: ['barDiagonal', 'pendantLamp'],
      p1: { x: 545, y: 210, s: 1.0, hair: 'ponytail', tilt: -6, turn: -0.35, outfit: 'knit',
            la: [[-48, 86], [-108, 195], [-68, 205], 'tableRest'],
            ra: [[48, 88], [72, 210], [26, 185], 'cupHold'] }
    }
  },
  {
    id: 8, cat: 'half', idx: 8, zh: '逆光挡阳', en: 'SUN SHIELD',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.2', comp: '三分偏右', film: 'PROVIA',
    score: 94, af: [0.56, 0.36],
    tip: '下午四点斜阳下抬手轻挡额前，让手指投影落在眉骨；微眯双眼仰头感受阳光，切忌手掌死死盖住整张脸。',
    scene: {
      crop: 'half', props: ['sunRaysLeft'],
      p1: { x: 510, y: 220, s: 1.04, hair: 'longWave', tilt: -6, turn: -0.3, outfit: 'shirt',
            la: [[-48, 86], [-118, 18], [-46, -42], 'sunBrow'],
            ra: [[50, 88], [66, 224], [48, 330], 'relaxed'] }
    }
  },
  {
    id: 9, cat: 'half', idx: 9, zh: '低头翻书', en: 'BOOK READ',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.0', comp: '三分偏左', film: 'CLASSIC CHROME',
    score: 91, af: [0.44, 0.35],
    tip: '书本拿在胸前偏下位置避免挡住下巴，机位略高俯拍睫毛弧度；安静不看镜头最有日系文艺叙事感。',
    scene: {
      crop: 'half', props: ['openBook'],
      p1: { x: 410, y: 205, s: 1.03, hair: 'beret', tilt: 9, turn: 0.28, lookDown: true, outfit: 'knit',
            la: [[-48, 86], [-76, 215], [-28, 225], 'bookHoldL'],
            ra: [[48, 86], [84, 212], [42, 220], 'bookHoldR'] }
    }
  },
  {
    id: 10, cat: 'half', idx: 10, zh: '捧杯暖手', en: 'CUP WARM',
    focal: '56mm', lens: 'XF 56mm f/1.2', aperture: 'f/1.8', comp: '中心构图', film: 'ASTIA',
    score: 95, af: [0.50, 0.33],
    tip: '双手合捧马克杯举至下巴下方2厘米，借杯子遮挡双下巴风险；眼神直视镜头温柔微笑，虚化背景杂物。',
    scene: {
      crop: 'half', props: ['mugAtChin', 'table'],
      p1: { x: 450, y: 210, s: 1.06, hair: 'bob', tilt: 4, turn: 0.0, outfit: 'knit',
            la: [[-50, 88], [-74, 225], [-18, 125], 'mugL'],
            ra: [[50, 88], [74, 225], [18, 125], 'mugR'] }
    }
  },
  {
    id: 11, cat: 'half', idx: 11, zh: '趴桌凝视', en: 'TABLE REST',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/1.8', comp: '低视角三分', film: 'NOSTALGIC Neg.',
    score: 96, af: [0.46, 0.44],
    tip: '双臂交叠垫在桌面，侧脸枕在手臂上平视镜头；相机直接贴在桌面边缘齐平高度拍摄，眼神杀绝招。',
    scene: {
      crop: 'half', props: ['tableHigh', 'glassRight'],
      p1: { x: 425, y: 278, s: 1.05, hair: 'longWave', tilt: -14, turn: 0.18, outfit: 'knit',
            la: [[-54, 78], [-115, 138], [25, 136], 'foldArmL'],
            ra: [[52, 82], [112, 136], [-25, 138], 'foldArmR'] }
    }
  },
  {
    id: 12, cat: 'half', idx: 12, zh: '歪头俏皮', en: 'PLAYFUL TILT',
    focal: '23mm', lens: 'XF 23mm f/2.0', aperture: 'f/2.5', comp: '三分偏右', film: 'PROVIA',
    score: 90, af: [0.56, 0.34],
    tip: '一侧肩膀耸起配合歪头，单手在脸侧自然展开或轻触帽檐；23mm稍近距离带来生动的互动临场感。',
    scene: {
      crop: 'half', props: ['sparkles'],
      p1: { x: 505, y: 215, s: 1.04, hair: 'cap', tilt: 11, turn: -0.15, outfit: 'hoodie',
            la: [[-50, 86], [-112, 142], [-66, 38], 'peaceHand'],
            ra: [[50, 84], [74, 215], [56, 320], 'relaxed'] }
    }
  },
  {
    id: 13, cat: 'half', idx: 13, zh: '围巾半遮', en: 'SCARF PEEK',
    focal: '56mm', lens: 'XF 56mm f/1.2', aperture: 'f/1.6', comp: '中心偏右', film: 'CLASSIC Neg.',
    score: 93, af: [0.54, 0.33],
    tip: '秋冬将衣领或围巾拉高半掩下颌，双手轻抓围巾边缘向内缩肩；突出清澈双眼，自带冬日日剧电影感。',
    scene: {
      crop: 'half', props: ['scarfWrap'],
      p1: { x: 485, y: 212, s: 1.06, hair: 'shoulderLayer', tilt: -5, turn: -0.12, outfit: 'trench',
            la: [[-48, 92], [-76, 215], [-26, 118], 'scarfHold'],
            ra: [[48, 92], [76, 215], [24, 122], 'scarfHold'] }
    }
  },
  {
    id: 14, cat: 'half', idx: 14, zh: '胸前挂机', en: 'CHEST CAM',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.2', comp: '三分偏左', film: 'REALA ACE',
    score: 93, af: [0.43, 0.32],
    tip: '把相机挂在胸前双手自然轻扶机身两侧，解决“手不知道往哪放”的最大难题，目光轻松看远方。',
    scene: {
      crop: 'half', props: ['cameraAtChest'],
      p1: { x: 395, y: 205, s: 1.03, hair: 'ponytail', tilt: -3, turn: 0.32, outfit: 'shirt',
            la: [[-50, 88], [-82, 198], [-32, 206], 'chestCamL'],
            ra: [[50, 88], [84, 198], [34, 206], 'chestCamR'] }
    }
  },
  {
    id: 15, cat: 'half', idx: 15, zh: '侧颜仰望', en: 'SKY PROFILE',
    focal: '56mm', lens: 'XF 56mm f/1.2', aperture: 'f/2.0', comp: '视线留白', film: 'PROVIA',
    score: 94, af: [0.38, 0.35],
    tip: '纯侧面站立微仰下巴15度收紧下颌线，面朝方向留出三分之二天空或干净墙面，画面极简通透。',
    scene: {
      crop: 'half', props: ['skyBirds'],
      p1: { x: 335, y: 222, s: 1.05, hair: 'bun', tilt: -11, turn: 0.88, outfit: 'shirt',
            la: [[-34, 92], [-42, 224], [-25, 335], 'relaxed'],
            ra: [[36, 92], [58, 212], [22, 148], 'collarTouch'] }
    }
  },
  {
    id: 16, cat: 'half', idx: 16, zh: '倚门回看', en: 'FRAME PEEK',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.0', comp: '前景框架', film: 'CLASSIC Neg.',
    score: 95, af: [0.55, 0.34],
    tip: '利用店门或走廊柱子作为左前景虚化遮挡三分之一画面，人物从框边探身回看，瞬间增强偷拍故事感。',
    scene: {
      crop: 'half', props: ['doorFrameLeft'],
      p1: { x: 495, y: 212, s: 1.03, hair: 'bob', tilt: -8, turn: -0.25, outfit: 'blazer',
            la: [[-48, 86], [-135, 145], [-195, 115], 'frameTouch'],
            ra: [[48, 90], [64, 225], [48, 330], 'relaxed'] }
    }
  },

  // ==================== 2. 全身 (17 - 32) ====================
  {
    id: 17, cat: 'full', idx: 1, zh: '台阶错落', en: 'STAIR SIT',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.2', comp: '对角延伸', film: 'CLASSIC Neg.',
    score: 97, af: [0.53, 0.25],
    tip: '坐在高一级台阶上，双腿一高一低向画面左下角延伸拉长比例；切忌双脚并拢缩成一团，脚尖贴近底边。',
    scene: {
      crop: 'full', props: ['stairsDiag'],
      p1: { x: 485, y: 145, s: 0.56, hair: 'longWave', tilt: -5, turn: -0.2, outfit: 'shirt', poseType: 'sitStair',
            la: [[-48, 86], [-65, 205], [-30, 275], 'kneeRest'],
            ra: [[50, 86], [92, 195], [118, 285], 'stepProp'],
            legs: 'stairAsym' }
    }
  },
  {
    id: 18, cat: 'full', idx: 2, zh: '栏杆远眺', en: 'RAILING VIEW',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/2.8', comp: '三分偏右', film: 'PROVIA',
    score: 95, af: [0.60, 0.22],
    tip: '侧身轻靠海边或江边栏杆，重心放在后腿、前腿微曲点地；远景留给天际线，脚底留白不超过画面十分之一。',
    scene: {
      crop: 'full', props: ['railingHoriz', 'seaHorizon'],
      p1: { x: 545, y: 130, s: 0.54, hair: 'longWave', tilt: -4, turn: -0.65, outfit: 'dress',
            la: [[-44, 86], [-115, 175], [-185, 195], 'railRest'],
            ra: [[46, 86], [25, 188], [-45, 198], 'railRest'],
            legs: 'crossTap' }
    }
  },
  {
    id: 19, cat: 'full', idx: 3, zh: '墙角斜靠', en: 'WALL LEAN',
    focal: '23mm', lens: 'XF 23mm f/2.0', aperture: 'f/2.8', comp: '三分偏左', film: 'CLASSIC CHROME',
    score: 94, af: [0.38, 0.22],
    tip: '后背轻贴墙面，一只脚屈膝踩墙或交叉前伸打破僵硬直线；机位降至腰部高度平拍，秒出大长腿。',
    scene: {
      crop: 'full', props: ['wallLeft'],
      p1: { x: 345, y: 128, s: 0.55, hair: 'cap', tilt: 5, turn: 0.35, outfit: 'trench',
            la: [[-46, 88], [-72, 200], [-42, 285], 'pocket'],
            ra: [[48, 88], [76, 202], [44, 285], 'pocket'],
            legs: 'wallBend' }
    }
  },
  {
    id: 20, cat: 'full', idx: 4, zh: '交叉迈步', en: 'STRIDE WALK',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.5', comp: '中心动态', film: 'REALA ACE',
    score: 96, af: [0.50, 0.21],
    tip: '让人物沿斜线朝镜头前方自然迈大步，双腿形成倒V字三角形瞬间按快门，衣摆与手臂摆动最显瘦。',
    scene: {
      crop: 'full', props: ['groundGrid'],
      p1: { x: 450, y: 125, s: 0.55, hair: 'ponytail', tilt: -3, turn: 0.15, outfit: 'blazer',
            la: [[-50, 86], [-88, 195], [-115, 285], 'bagHold'],
            ra: [[50, 86], [78, 185], [45, 260], 'swing'],
            legs: 'strideV' }
    }
  },
  {
    id: 21, cat: 'full', idx: 5, zh: '长椅舒展', en: 'BENCH RELAX',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.2', comp: '三分偏右', film: 'NOSTALGIC Neg.',
    score: 95, af: [0.58, 0.26],
    tip: '只坐长椅前三分之一边缘，双臂张开搭在椅背上，双腿向对角侧斜伸；坐满椅子容易显腿短腰塌。',
    scene: {
      crop: 'full', props: ['parkBench'],
      p1: { x: 520, y: 155, s: 0.54, hair: 'shoulderLayer', tilt: -6, turn: -0.2, outfit: 'knit',
            la: [[-52, 84], [-145, 118], [-225, 128], 'benchBack'],
            ra: [[52, 84], [135, 118], [195, 128], 'benchBack'],
            legs: 'sitExtendLeft' }
    }
  },
  {
    id: 22, cat: 'full', idx: 6, zh: '蹲姿互动', en: 'CROUCH PLAY',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.0', comp: '低机位三分', film: 'CLASSIC Neg.',
    score: 93, af: [0.43, 0.34],
    tip: '侧身一脚全踩一脚垫脚尖高低蹲下，伸手逗小猫或轻触路边花草；相机也要蹲低平视切勿站着俯拍。',
    scene: {
      crop: 'full', props: ['catRight', 'groundLine'],
      p1: { x: 375, y: 205, s: 0.58, hair: 'bob', tilt: 8, turn: 0.55, outfit: 'hoodie',
            la: [[-46, 88], [-35, 205], [15, 265], 'kneeRest'],
            ra: [[50, 86], [145, 175], [235, 225], 'reachOut'],
            legs: 'crouchSide' }
    }
  },
  {
    id: 23, cat: 'full', idx: 7, zh: '逆光剪影', en: 'SUNSET STAND',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/4.0', comp: '大留白极简', film: 'Velvia',
    score: 94, af: [0.62, 0.32],
    tip: '把人物放小置于画面右下三分点，上方留出大片晚霞天空；侧身抬手让肢体与躯干分离，剪影轮廓才清晰。',
    scene: {
      crop: 'full', props: ['sunsetCircle', 'seaHorizonLow'],
      p1: { x: 560, y: 195, s: 0.44, hair: 'longWave', tilt: -9, turn: -0.8, outfit: 'dress',
            la: [[-46, 86], [-135, 35], [-185, -35], 'skyReach'],
            ra: [[46, 88], [85, 205], [115, 295], 'skirtHold'],
            legs: 'standGrace' }
    }
  },
  {
    id: 24, cat: 'full', idx: 8, zh: '提裙旋转', en: 'SKIRT SPIN',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.2', comp: '中心构图', film: 'ASTIA',
    score: 92, af: [0.50, 0.21],
    tip: '双手轻捏裙摆两侧原地小幅左右摆转，快门速度设在1/500s以上定格飞扬裙角与发丝，灵动不刻意。',
    scene: {
      crop: 'full', props: ['groundArc'],
      p1: { x: 450, y: 126, s: 0.54, hair: 'longWave', tilt: 6, turn: 0.15, outfit: 'dressWide',
            la: [[-50, 86], [-125, 185], [-175, 275], 'skirtHold'],
            ra: [[50, 86], [125, 180], [178, 268], 'skirtHold'],
            legs: 'spinStep' }
    }
  },
  {
    id: 25, cat: 'full', idx: 9, zh: '抱膝坐地', en: 'KNEE HUG',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.0', comp: '草坪三分', film: 'NOSTALGIC Neg.',
    score: 93, af: [0.46, 0.32],
    tip: '野餐垫或草地上侧坐屈膝，双臂环抱膝盖下巴轻搁在膝头；侧45度拍摄避开正面露脚底，松弛又文艺。',
    scene: {
      crop: 'full', props: ['lawnMat'],
      p1: { x: 420, y: 195, s: 0.60, hair: 'shoulderLayer', tilt: 6, turn: 0.25, outfit: 'knit',
            la: [[-46, 86], [28, 175], [95, 155], 'hugKnee'],
            ra: [[48, 86], [115, 165], [55, 175], 'hugKnee'],
            legs: 'hugSit' }
    }
  },
  {
    id: 26, cat: 'full', idx: 10, zh: '单脚点地', en: 'TOE TAP',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/2.5', comp: '三分偏左', film: 'PROVIA',
    score: 94, af: [0.42, 0.21],
    tip: '正面站立时重心落在一只脚，另一只脚向斜前方伸出脚尖轻点地面；利用X-T5翻折屏腰平取景拉长小腿。',
    scene: {
      crop: 'full', props: ['groundLine'],
      p1: { x: 380, y: 124, s: 0.55, hair: 'bob', tilt: -5, turn: 0.1, outfit: 'blazer',
            la: [[-50, 86], [-95, 175], [-52, 245], 'hipRest'],
            ra: [[50, 86], [85, 195], [105, 290], 'bagHold'],
            legs: 'frontToeTap' }
    }
  },
  {
    id: 27, cat: 'full', idx: 11, zh: '插兜酷飒', en: 'POCKET COOL',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/2.8', comp: '中心低机位', film: 'CLASSIC CHROME',
    score: 93, af: [0.50, 0.20],
    tip: '风衣或阔腿裤双手插兜，双脚微分开与肩同宽，身体略向后仰；镜头放低仰拍5度，气场瞬间一米八。',
    scene: {
      crop: 'full', props: ['archBg'],
      p1: { x: 450, y: 118, s: 0.56, hair: 'bun', tilt: -4, turn: -0.15, outfit: 'trench',
            la: [[-50, 86], [-85, 185], [-46, 268], 'pocket'],
            ra: [[50, 86], [85, 185], [46, 268], 'pocket'],
            legs: 'wideAStance' }
    }
  },
  {
    id: 28, cat: 'full', idx: 12, zh: '背影回望', en: 'WALK AWAY',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.2', comp: '纵深引导线', film: 'CLASSIC Neg.',
    score: 96, af: [0.50, 0.22],
    tip: '顺着林荫道或走廊背向镜头往前走三步，不停脚直接向后侧转头看镜头；画面既有纵深空间又有眼神互动。',
    scene: {
      crop: 'full', props: ['alleyLines'],
      p1: { x: 455, y: 130, s: 0.54, hair: 'longWave', tilt: 5, turn: -0.55, backTurn: true, outfit: 'trench',
            la: [[-48, 86], [-72, 195], [-88, 295], 'swing'],
            ra: [[46, 86], [78, 190], [95, 275], 'bagHold'],
            legs: 'walkBackStep' }
    }
  },
  {
    id: 29, cat: 'full', idx: 13, zh: '树下乘凉', en: 'TREE SHADE',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.0', comp: '三分偏右', film: 'REALA ACE',
    score: 92, af: [0.58, 0.23],
    tip: '利用树干与垂落枝叶做左侧与顶部天然画框，人物站立在树荫斑驳光影交界处，双手背在身后微仰头。',
    scene: {
      crop: 'full', props: ['treeLeft'],
      p1: { x: 525, y: 132, s: 0.54, hair: 'ponytail', tilt: -7, turn: -0.25, outfit: 'dress',
            la: [[-46, 88], [-32, 195], [-10, 255], 'behindBack'],
            ra: [[46, 88], [32, 195], [10, 255], 'behindBack'],
            legs: 'crossTap' }
    }
  },
  {
    id: 30, cat: 'full', idx: 14, zh: '低机位仰拍', en: 'SKY HERO',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/4.0', comp: '对角天空背景', film: 'PROVIA',
    score: 95, af: [0.48, 0.24],
    tip: '翻开X-T5低角度翻折屏贴近膝盖高度仰拍，以纯净蓝天建筑为背景彻底避开杂乱人群，但提醒模特收下巴！',
    scene: {
      crop: 'full', props: ['buildingSky'],
      p1: { x: 440, y: 132, s: 0.55, hair: 'cap', tilt: 6, turn: 0.2, lookDown: true, outfit: 'hoodie',
            la: [[-50, 86], [-95, 165], [-55, 55], 'capTouch'],
            ra: [[50, 86], [76, 198], [48, 275], 'pocket'],
            legs: 'strideV' }
    }
  },
  {
    id: 31, cat: 'full', idx: 15, zh: '扶帽迎风', en: 'WIND HAT',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.5', comp: '三分留白', film: 'NOSTALGIC Neg.',
    score: 95, af: [0.40, 0.22],
    tip: '草帽或宽檐帽是最强旅行道具，单手轻按帽檐迎风侧身站立，风吹裙摆方向留在画面右侧三分之二。',
    scene: {
      crop: 'full', props: ['sunHat', 'seaHorizon'],
      p1: { x: 365, y: 130, s: 0.54, hair: 'longWave', tilt: -5, turn: 0.45, outfit: 'dressWide',
            la: [[-48, 86], [-98, 22], [-32, -48], 'hatHold'],
            ra: [[48, 88], [88, 195], [130, 275], 'skirtHold'],
            legs: 'standGrace' }
    }
  },
  {
    id: 32, cat: 'full', idx: 16, zh: '高脚凳坐姿', en: 'STOOL PERCH',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.2', comp: '三分偏左', film: 'CLASSIC CHROME',
    score: 94, af: [0.44, 0.21],
    tip: '高脚凳上黄金法则是“一脚踩踏板、一脚自然下垂点地”，上下错落形成修长折线，上身挺拔微向前倾。',
    scene: {
      crop: 'full', props: ['highStool'],
      p1: { x: 400, y: 122, s: 0.54, hair: 'bob', tilt: -4, turn: 0.2, outfit: 'blazer',
            la: [[-48, 86], [-65, 195], [-25, 255], 'kneeRest'],
            ra: [[48, 86], [78, 192], [55, 245], 'stoolEdge'],
            legs: 'stoolOneUp' }
    }
  },

  // ==================== 3. 街拍 (33 - 48) ====================
  {
    id: 33, cat: 'street', idx: 1, zh: '斑马线抓拍', en: 'CROSSWALK',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.8', comp: '运动留白', film: 'CLASSIC Neg.',
    score: 97, af: [0.40, 0.24],
    tip: '绿灯过马路时摄影师在侧面同步横移跟拍，人物行进前方留出更多空间，抓拍迈步摆臂不看镜头的松弛瞬间。',
    scene: {
      crop: 'full', props: ['zebraLines'],
      p1: { x: 355, y: 132, s: 0.54, hair: 'longWave', tilt: -2, turn: 0.65, outfit: 'trench',
            la: [[-44, 86], [-95, 185], [-135, 265], 'swingBack'],
            ra: [[44, 86], [92, 178], [135, 225], 'coffeeWalk'],
            legs: 'sideStride' }
    }
  },
  {
    id: 34, cat: 'street', idx: 2, zh: '街角转身', en: 'CORNER TURN',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/2.5', comp: '建筑二分', film: 'CLASSIC CHROME',
    score: 95, af: [0.54, 0.26],
    tip: '利用街角墙面把画面一分为二（一侧建筑一侧街道纵深），人物刚绕过转角回头偶遇镜头，生活气息极强。',
    scene: {
      crop: 'full', props: ['streetCorner'],
      p1: { x: 490, y: 145, s: 0.54, hair: 'bob', tilt: 5, turn: -0.35, outfit: 'blazer',
            la: [[-48, 86], [-85, 190], [-105, 275], 'bagHold'],
            ra: [[48, 86], [72, 182], [35, 155], 'collarTouch'],
            legs: 'strideV' }
    }
  },
  {
    id: 35, cat: 'street', idx: 3, zh: '书店选物', en: 'SHOP BROWSE',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.0', comp: '前景货架', film: 'NOSTALGIC Neg.',
    score: 94, af: [0.56, 0.30],
    tip: '在杂货铺、唱片店或便利店货架旁侧身伸手挑选物品，利用前排货架做虚化前景，富士经典负片直出神图。',
    scene: {
      crop: 'threequarter', props: ['shelvesRight'],
      p1: { x: 475, y: 175, s: 0.74, hair: 'bun', tilt: -6, turn: 0.65, outfit: 'knit',
            la: [[-44, 88], [-38, 205], [-18, 290], 'bagStrap'],
            ra: [[46, 86], [135, 125], [225, 85], 'shelfPick'],
            legs: 'standSide' }
    }
  },
  {
    id: 36, cat: 'street', idx: 4, zh: '天桥俯拍', en: 'OVERPASS',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.2', comp: '高机位对角', film: 'CLASSIC Neg.',
    score: 93, af: [0.46, 0.32],
    tip: '摄影师站在天桥高几级台阶向下俯拍，栏杆呈对角线切过画面，人物抬头望向镜头，干净避开远处杂景。',
    scene: {
      crop: 'threequarter', props: ['bridgeRailDiag'],
      p1: { x: 425, y: 185, s: 0.76, hair: 'ponytail', tilt: -8, turn: 0.2, outfit: 'hoodie',
            la: [[-48, 86], [-115, 175], [-165, 225], 'railRest'],
            ra: [[48, 86], [95, 195], [135, 265], 'railRest'],
            legs: 'standSide' }
    }
  },
  {
    id: 37, cat: 'street', idx: 5, zh: '橱窗倒影', en: 'GLASS REFLECT',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.0', comp: '双重镜像', film: 'CLASSIC CHROME',
    score: 95, af: [0.62, 0.32],
    tip: '贴近咖啡馆玻璃窗45度斜拍，让右侧实像与左侧玻璃倒影同时入画；稍微欠曝-0.7EV能让玻璃反光更有层次。',
    scene: {
      crop: 'half', props: ['windowReflectLeft'],
      p1: { x: 565, y: 205, s: 0.98, hair: 'longWave', tilt: -4, turn: -0.65, outfit: 'blazer',
            la: [[-42, 88], [-88, 198], [-135, 215], 'glassTouch'],
            ra: [[46, 90], [58, 225], [38, 325], 'relaxed'] }
    }
  },
  {
    id: 38, cat: 'street', idx: 6, zh: '耳机漫步', en: 'MUSIC WALK',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.2', comp: '三分偏左', film: 'REALA ACE',
    score: 94, af: [0.43, 0.31],
    tip: '头戴复古银色耳机边走边单手轻扶耳罩，微微低头沉浸在音乐里；七分身景别（膝盖以上）最有日杂街拍味。',
    scene: {
      crop: 'threequarter', props: ['headphones', 'streetBg'],
      p1: { x: 395, y: 175, s: 0.75, hair: 'shoulderLayer', tilt: 7, turn: 0.3, lookDown: true, outfit: 'hoodie',
            la: [[-50, 86], [-115, 72], [-56, -8], 'earphoneHold'],
            ra: [[50, 86], [76, 198], [46, 275], 'pocket'],
            legs: 'strideV' }
    }
  },
  {
    id: 39, cat: 'street', idx: 7, zh: '站牌等车', en: 'BUS STOP',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/2.8', comp: '垂直引导线', film: 'CLASSIC Neg.',
    score: 93, af: [0.56, 0.24],
    tip: '站在公交站牌或复古路灯旁，侧头看向来车方向；利用站牌垂直线条稳住画面结构，横画幅叙事感十足。',
    scene: {
      crop: 'full', props: ['busStopSign'],
      p1: { x: 510, y: 132, s: 0.54, hair: 'bob', tilt: -3, turn: -0.6, outfit: 'trench',
            la: [[-46, 88], [-68, 195], [-38, 225], 'phoneLook'],
            ra: [[48, 88], [72, 200], [88, 290], 'bagHold'],
            legs: 'standGrace' }
    }
  },
  {
    id: 40, cat: 'street', idx: 8, zh: '撑伞回眸', en: 'CLEAR UMBRELLA',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.0', comp: '三分居中偏右', film: 'ETERNA',
    score: 96, af: [0.53, 0.31],
    tip: '阴雨天一定要买一把透明长柄伞！伞骨既不挡脸部光线又能做天然头顶画框，肩扛伞柄回眸一眼封神。',
    scene: {
      crop: 'threequarter', props: ['umbrellaDome'],
      p1: { x: 480, y: 185, s: 0.74, hair: 'longWave', tilt: -5, turn: -0.35, outfit: 'trench',
            la: [[-46, 88], [-25, 175], [15, 118], 'umbrellaHold'],
            ra: [[48, 88], [62, 185], [18, 132], 'umbrellaHold'],
            legs: 'standSide' }
    }
  },
  {
    id: 41, cat: 'street', idx: 9, zh: '单车停靠', en: 'BIKE PAUSE',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/2.5', comp: '水平三分', film: 'PROVIA',
    score: 94, af: [0.48, 0.25],
    tip: '双手扶车把单腿撑地侧靠在单车旁，车轮线条填充下半部分画面，彻底告别全身照下半身空洞乏味。',
    scene: {
      crop: 'full', props: ['bicycle'],
      p1: { x: 435, y: 135, s: 0.54, hair: 'ponytail', tilt: -4, turn: 0.25, outfit: 'shirt',
            la: [[-48, 86], [-95, 175], [-135, 228], 'bikeBar'],
            ra: [[48, 86], [105, 172], [148, 225], 'bikeBar'],
            legs: 'crossTap' }
    }
  },
  {
    id: 42, cat: 'street', idx: 10, zh: '拾级而上', en: 'STEP UP',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.5', comp: '仰视纵深', film: 'CLASSIC CHROME',
    score: 92, af: [0.50, 0.24],
    tip: '地铁口或老街石阶上，摄影师在下方仰拍人物往上走并回头看下的瞬间，阶梯横线层层递进极有张力。',
    scene: {
      crop: 'full', props: ['stepsHoriz'],
      p1: { x: 455, y: 128, s: 0.52, hair: 'longWave', tilt: 7, turn: -0.45, backTurn: true, outfit: 'blazer',
            la: [[-46, 86], [-95, 175], [-145, 215], 'railRest'],
            ra: [[46, 86], [78, 192], [95, 275], 'bagHold'],
            legs: 'walkBackStep' }
    }
  },
  {
    id: 43, cat: 'street', idx: 11, zh: '霓虹夜市', en: 'NEON NIGHT',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/1.4', comp: '光斑散景', film: 'CLASSIC Neg.',
    score: 96, af: [0.44, 0.33],
    tip: '夜晚让人物站在发光招牌侧前方借橱窗光补亮面部，全开f/1.4光圈将远处车灯虚化成五彩光斑，X-T5防抖稳拍。',
    scene: {
      crop: 'half', props: ['bokehCircles'],
      p1: { x: 405, y: 208, s: 1.04, hair: 'longWave', tilt: -6, turn: 0.25, outfit: 'blazer',
            la: [[-50, 88], [-78, 212], [-25, 165], 'collarTouch'],
            ra: [[50, 88], [82, 215], [60, 325], 'relaxed'] }
    }
  },
  {
    id: 44, cat: 'street', idx: 12, zh: '街头互拍', en: 'STREET SNAP',
    focal: '35mm', lens: 'XF 35mm f/2.0', aperture: 'f/2.8', comp: '中心对焦', film: 'REALA ACE',
    score: 94, af: [0.50, 0.31],
    tip: '手里拿一台小相机或拍立得半蹲/前倾对准摄影师互拍，动作张力自然拉满，表情也会立刻放松有互动感。',
    scene: {
      crop: 'threequarter', props: ['cameraAtFaceThreeQ'],
      p1: { x: 450, y: 182, s: 0.76, hair: 'cap', tilt: -8, turn: 0.05, outfit: 'hoodie',
            la: [[-50, 86], [-102, 165], [-34, 44], 'camHoldL'],
            ra: [[50, 86], [102, 165], [34, 44], 'camHoldR'],
            legs: 'wideAStance' }
    }
  },
  {
    id: 45, cat: 'street', idx: 13, zh: '冰咖随行', en: 'ICED COFFEE',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.2', comp: '三分偏右', film: 'CLASSIC Neg.',
    score: 95, af: [0.56, 0.31],
    tip: '外带冰美式是最百搭的街拍救手道具！一手插兜一手举吸管杯靠近嘴边边走边看侧面，慵懒松弛感拉满。',
    scene: {
      crop: 'threequarter', props: ['icedCupStraw', 'streetBg'],
      p1: { x: 505, y: 176, s: 0.75, hair: 'shoulderLayer', tilt: -4, turn: -0.22, outfit: 'blazer',
            la: [[-48, 86], [-92, 178], [-32, 92], 'strawSip'],
            ra: [[50, 86], [78, 198], [46, 272], 'pocket'],
            legs: 'strideV' }
    }
  },
  {
    id: 46, cat: 'street', idx: 14, zh: '推门而出', en: 'CAFE EXIT',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/2.8', comp: '门框构图', film: 'NOSTALGIC Neg.',
    score: 94, af: [0.48, 0.25],
    tip: '摄影师先出门等在街对面或门侧，抓拍女友单手推开木门迈出第一步抬头找你的瞬间，表情100%真实自然。',
    scene: {
      crop: 'full', props: ['cafeDoorFrame'],
      p1: { x: 440, y: 136, s: 0.54, hair: 'bob', tilt: -3, turn: 0.2, outfit: 'trench',
            la: [[-48, 86], [-128, 148], [-195, 165], 'doorPush'],
            ra: [[48, 86], [78, 195], [98, 285], 'bagHold'],
            legs: 'strideV' }
    }
  },
  {
    id: 47, cat: 'street', idx: 15, zh: '风吹回眸', en: 'BREEZE WALK',
    focal: '56mm', lens: 'XF 56mm f/1.2', aperture: 'f/1.8', comp: '长焦压缩', film: 'ASTIA',
    score: 95, af: [0.45, 0.32],
    tip: '用56mm中长焦站在十米外压缩街道车流背景，喊名字抓拍风吹起发丝、单手轻按胸口衣领的温柔瞬间。',
    scene: {
      crop: 'half', props: ['breezeLines', 'bokehCircles'],
      p1: { x: 415, y: 206, s: 1.02, hair: 'longWave', tilt: 6, turn: 0.25, outfit: 'trench',
            la: [[-48, 88], [-74, 210], [-12, 162], 'collarTouch'],
            ra: [[50, 88], [86, 215], [115, 315], 'swing'] }
    }
  },
  {
    id: 48, cat: 'street', idx: 16, zh: '路牌仰看', en: 'STREET SIGN',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/3.2', comp: '上下呼应', film: 'PROVIA',
    score: 93, af: [0.58, 0.36],
    tip: '遇到好看的异国风路牌或地名牌，让人物站在右下角抬头指向或仰望左上角的路牌，形成完美的斜向视觉动线。',
    scene: {
      crop: 'threequarter', props: ['streetSignTopLeft'],
      p1: { x: 540, y: 210, s: 0.72, hair: 'cap', tilt: -12, turn: -0.55, outfit: 'shirt',
            la: [[-46, 86], [-135, 25], [-215, -55], 'pointUp'],
            ra: [[48, 88], [66, 200], [45, 285], 'pocket'],
            legs: 'standSide' }
    }
  },

  // ==================== 4. 双人 (49 - 64) ====================
  {
    id: 49, cat: 'duo', idx: 1, zh: '并肩靠头', en: 'SHOULDER REST',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.5', comp: '中心亲密', film: 'NOSTALGIC Neg.',
    score: 97, af: [0.55, 0.36],
    tip: '双人半身照忌讳两人肩膀齐平像证件照！女生头微倾轻靠男生肩膀形成高低错落三角形，光圈缩到f/2.5保两人清晰。',
    scene: {
      crop: 'half', props: ['horizonSoft'],
      p2: { x: 375, y: 192, s: 1.04, hair: 'shortMale', tilt: 4, turn: 0.12, outfit: 'shirt',
            la: [[-54, 88], [-78, 225], [-58, 335], 'relaxed'],
            ra: [[54, 88], [135, 165], [195, 215], 'aroundShoulder'] },
      p1: { x: 515, y: 228, s: 0.98, hair: 'longWave', tilt: -11, turn: -0.15, outfit: 'knit',
            la: [[-48, 86], [-85, 205], [-38, 185], 'lapelHold'],
            ra: [[48, 88], [68, 222], [48, 330], 'relaxed'] }
    }
  },
  {
    id: 50, cat: 'duo', idx: 2, zh: '牵手回望', en: 'LEAD ME ON',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/2.2', comp: '第一视角前景', film: 'CLASSIC Neg.',
    score: 96, af: [0.50, 0.28],
    tip: '经典女友视角！男生单手拿X-T5取景，另一只手伸进画面底部牵住前方回眸的女友，23mm广角纵深感无敌。',
    scene: {
      crop: 'threequarter', props: ['povHandForeground'],
      p1: { x: 465, y: 168, s: 0.72, hair: 'longWave', tilt: 5, turn: -0.45, backTurn: true, outfit: 'dress',
            la: [[-48, 88], [-115, 215], [-175, 345], 'reachBack'],
            ra: [[46, 86], [85, 185], [115, 265], 'swing'],
            legs: 'walkBackStep' }
    }
  },
  {
    id: 51, cat: 'duo', idx: 3, zh: '对视大笑', en: 'EYE LAUGH',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.8', comp: '对称互动', film: 'ASTIA',
    score: 96, af: [0.56, 0.34],
    tip: '面对镜头尴尬时，直接让两人转过身面对面互相看对方三秒——憋不住笑出来的瞬间连拍，比看镜头自然十倍！',
    scene: {
      crop: 'half', props: ['sparkles'],
      p2: { x: 345, y: 196, s: 1.03, hair: 'shortMale', tilt: 6, turn: 0.75, outfit: 'blazer',
            la: [[-48, 88], [-64, 222], [-44, 325], 'relaxed'],
            ra: [[50, 88], [115, 198], [175, 185], 'waistHold'] },
      p1: { x: 545, y: 222, s: 0.98, hair: 'bob', tilt: -8, turn: -0.75, outfit: 'knit',
            la: [[-48, 86], [-98, 178], [-55, 105], 'laughCover'],
            ra: [[46, 88], [62, 220], [45, 325], 'relaxed'] }
    }
  },
  {
    id: 52, cat: 'duo', idx: 4, zh: '背靠背立', en: 'BACK TO BACK',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.8', comp: '中心平衡', film: 'CLASSIC CHROME',
    score: 93, af: [0.55, 0.33],
    tip: '两人背靠背微微互借重心，一人环抱双臂看远方、一人侧头看镜头，既有默契连接又充满日杂时尚感。',
    scene: {
      crop: 'threequarter', props: ['streetBg'],
      p2: { x: 392, y: 162, s: 0.76, hair: 'shortMale', tilt: -4, turn: -0.65, outfit: 'trench',
            la: [[-48, 88], [-88, 182], [-22, 185], 'foldArmL'],
            ra: [[44, 88], [18, 185], [-45, 182], 'foldArmR'],
            legs: 'standSide' },
      p1: { x: 512, y: 185, s: 0.73, hair: 'ponytail', tilt: 5, turn: 0.35, outfit: 'blazer',
            la: [[-44, 88], [-25, 195], [-10, 275], 'relaxed'],
            ra: [[48, 86], [86, 175], [42, 95], 'peaceHand'],
            legs: 'crossTap' }
    }
  },
  {
    id: 53, cat: 'duo', idx: 5, zh: '拍她瞬间', en: 'SHOOT HER',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.0', comp: '前景虚实叙事', film: 'CLASSIC Neg.',
    score: 95, af: [0.64, 0.32],
    tip: '左前景虚化入画举相机的男生背侧影，焦点实落在右后方对镜头微笑的女生身上，一张照片讲完约会故事。',
    scene: {
      crop: 'half', props: ['horizonSoft'],
      p2: { x: 255, y: 205, s: 1.12, hair: 'shortMale', tilt: 3, turn: 0.8, backTurn: true, outfit: 'hoodie',
            la: [[-42, 88], [35, 155], [75, 55], 'camHoldR'],
            ra: [[48, 86], [118, 145], [95, 48], 'camHoldR'] },
      p1: { x: 585, y: 215, s: 0.88, hair: 'longWave', tilt: -6, turn: -0.25, outfit: 'dress',
            la: [[-48, 86], [-95, 165], [-48, 52], 'peaceHand'],
            ra: [[48, 88], [68, 212], [52, 315], 'relaxed'] }
    }
  },
  {
    id: 54, cat: 'duo', idx: 6, zh: '台阶高低坐', en: 'DUO STAIRS',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/2.8', comp: '斜对角层次', film: 'REALA ACE',
    score: 94, af: [0.54, 0.30],
    tip: '利用台阶一前一后错开两级坐下，高处的人手搭低处肩膀，双腿统一朝斜向舒展，构图紧凑又显腿长。',
    scene: {
      crop: 'full', props: ['stairsDiag'],
      p2: { x: 525, y: 122, s: 0.54, hair: 'shortMale', tilt: 4, turn: -0.2, outfit: 'shirt',
            la: [[-50, 86], [-115, 165], [-165, 215], 'kneeRest'],
            ra: [[50, 86], [88, 195], [112, 275], 'stepProp'],
            legs: 'stairAsym' },
      p1: { x: 405, y: 185, s: 0.53, hair: 'bob', tilt: -5, turn: 0.15, outfit: 'knit',
            la: [[-48, 86], [-68, 195], [-32, 255], 'kneeRest'],
            ra: [[48, 86], [82, 185], [35, 115], 'cheekR'],
            legs: 'stairAsym' }
    }
  },
  {
    id: 55, cat: 'duo', idx: 7, zh: '额头相抵', en: 'FOREHEADS',
    focal: '56mm', lens: 'XF 56mm f/1.2', aperture: 'f/2.0', comp: '特写逆光', film: 'NOSTALGIC Neg.',
    score: 96, af: [0.52, 0.36],
    tip: '夕阳逆光下两人闭眼额头轻触、鼻尖微错开不挤变形；56mm特写裁到胸口以上，金色发丝边缘光极度浪漫。',
    scene: {
      crop: 'half', props: ['sunRaysLeft'],
      p2: { x: 378, y: 202, s: 1.06, hair: 'shortMale', tilt: 12, turn: 0.85, outfit: 'shirt',
            la: [[-46, 90], [-58, 225], [-38, 330], 'relaxed'],
            ra: [[48, 88], [115, 195], [168, 145], 'cheekHold'] },
      p1: { x: 522, y: 226, s: 1.02, hair: 'longWave', tilt: -12, turn: -0.85, outfit: 'dress',
            la: [[-46, 88], [-98, 195], [-135, 168], 'lapelHold'],
            ra: [[44, 90], [56, 225], [38, 330], 'relaxed'] }
    }
  },
  {
    id: 56, cat: 'duo', idx: 8, zh: '共撑一伞', en: 'ONE UMBRELLA',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.5', comp: '伞顶框景', film: 'ETERNA',
    score: 95, af: [0.53, 0.33],
    tip: '一把伞天然把两人距离拉近！男生持伞微向女生一侧倾斜，两人并肩慢走或相视一笑，电影感拉满。',
    scene: {
      crop: 'threequarter', props: ['umbrellaDomeCenter'],
      p2: { x: 392, y: 175, s: 0.75, hair: 'shortMale', tilt: 4, turn: 0.35, outfit: 'trench',
            la: [[-50, 88], [-72, 198], [-48, 275], 'pocket'],
            ra: [[50, 86], [76, 175], [75, 108], 'umbrellaHold'],
            legs: 'strideV' },
      p1: { x: 515, y: 196, s: 0.72, hair: 'shoulderLayer', tilt: -5, turn: -0.3, outfit: 'blazer',
            la: [[-48, 86], [-78, 172], [-72, 145], 'armLink'],
            ra: [[48, 88], [76, 195], [95, 275], 'bagHold'],
            legs: 'strideV' }
    }
  },
  {
    id: 57, cat: 'duo', idx: 9, zh: '环抱侧影', en: 'WARM HUG',
    focal: '56mm', lens: 'XF 56mm f/1.2', aperture: 'f/2.2', comp: '三分留白', film: 'CLASSIC Neg.',
    score: 95, af: [0.46, 0.35],
    tip: '从后方轻拥女友肩膀，两人同时望向同一侧风景（海面或落日），在视线朝向留出三分之一空间最耐看。',
    scene: {
      crop: 'half', props: ['seaHorizon'],
      p2: { x: 365, y: 195, s: 1.05, hair: 'shortMale', tilt: 6, turn: 0.65, outfit: 'knit',
            la: [[-46, 88], [45, 185], [145, 195], 'hugFront'],
            ra: [[48, 88], [135, 182], [175, 195], 'hugFront'] },
      p1: { x: 455, y: 228, s: 0.99, hair: 'longWave', tilt: -4, turn: 0.65, outfit: 'shirt',
            la: [[-44, 88], [-15, 195], [65, 192], 'handOver'],
            ra: [[46, 88], [75, 195], [95, 192], 'handOver'] }
    }
  },
  {
    id: 58, cat: 'duo', idx: 10, zh: '前后景虚实', en: 'DEPTH DUO',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/1.8', comp: '对角纵深', film: 'CLASSIC CHROME',
    score: 94, af: [0.36, 0.34],
    tip: '一人站在镜头前1.5米偏左实焦，另一人站在后方3米偏右虚化互动；打破呆板平铺，画面瞬间有电影空间层次。',
    scene: {
      crop: 'half', props: ['streetBg'],
      p2: { x: 615, y: 215, s: 0.72, hair: 'shortMale', tilt: -5, turn: -0.35, outfit: 'hoodie',
            la: [[-50, 86], [-105, 145], [-65, 42], 'peaceHand'],
            ra: [[50, 86], [76, 198], [48, 275], 'pocket'] },
      p1: { x: 325, y: 210, s: 1.06, hair: 'bob', tilt: -6, turn: 0.2, outfit: 'blazer',
            la: [[-50, 88], [-74, 218], [-52, 325], 'relaxed'],
            ra: [[50, 86], [92, 185], [32, 105], 'cheekR'] }
    }
  },
  {
    id: 59, cat: 'duo', idx: 11, zh: '分享耳机', en: 'SHARE MUSIC',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.5', comp: '长椅居中', film: 'ASTIA',
    score: 94, af: [0.55, 0.36],
    tip: '并排坐在长椅或地铁座位上各戴一只耳机，头部自然向中间微微靠拢低头看手机歌单，校园青春感十足。',
    scene: {
      crop: 'half', props: ['earbudCord'],
      p2: { x: 372, y: 205, s: 1.02, hair: 'shortMale', tilt: 6, turn: 0.22, lookDown: true, outfit: 'hoodie',
            la: [[-50, 88], [-74, 218], [-45, 315], 'relaxed'],
            ra: [[50, 88], [76, 205], [45, 225], 'phoneHold'] },
      p1: { x: 525, y: 222, s: 0.98, hair: 'shoulderLayer', tilt: -7, turn: -0.22, lookDown: true, outfit: 'knit',
            la: [[-48, 86], [-72, 202], [-42, 215], 'phoneTouch'],
            ra: [[48, 86], [92, 175], [38, 88], 'cheekR'] }
    }
  },
  {
    id: 60, cat: 'duo', idx: 12, zh: '散步背影', en: 'STROLL BACK',
    focal: '35mm', lens: 'XF 35mm f/1.4', aperture: 'f/2.8', comp: '纵深远景', film: 'CLASSIC Neg.',
    score: 96, af: [0.52, 0.26],
    tip: '不擅长面对镜头的情侣必拍！手牵手自然往前走，其中一人微微侧头看向另一人即可，背影比正脸更有留白想象力。',
    scene: {
      crop: 'full', props: ['alleyLines'],
      p2: { x: 398, y: 124, s: 0.55, hair: 'shortMale', tilt: 4, turn: 0.55, backTurn: true, outfit: 'trench',
            la: [[-50, 88], [-72, 198], [-48, 275], 'pocket'],
            ra: [[48, 88], [78, 195], [108, 275], 'holdPartner'],
            legs: 'walkBackStep' },
      p1: { x: 512, y: 144, s: 0.52, hair: 'longWave', tilt: -5, turn: -0.45, backTurn: true, outfit: 'dress',
            la: [[-48, 88], [-78, 192], [-108, 265], 'holdPartner'],
            ra: [[48, 88], [82, 192], [105, 275], 'bagHold'],
            legs: 'walkBackStep' }
    }
  },
  {
    id: 61, cat: 'duo', idx: 13, zh: '咖啡对坐', en: 'CAFE DATE',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/2.5', comp: '对称窗景', film: 'NOSTALGIC Neg.',
    score: 95, af: [0.64, 0.36],
    tip: '靠窗小圆桌两人面对面坐，同时托腮或举杯轻碰；从桌侧正横拍把窗景与桌面咖啡一并收入，构图工整高级。',
    scene: {
      crop: 'half', props: ['table', 'twoCupsCenter', 'windowArchBg'],
      p2: { x: 275, y: 205, s: 1.0, hair: 'shortMale', tilt: 4, turn: 0.82, outfit: 'shirt',
            la: [[-44, 88], [-52, 222], [15, 226], 'tableRest'],
            ra: [[48, 86], [115, 195], [135, 158], 'cupToast'] },
      p1: { x: 625, y: 220, s: 0.96, hair: 'bob', tilt: -5, turn: -0.82, outfit: 'knit',
            la: [[-48, 86], [-115, 195], [-135, 158], 'cupToast'],
            ra: [[44, 88], [62, 222], [18, 96], 'cheekR'] }
    }
  },
  {
    id: 62, cat: 'duo', idx: 14, zh: '搞怪比心', en: 'HEART FRAME',
    focal: '23mm', lens: 'XF 23mm f/2.0', aperture: 'f/3.2', comp: '中心对称', film: 'PROVIA',
    score: 92, af: [0.55, 0.34],
    tip: '两人各举起外侧手臂在头顶合拢比出大爱心，身体微向内倾，适合旅行地标打卡或海边蓝天背景，元气满满。',
    scene: {
      crop: 'half', props: ['seaHorizon'],
      p2: { x: 378, y: 215, s: 0.98, hair: 'shortMale', tilt: 6, turn: 0.15, outfit: 'hoodie',
            la: [[-50, 86], [-118, -25], [58, -112], 'overheadHeart'],
            ra: [[48, 88], [95, 185], [145, 215], 'waistHold'] },
      p1: { x: 522, y: 228, s: 0.95, hair: 'ponytail', tilt: -6, turn: -0.15, outfit: 'hoodie',
            la: [[-48, 88], [-92, 185], [-135, 215], 'waistHold'],
            ra: [[50, 86], [118, -25], [-58, -125], 'overheadHeart'] }
    }
  },
  {
    id: 63, cat: 'duo', idx: 15, zh: '栏杆并立', en: 'SEA RAILING',
    focal: '23mm', lens: 'XF 23mm f/1.4', aperture: 'f/3.2', comp: '三分天际线', film: 'REALA ACE',
    score: 94, af: [0.54, 0.25],
    tip: '天桥或海边栏杆前两人双肘支在栏杆上，从侧后方45度拍摄，一人指远方一人侧头听，极具松弛电影感。',
    scene: {
      crop: 'full', props: ['railingHoriz', 'seaHorizon'],
      p2: { x: 395, y: 125, s: 0.54, hair: 'shortMale', tilt: -3, turn: 0.65, outfit: 'shirt',
            la: [[-44, 86], [-25, 185], [35, 195], 'railRest'],
            ra: [[48, 86], [135, 125], [215, 95], 'pointUp'],
            legs: 'standSide' },
      p1: { x: 505, y: 142, s: 0.52, hair: 'longWave', tilt: -5, turn: -0.35, outfit: 'dress',
            la: [[-46, 86], [-85, 182], [-125, 195], 'railRest'],
            ra: [[46, 86], [85, 182], [125, 195], 'railRest'],
            legs: 'crossTap' }
    }
  },
  {
    id: 64, cat: 'duo', idx: 16, zh: '举机同框', en: 'MIRROR DUO',
    focal: '23mm', lens: 'XF 23mm f/2.0', aperture: 'f/2.8', comp: '镜面对镜自拍', film: 'CLASSIC Neg.',
    score: 97, af: [0.56, 0.35],
    tip: '买衣服试衣镜或街边凸面镜前对镜合照！男生站后方端稳X-T5看取景器，女生在前侧微歪头扶镜框，复古感封顶。',
    scene: {
      crop: 'half', props: ['mirrorFrame', 'cameraAtChestDuo'],
      p2: { x: 385, y: 192, s: 1.03, hair: 'shortMale', tilt: -2, turn: 0.08, outfit: 'blazer',
            la: [[-52, 88], [-86, 195], [-28, 178], 'chestCamL'],
            ra: [[52, 88], [86, 195], [28, 178], 'chestCamR'] },
      p1: { x: 535, y: 224, s: 0.98, hair: 'bob', tilt: 8, turn: -0.18, outfit: 'knit',
            la: [[-48, 88], [-76, 195], [-42, 175], 'armLink'],
            ra: [[48, 86], [96, 162], [45, 78], 'peaceHand'] }
    }
  }
];

// ==================== Hidden-Line Vector Portrait SVG Renderer ====================

function n(v) {
  return Math.round(v * 10) / 10;
}

function renderHairAndHead(p, uid) {
  const tilt = p.tilt || 0;
  const turn = p.turn || 0;
  const tx = turn * 14;
  const lookY = p.lookDown ? 7 : 0;
  const hair = p.hair || 'bob';

  let backHair = '';
  let frontHair = '';
  let headMask = '';
  let hatExtra = '';

  // Base head silhouette for mask (occludes collar behind chin)
  headMask += `<ellipse cx="${n(tx * 0.2)}" cy="0" rx="44" ry="52" fill="black"/>`;
  headMask += `<path d="M -18 42 L -20 74 Q 0 84 20 74 L 18 42 Z" fill="black"/>`;

  // Jaw & cheek contour (faceless minimalist magazine aesthetic)
  const jaw = p.backTurn
    ? `M ${n(-34 + tx * 0.2)} 8 C ${n(-34 + tx * 0.3)} 36, ${n(-14 + tx * 0.4)} 50, ${n(tx * 0.5)} 50 C ${n(16 + tx * 0.4)} 50, ${n(34 + tx * 0.3)} 34, ${n(34 + tx * 0.2)} 6`
    : `M ${n(-35 + tx * 0.25)} -4 C ${n(-36 + tx * 0.3)} 26, ${n(-18 + tx * 0.55)} 50, ${n(tx * 0.65)} ${n(52 + lookY * 0.5)} C ${n(18 + tx * 0.55)} 50, ${n(36 + tx * 0.3)} 26, ${n(35 + tx * 0.25)} -4`;

  // Neck & collarbone
  const neck = `M ${n(-15 + tx * 0.15)} 46 C ${n(-15 + tx * 0.1)} 62, -18 72, -22 80 M ${n(15 + tx * 0.15)} 46 C ${n(15 + tx * 0.1)} 62, 18 72, 22 80`;

  if (hair === 'bob') {
    headMask += `<path d="M -54 -6 C -58 -52, -24 -66, 4 -65 C 34 -64, 56 -46, 54 2 C 53 32, 46 54, 34 62 L -36 62 C -48 52, -53 28, -54 -6 Z" fill="black"/>`;
    frontHair = `
      <path d="M -34 58 C -50 48, -55 18, -53 -12 C -51 -48, -24 -66, 4 -65 C 34 -64, 55 -44, 54 -6 C 53 24, 48 48, 33 58"/>
      <path d="M ${n(-6 + tx * 0.3)} -56 C ${n(-24 + tx * 0.3)} -36, ${n(-36 + tx * 0.2)} -12, ${n(-38 + tx * 0.2)} 28"/>
      <path d="M ${n(-4 + tx * 0.3)} -55 C ${n(18 + tx * 0.4)} -38, ${n(34 + tx * 0.25)} -16, ${n(36 + tx * 0.2)} 24"/>
    `;
  } else if (hair === 'longWave') {
    headMask += `<path d="M -56 -8 C -58 -52, -24 -66, 4 -65 C 34 -64, 58 -46, 58 0 C 62 42, 68 85, 56 122 L -56 122 C -68 85, -60 40, -56 -8 Z" fill="black"/>`;
    backHair = `
      <path d="M -52 10 C -62 46, -68 86, -54 126 C -46 116, -36 102, -32 82"/>
      <path d="M 52 10 C 62 46, 68 86, 54 126 C 46 116, 36 102, 32 82"/>
    `;
    frontHair = `
      <path d="M -52 14 C -56 -24, -42 -62, 2 -65 C 42 -66, 57 -28, 52 14"/>
      <path d="M ${n(-4 + tx * 0.35)} -56 C ${n(-26 + tx * 0.3)} -34, ${n(-38 + tx * 0.2)} -8, ${n(-42 + tx * 0.15)} 44"/>
      <path d="M ${n(-2 + tx * 0.35)} -56 C ${n(22 + tx * 0.35)} -34, ${n(38 + tx * 0.25)} -10, ${n(42 + tx * 0.15)} 44"/>
    `;
  } else if (hair === 'shoulderLayer') {
    headMask += `<path d="M -54 -8 C -56 -50, -24 -65, 2 -65 C 32 -65, 55 -46, 55 0 C 58 38, 60 68, 46 86 L -46 86 C -60 68, -56 38, -54 -8 Z" fill="black"/>`;
    frontHair = `
      <path d="M -30 82 C -54 74, -58 42, -53 -10 C -50 -48, -24 -65, 2 -65 C 30 -65, 53 -46, 53 -8 C 56 42, 54 74, 30 82"/>
      <path d="M ${n(-10 + tx * 0.3)} -54 C ${n(-28 + tx * 0.25)} -30, ${n(-36 + tx * 0.2)} -4, ${n(-35 + tx * 0.15)} 34"/>
      <path d="M ${n(-8 + tx * 0.3)} -54 C ${n(18 + tx * 0.35)} -34, ${n(35 + tx * 0.25)} -10, ${n(36 + tx * 0.15)} 32"/>
    `;
  } else if (hair === 'ponytail') {
    const px = turn >= 0 ? -52 : 52;
    const dir = turn >= 0 ? -1 : 1;
    headMask += `<ellipse cx="0" cy="-12" rx="48" ry="52" fill="black"/>`;
    backHair = `<path d="M ${n(px * 0.8)} -18 C ${n(px + dir * 28)} -24, ${n(px + dir * 42)} 18, ${n(px + dir * 26)} 68 C ${n(px + dir * 10)} 52, ${n(px)} 26, ${n(px * 0.78)} 4"/>`;
    frontHair = `
      <path d="M -42 12 C -48 -32, -26 -64, 2 -64 C 30 -64, 48 -32, 42 12"/>
      <path d="M ${n(tx * 0.3)} -54 C ${n(-24 + tx * 0.25)} -36, ${n(-36 + tx * 0.2)} -14, ${n(-36 + tx * 0.2)} 14"/>
      <path d="M ${n(tx * 0.3)} -54 C ${n(24 + tx * 0.25)} -36, ${n(36 + tx * 0.2)} -14, ${n(36 + tx * 0.2)} 14"/>
    `;
  } else if (hair === 'bun') {
    const bx = -turn * 26;
    headMask += `<ellipse cx="0" cy="-12" rx="47" ry="51" fill="black"/><circle cx="${n(bx)}" cy="-66" r="21" fill="black"/>`;
    backHair = `<circle cx="${n(bx)}" cy="-66" r="19"/>`;
    frontHair = `
      <path d="M -41 10 C -47 -32, -26 -62, 0 -62 C 26 -62, 47 -32, 41 10"/>
      <path d="M ${n(tx * 0.3)} -52 C ${n(-22 + tx * 0.2)} -36, -35 -14, -36 16"/>
      <path d="M ${n(tx * 0.3)} -52 C ${n(22 + tx * 0.2)} -36, 35 -14, 36 16"/>
    `;
  } else if (hair === 'cap') {
    const vDir = turn >= 0 ? 1 : -1;
    headMask += `<ellipse cx="0" cy="-12" rx="48" ry="52" fill="black"/>`;
    frontHair = `
      <path d="M -44 -14 C -44 -48, -22 -64, 2 -64 C 26 -64, 45 -46, 44 -14 Z"/>
      <path d="M ${n(-22 * vDir)} -15 C ${n(10 * vDir)} -22, ${n(54 * vDir)} -16, ${n(72 * vDir)} -4 C ${n(45 * vDir)} -2, ${n(6 * vDir)} -6, ${n(-38 * vDir)} -12"/>
      <path d="M -42 -10 C -48 24, -46 56, -34 78 M 42 -10 C 48 24, 46 56, 34 78"/>
    `;
  } else if (hair === 'beret') {
    headMask += `<ellipse cx="0" cy="-14" rx="52" ry="54" fill="black"/>`;
    frontHair = `
      <path d="M -48 -16 C -58 -42, -28 -68, 10 -66 C 46 -64, 62 -38, 44 -14 C 20 -22, -20 -22, -48 -16 Z"/>
      <path d="M 4 -66 L 8 -73"/>
      <path d="M -42 -12 C -50 24, -48 54, -33 66 M 40 -12 C 48 24, 46 54, 32 66"/>
    `;
  } else if (hair === 'shortMale') {
    headMask += `<path d="M -46 -10 C -50 -48, -24 -64, 2 -64 C 28 -64, 50 -46, 46 -8 L 38 14 L -38 14 Z" fill="black"/>`;
    frontHair = `
      <path d="M -39 10 C -47 -12, -49 -44, -24 -59 C -4 -68, 26 -64, 41 -46 C 50 -32, 47 -8, 39 10"/>
      <path d="M ${n(-14 + tx * 0.3)} -48 C ${n(-24 + tx * 0.25)} -30, ${n(-32 + tx * 0.2)} -16, ${n(-36 + tx * 0.15)} 4"/>
      <path d="M ${n(-8 + tx * 0.3)} -50 C ${n(6 + tx * 0.35)} -32, ${n(22 + tx * 0.3)} -22, ${n(34 + tx * 0.2)} -6"/>
      <path d="M -37 4 C -43 6, -43 20, -35 22 M 37 4 C 43 6, 43 20, 35 22"/>
    `;
  }

  return {
    transform: `translate(${n(p.x)}, ${n(p.y)}) scale(${p.s || 1})`,
    headTransform: `rotate(${tilt})`,
    maskSvg: `<g transform="rotate(${tilt})">${headMask}</g>`,
    svg: `
      <g transform="rotate(${tilt})">
        ${backHair}
        <path d="${neck}"/>
        <path d="${jaw}"/>
        ${frontHair}
        ${hatExtra}
      </g>
    `
  };
}

function renderArm(armDef, isLeft, s, armUid = 'a') {
  if (!armDef) return { svg: '', mask: '' };
  const [sh, el, wr, handType] = armDef;
  const [sx, sy] = sh;
  const [ex, ey] = el;
  const [wx, wy] = wr;

  const dx2 = wx - ex, dy2 = wy - ey;
  const l2 = Math.hypot(dx2, dy2) || 1;
  const ux = dx2 / l2, uy = dy2 / l2;
  const nx2 = -dy2 / l2, ny2 = dx2 / l2;

  // True Minkowski smooth sleeve contour via hollow round-join stroke mask (zero pinch at any bend angle!)
  const outerW = 32;
  const innerW = 25.2;
  const hollowId = `sleeve_hollow_${armUid}_${isLeft ? 'L' : 'R'}`;
  const armPath = `M ${n(sx)} ${n(sy)} L ${n(ex)} ${n(ey)} L ${n(wx)} ${n(wy)}`;

  // Cuff & elbow crease detail
  const w1x = wx + nx2 * 13, w1y = wy + ny2 * 13;
  const w2x = wx - nx2 * 13, w2y = wy - ny2 * 13;

  const sleeveStroke = `
    <defs>
      <mask id="${hollowId}" maskUnits="userSpaceOnUse" x="-320" y="-260" width="640" height="720">
        <rect x="-320" y="-260" width="640" height="720" fill="white"/>
        <path d="${armPath}" stroke="black" stroke-width="${innerW}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <circle cx="${n(sx + (isLeft ? 9 : -9))}" cy="${n(sy + 5)}" r="12" fill="black"/>
      </mask>
    </defs>
    <g mask="url(#${hollowId})">
      <path d="${armPath}" stroke-width="${outerW}" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <path d="M ${n(ex - nx2 * 5)} ${n(ey - ny2 * 5)} L ${n(ex + nx2 * 6)} ${n(ey + ny2 * 6)}" stroke-opacity="0.55"/>
  `;

  // Stylized expressive hand contour extending from cuff
  let handSvg = '';
  let handMask = `<circle cx="${n(wx + ux * 15)}" cy="${n(wy + uy * 15)}" r="15" fill="black"/>`;

  if (handType === 'cheekL' || handType === 'cheekR') {
    const side = handType === 'cheekL' ? -1 : 1;
    handSvg = `<path d="M ${n(wx - side * 8)} ${n(wy - 6)} C ${n(wx + side * 16)} ${n(wy - 16)}, ${n(wx + side * 18)} ${n(wy - 36)}, ${n(wx + side * 5)} ${n(wy - 44)} C ${n(wx - side * 5)} ${n(wy - 34)}, ${n(wx - side * 8)} ${n(wy - 18)}, ${n(wx - side * 10)} ${n(wy + 2)}"/>`;
    handMask = `<ellipse cx="${n(wx + side * 5)}" cy="${n(wy - 22)}" rx="15" ry="23" fill="black"/>`;
  } else if (handType === 'peaceHand') {
    handSvg = `
      <path d="M ${n(w1x * 0.8 + wx * 0.2)} ${n(w1y * 0.8 + wy * 0.2)} C ${n(wx - 9)} ${n(wy - 14)}, ${n(wx + 9)} ${n(wy - 14)}, ${n(w2x * 0.8 + wx * 0.2)} ${n(w2y * 0.8 + wy * 0.2)}"/>
      <path d="M ${n(wx - 4)} ${n(wy - 13)} L ${n(wx - 12)} ${n(wy - 37)} M ${n(wx + 4)} ${n(wy - 13)} L ${n(wx + 11)} ${n(wy - 37)}"/>
    `;
  } else if (handType === 'pocket') {
    handSvg = `<path d="M ${n(wx - 16)} ${n(wy - 4)} L ${n(wx + 16)} ${n(wy + 8)}" stroke-opacity="0.8"/>`;
    handMask = '';
  } else {
    handSvg = `<path d="M ${n(wx + nx2 * 10)} ${n(wy + ny2 * 10)} C ${n(wx + ux * 25 + nx2 * 9)} ${n(wy + uy * 25 + ny2 * 9)}, ${n(wx + ux * 25 - nx2 * 9)} ${n(wy + uy * 25 - ny2 * 9)}, ${n(wx - nx2 * 10)} ${n(wy - ny2 * 10)}"/>`;
  }

  return {
    svg: sleeveStroke + handSvg,
    mask: `<path d="${armPath}" stroke="black" stroke-width="${outerW + 2}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${handMask}`
  };
}

function renderTorsoAndLegs(p, crop) {
  const outfit = p.outfit || 'knit';
  let collar = '';
  if (outfit === 'knit') {
    collar = `<path d="M -25 76 Q 0 96 25 76 M -29 80 Q 0 104 29 80"/>`;
  } else if (outfit === 'blazer' || outfit === 'trench') {
    collar = `
      <path d="M -24 76 L -34 112 L -14 124 L 0 176 M 24 76 L 34 112 L 14 124 L 0 176"/>
      <path d="M -16 108 Q 0 116 16 108"/>
    `;
  } else if (outfit === 'shirt') {
    collar = `<path d="M -23 74 L -32 98 L -6 92 L 0 106 L 6 92 L 32 98 L 23 74 M 0 106 L 0 210" stroke-opacity="0.85"/>`;
  } else if (outfit === 'hoodie') {
    collar = `<path d="M -28 76 C -48 86, -42 114, 0 112 C 42 114, 48 86, 28 76 M -10 112 L -12 152 M 10 112 L 12 152"/>`;
  } else {
    collar = `<path d="M -26 78 Q 0 106 26 78"/>`;
  }

  const maxTorsoY = crop === 'half' ? 275 : 245;
  const skirtFlare = outfit === 'dressWide' ? 118 : outfit === 'dress' ? 84 : 56;

  let torso = `
    <path d="M -22 76 C -38 78, -56 82, -64 96"/>
    <path d="M 22 76 C 38 78, 56 82, 64 96"/>
    ${collar}
    <path d="M -52 112 C -50 162, -46 200, ${n(-skirtFlare * 0.85)} ${maxTorsoY}"/>
    <path d="M 52 112 C 50 162, 46 200, ${n(skirtFlare * 0.85)} ${maxTorsoY}"/>
    <path d="M -28 195 Q 2 206 30 194" stroke-opacity="0.55"/>
  `;

  if (crop === 'half') return torso;

  // Lower body & legs for threequarter / full crops
  const legsType = p.legs || 'standGrace';
  let legs = '';

  if (outfit === 'dress' || outfit === 'dressWide') {
    const w = outfit === 'dressWide' ? 155 : 98;
    legs += `<path d="M ${n(-skirtFlare * 0.85)} 242 C ${n(-w * 0.8)} 340, ${n(-w)} 435, ${n(-w * 1.05)} 515 Q 0 538 ${n(w * 1.05)} 515 C ${n(w)} 435, ${n(w * 0.8)} 340, ${n(skirtFlare * 0.85)} 242"/>`;
    legs += `<path d="M -22 335 C -32 405, -42 465, -48 518 M 24 345 C 36 410, 48 468, 56 516" stroke-opacity="0.55"/>`;
  }

  const drawPantsLeg = (x1, y1, kx, ky, ax, ay, footDir = 1) => `
    <path d="M ${n(x1 - 22)} ${n(y1)} Q ${n(kx - 19)} ${n(ky)} ${n(ax - 13)} ${n(ay)} L ${n(ax + 13)} ${n(ay)} Q ${n(kx + 19)} ${n(ky)} ${n(x1 + 22)} ${n(y1)}"/>
    <path d="M ${n(ax - 12)} ${n(ay)} C ${n(ax - 14)} ${n(ay + 24)}, ${n(ax + footDir * 34)} ${n(ay + 28)}, ${n(ax + footDir * 38)} ${n(ay + 18)} C ${n(ax + footDir * 24)} ${n(ay + 6)}, ${n(ax + 12)} ${n(ay + 4)}, ${n(ax + 12)} ${n(ay)}"/>
  `;

  if (outfit === 'dress' || outfit === 'dressWide') {
    if (legsType === 'spinStep' || legsType === 'strideV') {
      legs += `<path d="M -32 518 L -48 612 L -22 622 M 32 518 L 58 610 L 86 618"/>`;
    } else {
      legs += `<path d="M -22 522 L -26 615 L -4 624 M 22 522 L 36 612 L 62 620"/>`;
    }
  } else if (legsType === 'stairAsym') {
    legs += `<path d="M -48 242 Q 0 256 48 242"/>`;
    legs += drawPantsLeg(-22, 245, -95, 365, -155, 535, -1);
    legs += drawPantsLeg(24, 245, -15, 335, -35, 475, -1);
  } else if (legsType === 'sitExtendLeft') {
    legs += drawPantsLeg(-22, 245, -125, 375, -235, 525, -1);
    legs += drawPantsLeg(24, 245, -75, 385, -168, 538, -1);
  } else if (legsType === 'crouchSide') {
    legs += `<path d="M -44 240 C 35 225, 115 245, 125 295 C 95 345, 35 395, 15 445 L 55 452"/>`;
    legs += `<path d="M -25 265 C 45 268, 88 305, 65 435 L 105 445"/>`;
  } else if (legsType === 'hugSit') {
    legs += `<path d="M -45 245 C -15 325, 65 335, 125 295 C 145 215, 95 145, 65 155 C 35 205, 45 285, 115 335 L 158 342"/>`;
  } else if (legsType === 'strideV' || legsType === 'walkBackStep') {
    legs += `<path d="M -48 242 Q 0 256 48 242"/>`;
    legs += drawPantsLeg(-22, 245, -52, 425, -82, 608, -1);
    legs += drawPantsLeg(22, 245, 56, 425, 88, 608, 1);
  } else if (legsType === 'sideStride') {
    legs += drawPantsLeg(-14, 245, -72, 425, -125, 605, 1);
    legs += drawPantsLeg(18, 245, 76, 420, 122, 605, 1);
  } else if (legsType === 'wallBend') {
    legs += drawPantsLeg(-22, 245, -24, 428, -22, 610, 1);
    legs += `<path d="M 12 248 L 62 395 L -38 485 L -52 465 L 25 392 L -12 252"/>`;
  } else if (legsType === 'frontToeTap' || legsType === 'crossTap') {
    legs += drawPantsLeg(-22, 245, -20, 428, -18, 610, -1);
    legs += drawPantsLeg(22, 245, 52, 425, 92, 615, 1);
  } else if (legsType === 'wideAStance') {
    legs += drawPantsLeg(-24, 245, -48, 428, -72, 610, -1);
    legs += drawPantsLeg(24, 245, 48, 428, 72, 610, 1);
  } else if (legsType === 'stoolOneUp') {
    legs += drawPantsLeg(-22, 245, -62, 345, -38, 468, -1);
    legs += drawPantsLeg(24, 245, 36, 432, 44, 612, 1);
  } else {
    legs += drawPantsLeg(-22, 245, -24, 428, -24, 610, -1);
    legs += drawPantsLeg(22, 245, 26, 428, 28, 610, 1);
  }

  return torso + legs;
}

function renderProps(props = []) {
  let fg = '';
  let bg = '';
  let fgMask = '';

  for (const prop of props) {
    if (prop === 'table') {
      fg += `<path d="M 155 456 L 745 456" stroke-opacity="0.72"/>`;
      fgMask += `<rect x="150" y="457" width="600" height="142" fill="black"/>`;
    } else if (prop === 'tableHigh') {
      fg += `<path d="M 140 432 L 760 432" stroke-opacity="0.78"/>`;
      fgMask += `<rect x="135" y="433" width="630" height="165" fill="black"/>`;
    } else if (prop === 'coffeeLeft') {
      fgMask += `<ellipse cx="305" cy="442" rx="44" ry="26" fill="black"/>`;
      fg += `
        <path d="M 276 426 L 282 452 C 285 464, 323 464, 326 452 L 332 426 Z"/>
        <path d="M 331 432 C 344 432, 344 448, 328 449"/>
        <ellipse cx="304" cy="426" rx="28" ry="6"/>
        <path d="M 262 456 C 278 468, 330 468, 346 456"/>
      `;
    } else if (prop === 'dessertRight') {
      fgMask += `<ellipse cx="605" cy="446" rx="46" ry="22" fill="black"/>`;
      fg += `<ellipse cx="605" cy="452" rx="44" ry="10"/><path d="M 585 450 L 605 424 L 626 450 Z"/>`;
    } else if (prop === 'glassRight') {
      fgMask += `<rect x="592" y="370" width="44" height="64" fill="black"/>`;
      fg += `<path d="M 596 374 L 602 432 L 628 432 L 634 374 Z M 615 374 L 626 346"/>`;
    } else if (prop === 'mugAtChin') {
      fgMask += `<rect x="420" y="286" width="62" height="68" rx="8" fill="black"/>`;
      fg += `<rect x="424" y="290" width="52" height="60" rx="8"/><path d="M 476 304 C 494 304, 494 336, 476 336"/>`;
    } else if (prop === 'cameraAtFace' || prop === 'cameraAtFaceThreeQ') {
      const cx = prop === 'cameraAtFace' ? 436 : 450;
      const cy = prop === 'cameraAtFace' ? 236 : 204;
      const sc = prop === 'cameraAtFace' ? 1 : 0.78;
      fgMask += `<g transform="translate(${cx},${cy}) scale(${sc})"><rect x="-54" y="-30" width="108" height="64" rx="8" fill="black"/></g>`;
      fg += `
        <g transform="translate(${cx},${cy}) scale(${sc})">
          <rect x="-50" y="-22" width="100" height="54" rx="7"/>
          <path d="M -22 -22 L -15 -34 L 15 -34 L 22 -22"/>
          <rect x="-40" y="-28" width="14" height="6"/>
          <circle cx="0" cy="6" r="22"/><circle cx="0" cy="6" r="13"/>
        </g>
      `;
    } else if (prop === 'cameraAtChest' || prop === 'cameraAtChestDuo') {
      const cx = prop === 'cameraAtChest' ? 395 : 385;
      const cy = prop === 'cameraAtChest' ? 402 : 372;
      fgMask += `<rect x="${cx - 46}" y="${cy - 26}" width="92" height="56" rx="6" fill="black"/>`;
      fg += `
        <g transform="translate(${cx},${cy})">
          <path d="M -26 -115 L -38 -22 M 26 -115 L 38 -22" stroke-opacity="0.6"/>
          <rect x="-42" y="-22" width="84" height="46" rx="6"/>
          <path d="M -18 -22 L -12 -31 L 12 -31 L 18 -22"/>
          <circle cx="0" cy="2" r="17"/>
        </g>
      `;
    } else if (prop === 'openBook') {
      fgMask += `<path d="M 330 398 L 412 415 L 494 398 L 494 468 L 412 482 L 330 468 Z" fill="black"/>`;
      fg += `<path d="M 334 402 Q 375 396 412 416 Q 449 396 490 402 L 486 468 Q 448 462 412 480 Q 376 462 338 468 Z M 412 416 L 412 480"/>`;
    } else if (prop === 'windowLeft') {
      bg += `<path d="M 155 85 L 285 115 L 285 515 L 155 535 Z M 220 100 L 220 525 M 155 305 L 285 312" stroke-opacity="0.48"/>`;
    } else if (prop === 'barDiagonal') {
      fg += `<path d="M 140 520 L 580 395 L 775 395" stroke-opacity="0.65"/>`;
    } else if (prop === 'pendantLamp') {
      bg += `<path d="M 275 75 L 275 165 M 235 195 Q 275 152 315 195 Z" stroke-opacity="0.5"/>`;
    } else if (prop === 'sunRaysLeft') {
      bg += `<circle cx="175" cy="135" r="26" stroke-opacity="0.42"/><path d="M 212 152 L 268 182 M 198 175 L 245 218 M 222 130 L 282 142" stroke-opacity="0.38" stroke-dasharray="6 8"/>`;
    } else if (prop === 'breezeLines') {
      bg += `<path d="M 185 215 Q 265 195 325 215 M 615 185 Q 685 170 735 192" stroke-opacity="0.4" stroke-dasharray="5 7"/>`;
    } else if (prop === 'doorFrameLeft') {
      fgMask += `<rect x="120" y="70" width="165" height="470" fill="black"/>`;
      fg += `<path d="M 285 75 L 285 535 M 258 75 L 258 535" stroke-opacity="0.65"/>`;
    } else if (prop === 'stairsDiag') {
      bg += `<path d="M 215 525 L 335 525 L 335 468 L 465 468 L 465 412 L 595 412 L 595 356 L 745 356" stroke-opacity="0.5"/>`;
    } else if (prop === 'railingHoriz') {
      fg += `<path d="M 135 288 L 765 288 M 135 375 L 765 375 M 225 288 L 225 515 M 450 288 L 450 515 M 675 288 L 675 515" stroke-opacity="0.45"/>`;
    } else if (prop === 'seaHorizon' || prop === 'seaHorizonLow') {
      const hy = prop === 'seaHorizonLow' ? 425 : 235;
      bg += `<path d="M 135 ${hy} L 765 ${hy}" stroke-opacity="0.35" stroke-dasharray="8 8"/>`;
    } else if (prop === 'wallLeft') {
      bg += `<path d="M 278 78 L 278 495 L 140 535" stroke-opacity="0.52"/>`;
    } else if (prop === 'groundGrid' || prop === 'groundLine' || prop === 'groundArc') {
      bg += `<path d="M 155 485 L 745 485" stroke-opacity="0.38"/>`;
    } else if (prop === 'parkBench') {
      bg += `<path d="M 265 225 L 695 225 L 685 305 L 275 305 Z M 245 338 L 715 338 M 295 338 L 285 478 M 665 338 L 675 478" stroke-opacity="0.48"/>`;
    } else if (prop === 'catRight') {
      fg += `<path d="M 555 472 C 555 442, 595 442, 602 472 Z M 560 448 L 562 432 L 574 444 M 594 444 L 604 432 L 602 450 M 602 468 C 625 468, 632 446, 618 438"/>`;
    } else if (prop === 'sunsetCircle') {
      bg += `<circle cx="285" cy="245" r="68" stroke-opacity="0.38"/>`;
    } else if (prop === 'lawnMat') {
      bg += `<path d="M 225 415 L 645 395 L 705 495 L 175 505 Z" stroke-opacity="0.42"/>`;
    } else if (prop === 'archBg' || prop === 'windowArchBg') {
      bg += `<path d="M 315 485 L 315 215 A 135 125 0 0 1 585 215 L 585 485" stroke-opacity="0.36"/>`;
    } else if (prop === 'alleyLines') {
      bg += `<path d="M 145 525 L 385 265 M 755 525 L 515 265 M 145 95 L 385 215 M 755 95 L 515 215" stroke-opacity="0.36"/>`;
    } else if (prop === 'treeLeft') {
      bg += `<path d="M 225 75 C 245 225, 240 385, 215 515 M 235 135 C 335 165, 425 135, 495 95" stroke-opacity="0.45"/>`;
    } else if (prop === 'buildingSky') {
      bg += `<path d="M 145 365 L 315 125 L 745 245" stroke-opacity="0.34"/>`;
    } else if (prop === 'sunHat') {
      fg += `<ellipse cx="365" cy="92" rx="62" ry="16"/>`;
    } else if (prop === 'highStool') {
      bg += `<path d="M 345 282 L 455 282 M 362 282 L 342 495 M 438 282 L 458 495 M 350 402 L 450 402" stroke-opacity="0.48"/>`;
    } else if (prop === 'zebraLines') {
      bg += `<path d="M 155 485 L 315 445 L 735 445 L 655 485 Z M 205 525 L 345 500 L 745 500" stroke-opacity="0.38"/>`;
    } else if (prop === 'streetCorner') {
      bg += `<path d="M 415 78 L 415 468 L 145 525 M 415 468 L 755 495" stroke-opacity="0.46"/>`;
    } else if (prop === 'shelvesRight') {
      bg += `<path d="M 625 85 L 625 525 M 625 175 L 765 155 M 625 295 L 765 285 M 625 415 L 765 415" stroke-opacity="0.5"/>`;
    } else if (prop === 'bridgeRailDiag') {
      fg += `<path d="M 145 265 L 755 455 M 145 375 L 755 535" stroke-opacity="0.52"/>`;
    } else if (prop === 'windowReflectLeft') {
      bg += `<g opacity="0.28" transform="translate(510, 0) scale(-0.78, 0.96) translate(-450, 12)"><ellipse cx="450" cy="205" rx="46" ry="54"/><path d="M 392 295 C 405 268, 495 268, 508 295 L 518 465 L 382 465 Z"/></g><path d="M 385 80 L 355 520" stroke-opacity="0.32" stroke-dasharray="10 8"/>`;
    } else if (prop === 'headphones') {
      fg += `<path d="M 346 168 A 50 52 0 0 1 444 168"/><ellipse cx="345" cy="175" rx="10" ry="16"/><ellipse cx="445" cy="175" rx="10" ry="16"/>`;
    } else if (prop === 'busStopSign') {
      bg += `<line x1="295" y1="155" x2="295" y2="505" stroke-opacity="0.55"/><circle cx="295" cy="126" r="28" stroke-opacity="0.55"/>`;
    } else if (prop === 'umbrellaDome' || prop === 'umbrellaDomeCenter') {
      const ux = prop === 'umbrellaDomeCenter' ? 452 : 472;
      bg += `<path d="M ${ux - 185} 168 C ${ux - 155} 62, ${ux + 155} 62, ${ux + 185} 168 Q ${ux + 92} 148 ${ux} 166 Q ${ux - 92} 148 ${ux - 185} 168 Z" stroke-opacity="0.65"/><line x1="${ux}" y1="82" x2="${ux}" y2="285" stroke-opacity="0.55"/>`;
    } else if (prop === 'bicycle') {
      fg += `<circle cx="315" cy="435" r="58" stroke-opacity="0.58"/><circle cx="555" cy="435" r="58" stroke-opacity="0.58"/><path d="M 315 435 L 408 335 L 525 335 L 432 435 Z M 525 335 L 505 268 L 542 268 M 408 335 L 392 292 L 425 292" stroke-opacity="0.58"/>`;
    } else if (prop === 'stepsHoriz') {
      bg += `<path d="M 185 515 L 715 515 M 215 465 L 685 465 M 245 418 L 655 418 M 275 374 L 625 374" stroke-opacity="0.42"/>`;
    } else if (prop === 'bokehCircles') {
      bg += `<circle cx="215" cy="165" r="24" stroke-opacity="0.3"/><circle cx="675" cy="145" r="32" stroke-opacity="0.28"/><circle cx="705" cy="275" r="18" stroke-opacity="0.3"/><circle cx="255" cy="305" r="15" stroke-opacity="0.25"/>`;
    } else if (prop === 'icedCupStraw') {
      fgMask += `<rect x="442" y="226" width="34" height="52" rx="4" fill="black"/>`;
      fg += `<path d="M 444 232 L 449 276 L 471 276 L 476 232 Z M 460 232 L 468 202"/>`;
    } else if (prop === 'cafeDoorFrame') {
      bg += `<rect x="265" y="82" width="335" height="430" stroke-opacity="0.45"/>`;
    } else if (prop === 'streetSignTopLeft') {
      bg += `<line x1="235" y1="85" x2="235" y2="520" stroke-opacity="0.48"/><path d="M 235 122 L 365 122 L 382 140 L 365 158 L 235 158 Z" stroke-opacity="0.62"/>`;
    } else if (prop === 'povHandForeground') {
      fg += `<path d="M 215 538 C 255 485, 298 445, 342 418 C 358 412, 366 426, 352 438 C 318 468, 288 505, 265 538" stroke-width="4"/>`;
    } else if (prop === 'twoCupsCenter') {
      fgMask += `<rect x="405" y="345" width="90" height="48" fill="black"/>`;
      fg += `<rect x="410" y="352" width="32" height="38" rx="4"/><rect x="458" y="352" width="32" height="38" rx="4"/>`;
    } else if (prop === 'mirrorFrame') {
      bg += `<rect x="205" y="75" width="490" height="455" rx="28" stroke-opacity="0.48"/>`;
    } else if (prop === 'earbudCord') {
      fg += `<path d="M 398 232 C 415 335, 435 375, 448 395 M 500 245 C 485 335, 465 375, 452 395" stroke-opacity="0.55" stroke-dasharray="4 4"/>`;
    } else if (prop === 'scarfWrap') {
      fgMask += `<ellipse cx="485" cy="285" rx="58" ry="26" fill="black"/>`;
      fg += `<path d="M 428 272 C 452 298, 518 298, 542 272 C 546 296, 518 314, 485 314 C 452 314, 424 296, 428 272 Z"/>`;
    } else if (prop === 'sparkles') {
      bg += `<path d="M 245 145 L 252 162 L 269 169 L 252 176 L 245 193 L 238 176 L 221 169 L 238 162 Z" stroke-opacity="0.42"/>`;
    } else if (prop === 'skyBirds') {
      bg += `<path d="M 585 155 Q 598 142 610 154 Q 622 142 635 155 M 655 128 Q 665 118 674 127 Q 683 118 693 128" stroke-opacity="0.42"/>`;
    } else if (prop === 'horizonSoft' || prop === 'streetBg') {
      bg += `<path d="M 145 385 L 755 385" stroke-opacity="0.24" stroke-dasharray="6 10"/>`;
    }
  }
  return { bg, fg, fgMask };
}

function renderPersonLayer(p, crop, uid, extraFrontMask = '') {
  const headData = renderHairAndHead(p, uid);
  const armL = renderArm(p.la, true, p.s || 1, uid);
  const armR = renderArm(p.ra, false, p.s || 1, uid);
  const bodySvg = renderTorsoAndLegs(p, crop);

  // Foreground arms + head occlude torso lines cleanly while remaining 100% transparent!
  const maskId = `occlude_${uid}`;
  const silhouetteMask = `
    <g transform="${headData.transform}">
      ${headData.maskSvg}
      ${armL.mask}
      ${armR.mask}
      <path d="M -52 86 L 52 86 L 64 255 L -64 255 Z" fill="black"/>
    </g>
  `;

  const svg = `
    <defs>
      <mask id="${maskId}" maskUnits="userSpaceOnUse" x="0" y="0" width="900" height="600">
        <rect x="0" y="0" width="900" height="600" fill="white"/>
        <g transform="${headData.transform}">
          ${headData.maskSvg}
          ${armL.mask}
          ${armR.mask}
        </g>
        ${extraFrontMask}
      </mask>
    </defs>
    <g mask="url(#${maskId})">
      <g transform="${headData.transform}">
        ${bodySvg}
      </g>
    </g>
    <g mask="${extraFrontMask ? `url(#fg_${uid})` : 'none'}">
      ${extraFrontMask ? `<defs><mask id="fg_${uid}" maskUnits="userSpaceOnUse" x="0" y="0" width="900" height="600"><rect x="0" y="0" width="900" height="600" fill="white"/>${extraFrontMask}</mask></defs>` : ''}
      <g transform="${headData.transform}">
        ${armL.svg}
        ${armR.svg}
        ${headData.svg}
      </g>
    </g>
  `;

  return { svg, silhouetteMask };
}

/**
 * Generates clean, transparent 3:2 (900x600) SVG markup for any pose (1..64).
 * @param {object} pose Pose entry from POSES
 * @param {object} opts { color, strokeWidth, mirror, showGuides, showAfBox, uidPrefix }
 */
export function renderPoseSvgContent(pose, opts = {}) {
  const color = opts.color || '#F6F1E6';
  const sw = opts.strokeWidth || 3.4;
  const mirror = Boolean(opts.mirror);
  const showGuides = opts.showGuides !== false;
  const showAfBox = Boolean(opts.showAfBox);
  const uid = `${opts.uidPrefix || 'p'}_${pose.id}`;

  const sc = pose.scene;
  const propsData = renderProps(sc.props);

  // Foreground person p1 + optional background/partner person p2
  const p1Layer = renderPersonLayer(sc.p1, sc.crop, `${uid}_1`, propsData.fgMask);
  let p2Svg = '';
  if (sc.p2) {
    const p2Layer = renderPersonLayer(sc.p2, sc.crop, `${uid}_2`, p1Layer.silhouetteMask + propsData.fgMask);
    p2Svg = p2Layer.svg;
  }

  let guides = '';
  if (showGuides) {
    guides = `
      <g stroke="${color}" stroke-width="1.6" stroke-opacity="0.45" fill="none">
        <path d="M 56 86 L 56 56 L 86 56 M 844 86 L 844 56 L 814 56 M 56 514 L 56 544 L 86 544 M 844 514 L 844 544 L 814 544"/>
        <line x1="92" y1="78" x2="808" y2="78" stroke-dasharray="6 8" stroke-opacity="0.3"/>
        <line x1="60" y1="300" x2="90" y2="300"/>
        <line x1="810" y1="300" x2="840" y2="300"/>
      </g>
    `;
  }

  let afSvg = '';
  if (showAfBox && pose.af) {
    const ax = mirror ? (1 - pose.af[0]) * 900 : pose.af[0] * 900;
    const ay = pose.af[1] * 600;
    const afColor = opts.afActive ? '#37E37A' : color;
    afSvg = `
      <g transform="translate(${n(ax)}, ${n(ay)})" stroke="${afColor}" stroke-width="2.4" fill="none" opacity="0.92">
        <rect x="-18" y="-18" width="36" height="36" rx="2"/>
        <line x1="-24" y1="0" x2="-18" y2="0"/><line x1="18" y1="0" x2="24" y2="0"/>
        <line x1="0" y1="-24" x2="0" y2="-18"/><line x1="0" y1="18" x2="0" y2="24"/>
      </g>
    `;
  }

  // Clip figure inside clean framing margin
  const clipId = `frame_clip_${uid}`;
  const figureContent = `
    <defs>
      <clipPath id="${clipId}">
        <rect x="46" y="42" width="808" height="516" rx="10"/>
      </clipPath>
    </defs>
    ${guides}
    <g clip-path="url(#${clipId})" transform="${mirror ? 'translate(900,0) scale(-1,1)' : ''}"
       stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="none">
      ${propsData.bg}
      ${p2Svg}
      ${p1Layer.svg}
      ${propsData.fg}
    </g>
    ${afSvg}
  `;

  return figureContent;
}

export function renderPoseSvg(pose, opts = {}) {
  const inner = renderPoseSvgContent(pose, opts);
  const bg = opts.background ? `<rect width="900" height="600" fill="${opts.background}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="${opts.width || 900}" height="${opts.height || 600}">${bg}${inner}</svg>`;
}
