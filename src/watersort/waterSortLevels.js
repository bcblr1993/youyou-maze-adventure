import { generateWaterSortPuzzle } from "./waterSortSolver.js";

export const WATERSORT_THEMES = {
  meadow: { name: "萤火森林台", emoji: "🌿", bgTop: "#064e3b", bgBottom: "#022c22" },
  candy: { name: "莓果甜梦阁", emoji: "🍓", bgTop: "#4c0519", bgBottom: "#2a0826" },
  ocean: { name: "深海星晶坊", emoji: "🌊", bgTop: "#0c4a6e", bgBottom: "#082f49" },
  royal: { name: "午夜星辰殿", emoji: "👑", bgTop: "#2e1065", bgBottom: "#170b3b" }
};

export const WATERSORT_LEVELS = [
  {
    "id": 1,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁启蒙",
    "numColors": 2,
    "name": "草莓柠檬杯",
    "par": 3,
    "introVoice": "第1关草莓柠檬杯！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "pink",
        "pink",
        "gold",
        "gold"
      ],
      [
        "gold",
        "gold",
        "pink",
        "pink"
      ],
      []
    ]
  },
  {
    "id": 2,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁启蒙",
    "numColors": 2,
    "name": "双色果汁露",
    "par": 3,
    "introVoice": "第2关双色果汁露！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "pink",
        "pink",
        "gold",
        "gold"
      ],
      [
        "pink",
        "pink",
        "gold",
        "gold"
      ],
      []
    ]
  },
  {
    "id": 3,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁启蒙",
    "numColors": 3,
    "name": "三味水果茶",
    "par": 4,
    "introVoice": "第3关三味水果茶！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "gold",
        "gold",
        "sky",
        "sky"
      ],
      [
        "pink",
        "pink",
        "sky",
        "sky"
      ],
      [
        "pink",
        "pink",
        "gold",
        "gold"
      ],
      [],
      []
    ]
  },
  {
    "id": 4,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁启蒙",
    "numColors": 3,
    "name": "彩虹气泡水",
    "par": 4,
    "introVoice": "第4关彩虹气泡水！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "gold",
        "gold",
        "sky",
        "sky"
      ],
      [
        "pink",
        "pink",
        "gold",
        "gold"
      ],
      [
        "sky",
        "sky",
        "pink",
        "pink"
      ],
      [],
      []
    ]
  },
  {
    "id": 5,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁启蒙",
    "numColors": 3,
    "name": "薄荷甜橙汁",
    "par": 4,
    "introVoice": "第5关薄荷甜橙汁！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "sky",
        "sky",
        "pink",
        "pink"
      ],
      [
        "pink",
        "pink",
        "gold",
        "gold"
      ],
      [
        "sky",
        "sky",
        "gold",
        "gold"
      ],
      [],
      []
    ]
  },
  {
    "id": 6,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁启蒙",
    "numColors": 4,
    "name": "小熊调色盘",
    "par": 9,
    "introVoice": "第6关小熊调色盘！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "pink",
        "gold",
        "sky",
        "sky"
      ],
      [
        "pink",
        "pink",
        "pink",
        "mint"
      ],
      [
        "sky",
        "gold",
        "gold",
        "mint"
      ],
      [
        "sky",
        "gold",
        "mint",
        "mint"
      ],
      [],
      []
    ]
  },
  {
    "id": 7,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁启蒙",
    "numColors": 4,
    "name": "四叶草鲜饮",
    "par": 10,
    "introVoice": "第7关四叶草鲜饮！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "gold",
        "sky",
        "sky",
        "pink"
      ],
      [
        "gold",
        "sky",
        "sky",
        "gold"
      ],
      [
        "gold",
        "mint",
        "pink",
        "pink"
      ],
      [
        "pink",
        "mint",
        "mint",
        "mint"
      ],
      [],
      []
    ]
  },
  {
    "id": 8,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁启蒙",
    "numColors": 4,
    "name": "阳光果园露",
    "par": 11,
    "introVoice": "第8关阳光果园露！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "mint",
        "mint",
        "gold",
        "sky"
      ],
      [
        "sky",
        "sky",
        "gold",
        "pink"
      ],
      [
        "pink",
        "gold",
        "mint",
        "pink"
      ],
      [
        "gold",
        "mint",
        "sky",
        "pink"
      ],
      [],
      []
    ]
  },
  {
    "id": 9,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁启蒙",
    "numColors": 4,
    "name": "蜜糖彩虹瓶",
    "par": 11,
    "introVoice": "第9关蜜糖彩虹瓶！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "pink",
        "pink",
        "mint",
        "mint"
      ],
      [
        "pink",
        "sky",
        "mint",
        "gold"
      ],
      [
        "sky",
        "gold",
        "mint",
        "gold"
      ],
      [
        "pink",
        "sky",
        "sky",
        "gold"
      ],
      [],
      []
    ]
  },
  {
    "id": 10,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁启蒙",
    "numColors": 4,
    "name": "花朵魔法瓶",
    "par": 11,
    "introVoice": "第10关花朵魔法瓶！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "sky",
        "sky",
        "mint",
        "pink"
      ],
      [
        "pink",
        "mint",
        "mint",
        "gold"
      ],
      [
        "gold",
        "sky",
        "mint",
        "pink"
      ],
      [
        "sky",
        "pink",
        "gold",
        "gold"
      ],
      [],
      []
    ]
  },
  {
    "id": 11,
    "tier": 2,
    "theme": "candy",
    "ageTag": "4-5岁进阶",
    "numColors": 5,
    "name": "草莓棉花糖",
    "par": 14,
    "introVoice": "第11关草莓棉花糖！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "gold",
        "sky",
        "pink",
        "pink"
      ],
      [
        "mint",
        "sky",
        "grape",
        "mint"
      ],
      [
        "gold",
        "mint",
        "pink",
        "gold"
      ],
      [
        "grape",
        "grape",
        "mint",
        "pink"
      ],
      [
        "sky",
        "sky",
        "gold",
        "grape"
      ],
      [],
      []
    ]
  },
  {
    "id": 12,
    "tier": 2,
    "theme": "candy",
    "ageTag": "4-5岁进阶",
    "numColors": 5,
    "name": "双色奶昔瓶",
    "par": 15,
    "introVoice": "第12关双色奶昔瓶！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "mint",
        "gold",
        "sky",
        "grape"
      ],
      [
        "grape",
        "mint",
        "pink",
        "gold"
      ],
      [
        "sky",
        "gold",
        "mint",
        "gold"
      ],
      [
        "sky",
        "grape",
        "sky",
        "mint"
      ],
      [
        "pink",
        "pink",
        "pink",
        "grape"
      ],
      [],
      []
    ]
  },
  {
    "id": 13,
    "tier": 2,
    "theme": "candy",
    "ageTag": "4-5岁进阶",
    "numColors": 5,
    "name": "五彩果冻露",
    "par": 16,
    "introVoice": "第13关五彩果冻露！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "gold",
        "sky",
        "sky",
        "sky"
      ],
      [
        "gold",
        "grape",
        "pink",
        "mint"
      ],
      [
        "grape",
        "gold",
        "mint",
        "gold"
      ],
      [
        "mint",
        "pink",
        "grape",
        "pink"
      ],
      [
        "sky",
        "pink",
        "grape",
        "mint"
      ],
      [],
      []
    ]
  },
  {
    "id": 14,
    "tier": 2,
    "theme": "candy",
    "ageTag": "4-5岁进阶",
    "numColors": 5,
    "name": "葡萄跳跳糖",
    "par": 16,
    "introVoice": "第14关葡萄跳跳糖！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "pink",
        "grape",
        "sky",
        "sky"
      ],
      [
        "grape",
        "gold",
        "sky",
        "pink"
      ],
      [
        "grape",
        "grape",
        "mint",
        "pink"
      ],
      [
        "mint",
        "gold",
        "mint",
        "sky"
      ],
      [
        "gold",
        "gold",
        "pink",
        "mint"
      ],
      [],
      []
    ]
  },
  {
    "id": 15,
    "tier": 2,
    "theme": "candy",
    "ageTag": "4-5岁进阶",
    "numColors": 6,
    "name": "奶油糖霜台",
    "par": 17,
    "introVoice": "第15关奶油糖霜台！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "tangerine",
        "mint",
        "grape",
        "sky"
      ],
      [
        "mint",
        "gold",
        "pink",
        "pink"
      ],
      [
        "mint",
        "gold",
        "grape",
        "sky"
      ],
      [
        "grape",
        "sky",
        "sky",
        "tangerine"
      ],
      [
        "pink",
        "pink",
        "gold",
        "grape"
      ],
      [
        "gold",
        "tangerine",
        "tangerine",
        "mint"
      ],
      [],
      []
    ]
  },
  {
    "id": 16,
    "tier": 2,
    "theme": "candy",
    "ageTag": "4-5岁进阶",
    "numColors": 6,
    "name": "六色甜品杯",
    "par": 18,
    "introVoice": "第16关六色甜品杯！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "sky",
        "mint",
        "sky",
        "gold"
      ],
      [
        "grape",
        "mint",
        "pink",
        "mint"
      ],
      [
        "grape",
        "tangerine",
        "pink",
        "mint"
      ],
      [
        "sky",
        "tangerine",
        "gold",
        "gold"
      ],
      [
        "tangerine",
        "tangerine",
        "grape",
        "sky"
      ],
      [
        "grape",
        "pink",
        "pink",
        "gold"
      ],
      [],
      []
    ]
  },
  {
    "id": 17,
    "tier": 2,
    "theme": "candy",
    "ageTag": "4-5岁进阶",
    "numColors": 6,
    "name": "梦幻棒棒糖",
    "par": 19,
    "introVoice": "第17关梦幻棒棒糖！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "gold",
        "mint",
        "mint",
        "pink"
      ],
      [
        "gold",
        "sky",
        "gold",
        "grape"
      ],
      [
        "tangerine",
        "tangerine",
        "gold",
        "mint"
      ],
      [
        "tangerine",
        "pink",
        "mint",
        "pink"
      ],
      [
        "sky",
        "grape",
        "pink",
        "sky"
      ],
      [
        "sky",
        "grape",
        "grape",
        "tangerine"
      ],
      [],
      []
    ]
  },
  {
    "id": 18,
    "tier": 2,
    "theme": "candy",
    "ageTag": "4-5岁进阶",
    "numColors": 6,
    "name": "蜂蜜苏打瓶",
    "par": 19,
    "introVoice": "第18关蜂蜜苏打瓶！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "mint",
        "tangerine",
        "mint",
        "pink"
      ],
      [
        "grape",
        "pink",
        "tangerine",
        "pink"
      ],
      [
        "sky",
        "sky",
        "grape",
        "grape"
      ],
      [
        "gold",
        "tangerine",
        "pink",
        "mint"
      ],
      [
        "gold",
        "gold",
        "grape",
        "sky"
      ],
      [
        "sky",
        "gold",
        "mint",
        "tangerine"
      ],
      [],
      []
    ]
  },
  {
    "id": 19,
    "tier": 2,
    "theme": "candy",
    "ageTag": "4-5岁进阶",
    "numColors": 6,
    "name": "樱桃波波饮",
    "par": 19,
    "introVoice": "第19关樱桃波波饮！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "tangerine",
        "sky",
        "pink",
        "gold"
      ],
      [
        "sky",
        "pink",
        "pink",
        "grape"
      ],
      [
        "sky",
        "mint",
        "gold",
        "gold"
      ],
      [
        "pink",
        "gold",
        "grape",
        "grape"
      ],
      [
        "mint",
        "tangerine",
        "mint",
        "tangerine"
      ],
      [
        "grape",
        "sky",
        "tangerine",
        "mint"
      ],
      [],
      []
    ]
  },
  {
    "id": 20,
    "tier": 2,
    "theme": "candy",
    "ageTag": "4-5岁进阶",
    "numColors": 6,
    "name": "糖果调酒师",
    "par": 20,
    "introVoice": "第20关糖果调酒师！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "pink",
        "mint",
        "gold",
        "grape"
      ],
      [
        "sky",
        "tangerine",
        "mint",
        "mint"
      ],
      [
        "gold",
        "pink",
        "sky",
        "sky"
      ],
      [
        "grape",
        "mint",
        "gold",
        "tangerine"
      ],
      [
        "grape",
        "tangerine",
        "sky",
        "pink"
      ],
      [
        "pink",
        "gold",
        "grape",
        "tangerine"
      ],
      [],
      []
    ]
  },
  {
    "id": 21,
    "tier": 3,
    "theme": "ocean",
    "ageTag": "5-7岁动脑",
    "numColors": 7,
    "name": "珊瑚浅海露",
    "par": 21,
    "introVoice": "第21关珊瑚浅海露！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "cobalt",
        "mint",
        "sky",
        "gold"
      ],
      [
        "sky",
        "cobalt",
        "tangerine",
        "tangerine"
      ],
      [
        "mint",
        "grape",
        "grape",
        "cobalt"
      ],
      [
        "tangerine",
        "pink",
        "grape",
        "pink"
      ],
      [
        "gold",
        "gold",
        "sky",
        "grape"
      ],
      [
        "tangerine",
        "sky",
        "mint",
        "gold"
      ],
      [
        "cobalt",
        "pink",
        "pink",
        "mint"
      ],
      [],
      []
    ]
  },
  {
    "id": 22,
    "tier": 3,
    "theme": "ocean",
    "ageTag": "5-7岁动脑",
    "numColors": 7,
    "name": "蓝鲸珍珠瓶",
    "par": 22,
    "introVoice": "第22关蓝鲸珍珠瓶！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "pink",
        "tangerine",
        "cobalt",
        "mint"
      ],
      [
        "cobalt",
        "mint",
        "gold",
        "grape"
      ],
      [
        "gold",
        "gold",
        "cobalt",
        "sky"
      ],
      [
        "mint",
        "pink",
        "grape",
        "gold"
      ],
      [
        "tangerine",
        "cobalt",
        "tangerine",
        "mint"
      ],
      [
        "grape",
        "pink",
        "pink",
        "sky"
      ],
      [
        "grape",
        "sky",
        "tangerine",
        "sky"
      ],
      [],
      []
    ]
  },
  {
    "id": 23,
    "tier": 3,
    "theme": "ocean",
    "ageTag": "5-7岁动脑",
    "numColors": 7,
    "name": "七彩海星饮",
    "par": 24,
    "introVoice": "第23关七彩海星饮！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "tangerine",
        "grape",
        "tangerine",
        "pink"
      ],
      [
        "gold",
        "sky",
        "grape",
        "pink"
      ],
      [
        "gold",
        "gold",
        "cobalt",
        "tangerine"
      ],
      [
        "sky",
        "cobalt",
        "sky",
        "grape"
      ],
      [
        "mint",
        "mint",
        "sky",
        "pink"
      ],
      [
        "mint",
        "pink",
        "mint",
        "cobalt"
      ],
      [
        "gold",
        "grape",
        "tangerine",
        "cobalt"
      ],
      [],
      []
    ]
  },
  {
    "id": 24,
    "tier": 3,
    "theme": "ocean",
    "ageTag": "5-7岁动脑",
    "numColors": 7,
    "name": "贝壳微风水",
    "par": 25,
    "introVoice": "第24关贝壳微风水！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "pink",
        "tangerine",
        "pink",
        "grape"
      ],
      [
        "gold",
        "mint",
        "cobalt",
        "grape"
      ],
      [
        "gold",
        "cobalt",
        "pink",
        "grape"
      ],
      [
        "gold",
        "sky",
        "grape",
        "tangerine"
      ],
      [
        "sky",
        "mint",
        "tangerine",
        "sky"
      ],
      [
        "gold",
        "cobalt",
        "cobalt",
        "mint"
      ],
      [
        "tangerine",
        "pink",
        "sky",
        "mint"
      ],
      [],
      []
    ]
  },
  {
    "id": 25,
    "tier": 3,
    "theme": "ocean",
    "ageTag": "5-7岁动脑",
    "numColors": 7,
    "name": "深海荧光瓶",
    "par": 25,
    "introVoice": "第25关深海荧光瓶！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "mint",
        "pink",
        "gold",
        "tangerine"
      ],
      [
        "sky",
        "tangerine",
        "sky",
        "grape"
      ],
      [
        "sky",
        "pink",
        "mint",
        "tangerine"
      ],
      [
        "pink",
        "cobalt",
        "tangerine",
        "grape"
      ],
      [
        "gold",
        "cobalt",
        "sky",
        "cobalt"
      ],
      [
        "grape",
        "gold",
        "mint",
        "gold"
      ],
      [
        "grape",
        "mint",
        "cobalt",
        "pink"
      ],
      [],
      []
    ]
  },
  {
    "id": 26,
    "tier": 3,
    "theme": "ocean",
    "ageTag": "5-7岁动脑",
    "numColors": 8,
    "name": "水母霓虹露",
    "par": 25,
    "introVoice": "第26关水母霓虹露！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "pink",
        "mint",
        "magenta",
        "grape"
      ],
      [
        "pink",
        "sky",
        "magenta",
        "gold"
      ],
      [
        "mint",
        "mint",
        "grape",
        "gold"
      ],
      [
        "gold",
        "tangerine",
        "magenta",
        "grape"
      ],
      [
        "sky",
        "mint",
        "tangerine",
        "magenta"
      ],
      [
        "pink",
        "grape",
        "tangerine",
        "cobalt"
      ],
      [
        "sky",
        "cobalt",
        "pink",
        "sky"
      ],
      [
        "cobalt",
        "cobalt",
        "gold",
        "tangerine"
      ],
      [],
      []
    ]
  },
  {
    "id": 27,
    "tier": 3,
    "theme": "ocean",
    "ageTag": "5-7岁动脑",
    "numColors": 8,
    "name": "极光八色瓶",
    "par": 27,
    "introVoice": "第27关极光八色瓶！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "magenta",
        "mint",
        "mint",
        "pink"
      ],
      [
        "pink",
        "magenta",
        "grape",
        "sky"
      ],
      [
        "cobalt",
        "sky",
        "mint",
        "tangerine"
      ],
      [
        "tangerine",
        "cobalt",
        "gold",
        "tangerine"
      ],
      [
        "cobalt",
        "tangerine",
        "sky",
        "mint"
      ],
      [
        "grape",
        "gold",
        "magenta",
        "pink"
      ],
      [
        "gold",
        "gold",
        "grape",
        "sky"
      ],
      [
        "grape",
        "pink",
        "magenta",
        "cobalt"
      ],
      [],
      []
    ]
  },
  {
    "id": 28,
    "tier": 3,
    "theme": "ocean",
    "ageTag": "5-7岁动脑",
    "numColors": 8,
    "name": "潮汐宝石茶",
    "par": 27,
    "introVoice": "第28关潮汐宝石茶！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "grape",
        "gold",
        "grape",
        "tangerine"
      ],
      [
        "tangerine",
        "sky",
        "tangerine",
        "cobalt"
      ],
      [
        "grape",
        "sky",
        "gold",
        "mint"
      ],
      [
        "sky",
        "gold",
        "mint",
        "cobalt"
      ],
      [
        "grape",
        "pink",
        "magenta",
        "pink"
      ],
      [
        "cobalt",
        "tangerine",
        "gold",
        "sky"
      ],
      [
        "mint",
        "mint",
        "magenta",
        "magenta"
      ],
      [
        "magenta",
        "pink",
        "pink",
        "cobalt"
      ],
      [],
      []
    ]
  },
  {
    "id": 29,
    "tier": 3,
    "theme": "ocean",
    "ageTag": "5-7岁动脑",
    "numColors": 8,
    "name": "人鱼魔法露",
    "par": 28,
    "introVoice": "第29关人鱼魔法露！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "pink",
        "magenta",
        "magenta",
        "sky"
      ],
      [
        "tangerine",
        "pink",
        "grape",
        "tangerine"
      ],
      [
        "grape",
        "gold",
        "pink",
        "gold"
      ],
      [
        "mint",
        "sky",
        "magenta",
        "sky"
      ],
      [
        "tangerine",
        "mint",
        "grape",
        "cobalt"
      ],
      [
        "sky",
        "grape",
        "magenta",
        "cobalt"
      ],
      [
        "mint",
        "tangerine",
        "cobalt",
        "gold"
      ],
      [
        "pink",
        "cobalt",
        "mint",
        "gold"
      ],
      [],
      []
    ]
  },
  {
    "id": 30,
    "tier": 3,
    "theme": "ocean",
    "ageTag": "5-7岁动脑",
    "numColors": 8,
    "name": "海洋协奏曲",
    "par": 30,
    "introVoice": "第30关海洋协奏曲！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "magenta",
        "mint",
        "cobalt",
        "tangerine"
      ],
      [
        "pink",
        "tangerine",
        "pink",
        "tangerine"
      ],
      [
        "gold",
        "grape",
        "sky",
        "gold"
      ],
      [
        "mint",
        "magenta",
        "magenta",
        "cobalt"
      ],
      [
        "mint",
        "grape",
        "pink",
        "grape"
      ],
      [
        "cobalt",
        "sky",
        "mint",
        "gold"
      ],
      [
        "pink",
        "sky",
        "grape",
        "magenta"
      ],
      [
        "tangerine",
        "gold",
        "cobalt",
        "sky"
      ],
      [],
      []
    ]
  },
  {
    "id": 31,
    "tier": 4,
    "theme": "royal",
    "ageTag": "6-8岁大师",
    "numColors": 9,
    "name": "紫晶炼金台",
    "par": 30,
    "introVoice": "第31关紫晶炼金台！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "magenta",
        "cobalt",
        "sky",
        "cobalt"
      ],
      [
        "sky",
        "grape",
        "sky",
        "mint"
      ],
      [
        "pink",
        "mint",
        "tangerine",
        "tangerine"
      ],
      [
        "pink",
        "cobalt",
        "grape",
        "magenta"
      ],
      [
        "magenta",
        "sky",
        "gold",
        "lime"
      ],
      [
        "pink",
        "grape",
        "mint",
        "mint"
      ],
      [
        "lime",
        "gold",
        "pink",
        "tangerine"
      ],
      [
        "cobalt",
        "magenta",
        "gold",
        "lime"
      ],
      [
        "lime",
        "grape",
        "gold",
        "tangerine"
      ],
      [],
      []
    ]
  },
  {
    "id": 32,
    "tier": 4,
    "theme": "royal",
    "ageTag": "6-8岁大师",
    "numColors": 9,
    "name": "星月精灵露",
    "par": 30,
    "introVoice": "第32关星月精灵露！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "lime",
        "gold",
        "magenta",
        "magenta"
      ],
      [
        "grape",
        "gold",
        "sky",
        "grape"
      ],
      [
        "mint",
        "grape",
        "tangerine",
        "sky"
      ],
      [
        "mint",
        "grape",
        "sky",
        "lime"
      ],
      [
        "lime",
        "gold",
        "tangerine",
        "cobalt"
      ],
      [
        "lime",
        "cobalt",
        "cobalt",
        "tangerine"
      ],
      [
        "gold",
        "pink",
        "sky",
        "magenta"
      ],
      [
        "pink",
        "magenta",
        "tangerine",
        "pink"
      ],
      [
        "cobalt",
        "mint",
        "mint",
        "pink"
      ],
      [],
      []
    ]
  },
  {
    "id": 33,
    "tier": 4,
    "theme": "royal",
    "ageTag": "6-8岁大师",
    "numColors": 9,
    "name": "九色翡翠瓶",
    "par": 31,
    "introVoice": "第33关九色翡翠瓶！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "lime",
        "cobalt",
        "sky",
        "tangerine"
      ],
      [
        "mint",
        "gold",
        "cobalt",
        "magenta"
      ],
      [
        "grape",
        "mint",
        "magenta",
        "gold"
      ],
      [
        "grape",
        "tangerine",
        "magenta",
        "cobalt"
      ],
      [
        "mint",
        "sky",
        "magenta",
        "tangerine"
      ],
      [
        "sky",
        "grape",
        "lime",
        "gold"
      ],
      [
        "lime",
        "mint",
        "pink",
        "sky"
      ],
      [
        "cobalt",
        "pink",
        "pink",
        "tangerine"
      ],
      [
        "grape",
        "pink",
        "lime",
        "gold"
      ],
      [],
      []
    ]
  },
  {
    "id": 34,
    "tier": 4,
    "theme": "royal",
    "ageTag": "6-8岁大师",
    "numColors": 9,
    "name": "月光宝盒饮",
    "par": 31,
    "introVoice": "第34关月光宝盒饮！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "magenta",
        "tangerine",
        "cobalt",
        "pink"
      ],
      [
        "cobalt",
        "pink",
        "tangerine",
        "sky"
      ],
      [
        "magenta",
        "mint",
        "magenta",
        "grape"
      ],
      [
        "magenta",
        "mint",
        "lime",
        "lime"
      ],
      [
        "gold",
        "mint",
        "mint",
        "grape"
      ],
      [
        "pink",
        "lime",
        "grape",
        "gold"
      ],
      [
        "tangerine",
        "sky",
        "grape",
        "cobalt"
      ],
      [
        "cobalt",
        "sky",
        "gold",
        "lime"
      ],
      [
        "sky",
        "tangerine",
        "gold",
        "pink"
      ],
      [],
      []
    ]
  },
  {
    "id": 35,
    "tier": 4,
    "theme": "royal",
    "ageTag": "6-8岁大师",
    "numColors": 9,
    "name": "皇家魔药师",
    "par": 33,
    "introVoice": "第35关皇家魔药师！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "lime",
        "cobalt",
        "sky",
        "tangerine"
      ],
      [
        "magenta",
        "pink",
        "magenta",
        "lime"
      ],
      [
        "gold",
        "lime",
        "magenta",
        "gold"
      ],
      [
        "sky",
        "pink",
        "gold",
        "sky"
      ],
      [
        "grape",
        "pink",
        "cobalt",
        "grape"
      ],
      [
        "sky",
        "mint",
        "pink",
        "grape"
      ],
      [
        "tangerine",
        "magenta",
        "lime",
        "gold"
      ],
      [
        "tangerine",
        "mint",
        "cobalt",
        "mint"
      ],
      [
        "mint",
        "tangerine",
        "cobalt",
        "grape"
      ],
      [],
      []
    ]
  },
  {
    "id": 36,
    "tier": 4,
    "theme": "royal",
    "ageTag": "6-8岁大师",
    "numColors": 10,
    "name": "银河十全露",
    "par": 35,
    "introVoice": "第36关银河十全露！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "sky",
        "mint",
        "pink",
        "cobalt"
      ],
      [
        "grape",
        "lime",
        "cobalt",
        "gold"
      ],
      [
        "lime",
        "cobalt",
        "teal",
        "gold"
      ],
      [
        "tangerine",
        "pink",
        "grape",
        "cobalt"
      ],
      [
        "teal",
        "tangerine",
        "gold",
        "magenta"
      ],
      [
        "sky",
        "pink",
        "magenta",
        "magenta"
      ],
      [
        "sky",
        "mint",
        "sky",
        "teal"
      ],
      [
        "lime",
        "lime",
        "mint",
        "gold"
      ],
      [
        "tangerine",
        "grape",
        "mint",
        "tangerine"
      ],
      [
        "teal",
        "pink",
        "grape",
        "magenta"
      ],
      [],
      []
    ]
  },
  {
    "id": 37,
    "tier": 4,
    "theme": "royal",
    "ageTag": "6-8岁大师",
    "numColors": 10,
    "name": "星辰王冠瓶",
    "par": 35,
    "introVoice": "第37关星辰王冠瓶！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "teal",
        "cobalt",
        "pink",
        "gold"
      ],
      [
        "sky",
        "teal",
        "tangerine",
        "lime"
      ],
      [
        "mint",
        "magenta",
        "pink",
        "sky"
      ],
      [
        "cobalt",
        "cobalt",
        "pink",
        "magenta"
      ],
      [
        "gold",
        "teal",
        "grape",
        "lime"
      ],
      [
        "grape",
        "mint",
        "sky",
        "tangerine"
      ],
      [
        "tangerine",
        "grape",
        "mint",
        "magenta"
      ],
      [
        "grape",
        "gold",
        "lime",
        "gold"
      ],
      [
        "lime",
        "tangerine",
        "teal",
        "magenta"
      ],
      [
        "pink",
        "mint",
        "cobalt",
        "sky"
      ],
      [],
      []
    ]
  },
  {
    "id": 38,
    "tier": 4,
    "theme": "royal",
    "ageTag": "6-8岁大师",
    "numColors": 10,
    "name": "秘境大法师",
    "par": 37,
    "introVoice": "第38关秘境大法师！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "magenta",
        "tangerine",
        "sky",
        "cobalt"
      ],
      [
        "grape",
        "teal",
        "pink",
        "teal"
      ],
      [
        "lime",
        "grape",
        "pink",
        "sky"
      ],
      [
        "magenta",
        "mint",
        "lime",
        "lime"
      ],
      [
        "grape",
        "tangerine",
        "sky",
        "cobalt"
      ],
      [
        "grape",
        "gold",
        "teal",
        "mint"
      ],
      [
        "gold",
        "mint",
        "teal",
        "pink"
      ],
      [
        "magenta",
        "mint",
        "lime",
        "pink"
      ],
      [
        "gold",
        "tangerine",
        "magenta",
        "sky"
      ],
      [
        "gold",
        "cobalt",
        "tangerine",
        "cobalt"
      ],
      [],
      []
    ]
  },
  {
    "id": 39,
    "tier": 4,
    "theme": "royal",
    "ageTag": "6-8岁大师",
    "numColors": 10,
    "name": "奇幻水晶祭",
    "par": 37,
    "introVoice": "第39关奇幻水晶祭！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "teal",
        "grape",
        "mint",
        "cobalt"
      ],
      [
        "mint",
        "gold",
        "gold",
        "pink"
      ],
      [
        "grape",
        "tangerine",
        "magenta",
        "tangerine"
      ],
      [
        "sky",
        "teal",
        "gold",
        "cobalt"
      ],
      [
        "teal",
        "sky",
        "grape",
        "tangerine"
      ],
      [
        "pink",
        "mint",
        "lime",
        "tangerine"
      ],
      [
        "grape",
        "magenta",
        "lime",
        "cobalt"
      ],
      [
        "lime",
        "gold",
        "pink",
        "magenta"
      ],
      [
        "teal",
        "pink",
        "cobalt",
        "magenta"
      ],
      [
        "sky",
        "mint",
        "sky",
        "lime"
      ],
      [],
      []
    ]
  },
  {
    "id": 40,
    "tier": 4,
    "theme": "royal",
    "ageTag": "6-8岁大师",
    "numColors": 10,
    "name": "终极彩虹王",
    "par": 37,
    "introVoice": "第40关终极彩虹王！轻点或拖动水晶瓶，把同色魔法药水倒在一起吧！",
    "bottles": [
      [
        "mint",
        "tangerine",
        "tangerine",
        "mint"
      ],
      [
        "pink",
        "gold",
        "lime",
        "cobalt"
      ],
      [
        "grape",
        "grape",
        "cobalt",
        "magenta"
      ],
      [
        "magenta",
        "lime",
        "teal",
        "pink"
      ],
      [
        "gold",
        "mint",
        "tangerine",
        "teal"
      ],
      [
        "teal",
        "gold",
        "sky",
        "teal"
      ],
      [
        "sky",
        "gold",
        "sky",
        "grape"
      ],
      [
        "mint",
        "lime",
        "sky",
        "pink"
      ],
      [
        "lime",
        "magenta",
        "magenta",
        "tangerine"
      ],
      [
        "pink",
        "cobalt",
        "grape",
        "cobalt"
      ],
      [],
      []
    ]
  }
];

export function generateEndlessWaterLevel(round = 1) {
  const numColors = Math.min(10, 4 + Math.floor((round - 1) / 2));
  const minMoves = Math.min(34, 6 + round * 2);
  const puz =
    generateWaterSortPuzzle({ numColors, emptyBottles: 2, seed: 80000 + round * 53, tier: 3, minMoves, maxMoves: minMoves + 12, attempts: 220 }) ||
    generateWaterSortPuzzle({ numColors: 5, emptyBottles: 2, seed: 85000 + round * 53, tier: 2, minMoves: 8, maxMoves: 24, attempts: 200 });
  const themes = ["meadow", "candy", "ocean", "royal"];
  const picked = puz || { bottles: WATERSORT_LEVELS[(round - 1) % WATERSORT_LEVELS.length].bottles, par: 12 };
  return {
    id: `endless-${round}`,
    tier: 4,
    theme: themes[(round - 1) % themes.length],
    ageTag: "无限挑战",
    numColors,
    name: `无限倒水 #${round}`,
    par: picked.par,
    introVoice: `无限倒水第${round}关！一共有 ${numColors} 种颜色魔法药水等你分类！`,
    bottles: picked.bottles.map((b) => b.slice()),
    isEndless: true
  };
}
