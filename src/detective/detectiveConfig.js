export const DETECTIVE_STORAGE_KEY = 'youyou_detective_v1';

export const DETECTIVE_DIFFICULTY_LABELS = {
  1: '⭐ 入门',
  2: '⭐⭐ 进阶',
  3: '⭐⭐⭐ 烧脑'
};

export const DETECTIVE_CHAPTERS = [
  {
    id: 'home',
    title: '第一章：温馨家里的小秘密',
    subtitle: '第 1–6 案 · ⭐ 入门观察',
    badge: '🏡 家里篇'
  },
  {
    id: 'outdoor',
    title: '第二章：奇趣户外大探险',
    subtitle: '第 7–12 案 · ⭐⭐ 进阶推理',
    badge: '🌳 户外篇'
  },
  {
    id: 'town',
    title: '第三章：梦幻小镇奇遇记',
    subtitle: '第 13–18 案 · ⭐⭐ 进阶推理',
    badge: '🎡 小镇篇'
  },
  {
    id: 'master',
    title: '第四章：神探高阶大挑战',
    subtitle: '第 19–24 案 · ⭐⭐⭐ 烧脑双特征排除',
    badge: '👑 烧脑篇'
  },
  {
    id: 'science',
    title: '第五章：奇妙科学小侦探',
    subtitle: '第 25–30 案 · ⭐⭐ 科学常识与趣味推理',
    badge: '🔬 科学篇'
  },
  {
    id: 'fantasy',
    title: '第六章：奇幻秘境大神探',
    subtitle: '第 31–36 案 · ⭐⭐⭐ 脑洞推理与言行矛盾',
    badge: '🎩 奇幻篇'
  },
  {
    id: 'world',
    title: '第七章：环游世界传奇案',
    subtitle: '第 37–42 案 · ⭐⭐⭐ 环球奇遇与终极推理',
    badge: '🌍 环球篇'
  }
];

export const DETECTIVE_RANKS = [
  { minSolved: 0, icon: '🔎', title: '见习小侦探' },
  { minSolved: 6, icon: '🐾', title: '放大镜达人' },
  { minSolved: 12, icon: '✨', title: '观察小能手' },
  { minSolved: 18, icon: '🏅', title: '小镇智多星' },
  { minSolved: 24, icon: '👑', title: '超级大神探' },
  { minSolved: 30, icon: '🌟', title: '传奇名侦探' },
  { minSolved: 36, icon: '🏆', title: '奇幻大侦探' },
  { minSolved: 42, icon: '🌌', title: '宇宙级神探' }
];

