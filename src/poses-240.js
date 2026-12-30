/**
 * XT5-Pose-Plugin Pro — 240 Commercial & Portrait Pose Cases Library (12 Scenarios x 20 Poses)
 * Native 3:2 Aspect Ratio (900 x 600 viewBox) for FUJIFILM X-T5.
 */

export const POSE_CATEGORIES = [
  { id: 'cafe',   zh: '咖啡探店', en: 'CAFE & BISTRO',   color: '#DE543E' },
  { id: 'half',   zh: '半身特写', en: 'HALF & CLOSEUP',  color: '#EC4899' },
  { id: 'full',   zh: '全身显瘦', en: 'FULL SLIMMING',   color: '#3B82F6' },
  { id: 'sit',    zh: '坐姿台阶', en: 'STAIRS & SIT',    color: '#F59E0B' },
  { id: 'street', zh: '街头松弛', en: 'STREET CANDID',   color: '#10B981' },
  { id: 'sea',    zh: '海边逆光', en: 'SEA & SUNSET',    color: '#06B6D4' },
  { id: 'window', zh: '室内窗光', en: 'WINDOW & HOME',   color: '#8B5CF6' },
  { id: 'night',  zh: '夜景霓虹', en: 'NEON NIGHT',      color: '#6366F1' },
  { id: 'park',   zh: '花草公园', en: 'PARK & FLORA',    color: '#22C55E' },
  { id: 'prop',   zh: '相机道具', en: 'CAMERA & PROPS',  color: '#EAB308' },
  { id: 'duo',    zh: '情侣双人', en: 'COUPLE & DUO',    color: '#F43F5E' },
  { id: 'male',   zh: '男生酷飒', en: 'COOL & MENS',     color: '#64748B' }
];

// Reusable ergonomic arm templates [shoulder, elbow, wrist, handStyle]
const ARM_L = {
  cheek:      [[-48, 86], [-72, 222], [-18, 92], 'cheekL'],
  chinCup:    [[-48, 86], [-64, 228], [-18, 98], 'cheekL'],
  tableRest:  [[-48, 86], [-86, 220], [-14, 224], 'flat'],
  foldL:      [[-52, 82], [-112, 142], [24, 140], 'flat'],
  earTuck:    [[-50, 86], [-116, 34], [-42, -8], 'tuck'],
  sunBrow:    [[-48, 86], [-118, 18], [-44, -42], 'flat'],
  camEye:     [[-50, 88], [-98, 172], [-34, 46], 'grip'],
  camChest:   [[-50, 88], [-84, 198], [-32, 204], 'grip'],
  cupSip:     [[-48, 86], [-88, 186], [-26, 98], 'grip'],
  mugWarm:    [[-50, 88], [-74, 222], [-18, 126], 'grip'],
  bookL:      [[-48, 86], [-78, 214], [-28, 224], 'grip'],
  collar:     [[-48, 88], [-76, 208], [-16, 160], 'tuck'],
  pocket:     [[-50, 86], [-82, 192], [-46, 272], 'pocket'],
  relaxed:    [[-48, 88], [-64, 218], [-48, 326], 'flat'],
  swingBack:  [[-46, 86], [-92, 190], [-126, 272], 'flat'],
  swingFwd:   [[-46, 86], [-24, 192], [18, 265], 'flat'],
  rail:       [[-46, 86], [-114, 176], [-176, 196], 'flat'],
  wall:       [[-48, 86], [-132, 148], [-192, 118], 'flat'],
  hip:        [[-50, 86], [-96, 172], [-50, 240], 'flat'],
  hat:        [[-48, 86], [-102, 20], [-32, -48], 'grip'],
  skyUp:      [[-48, 84], [-126, -12], [-165, -95], 'flat'],
  heartUp:    [[-50, 84], [-118, -24], [12, -112], 'flat'],
  peace:      [[-50, 86], [-110, 145], [-64, 42], 'peaceHand'],
  behind:     [[-46, 88], [-32, 195], [-12, 252], 'pocket'],
  skirt:      [[-50, 86], [-118, 188], [-164, 276], 'grip'],
  knee:       [[-48, 86], [-64, 202], [-28, 268], 'flat'],
  backProp:   [[-48, 86], [-96, 196], [-128, 286], 'flat'],
  umbrella:   [[-46, 88], [-26, 176], [14, 120], 'grip'],
  earphone:   [[-50, 86], [-114, 72], [-54, -8], 'grip'],
  reachPOV:   [[-48, 88], [-112, 214], [-172, 340], 'flat']
};

const ARM_R = {
  cheek:      [[48, 86], [72, 222], [18, 92], 'cheekR'],
  chinCup:    [[48, 86], [64, 228], [18, 98], 'cheekR'],
  tableRest:  [[50, 88], [82, 220], [10, 224], 'flat'],
  foldR:      [[52, 82], [112, 140], [-24, 142], 'flat'],
  earTuck:    [[50, 86], [116, 34], [42, -8], 'tuck'],
  sunBrow:    [[48, 86], [118, 18], [44, -42], 'flat'],
  camEye:     [[50, 88], [98, 172], [34, 46], 'grip'],
  camChest:   [[50, 88], [84, 198], [32, 204], 'grip'],
  cupSip:     [[48, 86], [88, 186], [26, 98], 'grip'],
  mugWarm:    [[50, 88], [74, 222], [18, 126], 'grip'],
  bookR:      [[48, 86], [82, 214], [38, 222], 'grip'],
  collar:     [[48, 88], [74, 208], [18, 158], 'tuck'],
  pocket:     [[50, 86], [82, 192], [46, 272], 'pocket'],
  relaxed:    [[48, 88], [64, 218], [48, 326], 'flat'],
  swingFwd:   [[46, 86], [86, 186], [122, 255], 'flat'],
  bagHold:    [[48, 86], [80, 195], [98, 286], 'grip'],
  rail:       [[46, 86], [114, 176], [176, 196], 'flat'],
  hip:        [[50, 86], [96, 172], [50, 240], 'flat'],
  hat:        [[48, 86], [102, 20], [32, -48], 'grip'],
  skyUp:      [[48, 84], [126, -12], [165, -95], 'flat'],
  heartUp:    [[50, 84], [118, -24], [-12, -112], 'flat'],
  peace:      [[50, 86], [108, 145], [62, 44], 'peaceHand'],
  behind:     [[46, 88], [32, 195], [12, 252], 'pocket'],
  skirt:      [[50, 86], [118, 188], [164, 276], 'grip'],
  knee:       [[48, 86], [64, 202], [28, 268], 'flat'],
  backProp:   [[50, 86], [94, 196], [124, 286], 'flat'],
  umbrella:   [[48, 88], [64, 182], [18, 130], 'grip'],
  reachOut:   [[48, 86], [136, 148], [218, 118], 'flat'],
  pointUp:    [[48, 86], [132, 24], [208, -52], 'flat'],
  partnerSh:  [[52, 88], [132, 162], [188, 210], 'flat']
};

