import { generateWaterSortPuzzle } from "./waterSortSolver.js";

export const WATERSORT_THEMES = {
  meadow: { name: "草莓新手台", emoji: "🍓", bgTop: "#fef9ef", bgBottom: "#fde68a" },
  candy: { name: "彩虹糖果台", emoji: "🍭", bgTop: "#fdf2f8", bgBottom: "#fbcfe8" },
  starlight: { name: "星辉炼金台", emoji: "🌟", bgTop: "#eef2ff", bgBottom: "#c7d2fe" },
  royal: { name: "皇家魔药殿", emoji: "👑", bgTop: "#f5f3ff", bgBottom: "#ddd6fe" }
};

export const WATERSORT_LEVELS = [
  {
    "id": 1,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁入门",
    "numColors": 2,
    "name": "草莓双色饮",
    "par": 3,
    "introVoice": "第1关草莓双色饮！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "gold",
        "gold",
        "pink",
        "pink"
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
    "id": 2,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁入门",
    "numColors": 2,
    "name": "柠檬蓝莓汁",
    "par": 3,
    "introVoice": "第2关柠檬蓝莓汁！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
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
    "ageTag": "3-4岁入门",
    "numColors": 3,
    "name": "三色水果杯",
    "par": 3,
    "introVoice": "第3关三色水果杯！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "sky",
        "sky",
        "sky",
        "sky"
      ],
      [
        "gold",
        "gold",
        "pink",
        "pink"
      ],
      [
        "gold",
        "gold",
        "pink",
        "pink"
      ],
      [],
      []
    ]
  },
  {
    "id": 4,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁入门",
    "numColors": 3,
    "name": "薄荷橘子茶",
    "par": 4,
    "introVoice": "第4关薄荷橘子茶！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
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
    "id": 5,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁入门",
    "numColors": 3,
    "name": "彩虹气泡水",
    "par": 3,
    "introVoice": "第5关彩虹气泡水！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "gold",
        "gold",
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
        "sky",
        "sky"
      ],
      [],
      []
    ]
  },
  {
    "id": 6,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁入门",
    "numColors": 3,
    "name": "奶油苏打瓶",
    "par": 4,
    "introVoice": "第6关奶油苏打瓶！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "gold",
        "gold",
        "pink",
        "pink"
      ],
      [
        "sky",
        "sky",
        "pink",
        "pink"
      ],
      [
        "gold",
        "gold",
        "sky",
        "sky"
      ],
      [],
      []
    ]
  },
  {
    "id": 7,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁入门",
    "numColors": 4,
    "name": "四喜果汁露",
    "par": 4,
    "introVoice": "第7关四喜果汁露！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "sky",
        "sky",
        "mint",
        "mint"
      ],
      [
        "mint",
        "mint",
        "gold",
        "gold"
      ],
      [
        "sky",
        "sky",
        "gold",
        "gold"
      ],
      [
        "pink",
        "pink",
        "pink",
        "pink"
      ],
      [],
      []
    ]
  },
  {
    "id": 8,
    "tier": 1,
    "theme": "meadow",
    "ageTag": "3-4岁入门",
    "numColors": 4,
    "name": "阳光鲜榨坊",
    "par": 4,
    "introVoice": "第8关阳光鲜榨坊！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "pink",
        "pink",
        "sky",
        "sky"
      ],
      [
        "mint",
        "mint",
        "mint",
        "mint"
      ],
      [
        "gold",
        "gold",
        "pink",
        "pink"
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
    "id": 9,
    "tier": 2,
    "theme": "meadow",
    "ageTag": "3-4岁入门",
    "numColors": 4,
    "name": "小熊魔法瓶",
    "par": 10,
    "introVoice": "第9关小熊魔法瓶！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "gold",
        "gold",
        "pink",
        "mint"
      ],
      [
        "sky",
        "mint",
        "pink",
        "mint"
      ],
      [
        "pink",
        "gold",
        "gold",
        "pink"
      ],
      [
        "mint",
        "sky",
        "sky",
        "sky"
      ],
      [],
      []
    ]
  },
  {
    "id": 10,
    "tier": 2,
    "theme": "meadow",
    "ageTag": "3-4岁入门",
    "numColors": 4,
    "name": "花朵调色盘",
    "par": 15,
    "introVoice": "第10关花朵调色盘！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "pink",
        "gold",
        "sky",
        "mint"
      ],
      [
        "pink",
        "mint",
        "pink",
        "gold"
      ],
      [
        "pink",
        "sky",
        "mint",
        "sky"
      ],
      [
        "gold",
        "sky",
        "gold",
        "mint"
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
    "numColors": 4,
    "name": "糖霜甜心杯",
    "par": 8,
    "introVoice": "第11关糖霜甜心杯！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "sky",
        "sky",
        "pink",
        "pink"
      ],
      [
        "sky",
        "pink",
        "pink",
        "mint"
      ],
      [
        "gold",
        "gold",
        "gold",
        "mint"
      ],
      [
        "mint",
        "mint",
        "gold",
        "sky"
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
    "numColors": 4,
    "name": "棉花糖气泡",
    "par": 12,
    "introVoice": "第12关棉花糖气泡！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "mint",
        "gold",
        "gold",
        "sky"
      ],
      [
        "sky",
        "pink",
        "gold",
        "pink"
      ],
      [
        "mint",
        "mint",
        "pink",
        "sky"
      ],
      [
        "pink",
        "gold",
        "sky",
        "mint"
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
    "name": "蓝莓葡萄露",
    "par": 18,
    "introVoice": "第13关蓝莓葡萄露！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "gold",
        "mint",
        "sky",
        "gold"
      ],
      [
        "pink",
        "grape",
        "mint",
        "sky"
      ],
      [
        "pink",
        "grape",
        "gold",
        "pink"
      ],
      [
        "grape",
        "mint",
        "sky",
        "grape"
      ],
      [
        "gold",
        "sky",
        "pink",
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
    "name": "五彩果冻瓶",
    "par": 14,
    "introVoice": "第14关五彩果冻瓶！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "mint",
        "grape",
        "mint",
        "pink"
      ],
      [
        "mint",
        "grape",
        "pink",
        "gold"
      ],
      [
        "pink",
        "gold",
        "gold",
        "pink"
      ],
      [
        "sky",
        "sky",
        "grape",
        "mint"
      ],
      [
        "grape",
        "sky",
        "sky",
        "gold"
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
    "numColors": 5,
    "name": "跳跳糖药水",
    "par": 15,
    "introVoice": "第15关跳跳糖药水！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "sky",
        "sky",
        "grape",
        "sky"
      ],
      [
        "grape",
        "pink",
        "mint",
        "mint"
      ],
      [
        "mint",
        "grape",
        "gold",
        "sky"
      ],
      [
        "pink",
        "mint",
        "grape",
        "pink"
      ],
      [
        "gold",
        "gold",
        "pink",
        "gold"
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
    "numColors": 5,
    "name": "奶油蛋糕台",
    "par": 17,
    "introVoice": "第16关奶油蛋糕台！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "pink",
        "sky",
        "gold",
        "sky"
      ],
      [
        "grape",
        "mint",
        "grape",
        "pink"
      ],
      [
        "grape",
        "pink",
        "mint",
        "grape"
      ],
      [
        "mint",
        "gold",
        "mint",
        "sky"
      ],
      [
        "gold",
        "pink",
        "sky",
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
    "name": "六色梦幻屋",
    "par": 20,
    "introVoice": "第17关六色梦幻屋！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "sky",
        "mint",
        "grape",
        "gold"
      ],
      [
        "grape",
        "tangerine",
        "tangerine",
        "gold"
      ],
      [
        "mint",
        "pink",
        "mint",
        "tangerine"
      ],
      [
        "mint",
        "tangerine",
        "gold",
        "gold"
      ],
      [
        "sky",
        "grape",
        "pink",
        "grape"
      ],
      [
        "pink",
        "sky",
        "sky",
        "pink"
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
    "name": "彩虹软糖阵",
    "par": 21,
    "introVoice": "第18关彩虹软糖阵！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "tangerine",
        "gold",
        "grape",
        "sky"
      ],
      [
        "mint",
        "mint",
        "tangerine",
        "pink"
      ],
      [
        "tangerine",
        "grape",
        "gold",
        "pink"
      ],
      [
        "pink",
        "gold",
        "gold",
        "grape"
      ],
      [
        "sky",
        "tangerine",
        "sky",
        "mint"
      ],
      [
        "pink",
        "grape",
        "sky",
        "mint"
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
    "name": "甜品调酒师",
    "par": 19,
    "introVoice": "第19关甜品调酒师！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "grape",
        "grape",
        "pink",
        "tangerine"
      ],
      [
        "gold",
        "grape",
        "mint",
        "sky"
      ],
      [
        "sky",
        "gold",
        "mint",
        "sky"
      ],
      [
        "pink",
        "grape",
        "tangerine",
        "tangerine"
      ],
      [
        "pink",
        "tangerine",
        "gold",
        "sky"
      ],
      [
        "gold",
        "pink",
        "mint",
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
    "name": "糖果大炼金",
    "par": 16,
    "introVoice": "第20关糖果大炼金！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "mint",
        "gold",
        "mint",
        "gold"
      ],
      [
        "sky",
        "grape",
        "tangerine",
        "grape"
      ],
      [
        "sky",
        "pink",
        "tangerine",
        "sky"
      ],
      [
        "grape",
        "gold",
        "tangerine",
        "tangerine"
      ],
      [
        "gold",
        "pink",
        "pink",
        "pink"
      ],
      [
        "mint",
        "mint",
        "sky",
        "grape"
      ],
      [],
      []
    ]
  },
  {
    "id": 21,
    "tier": 3,
    "theme": "starlight",
    "ageTag": "5-7岁动脑",
    "numColors": 6,
    "name": "银河双星露",
    "par": 18,
    "introVoice": "第21关银河双星露！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "pink",
        "tangerine",
        "gold",
        "gold"
      ],
      [
        "grape",
        "tangerine",
        "sky",
        "mint"
      ],
      [
        "gold",
        "sky",
        "gold",
        "mint"
      ],
      [
        "pink",
        "pink",
        "grape",
        "tangerine"
      ],
      [
        "sky",
        "tangerine",
        "mint",
        "mint"
      ],
      [
        "sky",
        "grape",
        "pink",
        "grape"
      ],
      [],
      []
    ]
  },
  {
    "id": 22,
    "tier": 3,
    "theme": "starlight",
    "ageTag": "5-7岁动脑",
    "numColors": 6,
    "name": "流星许可瓶",
    "par": 23,
    "introVoice": "第22关流星许可瓶！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "pink",
        "grape",
        "tangerine",
        "gold"
      ],
      [
        "gold",
        "tangerine",
        "sky",
        "grape"
      ],
      [
        "grape",
        "mint",
        "gold",
        "pink"
      ],
      [
        "mint",
        "grape",
        "tangerine",
        "mint"
      ],
      [
        "sky",
        "pink",
        "gold",
        "pink"
      ],
      [
        "sky",
        "mint",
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
    "theme": "starlight",
    "ageTag": "5-7岁动脑",
    "numColors": 7,
    "name": "七彩星尘瓶",
    "par": 22,
    "introVoice": "第23关七彩星尘瓶！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "gold",
        "pink",
        "tangerine",
        "mint"
      ],
      [
        "grape",
        "grape",
        "tangerine",
        "cobalt"
      ],
      [
        "sky",
        "grape",
        "gold",
        "sky"
      ],
      [
        "pink",
        "sky",
        "pink",
        "grape"
      ],
      [
        "tangerine",
        "tangerine",
        "cobalt",
        "mint"
      ],
      [
        "cobalt",
        "mint",
        "gold",
        "sky"
      ],
      [
        "gold",
        "mint",
        "cobalt",
        "pink"
      ],
      [],
      []
    ]
  },
  {
    "id": 24,
    "tier": 3,
    "theme": "starlight",
    "ageTag": "5-7岁动脑",
    "numColors": 7,
    "name": "极光魔药台",
    "par": 26,
    "introVoice": "第24关极光魔药台！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "gold",
        "tangerine",
        "mint",
        "grape"
      ],
      [
        "cobalt",
        "grape",
        "tangerine",
        "sky"
      ],
      [
        "pink",
        "cobalt",
        "grape",
        "sky"
      ],
      [
        "pink",
        "gold",
        "cobalt",
        "sky"
      ],
      [
        "mint",
        "pink",
        "gold",
        "tangerine"
      ],
      [
        "cobalt",
        "mint",
        "sky",
        "tangerine"
      ],
      [
        "gold",
        "grape",
        "pink",
        "mint"
      ],
      [],
      []
    ]
  },
  {
    "id": 25,
    "tier": 3,
    "theme": "starlight",
    "ageTag": "5-7岁动脑",
    "numColors": 7,
    "name": "木星果冻露",
    "par": 23,
    "introVoice": "第25关木星果冻露！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "grape",
        "tangerine",
        "pink",
        "pink"
      ],
      [
        "sky",
        "sky",
        "mint",
        "cobalt"
      ],
      [
        "pink",
        "grape",
        "cobalt",
        "cobalt"
      ],
      [
        "sky",
        "tangerine",
        "sky",
        "tangerine"
      ],
      [
        "tangerine",
        "grape",
        "mint",
        "gold"
      ],
      [
        "cobalt",
        "mint",
        "pink",
        "gold"
      ],
      [
        "gold",
        "mint",
        "gold",
        "grape"
      ],
      [],
      []
    ]
  },
  {
    "id": 26,
    "tier": 3,
    "theme": "starlight",
    "ageTag": "5-7岁动脑",
    "numColors": 7,
    "name": "星座实验室",
    "par": 25,
    "introVoice": "第26关星座实验室！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "tangerine",
        "pink",
        "pink",
        "sky"
      ],
      [
        "cobalt",
        "grape",
        "gold",
        "grape"
      ],
      [
        "sky",
        "pink",
        "cobalt",
        "grape"
      ],
      [
        "gold",
        "tangerine",
        "gold",
        "grape"
      ],
      [
        "tangerine",
        "mint",
        "pink",
        "gold"
      ],
      [
        "cobalt",
        "sky",
        "mint",
        "sky"
      ],
      [
        "cobalt",
        "mint",
        "mint",
        "tangerine"
      ],
      [],
      []
    ]
  },
  {
    "id": 27,
    "tier": 3,
    "theme": "starlight",
    "ageTag": "5-7岁动脑",
    "numColors": 8,
    "name": "八色星辰瓶",
    "par": 26,
    "introVoice": "第27关八色星辰瓶！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "gold",
        "mint",
        "pink",
        "gold"
      ],
      [
        "tangerine",
        "pink",
        "magenta",
        "magenta"
      ],
      [
        "tangerine",
        "cobalt",
        "tangerine",
        "sky"
      ],
      [
        "magenta",
        "grape",
        "cobalt",
        "mint"
      ],
      [
        "grape",
        "sky",
        "tangerine",
        "gold"
      ],
      [
        "mint",
        "mint",
        "sky",
        "grape"
      ],
      [
        "sky",
        "magenta",
        "pink",
        "gold"
      ],
      [
        "cobalt",
        "pink",
        "grape",
        "cobalt"
      ],
      [],
      []
    ]
  },
  {
    "id": 28,
    "tier": 3,
    "theme": "starlight",
    "ageTag": "5-7岁动脑",
    "numColors": 8,
    "name": "银河调香师",
    "par": 28,
    "introVoice": "第28关银河调香师！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "magenta",
        "pink",
        "sky",
        "mint"
      ],
      [
        "grape",
        "mint",
        "gold",
        "magenta"
      ],
      [
        "gold",
        "cobalt",
        "grape",
        "cobalt"
      ],
      [
        "tangerine",
        "mint",
        "sky",
        "gold"
      ],
      [
        "pink",
        "pink",
        "tangerine",
        "grape"
      ],
      [
        "gold",
        "sky",
        "pink",
        "magenta"
      ],
      [
        "magenta",
        "tangerine",
        "cobalt",
        "grape"
      ],
      [
        "mint",
        "sky",
        "tangerine",
        "cobalt"
      ],
      [],
      []
    ]
  },
  {
    "id": 29,
    "tier": 3,
    "theme": "starlight",
    "ageTag": "5-7岁动脑",
    "numColors": 8,
    "name": "彗星魔力水",
    "par": 25,
    "introVoice": "第29关彗星魔力水！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "gold",
        "grape",
        "pink",
        "mint"
      ],
      [
        "mint",
        "mint",
        "cobalt",
        "tangerine"
      ],
      [
        "sky",
        "grape",
        "cobalt",
        "sky"
      ],
      [
        "tangerine",
        "magenta",
        "grape",
        "magenta"
      ],
      [
        "cobalt",
        "pink",
        "pink",
        "pink"
      ],
      [
        "gold",
        "gold",
        "tangerine",
        "gold"
      ],
      [
        "sky",
        "tangerine",
        "cobalt",
        "magenta"
      ],
      [
        "sky",
        "grape",
        "magenta",
        "mint"
      ],
      [],
      []
    ]
  },
  {
    "id": 30,
    "tier": 3,
    "theme": "starlight",
    "ageTag": "5-7岁动脑",
    "numColors": 8,
    "name": "璀璨星辉殿",
    "par": 27,
    "introVoice": "第30关璀璨星辉殿！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "pink",
        "cobalt",
        "magenta",
        "mint"
      ],
      [
        "pink",
        "sky",
        "sky",
        "gold"
      ],
      [
        "grape",
        "mint",
        "gold",
        "sky"
      ],
      [
        "magenta",
        "gold",
        "grape",
        "pink"
      ],
      [
        "cobalt",
        "pink",
        "grape",
        "tangerine"
      ],
      [
        "tangerine",
        "magenta",
        "tangerine",
        "grape"
      ],
      [
        "gold",
        "tangerine",
        "sky",
        "mint"
      ],
      [
        "cobalt",
        "magenta",
        "mint",
        "cobalt"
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
    "numColors": 8,
    "name": "宝石晶簇瓶",
    "par": 24,
    "introVoice": "第31关宝石晶簇瓶！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "cobalt",
        "grape",
        "magenta",
        "grape"
      ],
      [
        "mint",
        "tangerine",
        "tangerine",
        "mint"
      ],
      [
        "magenta",
        "tangerine",
        "sky",
        "pink"
      ],
      [
        "gold",
        "cobalt",
        "grape",
        "cobalt"
      ],
      [
        "mint",
        "pink",
        "sky",
        "cobalt"
      ],
      [
        "mint",
        "magenta",
        "sky",
        "tangerine"
      ],
      [
        "grape",
        "gold",
        "pink",
        "pink"
      ],
      [
        "sky",
        "gold",
        "gold",
        "magenta"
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
    "numColors": 8,
    "name": "紫晶炼金室",
    "par": 24,
    "introVoice": "第32关紫晶炼金室！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "tangerine",
        "sky",
        "grape",
        "mint"
      ],
      [
        "sky",
        "cobalt",
        "mint",
        "magenta"
      ],
      [
        "cobalt",
        "pink",
        "cobalt",
        "gold"
      ],
      [
        "magenta",
        "grape",
        "magenta",
        "grape"
      ],
      [
        "mint",
        "mint",
        "magenta",
        "pink"
      ],
      [
        "tangerine",
        "tangerine",
        "pink",
        "tangerine"
      ],
      [
        "gold",
        "sky",
        "sky",
        "cobalt"
      ],
      [
        "pink",
        "gold",
        "grape",
        "gold"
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
    "name": "九色精灵水",
    "par": 31,
    "introVoice": "第33关九色精灵水！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "sky",
        "gold",
        "grape",
        "grape"
      ],
      [
        "mint",
        "gold",
        "cobalt",
        "tangerine"
      ],
      [
        "grape",
        "sky",
        "cobalt",
        "pink"
      ],
      [
        "tangerine",
        "lime",
        "mint",
        "mint"
      ],
      [
        "magenta",
        "gold",
        "lime",
        "magenta"
      ],
      [
        "cobalt",
        "pink",
        "cobalt",
        "grape"
      ],
      [
        "magenta",
        "sky",
        "tangerine",
        "lime"
      ],
      [
        "pink",
        "lime",
        "pink",
        "sky"
      ],
      [
        "gold",
        "mint",
        "magenta",
        "tangerine"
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
    "name": "翡翠皇家瓶",
    "par": 31,
    "introVoice": "第34关翡翠皇家瓶！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "tangerine",
        "cobalt",
        "mint",
        "sky"
      ],
      [
        "cobalt",
        "gold",
        "lime",
        "magenta"
      ],
      [
        "gold",
        "pink",
        "grape",
        "sky"
      ],
      [
        "magenta",
        "magenta",
        "gold",
        "pink"
      ],
      [
        "mint",
        "sky",
        "gold",
        "tangerine"
      ],
      [
        "grape",
        "lime",
        "cobalt",
        "tangerine"
      ],
      [
        "cobalt",
        "lime",
        "mint",
        "pink"
      ],
      [
        "sky",
        "grape",
        "mint",
        "pink"
      ],
      [
        "magenta",
        "lime",
        "grape",
        "tangerine"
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
    "name": "神秘炼金术",
    "par": 33,
    "introVoice": "第35关神秘炼金术！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "mint",
        "tangerine",
        "grape",
        "sky"
      ],
      [
        "lime",
        "gold",
        "mint",
        "tangerine"
      ],
      [
        "sky",
        "tangerine",
        "grape",
        "magenta"
      ],
      [
        "cobalt",
        "pink",
        "cobalt",
        "gold"
      ],
      [
        "cobalt",
        "sky",
        "pink",
        "grape"
      ],
      [
        "lime",
        "pink",
        "tangerine",
        "magenta"
      ],
      [
        "pink",
        "magenta",
        "cobalt",
        "mint"
      ],
      [
        "lime",
        "gold",
        "sky",
        "magenta"
      ],
      [
        "gold",
        "grape",
        "lime",
        "mint"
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
    "numColors": 9,
    "name": "王冠魔法水",
    "par": 30,
    "introVoice": "第36关王冠魔法水！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "gold",
        "tangerine",
        "tangerine",
        "sky"
      ],
      [
        "lime",
        "pink",
        "grape",
        "pink"
      ],
      [
        "mint",
        "gold",
        "grape",
        "grape"
      ],
      [
        "magenta",
        "grape",
        "gold",
        "tangerine"
      ],
      [
        "lime",
        "cobalt",
        "cobalt",
        "lime"
      ],
      [
        "sky",
        "tangerine",
        "magenta",
        "magenta"
      ],
      [
        "sky",
        "pink",
        "mint",
        "cobalt"
      ],
      [
        "mint",
        "magenta",
        "cobalt",
        "gold"
      ],
      [
        "lime",
        "mint",
        "pink",
        "sky"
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
    "name": "十全彩虹露",
    "par": 31,
    "introVoice": "第37关十全彩虹露！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "mint",
        "lime",
        "grape",
        "teal"
      ],
      [
        "lime",
        "magenta",
        "pink",
        "pink"
      ],
      [
        "gold",
        "gold",
        "lime",
        "sky"
      ],
      [
        "lime",
        "tangerine",
        "cobalt",
        "teal"
      ],
      [
        "mint",
        "tangerine",
        "pink",
        "grape"
      ],
      [
        "tangerine",
        "grape",
        "cobalt",
        "magenta"
      ],
      [
        "cobalt",
        "magenta",
        "sky",
        "magenta"
      ],
      [
        "pink",
        "sky",
        "sky",
        "teal"
      ],
      [
        "gold",
        "teal",
        "tangerine",
        "cobalt"
      ],
      [
        "grape",
        "gold",
        "mint",
        "mint"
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
    "name": "大法师试炼",
    "par": 35,
    "introVoice": "第38关大法师试炼！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "pink",
        "grape",
        "teal",
        "lime"
      ],
      [
        "gold",
        "magenta",
        "tangerine",
        "lime"
      ],
      [
        "sky",
        "teal",
        "cobalt",
        "pink"
      ],
      [
        "lime",
        "magenta",
        "cobalt",
        "tangerine"
      ],
      [
        "mint",
        "grape",
        "gold",
        "teal"
      ],
      [
        "lime",
        "sky",
        "cobalt",
        "mint"
      ],
      [
        "tangerine",
        "pink",
        "gold",
        "teal"
      ],
      [
        "mint",
        "mint",
        "pink",
        "cobalt"
      ],
      [
        "tangerine",
        "grape",
        "magenta",
        "grape"
      ],
      [
        "magenta",
        "gold",
        "sky",
        "sky"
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
    "name": "奇幻魔药师",
    "par": 34,
    "introVoice": "第39关奇幻魔药师！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "grape",
        "tangerine",
        "mint",
        "grape"
      ],
      [
        "sky",
        "sky",
        "teal",
        "magenta"
      ],
      [
        "sky",
        "pink",
        "teal",
        "lime"
      ],
      [
        "teal",
        "gold",
        "tangerine",
        "pink"
      ],
      [
        "cobalt",
        "magenta",
        "grape",
        "tangerine"
      ],
      [
        "gold",
        "mint",
        "magenta",
        "pink"
      ],
      [
        "cobalt",
        "tangerine",
        "cobalt",
        "grape"
      ],
      [
        "pink",
        "magenta",
        "mint",
        "gold"
      ],
      [
        "teal",
        "mint",
        "lime",
        "lime"
      ],
      [
        "sky",
        "lime",
        "cobalt",
        "gold"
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
    "par": 34,
    "introVoice": "第40关终极彩虹王！点一个水晶瓶，再点相同颜色或空瓶，把每种魔法药水集满一瓶吧！",
    "bottles": [
      [
        "mint",
        "mint",
        "grape",
        "teal"
      ],
      [
        "tangerine",
        "pink",
        "cobalt",
        "tangerine"
      ],
      [
        "lime",
        "mint",
        "sky",
        "gold"
      ],
      [
        "magenta",
        "pink",
        "magenta",
        "sky"
      ],
      [
        "pink",
        "sky",
        "gold",
        "lime"
      ],
      [
        "magenta",
        "teal",
        "gold",
        "lime"
      ],
      [
        "mint",
        "teal",
        "grape",
        "teal"
      ],
      [
        "cobalt",
        "tangerine",
        "grape",
        "grape"
      ],
      [
        "sky",
        "gold",
        "magenta",
        "tangerine"
      ],
      [
        "cobalt",
        "cobalt",
        "pink",
        "lime"
      ],
      [],
      []
    ]
  }
];

export function generateEndlessWaterLevel(round = 1) {
  const numColors = Math.min(10, 4 + Math.floor((round - 1) / 2));
  const puz =
    generateWaterSortPuzzle({ numColors, emptyBottles: 2, seed: 80000 + round * 53, tier: 3 }) ||
    generateWaterSortPuzzle({ numColors: 5, emptyBottles: 2, seed: 85000 + round * 53, tier: 2 });
  const themes = ["meadow", "candy", "starlight", "royal"];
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
