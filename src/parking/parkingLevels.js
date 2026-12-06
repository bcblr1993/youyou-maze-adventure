import { generateParkingPuzzle } from "./parkingSolver.js";

// Progressive 40 Rush Hour parking levels (solver-verified unique & strictly progressive)
export const PARKING_THEMES = {
  "sunny": {
    "name": "阳光社区",
    "emoji": "🌞",
    "bg": "#dcfce7",
    "road": "#334155",
    "curb": "#86efac",
    "lawnA": "#4ade80",
    "lawnB": "#16a34a",
    "curbTop": "#f1f5f9",
    "curbEdge": "#94a3b8",
    "accent": "#f59e0b"
  },
  "firestation": {
    "name": "消防广场",
    "emoji": "🚒",
    "bg": "#fee2e2",
    "road": "#3f3f46",
    "curb": "#fca5a5",
    "lawnA": "#fb7185",
    "lawnB": "#be123c",
    "curbTop": "#f8fafc",
    "curbEdge": "#cbd5e1",
    "accent": "#ef4444"
  },
  "carnival": {
    "name": "游乐场泊车区",
    "emoji": "🎪",
    "bg": "#fce7f3",
    "road": "#3b2f63",
    "curb": "#f9a8d4",
    "lawnA": "#34d399",
    "lawnB": "#059669",
    "curbTop": "#fdf4ff",
    "curbEdge": "#d8b4fe",
    "accent": "#ec4899"
  },
  "construction": {
    "name": "工程车基地",
    "emoji": "🚧",
    "bg": "#ffedd5",
    "road": "#1e293b",
    "curb": "#fdba74",
    "lawnA": "#fbbf24",
    "lawnB": "#b45309",
    "curbTop": "#fffbeb",
    "curbEdge": "#d97706",
    "accent": "#ea580c"
  }
};