// Compact tuple specs -> expanded into full rich objects below:
// [cat, zh, en, focal, ap, comp, angle, film, tip, cfg]
// cfg: { crop, pos, hair, tilt, turn, back, down, outfit, la, ra, legs, props, duo }
const RAW_SPECS = [
  // ==================== 1. 咖啡探店 (cafe: 001 - 020) ====================
  ['cafe','咖啡托腮','CAFE GAZE','35mm','f/2.0','三分偏左','平视','CLASSIC Neg.','手肘撑在桌面形成三角支撑，肩膀微沉下巴更松弛；视线落在镜头侧上方，留出杯口与桌面呼吸感。',{crop:'half',pos:'L',hair:'bob',tilt:-7,turn:0.1,outfit:'knit',la:'cheek',ra:'tableRest',props:['table','coffeeLeft']}],
  ['cafe','双手捧脸','SWEET CHIN','35mm','f/2.0','中心对称','微俯5°','ASTIA','双肘落桌向内收拢，手掌虚托脸颊两侧切勿挤压脸肉；机位略高5度俯拍最显下巴精致。',{crop:'half',pos:'C',hair:'shoulderLayer',tilt:2,turn:0,outfit:'knit',la:'chinCup',ra:'chinCup',props:['table','dessertRight']}],
  ['cafe','端杯轻抿','WARM SIP','56mm','f/1.8','三分偏右','平视','NOSTALGIC Neg.','双手捧起拿铁杯停在下唇前方1厘米，眼神越过杯沿看窗外；借杯身自然遮挡下半张脸。',{crop:'half',pos:'R',hair:'longWave',tilt:-4,turn:-0.25,outfit:'knit',la:'mugWarm',ra:'mugWarm',props:['table','mugAtChin']}],
  ['cafe','吧台侧靠','BAR COUNTER','23mm','f/2.0','对角纵深','平视','CLASSIC Neg.','利用吧台斜线从左下延伸向人物，单肘倚台面微侧身；23mm带入暖光吊灯层次立刻丰富。',{crop:'half',pos:'R',hair:'ponytail',tilt:-6,turn:-0.35,outfit:'shirt',la:'tableRest',ra:'cupSip',props:['barDiagonal','pendantLamp']}],
  ['cafe','趴桌凝视','TABLE PILLOW','35mm','f/1.8','低机位贴桌','桌面平视','NOSTALGIC Neg.','双臂交叠垫在桌面，侧脸轻枕手臂看向镜头；相机贴在桌面边缘齐平拍摄，眼神氛围极强。',{crop:'half',pos:'L',yOff:58,hair:'longWave',tilt:-14,turn:0.18,outfit:'knit',la:'foldL',ra:'foldR',props:['tableHigh','glassRight']}],
  ['cafe','低头搅咖','SPOON STIR','35mm','f/2.0','三分偏左','微俯10°','CLASSIC CHROME','一只手扶杯碟、一只手轻搅咖啡匙，低头专注看杯面拉花；不看镜头反而最有安静故事感。',{crop:'half',pos:'L',hair:'beret',tilt:8,turn:0.25,down:true,outfit:'blazer',la:'tableRest',ra:'bookR',props:['table','coffeeLeft']}],
  ['cafe','菜单半遮','MENU PEEK','35mm','f/2.2','中心偏右','平视','PROVIA','双手立起纸质菜单或杂志遮住鼻尖以下，只露出一双弯弯笑眼看向镜头，互动俏皮不僵硬。',{crop:'half',pos:'R',hair:'bob',tilt:6,turn:-0.1,outfit:'shirt',la:'bookL',ra:'bookR',props:['table','openBookHigh']}],
  ['cafe','甜品叉举','CAKE FORK','35mm','f/2.0','三分偏右','平视','ASTIA','叉起一小块蛋糕举在脸颊侧边当视觉平衡点，歪头微笑；开启人眼识别抓拍准备张嘴前一瞬。',{crop:'half',pos:'R',hair:'shoulderLayer',tilt:9,turn:-0.15,outfit:'knit',la:'tableRest',ra:'cupSip',props:['table','dessertRight']}],
  ['cafe','靠窗托腮','WINDOW CAFE','56mm','f/1.6','窗框三分','平视','CLASSIC Neg.','坐在靠窗位单手托腮望向窗外街景，让侧逆光打亮鼻梁与碎发；对焦亮部脸颊压暗室内杂景。',{crop:'half',pos:'R',hair:'bun',tilt:-5,turn:-0.72,outfit:'shirt',la:'cheek',ra:'tableRest',props:['windowLeft','table']}],
  ['cafe','墨镜架头','SUNGLASSES','35mm','f/2.0','三分偏左','平视','REALA ACE','露天咖啡座将墨镜推到发顶充当发箍，单手轻扶镜腿侧头看镜头，随性假日感立现。',{crop:'half',pos:'L',hair:'longWave',tilt:-6,turn:0.2,outfit:'blazer',la:'earTuck',ra:'tableRest',props:['table','icedCupTable']}],
  ['cafe','吸管冰咖','STRAW SIP','35mm','f/2.0','中心偏左','平视','CLASSIC Neg.','手扶透明冰美式玻璃杯，低头凑近吸管不用真吸（避免腮帮用力变形），拍侧45度眉眼线条。',{crop:'half',pos:'L',hair:'bob',tilt:7,turn:0.35,down:true,outfit:'shirt',la:'cupSip',ra:'tableRest',props:['table','icedCupStraw']}],
  ['cafe','托腮回眸','CAFE TURN','35mm','f/2.0','越肩构图','平视','NOSTALGIC Neg.','侧坐卡座，身体朝向桌面，听到名字后单手撑腮转头越过肩膀看向身后镜头。',{crop:'half',pos:'C',hair:'longWave',tilt:5,turn:-0.45,outfit:'knit',la:'cheek',ra:'tableRest',props:['table','pendantLamp']}],
  ['cafe','隔窗外拍','THROUGH GLASS','56mm','f/1.4','前景玻璃反光','室外观测','CLASSIC CHROME','摄影师走到店外隔着玻璃窗拍室内喝咖啡的她！带入少量街道树影反光，电影叙事感拉满。',{crop:'half',pos:'R',hair:'shoulderLayer',tilt:-4,turn:-0.3,outfit:'blazer',la:'mugWarm',ra:'tableRest',props:['windowReflectLeft','table']}],
  ['cafe','沙发慵懒','SOFA LOUNGE','23mm','f/2.2','对角舒展','平视','NOSTALGIC Neg.','复古皮沙发位身体斜靠靠背，一只手臂自然搭在沙发沿，23mm收纳桌面与墙面挂画环境。',{crop:'threequarter',pos:'R',hair:'longWave',tilt:-7,turn:-0.25,outfit:'knit',la:'rail',ra:'knee',legs:'sitExtendLeft',props:['parkBench','coffeeLeft']}],
  ['cafe','举杯敬镜','COFFEE TOAST','23mm','f/2.5','第一视角互动','平视','PROVIA','将咖啡杯朝镜头前方递出形成前景近大远小透视，焦点锁在后方笑眼上，约会代入感极强。',{crop:'half',pos:'C',hair:'bob',tilt:6,turn:0.08,outfit:'shirt',la:'tableRest',ra:'cupSip',props:['table','foregroundCup']}],
  ['cafe','回头点单','ORDER LOOK','35mm','f/2.0','三分偏左','平视','REALA ACE','坐在吧台高脚凳上向后侧扭身，单手轻扶椅背仿佛叫住朋友，腰背挺拔曲线自然。',{crop:'threequarter',pos:'L',hair:'ponytail',tilt:5,turn:0.48,back:true,outfit:'blazer',la:'hip',ra:'rail',legs:'stoolOneUp',props:['highStool']}],
  ['cafe','撑颌侧思','SIDE MUSE','56mm','f/1.6','纯侧留白','平视','CLASSIC CHROME','90度纯侧面坐在桌前，手背轻抵下巴仰望侧上方吊灯，视线前方留出大片干净深色背景。',{crop:'half',pos:'L',hair:'bun',tilt:-8,turn:0.85,outfit:'knit',la:'tableRest',ra:'cheek',props:['table','pendantLamp']}],
  ['cafe','双手暖杯','COZY HANDS','56mm','f/1.8','特写居中','微俯5°','ASTIA','特写拉近到胸口以上，双手环抱热瓷杯贴近脸颊一侧，眼神柔和直视镜头，冬日温暖感十足。',{crop:'half',pos:'C',sOff:0.1,hair:'bob',tilt:-7,turn:0.1,outfit:'knit',la:'mugWarm',ra:'cheek',props:['table','coffeeLeft']}],
  ['cafe','户外侧坐','PATIO CROSS','35mm','f/2.2','全身三分','腰平机位','CLASSIC Neg.','街边外摆藤椅侧坐翘起二郎腿，上身微向小圆桌前倾托腮，全身线条呈优雅折线不呆板。',{crop:'full',pos:'R',hair:'longWave',tilt:-5,turn:-0.25,outfit:'blazer',la:'cheek',ra:'knee',legs:'stoolOneUp',props:['highStool','pendantLamp']}],
  ['cafe','起身拎包','READY TO GO','35mm','f/2.2','动态半身','平视','REALA ACE','喝完咖啡刚站起身单手拎起帆布包准备离开的瞬间连拍，比干坐着摆拍多了鲜活呼吸感。',{crop:'threequarter',pos:'C',hair:'shoulderLayer',tilt:-4,turn:0.25,outfit:'trench',la:'collar',ra:'bagHold',legs:'strideV',props:['table']}],

  // ==================== 2. 半身特写 (half: 021 - 040) ====================
  ['half','回眸浅笑','BACK GLANCE','56mm','f/1.4','三分偏右','平视','NOSTALGIC Neg.','背对镜头侧身45度，听到快门口令再自然转头回看；下巴轻收贴近后肩线，脖颈线条最修长。',{crop:'half',pos:'R',hair:'longWave',tilt:5,turn:-0.55,back:true,outfit:'blazer',la:'relaxed',ra:'collar',props:['breezeLines']}],
  ['half','撩发别耳','HAIR TUCK','35mm','f/2.0','三分偏左','平视','REALA ACE','迎风时抬起远端手将碎发别到耳后，头向抬手侧微倾；开启X-T5人眼AF-C连拍抓中间帧。',{crop:'half',pos:'L',hair:'longWave',tilt:8,turn:0.22,outfit:'shirt',la:'earTuck',ra:'relaxed',props:['horizonSoft']}],
  ['half','逆光挡阳','SUN SHIELD','35mm','f/2.2','三分偏右','微仰5°','PROVIA','下午斜阳下抬手轻挡额前，让手指光影落在眉骨；切忌手掌死死盖住整张脸。',{crop:'half',pos:'R',hair:'longWave',tilt:-6,turn:-0.3,outfit:'shirt',la:'sunBrow',ra:'relaxed',props:['sunRaysLeft']}],
  ['half','闭眼迎光','FEEL BREEZE','56mm','f/1.6','视线留白','平视','NOSTALGIC Neg.','侧脸45度朝向太阳闭上双眼，下巴微抬感受微风；睫毛与鼻梁高光轮廓极具胶片治愈感。',{crop:'half',pos:'L',hair:'shoulderLayer',tilt:-11,turn:0.68,outfit:'knit',la:'collar',ra:'relaxed',props:['sunRaysLeft','breezeLines']}],
  ['half','侧颜仰望','SKY PROFILE','56mm','f/1.8','左三留白','平视','PROVIA','纯侧面站立微仰下巴15度收紧下颌线，面朝方向留出三分之二干净天空或墙面。',{crop:'half',pos:'L',hair:'bun',tilt:-12,turn:0.88,outfit:'shirt',la:'relaxed',ra:'collar',props:['skyBirds']}],
  ['half','松弛抱臂','SOFT FOLD','35mm','f/2.0','中心偏左','平视','CLASSIC CHROME','双手在胸前轻柔互搭手肘（手掌轻扶对侧大臂而非紧抱），一侧肩膀微沉打破严肃感。',{crop:'half',pos:'L',hair:'bob',tilt:-5,turn:0.18,outfit:'blazer',la:'foldL',ra:'foldR',props:['horizonSoft']}],
  ['half','轻触锁骨','COLLAR TOUCH','56mm','f/1.4','三分偏右','平视','ASTIA','单手食指与中指轻触锁骨或项链吊坠，手腕自然弯曲放松，展现女性柔美肩颈线条。',{crop:'half',pos:'R',hair:'longWave',tilt:6,turn:-0.2,outfit:'dress',la:'collar',ra:'relaxed',props:['sparkles']}],
  ['half','整理耳环','EARRING FIX','56mm','f/1.6','中心偏右','平视','CLASSIC Neg.','低头侧脸，抬起同侧手轻捏耳垂耳饰，露出修长天鹅颈与清晰下颌骨转折。',{crop:'half',pos:'R',hair:'bun',tilt:9,turn:-0.45,down:true,outfit:'shirt',la:'relaxed',ra:'earTuck',props:['horizonSoft']}],
  ['half','歪头比耶','PEACE TILT','23mm','f/2.2','三分偏右','微俯5°','PROVIA','一侧肩膀耸起配合歪头，单手在脸侧自然比耶或张开五指；23mm稍近距离带来元气互动感。',{crop:'half',pos:'R',hair:'cap',tilt:11,turn:-0.15,outfit:'hoodie',la:'peace',ra:'relaxed',props:['sparkles']}],
  ['half','围巾半遮','SCARF PEEK','56mm','f/1.4','中心构图','平视','CLASSIC Neg.','秋冬将围巾或高领毛衣拉高半掩下巴，双手轻抓围巾边缘缩肩，聚焦清澈眼神秒出冬日日剧感。',{crop:'half',pos:'C',hair:'shoulderLayer',tilt:-5,turn:-0.1,outfit:'trench',la:'chinCup',ra:'chinCup',props:['scarfWrap']}],
  ['half','越肩凝视','OVER SHOULDER','56mm','f/1.4','中心偏左','平视','CLASSIC CHROME','纯背影站立只把头转回90度越过肩膀看镜头，眼神坚定不笑，酷感高级杂志封面构图。',{crop:'half',pos:'L',hair:'bun',tilt:-3,turn:0.75,back:true,outfit:'blazer',la:'relaxed',ra:'relaxed',props:['horizonSoft']}],
  ['half','指尖抵唇','SHH FINGER','56mm','f/1.6','中心特写','平视','ASTIA','食指轻抵下唇中央做嘘声或思考状，眼神带笑直视镜头，手部线条自然纵向延伸显脸瘦。',{crop:'half',pos:'C',sOff:0.08,hair:'bob',tilt:5,turn:0.05,outfit:'knit',la:'cupSip',ra:'relaxed',props:['bokehCircles']}],
  ['half','低头垂眸','QUIET LASH','56mm','f/1.4','三分偏左','微俯8°','NOSTALGIC Neg.','不看镜头，视线垂落看自己指尖或衣角，机位稍高拍出扇形眼睫毛与安静温柔的情绪张力。',{crop:'half',pos:'L',hair:'longWave',tilt:10,turn:0.32,down:true,outfit:'knit',la:'collar',ra:'collar',props:['horizonSoft']}],
  ['half','轻扶镜框','GLASSES TOUCH','35mm','f/2.0','三分偏右','平视','CLASSIC CHROME','佩戴细框眼镜时单手轻推镜架侧面，头微偏避开镜片正面反光，书卷文艺气质拉满。',{crop:'half',pos:'R',hair:'bob',tilt:-6,turn:-0.22,outfit:'shirt',la:'earTuck',ra:'relaxed',props:['horizonSoft']}],
  ['half','风吹乱发','WIND STRANDS','56mm','f/1.8','动态抓拍','平视','CLASSIC Neg.','风大时千万别等风停！任由几缕发丝吹过脸颊，手轻扶嘴角发丝连拍，凌乱生命力最动人。',{crop:'half',pos:'C',hair:'longWave',tilt:7,turn:0.2,outfit:'trench',la:'cheek',ra:'swingFwd',props:['breezeLines']}],
  ['half','耸肩摊手','CUTE SHRUG','35mm','f/2.2','中心对称','平视','PROVIA','双肩微耸、双手在身侧自然摊开做无辜俏皮表情，瞬间化解面对镜头的紧绷感。',{crop:'half',pos:'C',hair:'ponytail',tilt:8,turn:0,outfit:'hoodie',la:'peace',ra:'peace',props:['sparkles']}],
  ['half','单手叉腰','HALF HIP','35mm','f/2.2','三分偏左','微仰3°','REALA ACE','七分/半身裁切在腰际下方，单手叉腰把肘部支开形成三角形空隙，瞬间掐出纤细腰线。',{crop:'threequarter',pos:'L',hair:'longWave',tilt:-5,turn:0.2,outfit:'blazer',la:'hip',ra:'relaxed',legs:'standSide',props:['horizonSoft']}],
  ['half','手背托颌','BACKHAND CHIN','56mm','f/1.8','三分偏右','平视','ASTIA','手腕自然下垂用手背轻贴下巴下方，手指舒展放松不僵直，拍特写最优雅的手部姿态。',{crop:'half',pos:'R',hair:'shoulderLayer',tilt:-6,turn:-0.15,outfit:'knit',la:'relaxed',ra:'cheek',props:['bokehCircles']}],
  ['half','帽檐压低','CAP SHADOW','35mm','f/2.0','神秘光影','平视','CLASSIC Neg.','单手捏住棒球帽檐轻轻往下拉遮住半只眼睛，只露挺拔鼻梁与嘴角弧度，街头少年/少女感十足。',{crop:'half',pos:'L',hair:'cap',tilt:8,turn:0.35,down:true,outfit:'hoodie',la:'earTuck',ra:'pocket',props:['horizonSoft']}],
  ['half','直视情绪','PURE PORTRAIT','56mm','f/1.2','极简居中','平视','ACROS','全开大光圈极简背景，双肩一高一低微侧15度，嘴唇微张呼吸放松，直视镜头拍眼神穿透力。',{crop:'half',pos:'C',sOff:0.08,hair:'bob',tilt:-3,turn:0.08,outfit:'shirt',la:'relaxed',ra:'relaxed',props:[]}],

  // ==================== 3. 全身显瘦 (full: 041 - 060) ====================
  ['full','交叉迈步','STRIDE WALK','35mm','f/2.5','中心动态','腰平机位','REALA ACE','沿斜线朝镜头前方自然迈步，双腿呈倒V字三角形瞬间按快门，衣摆与手臂摆动最显腿长。',{crop:'full',pos:'C',hair:'ponytail',tilt:-3,turn:0.15,outfit:'blazer',la:'swingBack',ra:'bagHold',legs:'strideV',props:['groundLine']}],
  ['full','单脚点地','TOE TAP','23mm','f/2.5','三分偏左','腰平机位','PROVIA','重心落在一只脚，另一只脚向斜前方伸出脚尖轻点地面；利用X-T5翻折屏腰平取景拉长小腿。',{crop:'full',pos:'L',hair:'bob',tilt:-5,turn:0.1,outfit:'blazer',la:'hip',ra:'bagHold',legs:'frontToeTap',props:['groundLine']}],
  ['full','插兜A字站','POCKET COOL','23mm','f/2.8','中心低机位','膝盖仰拍','CLASSIC CHROME','风衣或阔腿裤双手插兜，双脚分开成A字站稳身体微后仰；低机位仰拍5度气场一米八。',{crop:'full',pos:'C',hair:'bun',tilt:-4,turn:-0.15,outfit:'trench',la:'pocket',ra:'pocket',legs:'wideAStance',props:['archBg']}],
  ['full','S型斜立','S CURVE','35mm','f/2.2','三分偏右','腰平机位','ASTIA','髋部向一侧顶出、肩膀向反方向微倾形成自然S曲线，单手轻抚大腿外侧或拎包。',{crop:'full',pos:'R',hair:'longWave',tilt:6,turn:-0.2,outfit:'dress',la:'hip',ra:'bagHold',legs:'crossTap',props:['groundLine']}],
  ['full','提裙旋转','SKIRT SPIN','35mm','f/2.2','中心构图','腰平机位','ASTIA','双手轻捏裙摆两侧原地小幅摆转，快门设在1/500s以上定格飞扬裙角与发丝，灵动不刻意。',{crop:'full',pos:'C',hair:'longWave',tilt:6,turn:0.15,outfit:'dressWide',la:'skirt',ra:'skirt',legs:'spinStep',props:['groundArc']}],
  ['full','墙角屈膝','WALL LEAN','23mm','f/2.8','三分偏左','腰平机位','CLASSIC CHROME','后背轻贴墙面，一只脚屈膝踩墙打破僵硬直线；脚底紧贴画面下边缘下方只留一指宽。',{crop:'full',pos:'L',hair:'cap',tilt:5,turn:0.35,outfit:'trench',la:'pocket',ra:'pocket',legs:'wallBend',props:['wallLeft']}],
  ['full','扶帽迎风','WIND HAT','35mm','f/2.5','三分留白','腰平机位','NOSTALGIC Neg.','宽檐帽是最强全身道具，单手轻按帽檐迎风侧立，风吹裙摆方向留出三分之二空间。',{crop:'full',pos:'L',hair:'longWave',tilt:-5,turn:0.45,outfit:'dressWide',la:'hat',ra:'skirt',legs:'standGrace',props:['sunHat','seaHorizon']}],
  ['full','双手背手','BEHIND BACK','35mm','f/2.2','三分偏右','平视','REALA ACE','双手背在身后身体微向前倾5度仰头看镜头，肩膀自然打开不驼背，邻家少女感满满。',{crop:'full',pos:'R',hair:'ponytail',tilt:-6,turn:-0.2,outfit:'dress',la:'behind',ra:'behind',legs:'crossTap',props:['treeLeft']}],
  ['full','侧身大步','SIDE STRIDE','35mm','f/2.8','运动前留白','腰平机位','CLASSIC Neg.','纯侧面横向大步走过画面，步幅迈到比平时大1.2倍定格大三角腿距，前方留白更有动势。',{crop:'full',pos:'L',hair:'longWave',tilt:-2,turn:0.7,outfit:'trench',la:'swingBack',ra:'swingFwd',legs:'sideStride',props:['groundLine']}],
  ['full','俏皮踢步','KICK STEP','23mm','f/2.8','中心活力','低机位','PROVIA','单腿站稳另一只脚向斜前方轻快踢出一步同时张开双臂保持平衡，全身线条舒展有元气。',{crop:'full',pos:'C',hair:'ponytail',tilt:7,turn:0.15,outfit:'hoodie',la:'peace',ra:'swingFwd',legs:'sideStride',props:['groundLine']}],
  ['full','背影回望','WALK AWAY','35mm','f/2.2','纵深引导','腰平机位','CLASSIC Neg.','顺着走廊或林荫道背向镜头往前走三步，不停脚直接向后侧转头看镜头，纵深与眼神兼得。',{crop:'full',pos:'C',hair:'longWave',tilt:5,turn:-0.55,back:true,outfit:'trench',la:'swingBack',ra:'bagHold',legs:'walkBackStep',props:['alleyLines']}],
  ['full','低拍蓝天','SKY HERO','23mm','f/4.0','对角天空','贴膝仰拍','PROVIA','翻开X-T5翻折屏贴近膝盖仰拍，用干净天空做背景彻底避开路人，切记提醒模特微收下巴！',{crop:'full',pos:'C',hair:'cap',tilt:6,turn:0.2,down:true,outfit:'hoodie',la:'earTuck',ra:'pocket',legs:'strideV',props:['buildingSky']}],
  ['full','交叉站腿','CROSS LEGS','35mm','f/2.2','三分偏左','腰平机位','CLASSIC CHROME','正面站立时将前腿交叉叠在后腿斜前方脚尖点地，视觉上双腿合并拉长且消除O型腿顾虑。',{crop:'full',pos:'L',hair:'shoulderLayer',tilt:-4,turn:0.12,outfit:'blazer',la:'collar',ra:'bagHold',legs:'crossTap',props:['groundLine']}],
  ['full','双臂伸展','STRETCH SKY','23mm','f/3.2','大场景三分','低机位','Velvia','面朝开阔风景双臂高举伸懒腰，肋骨上提自然拉长腰身比例，适合山海草原大景。',{crop:'full',pos:'R',hair:'longWave',tilt:-8,turn:-0.65,back:true,outfit:'dress',la:'skyUp',ra:'skyUp',legs:'standGrace',props:['seaHorizon']}],
  ['full','斜倚柱边','PILLAR LEAN','35mm','f/2.2','垂直框架','腰平机位','CLASSIC Neg.','单肩斜靠建筑廊柱，外侧手插兜、外侧脚交叉点地，利用垂直柱线衬托修长身形。',{crop:'full',pos:'L',hair:'bob',tilt:6,turn:0.25,outfit:'trench',la:'wall',ra:'pocket',legs:'crossTap',props:['doorFrameLeft']}],
  ['full','手拎帆布包','TOTE SWING','35mm','f/2.5','中心偏右','腰平机位','REALA ACE','双手在身前共同握住帆布包带微侧身站立，自然遮挡小腹，日杂穿搭博主最爱万能站姿。',{crop:'full',pos:'R',hair:'bob',tilt:-5,turn:-0.15,outfit:'shirt',la:'camChest',ra:'camChest',legs:'frontToeTap',props:['groundLine']}],
  ['full','转身甩发','TURN FLARE','35mm','f/2.5','动态中心','腰平机位','CLASSIC Neg.','从背对镜头快速180度转身面向镜头，风衣下摆与长发同时甩开弧度，连拍抓最飒一帧。',{crop:'full',pos:'C',hair:'longWave',tilt:-5,turn:0.28,outfit:'trench',la:'skirt',ra:'swingFwd',legs:'spinStep',props:['breezeLines','groundLine']}],
  ['full','栏杆斜倚','RAIL FULL','23mm','f/2.8','三分偏右','腰平机位','PROVIA','背靠横栏杆双肘向后搭在栏杆上，一只脚向前伸出脚跟点地，腿长直接拉满下半屏。',{crop:'full',pos:'R',hair:'shoulderLayer',tilt:-4,turn:-0.18,outfit:'blazer',la:'rail',ra:'rail',legs:'frontToeTap',props:['railingHoriz']}],
  ['full','外套搭肩','COAT DRAPE','35mm','f/2.5','中心酷飒','微仰5°','CLASSIC CHROME','单手勾住西装或风衣领口甩搭在肩后，另一只手插裤兜迈步，率性干练不挑身材。',{crop:'full',pos:'C',hair:'bun',tilt:-4,turn:0.22,outfit:'shirt',la:'earTuck',ra:'pocket',legs:'strideV',props:['groundLine']}],
  ['full','极简小人景','MINIMAL WIDE','23mm','f/4.0','右下九宫点','平视','CLASSIC CHROME','人物只占画面五分之一高度置于右下角，上方留大片纯净建筑墙面或天空，高级感拉满。',{crop:'full',pos:'R',sOff:-0.12,yOff:68,hair:'longWave',tilt:-6,turn:-0.7,outfit:'dress',la:'relaxed',ra:'skirt',legs:'standGrace',props:['seaHorizonLow']}],

  // ==================== 4. 坐姿台阶 (sit: 061 - 080) ====================
  ['sit','台阶错落','STAIR ASYM','35mm','f/2.2','对角延伸','微仰机位','CLASSIC Neg.','坐高一级台阶，双腿一高一低向画面左下角延伸拉长比例；切忌双脚并拢缩成一团。',{crop:'full',pos:'R',hair:'longWave',tilt:-5,turn:-0.2,outfit:'shirt',la:'knee',ra:'backProp',legs:'stairAsym',props:['stairsDiag']}],
  ['sit','抱膝侧坐','KNEE HUG','35mm','f/2.0','草坪三分','平视','NOSTALGIC Neg.','侧坐屈膝，双臂环抱膝盖下巴轻搁在膝头；侧45度拍摄避开正面走光与露脚底。',{crop:'full',pos:'L',yOff:52,hair:'shoulderLayer',tilt:6,turn:0.25,outfit:'knit',la:'foldL',ra:'knee',legs:'hugSit',props:['lawnMat']}],
  ['sit','长椅斜伸','BENCH SLANT','35mm','f/2.2','三分偏右','腰平机位','NOSTALGIC Neg.','只坐长椅前三分之一边缘，双臂展开搭在椅背上，双腿向对角侧斜伸显腿修长。',{crop:'full',pos:'R',yOff:22,hair:'shoulderLayer',tilt:-6,turn:-0.2,outfit:'knit',la:'rail',ra:'rail',legs:'sitExtendLeft',props:['parkBench']}],
  ['sit','高凳一高一低','STOOL PERCH','35mm','f/2.2','三分偏左','腰平机位','CLASSIC CHROME','高脚凳黄金法则：一脚踩踏板、一脚自然下垂点地，上下错落形成修长折线。',{crop:'full',pos:'L',hair:'bob',tilt:-4,turn:0.2,outfit:'blazer',la:'knee',ra:'hip',legs:'stoolOneUp',props:['highStool']}],
  ['sit','蹲姿伸手','CROUCH PLAY','35mm','f/2.0','低机位互动','蹲平视','CLASSIC Neg.','侧身一脚全踩一脚垫脚尖高低蹲下，伸手逗猫或轻触花草；摄影师务必同步蹲低平视！',{crop:'full',pos:'L',yOff:65,hair:'bob',tilt:8,turn:0.55,outfit:'hoodie',la:'knee',ra:'reachOut',legs:'crouchSide',props:['catRight','groundLine']}],
  ['sit','台阶托腮','STAIR CHIN','35mm','f/2.0','中心三角形','平视','ASTIA','曲膝坐在台阶上，双肘直接撑在双膝盖上双手托腮看镜头，构图稳定且显脸小。',{crop:'full',pos:'C',yOff:18,hair:'bob',tilt:3,turn:0,outfit:'knit',la:'chinCup',ra:'chinCup',legs:'stairAsym',props:['stepsHoriz']}],
  ['sit','后撑仰望','LEAN BACK SIT','23mm','f/2.5','对角舒展','低视角','PROVIA','坐在草坪或宽台阶上双手向后撑地，上半身微后仰、双腿向斜前方伸直，松弛假日感。',{crop:'full',pos:'R',yOff:24,hair:'longWave',tilt:-10,turn:-0.35,outfit:'shirt',la:'backProp',ra:'backProp',legs:'sitExtendLeft',props:['lawnMat']}],
  ['sit','台阶俯拍','STAIR HIGH','35mm','f/2.2','高机位对角','俯拍30°','CLASSIC Neg.','摄影师站高三级台阶俯拍坐姿模特抬头看镜头，阶梯线条铺满整张背景极有几何感。',{crop:'threequarter',pos:'C',hair:'longWave',tilt:-9,turn:0.15,outfit:'hoodie',la:'knee',ra:'peace',legs:'stairAsym',props:['stepsHoriz']}],
  ['sit','高低蹲托腮','SQUAT CHIN','35mm','f/2.0','街头中心','蹲平视','CLASSIC CHROME','街边马路牙子单膝高单膝低蹲坐，单手撑膝托腮歪头看镜头，少年感街拍必杀技。',{crop:'full',pos:'C',yOff:62,hair:'cap',tilt:-7,turn:0.15,outfit:'hoodie',la:'cheek',ra:'knee',legs:'crouchSide',props:['groundLine']}],
  ['sit','长椅看书','BENCH READ','35mm','f/2.0','三分偏左','平视','CLASSIC CHROME','坐在公园长椅一端翘腿低头翻书，长椅另一端留空给光影与落叶，文艺叙事拉满。',{crop:'full',pos:'L',yOff:18,hair:'beret',tilt:8,turn:0.3,down:true,outfit:'trench',la:'bookL',ra:'bookR',legs:'stoolOneUp',props:['parkBench','openBook']}],
  ['sit','石阶系鞋带','TIE LACE','35mm','f/2.2','自然抓拍','蹲平视','REALA ACE','坐在台阶上俯身假装整理鞋带或袜口，发丝自然垂落脸侧，抬头看镜头一笑瞬间抓拍。',{crop:'full',pos:'C',yOff:25,hair:'ponytail',tilt:9,turn:0.25,outfit:'shirt',la:'knee',ra:'knee',legs:'stairAsym',props:['stairsDiag']}],
  ['sit','窗台侧坐','SILL SIT','35mm','f/2.0','逆光窗景','平视','NOSTALGIC Neg.','半坐在低矮飘窗或咖啡馆窗台边缘，侧身屈起一腿，利用窗框把人物框在画面黄金点。',{crop:'full',pos:'R',yOff:16,hair:'longWave',tilt:-5,turn:-0.45,outfit:'dress',la:'wall',ra:'knee',legs:'stairAsym',props:['windowLeft']}],
  ['sit','双肘撑膝','ELBOW KNEES','35mm','f/2.2','中心酷感','低机位','CLASSIC Neg.','坐在台阶上双脚分开踩下一级，上身前倾双肘支在膝盖上十指轻扣，眼神酷飒有故事感。',{crop:'full',pos:'C',yOff:20,hair:'shortMale',tilt:4,turn:0.1,outfit:'blazer',la:'knee',ra:'knee',legs:'wideAStance',props:['stepsHoriz']}],
  ['sit','野餐斜卧','PICNIC LEAN','35mm','f/2.2','水平舒展','低平视','ASTIA','单手撑在野餐垫上侧身斜坐，双腿同向微曲叠放，另一只手轻拈水果或花朵。',{crop:'full',pos:'R',yOff:48,hair:'longWave',tilt:-8,turn:-0.25,outfit:'dress',la:'backProp',ra:'collar',legs:'sitExtendLeft',props:['lawnMat']}],
  ['sit','椅背反坐','CHAIR REVERSE','35mm','f/2.0','中心创意','平视','CLASSIC CHROME','把木椅反过来跨坐，双臂交叠搭在椅背顶端把下巴搁在手背上，室内棚拍/咖啡馆绝佳姿势。',{crop:'threequarter',pos:'C',yOff:22,hair:'bob',tilt:4,turn:0.08,outfit:'shirt',la:'foldL',ra:'foldR',legs:'wideAStance',props:['parkBench']}],
  ['sit','楼梯转角坐','CORNER STEP','23mm','f/2.5','折线引导','微仰','CLASSIC Neg.','坐在旋转楼梯或折角台阶拐弯处，身体顺扶手方向微倾，扶手曲线直引向人物面部。',{crop:'full',pos:'L',yOff:18,hair:'shoulderLayer',tilt:-5,turn:0.3,outfit:'blazer',la:'rail',ra:'knee',legs:'stairAsym',props:['stairsDiag','bridgeRailDiag']}],
  ['sit','坐地伸单腿','FLOOR EXTEND','23mm','f/2.5','对角拉腿','贴地平拍','PROVIA','展厅或木地板坐地：一腿盘曲支撑、另一条腿向镜头前下角伸直，广角透视秒变大长腿。',{crop:'full',pos:'R',yOff:45,hair:'bun',tilt:-6,turn:-0.2,outfit:'knit',la:'knee',ra:'backProp',legs:'sitExtendLeft',props:['groundLine']}],
  ['sit','长椅回眸','BENCH BACK','56mm','f/1.8','背影三分','平视','NOSTALGIC Neg.','从长椅后方拍摄人物背影，模特手搭椅背边缘转头回看镜头，前景椅背虚化很有层次。',{crop:'half',pos:'R',hair:'longWave',tilt:5,turn:-0.55,back:true,outfit:'knit',la:'rail',ra:'rail',props:['railingHoriz']}],
  ['sit','台阶伸懒腰','STAIR STRETCH','23mm','f/2.8','活力对角','微仰','PROVIA','坐在开阔大台阶中央双臂向上舒展伸懒腰，双腿斜放，打破沉闷建筑线条。',{crop:'full',pos:'C',yOff:16,hair:'ponytail',tilt:-7,turn:0.15,outfit:'hoodie',la:'skyUp',ra:'skyUp',legs:'stairAsym',props:['stepsHoriz']}],
  ['sit','树荫石墩坐','SHADE PERCH','35mm','f/2.0','斑驳树影','平视','REALA ACE','坐在路边石墩或矮墙上，双脚悬空微晃或交叉，抬头看树叶缝隙漏下的阳光。',{crop:'full',pos:'R',yOff:16,hair:'bob',tilt:-8,turn:-0.3,outfit:'dress',la:'backProp',ra:'backProp',legs:'stoolOneUp',props:['treeLeft','groundLine']}],

  // ==================== 5. 街头松弛 (street: 081 - 100) ====================
  ['street','斑马线抓拍','CROSSWALK','35mm','f/2.8','运动前留白','腰平跟拍','CLASSIC Neg.','过马路时摄影师在侧面同步横移连拍，行进前方留更多空间，抓迈步摆臂不看镜头的松弛感。',{crop:'full',pos:'L',hair:'longWave',tilt:-2,turn:0.65,outfit:'trench',la:'swingBack',ra:'swingFwd',legs:'sideStride',props:['zebraLines']}],
  ['street','街角偶遇','CORNER TURN','23mm','f/2.5','建筑二分','平视','CLASSIC CHROME','街角墙面把画面一分为二（半边墙半边街景纵深），人物刚绕过转角回头偶遇镜头。',{crop:'full',pos:'C',hair:'bob',tilt:5,turn:-0.35,outfit:'blazer',la:'swingBack',ra:'collar',legs:'strideV',props:['streetCorner']}],
  ['street','站牌等车','BUS STOP','23mm','f/2.8','垂直引导','平视','CLASSIC Neg.','站在复古公交站牌旁侧头看向来车方向，利用站牌垂直线稳住构图，日剧故事感拉满。',{crop:'full',pos:'R',hair:'bob',tilt:-3,turn:-0.6,outfit:'trench',la:'cupSip',ra:'bagHold',legs:'standGrace',props:['busStopSign']}],
  ['street','耳机漫步','MUSIC WALK','35mm','f/2.2','七分偏左','平视','REALA ACE','头戴复古耳机边走边单手轻扶耳罩微微低头，七分身景别（膝盖以上）最有日杂街拍味。',{crop:'threequarter',pos:'L',hair:'shoulderLayer',tilt:7,turn:0.3,down:true,outfit:'hoodie',la:'earphone',ra:'pocket',legs:'strideV',props:['headphones','streetBg']}],
  ['street','透明伞回眸','RAIN UMBRELLA','35mm','f/2.0','伞骨框景','平视','ETERNA','阴雨天透明长柄伞既不挡脸光又能做头顶画框，肩扛伞柄回眸一笑电影感封神。',{crop:'threequarter',pos:'R',hair:'longWave',tilt:-5,turn:-0.35,outfit:'trench',la:'umbrella',ra:'umbrella',legs:'standSide',props:['umbrellaDome']}],
  ['street','单车停靠','BIKE PAUSE','23mm','f/2.5','水平三分','腰平机位','PROVIA','双手扶单车把单腿撑地侧靠，车轮几何线条填充下半画面，告别全身照空洞感。',{crop:'full',pos:'C',hair:'ponytail',tilt:-4,turn:0.25,outfit:'shirt',la:'rail',ra:'rail',legs:'crossTap',props:['bicycle']}],
  ['street','天桥俯拍','BRIDGE OVER','35mm','f/2.2','高机位对角','俯拍20°','CLASSIC Neg.','摄影师站在天桥高几级处俯拍，斜向栏杆切过画面，人物倚栏抬头看镜头干净避开杂景。',{crop:'threequarter',pos:'L',hair:'ponytail',tilt:-8,turn:0.2,outfit:'hoodie',la:'rail',ra:'rail',legs:'standSide',props:['bridgeRailDiag']}],
  ['street','推门出立','CAFE EXIT','23mm','f/2.8','门框构图','平视','NOSTALGIC Neg.','摄影师先出门等在门侧，抓拍女友单手推开木门迈出第一步抬头找你的瞬间，表情最真。',{crop:'full',pos:'C',hair:'bob',tilt:-3,turn:0.2,outfit:'trench',la:'wall',ra:'bagHold',legs:'strideV',props:['cafeDoorFrame']}],
  ['street','书店选物','SHOP BROWSE','35mm','f/2.0','货架前景','平视','NOSTALGIC Neg.','杂货店或书架旁侧身抬手抽书，利用前排货架做虚化前景，富士经典负片直出神图。',{crop:'threequarter',pos:'C',hair:'bun',tilt:-6,turn:0.65,outfit:'knit',la:'relaxed',ra:'reachOut',legs:'standSide',props:['shelvesRight']}],
  ['street','路牌指路','STREET SIGN','23mm','f/3.2','斜向呼应','微仰10°','PROVIA','遇到好看的路牌，人物站在右下角抬头指向左上角路牌，形成斜向视觉动线。',{crop:'threequarter',pos:'R',hair:'cap',tilt:-12,turn:-0.55,outfit:'shirt',la:'sunBrow',ra:'pocket',legs:'standSide',props:['streetSignTopLeft']}],
  ['street','冰咖随行','ICED WALK','35mm','f/2.2','三分偏右','平视','CLASSIC Neg.','外带冰美式是街拍救手神器！一手插兜一手举杯靠近嘴边边走边看侧面，松弛感拉满。',{crop:'threequarter',pos:'R',hair:'shoulderLayer',tilt:-4,turn:-0.22,outfit:'blazer',la:'cupSip',ra:'pocket',legs:'strideV',props:['icedCupStraw','streetBg']}],
  ['street','橱窗倒影','GLASS MIRROR','35mm','f/2.0','实像+虚影','斜45°','CLASSIC CHROME','贴近橱窗玻璃45度斜拍，右侧人物实像与左侧玻璃倒影同框；减-0.7EV曝光反光更有质感。',{crop:'half',pos:'R',hair:'longWave',tilt:-4,turn:-0.65,outfit:'blazer',la:'wall',ra:'relaxed',props:['windowReflectLeft']}],
  ['street','拾级回看','STEP LOOK','35mm','f/2.5','阶梯纵深','低位仰拍','CLASSIC CHROME','老街石阶上摄影师在下方仰拍人物往上走并回头向下看的瞬间，横线层层递进。',{crop:'full',pos:'C',hair:'longWave',tilt:7,turn:-0.45,back:true,outfit:'blazer',la:'rail',ra:'bagHold',legs:'walkBackStep',props:['stepsHoriz']}],
  ['street','斑马线回眸','ZEBRA GLANCE','35mm','f/2.5','纵深中心','腰平跟拍','CLASSIC Neg.','摄影师走在前方倒退抓拍后方走斑马线的她，斑马线形成汇聚透视引导线直指主体。',{crop:'full',pos:'C',hair:'longWave',tilt:4,turn:-0.15,outfit:'trench',la:'collar',ra:'bagHold',legs:'strideV',props:['zebraLines']}],
  ['street','贩卖机选饮','VENDING PICK','23mm','f/2.2','日式街头','平视','CLASSIC Neg.','彩色自动贩卖机前微俯身伸手按按钮，贩卖机发光面板天然给面部补柔光，日系感拉满。',{crop:'full',pos:'L',hair:'bob',tilt:-4,turn:0.7,outfit:'hoodie',la:'pocket',ra:'reachOut',legs:'standSide',props:['shelvesRight']}],
  ['street','长焦压街','TELE STREET','56mm','f/1.8','空间压缩','十米远摄','ASTIA','用56mm站在马路对面或十米外远拍，压缩虚化车流背景，模特完全没有被怼脸拍的压迫感。',{crop:'half',pos:'L',hair:'longWave',tilt:6,turn:0.25,outfit:'trench',la:'collar',ra:'swingFwd',props:['breezeLines','bokehCircles']}],
  ['street','提袋过街','SHOPPING BAG','35mm','f/2.5','三分动态','腰平机位','REALA ACE','双手提着买完的面包纸袋或花袋轻快迈步，低头看一眼袋子再抬头笑，生活感十足。',{crop:'full',pos:'R',hair:'ponytail',tilt:5,turn:-0.25,outfit:'blazer',la:'swingBack',ra:'bagHold',legs:'strideV',props:['streetBg','groundLine']}],
  ['street','靠栏看街','OVERPASS VIEW','23mm','f/2.8','远眺背侧','平视','CLASSIC CHROME','站在天桥上俯瞰桥下车流，侧后方45度带入延伸天桥与远方城景，安静耐看。',{crop:'threequarter',pos:'R',hair:'longWave',tilt:-3,turn:-0.75,back:true,outfit:'trench',la:'rail',ra:'rail',legs:'standSide',props:['railingHoriz']}],
  ['street','整理围巾走','SCARF WALK','35mm','f/2.2','动态半身','平视','CLASSIC Neg.','边走边双手整理脖子上的围巾或衣领，手肘自然抬起打破直垂手臂的僵硬。',{crop:'threequarter',pos:'C',hair:'shoulderLayer',tilt:-5,turn:0.2,outfit:'trench',la:'collar',ra:'collar',legs:'strideV',props:['streetBg']}],
  ['street','街灯斜靠','LAMP LEAN','35mm','f/2.2','垂直三分','腰平机位','CLASSIC CHROME','单肩轻靠复古路灯杆，双手插大衣兜微仰头看天色，构图干净利落。',{crop:'full',pos:'L',hair:'beret',tilt:-6,turn:0.35,outfit:'trench',la:'pocket',ra:'pocket',legs:'crossTap',props:['busStopSign']}],

  // ==================== 6. 海边逆光 (sea: 101 - 120) ====================
  ['sea','海风扶帽','SEA HAT','35mm','f/2.5','右三留白','平视','PROVIA','单手轻按草帽帽檐迎海风侧立，海平线置于画面下三分线，切忌海平线歪斜或切脖子！',{crop:'threequarter',pos:'L',hair:'longWave',tilt:-5,turn:0.45,outfit:'dressWide',la:'hat',ra:'skirt',legs:'standSide',props:['sunHat','seaHorizon']}],
  ['sea','踏浪奔跑','WAVE RUN','35mm','f/2.8','动态海滩','腰平跟拍','PROVIA','沿着水线向前小跑并回头看镜头，1/1000s高速快门定格飞溅水花与飞扬裙摆。',{crop:'full',pos:'R',hair:'longWave',tilt:6,turn:-0.45,back:true,outfit:'dressWide',la:'swingBack',ra:'skirt',legs:'sideStride',props:['seaHorizonLow','groundArc']}],
  ['sea','落日大剪影','SUNSET SILH','23mm','f/4.0','大天空极简','低机位','Velvia','针对落日亮部测光减-1.5EV拍纯黑剪影！务必纯侧面且抬手与身体分离，剪影轮廓才好看。',{crop:'full',pos:'R',sOff:-0.1,yOff:55,hair:'longWave',tilt:-9,turn:-0.85,outfit:'dress',la:'skyUp',ra:'skirt',legs:'standGrace',props:['sunsetCircle','seaHorizonLow']}],
  ['sea','海边栏杆','COAST RAIL','23mm','f/2.8','三分偏右','平视','REALA ACE','侧身双肘轻搭海堤白色栏杆远眺大海，重心放后腿前腿点地，清透蓝调日系感。',{crop:'full',pos:'R',hair:'longWave',tilt:-4,turn:-0.65,outfit:'dress',la:'rail',ra:'rail',legs:'crossTap',props:['railingHoriz','seaHorizon']}],
  ['sea','张臂拥海','OPEN SEA','23mm','f/3.2','中心背影','平视','PROVIA','背对镜头面向辽阔大海张开双臂迎风深呼吸，发丝与衣角被海风吹起极具自由感。',{crop:'threequarter',pos:'C',hair:'longWave',tilt:-6,turn:0.1,back:true,outfit:'dressWide',la:'skyUp',ra:'skyUp',legs:'standGrace',props:['seaHorizon','breezeLines']}],
  ['sea','逆光金发','GOLDEN RIM','56mm','f/1.6','特写逆光','平视','NOSTALGIC Neg.','夕阳位于模特正后方偏侧，发丝被打出一圈金色轮廓光，面部适当+0.7EV曝光补偿保肤色通透。',{crop:'half',pos:'C',hair:'longWave',tilt:-6,turn:0.25,outfit:'dress',la:'earTuck',ra:'relaxed',props:['sunRaysLeft','seaHorizon']}],
  ['sea','提鞋赤脚','BAREFOOT WALK','35mm','f/2.5','三分漫步','低机位','ASTIA','一手拎着凉鞋一手提一点裙摆赤脚踩在退潮镜面沙滩上，低角度拍出沙滩倒影。',{crop:'full',pos:'L',hair:'ponytail',tilt:5,turn:0.3,outfit:'dress',la:'bagHold',ra:'skirt',legs:'strideV',props:['seaHorizonLow','groundLine']}],
  ['sea','礁石坐海','ROCK GAZE','35mm','f/2.5','对角海景','平视','CLASSIC CHROME','侧坐在海边礁石或防波堤上抱膝看海浪，阴天开启经典正片拍冷调孤独电影感。',{crop:'full',pos:'L',yOff:35,hair:'shoulderLayer',tilt:-4,turn:0.65,outfit:'knit',la:'foldL',ra:'knee',legs:'hugSit',props:['seaHorizon','groundArc']}],
  ['sea','呼喊大海','CALL OCEAN','35mm','f/2.2','侧颜留白','平视','PROVIA','双手拢在嘴边朝大海方向做呼喊状，侧脸轮廓生动有趣，面朝大海一侧留足三分之二海面。',{crop:'half',pos:'L',hair:'ponytail',tilt:-8,turn:0.8,outfit:'shirt',la:'cheek',ra:'cupSip',props:['seaHorizon','skyBirds']}],
  ['sea','弯腰拾贝','SHELL PICK','35mm','f/2.2','低机位互动','蹲平视','ASTIA','蹲在浅滩水边低头伸手触碰海水或捡贝壳，侧逆光在水面反射出星星点点碎钻散景。',{crop:'full',pos:'C',yOff:60,hair:'longWave',tilt:9,turn:0.45,down:true,outfit:'dress',la:'knee',ra:'reachOut',legs:'crouchSide',props:['seaHorizonLow','bokehCircles']}],
  ['sea','手托落日','HOLD SUN','35mm','f/5.6','借位创意','低视角','Velvia','缩光圈到f/5.6让夕阳轮廓清晰，伸出手掌借位托住远方落日，侧颜微笑拍趣味剪影。',{crop:'half',pos:'R',hair:'longWave',tilt:-5,turn:-0.75,outfit:'shirt',la:'wall',ra:'relaxed',props:['sunsetCircle','seaHorizon']}],
  ['sea','海风闭眼','OCEAN WIND','56mm','f/1.8','情绪特写','平视','CLASSIC Neg.','海风把长发全部吹向一侧时，闭眼微仰头单手轻按脖子发丝，胶片青蓝色调绝配。',{crop:'half',pos:'L',hair:'longWave',tilt:-10,turn:0.4,outfit:'shirt',la:'collar',ra:'relaxed',props:['breezeLines','seaHorizon']}],
  ['sea','海堤长椅','COAST BENCH','23mm','f/3.2','背影对称','平视','PROVIA','面朝大海坐在长椅中央只拍安静背影与两侧飞鸟海天，极简治愈系手机壁纸构图。',{crop:'full',pos:'C',yOff:22,hair:'bob',tilt:-4,turn:0.1,back:true,outfit:'shirt',la:'rail',ra:'rail',legs:'sitExtendLeft',props:['parkBench','seaHorizon','skyBirds']}],
  ['sea','防波堤漫步','PIER WALK','35mm','f/2.8','纵深中心','平视','CLASSIC CHROME','顺着延伸进大海的栈桥或防波堤往远处走，回头看镜头挥手，两侧栏杆形成强力汇聚线。',{crop:'full',pos:'C',hair:'longWave',tilt:5,turn:-0.45,back:true,outfit:'dress',la:'peace',ra:'skirt',legs:'walkBackStep',props:['alleyLines','seaHorizon']}],
  ['sea','草帽挡脸','HAT COVER','56mm','f/2.0','中心俏皮','平视','ASTIA','双手拿草帽遮住下半张脸只露出一双笑眼，背后是湛蓝大海虚化背景，防晒又出片。',{crop:'half',pos:'C',hair:'longWave',tilt:5,turn:0,outfit:'dress',la:'camEye',ra:'camEye',props:['seaHorizon']}],
  ['sea','逆光比心','SUNSET HEART','35mm','f/4.0','剪影创意','低机位','NOSTALGIC Neg.','把落日刚好框在双手比出的爱心中央，光晕从指缝溢出，浪漫氛围感直出免修。',{crop:'half',pos:'C',hair:'ponytail',tilt:-4,turn:0,outfit:'shirt',la:'camEye',ra:'camEye',props:['sunsetCircle','seaHorizon']}],
  ['sea','海岸回眸','BEACH GLANCE','56mm','f/1.8','三分偏左','平视','REALA ACE','海水作为干净纯色背景，侧身站立双手轻拢被风吹起的披肩回眸看镜头。',{crop:'half',pos:'L',hair:'longWave',tilt:6,turn:-0.4,back:true,outfit:'knit',la:'collar',ra:'collar',props:['seaHorizon','breezeLines']}],
  ['sea','仰头喝椰水','BEACH DRINK','35mm','f/2.2','假日半身','微仰5°','PROVIA','海滩度假手捧冰饮或椰青对蓝天畅饮，亮调曝光+0.7EV拍出夏日清爽汽水感。',{crop:'half',pos:'R',hair:'cap',tilt:-10,turn:-0.35,outfit:'shirt',la:'cupSip',ra:'cupSip',props:['icedCupStraw','seaHorizon']}],
  ['sea','长裙迎风立','DRESS BREEZE','23mm','f/2.8','三分大景','低机位','PROVIA','站在高处海崖或沙滩，双手微微拉起长裙两侧让海风灌满裙摆如翅膀展开。',{crop:'full',pos:'L',hair:'longWave',tilt:-6,turn:0.35,outfit:'dressWide',la:'skirt',ra:'skirt',legs:'standGrace',props:['seaHorizon','breezeLines']}],
  ['sea','蓝调时刻','BLUE HOUR','35mm','f/1.4','暮色冷暖','平视','CLASSIC Neg.','日落后15分钟天空呈深邃宝石蓝，全开f/1.4拍海边回眸特写，清冷电影感无可替代。',{crop:'half',pos:'R',hair:'shoulderLayer',tilt:-5,turn:-0.25,outfit:'knit',la:'collar',ra:'relaxed',props:['seaHorizon','bokehCircles']}],

  // ==================== 7. 室内窗光 (window: 121 - 140) ====================
  ['window','窗边侧影','WINDOW SIDE','56mm','f/1.6','窗框三分','平视','CLASSIC CHROME','靠近窗框利用柔和侧光勾勒五官立体感，明暗交界线让脸型瞬间小一圈。',{crop:'half',pos:'R',hair:'bun',tilt:-4,turn:-0.75,outfit:'shirt',la:'wall',ra:'relaxed',props:['windowLeft']}],
  ['window','伸手接光','CATCH LIGHT','56mm','f/1.8','光影互动','平视','NOSTALGIC Neg.','一束斜阳投在室内白墙上时，伸出手掌去承接光斑，侧脸看向手心光影极有诗意。',{crop:'half',pos:'R',hair:'longWave',tilt:-6,turn:-0.6,outfit:'shirt',la:'wall',ra:'relaxed',props:['sunRaysLeft']}],
  ['window','落地窗剪影','FLOOR WINDOW','23mm','f/4.0','对称框景','腰平机位','ACROS','大落地窗前切ACROS黑白模式，针对窗外亮景测光拍人物修长侧立剪影与地面拉长影子。',{crop:'full',pos:'C',hair:'bun',tilt:-4,turn:0.8,outfit:'dress',la:'relaxed',ra:'collar',legs:'standGrace',props:['cafeDoorFrame']}],
  ['window','展厅看画','GALLERY BACK','23mm','f/2.8','极简对称','腰平机位','CLASSIC CHROME','美术馆画作前居中背对镜头驻足观赏，双手背在身后或单手托腮，构图克制高级。',{crop:'full',pos:'C',hair:'bob',tilt:-4,turn:0.1,back:true,outfit:'blazer',la:'behind',ra:'behind',legs:'standGrace',props:['archBg']}],
  ['window','门框探头','DOOR PEEK','35mm','f/2.0','前景遮挡','平视','PROVIA','利用门框或墙体遮挡画面左三分之一，模特双手扶门边只探出上半身歪头看镜头。',{crop:'half',pos:'C',hair:'bob',tilt:-10,turn:-0.2,outfit:'knit',la:'wall',ra:'wall',props:['doorFrameLeft']}],
  ['window','窗台翻书','WINDOW BOOK','35mm','f/2.0','三分偏右','平视','CLASSIC CHROME','背靠明亮窗边双手捧书安静阅读，窗光从侧后方照亮书页反射回脸部天然反光板补光。',{crop:'half',pos:'R',hair:'shoulderLayer',tilt:8,turn:-0.35,down:true,outfit:'knit',la:'bookL',ra:'bookR',props:['windowLeft','openBook']}],
  ['window','对镜整理','MIRROR PREP','35mm','f/2.0','画中画镜框','斜侧机位','NOSTALGIC Neg.','摄影师从侧后方拍镜子里的正脸！模特抬手整理耳发或衣领，避开相机入镜更有电影窥视感。',{crop:'half',pos:'C',hair:'longWave',tilt:6,turn:0.15,outfit:'shirt',la:'earTuck',ra:'collar',props:['mirrorFrame']}],
  ['window','走廊纵深','HALLWAY LOOK','35mm','f/2.0','中心透视','平视','CLASSIC Neg.','酒店或老洋房长走廊中央侧身站立扶墙回看，两侧门框线条向中心汇聚纵深感极强。',{crop:'full',pos:'C',hair:'longWave',tilt:4,turn:-0.35,outfit:'dress',la:'wall',ra:'relaxed',legs:'crossTap',props:['alleyLines']}],
  ['window','沙发抱枕','COUCH HUG','35mm','f/1.8','居家松弛','平视','ASTIA','盘腿窝在家里沙发角落怀里抱一个软抱枕，下巴轻搁抱枕上笑看镜头，亲切零距离感。',{crop:'half',pos:'C',yOff:20,hair:'shoulderLayer',tilt:5,turn:0.05,outfit:'knit',la:'foldL',ra:'foldR',props:['table']}],
  ['window','飘窗抱膝','BAY WINDOW','23mm','f/2.2','窗景框架','平视','ETERNA','阴雨天赤脚坐在室内飘窗垫上抱膝望向窗外雨景，ETERNA低饱和色调自带文艺MV感。',{crop:'full',pos:'R',yOff:35,hair:'longWave',tilt:-4,turn:-0.65,outfit:'knit',la:'foldL',ra:'knee',legs:'hugSit',props:['windowLeft']}],
  ['window','晨光懒腰','MORNING WAKE','35mm','f/1.8','明亮高调','平视','ASTIA','白纱帘窗前+0.7EV过曝拍清透高调日系风，双臂微抬伸懒腰闭眼微笑。',{crop:'half',pos:'C',hair:'longWave',tilt:-7,turn:0.1,outfit:'shirt',la:'skyUp',ra:'earTuck',props:['sunRaysLeft']}],
  ['window','百叶窗光影','BLINDS LIGHT','56mm','f/1.8','条纹光影','平视','ACROS','利用百叶窗条纹光投在脸颊上，切ACROS黑白或经典负片，安静直视镜头张力十足。',{crop:'half',pos:'C',sOff:0.06,hair:'bob',tilt:-3,turn:0.15,outfit:'shirt',la:'cheek',ra:'relaxed',props:['windowLeft']}],
  ['window','地毯听歌','VINYL FLOOR','35mm','f/2.0','居家俯拍','微俯15°','NOSTALGIC Neg.','坐在客厅木地板地毯上后背靠沙发沿，手里拿着唱片封套歪头看，复古松弛。',{crop:'threequarter',pos:'L',yOff:35,hair:'bob',tilt:7,turn:0.2,outfit:'hoodie',la:'bookL',ra:'bookR',legs:'hugSit',props:['openBook','groundLine']}],
  ['window','楼梯俯视','SPIRAL STAIR','23mm','f/2.8','几何螺旋','俯拍','CLASSIC CHROME','从室内楼梯上一层向下俯拍，人物手扶栏杆抬头望上来，螺旋线条环绕主体。',{crop:'threequarter',pos:'C',hair:'longWave',tilt:-10,turn:0.15,outfit:'dress',la:'rail',ra:'relaxed',legs:'standSide',props:['bridgeRailDiag']}],
  ['window','插花侧影','VASE FLORA','56mm','f/1.8','日常温柔','平视','ASTIA','站在木桌花瓶旁双手轻修剪或摆弄花枝，低头浅笑不看镜头，岁月静好居家感。',{crop:'half',pos:'R',hair:'bun',tilt:7,turn:-0.55,down:true,outfit:'shirt',la:'cupSip',ra:'tableRest',props:['table','glassRight']}],
  ['window','白墙极简','WHITE WALL','56mm','f/2.0','大面积留白','平视','REALA ACE','家里随便一面干净白墙就能拍写真！人物只占下三分之二偏左，上方留白清爽高级。',{crop:'half',pos:'L',yOff:30,hair:'bob',tilt:6,turn:0.2,outfit:'knit',la:'peace',ra:'relaxed',props:[]}],
  ['window','隔纱朦胧','CURTAIN VEIL','56mm','f/1.4','柔焦前景','平视','ASTIA','把一层白色透光窗纱拉到镜头前遮半边做天然柔焦前景，人物在纱后轻抚纱帘看镜头。',{crop:'half',pos:'R',hair:'longWave',tilt:-5,turn:-0.2,outfit:'dress',la:'wall',ra:'collar',props:['doorFrameLeft']}],
  ['window','台灯夜读','DESK LAMP','35mm','f/1.4','暖光局部','平视','NOSTALGIC Neg.','关掉房间顶灯只开一盏暖黄台灯，单手托腮低头看桌面笔记本，暖调伦勃朗光极美。',{crop:'half',pos:'L',hair:'shoulderLayer',tilt:8,turn:0.35,down:true,outfit:'knit',la:'cheek',ra:'tableRest',props:['table','pendantLamp','openBook']}],
  ['window','手贴玻璃','GLASS TOUCH','56mm','f/1.6','前景手指','平视','CLASSIC Neg.','手指轻贴在窗玻璃上，焦点对准玻璃后的眼睛，前景指尖微虚带出空间亲密感。',{crop:'half',pos:'C',hair:'longWave',tilt:-4,turn:-0.15,outfit:'knit',la:'wall',ra:'relaxed',props:['windowReflectLeft']}],
  ['window','展厅长椅','MUSEUM SIT','23mm','f/2.8','对称留白','腰平机位','CLASSIC CHROME','美术馆中央长凳独坐侧头看展品，左右严格对称构图，自带电影截图高级质感。',{crop:'full',pos:'C',yOff:22,hair:'bun',tilt:-5,turn:0.55,outfit:'trench',la:'knee',ra:'knee',legs:'stoolOneUp',props:['parkBench','archBg']}],

  // ==================== 8. 夜景霓虹 (night: 141 - 160) ====================
  ['night','霓虹侧颜','NEON PROFILE','35mm','f/1.4','借招牌光','平视','CLASSIC Neg.','夜晚千万别站路灯正下方（会有眼袋顶光阴影）！站发光店招侧前方45度借侧光拍侧颜最立体。',{crop:'half',pos:'L',hair:'longWave',tilt:-5,turn:0.55,outfit:'blazer',la:'collar',ra:'relaxed',props:['bokehCircles']}],
  ['night','车流散景','BOKEH GLANCE','56mm','f/1.2','光斑背景','平视','CLASSIC Neg.','站在人行道边缘借商铺光补亮脸部，背后远处十字路口车灯全开f/1.2化作梦幻五彩大光斑。',{crop:'half',pos:'R',hair:'longWave',tilt:6,turn:-0.45,back:true,outfit:'trench',la:'relaxed',ra:'collar',props:['bokehCircles']}],
  ['night','便利店暖光','MART WINDOW','35mm','f/1.4','冷暖撞色','平视','CLASSIC Neg.','夜晚24小时便利店明亮玻璃窗前站立，室内暖白光打亮人物轮廓与街面冷蓝夜色形成绝佳冷暖对比。',{crop:'threequarter',pos:'C',hair:'bob',tilt:-4,turn:0.2,outfit:'hoodie',la:'cupSip',ra:'pocket',legs:'standGrace',props:['cafeDoorFrame','icedCupStraw']}],
  ['night','仙女棒捧光','SPARKLER','35mm','f/1.4','自发光补脸','平视','NOSTALGIC Neg.','双手拿点燃的仙女棒放在胸前偏下30厘米（天然暖光补亮全脸！），低头看花火灿烂微笑。',{crop:'half',pos:'C',hair:'longWave',tilt:8,turn:0.1,down:true,outfit:'knit',la:'mugWarm',ra:'mugWarm',props:['sparkles','bokehCircles']}],
  ['night','手机补脸光','PHONE GLOW','35mm','f/1.4','屏幕柔光','平视','CLASSIC CHROME','漆黑街头没有光源时，把手机调出白底橙色图片捧在胸前看手机，天然柔和面光立刻救场！',{crop:'half',pos:'L',hair:'shoulderLayer',tilt:9,turn:0.35,down:true,outfit:'trench',la:'bookL',ra:'bookR',props:['bokehCircles']}],
  ['night','路灯仰望','STREETLIGHT','35mm','f/1.6','逆光光晕','微仰10°','NOSTALGIC Neg.','站在暖黄路灯斜下方抬头仰望夜空（落雪或细雨夜绝杀），让路灯在发顶形成金色光晕。',{crop:'half',pos:'R',hair:'longWave',tilt:-13,turn:-0.65,outfit:'trench',la:'collar',ra:'collar',props:['pendantLamp','bokehCircles']}],
  ['night','夜市递小吃','NIGHT MARKET','23mm','f/1.8','烟火互动','平视','CLASSIC Neg.','热闹夜市摊位前一边走一边回头把手里小吃递向镜头，烟火气与鲜活表情满分。',{crop:'half',pos:'C',hair:'ponytail',tilt:6,turn:-0.3,back:true,outfit:'hoodie',la:'cupSip',ra:'peace',props:['bokehCircles','sparkles']}],
  ['night','天桥车轨','BRIDGE NIGHT','23mm','f/2.8','慢门动静','平视','CLASSIC Neg.','X-T5强大的7档防抖手持1/4秒慢门！模特双手扶稳天桥栏杆不动，桥下车灯拉出流动光轨。',{crop:'threequarter',pos:'R',hair:'longWave',tilt:-3,turn:-0.7,back:true,outfit:'trench',la:'rail',ra:'rail',legs:'standSide',props:['bridgeRailDiag','alleyLines']}],
  ['night','清吧微醺','BAR NIGHT','35mm','f/1.4','暖暗氛围','平视','NOSTALGIC Neg.','小酒馆桌面放一盏小烛台补底光，单手托腮手执高脚杯轻轻晃动，眼神迷离微醺感。',{crop:'half',pos:'L',hair:'longWave',tilt:-7,turn:0.15,outfit:'dress',la:'cheek',ra:'cupSip',props:['table','glassRight','bokehCircles']}],
  ['night','雨夜透明伞','RAIN NEON','35mm','f/1.4','霓虹雨滴','平视','ETERNA','夜晚撑透明伞站在红色霓虹灯下，伞面水珠折射出彩色光斑，回眸一眼直接像王家卫电影。',{crop:'half',pos:'C',hair:'longWave',tilt:-5,turn:-0.25,outfit:'trench',la:'umbrella',ra:'umbrella',props:['umbrellaDome','bokehCircles']}],
  ['night','江边夜风','RIVER NIGHT','35mm','f/1.4','对岸灯火','平视','CLASSIC Neg.','背靠江边栏杆对岸高楼万家灯火全开光圈虚化成璀璨星河，双手拢紧大衣领口看镜头。',{crop:'half',pos:'R',hair:'shoulderLayer',tilt:-5,turn:-0.15,outfit:'trench',la:'collar',ra:'collar',props:['railingHoriz','bokehCircles']}],
  ['night','夜街过马路','NIGHT CROSS','35mm','f/1.4','车灯逆光','腰平跟拍','CLASSIC Neg.','利用等红灯汽车前大灯做超强逆光勾勒全身轮廓与地面长影，大步走过斑马线气场炸裂。',{crop:'full',pos:'L',hair:'longWave',tilt:-3,turn:0.65,outfit:'trench',la:'swingBack',ra:'bagHold',legs:'sideStride',props:['zebraLines','bokehCircles']}],
  ['night','隔窗雨滴','RAINY GLASS','56mm','f/1.4','焦外光斑','平视','CLASSIC Neg.','雨夜坐在出租车后排或街边窗内望向窗外霓虹，玻璃上的雨滴与街灯交织成油画质感。',{crop:'half',pos:'R',hair:'bob',tilt:-6,turn:-0.65,outfit:'blazer',la:'cheek',ra:'relaxed',props:['windowReflectLeft','bokehCircles']}],
  ['night','机顶闪光酷拍','FLASH SNAP','23mm','f/4.0','复古胶片闪光','平视','CLASSIC Neg.','涂鸦墙或夜街开启小闪光灯直打+慢速同步，歪头抬手轻挡闪光，千禧Y2K胶片味十足。',{crop:'half',pos:'C',hair:'cap',tilt:9,turn:-0.15,outfit:'hoodie',la:'sunBrow',ra:'pocket',props:['sparkles']}],
  ['night','灯牌仰拍','NEON SIGN UP','23mm','f/2.0','上下构图','微仰15°','CLASSIC Neg.','站在密集复古霓虹灯牌下方双臂插兜侧看，仰拍把五彩繁体灯牌全部收入上半屏。',{crop:'threequarter',pos:'R',hair:'bob',tilt:-8,turn:-0.4,outfit:'blazer',la:'pocket',ra:'pocket',legs:'wideAStance',props:['streetSignTopLeft','bokehCircles']}],
  ['night','旋转木马','CAROUSEL','56mm','f/1.4','暖金童话','平视','ASTIA','游乐园旋转木马做璀璨暖金背景，侧身手扶立柱微仰头闭眼微笑，梦幻少女感顶峰。',{crop:'half',pos:'L',hair:'longWave',tilt:-7,turn:0.25,outfit:'dress',la:'wall',ra:'collar',props:['bokehCircles','sparkles']}],
  ['night','街头等车','TAXI WAIT','35mm','f/1.4','三分叙事','平视','CLASSIC CHROME','站在夜色街边马路牙子上侧身低头看腕表或手机，远处虚化黄绿车灯充满都市孤独感。',{crop:'full',pos:'R',hair:'bun',tilt:6,turn:-0.5,down:true,outfit:'trench',la:'cupSip',ra:'bagHold',legs:'standGrace',props:['busStopSign','bokehCircles']}],
  ['night','夜风撩发','NIGHT BREEZE','56mm','f/1.4','三分偏左','平视','CLASSIC Neg.','借商场门口通透白光做面光，抬手将夜风吹乱的长发拨到脑后，眼神清冷看镜头。',{crop:'half',pos:'L',hair:'longWave',tilt:7,turn:0.2,outfit:'blazer',la:'earTuck',ra:'relaxed',props:['breezeLines','bokehCircles']}],
  ['night','橱窗驻足','NIGHT SHOP','35mm','f/1.6','背面轮廓光','平视','NOSTALGIC Neg.','站在夜晚亮灯精品店橱窗前看展品，橱窗暖光把整个人正面照亮，侧45度拍五官超柔和。',{crop:'threequarter',pos:'L',hair:'shoulderLayer',tilt:-4,turn:0.65,outfit:'trench',la:'behind',ra:'behind',legs:'standSide',props:['windowLeft']}],
  ['night','夜色回眸','MIDNIGHT TURN','56mm','f/1.2','极暗大光圈','平视','CLASSIC Neg.','走在幽暗巷口灯影交界处，仅让脸部迎受前方路灯光，回眸一瞬间按下快门。',{crop:'half',pos:'C',hair:'longWave',tilt:5,turn:-0.5,back:true,outfit:'trench',la:'relaxed',ra:'collar',props:['bokehCircles']}],

  // ==================== 9. 花草公园 (park: 161 - 180) ====================
  ['park','花束挡半脸','FLOWER MASK','56mm','f/1.6','中心偏左','平视','ASTIA','捧一束鲜花遮住一侧脸颊或下巴，只露微笑双眼，花瓣色彩与清透肤色相互映衬。',{crop:'half',pos:'L',hair:'longWave',tilt:6,turn:0.15,outfit:'dress',la:'mugWarm',ra:'mugWarm',props:['mugAtChin','sparkles']}],
  ['park','闭眼闻花','SCENT FLORA','56mm','f/1.6','侧颜治愈','平视','ASTIA','侧身低头闭上眼睛鼻子轻凑近手捧的花束，嘴角带笑，最温柔不出错的春日人像。',{crop:'half',pos:'R',hair:'shoulderLayer',tilt:9,turn:-0.65,down:true,outfit:'dress',la:'mugWarm',ra:'mugWarm',props:['mugAtChin']}],
  ['park','树后探身','TREE PEEK','35mm','f/2.0','树干前景','平视','PROVIA','躲在粗壮大树干后面双手扶树皮只探出半个身子歪头笑，森系灵动少女感拉满。',{crop:'half',pos:'C',hair:'ponytail',tilt:-11,turn:-0.2,outfit:'knit',la:'wall',ra:'wall',props:['treeLeft']}],
  ['park','树下乘凉','TREE SHADE','35mm','f/2.0','三分偏右','平视','REALA ACE','树干与垂枝做左上天然画框，站在树荫光斑交界处双手背在身后微仰头感受微风。',{crop:'full',pos:'R',hair:'ponytail',tilt:-7,turn:-0.25,outfit:'dress',la:'behind',ra:'behind',legs:'crossTap',props:['treeLeft']}],
  ['park','一叶障目','LEAF EYE','56mm','f/1.8','特写创意','平视','PROVIA','捡一片完整的银杏叶或枫叶单手遮住一只眼睛，另一只眼俏皮直视镜头，特写构图极吸睛。',{crop:'half',pos:'C',sOff:0.08,hair:'bob',tilt:6,turn:0.05,outfit:'knit',la:'peace',ra:'relaxed',props:['sparkles']}],
  ['park','抛洒落叶','LEAF TOSS','35mm','f/2.2','高速连拍','微仰5°','NOSTALGIC Neg.','抓一把金黄落叶向上高高抛起，切勿看手！低头或平视镜头开怀大笑，开启15fps连拍抓叶落。',{crop:'threequarter',pos:'C',hair:'longWave',tilt:-6,turn:0.1,outfit:'knit',la:'skyUp',ra:'skyUp',legs:'standGrace',props:['sparkles','breezeLines']}],
  ['park','花丛前景','FLORA FORE','56mm','f/1.4','梦幻虚化','平视','ASTIA','把镜头贴近前排一簇花朵拍虚化成前景彩雾，模特站在花丛后方两米轻抚花枝。',{crop:'half',pos:'R',hair:'longWave',tilt:-5,turn:-0.25,outfit:'dress',la:'cupSip',ra:'relaxed',props:['bokehCircles','treeLeft']}],
  ['park','草坪俯拍','LAWN LIE','35mm','f/2.0','对角躺姿','高举俯拍','ASTIA','躺在干净草坪或野餐布上，长发铺散开，单手遮额头阳光对着正上方镜头微笑。',{crop:'half',pos:'C',hair:'longWave',tilt:-12,turn:0.15,outfit:'dress',la:'sunBrow',ra:'earTuck',props:['lawnMat']}],
  ['park','林道漫步','FOREST PATH','35mm','f/2.2','纵深绿意','腰平机位','PROVIA','林荫小道中央边走边单手提裙摆回头，两侧绿树汇聚成天然绿色隧道。',{crop:'full',pos:'C',hair:'longWave',tilt:5,turn:-0.45,back:true,outfit:'dressWide',la:'swingBack',ra:'skirt',legs:'walkBackStep',props:['alleyLines','treeLeft']}],
  ['park','长椅看报','PARK PAPER','35mm','f/2.2','英伦文艺','平视','CLASSIC CHROME','坐在公园木长椅上双手展开英文报纸或画报遮到胸前，翘腿歪头从报纸上方看镜头。',{crop:'full',pos:'L',yOff:18,hair:'beret',tilt:-5,turn:0.2,outfit:'trench',la:'bookL',ra:'bookR',legs:'stoolOneUp',props:['parkBench','openBook']}],
  ['park','草坡奔跑','HILL RUN','23mm','f/3.2','大留白绿野','低机位','PROVIA','绿色缓坡与蓝天白云各占一半画面，人物在坡顶横向奔跑，宫崎骏动画夏天的感觉。',{crop:'full',pos:'R',sOff:-0.08,yOff:42,hair:'longWave',tilt:4,turn:-0.65,outfit:'dressWide',la:'swingBack',ra:'skirt',legs:'sideStride',props:['seaHorizonLow','skyBirds']}],
  ['park','蹲看野花','CROUCH FLOWER','35mm','f/2.0','侧面低拍','蹲平视','ASTIA','蹲在草地小花旁双手托腮歪头盯着地上的小花看，童趣又自然。',{crop:'full',pos:'L',yOff:62,hair:'bob',tilt:9,turn:0.55,down:true,outfit:'dress',la:'cheek',ra:'cheek',legs:'crouchSide',props:['lawnMat','sparkles']}],
  ['park','头顶捧花','CROWN FLORA','35mm','f/2.2','元气中心','微仰5°','PROVIA','双手把花束高举在头顶上方充当花冠遮阳，蓝天做干净纯底色，色彩明快讨喜。',{crop:'half',pos:'C',hair:'longWave',tilt:-4,turn:0.08,outfit:'dress',la:'heartUp',ra:'heartUp',props:['skyBirds']}],
  ['park','芦苇逆光','REED SUNSET','56mm','f/1.6','秋日暖金','平视','NOSTALGIC Neg.','夕阳逆光穿透芦苇荡泛起金边，模特站在芦苇间侧脸闭眼轻抚芦苇穗，秋日氛围封顶。',{crop:'half',pos:'L',hair:'longWave',tilt:-6,turn:0.55,outfit:'knit',la:'reachOut',ra:'collar',props:['sunRaysLeft','breezeLines']}],
  ['park','秋千侧坐','SWING SIT','35mm','f/2.0','垂直绳索','平视','ASTIA','双手握住秋千绳索微侧身坐稳，双腿向斜前方伸出脚尖绷直，头轻靠在一侧秋千绳上。',{crop:'full',pos:'C',yOff:20,hair:'longWave',tilt:-9,turn:0.15,outfit:'dress',la:'earTuck',ra:'earTuck',legs:'sitExtendLeft',props:['busStopSign']}],
  ['park','树枝触碰','REACH BRANCH','56mm','f/1.8','斜上延伸','微仰','PROVIA','站在樱花或绿叶低垂树枝下，踮脚抬起一只手轻触上方花枝，身体曲线自然拉长。',{crop:'threequarter',pos:'R',hair:'longWave',tilt:-10,turn:-0.45,outfit:'dress',la:'skyUp',ra:'skirt',legs:'crossTap',props:['treeLeft']}],
  ['park','木栈道倚栏','WOOD DECK','23mm','f/2.8','对角引导','腰平机位','REALA ACE','湿地或森林木栈道单肘靠木栏杆，利用脚下木板纵深纹理引向主体。',{crop:'full',pos:'L',hair:'cap',tilt:5,turn:0.25,outfit:'shirt',la:'rail',ra:'pocket',legs:'crossTap',props:['bridgeRailDiag']}],
  ['park','野餐托腮','PICNIC GAZE','35mm','f/2.0','格纹草地','低平视','ASTIA','趴或跪坐在野餐垫上双手托腮，前方摆草编篮与水果做虚化前景，甜美治愈。',{crop:'half',pos:'C',yOff:45,hair:'bob',tilt:4,turn:0,outfit:'dress',la:'chinCup',ra:'chinCup',props:['tableHigh','dessertRight']}],
  ['park','森林仰望','FOREST LIGHT','23mm','f/2.8','丁达尔光','低位仰拍','CLASSIC CHROME','清晨树林阳光穿透薄雾，人物侧立双手合握胸前仰头望向树顶光束，神圣静谧。',{crop:'threequarter',pos:'L',hair:'longWave',tilt:-13,turn:0.75,outfit:'dress',la:'mugWarm',ra:'mugWarm',legs:'standSide',props:['treeLeft','sunRaysLeft']}],
  ['park','背手散步','PARK STROLL','35mm','f/2.2','松弛背侧','腰平跟拍','REALA ACE','手拿一枝单支鲜花背在身后慢悠悠散步，花朵在背后入画成为视觉惊喜点。',{crop:'threequarter',pos:'C',hair:'shoulderLayer',tilt:5,turn:-0.4,back:true,outfit:'shirt',la:'behind',ra:'behind',legs:'walkBackStep',props:['treeLeft','groundLine']}],

  // ==================== 10. 相机道具 (prop: 181 - 200) ====================
  ['prop','举机挡脸','FUJI MASK','35mm','f/2.5','中心偏左','平视','CLASSIC Neg.','双手端起复古相机遮住鼻尖以下只露眉眼，银黑机身做视觉焦点，社恐也能秒出大片。',{crop:'half',pos:'L',hair:'bob',tilt:-5,turn:0.05,outfit:'blazer',la:'camEye',ra:'camEye',props:['cameraAtFace']}],
  ['prop','胸前挂机','CHEST CAM','35mm','f/2.2','三分偏左','平视','REALA ACE','相机挂在胸前双手自然轻扶机身两侧，完美解决手没地方放的难题，目光轻松看远方。',{crop:'half',pos:'L',hair:'ponytail',tilt:-3,turn:0.32,outfit:'shirt',la:'camChest',ra:'camChest',props:['cameraAtChest']}],
  ['prop','街头互拍','SHOOT BACK','35mm','f/2.8','中心对焦','平视','REALA ACE','手里端一台相机或拍立得微前倾对准摄影师互拍，动作张力拉满且互动感十足。',{crop:'threequarter',pos:'C',hair:'cap',tilt:-8,turn:0.05,outfit:'hoodie',la:'camEye',ra:'camEye',legs:'wideAStance',props:['cameraAtFaceThreeQ']}],
  ['prop','低头看回放','CHECK PHOTO','35mm','f/2.0','三分偏右','平视','CLASSIC CHROME','双手捧着胸前的富士相机低头看屏幕回放嘴角带笑，最真实的摄影师日常花絮照。',{crop:'half',pos:'R',hair:'bob',tilt:10,turn:-0.25,down:true,outfit:'blazer',la:'camChest',ra:'camChest',props:['cameraAtChestR']}],
  ['prop','侧身取景','SIDE FINDER','56mm','f/1.8','侧面留白','平视','CLASSIC Neg.','90度纯侧面举起相机贴近右眼专注取景，镜头指向一侧留出三分之二取景空间。',{crop:'half',pos:'L',hair:'ponytail',tilt:-2,turn:0.85,outfit:'shirt',la:'camEye',ra:'camEye',props:['cameraSideRight']}],
  ['prop','单手提机','CARRY CAM','35mm','f/2.2','松弛七分','腰平机位','CLASSIC Neg.','相机肩带缠在手腕上单手自然垂提机身，另一只手插兜漫步，硬核街拍文艺范。',{crop:'threequarter',pos:'L',hair:'bob',tilt:-4,turn:0.25,outfit:'trench',la:'pocket',ra:'bagHold',legs:'strideV',props:['streetBg']}],
  ['prop','相纸挡嘴','INSTAX SMILE','56mm','f/1.8','特写趣味','平视','ASTIA','两指捏着刚拍完的拍立得白边相纸遮在嘴唇前，弯弯笑眼直视镜头，复古甜美。',{crop:'half',pos:'C',sOff:0.08,hair:'shoulderLayer',tilt:7,turn:0.05,outfit:'knit',la:'cupSip',ra:'relaxed',props:['polaroidFace']}],
  ['prop','递出相纸','SHOW INSTAX','23mm','f/2.8','近大远小','平视','PROVIA','单手把拍立得照片伸向镜头前虚化（或对焦在相纸上虚化后方笑脸），空间层次极好玩。',{crop:'half',pos:'R',hair:'bob',tilt:-6,turn:-0.15,outfit:'shirt',la:'peace',ra:'relaxed',props:['foregroundCup']}],
  ['prop','黑胶挡半脸','VINYL RECORD','35mm','f/2.0','复古文艺','平视','CLASSIC Neg.','在唱片店双手拿起黑胶唱片封套斜遮半边脸探头看镜头，几何方形构图超有腔调。',{crop:'half',pos:'C',hair:'beret',tilt:-8,turn:0.15,outfit:'blazer',la:'bookL',ra:'bookR',props:['openBookHigh']}],
  ['prop','汽水贴脸','SODA CHEEK','35mm','f/2.0','夏日清凉','平视','PROVIA','冰镇玻璃瓶汽水或柠檬贴在一侧脸颊降温，歪头闭一只眼俏皮笑，夏日写真必拍。',{crop:'half',pos:'R',hair:'ponytail',tilt:10,turn:-0.1,outfit:'shirt',la:'cheek',ra:'relaxed',props:['sparkles']}],
  ['prop','报纸遮阳','PAPER SHADE','35mm','f/2.5','法式复古','微仰','CLASSIC CHROME','双手把英文报纸举在头顶充当遮阳棚，边走边从报纸下方看镜头。',{crop:'threequarter',pos:'C',hair:'longWave',tilt:-5,turn:0.18,outfit:'dress',la:'heartUp',ra:'heartUp',legs:'strideV',props:['streetBg']}],
  ['prop','墨镜拉半','SHADES PEEK','56mm','f/1.8','酷飒特写','微俯5°','CLASSIC Neg.','单手捏住墨镜鼻梁架往下拉低两厘米，眼神从墨镜框上方酷酷地挑眉看镜头。',{crop:'half',pos:'C',sOff:0.06,hair:'bun',tilt:5,turn:0.1,down:true,outfit:'blazer',la:'cupSip',ra:'relaxed',props:[]}],
  ['prop','地图问路','TRAVEL MAP','35mm','f/2.2','旅行叙事','平视','PROVIA','在异国街头双手展开折叠纸质地图，歪头从地图上方四处张望找路，旅行感真实自然。',{crop:'half',pos:'L',hair:'cap',tilt:-7,turn:0.35,outfit:'shirt',la:'bookL',ra:'bookR',props:['openBook','streetSignTopLeft']}],
  ['prop','对镜举机','MIRROR CAM','35mm','f/2.2','对镜自拍','平视','CLASSIC Neg.','站立在街边圆凸面镜或试衣镜前，端起X-T5贴脸对镜自拍，复古机身就是最强穿搭单品！',{crop:'half',pos:'C',hair:'bob',tilt:-4,turn:0,outfit:'blazer',la:'camEye',ra:'camEye',props:['mirrorFrame','cameraAtFace']}],
  ['prop','腰平取景','WAIST FINDER','35mm','f/2.0','复古专业','平视','CLASSIC CHROME','翻开X-T5翻折屏把相机端在腰腹高度低头专注看取景屏，拍出专业摄影师腔调。',{crop:'threequarter',pos:'R',hair:'beret',tilt:11,turn:-0.25,down:true,outfit:'trench',la:'camChest',ra:'camChest',legs:'standSide',props:['cameraAtChestR']}],
  ['prop','冰淇淋回眸','CONE SMILE','35mm','f/2.0','甜美街拍','平视','ASTIA','手拿甜筒冰淇淋边走边回头灿笑，道具在手立刻消除一切摆姿尴尬。',{crop:'half',pos:'R',hair:'ponytail',tilt:6,turn:-0.35,back:true,outfit:'dress',la:'cupSip',ra:'relaxed',props:['sparkles']}],
  ['prop','耳机挂脖','NECK PHONES','35mm','f/2.0','少年松弛','平视','REALA ACE','复古银色头戴耳机挂在脖子上双手轻搭耳罩，歪头看侧面，日系少年感标配。',{crop:'half',pos:'L',hair:'bob',tilt:-6,turn:0.25,outfit:'hoodie',la:'collar',ra:'collar',props:['horizonSoft']}],
  ['prop','鲜花与相机','CAM & FLORA','35mm','f/2.0','双道具平衡','平视','ASTIA','胸前挂着富士相机、怀里单手抱一束鲜花另一手扶镜头，文艺与浪漫叠满。',{crop:'half',pos:'C',hair:'longWave',tilt:5,turn:0.12,outfit:'dress',la:'mugWarm',ra:'camChest',props:['cameraAtChest','sparkles']}],
  ['prop','蹲地拍猫','CROUCH SHOOT','35mm','f/2.2','第三视角花絮','蹲平视','CLASSIC Neg.','拍她蹲在路边端着相机专注拍小猫的侧面花絮，专注做事的人在镜头里最迷人。',{crop:'full',pos:'L',yOff:60,hair:'ponytail',tilt:5,turn:0.75,outfit:'hoodie',la:'camEye',ra:'camEye',legs:'crouchSide',props:['catRight','groundLine']}],
  ['prop','高举盲拍','HIGH SNAP','23mm','f/2.8','活力仰视','微仰','PROVIA','双手把相机高举过头顶翻折屏向下盲拍，摄影师抓拍她仰头举机笑的全身动态。',{crop:'threequarter',pos:'C',hair:'cap',tilt:-8,turn:0.15,outfit:'hoodie',la:'heartUp',ra:'heartUp',legs:'strideV',props:['streetBg']}],

  // ==================== 11. 情侣双人 (duo: 201 - 220) ====================
  ['duo','并肩靠头','SHOULDER REST','35mm','f/2.5','高低三角形','平视','NOSTALGIC Neg.','忌讳两人肩膀齐平像证件照！女生头微倾轻靠男生肩膀形成高低错落，缩到f/2.5保双人清晰。',{crop:'half',pos:'R',hair:'longWave',tilt:-11,turn:-0.15,outfit:'knit',la:'collar',ra:'relaxed',duo:'maleLeftTall',props:['horizonSoft']}],
  ['duo','牵手回望','LEAD ME ON','23mm','f/2.2','第一视角','平视','CLASSIC Neg.','男生单手端X-T5取景，左手伸入画面左下牵住前方回眸的女友，23mm广角纵深感无敌。',{crop:'threequarter',pos:'C',hair:'longWave',tilt:5,turn:-0.45,back:true,outfit:'dress',la:'reachPOV',ra:'swingFwd',legs:'walkBackStep',props:['povHandForeground']}],
  ['duo','对视大笑','EYE LAUGH','35mm','f/2.8','对称互动','平视','ASTIA','面对镜头僵硬时让两人转身面对面互盯对方三秒——憋不住笑出来的瞬间连拍最真！',{crop:'half',pos:'R',hair:'bob',tilt:-8,turn:-0.75,outfit:'knit',la:'cupSip',ra:'relaxed',duo:'maleFaceRight',props:['sparkles']}],
  ['duo','背靠背立','BACK TO BACK','35mm','f/2.8','中心平衡','平视','CLASSIC CHROME','背靠背微借重心，男生抱臂看远方、女生侧头看镜头比耶，默契又有杂志时尚感。',{crop:'threequarter',pos:'R',hair:'ponytail',tilt:5,turn:0.35,outfit:'blazer',la:'relaxed',ra:'peace',legs:'crossTap',duo:'maleBackLeft',props:['streetBg']}],
  ['duo','拍她前景','SHOOT HER','35mm','f/2.0','前景虚实','平视','CLASSIC Neg.','左前景虚化带入举相机的男生背侧影，焦点实落在右后方对镜头笑的女生脸上，一张讲完故事。',{crop:'half',pos:'R',sOff:-0.12,hair:'longWave',tilt:-6,turn:-0.25,outfit:'dress',la:'peace',ra:'relaxed',duo:'maleShootFg',props:['horizonSoft']}],
  ['duo','台阶高低坐','DUO STAIRS','23mm','f/2.8','斜对角层次','微仰','REALA ACE','台阶一高一低错开两级坐下，高处手搭低处肩膀，双腿统一朝斜向舒展显腿长。',{crop:'full',pos:'L',yOff:35,hair:'bob',tilt:-5,turn:0.15,outfit:'knit',la:'knee',ra:'cheek',legs:'stairAsym',duo:'maleStairHigh',props:['stairsDiag']}],
  ['duo','额头相抵','FOREHEADS','56mm','f/2.0','逆光特写','平视','NOSTALGIC Neg.','夕阳逆光下闭眼额头轻触、鼻尖微错开不挤压；56mm裁到胸口以上浪漫至极。',{crop:'half',pos:'R',hair:'longWave',tilt:-12,turn:-0.85,outfit:'dress',la:'collar',ra:'relaxed',duo:'maleForehead',props:['sunRaysLeft']}],
  ['duo','共撑一伞','ONE UMBRELLA','35mm','f/2.5','伞顶框景','平视','ETERNA','一把透明伞天然拉近两人距离！男生持伞微倾向女生侧，挽手慢走相视一笑。',{crop:'threequarter',pos:'R',hair:'shoulderLayer',tilt:-5,turn:-0.3,outfit:'blazer',la:'collar',ra:'bagHold',legs:'strideV',duo:'maleUmbrella',props:['umbrellaDomeCenter']}],
  ['duo','后方环抱','WARM HUG','56mm','f/2.2','视线留白','平视','CLASSIC Neg.','从后方轻拥女友肩膀，两人同时望向同一侧大海或夕阳，视线方向留三分之一空间。',{crop:'half',pos:'C',hair:'longWave',tilt:-4,turn:0.65,outfit:'shirt',la:'foldL',ra:'foldR',duo:'maleHugBehind',props:['seaHorizon']}],
  ['duo','前后景虚实','DEPTH DUO','35mm','f/1.8','对角空间','平视','CLASSIC CHROME','一人站前1.5米偏左实焦托腮，另一人站后3米偏右虚化挥手，瞬间打破平铺呆板。',{crop:'half',pos:'L',hair:'bob',tilt:-6,turn:0.2,outfit:'blazer',la:'relaxed',ra:'cheek',duo:'maleFarRight',props:['streetBg']}],
  ['duo','分享耳机','SHARE MUSIC','35mm','f/2.5','校园青春','平视','ASTIA','并排坐长椅各戴一只耳机，头自然向中间靠拢低头看同一块手机屏幕。',{crop:'half',pos:'R',hair:'shoulderLayer',tilt:-7,turn:-0.22,down:true,outfit:'knit',la:'bookL',ra:'cheek',duo:'maleLeftPhone',props:['earbudCord']}],
  ['duo','散步背影','STROLL BACK','35mm','f/2.8','纵深远景','腰平跟拍','CLASSIC Neg.','不擅长看镜头的情侣必拍！牵手往前走，一人侧头看向另一人，背影比正脸更有想象空间。',{crop:'full',pos:'R',hair:'longWave',tilt:-5,turn:-0.45,back:true,outfit:'dress',la:'swingBack',ra:'bagHold',legs:'walkBackStep',duo:'maleWalkBack',props:['alleyLines']}],
  ['duo','咖啡对坐','CAFE DATE','23mm','f/2.5','对称窗桌','平视','NOSTALGIC Neg.','靠窗小桌面对面坐，同时托腮或举杯轻碰，从桌侧横拍把窗光与咖啡一并收入。',{crop:'half',pos:'R',hair:'bob',tilt:-5,turn:-0.82,outfit:'knit',la:'cupSip',ra:'cheek',duo:'maleTableLeft',props:['table','twoCupsCenter','windowArchBg']}],
  ['duo','头顶大比心','HEART FRAME','23mm','f/3.2','元气对称','平视','PROVIA','两人各举外侧手臂在头顶合拢比出大爱心，旅行地标与海边打卡零失误动作。',{crop:'half',pos:'R',hair:'ponytail',tilt:-6,turn:-0.15,outfit:'hoodie',la:'collar',ra:'heartUp',duo:'maleHeartLeft',props:['seaHorizon']}],
  ['duo','栏杆看海','SEA RAIL DUO','23mm','f/3.2','三分海天','平视','REALA ACE','海边栏杆前并肩倚靠，一人伸手指远方海鸟、一人侧头微笑倾听，松弛电影截图感。',{crop:'full',pos:'R',hair:'longWave',tilt:-5,turn:-0.35,outfit:'dress',la:'rail',ra:'rail',legs:'crossTap',duo:'malePointSea',props:['railingHoriz','seaHorizon']}],
  ['duo','对镜双人拍','MIRROR DUO','23mm','f/2.8','镜面同框','平视','CLASSIC Neg.','街边凸面镜或试衣镜前，男生站后方端稳X-T5看取景器，女生挽臂微歪头比耶。',{crop:'half',pos:'R',hair:'bob',tilt:8,turn:-0.18,outfit:'knit',la:'collar',ra:'peace',duo:'maleMirrorCam',props:['mirrorFrame','cameraAtChestDuo']}],
  ['duo','附耳悄悄话','WHISPER','56mm','f/2.0','亲密互动','平视','ASTIA','男生微微俯身凑近女生耳边手挡嘴说悄悄话，抓拍女生听完憋笑的真实反应。',{crop:'half',pos:'R',hair:'longWave',tilt:6,turn:0.1,outfit:'dress',la:'collar',ra:'relaxed',duo:'maleWhisper',props:['bokehCircles']}],
  ['duo','草坪并排趴','LAWN DUO','35mm','f/2.8','低平视对称','贴地平拍','PROVIA','野餐垫上两人并排趴卧同时双手托腮看镜头，双脚在后方自然翘起交叉晃动。',{crop:'half',pos:'R',yOff:45,hair:'bob',tilt:5,turn:-0.1,outfit:'knit',la:'chinCup',ra:'chinCup',duo:'maleLeftTall',props:['tableHigh']}],
  ['duo','斑马线跟走','CROSS DUO','35mm','f/2.8','一前一后','腰平跟拍','CLASSIC Neg.','过斑马线时一前一后拉开半步距离牵手走，前方的女生回头看后方男生，画面极有动势。',{crop:'full',pos:'R',hair:'longWave',tilt:4,turn:-0.65,outfit:'trench',la:'swingBack',ra:'swingFwd',legs:'sideStride',duo:'maleWalkBehindL',props:['zebraLines']}],
  ['duo','贴脸自拍感','CLOSE CHEEK','23mm','f/2.8','广角大头','微俯10°','PROVIA','23mm凑近拍双人半身大头贴感！两人脸颊贴近一齐挤进取景框搞怪微笑，生命力爆棚。',{crop:'half',pos:'R',sOff:0.06,hair:'shoulderLayer',tilt:-9,turn:-0.15,outfit:'hoodie',la:'collar',ra:'peace',duo:'maleLeftTall',props:['sparkles']}],

  // ==================== 12. 男生酷飒 (male: 221 - 240) ====================
  ['male','插兜微仰','POCKET STAND','23mm','f/2.8','中心低机位','膝高仰拍','CLASSIC CHROME','男生拍照最忌含胸拘谨！双手插裤兜双脚与肩同宽，下巴微抬看远方，低角度拍挺拔比例。',{crop:'full',pos:'C',hair:'shortMale',tilt:-4,turn:0.2,outfit:'trench',la:'pocket',ra:'pocket',legs:'wideAStance',props:['archBg']}],
  ['male','整理袖口','CUFF FIX','56mm','f/1.8','绅士细节','平视','CLASSIC CHROME','不看镜头，低头用左手整理右手衬衫或西装袖扣，精英沉稳质感一秒到位。',{crop:'half',pos:'L',hair:'shortMale',tilt:8,turn:0.3,down:true,outfit:'blazer',la:'foldL',ra:'foldR',props:['horizonSoft']}],
  ['male','低头看腕表','WATCH CHECK','35mm','f/2.0','三分偏右','平视','CLASSIC Neg.','街头驻足抬起左腕看手表，右手自然插兜，眉眼专注微皱，干净利落不油腻。',{crop:'threequarter',pos:'R',hair:'shortMale',tilt:7,turn:-0.35,down:true,outfit:'shirt',la:'foldL',ra:'pocket',legs:'standSide',props:['streetBg']}],
  ['male','倚栏交叠腿','RAIL LEAN M','35mm','f/2.2','三分偏左','腰平机位','CLASSIC CHROME','后腰靠在栏杆上双肘后撑，一只脚交叉搭在另一只脚前点地，彻底告别罚站军姿。',{crop:'full',pos:'L',hair:'shortMale',tilt:-3,turn:0.25,outfit:'shirt',la:'rail',ra:'rail',legs:'crossTap',props:['railingHoriz']}],
  ['male','反坐木椅','REVERSE CHAIR','35mm','f/2.0','中心松弛','平视','CLASSIC Neg.','把椅子反过来跨坐，双臂交叠搭在椅背顶端侧头看窗外，硬朗又有少年松弛感。',{crop:'threequarter',pos:'C',yOff:20,hair:'shortMale',tilt:-4,turn:0.45,outfit:'shirt',la:'foldL',ra:'foldR',legs:'wideAStance',props:['parkBench']}],
  ['male','大步插兜走','STRIDE M','35mm','f/2.8','街头抓拍','腰平机位','CLASSIC Neg.','单手插兜单手自然摆臂朝斜前方大步流星走来，连拍抓前后腿迈开瞬间的洒脱步态。',{crop:'full',pos:'C',hair:'shortMale',tilt:-2,turn:0.2,outfit:'trench',la:'pocket',ra:'swingFwd',legs:'strideV',props:['zebraLines']}],
  ['male','台阶撑膝坐','STAIR ELBOW M','23mm','f/2.5','三角张力','低位微仰','CLASSIC Neg.','坐在台阶上双腿自然敞开踩高低阶，上身前倾双肘撑在膝盖上，眼神平视镜头极有气场。',{crop:'full',pos:'C',yOff:18,hair:'shortMale',tilt:4,turn:0.1,outfit:'hoodie',la:'knee',ra:'knee',legs:'stairAsym',props:['stepsHoriz']}],
  ['male','压低帽檐','CAP COOL M','35mm','f/2.0','光影半脸','平视','CLASSIC CHROME','戴棒球帽单手轻捏帽檐前端微低头，侧逆光勾出高挺鼻梁与下颌线，完全不考验表情。',{crop:'half',pos:'L',hair:'cap',tilt:8,turn:0.45,down:true,outfit:'hoodie',la:'earTuck',ra:'pocket',props:['horizonSoft']}],
  ['male','外套甩搭肩','JACKET SLING','35mm','f/2.5','三分偏右','腰平机位','REALA ACE','单手食指勾住外套搭在右肩后，左手插裤兜微侧身站立，随性松弛不死板。',{crop:'threequarter',pos:'R',hair:'shortMale',tilt:-4,turn:-0.25,outfit:'shirt',la:'pocket',ra:'earTuck',legs:'crossTap',props:['streetBg']}],
  ['male','咖啡看窗','CAFE MAN','35mm','f/2.0','窗边三分','平视','CLASSIC Neg.','靠窗位侧坐单手握咖啡杯、另一手搭在椅背上看窗外车流，成熟安静质感。',{crop:'half',pos:'R',hair:'shortMale',tilt:-3,turn:-0.65,outfit:'blazer',la:'tableRest',ra:'rail',props:['windowLeft','table','coffeeLeft']}],
  ['male','天台看城','ROOFTOP BACK','23mm','f/3.2','开阔背侧','平视','CLASSIC CHROME','天台或高处护栏前双臂撑栏杆俯瞰远景，从侧后方拍出宽阔肩背轮廓与城市天际线。',{crop:'threequarter',pos:'L',hair:'shortMale',tilt:-3,turn:0.75,back:true,outfit:'trench',la:'rail',ra:'rail',legs:'standSide',props:['railingHoriz','buildingSky']}],
  ['male','轻扶墨镜','SUNGLASS M','56mm','f/2.0','中心特写','平视','CLASSIC Neg.','佩戴墨镜单手轻扶镜框外缘，头部微侧15度，酷感时尚大片即视感。',{crop:'half',pos:'C',hair:'shortMale',tilt:-4,turn:0.2,outfit:'blazer',la:'earTuck',ra:'relaxed',props:[]}],
  ['male','靠墙曲单膝','WALL COOL M','23mm','f/2.8','三分偏左','腰平机位','CLASSIC CHROME','肩膀与后背斜靠粗粝墙面，一只脚底向后踩在墙上双臂环抱胸前，街头潮流感十足。',{crop:'full',pos:'L',hair:'shortMale',tilt:5,turn:0.35,outfit:'hoodie',la:'foldL',ra:'foldR',legs:'wallBend',props:['wallLeft']}],
  ['male','街头单蹲','STREET SQUAT','23mm','f/2.5','低视角潮流','蹲平视','CLASSIC Neg.','马路边高低腿蹲下，双臂自然垂搭在双膝上歪头看侧方，日潮杂志最经典构图。',{crop:'full',pos:'C',yOff:60,hair:'cap',tilt:-6,turn:0.25,outfit:'hoodie',la:'knee',ra:'knee',legs:'crouchSide',props:['groundLine']}],
  ['male','立领挡风','TRENCH COLLAR','56mm','f/1.8','秋冬电影','平视','CLASSIC Neg.','风衣领子立起双手轻捏两侧领口挡风，眼神越过衣领看远方，冷冽港风/日剧男主感。',{crop:'half',pos:'R',hair:'shortMale',tilt:-4,turn:-0.3,outfit:'trench',la:'collar',ra:'collar',props:['breezeLines']}],
  ['male','专注端相机','SHOOTER M','35mm','f/2.0','器材联动','平视','REALA ACE','双手稳端复古相机右眼贴取景器、左眼微闭专注构图，男生拿相机认真工作时最帅。',{crop:'half',pos:'C',hair:'shortMale',tilt:-3,turn:0.1,outfit:'blazer',la:'camEye',ra:'camEye',props:['cameraAtFace']}],
  ['male','书架单手抽书','BOOK MAN','35mm','f/2.0','文艺侧身','平视','CLASSIC CHROME','书店货架前左手插兜、右手抬高从上层书架抽出一本书低头翻看，修长干净。',{crop:'threequarter',pos:'C',hair:'shortMale',tilt:-4,turn:0.65,outfit:'shirt',la:'pocket',ra:'reachOut',legs:'standSide',props:['shelvesRight']}],
  ['male','阶梯仰拍气场','HERO STAIRS','23mm','f/3.2','仰视几何','贴地仰拍','CLASSIC CHROME','站在长阶梯上方往下走一步，摄影师在低四级台阶处广角仰拍，腿长与建筑压迫感拉满。',{crop:'full',pos:'C',hair:'shortMale',tilt:5,turn:0.15,down:true,outfit:'trench',la:'pocket',ra:'swingFwd',legs:'strideV',props:['stepsHoriz','buildingSky']}],
  ['male','霓虹硬朗侧脸','NEON MAN','56mm','f/1.4','硬光轮廓','平视','ACROS','夜晚侧逆光或切ACROS高反差黑白，纯侧面拍喉结与下颌骨硬朗折线，质感无敌。',{crop:'half',pos:'L',hair:'shortMale',tilt:-5,turn:0.88,outfit:'blazer',la:'collar',ra:'relaxed',props:['bokehCircles']}],
  ['male','后脑勺抓发','MESSY HAIR M','35mm','f/2.0','少年松弛','平视','PROVIA','边走边抬起一只手随意抓一下后脑勺头发低头浅笑，瞬间拍出清爽干净的少年感。',{crop:'half',pos:'R',hair:'shortMale',tilt:7,turn:-0.2,outfit:'shirt',la:'earTuck',ra:'pocket',props:['horizonSoft']}]
];

