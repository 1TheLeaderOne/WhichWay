import { get as p } from "noname";
import { whichWayFile as h } from "./file.js";
const s = {
  bg: "../../../WhichWay/dynamicSkin/background/{xxx}.png",
  illust: "../../../WhichWay/dynamicSkin/illust/{xxx}/{yyy}/{zzz}"
};
function u(n) {
  for (let r in n) {
    const t = n[r];
    for (let i in t) {
      const e = t[i];
      if (e.background && (e.background = s.bg.replace("{xxx}", e.background)), e.name && (e.name = s.illust.replace("{xxx}", r).replace("{yyy}", i).replace("{zzz}", e.name)), e.alpha === void 0 && (e.alpha = !0), e.speed === void 0 && (e.speed = 1.5), Array.isArray(e.x) || (e.x = [0, 0]), Array.isArray(e.y) || (e.y = [0, 0]), e.scale === void 0 && (e.scale = 0), e.action === void 0 && (e.action = "Idle"), e.version === void 0 && (e.version = "3.8"), e.weighting === void 0) {
        e.weighting = [8];
        let c = Array.isArray(e.action) ? e.action : [e.action];
        if (e.action.length > 1) {
          let a = 2 / (c.length - 1);
          for (let _ = 0; _ < c.length - 1; _++)
            e.weighting.push(a);
        } else e.weighting = [1];
      }
      for (let c in e) {
        const a = e[c];
        if (p.is.object(a)) {
          if (window.whichWaySave.dycOtherEffect !== !0) {
            delete n[r][i][c];
            continue;
          }
          if (a.name ? a.name = s.illust.replace("{xxx}", r).replace("{yyy}", i).replace("{zzz}", a.name) : a.name = e.name, a.alpha === void 0 && (a.alpha = !1), a.speed === void 0 && (a.speed = 1.5), Array.isArray(a.x) || (a.x = [0, 0]), Array.isArray(a.y) || (a.y = [0, 0]), a.scale === void 0 && (a.scale = 0), a.version === void 0 && (a.version = "3.8"), c === "gongji" && a.action === void 0 && (a.action = "Special"), c === "chuchang" && a.action === void 0 && (a.action = "Interact"), c === "teshu" && a.action === void 0 && (a.action = "Special"), a.weighting === void 0) {
            a.weighting = [8];
            let _ = Array.isArray(a.action) ? a.action : [a.action];
            if (a.action.length > 1) {
              let o = 2 / (_.length - 1);
              for (let d = 0; d < _.length - 1; d++)
                a.weighting.push(o);
            } else a.weighting = [1];
          }
        }
      }
    }
  }
  return n;
}
let l = {
  //近卫阿米娅
  char_1001_amiya2: {
    于万千宇宙之中: {
      name: "dyn_illust_char_1001_amiya2_sale16",
      x: [0, 0.235],
      y: [0, -1.841],
      scale: 0.36,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_庆典"
    },
    于万千宇宙之中2: {
      name: "sp_dyn_illust_char_1001_amiya2_sale16",
      x: [0, 0.438],
      y: [0, -1.663],
      scale: 0.32,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      json: !0,
      background: "场景_庆典"
    }
  },
  //异客
  char_472_pasngr: {
    今昔须臾之梦: {
      name: "dyn_illust_char_472_pasngr_epoque17",
      x: [0, 0.287],
      y: [0, -1.255],
      scale: 0.3,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_花圃"
    }
  },
  //凯尔希
  char_003_kalts: {
    残余: {
      name: "dyn_illust_char_003_kalts_boc6",
      x: [0, 0.551],
      y: [0, -1.262],
      scale: 0.4,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_彼端"
    },
    时遗: {
      name: "dyn_illust_char_003_kalts_sale14",
      x: [0, 0.26],
      y: [0, -1.03],
      scale: 0.4,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_始发"
    },
    时遗2: {
      name: "sp_dyn_illust_char_003_kalts_sale14_2",
      x: [0, 0.52],
      y: [0, -1.03],
      scale: 0.2,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_始发"
    }
  },
  // 纯烬艾雅法拉
  char_1016_agoat2: {
    经典形象: {
      name: "dyn_illust_char_1016_agoat2",
      x: [0, 0.426],
      y: [0, -1.36],
      scale: 0.4,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_假日"
    },
    远行前的野餐: {
      name: "dyn_illust_char_1016_agoat2_epoque34",
      x: [0, 0.61],
      y: [0, -1.55],
      scale: 0.4,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      json: !0,
      background: "场景_假日"
    },
    后来的故事: {
      name: "dyn_illust_char_1016_agoat2_epoque57",
      x: [0, 0.39],
      y: [0, -1.771],
      scale: 0.4,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      unpackPremultipliedAlpha: !0,
      alpha: !0,
      background: "场景_再启"
    }
  },
  // 缪尔赛思
  char_249_mlyss: {
    经典形象: {
      name: "dyn_illust_char_249_mlyss",
      x: [0, -0.03],
      y: [0, -1.36],
      scale: 0.32,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_林野"
    },
    新枝: {
      name: "dyn_illust_char_249_mlyss_boc",
      x: [0, 0.636],
      y: [0, -1.527],
      scale: 0.3,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_林野"
    },
    漫步于黄金之梦: {
      name: "dyn_illust_char_249_mlyss_ambienceSynesthesia6",
      x: [0, 0.626],
      y: [0, -1.422],
      scale: 0.3,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_林野"
    }
  },
  //老鲤
  char_322_lmlee: {
    手到牌来: {
      name: "dyn_illust_char_322_lmlee_witch3",
      x: [0, 0.43],
      y: [0, -0.67],
      scale: 0.29,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_游园"
    }
  },
  //空弦
  char_332_archet: {
    至虔者荣光: {
      name: "dyn_illust_char_332_archet_sale14",
      x: [0, 0.59],
      y: [0, -0.9],
      scale: 0.33,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_澄空"
    }
  },
  //傀影
  char_250_phatom: {
    焦点: {
      name: "dyn_illust_char_250_phatom_sale4",
      x: [0, 0.53],
      y: [0, -1.7],
      scale: 0.29,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_聚光"
    }
  },
  //水月
  char_437_mizuki: {
    夏日餮宴: {
      name: "dyn_illust_char_437_mizuki_sale7",
      x: [0, 0.57],
      y: [0, -1.44],
      scale: 0.38,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_彼端"
    }
  },
  // 迷迭香
  char_391_rosmon: {
    经典形象: {
      name: "dyn_illust_char_391_rosmon",
      x: [0, 0.78],
      y: [0, -0.49],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      alpha: !1,
      speed: 1,
      background: "场景_花圃"
    },
    拥抱新生: {
      name: "dyn_illust_char_391_rosmon_epoque17",
      x: [0, 0.73],
      y: [0, -0.82],
      scale: 0.28,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_澄空"
    },
    轻盈一梦: {
      name: "dyn_illust_char_391_rosmon_sale16",
      x: [0, 0.73],
      y: [0, -0.82],
      scale: 0.28,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      alpha: !1,
      speed: 1,
      background: "场景_庆典"
    }
  },
  // 黍
  char_2025_shu: {
    经典形象: {
      name: "dyn_illust_char_2025_shu",
      x: [0, 0.48],
      y: [0, -0.69],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    春日宴: {
      name: "dyn_illust_char_2025_shu_nian11",
      x: [0, 0.48],
      y: [0, -0.69],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    源远流长: {
      name: "dyn_illust_char_2025_shu_nlc1",
      x: [0, 0.66],
      y: [0, -1.52],
      scale: 0.28,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    }
  },
  // W w
  char_113_cqbw: {
    经典形象: {
      name: "dyn_illust_char_113_cqbw",
      x: [0, 0.59],
      y: [0, -0.7],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_意塑"
    },
    恍惚: {
      name: "dyn_illust_char_113_cqbw_epoque7",
      x: [0, 0.94],
      y: [0, -0.61],
      scale: 0.24,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_意塑"
    }
  },
  // 塑心
  char_245_cello: {
    经典形象: {
      name: "dyn_illust_char_245_cello",
      x: [0, 0.58],
      y: [0, -0.51],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_聚光"
    },
    无我唯识: {
      name: "dyn_illust_char_245_cello_sale12",
      x: [0, 0.39],
      y: [0, -2.03],
      scale: 0.42,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_聚光"
    }
  },
  // 浊心斯卡蒂
  char_1012_skadi2: {
    经典形象: {
      name: "dyn_illust_char_1012_skadi2",
      x: [0, 0.48],
      y: [0, -0.48],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_彼端"
    },
    升华: {
      name: "dyn_illust_char_1012_skadi2_boc4",
      x: [0, 0.51],
      y: [0, -0.41],
      scale: 0.23,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_彼端"
    },
    红女爵: {
      name: "dyn_illust_char_1012_skadi2_iteration2",
      x: [0, 0.58],
      y: [0, -0.83],
      scale: 0.27,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_彼端"
    }
  },
  //焰影苇草
  char_1020_reed2: {
    博物: {
      name: "dyn_illust_char_1020_reed2_epoque30",
      x: [0, 0.36],
      y: [0, -1.36],
      scale: 0.41,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_庆典"
    },
    夏卉: {
      name: "dyn_illust_char_1020_reed2_summer17",
      x: [0, -0.08],
      y: [0, -1.34],
      scale: 0.47,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      json: !0,
      background: "场景_假日"
    }
  },
  // 耀骑士临光
  char_1014_nearl2: {
    经典形象: {
      name: "dyn_illust_char_1014_nearl2",
      x: [0, 0.93],
      y: [0, -0.62],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_商业"
    },
    复现荣光: {
      name: "dyn_illust_char_1014_nearl2_epoque17",
      x: [0, 0.36],
      y: [0, -1.33],
      scale: 0.28,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_商业"
    }
  },
  // 归溟幽灵鲨
  char_1023_ghost2: {
    经典形象: {
      name: "dyn_illust_char_1023_ghost2",
      x: [0, 0.48],
      y: [0, -0.48],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_彼端"
    },
    生而为一: {
      name: "dyn_illust_char_1023_ghost2_boc6",
      x: [0, 0.02],
      y: [0, -1.79],
      scale: 0.35,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_彼端"
    }
  },
  // 百炼嘉维尔
  char_1026_gvial2: {
    经典形象: {
      name: "dyn_illust_char_1026_gvial2",
      x: [0, 0.78],
      y: [0, -0.76],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_假日"
    },
    悠然假日: {
      name: "dyn_illust_char_1026_gvial2_summer12",
      x: [0, 0.31],
      y: [0, -0.66],
      scale: 0.26,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_假日"
    }
  },
  //银灰
  char_172_svrash: {
    不融冰: {
      name: "dyn_illust_char_172_svrash_ambienceSynesthesia4",
      x: [0, 0.41],
      y: [0, -0.65],
      scale: 0.22,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_始发"
    }
  },
  //夜莺
  char_179_cgbird: {
    流辉: {
      name: "dyn_illust_char_179_cgbird_sightseer1",
      x: [0, 0.94],
      y: [0, -0.75],
      scale: 0.26,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_庆典"
    }
  },
  // 缄默德克萨斯 德狗
  char_1028_texas2: {
    经典形象: {
      name: "dyn_illust_char_1028_texas2",
      x: [0, 0.51],
      y: [0, -0.24],
      scale: 0.4,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_庆典"
    },
    幽兰秘辛: {
      name: "dyn_illust_char_1028_texas2_epoque36",
      x: [0, 0.31],
      y: [0, -0.97],
      scale: 0.26,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_庆典"
    },
    破翼者: {
      name: "dyn_illust_char_1028_texas2_iteration1",
      x: [0, 0.57],
      y: [0, -2.64],
      scale: 0.5,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      background: "场景_庆典"
    }
  },
  // 维什戴尔
  char_1035_wisdel: {
    经典形象: {
      name: "dyn_illust_char_1035_wisdel",
      x: [0, 0.49],
      y: [0, -0.6],
      scale: 0.26,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_意塑"
    },
    超新星: {
      name: "dyn_illust_char_1035_wisdel_sale14",
      x: [0, 0.53],
      y: [0, -0.69],
      scale: 0.31,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_意塑"
    }
  },
  // 年（`char_2014_nian`）：骨骼文件是 `dyn_illust_char_2014_nian2`，不是 `…_nian`
  char_2014_nian: {
    经典形象: {
      name: "dyn_illust_char_2014_nian2",
      x: [0, 0.48],
      y: [0, -0.48],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    霹雳导演: {
      name: "dyn_illust_char_2014_nian_cfa1",
      x: [0, 0.48],
      y: [0, -0.48],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    乐逍遥: {
      name: "dyn_illust_char_2014_nian_nian4",
      x: [0, 0.41],
      y: [0, -0.31],
      scale: 0.25,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    }
  },
  // 夕
  char_2015_dusk: {
    经典形象: {
      name: "dyn_illust_char_2015_dusk",
      x: [0, 0.56],
      y: [0, -1.26],
      scale: 0.26,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    染尘烟: {
      name: "rcy",
      x: [0, 0.49],
      y: [0, -1.06],
      scale: 0.2,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    青玉砚: {
      name: "dyn_illust_char_2015_dusk_nian12",
      x: [0, 0.478],
      y: [0, -1.359],
      scale: 0.3,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_青穰"
    }
  },
  // 令
  char_2023_ling: {
    经典形象: {
      name: "dyn_illust_char_2023_ling",
      x: [0, 0.58],
      y: [0, -1.24],
      scale: 0.28,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    崖高梦远: {
      name: "ling2",
      x: [0, 0.47],
      y: [0, -2.01],
      scale: 0.41,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    濯缨: {
      name: "ling3",
      x: [0, 0.77],
      y: [0, -1.32],
      scale: 0.31,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    方遒卷: {
      name: "dyn_illust_char_2023_ling_nian12",
      x: [0, 0.57],
      y: [0, -1.39],
      scale: 0.3,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_青穰"
    }
  },
  // 重岳
  char_2024_chyue: {
    经典形象: {
      name: "dyn_illust_char_2024_chyue",
      x: [0, 0.5],
      y: [0, -1.01],
      scale: 0.24,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    全能演员: {
      name: "chongyue2",
      x: [0, 0.47],
      y: [0, -0.79],
      scale: 0.24,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    何处栖: {
      name: "chongyue3",
      x: [0, 0.49],
      y: [0, -1.68],
      scale: 0.36,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    }
  },
  // 荒芜拉普兰德
  char_1038_whitw2: {
    经典形象: {
      name: "dyn_illust_char_1038_whitw2",
      x: [0, 0.51],
      y: [0, -0.6],
      scale: 0.35,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_庆典"
    },
    无序的谦卑: {
      name: "dyn_illust_char_1038_whitw2_sale15",
      x: [0, 0.45],
      y: [0, -0.94],
      scale: 0.36,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_庆典"
    }
  },
  //维多利亚 维纳
  char_1019_siege2: {
    光耀之途: {
      name: "dyn_illust_char_1019_siege2_epoque50",
      x: [0, 0.58],
      y: [0, -1.12],
      scale: 0.28,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_庆典"
    }
  },
  //凛御银灰
  char_1045_svash2: {
    经典形象: {
      name: "dyn_illust_char_1045_svash2",
      x: [0, 0.55],
      y: [0, -2.36],
      scale: 0.48,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_始发"
    }
  },
  //魔王
  char_4134_cetsyr: {
    追悼: {
      name: "dyn_illust_char_4134_cetsyr_epoque50",
      x: [0, 0.33],
      y: [0, -1.23],
      scale: 0.39,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_花圃"
    }
  },
  // 新约能天使
  char_1041_angel2: {
    经典形象: {
      name: "dyn_illust_char_1041_angel2",
      x: [0, 0.35],
      y: [0, -1.87],
      scale: 0.38,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_澄空"
    },
    寻翼之歌: {
      name: "dyn_illust_char_1041_angel2_iteration6",
      x: [0, 0.651],
      y: [0, -1.625],
      scale: 0.4,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_澄空"
    }
  },
  // 佩佩
  char_4058_pepe: {
    经典形象: {
      name: "dyn_illust_char_4058_pepe",
      x: [0, 0.46],
      y: [0, -0.65],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      json: !0,
      background: "场景_地城"
    },
    星移: {
      name: "peipei_xingyi",
      x: [0, 0.5],
      y: [0, -1.04],
      scale: 0.33,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      json: !0,
      background: "场景_地城"
    }
  },
  //死芒 爱布拉娜
  char_450_necras: {
    夏卉: {
      name: "necras_xiahui",
      x: [0, 0.57],
      y: [0, -1.43],
      scale: 0.4,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_假日"
    }
  },
  //引星棘刺 异格棘刺
  char_1039_thorn2: {
    无际之帆: {
      name: "spjici_wujizhifan",
      x: [0, 0.46],
      y: [0, -1.64],
      scale: 0.41,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_假日"
    }
  },
  //斩业星熊
  char_1044_hsgma2: {
    经典形象: {
      name: "spxingxiong_default",
      x: [0, 0.618],
      y: [0, -1.692],
      scale: 0.4,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_庆典"
    },
    一闪极意: {
      name: "dyn_illust_char_1044_hsgma2_whirlwind11",
      x: [0, 0.52],
      y: [0, -1.76],
      scale: 0.4,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_庆典"
    }
  },
  //林
  char_4080_lin: {
    夏卉: {
      name: "linSummer",
      x: [0, -0.16],
      y: [0, -1.16],
      scale: 0.37,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_假日"
    },
    列瑶台: {
      name: "dyn_illust_char_4080_lin_nian10",
      x: [0, 0.5],
      y: [0, -1.35],
      scale: 0.32,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_山岳"
    }
  },
  //锏
  char_4116_blkkgt: {
    暗月的影子: {
      name: "dyn_illust_char_4116_blkkgt_witch5",
      x: [0, 0.47],
      y: [0, -1.46],
      scale: 0.37,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_聚光"
    }
  },
  //伊内丝
  char_4087_ines: {
    蝶舞华章: {
      name: "dyn_illust_char_4087_ines_ambienceSynesthesia",
      x: [0, 0.6],
      y: [0, -0.06],
      scale: 0.32,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_意塑"
    },
    燃烧天穹下: {
      name: "dyn_illust_char_4087_ines_boc8",
      x: [0, 0.46],
      y: [0, -1.32],
      scale: 0.36,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_意塑"
    }
  },
  // 余
  char_2026_yu: {
    经典形象: {
      name: "dyn_illust_char_2026_yu",
      x: [0, 0.46],
      y: [0, -0.65],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    愿清晓: {
      name: "dyn_illust_char_2026_yu_nian12",
      x: [0, 0.595],
      y: [0, -1.285],
      scale: 0.3,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_游园"
    }
  },
  // 史尔特尔
  char_350_surtr: {
    缤纷奇境: {
      name: "dyn_illust_char_350_surtr_summer9",
      x: [0, 0.29],
      y: [0, -0.81],
      scale: 0.3,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_假日"
    },
    超然序曲: {
      name: "dyn_illust_char_350_surtr_ambienceSynesthesia6",
      x: [0, 0.595],
      y: [0, -0.618],
      scale: 0.3,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_庆典"
    }
  },
  // 澄闪
  char_377_gdglow: {
    夏卉: {
      name: "dyn_illust_char_377_gdglow_summer12",
      x: [0, 0.63],
      y: [0, -1.27],
      scale: 0.27,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_假日"
    }
  },
  // 水陈 假日威龙陈
  char_1013_chen2: {
    万重山: {
      name: "dyn_illust_char_1013_chen2_boc6",
      x: [0, 0.62],
      y: [0, -0.88],
      scale: 0.27,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    },
    悠然假日: {
      name: "shuichen_youyoujiari",
      x: [0, 0.45],
      y: [0, -1.19],
      scale: 0.31,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_假日"
    },
    重装芯片: {
      name: "dyn_illust_char_1013_chen2",
      x: [0, 0.66],
      y: [0, -0.77],
      scale: 0.27,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_假日"
    }
  },
  // 医疗阿米娅
  char_1037_amiya3: {
    寰宇独奏: {
      name: "dyn_illust_char_1037_amiya3_sale13",
      x: [0, 0.28],
      y: [0, -1.23],
      scale: 0.28,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_庆典"
    }
  },
  // 左乐
  char_4121_zuole: {
    少年游: {
      name: "dyn_illust_char_4121_zuole_nian11",
      x: [0, 0.77],
      y: [0, -2.04],
      scale: 0.42,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_山岳"
    }
  },
  //阿斯卡纶
  char_4132_ascln: {
    趋光之暗: {
      name: "asklFixed",
      x: [0, 0.45],
      y: [0, -2.5],
      scale: 0.42,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_庆典"
    }
  },
  //逻格斯 logos
  char_4133_logos: {
    辉煌的静谧: {
      name: "logos",
      x: [0, 0.19],
      y: [0, -1.11],
      scale: 0.34,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_庆典"
    },
    // 自动补全：位置/缩放/背景是默认值，请按实际立绘画调整
    栖玄羽: {
      name: "dyn_illust_char_4133_logos_sale21",
      x: [0, 0.48],
      y: [0, -0.69],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    }
  },
  // 玛恩纳 叔叔
  char_4064_mlynar: {
    远路: {
      name: "dyn_illust_char_4064_mlynar_epoque28",
      x: [0, 0.28],
      y: [0, -1.34],
      scale: 0.29,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_商业"
    }
  },
  // 圣约送葬人
  char_1032_excu2: {
    众志归一: {
      name: "dyn_illust_char_1032_excu2_sale12",
      x: [0, 0.55],
      y: [0, -1.03],
      scale: 0.32,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_澄空"
    }
  },
  // 鸿雪
  char_4055_bgsnow: {
    字句中的雪原: {
      name: "hongxue",
      x: [0, 0.58],
      y: [0, -0.46],
      scale: 0.29,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_始发"
    }
  },
  //隐德来希
  char_4010_etlchi: {
    耀目之蓝: {
      name: "dyn_illust_char_4010_etlchi_winter5",
      x: [0, 0.593],
      y: [0, -0.746],
      scale: 0.25,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_庆典"
    }
  },
  //望
  char_2027_wang: {
    经典形象: {
      name: "dyn_illust_char_2027_wang",
      x: [0, 0.559],
      y: [0, -1.029],
      scale: 0.3,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_游园"
    }
  },
  // 塞雷娅
  char_202_demkni: {
    黑白冷峻: {
      name: "dyn_illust_char_202_demkni_ambienceSynesthesia7",
      x: [0, 0.65],
      y: [0, -1.87],
      scale: 0.4,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_庆典"
    }
  },
  // 遥
  char_4202_haruka: {
    常世之幻: {
      name: "dyn_illust_char_4202_haruka_iteration6",
      x: [0, 0.724],
      y: [0, -1.271],
      scale: 0.35,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_庆典"
    }
  },
  // mon3tr
  char_4179_monstr: {
    锋锐: {
      name: "dyn_illust_char_4179_monstr_boc11",
      x: [0, 0.494],
      y: [0, -1.906],
      scale: 0.45,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_庆典"
    }
  },
  //凯尔希·思衡托
  char_1052_kalts2: {
    经典形象: {
      name: "dyn_illust_char_1052_kalts2",
      x: [0, 0.324],
      y: [0, -0.645],
      scale: 0.36,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_执着"
    }
  },
  // 圣聆初雪
  char_1046_sbell2: {
    曙光祝颂: {
      name: "dyn_illust_char_1046_sbell2_ambienceSynesthesia8",
      x: [0, 0.862],
      y: [0, -2.168],
      scale: 0.4,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !1,
      background: "场景_庆典"
    }
  },
  // 予愿安洁丽娜
  char_1015_aglna2: {
    经典形象: {
      name: "dyn_illust_char_1015_aglna2",
      x: [0, 0.469],
      y: [0, -2.008],
      scale: 0.35,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      unpackPremultipliedAlpha: !0,
      alpha: !0,
      background: "场景_再启"
    }
  },
  //剧情可露希尔 live来自商店看板娘 live_007_closre
  plot_keluxiermrfz: {
    经典形象: {
      name: "live_007_closre",
      x: [0, 0.56],
      y: [0, -0.85],
      scale: 0.43,
      version: "3.8",
      action: ["Introduce", "Idle"],
      speed: 1,
      unpackPremultipliedAlpha: !0,
      alpha: !1,
      background: "场景_执着"
    }
  },
  // 酒神（动皮自动补全，参数待调整）
  char_1042_phatm2: {
    // 自动补全：位置/缩放/背景是默认值，请按实际立绘画调整
    真我自扼: {
      name: "dyn_illust_char_1042_phatm2_sightseer4",
      x: [0, 0.59],
      y: [0, -1.17],
      scale: 0.29,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_密约"
    }
  },
  // 克洛丝（动皮自动补全，参数待调整） 未实装
  // char_124_kroos: {
  // 	// 自动补全：位置/缩放/背景是默认值，请按实际立绘画调整
  // 	星月漂流记: {
  // 		name: "dyn_illust_char_124_kroos_sale14",
  // 		x: [0, 0.48],
  // 		y: [0, -0.69],
  // 		scale: 0.21,
  // 		version: "3.8",
  // 		action: ["Idle", "Special", "Interact"],
  // 		speed: 1,
  // 		alpha: true,
  // 		background: `场景_青穰`,
  // 	},
  // },
  // 薇薇安娜
  char_4098_vvana: {
    还愿礼: {
      name: "dyn_illust_char_4098_vvana_epoque59",
      x: [0, 0.29],
      y: [0, -1.56],
      scale: 0.35,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "夜空"
    }
  },
  // 塔露拉
  char_4247_oxi: {
    经典形象: {
      name: "dyn_illust_char_4247_oxi",
      x: [0, 0.56],
      y: [0, -0.81],
      scale: 0.57,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_意塑"
    }
  },
  // 阿米娅（动皮自动补全，参数待调整）
  char_002_amiya: {
    // 自动补全：位置/缩放/背景是默认值，请按实际立绘画调整
    溶溶月: {
      name: "dyn_illust_char_002_amiya_sale21",
      x: [0, 0.48],
      y: [0, -0.69],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    }
  },
  // 克洛丝（动皮自动补全，参数待调整）
  char_124_kroos: {
    // 自动补全：位置/缩放/背景是默认值，请按实际立绘画调整
    星月漂流记: {
      name: "dyn_illust_char_124_kroos_sale14",
      x: [0, 0.48],
      y: [0, -0.69],
      scale: 0.21,
      version: "3.8",
      action: ["Idle", "Special", "Interact"],
      speed: 1,
      alpha: !0,
      background: "场景_青穰"
    }
  }
};
l = u(l);
for (const n in l)
  l[n] && l[n].经典形象 && (l[n][h.getCharacterPortraitFile(n)] = l[n].经典形象);
window.whichWaySave.dycSave.assets = l;