export const PARKING_LEVELS = [
  {
    "id": 1,
    "tier": 1,
    "theme": "sunny",
    "ageTag": "3-4岁入门",
    "name": "阳光校门口",
    "par": 2,
    "introVoice": "第1关阳光校门口！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 3,
        "len": 2
      },
      {
        "id": "c1",
        "type": "police",
        "dir": "v",
        "r": 4,
        "c": 5,
        "len": 2
      },
      {
        "id": "c2",
        "type": "police",
        "dir": "v",
        "r": 1,
        "c": 5,
        "len": 2
      },
      {
        "id": "c3",
        "type": "excavator",
        "dir": "v",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c4",
        "type": "excavator",
        "dir": "v",
        "r": 1,
        "c": 2,
        "len": 2
      },
      {
        "id": "c5",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c6",
        "type": "police",
        "dir": "v",
        "r": 1,
        "c": 1,
        "len": 2
      },
      {
        "id": "c7",
        "type": "firetruck",
        "dir": "v",
        "r": 2,
        "c": 0,
        "len": 3
      }
    ]
  },
  {
    "id": 2,
    "tier": 1,
    "theme": "sunny",
    "ageTag": "3-4岁入门",
    "name": "滑滑梯车位",
    "par": 2,
    "introVoice": "第2关滑滑梯车位！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 2,
        "len": 2
      },
      {
        "id": "c1",
        "type": "ambulance",
        "dir": "h",
        "r": 0,
        "c": 2,
        "len": 2
      },
      {
        "id": "c2",
        "type": "ambulance",
        "dir": "h",
        "r": 1,
        "c": 2,
        "len": 2
      },
      {
        "id": "c3",
        "type": "ambulance",
        "dir": "h",
        "r": 4,
        "c": 2,
        "len": 2
      },
      {
        "id": "c4",
        "type": "taxi",
        "dir": "v",
        "r": 4,
        "c": 5,
        "len": 2
      },
      {
        "id": "c5",
        "type": "schoolbus",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 3
      },
      {
        "id": "c6",
        "type": "taxi",
        "dir": "v",
        "r": 1,
        "c": 4,
        "len": 2
      },
      {
        "id": "c7",
        "type": "purple",
        "dir": "v",
        "r": 3,
        "c": 4,
        "len": 2
      },
      {
        "id": "c8",
        "type": "purple",
        "dir": "v",
        "r": 0,
        "c": 1,
        "len": 2
      }
    ]
  },
  {
    "id": 3,
    "tier": 1,
    "theme": "sunny",
    "ageTag": "3-4岁入门",
    "name": "冰激凌闪道",
    "par": 3,
    "introVoice": "第3关冰激凌闪道！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "mint",
        "dir": "v",
        "r": 1,
        "c": 2,
        "len": 2
      },
      {
        "id": "c2",
        "type": "rainbowbus",
        "dir": "v",
        "r": 1,
        "c": 4,
        "len": 3
      },
      {
        "id": "c3",
        "type": "excavator",
        "dir": "v",
        "r": 0,
        "c": 1,
        "len": 2
      },
      {
        "id": "c4",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 2,
        "len": 2
      }
    ]
  },
  {
    "id": 4,
    "tier": 1,
    "theme": "sunny",
    "ageTag": "3-4岁入门",
    "name": "小警车让路",
    "par": 3,
    "introVoice": "第4关小警车让路！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "ambulance",
        "dir": "v",
        "r": 0,
        "c": 4,
        "len": 2
      },
      {
        "id": "c2",
        "type": "mint",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 2
      },
      {
        "id": "c3",
        "type": "mint",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c4",
        "type": "schoolbus",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 3
      },
      {
        "id": "c5",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 2,
        "len": 2
      }
    ]
  },
  {
    "id": 5,
    "tier": 1,
    "theme": "sunny",
    "ageTag": "3-4岁入门",
    "name": "清晨小街道",
    "par": 4,
    "introVoice": "第5关清晨小街道！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 4,
        "len": 2
      },
      {
        "id": "c2",
        "type": "rainbowbus",
        "dir": "v",
        "r": 3,
        "c": 1,
        "len": 3
      },
      {
        "id": "c3",
        "type": "excavator",
        "dir": "h",
        "r": 1,
        "c": 1,
        "len": 2
      },
      {
        "id": "c4",
        "type": "taxi",
        "dir": "v",
        "r": 3,
        "c": 2,
        "len": 2
      },
      {
        "id": "c5",
        "type": "schoolbus",
        "dir": "v",
        "r": 0,
        "c": 3,
        "len": 3
      },
      {
        "id": "c6",
        "type": "taxi",
        "dir": "h",
        "r": 1,
        "c": 4,
        "len": 2
      },
      {
        "id": "c7",
        "type": "ambulance",
        "dir": "h",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c8",
        "type": "icecream",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c9",
        "type": "excavator",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c10",
        "type": "icecream",
        "dir": "v",
        "r": 1,
        "c": 0,
        "len": 2
      }
    ]
  },
  {
    "id": 6,
    "tier": 1,
    "theme": "sunny",
    "ageTag": "3-4岁入门",
    "name": "公园正午停",
    "par": 4,
    "introVoice": "第6关公园正午停！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "truck",
        "dir": "h",
        "r": 5,
        "c": 3,
        "len": 3
      },
      {
        "id": "c2",
        "type": "purple",
        "dir": "h",
        "r": 1,
        "c": 4,
        "len": 2
      },
      {
        "id": "c3",
        "type": "ambulance",
        "dir": "v",
        "r": 3,
        "c": 1,
        "len": 2
      },
      {
        "id": "c4",
        "type": "taxi",
        "dir": "v",
        "r": 0,
        "c": 0,
        "len": 2
      },
      {
        "id": "c5",
        "type": "firetruck",
        "dir": "h",
        "r": 0,
        "c": 3,
        "len": 3
      },
      {
        "id": "c6",
        "type": "icecream",
        "dir": "h",
        "r": 1,
        "c": 1,
        "len": 2
      },
      {
        "id": "c7",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c8",
        "type": "ambulance",
        "dir": "v",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c9",
        "type": "firetruck",
        "dir": "v",
        "r": 2,
        "c": 4,
        "len": 3
      }
    ]
  },
  {
    "id": 7,
    "tier": 1,
    "theme": "sunny",
    "ageTag": "3-4岁入门",
    "name": "彩虹斑马线",
    "par": 5,
    "introVoice": "第7关彩虹斑马线！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 4,
        "len": 2
      },
      {
        "id": "c2",
        "type": "rainbowbus",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 3
      },
      {
        "id": "c3",
        "type": "excavator",
        "dir": "v",
        "r": 2,
        "c": 2,
        "len": 2
      },
      {
        "id": "c4",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 3,
        "len": 2
      },
      {
        "id": "c5",
        "type": "purple",
        "dir": "v",
        "r": 0,
        "c": 0,
        "len": 2
      },
      {
        "id": "c6",
        "type": "schoolbus",
        "dir": "h",
        "r": 1,
        "c": 1,
        "len": 3
      },
      {
        "id": "c7",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c8",
        "type": "purple",
        "dir": "h",
        "r": 0,
        "c": 3,
        "len": 2
      },
      {
        "id": "c9",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      }
    ]
  },
  {
    "id": 8,
    "tier": 1,
    "theme": "sunny",
    "ageTag": "3-4岁入门",
    "name": "周末超市口",
    "par": 5,
    "introVoice": "第8关周末超市口！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "taxi",
        "dir": "h",
        "r": 0,
        "c": 3,
        "len": 2
      },
      {
        "id": "c2",
        "type": "schoolbus",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 3
      },
      {
        "id": "c3",
        "type": "taxi",
        "dir": "v",
        "r": 1,
        "c": 4,
        "len": 2
      },
      {
        "id": "c4",
        "type": "taxi",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 2
      },
      {
        "id": "c5",
        "type": "police",
        "dir": "v",
        "r": 4,
        "c": 4,
        "len": 2
      },
      {
        "id": "c6",
        "type": "truck",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 3
      }
    ]
  },
  {
    "id": 9,
    "tier": 1,
    "theme": "sunny",
    "ageTag": "3-4岁入门",
    "name": "早安小区门",
    "par": 6,
    "introVoice": "第9关早安小区门！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "icecream",
        "dir": "v",
        "r": 2,
        "c": 4,
        "len": 2
      },
      {
        "id": "c2",
        "type": "excavator",
        "dir": "v",
        "r": 4,
        "c": 4,
        "len": 2
      },
      {
        "id": "c3",
        "type": "taxi",
        "dir": "v",
        "r": 1,
        "c": 0,
        "len": 2
      },
      {
        "id": "c4",
        "type": "schoolbus",
        "dir": "h",
        "r": 0,
        "c": 2,
        "len": 3
      },
      {
        "id": "c5",
        "type": "police",
        "dir": "v",
        "r": 1,
        "c": 5,
        "len": 2
      },
      {
        "id": "c6",
        "type": "truck",
        "dir": "h",
        "r": 5,
        "c": 1,
        "len": 3
      },
      {
        "id": "c7",
        "type": "mint",
        "dir": "v",
        "r": 0,
        "c": 1,
        "len": 2
      },
      {
        "id": "c8",
        "type": "icecream",
        "dir": "v",
        "r": 3,
        "c": 2,
        "len": 2
      }
    ]
  },
  {
    "id": 10,
    "tier": 1,
    "theme": "sunny",
    "ageTag": "3-4岁入门",
    "name": "花园拐角处",
    "par": 6,
    "introVoice": "第10关花园拐角处！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "firetruck",
        "dir": "v",
        "r": 1,
        "c": 5,
        "len": 3
      },
      {
        "id": "c2",
        "type": "ambulance",
        "dir": "h",
        "r": 4,
        "c": 2,
        "len": 2
      },
      {
        "id": "c3",
        "type": "firetruck",
        "dir": "h",
        "r": 1,
        "c": 2,
        "len": 3
      },
      {
        "id": "c4",
        "type": "purple",
        "dir": "h",
        "r": 5,
        "c": 4,
        "len": 2
      },
      {
        "id": "c5",
        "type": "taxi",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c6",
        "type": "truck",
        "dir": "v",
        "r": 2,
        "c": 4,
        "len": 3
      },
      {
        "id": "c7",
        "type": "excavator",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 2
      }
    ]
  },
  {
    "id": 11,
    "tier": 2,
    "theme": "firestation",
    "ageTag": "4-5岁进阶",
    "name": "消防队出警",
    "par": 7,
    "introVoice": "第11关消防队出警！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "rainbowbus",
        "dir": "v",
        "r": 0,
        "c": 3,
        "len": 3
      },
      {
        "id": "c2",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 2,
        "len": 2
      },
      {
        "id": "c3",
        "type": "truck",
        "dir": "h",
        "r": 4,
        "c": 1,
        "len": 3
      },
      {
        "id": "c4",
        "type": "ambulance",
        "dir": "h",
        "r": 0,
        "c": 1,
        "len": 2
      },
      {
        "id": "c5",
        "type": "excavator",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c6",
        "type": "ambulance",
        "dir": "h",
        "r": 1,
        "c": 0,
        "len": 2
      }
    ]
  },
  {
    "id": 12,
    "tier": 2,
    "theme": "firestation",
    "ageTag": "4-5岁进阶",
    "name": "云梯车调度",
    "par": 7,
    "introVoice": "第12关云梯车调度！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "taxi",
        "dir": "v",
        "r": 1,
        "c": 4,
        "len": 2
      },
      {
        "id": "c2",
        "type": "police",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c3",
        "type": "ambulance",
        "dir": "h",
        "r": 5,
        "c": 4,
        "len": 2
      },
      {
        "id": "c4",
        "type": "police",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 2
      },
      {
        "id": "c5",
        "type": "schoolbus",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 3
      },
      {
        "id": "c6",
        "type": "mint",
        "dir": "v",
        "r": 0,
        "c": 0,
        "len": 2
      },
      {
        "id": "c7",
        "type": "rainbowbus",
        "dir": "v",
        "r": 0,
        "c": 2,
        "len": 3
      },
      {
        "id": "c8",
        "type": "purple",
        "dir": "h",
        "r": 3,
        "c": 2,
        "len": 2
      }
    ]
  },
  {
    "id": 13,
    "tier": 2,
    "theme": "firestation",
    "ageTag": "4-5岁进阶",
    "name": "救护车急救",
    "par": 8,
    "introVoice": "第13关救护车急救！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 2,
        "len": 2
      },
      {
        "id": "c1",
        "type": "purple",
        "dir": "h",
        "r": 1,
        "c": 3,
        "len": 2
      },
      {
        "id": "c2",
        "type": "ambulance",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 2
      },
      {
        "id": "c3",
        "type": "truck",
        "dir": "h",
        "r": 4,
        "c": 3,
        "len": 3
      },
      {
        "id": "c4",
        "type": "excavator",
        "dir": "h",
        "r": 5,
        "c": 4,
        "len": 2
      },
      {
        "id": "c5",
        "type": "mint",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c6",
        "type": "taxi",
        "dir": "h",
        "r": 0,
        "c": 3,
        "len": 2
      },
      {
        "id": "c7",
        "type": "firetruck",
        "dir": "v",
        "r": 1,
        "c": 0,
        "len": 3
      },
      {
        "id": "c8",
        "type": "icecream",
        "dir": "h",
        "r": 0,
        "c": 0,
        "len": 2
      },
      {
        "id": "c9",
        "type": "purple",
        "dir": "v",
        "r": 3,
        "c": 2,
        "len": 2
      },
      {
        "id": "c10",
        "type": "schoolbus",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 3
      }
    ]
  },
  {
    "id": 14,
    "tier": 2,
    "theme": "firestation",
    "ageTag": "4-5岁进阶",
    "name": "红色消防站",
    "par": 8,
    "introVoice": "第14关红色消防站！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "schoolbus",
        "dir": "v",
        "r": 2,
        "c": 3,
        "len": 3
      },
      {
        "id": "c2",
        "type": "firetruck",
        "dir": "h",
        "r": 0,
        "c": 3,
        "len": 3
      },
      {
        "id": "c3",
        "type": "police",
        "dir": "h",
        "r": 5,
        "c": 3,
        "len": 2
      },
      {
        "id": "c4",
        "type": "purple",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c5",
        "type": "firetruck",
        "dir": "v",
        "r": 0,
        "c": 0,
        "len": 3
      },
      {
        "id": "c6",
        "type": "police",
        "dir": "h",
        "r": 1,
        "c": 1,
        "len": 2
      },
      {
        "id": "c7",
        "type": "icecream",
        "dir": "v",
        "r": 3,
        "c": 2,
        "len": 2
      },
      {
        "id": "c8",
        "type": "excavator",
        "dir": "h",
        "r": 1,
        "c": 3,
        "len": 2
      },
      {
        "id": "c9",
        "type": "taxi",
        "dir": "v",
        "r": 4,
        "c": 5,
        "len": 2
      },
      {
        "id": "c10",
        "type": "mint",
        "dir": "h",
        "r": 0,
        "c": 1,
        "len": 2
      },
      {
        "id": "c11",
        "type": "mint",
        "dir": "h",
        "r": 5,
        "c": 0,
        "len": 2
      }
    ]
  },
  {
    "id": 15,
    "tier": 2,
    "theme": "firestation",
    "ageTag": "4-5岁进阶",
    "name": "绿灯大路口",
    "par": 9,
    "introVoice": "第15关绿灯大路口！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "taxi",
        "dir": "h",
        "r": 3,
        "c": 1,
        "len": 2
      },
      {
        "id": "c2",
        "type": "schoolbus",
        "dir": "h",
        "r": 0,
        "c": 0,
        "len": 3
      },
      {
        "id": "c3",
        "type": "taxi",
        "dir": "v",
        "r": 1,
        "c": 0,
        "len": 2
      },
      {
        "id": "c4",
        "type": "firetruck",
        "dir": "v",
        "r": 3,
        "c": 4,
        "len": 3
      },
      {
        "id": "c5",
        "type": "rainbowbus",
        "dir": "v",
        "r": 0,
        "c": 3,
        "len": 3
      },
      {
        "id": "c6",
        "type": "mint",
        "dir": "h",
        "r": 4,
        "c": 2,
        "len": 2
      },
      {
        "id": "c7",
        "type": "firetruck",
        "dir": "v",
        "r": 3,
        "c": 0,
        "len": 3
      },
      {
        "id": "c8",
        "type": "icecream",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c9",
        "type": "schoolbus",
        "dir": "h",
        "r": 5,
        "c": 1,
        "len": 3
      }
    ]
  },
  {
    "id": 16,
    "tier": 2,
    "theme": "firestation",
    "ageTag": "4-5岁进阶",
    "name": "双行道交汇",
    "par": 9,
    "introVoice": "第16关双行道交汇！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "rainbowbus",
        "dir": "h",
        "r": 5,
        "c": 3,
        "len": 3
      },
      {
        "id": "c2",
        "type": "icecream",
        "dir": "v",
        "r": 4,
        "c": 2,
        "len": 2
      },
      {
        "id": "c3",
        "type": "police",
        "dir": "v",
        "r": 3,
        "c": 4,
        "len": 2
      },
      {
        "id": "c4",
        "type": "purple",
        "dir": "h",
        "r": 1,
        "c": 1,
        "len": 2
      },
      {
        "id": "c5",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c6",
        "type": "rainbowbus",
        "dir": "h",
        "r": 0,
        "c": 3,
        "len": 3
      },
      {
        "id": "c7",
        "type": "truck",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 3
      },
      {
        "id": "c8",
        "type": "taxi",
        "dir": "h",
        "r": 3,
        "c": 1,
        "len": 2
      },
      {
        "id": "c9",
        "type": "police",
        "dir": "v",
        "r": 1,
        "c": 4,
        "len": 2
      }
    ]
  },
  {
    "id": 17,
    "tier": 2,
    "theme": "firestation",
    "ageTag": "4-5岁进阶",
    "name": "救援快车道",
    "par": 10,
    "introVoice": "第17关救援快车道！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "truck",
        "dir": "h",
        "r": 4,
        "c": 3,
        "len": 3
      },
      {
        "id": "c2",
        "type": "mint",
        "dir": "v",
        "r": 0,
        "c": 1,
        "len": 2
      },
      {
        "id": "c3",
        "type": "icecream",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 2
      },
      {
        "id": "c4",
        "type": "rainbowbus",
        "dir": "v",
        "r": 3,
        "c": 2,
        "len": 3
      },
      {
        "id": "c5",
        "type": "mint",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c6",
        "type": "ambulance",
        "dir": "h",
        "r": 1,
        "c": 4,
        "len": 2
      },
      {
        "id": "c7",
        "type": "purple",
        "dir": "v",
        "r": 2,
        "c": 4,
        "len": 2
      },
      {
        "id": "c8",
        "type": "police",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      }
    ]
  },
  {
    "id": 18,
    "tier": 2,
    "theme": "firestation",
    "ageTag": "4-5岁进阶",
    "name": "警笛护航站",
    "par": 10,
    "introVoice": "第18关警笛护航站！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "firetruck",
        "dir": "v",
        "r": 2,
        "c": 2,
        "len": 3
      },
      {
        "id": "c2",
        "type": "ambulance",
        "dir": "h",
        "r": 5,
        "c": 4,
        "len": 2
      },
      {
        "id": "c3",
        "type": "taxi",
        "dir": "v",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c4",
        "type": "mint",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 2
      },
      {
        "id": "c5",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c6",
        "type": "taxi",
        "dir": "h",
        "r": 1,
        "c": 1,
        "len": 2
      },
      {
        "id": "c7",
        "type": "mint",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 2
      },
      {
        "id": "c8",
        "type": "purple",
        "dir": "h",
        "r": 0,
        "c": 0,
        "len": 2
      },
      {
        "id": "c9",
        "type": "police",
        "dir": "v",
        "r": 1,
        "c": 4,
        "len": 2
      },
      {
        "id": "c10",
        "type": "police",
        "dir": "h",
        "r": 3,
        "c": 4,
        "len": 2
      },
      {
        "id": "c11",
        "type": "icecream",
        "dir": "h",
        "r": 0,
        "c": 3,
        "len": 2
      }
    ]
  },
  {
    "id": 19,
    "tier": 2,
    "theme": "firestation",
    "ageTag": "4-5岁进阶",
    "name": "云梯拐弯口",
    "par": 11,
    "introVoice": "第19关云梯拐弯口！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "mint",
        "dir": "h",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c2",
        "type": "police",
        "dir": "h",
        "r": 1,
        "c": 4,
        "len": 2
      },
      {
        "id": "c3",
        "type": "truck",
        "dir": "v",
        "r": 0,
        "c": 2,
        "len": 3
      },
      {
        "id": "c4",
        "type": "excavator",
        "dir": "v",
        "r": 4,
        "c": 5,
        "len": 2
      },
      {
        "id": "c5",
        "type": "police",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 2
      },
      {
        "id": "c6",
        "type": "truck",
        "dir": "h",
        "r": 4,
        "c": 2,
        "len": 3
      },
      {
        "id": "c7",
        "type": "ambulance",
        "dir": "h",
        "r": 0,
        "c": 3,
        "len": 2
      },
      {
        "id": "c8",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c9",
        "type": "purple",
        "dir": "h",
        "r": 3,
        "c": 1,
        "len": 2
      }
    ]
  },
  {
    "id": 20,
    "tier": 2,
    "theme": "firestation",
    "ageTag": "4-5岁进阶",
    "name": "全员大出动",
    "par": 11,
    "introVoice": "第20关全员大出动！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "police",
        "dir": "h",
        "r": 3,
        "c": 2,
        "len": 2
      },
      {
        "id": "c2",
        "type": "truck",
        "dir": "v",
        "r": 0,
        "c": 4,
        "len": 3
      },
      {
        "id": "c3",
        "type": "police",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 2
      },
      {
        "id": "c4",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c5",
        "type": "firetruck",
        "dir": "h",
        "r": 4,
        "c": 3,
        "len": 3
      },
      {
        "id": "c6",
        "type": "excavator",
        "dir": "h",
        "r": 3,
        "c": 0,
        "len": 2
      },
      {
        "id": "c7",
        "type": "mint",
        "dir": "h",
        "r": 0,
        "c": 0,
        "len": 2
      },
      {
        "id": "c8",
        "type": "truck",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 3
      },
      {
        "id": "c9",
        "type": "ambulance",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      }
    ]
  },
  {
    "id": 21,
    "tier": 3,
    "theme": "carnival",
    "ageTag": "5-7岁动脑",
    "name": "旋转木马口",
    "par": 12,
    "introVoice": "第21关旋转木马口！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "icecream",
        "dir": "v",
        "r": 1,
        "c": 0,
        "len": 2
      },
      {
        "id": "c2",
        "type": "ambulance",
        "dir": "v",
        "r": 4,
        "c": 5,
        "len": 2
      },
      {
        "id": "c3",
        "type": "taxi",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c4",
        "type": "ambulance",
        "dir": "v",
        "r": 0,
        "c": 1,
        "len": 2
      },
      {
        "id": "c5",
        "type": "police",
        "dir": "v",
        "r": 3,
        "c": 2,
        "len": 2
      },
      {
        "id": "c6",
        "type": "excavator",
        "dir": "v",
        "r": 3,
        "c": 4,
        "len": 2
      },
      {
        "id": "c7",
        "type": "mint",
        "dir": "v",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c8",
        "type": "mint",
        "dir": "v",
        "r": 0,
        "c": 4,
        "len": 2
      },
      {
        "id": "c9",
        "type": "excavator",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c10",
        "type": "excavator",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 2
      },
      {
        "id": "c11",
        "type": "icecream",
        "dir": "h",
        "r": 0,
        "c": 2,
        "len": 2
      }
    ]
  },
  {
    "id": 22,
    "tier": 3,
    "theme": "carnival",
    "ageTag": "5-7岁动脑",
    "name": "碰碰车广场",
    "par": 12,
    "introVoice": "第22关碰碰车广场！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "rainbowbus",
        "dir": "v",
        "r": 1,
        "c": 0,
        "len": 3
      },
      {
        "id": "c2",
        "type": "mint",
        "dir": "v",
        "r": 3,
        "c": 2,
        "len": 2
      },
      {
        "id": "c3",
        "type": "firetruck",
        "dir": "h",
        "r": 4,
        "c": 3,
        "len": 3
      },
      {
        "id": "c4",
        "type": "police",
        "dir": "h",
        "r": 0,
        "c": 2,
        "len": 2
      },
      {
        "id": "c5",
        "type": "taxi",
        "dir": "v",
        "r": 0,
        "c": 1,
        "len": 2
      },
      {
        "id": "c6",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c7",
        "type": "mint",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 2
      },
      {
        "id": "c8",
        "type": "ambulance",
        "dir": "h",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c9",
        "type": "icecream",
        "dir": "v",
        "r": 0,
        "c": 4,
        "len": 2
      },
      {
        "id": "c10",
        "type": "icecream",
        "dir": "h",
        "r": 5,
        "c": 0,
        "len": 2
      }
    ]
  },
  {
    "id": 23,
    "tier": 3,
    "theme": "carnival",
    "ageTag": "5-7岁动脑",
    "name": "摩天轮车位",
    "par": 13,
    "introVoice": "第23关摩天轮车位！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 2,
        "len": 2
      },
      {
        "id": "c1",
        "type": "excavator",
        "dir": "h",
        "r": 3,
        "c": 4,
        "len": 2
      },
      {
        "id": "c2",
        "type": "police",
        "dir": "h",
        "r": 4,
        "c": 4,
        "len": 2
      },
      {
        "id": "c3",
        "type": "purple",
        "dir": "h",
        "r": 1,
        "c": 1,
        "len": 2
      },
      {
        "id": "c4",
        "type": "ambulance",
        "dir": "v",
        "r": 1,
        "c": 0,
        "len": 2
      },
      {
        "id": "c5",
        "type": "schoolbus",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 3
      },
      {
        "id": "c6",
        "type": "icecream",
        "dir": "h",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c7",
        "type": "schoolbus",
        "dir": "v",
        "r": 0,
        "c": 4,
        "len": 3
      },
      {
        "id": "c8",
        "type": "mint",
        "dir": "v",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c9",
        "type": "excavator",
        "dir": "v",
        "r": 4,
        "c": 2,
        "len": 2
      },
      {
        "id": "c10",
        "type": "ambulance",
        "dir": "h",
        "r": 5,
        "c": 0,
        "len": 2
      }
    ]
  },
  {
    "id": 24,
    "tier": 3,
    "theme": "carnival",
    "ageTag": "5-7岁动脑",
    "name": "马戏团大巴",
    "par": 13,
    "introVoice": "第24关马戏团大巴！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "rainbowbus",
        "dir": "v",
        "r": 1,
        "c": 4,
        "len": 3
      },
      {
        "id": "c2",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c3",
        "type": "firetruck",
        "dir": "h",
        "r": 4,
        "c": 2,
        "len": 3
      },
      {
        "id": "c4",
        "type": "truck",
        "dir": "h",
        "r": 0,
        "c": 1,
        "len": 3
      },
      {
        "id": "c5",
        "type": "ambulance",
        "dir": "v",
        "r": 3,
        "c": 1,
        "len": 2
      },
      {
        "id": "c6",
        "type": "purple",
        "dir": "h",
        "r": 1,
        "c": 0,
        "len": 2
      },
      {
        "id": "c7",
        "type": "purple",
        "dir": "v",
        "r": 1,
        "c": 2,
        "len": 2
      },
      {
        "id": "c8",
        "type": "firetruck",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 3
      },
      {
        "id": "c9",
        "type": "taxi",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 2
      },
      {
        "id": "c10",
        "type": "purple",
        "dir": "h",
        "r": 3,
        "c": 2,
        "len": 2
      },
      {
        "id": "c11",
        "type": "firetruck",
        "dir": "h",
        "r": 5,
        "c": 1,
        "len": 3
      }
    ]
  },
  {
    "id": 25,
    "tier": 3,
    "theme": "carnival",
    "ageTag": "5-7岁动脑",
    "name": "嘉年华东门",
    "par": 14,
    "introVoice": "第25关嘉年华东门！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "ambulance",
        "dir": "v",
        "r": 3,
        "c": 5,
        "len": 2
      },
      {
        "id": "c2",
        "type": "ambulance",
        "dir": "v",
        "r": 3,
        "c": 4,
        "len": 2
      },
      {
        "id": "c3",
        "type": "police",
        "dir": "v",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c4",
        "type": "ambulance",
        "dir": "h",
        "r": 0,
        "c": 1,
        "len": 2
      },
      {
        "id": "c5",
        "type": "rainbowbus",
        "dir": "h",
        "r": 1,
        "c": 3,
        "len": 3
      },
      {
        "id": "c6",
        "type": "truck",
        "dir": "v",
        "r": 3,
        "c": 0,
        "len": 3
      },
      {
        "id": "c7",
        "type": "police",
        "dir": "h",
        "r": 0,
        "c": 3,
        "len": 2
      },
      {
        "id": "c8",
        "type": "firetruck",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 3
      },
      {
        "id": "c9",
        "type": "excavator",
        "dir": "v",
        "r": 1,
        "c": 2,
        "len": 2
      },
      {
        "id": "c10",
        "type": "icecream",
        "dir": "h",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c11",
        "type": "taxi",
        "dir": "v",
        "r": 0,
        "c": 0,
        "len": 2
      }
    ]
  },
  {
    "id": 26,
    "tier": 3,
    "theme": "carnival",
    "ageTag": "5-7岁动脑",
    "name": "热气球车阵",
    "par": 14,
    "introVoice": "第26关热气球车阵！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "police",
        "dir": "h",
        "r": 0,
        "c": 0,
        "len": 2
      },
      {
        "id": "c2",
        "type": "firetruck",
        "dir": "v",
        "r": 1,
        "c": 4,
        "len": 3
      },
      {
        "id": "c3",
        "type": "mint",
        "dir": "v",
        "r": 4,
        "c": 3,
        "len": 2
      },
      {
        "id": "c4",
        "type": "firetruck",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 3
      },
      {
        "id": "c5",
        "type": "purple",
        "dir": "h",
        "r": 5,
        "c": 4,
        "len": 2
      },
      {
        "id": "c6",
        "type": "icecream",
        "dir": "h",
        "r": 3,
        "c": 2,
        "len": 2
      },
      {
        "id": "c7",
        "type": "police",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 2
      },
      {
        "id": "c8",
        "type": "taxi",
        "dir": "h",
        "r": 4,
        "c": 4,
        "len": 2
      },
      {
        "id": "c9",
        "type": "icecream",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c10",
        "type": "truck",
        "dir": "v",
        "r": 2,
        "c": 0,
        "len": 3
      }
    ]
  },
  {
    "id": 27,
    "tier": 3,
    "theme": "carnival",
    "ageTag": "5-7岁动脑",
    "name": "彩虹甜品街",
    "par": 14,
    "introVoice": "第27关彩虹甜品街！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "firetruck",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 3
      },
      {
        "id": "c2",
        "type": "schoolbus",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 3
      },
      {
        "id": "c3",
        "type": "police",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c4",
        "type": "taxi",
        "dir": "h",
        "r": 3,
        "c": 1,
        "len": 2
      },
      {
        "id": "c5",
        "type": "truck",
        "dir": "v",
        "r": 1,
        "c": 0,
        "len": 3
      },
      {
        "id": "c6",
        "type": "firetruck",
        "dir": "v",
        "r": 0,
        "c": 4,
        "len": 3
      },
      {
        "id": "c7",
        "type": "icecream",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      }
    ]
  },
  {
    "id": 28,
    "tier": 3,
    "theme": "carnival",
    "ageTag": "5-7岁动脑",
    "name": "气球巡游道",
    "par": 15,
    "introVoice": "第28关气球巡游道！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "schoolbus",
        "dir": "v",
        "r": 0,
        "c": 4,
        "len": 3
      },
      {
        "id": "c2",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c3",
        "type": "truck",
        "dir": "h",
        "r": 1,
        "c": 0,
        "len": 3
      },
      {
        "id": "c4",
        "type": "excavator",
        "dir": "h",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c5",
        "type": "mint",
        "dir": "h",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c6",
        "type": "police",
        "dir": "h",
        "r": 4,
        "c": 4,
        "len": 2
      },
      {
        "id": "c7",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 2,
        "len": 2
      },
      {
        "id": "c8",
        "type": "ambulance",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 2
      }
    ]
  },
  {
    "id": 29,
    "tier": 3,
    "theme": "carnival",
    "ageTag": "5-7岁动脑",
    "name": "玩具城泊车",
    "par": 15,
    "introVoice": "第29关玩具城泊车！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "firetruck",
        "dir": "h",
        "r": 0,
        "c": 1,
        "len": 3
      },
      {
        "id": "c2",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c3",
        "type": "police",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 2
      },
      {
        "id": "c4",
        "type": "icecream",
        "dir": "h",
        "r": 3,
        "c": 1,
        "len": 2
      },
      {
        "id": "c5",
        "type": "taxi",
        "dir": "h",
        "r": 4,
        "c": 3,
        "len": 2
      },
      {
        "id": "c6",
        "type": "firetruck",
        "dir": "v",
        "r": 2,
        "c": 0,
        "len": 3
      },
      {
        "id": "c7",
        "type": "icecream",
        "dir": "v",
        "r": 3,
        "c": 5,
        "len": 2
      },
      {
        "id": "c8",
        "type": "excavator",
        "dir": "v",
        "r": 0,
        "c": 0,
        "len": 2
      },
      {
        "id": "c9",
        "type": "police",
        "dir": "v",
        "r": 2,
        "c": 3,
        "len": 2
      },
      {
        "id": "c10",
        "type": "rainbowbus",
        "dir": "h",
        "r": 1,
        "c": 2,
        "len": 3
      },
      {
        "id": "c11",
        "type": "icecream",
        "dir": "v",
        "r": 2,
        "c": 4,
        "len": 2
      }
    ]
  },
  {
    "id": 30,
    "tier": 3,
    "theme": "carnival",
    "ageTag": "5-7岁动脑",
    "name": "游乐场总站",
    "par": 15,
    "introVoice": "第30关游乐场总站！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "firetruck",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 3
      },
      {
        "id": "c2",
        "type": "schoolbus",
        "dir": "v",
        "r": 0,
        "c": 3,
        "len": 3
      },
      {
        "id": "c3",
        "type": "police",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c4",
        "type": "taxi",
        "dir": "h",
        "r": 3,
        "c": 1,
        "len": 2
      },
      {
        "id": "c5",
        "type": "truck",
        "dir": "v",
        "r": 1,
        "c": 0,
        "len": 3
      },
      {
        "id": "c6",
        "type": "excavator",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c7",
        "type": "firetruck",
        "dir": "v",
        "r": 0,
        "c": 4,
        "len": 3
      },
      {
        "id": "c8",
        "type": "icecream",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      }
    ]
  },
  {
    "id": 31,
    "tier": 4,
    "theme": "construction",
    "ageTag": "6-8岁大师",
    "name": "挖掘机基地",
    "par": 16,
    "introVoice": "第31关挖掘机基地！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "excavator",
        "dir": "h",
        "r": 5,
        "c": 1,
        "len": 2
      },
      {
        "id": "c2",
        "type": "excavator",
        "dir": "v",
        "r": 4,
        "c": 4,
        "len": 2
      },
      {
        "id": "c3",
        "type": "excavator",
        "dir": "v",
        "r": 1,
        "c": 4,
        "len": 2
      },
      {
        "id": "c4",
        "type": "purple",
        "dir": "h",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c5",
        "type": "purple",
        "dir": "v",
        "r": 0,
        "c": 0,
        "len": 2
      },
      {
        "id": "c6",
        "type": "taxi",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 2
      },
      {
        "id": "c7",
        "type": "schoolbus",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 3
      },
      {
        "id": "c8",
        "type": "rainbowbus",
        "dir": "h",
        "r": 3,
        "c": 0,
        "len": 3
      },
      {
        "id": "c9",
        "type": "excavator",
        "dir": "v",
        "r": 0,
        "c": 2,
        "len": 2
      },
      {
        "id": "c10",
        "type": "ambulance",
        "dir": "h",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c11",
        "type": "ambulance",
        "dir": "h",
        "r": 0,
        "c": 3,
        "len": 2
      }
    ]
  },
  {
    "id": 32,
    "tier": 4,
    "theme": "construction",
    "ageTag": "6-8岁大师",
    "name": "大卡车调头",
    "par": 16,
    "introVoice": "第32关大卡车调头！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "rainbowbus",
        "dir": "v",
        "r": 1,
        "c": 4,
        "len": 3
      },
      {
        "id": "c2",
        "type": "mint",
        "dir": "h",
        "r": 3,
        "c": 0,
        "len": 2
      },
      {
        "id": "c3",
        "type": "taxi",
        "dir": "h",
        "r": 5,
        "c": 3,
        "len": 2
      },
      {
        "id": "c4",
        "type": "icecream",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 2
      },
      {
        "id": "c5",
        "type": "excavator",
        "dir": "h",
        "r": 4,
        "c": 2,
        "len": 2
      },
      {
        "id": "c6",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c7",
        "type": "excavator",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c8",
        "type": "firetruck",
        "dir": "v",
        "r": 0,
        "c": 2,
        "len": 3
      },
      {
        "id": "c9",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      }
    ]
  },
  {
    "id": 33,
    "tier": 4,
    "theme": "construction",
    "ageTag": "6-8岁大师",
    "name": "重型推土场",
    "par": 16,
    "introVoice": "第33关重型推土场！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "firetruck",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 3
      },
      {
        "id": "c2",
        "type": "schoolbus",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 3
      },
      {
        "id": "c3",
        "type": "police",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c4",
        "type": "taxi",
        "dir": "h",
        "r": 3,
        "c": 1,
        "len": 2
      },
      {
        "id": "c5",
        "type": "truck",
        "dir": "v",
        "r": 1,
        "c": 0,
        "len": 3
      },
      {
        "id": "c6",
        "type": "excavator",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c7",
        "type": "firetruck",
        "dir": "v",
        "r": 0,
        "c": 4,
        "len": 3
      },
      {
        "id": "c8",
        "type": "icecream",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      }
    ]
  },
  {
    "id": 34,
    "tier": 4,
    "theme": "construction",
    "ageTag": "6-8岁大师",
    "name": "工程师车库",
    "par": 17,
    "introVoice": "第34关工程师车库！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 3,
        "len": 2
      },
      {
        "id": "c1",
        "type": "mint",
        "dir": "v",
        "r": 0,
        "c": 3,
        "len": 2
      },
      {
        "id": "c2",
        "type": "icecream",
        "dir": "h",
        "r": 4,
        "c": 3,
        "len": 2
      },
      {
        "id": "c3",
        "type": "truck",
        "dir": "v",
        "r": 1,
        "c": 0,
        "len": 3
      },
      {
        "id": "c4",
        "type": "excavator",
        "dir": "h",
        "r": 5,
        "c": 0,
        "len": 2
      },
      {
        "id": "c5",
        "type": "ambulance",
        "dir": "v",
        "r": 3,
        "c": 5,
        "len": 2
      },
      {
        "id": "c6",
        "type": "police",
        "dir": "v",
        "r": 0,
        "c": 2,
        "len": 2
      },
      {
        "id": "c7",
        "type": "rainbowbus",
        "dir": "v",
        "r": 3,
        "c": 2,
        "len": 3
      },
      {
        "id": "c8",
        "type": "purple",
        "dir": "v",
        "r": 1,
        "c": 1,
        "len": 2
      },
      {
        "id": "c9",
        "type": "icecream",
        "dir": "h",
        "r": 5,
        "c": 3,
        "len": 2
      },
      {
        "id": "c10",
        "type": "purple",
        "dir": "v",
        "r": 1,
        "c": 5,
        "len": 2
      },
      {
        "id": "c11",
        "type": "excavator",
        "dir": "h",
        "r": 0,
        "c": 4,
        "len": 2
      }
    ]
  },
  {
    "id": 35,
    "tier": 4,
    "theme": "construction",
    "ageTag": "6-8岁大师",
    "name": "超级立交桥",
    "par": 17,
    "introVoice": "第35关超级立交桥！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 1,
        "len": 2
      },
      {
        "id": "c1",
        "type": "firetruck",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 3
      },
      {
        "id": "c2",
        "type": "schoolbus",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 3
      },
      {
        "id": "c3",
        "type": "schoolbus",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 3
      },
      {
        "id": "c4",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c5",
        "type": "firetruck",
        "dir": "h",
        "r": 0,
        "c": 0,
        "len": 3
      },
      {
        "id": "c6",
        "type": "police",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c7",
        "type": "mint",
        "dir": "h",
        "r": 4,
        "c": 2,
        "len": 2
      },
      {
        "id": "c8",
        "type": "rainbowbus",
        "dir": "v",
        "r": 2,
        "c": 4,
        "len": 3
      }
    ]
  },
  {
    "id": 36,
    "tier": 4,
    "theme": "construction",
    "ageTag": "6-8岁大师",
    "name": "黄金枢纽站",
    "par": 18,
    "introVoice": "第36关黄金枢纽站！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "icecream",
        "dir": "h",
        "r": 4,
        "c": 3,
        "len": 2
      },
      {
        "id": "c2",
        "type": "purple",
        "dir": "v",
        "r": 1,
        "c": 2,
        "len": 2
      },
      {
        "id": "c3",
        "type": "purple",
        "dir": "h",
        "r": 1,
        "c": 0,
        "len": 2
      },
      {
        "id": "c4",
        "type": "firetruck",
        "dir": "h",
        "r": 0,
        "c": 0,
        "len": 3
      },
      {
        "id": "c5",
        "type": "mint",
        "dir": "h",
        "r": 3,
        "c": 0,
        "len": 2
      },
      {
        "id": "c6",
        "type": "mint",
        "dir": "v",
        "r": 3,
        "c": 5,
        "len": 2
      },
      {
        "id": "c7",
        "type": "mint",
        "dir": "v",
        "r": 2,
        "c": 4,
        "len": 2
      },
      {
        "id": "c8",
        "type": "taxi",
        "dir": "v",
        "r": 0,
        "c": 3,
        "len": 2
      },
      {
        "id": "c9",
        "type": "taxi",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c10",
        "type": "schoolbus",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 3
      },
      {
        "id": "c11",
        "type": "police",
        "dir": "v",
        "r": 3,
        "c": 2,
        "len": 2
      }
    ]
  },
  {
    "id": 37,
    "tier": 4,
    "theme": "construction",
    "ageTag": "6-8岁大师",
    "name": "钢铁大迷阵",
    "par": 19,
    "introVoice": "第37关钢铁大迷阵！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "truck",
        "dir": "v",
        "r": 0,
        "c": 2,
        "len": 3
      },
      {
        "id": "c2",
        "type": "icecream",
        "dir": "v",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c3",
        "type": "excavator",
        "dir": "v",
        "r": 3,
        "c": 0,
        "len": 2
      },
      {
        "id": "c4",
        "type": "taxi",
        "dir": "h",
        "r": 0,
        "c": 3,
        "len": 2
      },
      {
        "id": "c5",
        "type": "rainbowbus",
        "dir": "h",
        "r": 5,
        "c": 1,
        "len": 3
      },
      {
        "id": "c6",
        "type": "excavator",
        "dir": "v",
        "r": 0,
        "c": 0,
        "len": 2
      },
      {
        "id": "c7",
        "type": "taxi",
        "dir": "v",
        "r": 3,
        "c": 4,
        "len": 2
      },
      {
        "id": "c8",
        "type": "icecream",
        "dir": "h",
        "r": 1,
        "c": 4,
        "len": 2
      },
      {
        "id": "c9",
        "type": "ambulance",
        "dir": "v",
        "r": 1,
        "c": 3,
        "len": 2
      },
      {
        "id": "c10",
        "type": "police",
        "dir": "v",
        "r": 3,
        "c": 5,
        "len": 2
      },
      {
        "id": "c11",
        "type": "taxi",
        "dir": "h",
        "r": 4,
        "c": 1,
        "len": 2
      }
    ]
  },
  {
    "id": 38,
    "tier": 4,
    "theme": "construction",
    "ageTag": "6-8岁大师",
    "name": "大师盘山路",
    "par": 20,
    "introVoice": "第38关大师盘山路！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "icecream",
        "dir": "v",
        "r": 0,
        "c": 4,
        "len": 2
      },
      {
        "id": "c2",
        "type": "truck",
        "dir": "h",
        "r": 0,
        "c": 1,
        "len": 3
      },
      {
        "id": "c3",
        "type": "schoolbus",
        "dir": "h",
        "r": 5,
        "c": 2,
        "len": 3
      },
      {
        "id": "c4",
        "type": "ambulance",
        "dir": "v",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c5",
        "type": "police",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c6",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 4,
        "len": 2
      },
      {
        "id": "c7",
        "type": "police",
        "dir": "v",
        "r": 3,
        "c": 0,
        "len": 2
      },
      {
        "id": "c8",
        "type": "taxi",
        "dir": "v",
        "r": 3,
        "c": 2,
        "len": 2
      },
      {
        "id": "c9",
        "type": "ambulance",
        "dir": "h",
        "r": 4,
        "c": 3,
        "len": 2
      },
      {
        "id": "c10",
        "type": "mint",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 2
      }
    ]
  },
  {
    "id": 39,
    "tier": 4,
    "theme": "construction",
    "ageTag": "6-8岁大师",
    "name": "终极调度场",
    "par": 22,
    "introVoice": "第39关终极调度场！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c2",
        "type": "mint",
        "dir": "h",
        "r": 4,
        "c": 4,
        "len": 2
      },
      {
        "id": "c3",
        "type": "ambulance",
        "dir": "v",
        "r": 3,
        "c": 3,
        "len": 2
      },
      {
        "id": "c4",
        "type": "purple",
        "dir": "v",
        "r": 4,
        "c": 0,
        "len": 2
      },
      {
        "id": "c5",
        "type": "schoolbus",
        "dir": "h",
        "r": 0,
        "c": 1,
        "len": 3
      },
      {
        "id": "c6",
        "type": "mint",
        "dir": "h",
        "r": 1,
        "c": 0,
        "len": 2
      },
      {
        "id": "c7",
        "type": "ambulance",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 2
      },
      {
        "id": "c8",
        "type": "purple",
        "dir": "h",
        "r": 4,
        "c": 1,
        "len": 2
      },
      {
        "id": "c9",
        "type": "schoolbus",
        "dir": "h",
        "r": 5,
        "c": 1,
        "len": 3
      },
      {
        "id": "c10",
        "type": "taxi",
        "dir": "h",
        "r": 3,
        "c": 0,
        "len": 2
      },
      {
        "id": "c11",
        "type": "purple",
        "dir": "v",
        "r": 1,
        "c": 2,
        "len": 2
      }
    ]
  },
  {
    "id": 40,
    "tier": 4,
    "theme": "construction",
    "ageTag": "6-8岁大师",
    "name": "全城冠军港",
    "par": 24,
    "introVoice": "第40关全城冠军港！把佑佑和爸爸的红色小汽车开出右侧绿色出口吧！",
    "cars": [
      {
        "id": "hero",
        "type": "hero",
        "dir": "h",
        "r": 2,
        "c": 0,
        "len": 2
      },
      {
        "id": "c1",
        "type": "ambulance",
        "dir": "v",
        "r": 0,
        "c": 4,
        "len": 2
      },
      {
        "id": "c2",
        "type": "schoolbus",
        "dir": "h",
        "r": 1,
        "c": 1,
        "len": 3
      },
      {
        "id": "c3",
        "type": "excavator",
        "dir": "h",
        "r": 4,
        "c": 3,
        "len": 2
      },
      {
        "id": "c4",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 5,
        "len": 2
      },
      {
        "id": "c5",
        "type": "mint",
        "dir": "v",
        "r": 0,
        "c": 0,
        "len": 2
      },
      {
        "id": "c6",
        "type": "icecream",
        "dir": "v",
        "r": 3,
        "c": 1,
        "len": 2
      },
      {
        "id": "c7",
        "type": "ambulance",
        "dir": "v",
        "r": 2,
        "c": 4,
        "len": 2
      },
      {
        "id": "c8",
        "type": "purple",
        "dir": "h",
        "r": 3,
        "c": 2,
        "len": 2
      },
      {
        "id": "c9",
        "type": "icecream",
        "dir": "v",
        "r": 4,
        "c": 2,
        "len": 2
      },
      {
        "id": "c10",
        "type": "police",
        "dir": "v",
        "r": 0,
        "c": 5,
        "len": 2
      }
    ]
  }
];

export function generateEndlessParkingLevel(round = 1) {
  const minCars = Math.min(11, 5 + Math.floor(round / 2));
  const maxCars = Math.min(13, minCars + 2);
  const minMoves = Math.min(20, 5 + round * 2);
  const maxMoves = minMoves + 8;
  const puz =
    generateParkingPuzzle({ seed: 90000 + round * 37, minCars, maxCars, minMoves, maxMoves, attempts: 350 }) ||
    generateParkingPuzzle({ seed: 95000 + round * 37, minCars: 6, maxCars: 10, minMoves: 4, maxMoves: 16, attempts: 300 });
  const themes = ["sunny", "firestation", "carnival", "construction"];
  const picked = puz || { cars: PARKING_LEVELS[(round - 1) % PARKING_LEVELS.length].cars, par: 8 };
  return {
    id: `endless-${round}`,
    tier: 4,
    theme: themes[(round - 1) % themes.length],
    ageTag: "无限挑战",
    name: `无限挪车 #${round}`,
    par: picked.par,
    introVoice: `无限挪车第${round}关来啦！动脑筋把红车顺着道闸开出去吧！`,
    cars: picked.cars.map((c) => ({ ...c })),
    isEndless: true
  };
}