// Duo partner presets so all 20 duo poses feature distinct, natural two-person interactions
function buildDuoPartner(duoKey) {
  const map = {
    maleLeftTall:   { x: 375, y: 192, s: 1.04, hair: 'shortMale', tilt: 4, turn: 0.14, outfit: 'shirt', la: ARM_L.relaxed, ra: ARM_R.partnerSh },
    maleFaceRight:  { x: 345, y: 196, s: 1.03, hair: 'shortMale', tilt: 6, turn: 0.75, outfit: 'blazer', la: ARM_L.relaxed, ra: ARM_R.partnerSh },
    maleBackLeft:   { x: 388, y: 162, s: 0.76, hair: 'shortMale', tilt: -4, turn: -0.65, outfit: 'trench', la: ARM_L.foldL, ra: ARM_R.foldR, legs: 'standSide' },
    maleShootFg:    { x: 252, y: 205, s: 1.12, hair: 'shortMale', tilt: 3, turn: 0.8, backTurn: true, outfit: 'hoodie', la: ARM_L.camEye, ra: ARM_R.camEye },
    maleStairHigh:  { x: 528, y: 118, s: 0.54, hair: 'shortMale', tilt: 4, turn: -0.2, outfit: 'shirt', la: ARM_L.rail, ra: ARM_R.backProp, legs: 'stairAsym' },
    maleForehead:   { x: 378, y: 202, s: 1.06, hair: 'shortMale', tilt: 12, turn: 0.85, outfit: 'shirt', la: ARM_L.relaxed, ra: ARM_R.partnerSh },
    maleUmbrella:   { x: 390, y: 174, s: 0.75, hair: 'shortMale', tilt: 4, turn: 0.35, outfit: 'trench', la: ARM_L.pocket, ra: ARM_R.umbrella, legs: 'strideV' },
    maleHugBehind:  { x: 372, y: 192, s: 1.05, hair: 'shortMale', tilt: 6, turn: 0.65, outfit: 'knit', la: ARM_L.foldL, ra: ARM_R.partnerSh },
    maleFarRight:   { x: 618, y: 215, s: 0.72, hair: 'shortMale', tilt: -5, turn: -0.35, outfit: 'hoodie', la: ARM_L.peace, ra: ARM_R.pocket },
    maleLeftPhone:  { x: 372, y: 204, s: 1.02, hair: 'shortMale', tilt: 6, turn: 0.22, lookDown: true, outfit: 'hoodie', la: ARM_L.relaxed, ra: ARM_R.bookR },
    maleWalkBack:   { x: 396, y: 124, s: 0.55, hair: 'shortMale', tilt: 4, turn: 0.55, backTurn: true, outfit: 'trench', la: ARM_L.pocket, ra: ARM_R.bagHold, legs: 'walkBackStep' },
    maleTableLeft:  { x: 278, y: 204, s: 1.0, hair: 'shortMale', tilt: 4, turn: 0.82, outfit: 'shirt', la: ARM_L.tableRest, ra: ARM_R.cupSip },
    maleHeartLeft:  { x: 378, y: 214, s: 0.98, hair: 'shortMale', tilt: 6, turn: 0.15, outfit: 'hoodie', la: ARM_L.heartUp, ra: ARM_R.partnerSh },
    malePointSea:   { x: 395, y: 125, s: 0.54, hair: 'shortMale', tilt: -3, turn: 0.65, outfit: 'shirt', la: ARM_L.rail, ra: ARM_R.pointUp, legs: 'standSide' },
    maleMirrorCam:  { x: 385, y: 192, s: 1.03, hair: 'shortMale', tilt: -2, turn: 0.08, outfit: 'blazer', la: ARM_L.camChest, ra: ARM_R.camChest },
    maleWhisper:    { x: 378, y: 194, s: 1.04, hair: 'shortMale', tilt: 11, turn: 0.82, outfit: 'shirt', la: ARM_L.relaxed, ra: ARM_R.cupSip },
    maleWalkBehindL:{ x: 315, y: 132, s: 0.52, hair: 'shortMale', tilt: -2, turn: 0.7, outfit: 'trench', la: ARM_L.pocket, ra: ARM_R.swingFwd, legs: 'sideStride' }
  };
  return map[duoKey] || null;
}

