import { lib as c, get as i } from "noname";
import { whichWayUtil as p } from "./utill.js";
import { registerHookContextAt as f, onConfig as g, onSetDev as y } from "./hooks.js";
const t = {
  ReunionMovement: {
    group: "整",
    sort: "剧情-整合运动",
    reallyGroup: "ReunionMovement",
    logo: "ReunionMovement"
  },
  persona: {
    group: "女",
    sort: "联动-女神异闻录",
    reallyGroup: "persona",
    logo: "persona",
    filter: !1
  },
  suimrfz: {
    group: "岁",
    sort: "炎国-岁兽",
    reallyGroup: "sui",
    logo: "sui"
  },
  luomrfz: {
    group: "罗",
    sort: "罗德岛",
    reallyGroup: "rhodes",
    logo: "rhodes"
  },
  xiemrfz: {
    group: "谢",
    sort: "谢拉格",
    reallyGroup: "karlan",
    logo: "karlan"
  },
  bamrfz: {
    group: "巴",
    sort: "卡兹戴尔-巴别塔",
    reallyGroup: "babel",
    logo: "babel"
  },
  yimrfz: {
    group: "伊",
    sort: "伊比利亚",
    reallyGroup: "iberia",
    logo: "iberia"
  },
  laimrfz: {
    group: "莱",
    sort: "莱塔尼亚",
    reallyGroup: "leithanien",
    logo: "leithanien"
  },
  xumrfz: {
    group: "叙",
    sort: "叙拉古",
    reallyGroup: "siracusa",
    logo: "siracusa"
  },
  haimrfz: {
    group: "海",
    sort: "海嗣",
    reallyGroup: "egir",
    logo: "egir"
  },
  liemrfz: {
    group: "深",
    sort: "深海猎人",
    reallyGroup: "abyssal",
    logo: "abyssal"
  },
  qimrfz: {
    group: "企",
    sort: "企鹅物流",
    reallyGroup: "penguin",
    logo: "penguin"
  },
  kamrfz: {
    group: "卡",
    sort: "卡西米尔",
    reallyGroup: "kazimierz",
    logo: "kazimierz"
  },
  gemrfz: {
    group: "哥",
    sort: "哥伦比亚",
    reallyGroup: "columbia",
    logo: "columbia"
  },
  longmrfz: {
    group: "龙",
    sort: "炎国-龙门",
    reallyGroup: "lgd",
    logo: "lgd"
  },
  weimrfz: {
    group: "维",
    sort: "维多利亚",
    reallyGroup: "victoria",
    logo: "victoria"
  },
  lamrfz: {
    group: "拉",
    sort: "拉特兰",
    reallyGroup: "laterano",
    logo: "laterano"
  },
  shimrfz: {
    group: "使",
    sort: "使徒",
    reallyGroup: "followers",
    logo: "followers"
  },
  wumrfz: {
    group: "乌",
    sort: "乌萨斯",
    reallyGroup: "ursus",
    logo: "ursus"
  },
  samrfz: {
    group: "萨",
    sort: "萨尔贡",
    reallyGroup: "sargon",
    logo: "sargon"
  },
  othermrfz: {
    group: "联",
    sort: "联动",
    reallyGroup: "rainbow",
    logo: "rainbow"
  },
  yanmrfz: {
    group: "炎",
    sort: "炎国",
    reallyGroup: "yan",
    logo: "yan"
  },
  limrfz: {
    group: "鲤",
    sort: "炎-龙门-鲤氏侦探事务所",
    reallyGroup: "lee",
    logo: "lee"
  },
  ximrfz: {
    group: "汐",
    sort: "汐斯塔",
    reallyGroup: "siesta",
    logo: "siesta"
  },
  hongmrfz: {
    group: "红",
    sort: "卡西米尔-红松骑士团",
    reallyGroup: "pinus",
    logo: "pinus"
  },
  dongmrfz: {
    group: "东",
    sort: "东国",
    reallyGroup: "higashi",
    logo: "higashi"
  },
  lymrfz: {
    group: "茵",
    sort: "哥伦比亚-莱茵生命",
    reallyGroup: "rhine",
    logo: "rhine"
  },
  shenmrfz: {
    group: "深",
    sort: "深池",
    reallyGroup: "tara",
    logo: "tara"
  },
  //前文明在明日方舟里没有对应势力，不配真实势力与图标（角色卡回退为显示势力文字）
  qianmrfz: {
    group: "前",
    sort: "前文明"
  },
  mimrfz: {
    group: "诺",
    sort: "米诺斯",
    reallyGroup: "minos",
    logo: "minos"
  },
  samimrfz: {
    group: "米",
    sort: "萨米",
    reallyGroup: "sami",
    logo: "sami"
  },
  //同上：整合运动在 image/camplogo/arknight 里没有对应图标
  zhmrfz: {
    group: "整",
    sort: "整合运动"
  },
  leimrfz: {
    group: "雷",
    sort: "雷姆必拓",
    reallyGroup: "rim",
    logo: "rim"
  },
  bomrfz: {
    group: "玻",
    sort: "玻利瓦尔",
    reallyGroup: "bolivar",
    logo: "bolivar"
  },
  //同上：卡兹戴尔相关（军事委员会 / 卡兹戴尔）没有独立图标，巴别塔另有 bamrfz
  junmrfz: {
    group: "军",
    sort: "卡兹戴尔-军事委员会"
  },
  kaizidaiermrfz: {
    group: "卡",
    sort: "卡兹戴尔"
  },
  a_groupmrfz: {
    group: "阿",
    sort: "阿戈尔",
    reallyGroup: "abyssal",
    logo: "abyssal"
  }
}, C = (a, r, o) => (o ? t[o] ?? Object.values(t).find((e) => e.reallyGroup === o || e.logo === o) : void 0) ?? t[a] ?? Object.values(t).find((e) => !!e.reallyGroup && e.reallyGroup === r), d = {
  xunlumrfz: function(a) {
    return "锁定技，摸牌阶段，你改为随机摸<span class=thundertext>" + a.storage.xunlumrfz_draw + "</span>至6张牌；准备阶段，你将本回合出牌阶段使用【杀】的基数随机改为<span class=firetext>" + a.storage.xunlumrfz_sha + "</span>至5次；你的手牌上限随机改为<span class=greentext>" + a.storage.xunlumrfz_h + "</span>至8张。当你造成伤害时，你可以令一个有颜色的数字+1。（有颜色的数字的最大值至多为4，且本技能中的随机生成的随机数均符合正态分布）";
  },
  yiyinmrfz: function(a) {
    return "①蓄力技（" + a.countMark("charge") + "/3），出牌阶段，你可以弃置一张带有伤害类标签的牌，然后增加一点蓄力值。②当你使用【杀】的时，你可以消耗一点蓄力值并令此【杀】的伤害基数+1。";
  },
  amy_qingyanmrfz: function(a) {
    for (var r = "①锁定技，", o = "。②出牌阶段结束时，你可以删除【青焱①】中[]、{}或（）的内容直到本轮结束，然后令一名其他角色获得你删除的内容的效果直到其回合结束。", e = "", _ = [a.storage.amy_qingyanmrfz_damage, a.storage.amy_qingyanmrfz_time, a.storage.amy_qingyanmrfz_direct], l = [
      '<span style="text-decoration:line-through">{你每回合使用的第一张【杀】的伤害基数+1},</span>',
      '<span style="text-decoration:line-through">[你使用【杀】的次数+1],</span>',
      '<span style="text-decoration:line-through">(你使用的【杀】需要两张【闪】才可抵消),</span>'
    ], m = ["{你每回合使用的第一张【杀】的伤害基数+1},", "[你使用【杀】的次数+1],", "(你使用的【杀】需要两张【闪】才可抵消),"], h = 0; h < _.length; h++)
      _[h] ? e = e + l[h] : e = e + m[h];
    return r + e + o;
  },
  tanxianmrfz: function(a) {
    let { draw: r, sha: o, attack: e } = a.storage.tanxianmrfz, _ = `锁定技。<br>①你的额定摸牌数为#r${r}#;出牌阶段【杀】的使用次数+#r${o}#;你的基础攻击范围为#r${e}#;<br>②你的回合结束时，你令其中最大的数字-1，然后须重新分配此技能所有红色的数字。`;
    return p.colorize(_);
  },
  yirenmrfz: function(a) {
    return "蓄力技（<span class=thundertext>" + (a.countMark("charge") != null ? a.countMark("charge") : 0) + "</span>/∞）。①锁定技，回合结束时，你增加X点蓄力值。（X=本回合出牌阶段剩余使用【杀】的次数）②出牌阶段，你可以消耗[<span class=thundertext> " + (a.storage.yirenmrfz_use != null ? Math.min(a.storage.yirenmrfz_use, 5) : 1) + " </span>]点蓄力值，弃置两张手牌并选择至多两名其他角色，视为你对其各使用一张【杀】（目标必须合法且不计入次数限制）且其下个回合使用【杀】的次数-1，然后令[ ]中的数字+1（至多为5）。";
  }
}, u = {
  林登万: ["char_4102_threye", "char_4121_zuole", "char_4064_mlynar", "char_332_archet", "char_4009_irene", "char_4055_bgsnow", "char_180_amgoat", "char_172_svrash", "char_206_gnosis", "char_4042_lumen", "char_4065_judge", "char_311_mudrok", "char_377_gdglow", "char_113_cqbw", "char_263_skadi", "char_1028_texas2", "char_003_kalts", "char_264_f12yin", "char_474_glady", "char_010_chen", "char_136_hsguma", "char_426_billro", "char_250_phatom", "char_213_mostma", "char_2013_cerber", "char_300_phenxi", "char_293_thorns", "char_188_helage", "char_400_weedy", "char_416_zumama", "char_456_ash", "char_472_pasngr", "char_2014_nian", "char_2023_ling", "char_222_bpipe", "char_479_sleach", "char_322_lmlee", "char_225_haak", "char_340_shwaz", "char_2024_chyue", "char_291_aglina", "char_4039_horn", "char_2015_dusk", "char_420_flamtl", "char_103_angel", "char_430_fartth", "char_391_rosmon", "char_1013_chen2", "char_437_mizuki", "char_1023_ghost2", "char_4082_qiubai", "char_4072_ironmn", "char_112_siege", "char_427_vigil", "char_1026_gvial2", "char_350_surtr", "char_4080_lin", "char_1029_yato2", "char_4087_ines", "char_4046_ebnhlz", "char_134_ifrit", "char_147_shining", "char_248_mgllan", "char_485_pallas", "char_423_blemsh"],
  圣晴天空: ["char_4009_irene", "char_4055_bgsnow", "char_180_amgoat", "char_172_svrash", "char_206_gnosis", "char_4042_lumen", "char_4065_judge", "char_311_mudrok", "char_377_gdglow", "char_113_cqbw", "char_263_skadi", "char_1028_texas2", "char_003_kalts", "char_264_f12yin", "char_474_glady", "char_010_chen", "char_136_hsguma", "char_426_billro", "char_250_phatom", "char_213_mostma", "char_2013_cerber", "char_300_phenxi", "char_293_thorns", "char_188_helage", "char_400_weedy", "char_416_zumama", "char_456_ash", "char_472_pasngr", "char_2014_nian", "char_2023_ling", "char_222_bpipe", "char_479_sleach", "char_322_lmlee", "char_225_haak", "char_340_shwaz", "char_2024_chyue", "char_291_aglina", "char_4039_horn", "char_2015_dusk", "char_420_flamtl", "char_103_angel", "char_430_fartth", "char_391_rosmon", "char_1013_chen2", "char_437_mizuki", "char_1023_ghost2", "char_4082_qiubai", "char_4072_ironmn", "char_112_siege", "char_427_vigil", "char_1026_gvial2", "char_350_surtr", "char_4080_lin", "char_1029_yato2", "char_4087_ines", "char_4046_ebnhlz", "char_134_ifrit", "char_147_shining", "char_248_mgllan", "char_485_pallas", "char_423_blemsh"],
  今天整点什么: ["char_4102_threye", "char_4121_zuole", "char_332_archet"],
  落尘星河: ["qiaojiakelifumrfz", "char_4064_mlynar"]
};
let s = {};
for (let a in u) {
  let r = u[a];
  Array.isArray(r) ? r.forEach((o) => {
    s[o] ??= [], s[o].add(a);
  }) : (s[r] ??= [], s[r].add(a));
}
const z = {
  ...s
};
class b {
  /**
   * 设计者
   * @type {Record<string, string[]>}
   */
  designer = z;
  /**
   * 初始化
   * 旧式武将包已迁移至新式体系（src/packs/character/），此处不再加载旧式包，
   * 仅保留翻译初始化、init 钩子上下文与统一势力配置。
   */
  async init() {
    this.initTranslate(), f("init", 0, []), g({
      priority: 401,
      name: "unityGroup_add",
      obj: {
        name: "unityGroup",
        options: {
          name: "统一势力",
          intro: "开启后本扩展所有武将将统一势力。",
          init: !0
        }
      }
    }), g({
      priority: 997,
      name: "whichWayNumberOfExtChars_add",
      obj: {
        name: "numberOfExtChars",
        options: {
          // name: `已实装干员数:${window.whichWaySave.allCharacters.length}`,
          get name() {
            return `已实装干员数:${window.whichWaySave.allCharacters.length}`;
          },
          clear: !0
        }
      }
    });
  }
  /**
   * 初始化翻译
   * 角色/技能/称号/介绍翻译已迁移至新式体系（src/packs/character/*mrfz/index.ts），
   * 此处仅保留新式体系未覆盖的内容：
   *   - lib.dynamicTranslate：动态翻译函数
   *   - 势力分组翻译（groupData）
   */
  initTranslate() {
    c.dynamicTranslate = d;
    for (let r in t)
      c.translate[r + "_group"] = t[r].sort;
  }
  /**
   * 获取角色设计者
   * @param {string | WhichWayCharacter } char - 角色名
   * @param {boolean} [igDefault=false] - 是否忽略默认设计者
   * @param {boolean} [fromStorage=false] - 是否从charDes中获取
   * @returns {string[]} 角色设计者
   */
  getDesigner(r, o = !1, e = !1) {
    if (i.is.object(r) && !r?.whichWay || typeof r == "string" && !window.whichWaySave.hasChar(r))
      return ["佚名"];
    if (typeof r == "string") {
      if (Object.keys(n.designer).includes(r)) return n.designer[r];
    } else if (i.is.object(r)) {
      const _ = r.whichWay;
      if (_.designer && _.designer.length > 0 && !e) return Array.isArray(_.designer) ? _.designer : [_.designer];
      if (e && _.charId) {
        const l = n.designer[_.charId];
        if (l?.length) return l;
      }
    }
    return o ? ["佚名"] : ["林登万"];
  }
  /**
   * 获取角色阵营
   * @param {string} name - 角色名
   * @returns {string | undefined} 角色阵营
   */
  getCamp(r) {
    let o = i.character(r);
    return o.whichWay?.arknight?.camp || o.group;
  }
  /**
   * 获取角色使用的LLM
   * @param {string} name - 角色名
   * @returns {LLM_Names |  void} LLM名称
   */
  getLLM(r) {
    return i.character(r).llm;
  }
}
const n = new b(), { getDesigner: w, getCamp: G, designer: k, getLLM: v } = n;
await n.init();
y({
  name: "whichWayCharacterPack_dev",
  fn: () => {
    window.whichWayCharacterPack = n;
  }
});
window.whichWay.register("characterPack", n);
const q = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  designer: k,
  getCamp: G,
  getDesigner: w,
  getLLM: v
}, Symbol.toStringTag, { value: "Module" }));
export {
  t as a,
  G as b,
  C as c,
  k as d,
  v as e,
  w as g,
  q as i
};
