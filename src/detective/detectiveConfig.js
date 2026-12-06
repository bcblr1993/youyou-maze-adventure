export const DETECTIVE_STORAGE_KEY = 'youyou_detective_v1';

export const DETECTIVE_CHAPTERS = [
  {
    id: 'home',
    title: '第一章：温馨家里的小秘密',
    subtitle: '第 1–6 案 · 痕迹、剪影与躲猫猫',
    badge: '🏡 家里篇'
  },
  {
    id: 'outdoor',
    title: '第二章：奇趣户外大探险',
    subtitle: '第 7–12 案 · 逻辑推理与双线索排除',
    badge: '🌳 户外篇'
  },
  {
    id: 'town',
    title: '第三章：梦幻小镇奇遇记',
    subtitle: '第 13–17 案 · 花店、音乐、冰品与邮局推理',
    badge: '🎡 小镇篇'
  }
];

export const DETECTIVE_RANKS = [
  { minSolved: 0, icon: '🔎', title: '见习小侦探' },
  { minSolved: 4, icon: '🐾', title: '放大镜达人' },
  { minSolved: 8, icon: '✨', title: '观察小能手' },
  { minSolved: 12, icon: '🏅', title: '小镇智多星' },
  { minSolved: 17, icon: '👑', title: '超级大侦探' }
];

export const DETECTIVE_CASES = [
  {
    id: 'c01',
    caseNumber: 1,
    chapterId: 'home',
    title: '客厅打翻的蓝颜料',
    sceneImage: './assets/detective/c01-scene.jpg',
    questionParts: [
      { text: '客厅', tone: 'place' },
      { text: '里，是谁' },
      { text: '打翻', tone: 'action' },
      { text: '了蓝色颜料？' }
    ],
    questionSpeech: '第一案！客厅里，是谁打翻了蓝色颜料？用放大镜找找地板上的线索吧！',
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
    title: '高台上的草莓蛋糕',
    sceneImage: './assets/detective/c02-scene.jpg',
    questionParts: [
      { text: '厨房', tone: 'place' },
      { text: '里，是谁' },
      { text: '偷吃', tone: 'action' },
      { text: '了草莓蛋糕？' }
    ],
    questionSpeech: '第二案！厨房里，是谁偷吃了高台上的草莓蛋糕？看看桌下和蛋糕旁有什么线索！',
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
        confessSpeech: '哈哈被认出来啦！我最喜欢用长鼻子喷泡泡一边唱歌一边洗澡了！'
      }
    ],
    revealSummary: '浴帘后的大扇耳和翘起的长鼻子剪影，正是刚刚围着条纹毛巾洗完澡的小蓝象！'
  },
  {
    id: 'c05',
    caseNumber: 5,
    chapterId: 'home',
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
        confessSpeech: '哈哈！我伸长脖子轻轻一贴就够到天花板啦，看我手里还有剩下的星星贴纸呢！'
      }
    ],
    revealSummary: '地上没有凳子梯子，只有长脖子的小长颈鹿能把五颗金星星贴在黑板最高处！'
  },
  {
    id: 'c09',
    caseNumber: 9,
    chapterId: 'outdoor',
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
    title: '雪地里的胡萝卜大雪人',
    sceneImage: './assets/detective/c12-scene.jpg',
    questionParts: [
      { text: '雪地', tone: 'place' },
      { text: '里，是谁悄悄' },
      { text: '堆好了', tone: 'action' },
      { text: '胡萝卜大雪人？' }
    ],
    questionSpeech: '第十二案终极挑战！雪地里是谁悄悄堆好了大雪人？找出雪人脖子上的围巾和雪地上的手套两条线索！',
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
        confessSpeech: '汪呜！我怕雪人冷把红白围巾送给它，滚雪球时又弄丢了一只橙手套，被大侦探发现啦！'
      }
    ],
    revealSummary: '小柴犬把红白条纹围巾给了雪人（脖子光光的），手上又刚好少了一只橙色手套，双线索锁定真凶！'
  },
  {
    id: 'c13',
    caseNumber: 13,
    chapterId: 'town',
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
    title: '音乐教室偷偷弹钢琴',
    sceneImage: './assets/detective/c14-scene.jpg',
    questionParts: [
      { text: '音乐教室', tone: 'place' },
      { text: '里，是谁偷偷' },
      { text: '弹了', tone: 'action' },
      { text: '钢琴？' }
    ],
    questionSpeech: '第十四案！音乐教室里，是谁偷偷在钢琴上跳着弹琴？看看琴键和琴凳上遗留的线索！',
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
        confessSpeech: '哼哼……这本图画书太有趣啦，我忘了戴红框眼镜躲在书架后看书，结果粉卷尾巴露出来咯！'
      }
    ],
    revealSummary: '书架边露出的打卷粉色小尾巴，和凳子上遗落的红框圆眼镜，直接锁定没戴眼镜的小粉猪！'
  },
  {
    id: 'c17',
    caseNumber: 17,
    chapterId: 'town',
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
  }
];