const LENS_LABEL = {
  '23mm': 'XF 23mm f/1.4',
  '35mm': 'XF 35mm f/1.4',
  '56mm': 'XF 56mm f/1.2'
};

const POS_X = { L: 382, C: 450, R: 522 };
const CROP_BASE = {
  half:         { y: 212, s: 1.04, afY: 0.35 },
  threequarter: { y: 178, s: 0.74, afY: 0.30 },
  full:         { y: 128, s: 0.54, afY: 0.22 }
};

const catCounters = {};

export const POSES = RAW_SPECS.map((row, index) => {
  const [cat, zh, en, focal, aperture, comp, angle, film, tip, cfg] = row;
  catCounters[cat] = (catCounters[cat] || 0) + 1;
  const idx = catCounters[cat];
  const base = CROP_BASE[cfg.crop] || CROP_BASE.half;
  const px = POS_X[cfg.pos] || 450;
  const py = base.y + (cfg.yOff || 0);
  const ps = Math.round((base.s + (cfg.sOff || 0)) * 100) / 100;

  const p1 = {
    x: px,
    y: py,
    s: ps,
    hair: cfg.hair || 'bob',
    tilt: cfg.tilt || 0,
    turn: cfg.turn || 0,
    backTurn: Boolean(cfg.back),
    lookDown: Boolean(cfg.down),
    outfit: cfg.outfit || 'knit',
    la: ARM_L[cfg.la] || ARM_L.relaxed,
    ra: ARM_R[cfg.ra] || ARM_R.relaxed,
    legs: cfg.legs || 'standGrace'
  };

  const p2 = cfg.duo ? buildDuoPartner(cfg.duo) : null;
  const afX = Math.max(0.18, Math.min(0.82, px / 900));
  const afY = Math.max(0.14, Math.min(0.68, (py - 8) / 600));

  return {
    id: index + 1,
    cat,
    idx,
    zh,
    en,
    focal,
    lens: LENS_LABEL[focal] || `XF ${focal}`,
    aperture,
    comp,
    angle,
    film,
    score: 92 + ((index * 7) % 7),
    af: [afX, afY],
    tip,
    scene: {
      crop: cfg.crop || 'half',
      props: cfg.props || [],
      p1,
      ...(p2 ? { p2 } : {})
    }
  };
});

