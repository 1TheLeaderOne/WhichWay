import { lib as f, get as y } from "noname";
import { whichWayUtil as b } from "./utill.js";
import { p as d, b as $ } from "./achievement-data-shared.js";
import { registerHookContextAt as v, onConfig as m, onSetDev as x } from "./hooks.js";
class h {
  constructor() {
    this._generateHooks();
  }
  _autoId = 0;
  _execute = {};
  // ===== 钩子分组定义 =====
  static _STRING_HOOKS = ["translate", "characterIntro", "characterTitle"];
  static _ARRAY_HOOKS = ["characterReplace"];
  static _OBJECT_HOOKS = ["character", "skill"];
  static _FUNCTION_HOOKS = ["dynamicTranslate"];
  /**
   * 卡牌专用钩子（不进 pendingRun，由 card 组装器统一收集后构造 mrfzcard 包
   * 再 game.import("card") 注册给引擎）。
   *
   * - card：卡牌定义（key=卡牌id, value=卡牌对象）
   * - cardSkill：卡牌相关技能（key=技能id, value=技能对象）
   * - cardTranslate：卡牌相关翻译（key=翻译键, value=字符串）
   *
   * 与 character/skill/translate 钩子分开，避免与干员的 skill/translate 混入同一
   * lib.skill/lib.translate 命名空间（loadCard 处理 card 包时会重复落库并刷
   * duplicated 警告）。
   */
  static _CARD_HOOKS = ["card", "cardSkill", "cardTranslate"];
  _hooks = {};
  getHooks(r) {
    return this._hooks[r] || [];
  }
  // ===== 台词钩子（line） =====
  /**
   * 为配音添加台词。
   *
   * 引擎的约定是「在 `lib.translate` 里以 `#音频地址` 为键存台词」（见 `docs/audio-guide.md`
   * 的「台词配对」一节）；技能音频的地址就是技能名，所以 `audio: 2` 的技能对应
   * `#技能名1`、`#技能名2` 两个键，`audio: true` 对应 `#技能名`。
   *
   * ⚠️ 这只在音频地址仍是**默认路径** `skill/` 时成立。本项目音频模块的 `applySkillAudio`
   * 会把扩展技能的 `audio` 改写成 `ext:WhichWay/audio/{语言}:{N}`，届时引擎查询的键变成
   * `#ext:WhichWay/audio/{语言}/{技能名}{序号}` —— 那种地址上的台词由 `mirrorSkillLines`
   * 从这里的 `#技能名N` 自动镜像过去，所以**台词仍然照常按技能名写**，不要手写 `ext:` 键。
   *
   * 本钩子因此是 `translate()` 的语法糖：把「技能名」拼上 `#` 后交给 translate 队列，
   * 从而与普通翻译共用同一套流程——缓冲进 `pendingRun`、由 `onBeforeInit` 统一落库、
   * 重复键报错、`colorize` 预处理。
   *
   * 两种调用形态（`autoPrefix` 缺省均为 `true`）：
   * - `line(技能名, 台词, autoPrefix?)`：为单个技能加台词
   * - `line({ 技能名: 台词, ... }, autoPrefix?)`：批量加台词
   *
   * `autoPrefix` 为 `true` 时自动补 `#`：`line("lanshimrfz", "……")` 落库为
   * `lib.translate["#lanshimrfz"]`。为 `false` 时第一个参数原样当作键，便于自行书写
   * 带编号或带音频路径的键（如 `"#lanshimrfz1"`、`"#ext:WhichWay/audio/skill/xxx"`）。
   * 传入的键已带 `#` 时不会重复补齐。
   */
  line = (r, e, t) => {
    const a = (o, c, n) => {
      if (typeof o != "string" || !o)
        throw new Error(`[line] Skill name must be a non-empty string, got ${typeof o == "string" ? JSON.stringify(o) : typeof o}`);
      if (typeof c != "string")
        throw new Error(`[line] Line for skill "${o}" must be string, got ${typeof c}`);
      const s = n && !o.startsWith("#") ? `#${o}` : o;
      this._assertLineUnique(s), this.translate(s, c);
    };
    if (typeof r == "object" && r !== null && !Array.isArray(r)) {
      if (e !== void 0 && typeof e != "boolean")
        throw new Error(`[line] Second argument of batch form must be boolean (autoPrefix), got ${typeof e}`);
      const o = e ?? !0;
      for (const c in r)
        Object.prototype.hasOwnProperty.call(r, c) && a(c, r[c], o);
      return;
    }
    if (typeof r == "string") {
      if (typeof e != "string")
        throw new Error(`[line] Line for skill "${r}" must be string, got ${typeof e}`);
      a(r, e, t ?? !0);
      return;
    }
    throw new Error(`[line] Invalid invocation. Expected:
  line("skill", "台词", autoPrefix?)
  line({ skill1: "台词1", skill2: "台词2" }, autoPrefix?)`);
  };
  /**
   * 台词的重复校验：与 `_runHooks` 的「禁止覆盖已有属性」保持同一口径，
   * 但提前到注册时抛出，避免错误堆栈指向 pendingRun 的落库现场。
   */
  _assertLineUnique(r) {
    if ((this._hooks.translate ?? []).some((t) => t.key === r) || //@ts-ignore lib.translate 为引擎字典，索引签名未覆盖任意字符串键
    f.translate?.[r] !== void 0)
      throw new Error(
        `[line] Duplicate line key "${r}". 同一配音地址只能有一条台词；若同一技能要配多条，请用带编号的键，如 line({ ${r.replace(/^#/, "")}1: "…", ${r.replace(/^#/, "")}2: "…" })。`
      );
  }
  // ===== 干员一键注册（语法糖） =====
  /**
   * 干员注册语法糖：一次调用补齐「武将本体 + 名字翻译 + 名字前缀 + 称号 + 介绍 + 技能 + 技能名 + 技能描述 + 动态翻译 + 台词」，
   * 所有以 `name` 为键的项都由第一个参数提供，不用再手写一遍。
   *
   * ⚠️ 它只做**转发**：每一项都仍然调用原有的 `character()` / `translate()` / `characterTitle()` /
   * `characterIntro()` / `skill()` / `dynamicTranslate()` / `line()`，因此缓冲进 `pendingRun`、
   * `onBeforeInit` 统一落库、`translate` 的 `colorize` 预处理、重复键拦截等行为与手写完全一致，
   * 后续要统一调整注册流程只需改原 API。
   *
   * 必填：`character` / `characterTranslate` / `title` / `intro` / `skillInfo`；
   * 可选：`translate` / `characterNamePrefix` / `skill` / `dieLine`。
   *
   * `title` 会自动套 `whichWayUtil.colorize()`，直接写 `#r称号#` 即可。
   *
   * @example
   * register("char_2027_wang", {
   * 	character: { sex: "male", group: "suimrfz", hp: 4, pack: "legendSJZX", skills: ["qushimrfz"] },
   * 	characterTranslate: "望",
   * 	characterNamePrefix: "炎国",
   * 	title: "#b胜天半子#", // 自动 colorize 成蓝色
   * 	intro: "望，曾担任炎国军事顾问……",
   * 	dieLine: "落子无悔。", // 可选：→ lib.translate["#char_2027_wang:die"]
   * 	skillInfo: {
   * 		qushimrfz: {
   * 			skillName: "取势", // → lib.translate["qushimrfz"]
   * 			info: "锁定技，……",
   * 			skill: { trigger: { player: "useCardBegin" }, async content(event, trigger, player) {} },
   * 			line: ["劲发江潮落，气收秋毫平。"],
   * 		},
   * 	},
   * });
   * // ⇒ character("char_2027_wang", …) / translate("char_2027_wang", "望")
   * //   translate("char_2027_wang_prefix", "炎国") / characterTitle(…) / characterIntro(…)
   * //   skill("qushimrfz", …) / translate("qushimrfz", "取势") / translate("qushimrfz_info", …)
   * //   translate("#qushimrfz1", …)
   */
  register = (r, e) => {
    if (typeof r != "string" || !r)
      throw new Error(`[register] name 必须是非空字符串，收到 ${typeof r == "string" ? JSON.stringify(r) : typeof r}`);
    if (!e || typeof e != "object" || Array.isArray(e))
      throw new Error(`[register] "${r}" 的第二个参数必须是对象`);
    const t = e, a = ["character", "translate", "characterTranslate", "characterNamePrefix", "title", "intro", "dieLine", "skill", "skillInfo"];
    for (const s of Object.keys(t))
      if (!a.includes(s))
        throw new Error(`[register] "${r}" 的 params 里有未知字段 "${s}"，可用字段：${a.join(", ")}`);
    const c = ["character", "characterTranslate", "title", "intro", "skillInfo"].filter((s) => t[s] === void 0);
    if (c.length)
      throw new Error(`[register] "${r}" 缺少必填字段：${c.join(", ")}`);
    if (typeof e.skillInfo != "object" || e.skillInfo === null || Array.isArray(e.skillInfo))
      throw new Error(`[register] "${r}" 的 skillInfo 必须是对象：Record<技能名, { skillName, info, skill, dyncTrans?, line? }>`);
    const n = e.dieLine === void 0 ? void 0 : this.dieLineEntries(r, e.dieLine);
    this.character(r, e.character), this.translate(r, e.characterTranslate), e.characterNamePrefix !== void 0 && this.translate(`${r}_prefix`, e.characterNamePrefix), this.characterTitle(r, b.colorize(e.title)), this.characterIntro(r, e.intro), e.translate !== void 0 && this.translate(e.translate), e.skill !== void 0 && this.skill(e.skill);
    for (const s of Object.keys(e.skillInfo)) {
      const l = e.skillInfo[s];
      if (!l || typeof l != "object")
        throw new Error(`[register] "${r}" 的 skillInfo["${s}"] 必须是对象`);
      if (this.skill({ [s]: l.skill }), this.translate(s, l.skillName), this.translate(`${s}_info`, l.info), l.dyncTrans !== void 0 && this.dynamicTranslate(s, l.dyncTrans), l.line !== void 0) {
        if (!Array.isArray(l.line))
          throw new Error(`[register] "${r}" 的 skillInfo["${s}"].line 必须是 string[]`);
        if (l.line.length) {
          const p = {};
          l.line.forEach((k, z) => {
            p[`${s}${z + 1}`] = k;
          }), this.line(p);
        }
      }
    }
    n && Object.keys(n).length && this.line(n);
  };
  /**
   * 把 `register()` 的 `dieLine` 规整成 `line()` 需要的 `{ 键: 台词 }`。
   *
   * - 字符串：`#{武将名}:die`（单条，对应 `dieAudios` 展平后的第 1 条）；
   * - 数组：`#{武将名}{i + 1}:die`，与 `dieAudios` 展平后的顺序一一对应。
   *
   * @param name 武将注册名
   * @param dieLine 作者写的阵亡台词
   * @returns 交给 `line()` 的键值对（未做 `#` 前缀，由 `line()` 统一补）
   */
  dieLineEntries(r, e) {
    if (typeof e == "string") {
      if (!e) throw new Error(`[register] "${r}" 的 dieLine 不能是空字符串`);
      return { [`${r}:die`]: e };
    }
    if (!Array.isArray(e))
      throw new Error(`[register] "${r}" 的 dieLine 必须是字符串或字符串数组`);
    const t = {};
    return e.forEach((a, o) => {
      if (typeof a != "string" || !a)
        throw new Error(`[register] "${r}" 的 dieLine 第 ${o + 1} 条必须是非空字符串`);
      t[`${r}${o + 1}:die`] = a;
    }), t;
  }
  // ===== 新增：注册 execute 预处理函数 =====
  /**
   * 为指定 hook 注册预处理函数
   * @param hookName 钩子名称（如 "translate"）
   * @param executeFn 预处理函数，接收 (obj, key, hookName)，返回处理后的值
   */
  registerExecute = (r, e) => {
    if (!this._hooks[r]) {
      const t = Object.keys(this._hooks).join(", ");
      throw new Error(
        `[WhichWayPackHooks] Cannot register execute for unknown hook: "${r}". Available hooks: ${t || "none (call _generateHooks first)"}`
      );
    }
    if (typeof e != "function")
      throw new Error(
        `[WhichWayPackHooks] executeFn must be a function for hook "${r}", got ${typeof e}`
      );
    this._execute[r].push(e);
  };
  _generateHooks() {
    this._hooks = {}, this._execute = {};
    for (const r of h._STRING_HOOKS)
      this._hooks[r] = [], this._execute[r] = [], this[r] = ((...e) => {
        this._registerTypedHook(r, e, "string");
      }), this.pendingRun.push(() => this._runHooks(r));
    for (const r of h._ARRAY_HOOKS)
      this._hooks[r] = [], this._execute[r] = [], this[r] = ((...e) => {
        this._registerTypedHook(r, e, "array");
      }), this.pendingRun.push(() => this._runHooks(r));
    for (const r of h._OBJECT_HOOKS)
      this._hooks[r] = [], this._execute[r] = [], this[r] = ((...e) => {
        this._registerTypedHook(r, e, "object");
      }), this.pendingRun.push(() => this._runHooks(r));
    for (const r of h._FUNCTION_HOOKS)
      this._hooks[r] = [], this._execute[r] = [], this[r] = ((...e) => {
        this._registerTypedHook(r, e, "function");
      }), this.pendingRun.push(() => this._runHooks(r));
    for (const r of h._CARD_HOOKS) {
      this._hooks[r] = [], this._execute[r] = [];
      const e = r === "cardTranslate" ? "string" : "object";
      this[r] = ((...t) => {
        this._registerTypedHook(r, t, e);
      });
    }
  }
  // ========== 统一类型注册入口 ==========
  _registerTypedHook(r, e, t) {
    if (e.length === 1 && typeof e[0] == "object" && e[0] !== null && !Array.isArray(e[0])) {
      for (const o in e[0])
        Object.prototype.hasOwnProperty.call(e[0], o) && this._validateAndRegister(r, o, e[0][o], t);
      return;
    }
    if (e.length === 2 && typeof e[0] == "string") {
      this._validateAndRegister(r, e[0], e[1], t);
      return;
    }
    const a = {
      string: `  ${r}("key", "value")
  ${r}({ key1: "value1", key2: "value2" })`,
      array: `  ${r}("key", ["item1", "item2"])
  ${r}({ key1: ["a"], key2: ["b", "c"] })`,
      object: `  ${r}("key", { prop: value })
  ${r}({ key1: { ... }, key2: { ... } })`,
      function: `  ${r}("key", (player) => "text")
  ${r}({ key1: (p) => "a", key2: (p) => "b" })`
    };
    throw new Error(
      `[${r}] Invalid invocation. Expected:
${a[t]}`
    );
  }
  // ========== 类型校验与注册 ==========
  _validateAndRegister(r, e, t, a) {
    switch (a) {
      case "string":
        if (typeof t != "string")
          throw new Error(
            `[${r}] Value for key "${e}" must be string, got ${typeof t}`
          );
        break;
      case "array":
        if (!Array.isArray(t))
          throw new Error(
            `[${r}] Value for key "${e}" must be Array, got ${typeof t}`
          );
        break;
      case "object":
        if (typeof t != "object" || t === null || Array.isArray(t))
          throw new Error(
            `[${r}] Value for key "${e}" must be plain object, got ${typeof t}`
          );
        break;
      case "function":
        if (typeof t != "function")
          throw new Error(
            `[${r}] Value for key "${e}" must be function, got ${typeof t}`
          );
        break;
    }
    this._hooks[r].push({
      key: e,
      obj: t
    });
  }
  // ========== 运行钩子 ==========
  async _runHooks(r, e = []) {
    const t = this._hooks[r];
    if (t?.length)
      for (const a of t) {
        const { key: o, obj: c } = a;
        if (f[r]?.[o] !== void 0)
          throw new Error(
            `[WhichWayPackHooks] Duplicate hook key "${String(o)}" in "${r}". lib.${r}["${String(o)}"] already exists and cannot be overwritten.`
          );
        try {
          let n = c;
          if (this._execute[r] && this._execute[r].length > 0)
            for (const s of this._execute[r]) {
              const l = s(n, o, r);
              l !== void 0 && (n = l);
            }
          f[r][o] = n;
        } catch (n) {
          throw console.error(`[WhichWayPackHooks] Error setting hook "${String(o)}" (${r}):`, n), n;
        }
      }
  }
  pendingRun = [];
  // ===== 台词钩子声明 =====
  //`line` 有真实实现（见上方 public line），这里不能用 declare 重声明，否则
  //TypeScript 会报「标识符重复」；两种调用形态的类型由该属性的参数类型（联合类型）覆盖。
}
const G = new h(), {
  skill: K,
  character: D,
  translate: M,
  characterIntro: P,
  characterTitle: L,
  characterReplace: U,
  dynamicTranslate: V,
  card: J,
  cardSkill: B,
  cardTranslate: X,
  line: Y,
  register: F,
  pendingRun: Q,
  registerExecute: Z
} = G, E = {
  lose120mrfz: {
    name: "千锤百炼的棋手",
    image: "ext:WhichWay/image/gloryroad/lose120_mrfz.png",
    condition: "在身份局以任意身份累计失败120场",
    char: !1,
    order: 3,
    check(i) {
      return d("lose") >= 120;
    }
  },
  win100mrfz: {
    name: "百日的思索与决策",
    image: "ext:WhichWay/image/gloryroad/win100_mrfz.png",
    condition: "在身份局以任意身份累计获得100场胜利",
    char: !1,
    order: 4,
    check(i) {
      return d("win") >= 100;
    }
  }
}, g = {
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
}, N = (i, r, e) => (e ? g[e] ?? Object.values(g).find((t) => t.reallyGroup === e || t.logo === e) : void 0) ?? g[i] ?? Object.values(g).find((t) => !!t.reallyGroup && t.reallyGroup === r), j = {
  xunlumrfz: function(i) {
    return "锁定技，摸牌阶段，你改为随机摸<span class=thundertext>" + i.storage.xunlumrfz_draw + "</span>至6张牌；准备阶段，你将本回合出牌阶段使用【杀】的基数随机改为<span class=firetext>" + i.storage.xunlumrfz_sha + "</span>至5次；你的手牌上限随机改为<span class=greentext>" + i.storage.xunlumrfz_h + "</span>至8张。当你造成伤害时，你可以令一个有颜色的数字+1。（有颜色的数字的最大值至多为4，且本技能中的随机生成的随机数均符合正态分布）";
  },
  yiyinmrfz: function(i) {
    return "①蓄力技（" + i.countMark("charge") + "/3），出牌阶段，你可以弃置一张带有伤害类标签的牌，然后增加一点蓄力值。②当你使用【杀】的时，你可以消耗一点蓄力值并令此【杀】的伤害基数+1。";
  },
  amy_qingyanmrfz: function(i) {
    for (var r = "①锁定技，", e = "。②出牌阶段结束时，你可以删除【青焱①】中[]、{}或（）的内容直到本轮结束，然后令一名其他角色获得你删除的内容的效果直到其回合结束。", t = "", a = [i.storage.amy_qingyanmrfz_damage, i.storage.amy_qingyanmrfz_time, i.storage.amy_qingyanmrfz_direct], o = [
      '<span style="text-decoration:line-through">{你每回合使用的第一张【杀】的伤害基数+1},</span>',
      '<span style="text-decoration:line-through">[你使用【杀】的次数+1],</span>',
      '<span style="text-decoration:line-through">(你使用的【杀】需要两张【闪】才可抵消),</span>'
    ], c = ["{你每回合使用的第一张【杀】的伤害基数+1},", "[你使用【杀】的次数+1],", "(你使用的【杀】需要两张【闪】才可抵消),"], n = 0; n < a.length; n++)
      a[n] ? t = t + o[n] : t = t + c[n];
    return r + t + e;
  },
  tanxianmrfz: function(i) {
    let { draw: r, sha: e, attack: t } = i.storage.tanxianmrfz, a = `锁定技。<br>①你的额定摸牌数为#r${r}#;出牌阶段【杀】的使用次数+#r${e}#;你的基础攻击范围为#r${t}#;<br>②你的回合结束时，你令其中最大的数字-1，然后须重新分配此技能所有红色的数字。`;
    return b.colorize(a);
  },
  yirenmrfz: function(i) {
    return "蓄力技（<span class=thundertext>" + (i.countMark("charge") != null ? i.countMark("charge") : 0) + "</span>/∞）。①锁定技，回合结束时，你增加X点蓄力值。（X=本回合出牌阶段剩余使用【杀】的次数）②出牌阶段，你可以消耗[<span class=thundertext> " + (i.storage.yirenmrfz_use != null ? Math.min(i.storage.yirenmrfz_use, 5) : 1) + " </span>]点蓄力值，弃置两张手牌并选择至多两名其他角色，视为你对其各使用一张【杀】（目标必须合法且不计入次数限制）且其下个回合使用【杀】的次数-1，然后令[ ]中的数字+1（至多为5）。";
  }
}, w = {
  林登万: ["char_4102_threye", "char_4121_zuole", "char_4064_mlynar", "char_332_archet", "char_4009_irene", "char_4055_bgsnow", "char_180_amgoat", "char_172_svrash", "char_206_gnosis", "char_4042_lumen", "char_4065_judge", "char_311_mudrok", "char_377_gdglow", "char_113_cqbw", "char_263_skadi", "char_1028_texas2", "char_003_kalts", "char_264_f12yin", "char_474_glady", "char_010_chen", "char_136_hsguma", "char_426_billro", "char_250_phatom", "char_213_mostma", "char_2013_cerber", "char_300_phenxi", "char_293_thorns", "char_188_helage", "char_400_weedy", "char_416_zumama", "char_456_ash", "char_472_pasngr", "char_2014_nian", "char_2023_ling", "char_222_bpipe", "char_479_sleach", "char_322_lmlee", "char_225_haak", "char_340_shwaz", "char_2024_chyue", "char_291_aglina", "char_4039_horn", "char_2015_dusk", "char_420_flamtl", "char_103_angel", "char_430_fartth", "char_391_rosmon", "char_1013_chen2", "char_437_mizuki", "char_1023_ghost2", "char_4082_qiubai", "char_4072_ironmn", "char_112_siege", "char_427_vigil", "char_1026_gvial2", "char_350_surtr", "char_4080_lin", "char_1029_yato2", "char_4087_ines", "char_4046_ebnhlz", "char_134_ifrit", "char_147_shining", "char_248_mgllan", "char_485_pallas", "char_423_blemsh"],
  圣晴天空: ["char_4009_irene", "char_4055_bgsnow", "char_180_amgoat", "char_172_svrash", "char_206_gnosis", "char_4042_lumen", "char_4065_judge", "char_311_mudrok", "char_377_gdglow", "char_113_cqbw", "char_263_skadi", "char_1028_texas2", "char_003_kalts", "char_264_f12yin", "char_474_glady", "char_010_chen", "char_136_hsguma", "char_426_billro", "char_250_phatom", "char_213_mostma", "char_2013_cerber", "char_300_phenxi", "char_293_thorns", "char_188_helage", "char_400_weedy", "char_416_zumama", "char_456_ash", "char_472_pasngr", "char_2014_nian", "char_2023_ling", "char_222_bpipe", "char_479_sleach", "char_322_lmlee", "char_225_haak", "char_340_shwaz", "char_2024_chyue", "char_291_aglina", "char_4039_horn", "char_2015_dusk", "char_420_flamtl", "char_103_angel", "char_430_fartth", "char_391_rosmon", "char_1013_chen2", "char_437_mizuki", "char_1023_ghost2", "char_4082_qiubai", "char_4072_ironmn", "char_112_siege", "char_427_vigil", "char_1026_gvial2", "char_350_surtr", "char_4080_lin", "char_1029_yato2", "char_4087_ines", "char_4046_ebnhlz", "char_134_ifrit", "char_147_shining", "char_248_mgllan", "char_485_pallas", "char_423_blemsh"],
  今天整点什么: ["char_4102_threye", "char_4121_zuole", "char_332_archet"],
  落尘星河: ["qiaojiakelifumrfz", "char_4064_mlynar"]
};
let u = {};
for (let i in w) {
  let r = w[i];
  Array.isArray(r) ? r.forEach((e) => {
    u[e] ??= [], u[e].add(i);
  }) : (u[r] ??= [], u[r].add(i));
}
const T = {
  ...u
};
class O {
  /**
   * 设计者
   * @type {Record<string, string[]>}
   */
  designer = T;
  /**
   * 初始化
   * 旧式武将包已迁移至新式体系（src/packs/character/），此处不再加载旧式包，
   * 仅保留翻译初始化、init 钩子上下文与统一势力配置。
   */
  async init() {
    this.initTranslate();
    for (const [e, t] of Object.entries(E))
      $({ ...t, id: t.id ?? e });
    v("init", 0, []), m({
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
    }), m({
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
    f.dynamicTranslate = j;
    for (let r in g)
      f.translate[r + "_group"] = g[r].sort;
  }
  /**
   * 获取角色设计者
   * @param {string | WhichWayCharacter } char - 角色名
   * @param {boolean} [igDefault=false] - 是否忽略默认设计者
   * @param {boolean} [fromStorage=false] - 是否从charDes中获取
   * @returns {string[]} 角色设计者
   */
  getDesigner(r, e = !1, t = !1) {
    if (y.is.object(r) && !r?.whichWay || typeof r == "string" && !window.whichWaySave.hasChar(r))
      return ["佚名"];
    if (typeof r == "string") {
      if (Object.keys(_.designer).includes(r)) return _.designer[r];
    } else if (y.is.object(r)) {
      const a = r.whichWay;
      if (a.designer && a.designer.length > 0 && !t) return Array.isArray(a.designer) ? a.designer : [a.designer];
      if (t && a.charId) {
        const o = _.designer[a.charId];
        if (o?.length) return o;
      }
    }
    return e ? ["佚名"] : ["林登万"];
  }
  /**
   * 获取角色阵营
   * @param {string} name - 角色名
   * @returns {string | undefined} 角色阵营
   */
  getCamp(r) {
    let e = y.character(r);
    return e.whichWay?.arknight?.camp || e.group;
  }
  /**
   * 获取角色使用的LLM
   * @param {string} name - 角色名
   * @returns {LLM_Names |  void} LLM名称
   */
  getLLM(r) {
    return y.character(r).llm;
  }
}
const _ = new O(), { getDesigner: A, getCamp: H, designer: S, getLLM: R } = _;
await _.init();
x({
  name: "whichWayCharacterPack_dev",
  fn: () => {
    window.whichWayCharacterPack = _;
  }
});
window.whichWay.register("characterPack", _);
const rr = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  designer: S,
  getCamp: H,
  getDesigner: A,
  getLLM: R
}, Symbol.toStringTag, { value: "Module" }));
export {
  L as a,
  P as b,
  D as c,
  V as d,
  U as e,
  J as f,
  X as g,
  B as h,
  Z as i,
  A as j,
  S as k,
  Y as l,
  g as m,
  G as n,
  H as o,
  Q as p,
  N as q,
  F as r,
  K as s,
  M as t,
  R as u,
  rr as v
};
