import { whichWayFile as d } from "./file.js";
import { onInit as W, onConfig as A, onSetDev as I } from "./hooks.js";
import { get as p } from "noname";
import { whichWayUtil as w } from "./utill.js";
import { w as b } from "./arknight-arkidMigration-shared.js";
import { whichWayToast as m } from "./toast.js";
class _ {
  audio = {
    index: ["001", "002", "003", "004", "005", "006", "007", "008", "009", "010", "011", "012", "013", "014", "017", "018", "019", "020", "021", "022", "023", "024", "025", "026", "027", "028", "029", "030", "031", "032", "033", "034", "036", "037", "038", "042", "043", "044"],
    name: ["任命助理", "交谈1", "交谈2", "交谈3", "晋升后交谈1", "晋升后交谈2", "信赖提升后交谈1", "信赖提升后交谈2", "信赖提升后交谈3", "闲置", "干员报到", "观看作战记录", "精英化晋升1", "精英化晋升2", "编入队伍", "任命队长", "行动出发", "行动开始", "选中干员1", "选中干员2", "部署1", "部署2", "作战中1", "作战中2", "作战中3", "作战中4", "完成高难行动", "3星结束行动", "非3星结束行动", "行动失败", "进驻设施", "戳一下", "信赖触摸", "标题", "新年祝福", "问候", "生日", "周年庆典"]
  };
  character = {
    arknightUID: {},
    whichWayUID: {},
    chineseName: new U()
  };
  group = {
    whichWay: ["yimrfz", "luomrfz", "laimrfz", "xiemrfz", "xumrfz", "bamrfz", "liemrfz", "qimrfz", "kamrfz", "gemrfz", "longmrfz", "weimrfz", "lamrfz", "wumrfz", "samrfz", "othermrfz", "suimrfz", "limrfz", "ximrfz", "hongmrfz", "dongmrfz", "yanmrfz", "lymrfz", "shimrfz", "mimrfz", "leimrfz", "a_groupmrfz", "shenmrfz", "haimrfz", "samimrfz", "bomrfz", "luoElitemrfz"],
    arknight: ["iberia", "rhodes", "leithanien", "karlan", "siracusa", "babel", "abyssal", "penguin", "kazimierz", "columbia", "lgd", "victoria", "laterano", "ursus", "sargon", "rainbow", "sui", "lee", "siesta", "pinus", "higashi", "yan", "rhine", "followers", "minos", "rim", "abyssal", "tara", "egir", "sami", "bolivar", "elite"]
  };
  /**
   * 进行映射
   * @param { string } str - 需要映射的字符串
   * @param { "audio" | "character" | "group"} type - 映射目标,即str是属于哪个模块的
   * @param { string } [subtype] -子类别,不选则自动识别
   * @returns { string | ArksCamps | undefined } 映射后的字符串
   */
  transfer(a, t, i) {
    if (typeof t != "string" || i !== void 0 && typeof i != "string") throw new Error("参数类型错误！");
    if (t === "audio") {
      if (i) {
        const e = i === "index" ? "name" : "index", s = this[t][e], n = this[t][i], h = s.indexOf(a);
        return h !== -1 ? n[h] : void 0;
      }
      return w.bidirectionalLookup(this[t].index, this[t].name, a);
    } else if (t === "group") {
      if (i) {
        const e = i === "whichWay" ? "arknight" : "whichWay", s = this[t][e], n = this[t][i], h = s.indexOf(a);
        return h !== -1 ? n[h] : void 0;
      }
      return w.bidirectionalLookup(this[t].whichWay, this[t].arknight, a);
    } else if (t === "character") {
      const e = this.character;
      return i ? i === "chineseName" ? e.chineseName.get(a) : e[i][a] : e.whichWayUID[a] || e.arknightUID[a] || e.chineseName.get(a);
    }
  }
}
class U {
  arkUID = {};
  whichWayUID = {};
  /**
   * 获取角色UID对应的中文
   * @param { string } value
   *
   * @returns { string | undefined }
   */
  get(a) {
    return this.arkUID[a] || this.whichWayUID[a];
  }
  /**
   * 设置角色UID对应的中文
   * @param {[string, string]} keys - [明日方舟UID, WhichWayUID]
   * @param {string} value - 中文名
   */
  set([a, t], i) {
    const e = this.arkUID[a] || this.arkUID[t] || this.whichWayUID[a] || this.whichWayUID[t];
    e && console.warn(`[WhichWayArkChineseName] 翻译覆盖: 角色 ${a},${t} 已存在中文翻译 ${e}`), this.arkUID[a] = i, this.whichWayUID[t] = i;
  }
}
const v = new _();
class x {
  normal = {
    爱布拉娜: "死芒",
    隐德莱希: "隐德来希",
    奇尔查克: "齐尔查克",
    紫野遥: "遥",
    逻格斯: "逻各斯",
    精逻格斯: "逻各斯",
    行著: "行箸",
    mon3tr: "Mon3tr",
    ASH: "灰烬",
    弗里斯腾: "Friston-3",
    太刀侠火龙S黑角: "火龙S黑角",
    云青萍: "录武官",
    玛露希尔: "玛露西尔",
    Christine: "Miss.Christine"
    // 守望者凯尔希:"凯尔希·思衡托",
  };
  amiya = {
    char_1037_amiya3: "医疗阿米娅",
    char_1001_amiya2: "近卫阿米娅"
  };
  /**
   * 转化
   * @param {string} name 角色名
   * @param {"normal" | "amiya"} [target = "normal"] 目标
   * @returns {string}
   */
  transfer(a, t = "normal") {
    return t ? this[t][a] || a : this.normal[a] || this.amiya[a] || a;
  }
}
const C = new x();
class T {
  /**
   * 初始化
   */
  async init() {
    const a = performance.now();
    try {
      await this.autoUpdate();
    } catch (g) {
      console.warn("[WhichWay] 明日方舟数据自动更新失败，继续使用本地已有数据", g);
    }
    const t = performance.now() - a, i = performance.now();
    await this.loadArknightData();
    const e = performance.now() - i, s = performance.now();
    await this.loadShcema();
    const n = performance.now() - s;
    this.buildVaildArkId();
    const h = t + e + n;
    h > 500 && (console.groupCollapsed(`%c[WhichWay·arknight] init ${h.toFixed(0)}ms`, "color:#e67e22;"), console.log(`  autoUpdate:       ${t.toFixed(0)}ms`), console.log(`  loadArknightData: ${e.toFixed(0)}ms`), console.log(`  loadShcema:       ${n.toFixed(0)}ms`), console.groupEnd()), W({
      name: "arknight_init",
      fn: (g) => {
        for (let r of g)
          for (let o in r.character)
            this.initCharArknight(r.character[o]);
      },
      priority: -1145141919810
    }), A({
      name: "whichWayNumberOfArknigtChars_add",
      fn() {
        return {
          name: "numberOfArknigtChars",
          options: {
            name: `明日方舟干员数:${Object.keys(y.arknightData.charword_table.charDefaultTypeDict).length}`,
            clear: !0
          }
        };
      },
      priority: 998
    });
  }
  /**
   * 加载明日方舟相关数据
   *
   * 两级加载（`json/arknight/` 下的全量数据 character_table ≈7.5MB + charword_table ≈8.1MB，
   * 读盘 + JSON.parse 会长时间占住主线程，是启动耗时的主要来源之一）：
   *
   * 1. **快路径**：`json/cache/arknight.json` 存在、结构版本与扩展版本都匹配、
   *    且本次启动没有重新下载过数据时，直接使用精简缓存（实测约 153KB），
   *    **完全不触碰 json/arknight/ 下的全量文件**。
   * 2. **慢路径**（首次启动 / 扩展版本变化 / 精简缓存结构版本变化 / 本次下载过数据）：
   *    读全量 JSON → 按白名单裁剪（slimArknightData）→ 写回缓存 → 使用裁剪结果。
   *
   * @param {string} [path="json:arknight"] json文件的路径
   */
  async loadArknightData(a = "json:arknight/") {
    if (this.arknightData || (this.arknightData = {}), !this.arknightDataUpdated) {
      const e = await this.readSlimCache();
      if (e) {
        Object.assign(this.arknightData, e);
        return;
      }
    }
    let t;
    try {
      t = await this.readFullArknightData(a);
    } catch (e) {
      console.warn("[WhichWay] 读取明日方舟全量数据失败，尝试重新下载修复", e);
      let s = !1;
      try {
        await this.updateArknigtData() && (w.saveConfig("arknightUpdatePending", !1), t = await this.readFullArknightData(a), s = !0);
      } catch (n) {
        console.warn("[WhichWay] 重新下载明日方舟数据后仍无法读取", n);
      }
      if (!s) {
        const n = await this.readSlimCache();
        if (n) {
          Object.assign(this.arknightData, n);
          return;
        }
        console.error("[WhichWay] 明日方舟数据不可用，将以空数据继续加载", e), Object.assign(this.arknightData, this.slimArknightData({}));
        return;
      }
    }
    const i = this.slimArknightData(t);
    if (Object.assign(this.arknightData, i), delete t.skin_table, this.skinTableIncomplete)
      console.warn("[WhichWay] skin_table 读取失败，本次不写出精简缓存，下次启动重新抽取皮肤语音映射");
    else
      try {
        await d.writeFileAsJson({ schema: this.slimCacheSchema, version: b.ext, data: i }, "json:cache/", "arknight.json");
      } catch (e) {
        console.warn("[WhichWay] 写入明日方舟精简缓存失败（不影响本次运行）", e);
      }
  }
  /** 读取并解析 json/arknight 下的全部全量 JSON（不含运行期跳过的大表，skin_table 单独读） */
  async readFullArknightData(a) {
    this.skinTableIncomplete = !1;
    const { files: t } = await d.getFileTree(a, 0), i = t.filter((n) => n.name.endsWith(".json") && !this.loadSkipFiles.includes(n.name.replace(".json", ""))), e = await Promise.all(i.map((n) => d.readFile(n.path))), s = {};
    if (i.forEach((n, h) => {
      s[n.name.replace(".json", "")] = e[h];
    }), s.skin_table === void 0) {
      const n = t.find((h) => h.name === "skin_table.json");
      if (n)
        try {
          s.skin_table = await d.readFile(n.path);
        } catch (h) {
          this.skinTableIncomplete = !0, console.warn("[WhichWay] 读取 skin_table.json 失败，皮肤专属语音将不可用", h);
        }
    }
    return s;
  }
  /**
   * 读取精简缓存。
   *
   * 不存在 / 解析失败 / 结构版本或扩展版本不匹配时返回 undefined（不抛错，由调用方走慢路径重建）。
   */
  async readSlimCache() {
    try {
      const a = await d.readFile(`json:${this.slimCacheFile}`);
      return !a || a.schema !== this.slimCacheSchema || a.version !== b.ext || !a.data || !a.data.skinVoice || Object.keys(a.data.skinVoice).length === 0 ? void 0 : a.data;
    } catch {
      return;
    }
  }
  /**
   * 把 `json/arknight/` 的全量数据裁剪成启动期真正用到的字段。
   *
   * ⚠️ 白名单必须与「本文件的实际读取点」严格一致：
   * 若新增了读取 character_table / charword_table / char_patch_table 其它字段的代码，
   * 必须同时（1）在此保留该字段、（2）同步 typings/arknight.d.ts 的 *Slim 类型、
   * （3）把 slimCacheSchema +1 让老缓存失效——否则精简缓存会静默缺字段。
   *
   * 白名单依据（全仓核实：除本文件外没有任何位置读取这三张表）：
   * - character_table[uid]：name（译名匹配）、subProfessionId（isCharacter）、tagList（getTags）、isNotObtainable（isObtainable）、键存在性
   * - char_patch_table.patchChars[uid]：name、subProfessionId、tagList、isNotObtainable
   * - charword_table.charDefaultTypeDict：仅 Object.keys().length
   * - charword_table.voiceLangTypeDict：Object.keys() 与 [lang].name
   * - charword_table.voiceLangDict[uid].dict：仅真值判断与 Object.keys()
   * - charword_table.charWords：**台词文本**（`getVoiceLines`），见下
   */
  slimArknightData(a) {
    const t = a.character_table ?? {}, i = {};
    for (const c in t) {
      const f = t[c];
      i[c] = { name: f.name, subProfessionId: f.subProfessionId, tagList: f.tagList, isNotObtainable: f.isNotObtainable };
    }
    const e = a.char_patch_table?.patchChars, s = {};
    for (const c in e ?? {}) {
      const f = e[c];
      s[c] = { name: f.name, subProfessionId: f.subProfessionId, tagList: f.tagList, isNotObtainable: f.isNotObtainable };
    }
    const n = a.charword_table ?? {}, h = {};
    for (const c in n.charDefaultTypeDict ?? {}) h[c] = !0;
    const g = {}, r = n.voiceLangTypeDict ?? {};
    for (const c in r) g[c] = { name: r[c].name };
    const o = {};
    for (const c in n.voiceLangDict ?? {}) {
      const f = {};
      for (const u in n.voiceLangDict[c]?.dict ?? {}) f[u] = !0;
      o[c] = { dict: f };
    }
    const l = this.slimVoiceLines(n.charWords), k = this.slimSkinVoice(a.skin_table);
    return {
      character_table: i,
      char_patch_table: { patchChars: s },
      charword_table: { charDefaultTypeDict: h, voiceLangTypeDict: g, voiceLangDict: o, voiceLines: l },
      skinVoice: k
    };
  }
  /**
   * 从 `skin_table.charSkins` 抽出「皮肤 → 语音库」映射。
   *
   * 只有 22 个皮肤带 `voiceId`（有专属语音），其余皮肤的 `voiceId` 为空、沿用基础语音。
   * 原始表 2.7MB，这里只留 22 条（约 1.1KB）：
   * ```
   * { "char_003_kalts@boc#6": "char_003_kalts_boc#6" }
   * ```
   *
   * 为什么需要这层映射：作者写的是 **skinId**（`@` 分隔），而语音库目录是 **voiceId**
   * （`_` 分隔），22 个里 22 个都不一样；且存在多对一
   * （`char_311_mudrok` 的 `#2`/`summer`/`wild`/`ambienceSynesthesia` 四个皮肤共用 `char_311_mudrok#1`）。
   *
   * ⚠️ `skin_table` 在 `loadSkipFiles` 里（3.8MB，不能整表并入 `raw` 那批常驻内存），
   * 但**裁剪阶段又必须用到它**，所以 `loadArknightData` 会单独补读一次、只抽出这份映射后立即释放。
   * 历史坑：最初漏了这一步，`raw.skin_table` 恒为 `undefined` ⇒ 映射恒为空 ⇒
   * 「audio 对象形态指向皮肤语音」整体失效（且当时查不到会丢弃整组，表现为技能静音）。
   *
   * @param skinTable `skin_table` 原始数据
   */
  slimSkinVoice(a) {
    const t = {}, i = a?.charSkins;
    for (const e in i ?? {}) {
      const s = i[e]?.voiceId;
      typeof s == "string" && s && (t[e] = s);
    }
    return t;
  }
  /**
   * 皮肤 id → 语音库目录名（`voiceId`）；没有专属语音的皮肤返回 undefined。
   *
   * @param skinId 皮肤 id，如 `char_003_kalts@boc#6`
   */
  getSkinVoiceId(a) {
    return this.arknightData?.skinVoice?.[a];
  }
  /**
   * 从 `charword_table.charWords` 抽出「台词文本」表。
   *
   * 原始结构是按 `charWordId`（`{干员uid}_{语言}_{序号}`）索引的扁平表，共 1.8 万条、约 8.7MB；
   * 运行时只需要「某个干员的某个配音标题对应哪句台词」，因此压成两级：
   *
   * ```ts
   * { [wordkey]: { [voiceTitle]: voiceText } }
   * ```
   *
   * `wordkey` 取自 `voiceAsset` 的**目录部分**（`char_102_texas/CN_001` → `char_102_texas`），
   * 这与本地音频目录、PRTS 的路径层级完全一致：方言/意大利语等变体的目录带后缀
   * （`char_308_swire_CN_TOPOLECT`），它们的文本和普通话版**确实不同**，必须分开存。
   *
   * ⚠️ **不按「驶舰之向的干员」过滤**，尽管那样能省约 40% 体积（2.08MB → 1.26MB）：
   * `packs/index.ts` 静态 import 本模块，所以本模块的 `init()`（含 `loadArknightData`）
   * 在 `packs` 的 `register()` 之前就跑完了，那时 `window.whichWaySave.allCharacters`
   * 还是空的 —— 按它过滤会把整张表清空。用「扫源文件名」之类的静态名单又会和
   * `import.meta.glob` 的收集规则漂移，代价大于收益。约 2MB / 20ms 的启动开销可以接受
   * （对比这张表全量 8.7MB，以及历史上 16MB 数据 650ms 同步块的问题）。
   *
   * @param charWords `charword_table.charWords` 原始表
   */
  slimVoiceLines(a) {
    const t = {};
    if (!a) return t;
    for (const i in a) {
      const e = a[i], s = e?.voiceText;
      if (!s || !e.voiceTitle || !e.charId) continue;
      const n = e.voiceAsset ?? "", h = n.lastIndexOf("/"), g = h > 0 ? n.slice(0, h) : e.charId;
      (t[g] ??= {})[e.voiceTitle] = this.normalizeVoiceText(s);
    }
    return t;
  }
  /**
   * 把台词里的明日方舟占位符换成固定文本。
   *
   * 游戏原文用 `{@nickname}` 表示「玩家昵称」，`Dr.{@nickname}` 就是「Dr.博士」。
   * 无名杀没有昵称概念，直接留着会原样显示成大括号，所以要替换掉：
   * - `Dr.{@nickname}` → `博士`（整个前缀一起去掉，否则会变成「Dr.博士」）
   * - 其余 `{@nickname}` → `博士`
   *
   * 这两条顺序不能反：先处理带 `Dr.` 的，否则 `Dr.` 会被单独留下。
   *
   * @param text 原始台词
   * @returns 替换后的台词
   */
  normalizeVoiceText(a) {
    return a.replace(/Dr\.\{@nickname\}/g, "博士").replace(/\{@nickname\}/g, "博士").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  /**
   * 取某个干员（某个音频目录）的全部台词：`{ 配音标题: 台词文本 }`。
   *
   * @param wordkey 音频目录名，通常是干员 uid；方言/意大利语等变体带后缀
   * @returns 没有数据时返回空对象（调用方无需判空）
   */
  getVoiceLines(a) {
    return this.arknightData?.charword_table?.voiceLines?.[a] ?? {};
  }
  /**
   * 取某条配音的台词文本。
   *
   * @param wordkey 音频目录名（干员 uid / 带语言后缀的变体）
   * @param voiceTitle 配音标题（如「作战中1」「任命助理」）
   * @returns 台词文本；查不到返回 undefined
   */
  getVoiceLine(a, t) {
    return this.getVoiceLines(a)[t];
  }
  /**
   * 构建映射表
   */
  async loadShcema() {
    const {
      character: { whichWayUID: a, chineseName: t, arknightUID: i }
    } = this.shcema, e = window.whichWaySave.allCharacters, s = this.arknightData.character_table, n = e.map((r) => p.translation(r)), h = /* @__PURE__ */ new Map();
    e.forEach((r, o) => {
      const l = this.redirect.transfer(n[o]);
      l !== void 0 && !h.has(l) && h.set(l, r);
    });
    for (let r in s) {
      const o = s[r];
      if (!this.isCharacter(o)) continue;
      if (window.whichWaySave.hasChar(r)) {
        a[r] = r, i[r] = r, t.set([r, r], o.name);
        continue;
      }
      const l = h.get(o.name);
      l !== void 0 && (a[l] = r, i[r] = l, t.set([r, l], o.name));
    }
    const g = this.arknightData.char_patch_table.patchChars;
    for (let r in g) {
      let o = g[r];
      if (!this.isCharacter(o)) continue;
      s[r] = o;
      const l = this.redirect.transfer(r, "amiya");
      if (n.includes(l)) {
        const k = e[n.indexOf(l)];
        a[k] = r, i[r] = k, t.set([r, k], l);
      }
    }
  }
  /**
   * 构造 vaildArkId：全量明日方舟干员uid清单。
   *
   * 数据源为 `json/arknight/` 下的角色表（经精简缓存加载后的 arknightData）：
   * - character_table：游戏内正式干员主表
   * - char_patch_table.patchChars：不在主表里的升变形态（如升变阿米娅）
   *
   * 两者都按 isCharacter 过滤（subProfessionId 以 notchar 开头的是敌方/ NPC 占位，
   * 不是可选干员），并与 addVaildArk 一样保持去重。
   */
  buildVaildArkId() {
    this.vaildArkId = [];
    const a = [this.arknightData?.character_table, this.arknightData?.char_patch_table?.patchChars];
    for (const t of a)
      if (t)
        for (const i in t)
          this.isCharacter(t[i]) && this.addVaildArk(i);
  }
  /**
   * 是否是明日方舟干员
   * @param {string} id 明日方舟干员uid
   * @returns {boolean} id 是否在 vaildArkId 之中
   */
  isArknght(a) {
    return this.vaildArkId.includes(a);
  }
  /**
   * 添加一个明日方舟干员uid到 vaildArkId（已存在则忽略）
   * @param {string} id 明日方舟干员uid
   */
  addVaildArk(a) {
    this.isArknght(a) || this.vaildArkId.push(a);
  }
  /**
   * 登记「扩展里已经存在」的明日方舟干员uid（由武将包构造流程 addShcema 调用）
   * @param {string} id 明日方舟干员uid
   */
  addExsitArk(a) {
    this.isArknght(a) && !this.exsitArk.includes(a) && this.exsitArk.push(a);
  }
  /**
   * 明日方舟干员名 → 明日方舟uid 的反查索引（懒构建，仅构建一次）
   *
   * 原先 addShcema 对每个干员都遍历整张 character_table，且循环体内还对全部干员
   * 反复做 filter/map，规模为 干员数 × 全表大小 × 干员数，是扩展加载的最大热点。
   *
   * 全表有 98 组同名干员，其中「阿米娅」三名共用：char_002_amiya 在主表，
   * char_1001_amiya2 / char_1037_amiya3 由 loadShcema 从 char_patch_table 并进主表。
   * 反查只服务于旧式命名干员（本体形态一律走 addShcema 的恒等分支），
   * 因此排除升变形态并保留首个命中者——否则「阿米娅」会被后写入的 char_1037_amiya3 顶掉。
   */
  _arkNameIndex = null;
  _getArkNameIndex() {
    if (!this._arkNameIndex) {
      const a = /* @__PURE__ */ new Map(), t = this.arknightData.character_table, i = this.arknightData.char_patch_table?.patchChars;
      for (const e in t) {
        if (i?.[e] || !this.isCharacter(t[e])) continue;
        const s = t[e].name;
        s !== void 0 && !a.has(s) && a.set(s, e);
      }
      this._arkNameIndex = a;
    }
    return this._arkNameIndex;
  }
  /**
   * 添加到映射表
   * @param { string } id 驶舰之向干员id（已与明日方舟 uid 统一）
   */
  async addShcema(a) {
    const {
      character: { whichWayUID: t, chineseName: i, arknightUID: e }
    } = this.shcema, s = this.arknightData.character_table;
    if (this.isCharacter(a)) {
      t[a] = a, e[a] = a, i.set([a, a], s[a].name), this.addExsitArk(a);
      return;
    }
    const n = this._getArkNameIndex().get(this.redirect.transfer(p.translation(a)));
    if (n !== void 0) {
      t[a] = n, e[n] = a, i.set([n, a], s[n].name), this.addExsitArk(n);
      return;
    }
    console.warn(`角色${a}不存在`);
  }
  /**
   * 是否是干员
   * @param { ArknightCharacter | string } info 明日方舟角色信息或明日方舟角色uid
   * @returns { boolean }
   */
  isCharacter(a) {
    return typeof a == "string" && (a = this.arknightData.character_table[a]), a?.subProfessionId ? !a.subProfessionId.startsWith("notchar") : !1;
  }
  /**
   * 是否是明日方舟**游戏内可获取**的干员
   *
   * 判据是角色表的 `isNotObtainable`（全量 1382 条都带这个布尔，无需推测）。为 `true` 的是
   * 「有完整干员数据但玩家拿不到」的角色：预备干员系列（`char_5xx_r*` / `char_6xx_c*`）、
   * 集成战略/活动 NPC（Sharp、Pith、Touch、Stormeye、Raidian、Misery、Mechanist、暮落、郁金香）、
   * 盟约·辅助干员等，共 29 条。它们与「阿消／洛洛／罗宾／迷迭香」这类正常可获取干员（`false`）
   * 在数据上仅此一处区别，所以不能靠 `rarity`、`itemObtainApproach`（只是 null）或 id 前缀去猜。
   *
   * 字段缺失（读到了旧版精简缓存）一律按**可获取**处理：宁可多列一条待征稿，
   * 也不要把正常干员悄悄排除在名单外。
   * @param id 明日方舟干员uid
   */
  isObtainable(a) {
    return (this.arknightData?.character_table?.[a] ?? this.arknightData?.char_patch_table?.patchChars?.[a])?.isNotObtainable !== !0;
  }
  /**
   * 判断是否在明日方舟角色列表中
   * @param {string} name 角色名（驶舰之向角色）
   * @returns {boolean}
   */
  inArknightChars(a) {
    return window.whichWaySave.allCharacters ? window.whichWaySave.hasChar(a) ? !!this.shcema.transfer(a, "character", "whichWayUID") : !1 : (console.warn("allCharacters is not initialized!"), !1);
  }
  /**
   * 初始化角色的明日方舟数据（**每个字段都支持自定义**）
   *
   * `whichWay.arknight` 里声明过的值一律保留（包括空数组），只补 `undefined` 的字段；
   * `supportingEquipment` / `linkage` 同理：缺省（`undefined`）时才按明日方舟数据推导。
   *
   * @param {WhichWayCharacterInitialized} char 角色数据（`initCharConfig` 之后的初始化态）
   */
  initCharArknight(a) {
    const t = a.whichWay, i = t.arknight ??= {};
    i.charId ??= this.shcema.transfer(t.charId, "character", "whichWayUID") || "";
    const e = typeof a.mixedBackground == "boolean" ? a.mixedBackground : typeof t.mixedBackground == "boolean" ? t.mixedBackground : void 0, s = !!i.charId && this.isArknght(i.charId) || typeof t.charId == "string" && this.isArknght(t.charId), n = e ?? s;
    a.mixedBackground = n, t.mixedBackground = n, i.camp ??= this.getCamp(a) ?? "", i.avaiableLangs ??= this.getAviableLangs(t.charId) || [], i.tags ??= this.getTags(t.charId) || [], t.supportingEquipment ??= i.tags.includes("支援机器"), t.linkage ??= i.avaiableLangs.includes("LINKAGE");
  }
  /**
   * 通过索引获取音频信息
   * @param { number } index - 索引
   * @returns { { index: string, name: string }}
   */
  getAudioByIndex(a) {
    if (this.shcema.audio.name.length < a) throw new Error(`索引超出范围,最大索引为${this.shcema.audio.name.length - 1}: ${a}`);
    return {
      index: this.shcema.audio.index[a],
      name: this.shcema.audio.name[a]
    };
  }
  /**
   * 获取所有的配音语言
   * @returns {string[]}
   * @param {boolean} lowerCase 是否返回小写
   */
  getVoiceLangs(a = !1) {
    let t = Object.keys(this.arknightData.charword_table.voiceLangTypeDict);
    return t.push("CUSTOM"), a ? t.map((i) => i.toLowerCase()) : t;
  }
  /**
   * 获取语言的中文翻译
   * @param {string} lang 语言
   * @returns {string | undefined}
   */
  getVoiceLangTranslation(a) {
    if (a === "CUSTOM") return "本地";
    let t = this.arknightData.charword_table.voiceLangTypeDict;
    if (t[a])
      return t[a].name;
  }
  /**
   * 通过uid获取角色的标签
   * @param {string} uid 明日方舟角色uid或驶舰之向角色
   * @returns {string[] | undefined}
   */
  getTags(a) {
    const t = this.shcema.transfer(a, "character", "whichWayUID") || a;
    if (t in this.arknightData.character_table)
      return this.arknightData.character_table[t].tagList || [];
  }
  /**
   * 获得角色可用的语音语言
   * @param {string} uid 明日方舟角色uid或驶舰之向角色
   * @returns {string[] | undefined}
   */
  getAviableLangs(a) {
    const { voiceLangDict: t } = this.arknightData.charword_table, i = this.shcema.transfer(a, "character", "whichWayUID") || a;
    return t[i]?.dict ? Object.keys(t[i].dict) || void 0 : ["CUSTOM"];
  }
  /**
   * 获得角色在明日方舟中的阵营id
   * @param {string | Player | WhichWayCharacter} uid 驶舰之向角色或驶舰之向角色的阵营
   * @returns {ArksCamps | undefined}
   */
  getCamp(a) {
    if (p.itemtype(a) === "player" && (a = a.name), p.is.object(a)) {
      let t = a;
      return t.whichWay ? this.shcema.transfer(t.whichWay?.reallyGroup, "group", "arknight") : void 0;
    } else if (typeof a == "string" && window.whichWaySave.hasChar(a)) {
      const t = w.getCharExtConfig(a)?.reallyGroup || "";
      return this.shcema.transfer(t, "group", "arknight");
    }
  }
  /**
   * 通过uid获取角色的中文名
   * @param {string} uid 明日方舟角色uid
   * @returns {string | undefined}
   */
  getTranslation(a) {
    return this.shcema.transfer(a, "character", "chineseName");
  }
  /**
   * 自动检测更新明日方舟数据
   */
  async autoUpdate() {
    const { files: a } = await d.getFileTree("json:arknight/", 0), t = a.map((e) => e.name);
    let i = w.config("arknightUpdatePending") === !0;
    if ((t.length < 1 || !this.updateFile.every((e) => t.includes(e + ".json")) || b.extVersionChanged) && (i = !0), i) {
      const e = await this.updateArknigtData();
      w.saveConfig("arknightUpdatePending", !e), e || console.warn("[WhichWay] 明日方舟数据更新未完成，将使用本地已有数据继续加载");
    }
    return !0;
  }
  /**
   * 更新明日方舟数据
   *
   * 先下载到临时目录并逐个解析校验，全部成功后才覆盖 json/arknight 正式文件。
   * 任一文件下载失败或内容不是合法 JSON，本次更新直接放弃，绝不破坏已有数据。
   */
  async updateArknigtData() {
    const { updateFile: a, updateUrl: t } = this, i = "json:cache/arknight-update/", e = async () => {
      for (const s of a) await d.removeFile(`${i}${s}.json`);
    };
    m.showToast("[驶舰之向] 正在更新明日方舟数据...", 3e3, "topRight", "whichWayArknightUpdateTitle");
    try {
      const s = {};
      for (const r of a) {
        const o = `${t}${r}.json`;
        if (!await d.download(o, i, `${r}.json`, ({ percent: c, total: f, loaded: u }) => {
          c !== null ? (w.isDeveloperMode() && console.log(`正在下载文件${r}: ${c}%`), m.showToast(`正在下载文件${r}: ${c}%`, 3e3, "topRight", "whichWayArknightUpdate")) : (w.isDeveloperMode() && console.log(`正在下载文件 ${r}: ${u} bytes`), m.showToast(`正在下载文件 ${r}: ${Math.floor(u / 1024)} KB`, 3e3, "topRight", "whichWayArknightUpdate"));
        }))
          return console.warn(`[WhichWay] 下载 ${r}.json 失败，放弃本次数据更新`), m.showToast(`[驶舰之向] 下载 ${r}.json 失败，已保留原有数据`, 5e3, "topRight", "whichWayArknightUpdateTitle"), await e(), !1;
        let k;
        try {
          k = await d.readFile(`${i}${r}.json`);
        } catch (c) {
          return console.warn(`[WhichWay] ${r}.json 不是合法 JSON，放弃本次数据更新`, c), m.showToast(`[驶舰之向] ${r}.json 内容损坏，已保留原有数据`, 5e3, "topRight", "whichWayArknightUpdateTitle"), await e(), !1;
        }
        if (!k || typeof k != "object")
          return console.warn(`[WhichWay] ${r}.json 结构异常，放弃本次数据更新`), m.showToast(`[驶舰之向] ${r}.json 结构异常，已保留原有数据`, 5e3, "topRight", "whichWayArknightUpdateTitle"), await e(), !1;
        s[r] = k;
      }
      const n = {};
      for (const r of a)
        try {
          n[r] = await d.readFile(`json:arknight/${r}.json`);
        } catch {
          n[r] = void 0;
        }
      let h = !1, g;
      try {
        for (const r of a)
          await d.writeFileAsJson(s[r], "json:arknight/", `${r}.json`), h = !0;
      } catch (r) {
        g = r;
      }
      if (g) {
        let r = !1;
        for (const o of a)
          try {
            n[o] !== void 0 ? await d.writeFileAsJson(n[o], "json:arknight/", `${o}.json`) : await d.removeFile(`json:arknight/${o}.json`);
          } catch (l) {
            r = !0, console.error(`[WhichWay] 回滚 ${o}.json 失败`, l);
          }
        return this.arknightDataUpdated = r, console.warn("[WhichWay] 写入明日方舟数据失败，已尝试回滚", g), m.showToast("[驶舰之向] 明日方舟数据更新失败，已回滚原有数据", 5e3, "topRight", "whichWayArknightUpdateTitle"), await e(), !1;
      }
      return this.arknightDataUpdated = !0, await e(), m.removeToastById("whichWayArknightUpdate"), m.removeToastById("whichWayArknightUpdateTitle"), m.showToast("[驶舰之向] 明日方舟数据更新完成", 3e3, "topRight"), !0;
    } catch (s) {
      return console.warn("[WhichWay] 更新明日方舟数据失败，已保留原有数据", s), await e(), m.showToast("[驶舰之向] 明日方舟数据更新失败，已保留原有数据", 5e3, "topRight", "whichWayArknightUpdateTitle"), !1;
    }
  }
  /**
   * 明日方舟数据（**精简后的**，见 slimArknightData 的白名单与 typings 的 *Slim 类型；
   * 不是 json/arknight/ 下的全量原始 JSON）
   */
  arknightData;
  /**
   * 全量明日方舟干员uid清单（由 buildVaildArkId 在初始化时用 json/arknight 的角色表构造，
   * 含 char_patch_table 的升变形态，已按 isCharacter 过滤）
   */
  vaildArkId = [];
  /**
   * 扩展里已经存在的明日方舟干员uid（武将包构造时由 addShcema 逐个登记，恒为 vaildArkId 的子集）。
   *
   * 用途：`vaildArkId` 与 `exsitArk` 的差集即「明日方舟有、扩展还没做」的干员。
   */
  exsitArk = [];
  /**
   * 精简缓存文件（相对 json: 的路径），与 json/cache/skin.json 同目录、同读写方式
   */
  slimCacheFile = "cache/arknight.json";
  /**
   * 精简缓存的结构版本：白名单字段发生变化时必须 +1，否则老缓存不会被重建
   * （只靠扩展版本号覆盖不了「改了白名单但没升版本」的情况）
   */
  slimCacheSchema = 6;
  /** 本次慢路径读取 skin_table 是否失败；失败时不能写出缺少 skinVoice 的精简缓存 */
  skinTableIncomplete = !1;
  /**
   * 本次启动是否重新下载过明日方舟数据。
   *
   * 置位后 loadArknightData 会强制走慢路径重建精简缓存——否则会出现
   * 「json/arknight/ 下文件缺失被重新下载、但扩展版本未变 → 读到旧缓存」的错误场景。
   */
  arknightDataUpdated = !1;
  /**
   * 启动期不读入内存的数据文件名（仍保留在 updateFile 清单里，自动更新/下载不受影响）。
   *
   * - handbook_team_table：全扩展零运行时读取（只出现在本文件的 updateFile 清单中）
   * - skin_table：皮肤形态表（3.8MB），只有 scripts 下的开发脚本读磁盘上的那份
   *   （update-portraits / split-illustration 按 portraitId 反查形态），运行时的皮肤数据来自
   *   json/cache/skin.json，跟这张表没有关系
   *
   * 两者都不在精简缓存的裁剪范围内——裁剪只保留 ArknightSlimData 声明的三张表，
   * 所以往这里加文件名不需要动 slimCacheSchema。
   */
  loadSkipFiles = ["handbook_team_table", "skin_table"];
  /**
   * 需要更新的JSON文件名
   *
   * ⚠️ 与 scripts/tools/update-arknight-data.bat 的 FILES 清单是一对镜像，改一边就要改另一边
   * （那边的头部注释写明了这条约束）。
   */
  updateFile = ["character_table", "charword_table", "handbook_team_table", "char_patch_table", "skin_table"];
  /**
   * 更新的JSON文件地址
   */
  updateUrl = "https://torappu.prts.wiki/gamedata/latest/excel/";
  shcema = v;
  redirect = C;
}
const y = new T();
await y.init();
I({
  name: "whichWayArknight",
  fn: () => {
    window.whichWayArknight = y;
  }
});
window.whichWay.register("arknight", y);
export {
  y as whichWayArknight
};