export const DETECTIVE_CASES = [
  {
    id: 'c01',
    caseNumber: 1,
    chapterId: 'home',
    difficulty: 1,
    title: '客厅打翻的蓝颜料',
    sceneImage: './assets/detective/c01-scene.jpg',
    questionParts: [
      { text: '客厅', tone: 'place' },
      { text: '里，是谁' },
      { text: '打翻', tone: 'action' },
      { text: '了蓝色颜料？' }
    ],
    questionSpeech: '第一案！客厅里，是谁打翻了蓝色颜料？仔细观察地板上的细节，找出小调皮吧！',
    clues: [
      {
        id: 'c01-jar',
        label: '打翻的蓝颜料罐',
        icon: '🎨',
        x: 0.4,
        y: 0.76,
        r: 0.12,
        discoverySpeech: '呀！蓝色的颜料罐倒在地上，流了一大滩蓝颜料！'
      },
      {
        id: 'c01-paws',
        label: '蓝色小熊掌印',
        icon: '🐾',
        x: 0.74,
        y: 0.73,
        r: 0.14,
        discoverySpeech: '看呀，地板上有一串亮蓝色的小熊掌印一直往右走！'
      }
    ],
    suspects: [
      {
        id: 'c01-s1',
        name: '小白兔',
        image: './assets/detective/c01-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我一直在啃胡萝卜，两只小脚白白净净的，没有踩到颜料哦！',
        confessSpeech: ''
      },
      {
        id: 'c01-s2',
        name: '小棕熊',
        image: './assets/detective/c01-s2.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '呃……我只是路过客厅看风景，手背在后面怎么啦？',
        confessSpeech: '嘻嘻……我想画画不小心碰倒了颜料罐，手掌和鼻尖都沾上蓝颜料啦！'
      },
      {
        id: 'c01-s3',
        name: '小橘猫',
        image: './assets/detective/c01-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我刚才在帮妈妈揉面团，爪子上沾的是白面粉，不是蓝颜料呀！',
        confessSpeech: ''
      },
      {
        id: 'c01-s4',
        name: '小企鹅',
        image: './assets/detective/c01-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我穿着红红的小雨靴，鞋底干干净净，一滴颜料都没有沾到！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小棕熊的爪子和鼻尖沾着亮蓝色颜料，和地板上的蓝色小熊掌印一模一样！'
  },
  {
    id: 'c02',
    caseNumber: 2,
    chapterId: 'home',
    difficulty: 1,
    title: '高台上的草莓蛋糕',
    sceneImage: './assets/detective/c02-scene.jpg',
    questionParts: [
      { text: '厨房', tone: 'place' },
      { text: '里，是谁' },
      { text: '偷吃', tone: 'action' },
      { text: '了草莓蛋糕？' }
    ],
    questionSpeech: '第二案！厨房里，是谁偷吃了高台上的草莓蛋糕？看看桌下和蛋糕旁藏着什么细节！',
    clues: [
      {
        id: 'c02-cake',
        label: '被咬的草莓蛋糕',
        icon: '🍓',
        x: 0.52,
        y: 0.25,
        r: 0.12,
        discoverySpeech: '粉色草莓奶油蛋糕被咬了一大口，旁边还掉了一颗小草莓！'
      },
      {
        id: 'c02-stool',
        label: '台下的小木凳',
        icon: '🪑',
        x: 0.5,
        y: 0.8,
        r: 0.12,
        discoverySpeech: '高高的厨台下面放着一张小木凳，看来是个子矮的小朋友踩上去的！'
      }
    ],
    suspects: [
      {
        id: 'c02-s1',
        name: '长颈鹿',
        image: './assets/detective/c02-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我脖子这么长，不需要踩小凳子，而且我在喝橙汁，嘴角干干净净！',
        confessSpeech: ''
      },
      {
        id: 'c02-s2',
        name: '大灰熊',
        image: './assets/detective/c02-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我在喝香喷喷的玉米浓汤呢，嘴边没有粉色奶油哦！',
        confessSpeech: ''
      },
      {
        id: 'c02-s3',
        name: '小仓鼠',
        image: './assets/detective/c02-s3.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '厨房台子那么高，我这么矮怎么可能够得到呢？哼！',
        confessSpeech: '呜……草莓蛋糕太香啦！我踩着小木凳上去偷吃了一口，嘴角忘擦干净了！'
      },
      {
        id: 'c02-s4',
        name: '小绵羊',
        image: './assets/detective/c02-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我最爱吃清脆的绿黄瓜啦，根本没有碰草莓蛋糕！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小仓鼠个子矮踩了小木凳，嘴角还粘着一圈粉色草莓奶油，一下子就露馅啦！'
  },
  {
    id: 'c03',
    caseNumber: 3,
    chapterId: 'home',
    difficulty: 1,
    title: '满地泡泡与单只拖鞋',
    sceneImage: './assets/detective/c03-scene.jpg',
    questionParts: [
      { text: '卫生间', tone: 'place' },
      { text: '里，是谁把' },
      { text: '泡泡', tone: 'action' },
      { text: '弄了一地？' }
    ],
    questionSpeech: '第三案！卫生间里，是谁把泡泡弄了一地？找找地板上遗落的小物品！',
    clues: [
      {
        id: 'c03-slipper',
        label: '一只红星星拖鞋',
        icon: '🥿',
        x: 0.5,
        y: 0.76,
        r: 0.11,
        discoverySpeech: '快看！地上掉了一只画着黄色星星的红色拖鞋，是谁急急忙忙跑丢的？'
      },
      {
        id: 'c03-bubbles',
        label: '泡泡和拖长卷纸',
        icon: '🫧',
        x: 0.74,
        y: 0.74,
        r: 0.13,
        discoverySpeech: '卫生纸滚得满地都是，还飘着好多肥皂泡泡呢！'
      }
    ],
    suspects: [
      {
        id: 'c03-s1',
        name: '小河马',
        image: './assets/detective/c03-s1.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '我刚才一直在沙发上打瞌睡，脚上凉凉的肯定只是开空调啦！',
        confessSpeech: '哈欠……我玩泡泡玩得太开心，逃跑时把另一只红星星拖鞋忘在卫生间啦！'
      },
      {
        id: 'c03-s2',
        name: '刷牙女孩',
        image: './assets/detective/c03-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我乖乖穿着一对粉色小兔拖鞋刷牙呢，一只都没有少哦！',
        confessSpeech: ''
      },
      {
        id: 'c03-s3',
        name: '小刺猬',
        image: './assets/detective/c03-s3.jpg',
        isCulprit: false,
        alibiSpeech: '你看我脚上，两只绿凉鞋都穿得好好的，不是我呀！',
        confessSpeech: ''
      },
      {
        id: 'c03-s4',
        name: '小黄狗',
        image: './assets/detective/c03-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我穿着一双黄雨靴准备去踩水呢，没穿过红星星拖鞋！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小河马一只脚穿白袜子、另一只脚穿红星星拖鞋，少的那只正掉在卫生间里！'
  },
  {
    id: 'c04',
    caseNumber: 4,
    chapterId: 'home',
    difficulty: 1,
    title: '浴帘后面的影子',
    sceneImage: './assets/detective/c04-scene.jpg',
    questionParts: [
      { text: '浴室', tone: 'place' },
      { text: '里，是谁在浴缸里' },
      { text: '唱歌洗澡', tone: 'action' },
      { text: '？' }
    ],
    questionSpeech: '第四案！浴室里，是谁在浴缸里唱歌洗澡？用放大镜照一照黄浴帘后面的影子吧！',
    clues: [
      {
        id: 'c04-shadow',
        label: '大耳朵长鼻子剪影',
        icon: '🐘',
        x: 0.52,
        y: 0.46,
        r: 0.15,
        discoverySpeech: '哇！黄浴帘后面映出了两只大扇子耳朵和一条弯弯的长鼻子！'
      }
    ],
    suspects: [
      {
        id: 'c04-s1',
        name: '小粉猪',
        image: './assets/detective/c04-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我的耳朵小小的、鼻子圆圆扁扁的，和浴帘后面的长鼻子影子不一样哦！',
        confessSpeech: ''
      },
      {
        id: 'c04-s2',
        name: '小考拉',
        image: './assets/detective/c04-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我正抱着小黄鸭准备去洗澡呢，浴帘里那个长鼻子不是我！',
        confessSpeech: ''
      },
      {
        id: 'c04-s3',
        name: '小狮子',
        image: './assets/detective/c04-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我戴着波点浴帽刚吹干毛毛，我的影子可是一头蓬松鬃毛呀！',
        confessSpeech: ''
      },
      {
        id: 'c04-s4',
        name: '小蓝象',
        image: './assets/detective/c04-s4.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '我刚洗完澡出来头发还湿漉漉的呢，绝对不是在唱歌！',
        confessSpeech: '哈哈被认出来啦！我最喜欢用长鼻子喷泡泡一边唱歌一边洗澡了！'
      }
    ],
    revealSummary: '浴帘后的大扇耳和翘起的长鼻子剪影，正是刚刚围着条纹毛巾洗完澡的小蓝象！'
  },
  {
    id: 'c05',
    caseNumber: 5,
    chapterId: 'home',
    difficulty: 1,
    title: '窗帘后的蓬松大尾巴',
    sceneImage: './assets/detective/c05-scene.jpg',
    questionParts: [
      { text: '客厅', tone: 'place' },
      { text: '里，是谁' },
      { text: '弄倒', tone: 'action' },
      { text: '了积木塔？' }
    ],
    questionSpeech: '第五案！客厅里，是谁弄倒了积木塔？快用放大镜看看蓝格子窗帘下面！',
    clues: [
      {
        id: 'c05-tail',
        label: '白尖橙色大尾巴',
        icon: '🦊',
        x: 0.6,
        y: 0.76,
        r: 0.13,
        discoverySpeech: '哈哈！窗帘底下露出一截毛茸茸、尾巴尖是白色的橙色大尾巴！'
      }
    ],
    suspects: [
      {
        id: 'c05-s1',
        name: '小老虎',
        image: './assets/detective/c05-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我的尾巴上有黑黑的条纹，细细长长的，才不是白色尾巴尖呢！',
        confessSpeech: ''
      },
      {
        id: 'c05-s2',
        name: '小狐狸',
        image: './assets/detective/c05-s2.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '嘘，别看窗帘下面呀，我正认真吹口哨看天花板呢！',
        confessSpeech: '嘘……我一转身大尾巴不小心扫倒了积木，想躲在窗帘后结果尾巴太蓬松藏不住！'
      },
      {
        id: 'c05-s3',
        name: '小猴子',
        image: './assets/detective/c05-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我的是棕色细细打卷的长尾巴，能挂在树枝上，不是毛茸茸的大尾巴！',
        confessSpeech: ''
      },
      {
        id: 'c05-s4',
        name: '小恐龙',
        image: './assets/detective/c05-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我的尾巴是绿色带小刺的恐龙尾巴，和橙色大尾巴完全不一样！',
        confessSpeech: ''
      }
    ],
    revealSummary: '蓝格子窗帘下露出的白尖橙色蓬松大尾巴，就是正在假装吹口哨的小狐狸！'
  },
  {
    id: 'c06',
    caseNumber: 6,
    chapterId: 'home',
    difficulty: 1,
    title: '衣柜里的躲猫猫',
    sceneImage: './assets/detective/c06-scene.jpg',
    questionParts: [
      { text: '衣柜', tone: 'place' },
      { text: '里，是谁偷偷' },
      { text: '躲在', tone: 'action' },
      { text: '黄毯子下面？' }
    ],
    questionSpeech: '第六案！衣柜里，是谁偷偷躲在黄毯子下面？看看毯子顶起的地方和小尾巴！',
    clues: [
      {
        id: 'c06-ears',
        label: '竖起的长长耳朵',
        icon: '👂',
        x: 0.36,
        y: 0.58,
        r: 0.11,
        discoverySpeech: '咦，黄毯子左边竖起了两只长长尖尖的大耳朵！'
      },
      {
        id: 'c06-tail',
        label: '白色毛球小尾巴',
        icon: '☁️',
        x: 0.52,
        y: 0.77,
        r: 0.1,
        discoverySpeech: '黄毯子右边还露出一个圆滚滚、雪白蓬松的小毛球尾巴！'
      }
    ],
    suspects: [
      {
        id: 'c06-s1',
        name: '小熊猫',
        image: './assets/detective/c06-s1.jpg',
        isCulprit: false,
        alibiSpeech: '呼噜……我趴在垫子上正睡午觉呢，我的耳朵和尾巴都是圆圆黑黑的！',
        confessSpeech: ''
      },
      {
        id: 'c06-s2',
        name: '小黄鸭',
        image: './assets/detective/c06-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我吹着小电扇正凉快呢，我可没有长长的耳朵和毛球尾巴！',
        confessSpeech: ''
      },
      {
        id: 'c06-s3',
        name: '小灰兔',
        image: './assets/detective/c06-s3.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '衣柜里又黑又窄，谁会躲在黄毯子下面偷吃呀？反正不是我！',
        confessSpeech: '嘿嘿！我本想躲进衣柜偷吃小饼干，结果长耳朵和白毛球尾巴全露出来啦！'
      },
      {
        id: 'c06-s4',
        name: '三花猫',
        image: './assets/detective/c06-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我正端端正正坐着呢，我的耳朵短短尖尖的，尾巴长长有花纹！',
        confessSpeech: ''
      }
    ],
    revealSummary: '黄毯子下藏不住的长耳朵和白色小毛球尾巴，完美对应背带裤小灰兔！'
  },
  {
    id: 'c07',
    caseNumber: 7,
    chapterId: 'outdoor',
    difficulty: 2,
    title: '阳台上的碎花盆',
    sceneImage: './assets/detective/c07-scene.jpg',
    questionParts: [
      { text: '阳台', tone: 'place' },
      { text: '上，是谁' },
      { text: '打碎', tone: 'action' },
      { text: '了花盆？' }
    ],
    questionSpeech: '第七案！阳台上，是谁打碎了花盆？仔细看看地砖上泥土脚印的形状！',
    clues: [
      {
        id: 'c07-pot',
        label: '碎花盆与深褐泥土',
        icon: '🪴',
        x: 0.79,
        y: 0.67,
        r: 0.13,
        discoverySpeech: '哎呀，一只红陶花盆摔碎在栏杆旁，撒出了好多深褐色的湿泥土！'
      },
      {
        id: 'c07-prints',
        label: '三趾小鸟泥爪印',
        icon: '🪶',
        x: 0.58,
        y: 0.84,
        r: 0.13,
        discoverySpeech: '看这串泥脚印，每一只都有三根细细的小脚趾，这是小鸟的爪印呀！'
      }
    ],
    suspects: [
      {
        id: 'c07-s1',
        name: '小鹦鹉',
        image: './assets/detective/c07-s1.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '叽叽……我一直在树上唱歌，才没有往脚底下藏什么泥巴呢！',
        confessSpeech: '对不起……我停在花盆边学唱歌不小心把它蹬倒了，小爪子全踩进泥土里啦！'
      },
      {
        id: 'c07-s2',
        name: '小松鼠',
        image: './assets/detective/c07-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我刚才在沙坑里挖宝藏，爪子上沾的是亮黄色的沙子，而且我的脚印不是三趾鸟爪哦！',
        confessSpeech: ''
      },
      {
        id: 'c07-s3',
        name: '小乌龟',
        image: './assets/detective/c07-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我走得慢吞吞的，四只小脚干干净净，一粒泥巴都没有沾上！',
        confessSpeech: ''
      },
      {
        id: 'c07-s4',
        name: '踩水女孩',
        image: './assets/detective/c07-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我在院子里穿着粉雨靴踩小水洼呢，鞋子被清水冲得亮晶晶的！',
        confessSpeech: ''
      }
    ],
    revealSummary: '地砖上的三趾泥爪印，正和低着头、三趾小爪沾满黑泥的小鹦鹉完全一致！'
  },
  {
    id: 'c08',
    caseNumber: 8,
    chapterId: 'outdoor',
    difficulty: 2,
    title: '贴在最高处的金星星',
    sceneImage: './assets/detective/c08-scene.jpg',
    questionParts: [
      { text: '幼儿园', tone: 'place' },
      { text: '里，是谁把星星' },
      { text: '贴在最高处', tone: 'action' },
      { text: '？' }
    ],
    questionSpeech: '第八案！幼儿园里，是谁不用凳子就把金星星贴在了最高处？快找找黑板上方和地面！',
    clues: [
      {
        id: 'c08-stars',
        label: '墙顶高处的金星星',
        icon: '⭐',
        x: 0.5,
        y: 0.15,
        r: 0.12,
        discoverySpeech: '五颗亮闪闪的金星星贴在黑板上方好高好高的地方！'
      },
      {
        id: 'c08-floor',
        label: '没有凳子的空地面',
        icon: '🪵',
        x: 0.5,
        y: 0.8,
        r: 0.14,
        discoverySpeech: '地上空空的，一张椅子、一把梯子都没有！说明小调皮自己就长得特别高！'
      }
    ],
    suspects: [
      {
        id: 'c08-s1',
        name: '小刺猬',
        image: './assets/detective/c08-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我个子小小矮矮的，手里拿的是红蜡笔，根本够不到墙顶呀！',
        confessSpeech: ''
      },
      {
        id: 'c08-s2',
        name: '小青蛙',
        image: './assets/detective/c08-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我在玩彩色小皮球呢，墙顶太高了，我跳起来也贴不整齐呀！',
        confessSpeech: ''
      },
      {
        id: 'c08-s3',
        name: '小企鹅',
        image: './assets/detective/c08-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我背着小书包拿着图画书，手这么短，连黑板边都摸不到呢！',
        confessSpeech: ''
      },
      {
        id: 'c08-s4',
        name: '小长颈鹿',
        image: './assets/detective/c08-s4.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '啊？黑板最上面贴着金星星吗？我、我只是顺手拿了几张贴纸而已！',
        confessSpeech: '哈哈！我伸长脖子轻轻一贴就够到天花板啦，看我手里还有剩下的星星贴纸呢！'
      }
    ],
    revealSummary: '地上没有凳子梯子，只有长脖子的小长颈鹿能把五颗金星星贴在黑板最高处！'
  },
  {
    id: 'c09',
    caseNumber: 9,
    chapterId: 'outdoor',
    difficulty: 2,
    title: '面包店的紫蓝莓甜甜圈',
    sceneImage: './assets/detective/c09-scene.jpg',
    questionParts: [
      { text: '面包店', tone: 'place' },
      { text: '里，是谁' },
      { text: '偷吃', tone: 'action' },
      { text: '了蓝莓甜甜圈？' }
    ],
    questionSpeech: '第九案！面包店里，是谁偷吃了蓝莓甜甜圈？快用放大镜看看木桌边和地板上！',
    clues: [
      {
        id: 'c09-jam',
        label: '深紫蓝莓果酱',
        icon: '🫐',
        x: 0.64,
        y: 0.62,
        r: 0.12,
        discoverySpeech: '哇！深紫色的蓝莓果酱顺着木头柜台一路滴到了地上！'
      },
      {
        id: 'c09-bow',
        label: '一只紫波点蝴蝶结',
        icon: '🎀',
        x: 0.53,
        y: 0.9,
        r: 0.1,
        discoverySpeech: '桌脚下面的木地板上还掉了一只紫色波点蝴蝶结发卡！'
      }
    ],
    suspects: [
      {
        id: 'c09-s1',
        name: '蜂蜜小熊',
        image: './assets/detective/c09-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我偷舔的是金黄色的甜蜂蜜，嘴边黄黄的，不是深紫色的蓝莓酱哦！',
        confessSpeech: ''
      },
      {
        id: 'c09-s2',
        name: '小浣熊',
        image: './assets/detective/c09-s2.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '蓝莓甜甜圈？我只是闻了闻香味，头发好像有点歪了……',
        confessSpeech: '呜……蓝莓甜甜圈太诱人了，我嘴角爪子全沾了紫果酱，连发卡也掉了一只！'
      },
      {
        id: 'c09-s3',
        name: '小红猫',
        image: './assets/detective/c09-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我头上戴着一对红色的蝴蝶结，两只都在，小嘴巴也干净着呢！',
        confessSpeech: ''
      },
      {
        id: 'c09-s4',
        name: '小羊宝宝',
        image: './assets/detective/c09-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我手里拿的是原味牛角面包，没有紫果酱，也没戴蝴蝶结发卡！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小浣熊嘴角和爪子沾着深紫蓝莓酱，而且耳朵上刚好少了一只紫色波点蝴蝶结！'
  },
  {
    id: 'c10',
    caseNumber: 10,
    chapterId: 'outdoor',
    difficulty: 2,
    title: '游乐园的“小幽灵”',
    sceneImage: './assets/detective/c10-scene.jpg',
    questionParts: [
      { text: '游乐园', tone: 'place' },
      { text: '里，是谁披着床单' },
      { text: '装小幽灵', tone: 'action' },
      { text: '？' }
    ],
    questionSpeech: '第十案！游乐园里，是谁披着白床单装小幽灵？用放大镜仔细看看床单下面和手里拿着什么！',
    clues: [
      {
        id: 'c10-boots-tail',
        label: '绿条纹雨靴与绿尾巴',
        icon: '🐊',
        x: 0.62,
        y: 0.79,
        r: 0.14,
        discoverySpeech: '哈哈抓到破绽了！白床单下面露出了绿条纹雨靴和一条绿色带刺尾巴！'
      },
      {
        id: 'c10-lollipop',
        label: '彩虹漩涡棒棒糖',
        icon: '🍭',
        x: 0.81,
        y: 0.39,
        r: 0.11,
        discoverySpeech: '绿爪子里还紧紧握着一根彩色彩虹大棒棒糖呢！'
      }
    ],
    suspects: [
      {
        id: 'c10-s1',
        name: '猫头鹰',
        image: './assets/detective/c10-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我戴着蓝色小围巾，光着小鸟爪没穿雨靴，手里也没有棒棒糖哦！',
        confessSpeech: ''
      },
      {
        id: 'c10-s2',
        name: '芭蕾企鹅',
        image: './assets/detective/c10-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我穿着粉色芭蕾裙和红球鞋，不是绿色条纹雨靴呀！',
        confessSpeech: ''
      },
      {
        id: 'c10-s3',
        name: '小鳄鱼',
        image: './assets/detective/c10-s3.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '嗷呜！我最怕小幽灵啦，我才不会披着白床单吓人呢！',
        confessSpeech: '嘻嘻……我本来想吓大家一跳，结果绿尾巴、绿雨靴和彩虹糖全被你看穿啦！'
      },
      {
        id: 'c10-s4',
        name: '气球男孩',
        image: './assets/detective/c10-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我手里拿的是蓝气球，脚上穿的是白球鞋，没有长尾巴！',
        confessSpeech: ''
      }
    ],
    revealSummary: '白床单下露出的绿尾巴、绿条纹雨靴和彩虹棒棒糖，一下子就把小鳄鱼拆穿啦！'
  },
  {
    id: 'c11',
    caseNumber: 11,
    chapterId: 'outdoor',
    difficulty: 2,
    title: '露营帐篷里的看书影子',
    sceneImage: './assets/detective/c11-scene.jpg',
    questionParts: [
      { text: '帐篷', tone: 'place' },
      { text: '里，是谁偷偷' },
      { text: '躲在里面', tone: 'action' },
      { text: '看绘本？' }
    ],
    questionSpeech: '第十一案！夜幕降临了，帐篷里是谁点着小灯偷偷看绘本？用放大镜照一照帐篷壁上的剪影！',
    clues: [
      {
        id: 'c11-antlers',
        label: '分叉鹿角与看书剪影',
        icon: '🦌',
        x: 0.64,
        y: 0.5,
        r: 0.15,
        discoverySpeech: '快看帐篷上的影子！头顶有一对分叉树枝一样的鹿角，手里正捧着一本打开的书！'
      }
    ],
    suspects: [
      {
        id: 'c11-s1',
        name: '小梅花鹿',
        image: './assets/detective/c11-s1.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '我刚才早早关灯睡觉啦，帐篷里透出来的暖光可能是萤火虫哦！',
        confessSpeech: '嘘……外面的星星太漂亮了，我点着小马灯躲在帐篷里看绘本，被影子出卖啦！'
      },
      {
        id: 'c11-s2',
        name: '小棕牛',
        image: './assets/detective/c11-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我的牛角是光滑弯弯的，不会分叉，我手里拿的是手电筒不是书本哦！',
        confessSpeech: ''
      },
      {
        id: 'c11-s3',
        name: '抱枕小兔',
        image: './assets/detective/c11-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我的长耳朵直直的没有分叉，而且我抱着小抱枕准备睡觉啦！',
        confessSpeech: ''
      },
      {
        id: 'c11-s4',
        name: '烤糖小狐',
        image: './assets/detective/c11-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我一直在篝火旁边烤棉花糖呢，我的耳朵是尖三角形的！',
        confessSpeech: ''
      }
    ],
    revealSummary: '发光帐篷里映出的分叉鹿角和捧书轮廓，就是爱看绘本的小梅花鹿！'
  },
  {
    id: 'c12',
    caseNumber: 12,
    chapterId: 'outdoor',
    difficulty: 2,
    title: '雪地里的胡萝卜大雪人',
    sceneImage: './assets/detective/c12-scene.jpg',
    questionParts: [
      { text: '雪地', tone: 'place' },
      { text: '里，是谁悄悄' },
      { text: '堆好了', tone: 'action' },
      { text: '胡萝卜大雪人？' }
    ],
    questionSpeech: '第十二案！雪地里是谁悄悄堆好了大雪人？仔细比对雪人脖子上的围巾和雪地上的手套吧！',
    clues: [
      {
        id: 'c12-scarf',
        label: '红白条纹围巾',
        icon: '🧣',
        x: 0.51,
        y: 0.49,
        r: 0.11,
        discoverySpeech: '大雪人脖子上系着一条红白条纹的毛线围巾！真正的主人现在脖子上一定没有围巾！'
      },
      {
        id: 'c12-mitten',
        label: '单只橙色毛线手套',
        icon: '🧤',
        x: 0.62,
        y: 0.83,
        r: 0.1,
        discoverySpeech: '雪地上还掉了一只亮橙色的毛线手套！堆完雪人的小家伙肯定只剩一只橙手套啦！'
      }
    ],
    suspects: [
      {
        id: 'c12-s1',
        name: '小雪豹',
        image: './assets/detective/c12-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我戴着绿围巾，少的那只手套是蓝色的，可不是雪地上的橙手套哦！',
        confessSpeech: ''
      },
      {
        id: 'c12-s2',
        name: '暖暖小熊',
        image: './assets/detective/c12-s2.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我有红白围巾，但我的围巾和两只橙手套都好好戴在身上，一件也没少！',
        confessSpeech: ''
      },
      {
        id: 'c12-s3',
        name: '冬装女孩',
        image: './assets/detective/c12-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我戴的是粉红围巾，两只橙色手套也整整齐齐戴在手上呀！',
        confessSpeech: ''
      },
      {
        id: 'c12-s4',
        name: '小柴犬',
        image: './assets/detective/c12-s4.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '阿嚏！今天脖子有点冷、一只手也冻凉了，但雪人真不是我堆的！',
        confessSpeech: '汪呜！我怕雪人冷把红白围巾送给它，滚雪球时又弄丢了一只橙手套，被大侦探发现啦！'
      }
    ],
    revealSummary: '小柴犬把红白条纹围巾给了雪人（脖子光光的），手上又刚好少了一只橙色手套，双线索锁定真凶！'
  },
  {
    id: 'c13',
    caseNumber: 13,
    chapterId: 'town',
    difficulty: 2,
    title: '花店踩扁的郁金香',
    sceneImage: './assets/detective/c13-scene.jpg',
    questionParts: [
      { text: '花店', tone: 'place' },
      { text: '里，是谁' },
      { text: '踩扁', tone: 'action' },
      { text: '了红郁金香？' }
    ],
    questionSpeech: '第十三案！花店里，是谁把红郁金香花束踩扁了？用放大镜看看地上黄黄的小脚印形状！',
    clues: [
      {
        id: 'c13-tulips',
        label: '散落的红郁金香与花粉',
        icon: '🌷',
        x: 0.35,
        y: 0.77,
        r: 0.13,
        discoverySpeech: '一整束红郁金香倒在石板地上，洒出了好多亮黄色的花蕊花粉！'
      },
      {
        id: 'c13-hooves',
        label: '沾花粉的两瓣小蹄印',
        icon: '🐮',
        x: 0.62,
        y: 0.65,
        r: 0.14,
        discoverySpeech: '看这串黄花粉脚印，每一只都分成两半，这是两瓣小蹄子的脚印哦！'
      }
    ],
    suspects: [
      {
        id: 'c13-s1',
        name: '小奶牛',
        image: './assets/detective/c13-s1.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '哞……我走路可轻巧了，脚底沾的黄黄的东西一定是阳光吧！',
        confessSpeech: '哞……我本来想闻闻郁金香，没留神踩翻了花束，小蹄子上全沾满黄花粉和花瓣啦！'
      },
      {
        id: 'c13-s2',
        name: '小黄鸭',
        image: './assets/detective/c13-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我的脚掌是平平的鸭蹼，而且脚底干干净净，一点黄花粉都没有！',
        confessSpeech: ''
      },
      {
        id: 'c13-s3',
        name: '浇花小羊',
        image: './assets/detective/c13-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我穿着蓝色雨靴正准备帮花儿浇水呢，鞋底亮晶晶的，没沾花粉！',
        confessSpeech: ''
      },
      {
        id: 'c13-s4',
        name: '小橘猫',
        image: './assets/detective/c13-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我在闻小白菊呢，我的小肉垫软乎乎又干净，踩不出两瓣蹄印！',
        confessSpeech: ''
      }
    ],
    revealSummary: '石板上的两瓣花粉蹄印，正是蹄子沾满黄花粉和红花瓣的小奶牛留下的！'
  },
  {
    id: 'c14',
    caseNumber: 14,
    chapterId: 'town',
    difficulty: 2,
    title: '音乐教室偷偷弹钢琴',
    sceneImage: './assets/detective/c14-scene.jpg',
    questionParts: [
      { text: '音乐教室', tone: 'place' },
      { text: '里，是谁偷偷' },
      { text: '弹了', tone: 'action' },
      { text: '钢琴？' }
    ],
    questionSpeech: '第十四案！音乐教室里，是谁偷偷在钢琴上跳着弹琴？仔细观察琴键和琴凳上遗留的小物品！',
    clues: [
      {
        id: 'c14-feathers',
        label: '琴键上的蓝黄羽毛',
        icon: '🪶',
        x: 0.54,
        y: 0.49,
        r: 0.12,
        discoverySpeech: '黑白琴键上落着三根蓝黄相间的亮丽小羽毛！'
      },
      {
        id: 'c14-bowtie',
        label: '红波点小领结',
        icon: '🎀',
        x: 0.64,
        y: 0.66,
        r: 0.1,
        discoverySpeech: '钢琴凳上还掉了一个红色白点点小领结，是谁忘记戴回去了？'
      }
    ],
    suspects: [
      {
        id: 'c14-s1',
        name: '小青蛙',
        image: './assets/detective/c14-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我身上光溜溜的没有羽毛，而且我的绿色小领结好好戴在脖子上呢！',
        confessSpeech: ''
      },
      {
        id: 'c14-s2',
        name: '蓝黄鹦鹉',
        image: './assets/detective/c14-s2.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '我只在窗户边练嗓子，根本没碰钢琴，就是脖子好像空空的……',
        confessSpeech: '叽叽！我站在琴键上唱高音太兴奋了，掉了几根蓝黄羽毛，连红波点领结也忘在琴凳上啦！'
      },
      {
        id: 'c14-s3',
        name: '领结小兔',
        image: './assets/detective/c14-s3.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我戴着红波点领结，但我的领结一直戴在脖子上没掉，而且我没有羽毛哦！',
        confessSpeech: ''
      },
      {
        id: 'c14-s4',
        name: '敲鼓小熊',
        image: './assets/detective/c14-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我在练习敲小木鼓呢，没有去弹钢琴，身上也没长羽毛！',
        confessSpeech: ''
      }
    ],
    revealSummary: '琴键上的蓝黄羽毛加上蓝黄鹦鹉空空的衣领（红波点领结掉在琴凳上），双线索破案！'
  },
  {
    id: 'c15',
    caseNumber: 15,
    chapterId: 'town',
    difficulty: 2,
    title: '冰淇淋车抹茶甜筒案',
    sceneImage: './assets/detective/c15-scene.jpg',
    questionParts: [
      { text: '冰淇淋车', tone: 'place' },
      { text: '旁，是谁' },
      { text: '偷吃', tone: 'action' },
      { text: '了抹茶甜筒？' }
    ],
    questionSpeech: '第十五案！公园冰淇淋车旁，是谁偷吃了抹茶甜筒？看看融化的颜色和车把手上的帽子！',
    clues: [
      {
        id: 'c15-matcha',
        label: '融化的绿抹茶冰淇淋',
        icon: '🍦',
        x: 0.51,
        y: 0.56,
        r: 0.11,
        discoverySpeech: '柜台边流了一摊亮绿色的抹茶冰淇淋，是谁吃得满嘴绿绿的？'
      },
      {
        id: 'c15-hat',
        label: '蓝白条纹水手帽',
        icon: '🧢',
        x: 0.28,
        y: 0.64,
        r: 0.11,
        discoverySpeech: '小推车把手上还挂着一顶蓝白条纹水手帽，小调皮一定光着脑袋跑掉啦！'
      }
    ],
    suspects: [
      {
        id: 'c15-s1',
        name: '小海豹',
        image: './assets/detective/c15-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我的蓝白水手帽还好好戴在头上呢，我吃的是粉色草莓雪糕，不是抹茶哦！',
        confessSpeech: ''
      },
      {
        id: 'c15-s2',
        name: '巧克力熊',
        image: './assets/detective/c15-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我嘴边沾的是棕色的巧克力，可不是绿绿的抹茶冰淇淋呀！',
        confessSpeech: ''
      },
      {
        id: 'c15-s3',
        name: '小企鹅',
        image: './assets/detective/c15-s3.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '哎呀我头顶凉飕飕的，一定是刚才风太大把什么吹走啦！',
        confessSpeech: '呜……我穿了水手服却把水手帽忘在车把上了，嘴角和胸口也全沾上了绿抹茶！'
      },
      {
        id: 'c15-s4',
        name: '草帽女孩',
        image: './assets/detective/c15-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我戴着黄草帽吃柠檬甜筒呢，小嘴巴干干净净的！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小企鹅没戴水手帽（帽子挂在车把上），嘴巴和衣服还沾着绿色抹茶冰淇淋！'
  },
  {
    id: 'c16',
    caseNumber: 16,
    chapterId: 'town',
    difficulty: 2,
    title: '图书馆书架后的小读者',
    sceneImage: './assets/detective/c16-scene.jpg',
    questionParts: [
      { text: '图书馆', tone: 'place' },
      { text: '里，是谁偷偷' },
      { text: '躲在书架后', tone: 'action' },
      { text: '？' }
    ],
    questionSpeech: '第十六案！安静的图书馆里，是谁躲在书架后面？用放大镜看看书架边和小圆凳上！',
    clues: [
      {
        id: 'c16-tail',
        label: '打卷的粉色小尾巴',
        icon: '🐷',
        x: 0.8,
        y: 0.52,
        r: 0.1,
        discoverySpeech: '哇！大书架右边露出一条细细打卷的粉色小尾巴！'
      },
      {
        id: 'c16-glasses',
        label: '红框圆眼镜',
        icon: '👓',
        x: 0.81,
        y: 0.68,
        r: 0.11,
        discoverySpeech: '旁边的木圆凳上还放着一副红框圆眼镜，有人眯着眼睛忘记戴眼镜啦！'
      }
    ],
    suspects: [
      {
        id: 'c16-s1',
        name: '猫头鹰',
        image: './assets/detective/c16-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我的红框圆眼镜好好架在鼻梁上呢，而且我长的是羽毛尾巴，不是粉色卷尾巴！',
        confessSpeech: ''
      },
      {
        id: 'c16-s2',
        name: '柴犬宝宝',
        image: './assets/detective/c16-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我的尾巴毛茸茸的黄白色，可不是光溜溜的粉色细卷尾哦！',
        confessSpeech: ''
      },
      {
        id: 'c16-s3',
        name: '小灰猫',
        image: './assets/detective/c16-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我戴的是蓝框眼镜，尾巴长长带灰色花纹，不是粉色卷尾巴！',
        confessSpeech: ''
      },
      {
        id: 'c16-s4',
        name: '小粉猪',
        image: './assets/detective/c16-s4.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '眯眯眼看你……我好像看不太清，不过我才没躲在书架后面呢！',
        confessSpeech: '哼哼……这本图画书太有趣啦，我忘了戴红框眼镜躲在书架后看书，结果粉卷尾巴露出来咯！'
      }
    ],
    revealSummary: '书架边露出的打卷粉色小尾巴，和凳子上遗落的红框圆眼镜，直接锁定没戴眼镜的小粉猪！'
  },
  {
    id: 'c17',
    caseNumber: 17,
    chapterId: 'town',
    difficulty: 2,
    title: '邮局被拆开的礼物盒',
    sceneImage: './assets/detective/c17-scene.jpg',
    questionParts: [
      { text: '邮局', tone: 'place' },
      { text: '里，是谁偷偷' },
      { text: '拆开', tone: 'action' },
      { text: '了礼物盒？' }
    ],
    questionSpeech: '第十七案！邮局柜台上，是谁把红波点礼物盒偷偷拆开了？用放大镜找找礼盒和桌面上的碎屑！',
    clues: [
      {
        id: 'c17-box',
        label: '拆开的礼盒与金丝带',
        icon: '🎁',
        x: 0.38,
        y: 0.64,
        r: 0.13,
        discoverySpeech: '红波点礼物盒被拆得七零八落，绑盒子的闪亮金色丝带也被抽走了！'
      },
      {
        id: 'c17-shells',
        label: '散落的碎花生壳',
        icon: '🥜',
        x: 0.65,
        y: 0.73,
        r: 0.14,
        discoverySpeech: '木头桌面上撒了一大堆咬碎的棕色花生壳，是谁嘴馋偷吃盒子里的花生啦？'
      }
    ],
    suspects: [
      {
        id: 'c17-s1',
        name: '小白猫',
        image: './assets/detective/c17-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我一直在玩蓝色毛线球，我对脆花生可不感兴趣哦！',
        confessSpeech: ''
      },
      {
        id: 'c17-s2',
        name: '小松鼠',
        image: './assets/detective/c17-s2.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '（唔唔）我腮帮子鼓鼓的是因为刚才吹气球，不是藏了东西哦！',
        confessSpeech: '唔……（鼓着腮帮）盒子里的花生太香了，我手里还拿着金丝带，脚边全是花生壳，被发现啦！'
      },
      {
        id: 'c17-s3',
        name: '蜂蜜熊',
        image: './assets/detective/c17-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我只顾着抱紧我的大罐甜蜂蜜，爪子上没有碎花生壳和金丝带！',
        confessSpeech: ''
      },
      {
        id: 'c17-s4',
        name: '送信狐狸',
        image: './assets/detective/c17-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我正准备寄出一封贴着红心邮票的信，信封封得好好的，没有拆礼物盒！',
        confessSpeech: ''
      }
    ],
    revealSummary: '鼓着腮帮子、手里攥着金色丝带、脚边一地碎花生壳的小松鼠就是小调皮！'
  },
  {
    id: 'c18',
    caseNumber: 18,
    chapterId: 'town',
    difficulty: 2,
    title: '海滩野餐垫的啃西瓜案',
    sceneImage: './assets/detective/c18-scene.jpg',
    questionParts: [
      { text: '沙滩', tone: 'place' },
      { text: '野餐垫上，是谁' },
      { text: '偷啃', tone: 'action' },
      { text: '了大红西瓜？' }
    ],
    questionSpeech: '第十八案！阳光海滩上，是谁偷啃了野餐垫上的大红西瓜？看看沙地上的小脚印形状吧！',
    suspects: [
      {
        id: 'c18-s1',
        name: '小青蛙',
        image: './assets/detective/c18-s1.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '呱呱！沙滩上好热呀，我一直在水里游泳没去过野餐垫哦！',
        confessSpeech: '呱呱……大西瓜又甜又凉快，我嘴角还粘着红西瓜汁和黑瓜籽，沙地上的绿蹼脚印也是我留下的！'
      },
      {
        id: 'c18-s2',
        name: '小黄鸭',
        image: './assets/detective/c18-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我一直在捧着椰子喝菠萝椰汁呢，嘴巴上一点红西瓜汁都没有哦！',
        confessSpeech: ''
      },
      {
        id: 'c18-s3',
        name: '小白兔',
        image: './assets/detective/c18-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我喝完牛奶嘴边一圈白胡子呢，而且我的兔脚印不是绿色的三趾蹼印！',
        confessSpeech: ''
      },
      {
        id: 'c18-s4',
        name: '小刺猬',
        image: './assets/detective/c18-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我抱着自己的大青苹果还没咬呢，西瓜可不是我啃的！',
        confessSpeech: ''
      }
    ],
    revealSummary: '沙滩上的绿色青蛙蹼脚印，正好对应嘴角粘着红西瓜汁和黑瓜籽的小青蛙！'
  },
  {
    id: 'c19',
    caseNumber: 19,
    chapterId: 'master',
    difficulty: 3,
    title: '甜品屋的紫马卡龙与绿袜子',
    sceneImage: './assets/detective/c19-scene.jpg',
    questionParts: [
      { text: '甜品屋', tone: 'place' },
      { text: '里，是谁' },
      { text: '偷吃', tone: 'action' },
      { text: '了紫马卡龙并掉了袜子？' }
    ],
    questionSpeech: '第十九案烧脑挑战！甜品屋里，谁同时偷吃了紫色马卡龙，又在木地板上掉了一只绿波点袜子？',
    suspects: [
      {
        id: 'c19-s1',
        name: '小白兔',
        image: './assets/detective/c19-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我穿好了一双绿波点袜子一只都没少，而且我在啃胡萝卜，嘴角干干净净！',
        confessSpeech: ''
      },
      {
        id: 'c19-s2',
        name: '小橘猫',
        image: './assets/detective/c19-s2.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我只剩一只绿袜子，但我嘴边是黄色柠檬酱，可不是紫色马卡龙碎屑哦！',
        confessSpeech: ''
      },
      {
        id: 'c19-s3',
        name: '小柴犬',
        image: './assets/detective/c19-s3.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '我刚才一直在甜品店门口排队，袜子少了一只是洗衣机吃掉的！',
        confessSpeech: '汪呜……光顾着吃紫马卡龙粘了满嘴紫碎屑，急着逃跑还弄丢了一只绿波点袜子！'
      },
      {
        id: 'c19-s4',
        name: '小棕熊',
        image: './assets/detective/c19-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我脚上穿着一双好好的棕色小皮靴呢，没穿过绿波点袜子哦！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小柴犬同时满足「嘴角沾着紫色碎屑」和「脚上少了一只绿波点袜子」两个条件，双特征锁定真凶！'
  },
  {
    id: 'c20',
    caseNumber: 20,
    chapterId: 'master',
    difficulty: 3,
    title: '天文馆的金星闪粉与破格子布',
    sceneImage: './assets/detective/c20-scene.jpg',
    questionParts: [
      { text: '天文馆', tone: 'place' },
      { text: '里，是谁' },
      { text: '打翻', tone: 'action' },
      { text: '金闪粉还挂破了衣服？' }
    ],
    questionSpeech: '第二十案烧脑挑战！天文馆里，是谁打翻了金色闪粉，逃走时又在三脚架上勾破了红白格子布？',
    suspects: [
      {
        id: 'c20-s1',
        name: '小熊猫',
        image: './assets/detective/c20-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我虽然穿红白格子马甲，但我的马甲完整极了没破洞，小爪子也干干净净！',
        confessSpeech: ''
      },
      {
        id: 'c20-s2',
        name: '小狐狸',
        image: './assets/detective/c20-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我戴的是蓝色条纹围巾，爪子上沾的是银色闪粉，不是红白格子和金闪粉哦！',
        confessSpeech: ''
      },
      {
        id: 'c20-s3',
        name: '小企鹅',
        image: './assets/detective/c20-s3.jpg',
        isCulprit: false,
        alibiSpeech: '哎呀我的红白马甲确实勾破了个三角缺口，但我翅膀光洁，一粒金闪粉都没沾上！',
        confessSpeech: ''
      },
      {
        id: 'c20-s4',
        name: '小浣熊',
        image: './assets/detective/c20-s4.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '衣服下摆破了个洞？那是新款透气时尚！闪粉是星星自己飞来的！',
        confessSpeech: '嘻嘻……我想用金闪粉做星星望远镜，结果红白格子马甲被三脚架挂破了一角，爪子全亮晶晶啦！'
      }
    ],
    revealSummary: '小浣熊的红白格子马甲下摆有明显三角破洞，并且双爪闪耀着金色星星闪粉，完美吻合现场！'
  },
  {
    id: 'c21',
    caseNumber: 21,
    chapterId: 'master',
    difficulty: 3,
    title: '温室花房的粉花瓣与单只红雨靴',
    sceneImage: './assets/detective/c21-scene.jpg',
    questionParts: [
      { text: '温室花房', tone: 'place' },
      { text: '里，是谁' },
      { text: '踩翻', tone: 'action' },
      { text: '花盆又陷丢了红雨靴？' }
    ],
    questionSpeech: '第二十一案烧脑挑战！温室花房里，谁同时带着满身粉色花瓣，又在泥坑里陷丢了一只红雨靴？',
    suspects: [
      {
        id: 'c21-s1',
        name: '小刺猬',
        image: './assets/detective/c21-s1.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '哎呀我只穿了一只靴子透气，背上的小碎花是春风吹过来的嘛！',
        confessSpeech: '对不起……花瓣掉在我小刺上，我一紧张跑开把一只红雨靴忘在黑泥巴里了！'
      },
      {
        id: 'c21-s2',
        name: '小白羊',
        image: './assets/detective/c21-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我虽然掉了一只红雨靴，但身上粘的是黄菊花瓣，不是现场的粉色花瓣呀！',
        confessSpeech: ''
      },
      {
        id: 'c21-s3',
        name: '小棕猴',
        image: './assets/detective/c21-s3.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我头上沾了粉花瓣，可你低头看，我的两只红雨靴都整整齐齐穿着呢！',
        confessSpeech: ''
      },
      {
        id: 'c21-s4',
        name: '小黄鸭',
        image: './assets/detective/c21-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我穿的是黄色小雨靴，身上干干净净一片花瓣也没有！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小刺猬既沾满粉色花瓣、脚上又刚好少了一只红雨靴（另一只脚光脚踩泥），双条件完全匹配！'
  },
  {
    id: 'c22',
    caseNumber: 22,
    chapterId: 'master',
    difficulty: 3,
    title: '红砖墙上的蓝鲸粉笔涂鸦',
    sceneImage: './assets/detective/c22-scene.jpg',
    questionParts: [
      { text: '公园砖墙', tone: 'place' },
      { text: '上，是谁用' },
      { text: '两种粉笔', tone: 'action' },
      { text: '画了小鲸鱼？' }
    ],
    questionSpeech: '第二十二案烧脑挑战！红砖墙上的画只用了哪两种颜色的粉笔？仔细看看四位小朋友手上的粉笔灰！',
    suspects: [
      {
        id: 'c22-s1',
        name: '小白猫',
        image: './assets/detective/c22-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我手上沾的是蓝粉笔和粉红色粉笔，可砖墙上根本没有用到粉红色哦！',
        confessSpeech: ''
      },
      {
        id: 'c22-s2',
        name: '小考拉',
        image: './assets/detective/c22-s2.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '砖墙上的小鲸鱼真可爱！不过我只是帮老师收了一下粉笔盒哦！',
        confessSpeech: '嘿嘿！我觉得红砖墙空空的，就用蓝色粉笔画小鲸鱼、黄色粉笔画星星，两只手全沾色啦！'
      },
      {
        id: 'c22-s3',
        name: '小棕熊',
        image: './assets/detective/c22-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我手上是黄粉笔和绿粉笔，我画的是绿草地，不是蓝色小鲸鱼！',
        confessSpeech: ''
      },
      {
        id: 'c22-s4',
        name: '小狐狸',
        image: './assets/detective/c22-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我沾的是粉红色和黄色粉笔灰，没碰过蓝色粉笔呀！',
        confessSpeech: ''
      }
    ],
    revealSummary: '砖墙涂鸦严格只用了蓝色和黄色两种粉笔，只有小考拉双手同时沾着蓝粉和黄粉！'
  },
  {
    id: 'c23',
    caseNumber: 23,
    chapterId: 'master',
    difficulty: 3,
    title: '丰收苹果园的掉扣红苹果',
    sceneImage: './assets/detective/c23-scene.jpg',
    questionParts: [
      { text: '苹果园', tone: 'place' },
      { text: '里，是谁' },
      { text: '摘红苹果', tone: 'action' },
      { text: '还掉了金纽扣？' }
    ],
    questionSpeech: '第二十三案烧脑挑战！苹果园树下掉了红苹果和一颗金纽扣！仔细看每个小家伙篮子里的水果和外套扣子！',
    suspects: [
      {
        id: 'c23-s1',
        name: '小棕熊',
        image: './assets/detective/c23-s1.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我提了一篮红苹果，但你数数我蓝外套上的三颗金纽扣，一颗也没掉！',
        confessSpeech: ''
      },
      {
        id: 'c23-s2',
        name: '小白羊',
        image: './assets/detective/c23-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我的蓝外套确实少了一颗扣子，但我篮子里装的是黄梨，可不是红苹果哦！',
        confessSpeech: ''
      },
      {
        id: 'c23-s3',
        name: '小狐狸',
        image: './assets/detective/c23-s3.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '我的外套本来就喜欢少一颗扣子呀，红苹果是在果园外面买的！',
        confessSpeech: '呜……我爬梯子摘红苹果时，外套最下面那颗金纽扣刮掉在石头旁边啦！'
      },
      {
        id: 'c23-s4',
        name: '小灰兔',
        image: './assets/detective/c23-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我穿的是绿毛衣没有金纽扣，采的也是清脆绿苹果呀！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小狐狸篮子里装着红苹果，同时蓝色外套最下方刚好少了一颗金纽扣（露出线头），两项证据缺一不可！'
  },
  {
    id: 'c24',
    caseNumber: 24,
    chapterId: 'master',
    difficulty: 3,
    title: '玩具工坊的星星拼图与绿颜料',
    sceneImage: './assets/detective/c24-scene.jpg',
    questionParts: [
      { text: '玩具工坊', tone: 'place' },
      { text: '里，是谁拿了' },
      { text: '星星拼图', tone: 'action' },
      { text: '还打翻了绿颜料？' }
    ],
    questionSpeech: '第二十四案终极神探考验！看看城堡拼图中间少了什么形状的拼图块，桌上又打翻了什么颜色的颜料？',
    suspects: [
      {
        id: 'c24-s1',
        name: '小黄狗',
        image: './assets/detective/c24-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我爪子上确实沾了绿颜料，但你仔细看我胸口口袋里的拼图块，那是爱心形状的！',
        confessSpeech: ''
      },
      {
        id: 'c24-s2',
        name: '小花猫',
        image: './assets/detective/c24-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我口袋里露出的虽是星星拼图，但我脸蛋和爪子沾的是蓝色颜料，不是绿色呀！',
        confessSpeech: ''
      },
      {
        id: 'c24-s3',
        name: '小棕熊',
        image: './assets/detective/c24-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我拿的是圆形拼图块，爪子沾的是红颜料，两样都跟工坊桌面不符哦！',
        confessSpeech: ''
      },
      {
        id: 'c24-s4',
        name: '小熊猫',
        image: './assets/detective/c24-s4.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '我口袋里装的只是小点心，别往里瞄呀，手上的颜色是我新做的手套！',
        confessSpeech: '哈哈终极考验被你破案啦！星星拼图正藏在我背带裤口袋里，手上的绿颜料也不小心碰翻啦！'
      }
    ],
    revealSummary: '城堡拼图缺的是五角星形状，桌上打翻的是翠绿颜料——只有口袋装着黄星星拼图、手和脸沾着绿颜料的小熊猫才是终极小调皮！'
  },
  {
    id: 'c25',
    caseNumber: 25,
    chapterId: 'science',
    difficulty: 2,
    title: '神奇的绿脚印',
    sceneImage: './assets/detective/c25-scene.jpg',
    questionParts: [
      { text: '画室', tone: 'place' },
      { text: '里，蓝黄颜料' },
      { text: '混出了', tone: 'action' },
      { text: '谁的脚印？' }
    ],
    questionSpeech: '第二十五案！科学小挑战！画室地上只打翻了蓝色和黄色两罐颜料，它们混在一起变成了什么颜色？快找出踩到中间水洼的小调皮！',
    suspects: [
      {
        id: 'c25-s1',
        name: '小白兔',
        image: './assets/detective/c25-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我只踩到了左边的纯蓝色颜料，小爪子上一点绿色都没有哦！',
        confessSpeech: ''
      },
      {
        id: 'c25-s2',
        name: '小橘猫',
        image: './assets/detective/c25-s2.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '奇怪呀，地上明明没有绿色颜料罐，怎么会有绿脚印呢？反正不是我！',
        confessSpeech: '喵呜……原来蓝色加黄色会变成亮绿色！我从中间走过去，把绿脚印印了一地啦！'
      },
      {
        id: 'c25-s3',
        name: '小棕熊',
        image: './assets/detective/c25-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我的小熊掌只沾到了纯黄色的颜料，没踩进中间混色的地方呀！',
        confessSpeech: ''
      },
      {
        id: 'c25-s4',
        name: '小企鹅',
        image: './assets/detective/c25-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我画的是红太阳，脚掌上沾的是大红色颜料，和蓝黄混色没关系哦！',
        confessSpeech: ''
      }
    ],
    revealSummary: '科学小知识：蓝色 + 黄色 = 绿色！只有爪子沾着鲜亮绿色颜料的小橘猫踩过了蓝黄交汇处！'
  },
  {
    id: 'c26',
    caseNumber: 26,
    chapterId: 'science',
    difficulty: 2,
    title: '满屋飞的静电气球',
    sceneImage: './assets/detective/c26-scene.jpg',
    questionParts: [
      { text: '客厅', tone: 'place' },
      { text: '里，是谁把气球' },
      { text: '擦出静电', tone: 'action' },
      { text: '吸满墙？' }
    ],
    questionSpeech: '第二十六案！客厅的彩色气球全都自己吸到墙壁和天花板上啦！用放大镜看看谁的毛毛炸开、还有气球粘在头上？',
    suspects: [
      {
        id: 'c26-s1',
        name: '小企鹅',
        image: './assets/detective/c26-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我的羽毛滑溜溜的、领结整整齐齐，一点静电都没有摩擦出来哦！',
        confessSpeech: ''
      },
      {
        id: 'c26-s2',
        name: '小乌龟',
        image: './assets/detective/c26-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我的脑袋光光绿绿的，连一根乱翘的头发都没有，气球粘不住呀！',
        confessSpeech: ''
      },
      {
        id: 'c26-s3',
        name: '小青蛙',
        image: './assets/detective/c26-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我一直在吹派对小喇叭呢，身上光滑干爽，没有静电火花！',
        confessSpeech: ''
      },
      {
        id: 'c26-s4',
        name: '小绵羊',
        image: './assets/detective/c26-s4.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '咩咩……今天发型有点蓬松只是睡醒没梳头，头上红红的应该不是气球吧？',
        confessSpeech: '哈哈被看穿啦！我拿气球蹭羊毛好玩，结果产生静电把气球吸满屋，还粘在我爆炸头上啦！'
      }
    ],
    revealSummary: '摩擦羊毛会产生静电吸住气球！头发炸成蒲公英、头上还粘着小红气球的小绵羊就是小调皮！'
  },
  {
    id: 'c27',
    caseNumber: 27,
    chapterId: 'science',
    difficulty: 2,
    title: '没碰断的蜘蛛网',
    sceneImage: './assets/detective/c27-scene.jpg',
    questionParts: [
      { text: '储藏室', tone: 'place' },
      { text: '门框完好，是谁' },
      { text: '钻进去', tone: 'action' },
      { text: '偷吃饼干？' }
    ],
    questionSpeech: '第二十七案！储藏室门框中间的蜘蛛网一根都没断，里面的黄油饼干却被偷吃啦！想想看，谁能从底下的矮缝隙钻过去？',
    suspects: [
      {
        id: 'c27-s1',
        name: '小刺猬',
        image: './assets/detective/c27-s1.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '我这么小个子，跑起来快着呢，才没注意门上有什么蜘蛛网！',
        confessSpeech: '唔……（嚼饼干）我个子矮矮的直接从蜘蛛网底下钻进去拿了黄油饼干，没碰断网也被你猜中啦！'
      },
      {
        id: 'c27-s2',
        name: '长颈鹿',
        image: './assets/detective/c27-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我脖子这么长，如果走进门框，蜘蛛网肯定早就挂到我脸上啦！',
        confessSpeech: ''
      },
      {
        id: 'c27-s3',
        name: '大棕熊',
        image: './assets/detective/c27-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我个子又高又胖，连低头都钻不过那张完整的蜘蛛网哦！',
        confessSpeech: ''
      },
      {
        id: 'c27-s4',
        name: '小梅花鹿',
        image: './assets/detective/c27-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我头顶着高高的鹿角，要是钻进去肯定把蜘蛛网挑破啦！',
        confessSpeech: ''
      }
    ],
    revealSummary: '蜘蛛网横在门框中上部且完好无损，只有个子矮小的小刺猬能从底部钻入，而且他手里正拿着黄油饼干！'
  },
  {
    id: 'c28',
    caseNumber: 28,
    chapterId: 'science',
    difficulty: 2,
    title: '神秘的大门牙印',
    sceneImage: './assets/detective/c28-scene.jpg',
    questionParts: [
      { text: '野餐桌', tone: 'place' },
      { text: '上的苹果，被谁用' },
      { text: '大门牙', tone: 'action' },
      { text: '啃了一口？' }
    ],
    questionSpeech: '第二十八案！放大镜照照野餐桌上的大红苹果，缺口里留着什么样的牙齿印？快找出对应的动物特征！',
    suspects: [
      {
        id: 'c28-s1',
        name: '小黄鸭',
        image: './assets/detective/c28-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我的嘴巴是扁扁圆圆的鸭嘴，一颗牙齿都没有，咬不出方形牙印哦！',
        confessSpeech: ''
      },
      {
        id: 'c28-s2',
        name: '小老虎',
        image: './assets/detective/c28-s2.jpg',
        isCulprit: false,
        alibiSpeech: '你看我的嘴，都是尖尖三角形的小獠牙，不是平平宽宽的大门牙呀！',
        confessSpeech: ''
      },
      {
        id: 'c28-s3',
        name: '小河狸',
        image: './assets/detective/c28-s3.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '嘻嘻，我手里只是捡了片好看的树叶，可别光盯着我的大门牙笑呀！',
        confessSpeech: '哈哈被发现了！我平时爱啃木头，门牙又宽又平，忍不住咬了大红苹果一口，牙印太明显啦！'
      },
      {
        id: 'c28-s4',
        name: '小猫头鹰',
        image: './assets/detective/c28-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我是小鸟嘴巴弯弯尖尖的，没有门牙，根本咬不出两道方牙印！',
        confessSpeech: ''
      }
    ],
    revealSummary: '红苹果缺口上并排的两道宽大方牙印，正是拥有标志性扁平大门牙的小河狸留下的！'
  },
  {
    id: 'c29',
    caseNumber: 29,
    chapterId: 'science',
    difficulty: 2,
    title: '冰沙与暖手宝',
    sceneImage: './assets/detective/c29-scene.jpg',
    questionParts: [
      { text: '冬日木屋', tone: 'place' },
      { text: '里，是谁偷喝了' },
      { text: '蓝莓冰沙', tone: 'action' },
      { text: '冻到发抖？' }
    ],
    questionSpeech: '第二十九案！下雪天里，木屋桌上滚烫的热可可一口没动，旁边的蓝莓冰沙却被喝光了！快看看谁冻得直哆嗦！',
    suspects: [
      {
        id: 'c29-s1',
        name: '小棕熊',
        image: './assets/detective/c29-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我一直在捧着冒热气的热茶暖手呢，脸颊红扑扑暖烘烘的！',
        confessSpeech: ''
      },
      {
        id: 'c29-s2',
        name: '小狐狸',
        image: './assets/detective/c29-s2.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '阿、阿嚏！我只是觉得窗外风有点大……绝对没喝冰凉凉的蓝莓冰沙！',
        confessSpeech: '嘶……冰沙太好吃了一口喝光，结果冻得我直打哆嗦，连舌头和嘴角都染成亮蓝色啦！'
      },
      {
        id: 'c29-s3',
        name: '小熊猫',
        image: './assets/detective/c29-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我穿着厚毛衣抱着粉色暖手宝呢，一点都不冷，嘴巴干干净净！',
        confessSpeech: ''
      },
      {
        id: 'c29-s4',
        name: '小白兔',
        image: './assets/detective/c29-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我正吃着热乎乎的烤红薯，身上暖洋洋的，才没碰冷冰冰的冰沙呢！',
        confessSpeech: ''
      }
    ],
    revealSummary: '喝了冰冷蓝莓冰沙会身体发冷、舌头变蓝——只有冻得直打哆嗦、吐出蓝舌头的小狐狸偷喝了冰沙！'
  },
  {
    id: 'c30',
    caseNumber: 30,
    chapterId: 'science',
    difficulty: 2,
    title: '悄悄修好秋千的小英雄',
    sceneImage: './assets/detective/c30-scene.jpg',
    questionParts: [
      { text: '公园秋千', tone: 'place' },
      { text: '是谁做好事' },
      { text: '悄悄修好', tone: 'action' },
      { text: '了？' }
    ],
    questionSpeech: '第三十案暖心大揭秘！这次不是抓小调皮哦！公园的破秋千被谁悄悄缠上荧光绿胶带修好了？找出这位神秘小英雄吧！',
    suspects: [
      {
        id: 'c30-s1',
        name: '小灰兔',
        image: './assets/detective/c30-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我刚才一直在给小雏菊浇水呢，没有带工具也没有绿色条纹胶带哦！',
        confessSpeech: ''
      },
      {
        id: 'c30-s2',
        name: '小花猫',
        image: './assets/detective/c30-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我一直在草坪上跳粉色跳绳，不会修木头秋千呀！',
        confessSpeech: ''
      },
      {
        id: 'c30-s3',
        name: '小黄狗',
        image: './assets/detective/c30-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我只带着彩色飞盘在跑来跑去玩，没有绿色修补胶带呢！',
        confessSpeech: ''
      },
      {
        id: 'c30-s4',
        name: '小浣熊',
        image: './assets/detective/c30-s4.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '咦？秋千已经修结实啦？太好了，大家都能开心荡秋千咯！（把口袋捂紧）',
        confessSpeech: '嘿嘿不用谢！我怕大家摔跤就悄悄修好了，没想到工具腰带和手腕上的荧光绿胶带露馅啦！'
      }
    ],
    revealSummary: '原来做好事不留名的小英雄是小浣熊！他腰带口袋里的荧光绿条纹胶带和手腕残条，与秋千上的修补处一模一样！'
  },
  {
    id: 'c31',
    caseNumber: 31,
    chapterId: 'fantasy',
    difficulty: 3,
    title: '恐龙博物馆的夜光贴纸',
    sceneImage: './assets/detective/c31-scene.jpg',
    questionParts: [
      { text: '恐龙博物馆', tone: 'place' },
      { text: '里，是谁拿走了' },
      { text: '月亮和火箭', tone: 'action' },
      { text: '夜光贴纸？' }
    ],
    questionSpeech: '第三十一案！恐龙博物馆的夜光贴纸背胶上少了两个形状！用放大镜仔细看看，到底是谁把那两张贴纸全贴在身上了？',
    suspects: [
      {
        id: 'c31-s1',
        name: '小柴犬',
        image: './assets/detective/c31-s1.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '汪呜，博物馆里好暗呀，我脸颊和帽子上亮闪闪的只是……只是反光啦！',
        confessSpeech: '嘻嘻……夜光月亮和火箭贴纸太酷啦，我忍不住贴在脸颊和探险帽上，结果天一黑就发光露馅啦！'
      },
      {
        id: 'c31-s2',
        name: '小白兔',
        image: './assets/detective/c31-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我耳朵上虽然有月亮贴纸，但背心上贴的是粉红爱心，没有火箭贴纸哦！',
        confessSpeech: ''
      },
      {
        id: 'c31-s3',
        name: '小棕熊',
        image: './assets/detective/c31-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我身上贴的是火箭和黄太阳贴纸，少掉的弯弯月亮贴纸不在我这儿呀！',
        confessSpeech: ''
      },
      {
        id: 'c31-s4',
        name: '小企鹅',
        image: './assets/detective/c31-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我只戴着干净的博物馆小胸章，一张发光贴纸都没有拿呢！',
        confessSpeech: ''
      }
    ],
    revealSummary: '背胶上正好缺了弯月亮和火箭两张形状，只有脸上贴着弯月亮、帽子贴着火箭的小柴犬完全匹配！'
  },
  {
    id: 'c32',
    caseNumber: 32,
    chapterId: 'fantasy',
    difficulty: 3,
    title: '太空舱失踪的星星饼干',
    sceneImage: './assets/detective/c32-scene.jpg',
    questionParts: [
      { text: '太空舱', tone: 'place' },
      { text: '里，是谁偷吃了' },
      { text: '星星饼干', tone: 'action' },
      { text: '还撞掉了天线球？' }
    ],
    questionSpeech: '第三十二案！失重太空舱里飘着星星饼干渣和一颗蓝弹簧球，舷窗玻璃上还印着神秘鼻子印！快找出小宇航员里的贪吃鬼！',
    suspects: [
      {
        id: 'c32-s1',
        name: '小白猫',
        image: './assets/detective/c32-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我的头箍上两颗蓝色弹簧球都好好的，脸上也干干净净的哦！',
        confessSpeech: ''
      },
      {
        id: 'c32-s2',
        name: '小狐狸',
        image: './assets/detective/c32-s2.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我掉了一颗蓝弹簧球，但我的鼻子尖尖长长的，玻璃上的圆圆猪鼻子印可不是我！',
        confessSpeech: ''
      },
      {
        id: 'c32-s3',
        name: '小粉猪',
        image: './assets/detective/c32-s3.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '哼哼……太空里飘来飘去太晕了，头顶少了什么零件我都没发现！',
        confessSpeech: '呜……星星饼干飘到嘴边太香啦，我凑窗边偷看星星还印下了圆鼻子印，弹簧球也飞掉咯！'
      },
      {
        id: 'c32-s4',
        name: '小棕熊',
        image: './assets/detective/c32-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我戴的是完好无损的红色弹簧球头箍，不是蓝色的哦！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小粉猪同时符合「掉了一颗蓝色弹簧球」「圆圆双孔猪鼻子印」和「嘴角星星饼干渣」三大铁证！'
  },
  {
    id: 'c33',
    caseNumber: 33,
    chapterId: 'fantasy',
    difficulty: 3,
    title: '海底水族馆的水洼倒影',
    sceneImage: './assets/detective/c33-scene.jpg',
    questionParts: [
      { text: '水族馆', tone: 'place' },
      { text: '水洼倒影里的' },
      { text: '小丑鱼帽', tone: 'action' },
      { text: '是谁落下的？' }
    ],
    questionSpeech: '第三十三案！海底隧道地上的水洼映出了上面挂着的帽子倒影，旁边还掉了一条紫贝壳手链！仔细观察是谁少了这两样东西？',
    suspects: [
      {
        id: 'c33-s1',
        name: '小水獭',
        image: './assets/detective/c33-s1.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '我刚在看大海龟呢，头顶凉凉的、手腕空空的，只是……只是喜欢透透气！',
        confessSpeech: '嘿嘿！我凑近水洼学小鱼吐泡泡，结果把橙色小丑鱼帽和紫贝壳手链都忘在隧道里啦！'
      },
      {
        id: 'c33-s2',
        name: '小企鹅',
        image: './assets/detective/c33-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我的橙色小丑鱼帽好好戴在头上呢，一只也没有丢哦！',
        confessSpeech: ''
      },
      {
        id: 'c33-s3',
        name: '小海豹',
        image: './assets/detective/c33-s3.jpg',
        isCulprit: false,
        alibiSpeech: '你看我两只手腕上都戴着紫贝壳手链，两条都在，没有少掉呀！',
        confessSpeech: ''
      },
      {
        id: 'c33-s4',
        name: '小青蛙',
        image: './assets/detective/c33-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我戴着自己的绿色蛙眼帽拍照呢，可不是橙色小丑鱼帽！',
        confessSpeech: ''
      }
    ],
    revealSummary: '水洼倒影揭示了橙色小丑鱼帽，地上还有紫贝壳手链——光着头、戴着配套紫贝壳项链却光着手腕的小水獭就是失主！'
  },
  {
    id: 'c34',
    caseNumber: 34,
    chapterId: 'fantasy',
    difficulty: 3,
    title: '蒸汽小火车的“漏嘴乘客”',
    sceneImage: './assets/detective/c34-scene.jpg',
    questionParts: [
      { text: '小火车', tone: 'place' },
      { text: '上，是谁打翻' },
      { text: '蓝莓汁', tone: 'action' },
      { text: '又在说假话？' }
    ],
    questionSpeech: '第三十四案！先点「听证词」听听乘客怎么说！窗外正飘着大雪，桌上打翻了深紫蓝莓汁，还有一张三角孔车票！谁露馅了？',
    suspects: [
      {
        id: 'c34-s1',
        name: '小白兔',
        image: './assets/detective/c34-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我拿的是圆孔车票，毛衣干干净净，一点蓝莓汁都没溅到哦！',
        confessSpeech: ''
      },
      {
        id: 'c34-s2',
        name: '小考拉',
        image: './assets/detective/c34-s2.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '哈！我一路上都在海边晒太阳呢，外面的大雪跟我没关系，袖子紫紫的才不是蓝莓汁！',
        confessSpeech: '呜……我戴着墨镜不小心说漏嘴啦！其实我坐着三角孔车票车厢，还把蓝莓汁打翻在袖子上咯！'
      },
      {
        id: 'c34-s3',
        name: '小棕熊',
        image: './assets/detective/c34-s3.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我也是三角孔车票，但我一直在啃脆苹果，背心干干净净没有蓝莓汁！',
        confessSpeech: ''
      },
      {
        id: 'c34-s4',
        name: '小橘猫',
        image: './assets/detective/c34-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我溅到的是亮橙色橙汁，车票还是星星孔的，和桌上完全不一样！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小考拉不仅撒谎说“在海边晒太阳”（窗外正下雪），袖子还沾着紫蓝莓汁、手里拿着三角孔车票，彻底露馅！'
  },
  {
    id: 'c35',
    caseNumber: 35,
    chapterId: 'fantasy',
    difficulty: 3,
    title: '魔法厨房的喷火蛋糕',
    sceneImage: './assets/detective/c35-scene.jpg',
    questionParts: [
      { text: '魔法厨房', tone: 'place' },
      { text: '里，是谁加错了' },
      { text: '柠檬和辣椒', tone: 'action' },
      { text: '？' }
    ],
    questionSpeech: '第三十五案！蛋糕竟然咕噜咕噜喷出小火苗啦！仔细看看碗旁边掉着什么奇怪调料，谁的围裙口袋藏着它们？',
    suspects: [
      {
        id: 'c35-s1',
        name: '小绵羊',
        image: './assets/detective/c35-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我严格按照食谱准备了红草莓和绿薄荷，小脸干干净净哦！',
        confessSpeech: ''
      },
      {
        id: 'c35-s2',
        name: '小狐狸',
        image: './assets/detective/c35-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我口袋里虽然有黄柠檬，但我没有拿红辣椒，脸上也没有被熏黑呀！',
        confessSpeech: ''
      },
      {
        id: 'c35-s3',
        name: '小恐龙',
        image: './assets/detective/c35-s3.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '咳咳！蛋糕喷火肯定是因为烤箱太热情了，我脸上黑黑的只是时尚腮红！',
        confessSpeech: '嗷呜对不起！我把红辣椒当成红草莓、黄柠檬当成奶油加进去啦，结果把自己的脸也熏黑咯！'
      },
      {
        id: 'c35-s4',
        name: '小花猫',
        image: './assets/detective/c35-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我只是凑太近闻香味鼻尖沾了点灰，口袋里装的是樱桃和裱花袋呢！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小恐龙脸上沾着黑烟灰，围裙口袋同时装着黄柠檬和红辣椒，完美还原“喷火蛋糕”现场！'
  },
  {
    id: 'c36',
    caseNumber: 36,
    chapterId: 'fantasy',
    difficulty: 3,
    title: '童话树屋的秘密大派对',
    sceneImage: './assets/detective/c36-scene.jpg',
    questionParts: [
      { text: '童话树屋', tone: 'place' },
      { text: '里，是谁在' },
      { text: '偷偷准备', tone: 'action' },
      { text: '惊喜大派对？' }
    ],
    questionSpeech: '第三十六案三特征终极考验！看看彩旗按规律缺了什么颜色？蜡笔盒少了哪支？木地板上又是谁的泥脚印？',
    suspects: [
      {
        id: 'c36-s1',
        name: '小灰兔',
        image: './assets/detective/c36-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我手里拿的是紫蜡笔，但彩旗是红色的，而且我的小兔脚白白净净哦！',
        confessSpeech: ''
      },
      {
        id: 'c36-s2',
        name: '小狐狸',
        image: './assets/detective/c36-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我拿了蓝彩旗和泥脚印，但我拿着的是绿蜡笔，不是盒子里缺的紫蜡笔呀！',
        confessSpeech: ''
      },
      {
        id: 'c36-s3',
        name: '小黄鸭',
        image: './assets/detective/c36-s3.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我拿着紫蜡笔和蓝彩旗，但我的脚掌是扁扁鸭蹼，踩不出圆熊掌印！',
        confessSpeech: ''
      },
      {
        id: 'c36-s4',
        name: '小熊猫',
        image: './assets/detective/c36-s4.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '嘿嘿保密保密！我只是偷偷画了一张贺卡……别看我口袋里的蓝三角旗呀！',
        confessSpeech: '惊喜大揭秘！我想给所有好朋友开树屋派对，拿了紫蜡笔、补上蓝彩旗，还留下了圆熊泥脚印！'
      }
    ],
    revealSummary: '彩旗按「红-黄-蓝」缺蓝色、蜡笔盒缺紫色、地板上是圆熊掌泥印——只有小熊猫集齐全部三大特征！'
  },
  {
    id: 'c37',
    caseNumber: 37,
    chapterId: 'world',
    difficulty: 3,
    title: '极地冰屋的彩虹围巾',
    sceneImage: './assets/detective/c37-scene.jpg',
    questionParts: [
      { text: '极地冰屋', tone: 'place' },
      { text: '外，是谁滑雪' },
      { text: '滑丢了', tone: 'action' },
      { text: '毛球和雪镜？' }
    ],
    questionSpeech: '第三十七案环游世界第一站！北极极光下的冰屋滑道上掉了黄色毛线球和橙色护目镜！是谁把这两样东西全丢啦？',
    suspects: [
      {
        id: 'c37-s1',
        name: '小北极熊',
        image: './assets/detective/c37-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我的彩虹围巾两颗黄毛球都在呢，头上戴的也是蓝色雪镜哦！',
        confessSpeech: ''
      },
      {
        id: 'c37-s2',
        name: '小企鹅',
        image: './assets/detective/c37-s2.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '阿嚏！滑雪滑太快风好大呀，我围巾少了个毛球怎么自己都不知道？',
        confessSpeech: '嘿嘿滑冰滑得太开心，彩虹围巾的黄毛球掉了，橙色护目镜也忘在冰块上啦！'
      },
      {
        id: 'c37-s3',
        name: '小雪豹',
        image: './assets/detective/c37-s3.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我围巾少了一颗球，但我戴的是纯绿色围巾，不是彩虹围巾哦！',
        confessSpeech: ''
      },
      {
        id: 'c37-s4',
        name: '小海豹',
        image: './assets/detective/c37-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我的彩虹围巾确实少了个毛球，但橙色护目镜好好戴在我头上呢！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小企鹅戴着少了一颗黄毛球的彩虹围巾，而且额头光光的没有橙色护目镜，双特征精准锁定！'
  },
  {
    id: 'c38',
    caseNumber: 38,
    chapterId: 'world',
    difficulty: 3,
    title: '热气球嘉年华的飞走地图',
    sceneImage: './assets/detective/c38-scene.jpg',
    questionParts: [
      { text: '热气球', tone: 'place' },
      { text: '篮筐里，是谁落下了' },
      { text: '缺角地图', tone: 'action' },
      { text: '和橡果壳？' }
    ],
    questionSpeech: '第三十八案！热气球竹篮里留着一角撕破的金色地图、红星星望远镜断绳和棕色橡果壳！快找齐三项特征的主人！',
    suspects: [
      {
        id: 'c38-s1',
        name: '小猫头鹰',
        image: './assets/detective/c38-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我的地图四个角完完整整，手里拿的也是普通双筒望远镜哦！',
        confessSpeech: ''
      },
      {
        id: 'c38-s2',
        name: '小狐狸',
        image: './assets/detective/c38-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我拿的是蓝月亮望远镜和甜葡萄，没有橡果壳，也不是红星星望远镜！',
        confessSpeech: ''
      },
      {
        id: 'c38-s3',
        name: '小松鼠',
        image: './assets/detective/c38-s3.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '唔……在天上看云朵太激动了，尾巴上粘的东西肯定是小树叶吧！',
        confessSpeech: '嘻嘻我坐热气球啃橡果太兴奋，把地图撕掉一角、红星望远镜绳也扯断在篮筐里啦！'
      },
      {
        id: 'c38-s4',
        name: '小棕熊',
        image: './assets/detective/c38-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我的红星望远镜挂绳好好的，手里拿的是蜂蜜三明治，没有带地图哦！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小松鼠同时拥有缺角金色地图、断绳红星望远镜，蓬松尾巴上还沾着棕色橡果壳！'
  },
  {
    id: 'c39',
    caseNumber: 39,
    chapterId: 'world',
    difficulty: 3,
    title: '樱花茶屋的抹茶大福',
    sceneImage: './assets/detective/c39-scene.jpg',
    questionParts: [
      { text: '樱花茶屋', tone: 'place' },
      { text: '里，是谁偷咬了' },
      { text: '抹茶大福', tone: 'action' },
      { text: '还掉了发卡？' }
    ],
    questionSpeech: '第三十九案！樱花树下的矮桌上，裹着白米粉的抹茶大福被咬了一口，旁边还掉了一朵粉色樱花发卡！是谁呀？',
    suspects: [
      {
        id: 'c39-s1',
        name: '小三花猫',
        image: './assets/detective/c39-s1.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '喵……今天樱花风真大呀，我胡子上白白的肯定不是大福糯米粉！',
        confessSpeech: '喵呜对不起！抹茶大福软乎乎太好吃了，胡子沾满白米粉，连右耳朵的樱花发卡也掉啦！'
      },
      {
        id: 'c39-s2',
        name: '小柴犬',
        image: './assets/detective/c39-s2.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我鼻尖沾了白面粉，但我戴的是蓝色发带，没有粉樱花发卡哦！',
        confessSpeech: ''
      },
      {
        id: 'c39-s3',
        name: '小白兔',
        image: './assets/detective/c39-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我两边耳朵上的两朵樱花发卡都戴得好好的，胡子也干净极了！',
        confessSpeech: ''
      },
      {
        id: 'c39-s4',
        name: '小熊猫',
        image: './assets/detective/c39-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我嘴角沾的是棕色巧克力碎，不是白白的糯米粉哦！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小三花猫胡子和鼻尖沾着白糯米粉，而且头顶刚好少了一朵粉色樱花发卡，双证吻合！'
  },
  {
    id: 'c40',
    caseNumber: 40,
    chapterId: 'world',
    difficulty: 3,
    title: '金字塔探险的太阳徽章',
    sceneImage: './assets/detective/c40-scene.jpg',
    questionParts: [
      { text: '金字塔', tone: 'place' },
      { text: '庭院里，是谁带走了' },
      { text: '太阳徽章', tone: 'action' },
      { text: '还拖了尾巴印？' }
    ],
    questionSpeech: '第四十案！古老金字塔石台上少了一枚金色太阳徽章，沙地上留着一道又宽又长的拖尾巴痕迹！是谁拿走的？',
    suspects: [
      {
        id: 'c40-s1',
        name: '小骆驼',
        image: './assets/detective/c40-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我背包上别的是银色月亮徽章，我的小尾巴短短的拖不出宽尾巴印！',
        confessSpeech: ''
      },
      {
        id: 'c40-s2',
        name: '小梅花鹿',
        image: './assets/detective/c40-s2.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我拿着一枚金色太阳贴徽章，但我的尾巴又小又短，根本拖不出沙沟呀！',
        confessSpeech: ''
      },
      {
        id: 'c40-s3',
        name: '小狐狸',
        image: './assets/detective/c40-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我背包上是蓝色星星徽章，爪子上没有金色沙子，也没有太阳徽章！',
        confessSpeech: ''
      },
      {
        id: 'c40-s4',
        name: '小鳄鱼',
        image: './assets/detective/c40-s4.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '呃……我口袋里金光闪闪的是小饼干，尾巴沾沙子只是顺路扫地！',
        confessSpeech: '哈哈被大侦探看穿啦！我想借太阳徽章拍张探险照，结果又粗又长的大尾巴把沙地拖出印记啦！'
      }
    ],
    revealSummary: '小鳄鱼胸前口袋露出了金色太阳徽章，又粗又长的绿色鳞片尾巴上沾满金黄沙子，与沙地拖尾痕完全一致！'
  },
  {
    id: 'c41',
    caseNumber: 41,
    chapterId: 'world',
    difficulty: 3,
    title: '珊瑚沉船的珍珠宝箱',
    sceneImage: './assets/detective/c41-scene.jpg',
    questionParts: [
      { text: '珊瑚宝箱', tone: 'place' },
      { text: '里，是谁拿了' },
      { text: '粉珍珠', tone: 'action' },
      { text: '还蹭了紫墨水？' }
    ],
    questionSpeech: '第四十一案！海底珍珠宝箱里的粉红珍珠少了一颗，锁扣旁边还溅了一大滩紫色墨汁！是谁潜水太调皮啦？',
    suspects: [
      {
        id: 'c41-s1',
        name: '小水獭',
        image: './assets/detective/c41-s1.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我脚蹼沾了紫墨水，但我捡到的是一枚大金币，不是粉红珍珠哦！',
        confessSpeech: ''
      },
      {
        id: 'c41-s2',
        name: '小河狸',
        image: './assets/detective/c41-s2.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '咕噜咕噜……海底章鱼喷墨真好玩，我手里闪粉光的只是贝壳糖果啦！',
        confessSpeech: '呜……我打开宝箱惊动了小章鱼被喷了一身紫墨水，那颗亮晶晶的粉珍珠我马上放回去！'
      },
      {
        id: 'c41-s3',
        name: '小青蛙',
        image: './assets/detective/c41-s3.jpg',
        isCulprit: false,
        alibiSpeech: '我确实拿着一颗粉珍珠，但我的亮黄泳衣干干净净，一点紫墨水都没有！',
        confessSpeech: ''
      },
      {
        id: 'c41-s4',
        name: '小企鹅',
        image: './assets/detective/c41-s4.jpg',
        isCulprit: false,
        alibiSpeech: '我一直在和海藻玩耍，既没有粉珍珠也没有紫墨水哦！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小河狸同时符合「手持亮晶晶粉珍珠」和「背心与脸颊溅满紫墨水」，精准破案！'
  },
  {
    id: 'c42',
    caseNumber: 42,
    chapterId: 'world',
    difficulty: 3,
    title: '星空马戏团的终极大魔术',
    sceneImage: './assets/detective/c42-scene.jpg',
    questionParts: [
      { text: '星空马戏团', tone: 'place' },
      { text: '里，是谁藏起' },
      { text: '三大道具', tone: 'action' },
      { text: '准备压轴魔术？' }
    ],
    questionSpeech: '第四十二案大结局终极考验！魔法帽少了红星星胸针、魔术箱勾住了彩虹丝巾、舞台上洒满金星星亮片！谁是压轴大魔术师？',
    suspects: [
      {
        id: 'c42-s1',
        name: '小棕熊',
        image: './assets/detective/c42-s1.jpg',
        isCulprit: false,
        alibiSpeech: '我有红星胸针和金亮片，但我拿的是纯蓝色丝巾，不是彩虹丝巾哦！',
        confessSpeech: ''
      },
      {
        id: 'c42-s2',
        name: '小橘猫',
        image: './assets/detective/c42-s2.jpg',
        isCulprit: false,
        alibiSpeech: '我拿了彩虹丝巾也沾了金亮片，但我戴的是黄色弯月亮胸针，不是红星星！',
        confessSpeech: ''
      },
      {
        id: 'c42-s3',
        name: '小白兔',
        image: './assets/detective/c42-s3.jpg',
        isCulprit: true,
        alibiSpeech: '',
        testimonySpeech: '叮叮当当！压轴魔术马上开场啦，猜猜神奇大兔子把宝贝藏在哪里？',
        confessSpeech: '哇！恭喜你通关全部 42 案荣登「宇宙级神探」！红星胸针、彩虹丝巾和金星星亮片全都在我这里，为你变一场大烟花吧！'
      },
      {
        id: 'c42-s4',
        name: '小柴犬',
        image: './assets/detective/c42-s4.jpg',
        isCulprit: false,
        alibiSpeech: '虽然我有红星胸针和彩虹丝巾，但我的皮鞋和毛毛干干净净，一粒金亮片都没有！',
        confessSpeech: ''
      }
    ],
    revealSummary: '小白兔集齐「红星星胸针」「彩虹魔术丝巾」与「金色星星亮片」三大终极证据，圆满解锁宇宙级神探！'
  }
];