// ==================== Hidden-Line Vector Renderer (Re-exported cleanly) ====================
import { renderPoseSvgContent as baseRenderContent, renderPoseSvg as baseRenderSvg } from './poses-data.js';

// Extend props in base renderer if new props like openBookHigh / foregroundCup / polaroidFace appear
export function renderPoseSvgContent(pose, opts = {}) {
  let extraFg = '';
  const props = pose.scene.props || [];
  if (props.includes('openBookHigh')) {
    extraFg += `<rect x="445" y="215" width="145" height="96" rx="5" fill="none" stroke="${opts.color || '#F6F1E6'}" stroke-width="3.2"/>`;
  }
  if (props.includes('foregroundCup')) {
    extraFg += `<g stroke="${opts.color || '#F6F1E6'}" stroke-width="3.6" fill="none" opacity="0.82"><ellipse cx="265" cy="445" rx="52" ry="18"/><path d="M 213 445 L 226 545 L 304 545 L 317 445"/></g>`;
  }
  if (props.includes('polaroidFace')) {
    extraFg += `<g stroke="${opts.color || '#F6F1E6'}" stroke-width="3" fill="none"><rect x="422" y="226" width="56" height="68" rx="3"/><rect x="428" y="232" width="44" height="44"/></g>`;
  }
  if (props.includes('cameraAtChestR')) {
    extraFg += `<g transform="translate(522, 398)" stroke="${opts.color || '#F6F1E6'}" stroke-width="3.2" fill="none"><rect x="-40" y="-20" width="80" height="44" rx="5"/><circle cx="0" cy="2" r="16"/></g>`;
  }
  if (props.includes('cameraSideRight')) {
    extraFg += `<g transform="translate(450, 215)" stroke="${opts.color || '#F6F1E6'}" stroke-width="3.2" fill="none"><rect x="-24" y="-22" width="58" height="44" rx="5"/><rect x="34" y="-13" width="28" height="26" rx="3"/></g>`;
  }
  if (props.includes('icedCupTable')) {
    extraFg += `<g stroke="${opts.color || '#F6F1E6'}" stroke-width="3" fill="none"><path d="M 555 396 L 562 454 L 592 454 L 599 396 Z M 577 396 L 588 368"/></g>`;
  }
  return baseRenderContent(pose, opts) + extraFg;
}

export function renderPoseSvg(pose, opts = {}) {
  const inner = renderPoseSvgContent(pose, opts);
  const bg = opts.background ? `<rect width="900" height="600" fill="${opts.background}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="${opts.width || 900}" height="${opts.height || 600}">${bg}${inner}</svg>`;
}
