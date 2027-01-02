import { whichWayArknight as _ } from "./arknight.js";
import { whichWayFile as m } from "./file.js";
import { lib as g, get as v, game as S, _status as z } from "noname";
import { onArenaReady as K, onConfig as P, onSetDev as G } from "./hooks.js";
import { whichWayUtil as C } from "./utill.js";
import { whichWayToast as L } from "./toast.js";
import { whichWayAPIOverride as M } from "./override.js";
import { defineComponent as H, onMounted as J, onUnmounted as q, openBlock as Q, createElementBlock as X, withModifiers as Y, createElementVNode as T, createStaticVNode as F, createApp as Z } from "vue";
import { _ as ii } from "./_plugin-vue_export-helper.js";
class ei {
  /**
   * 创建webPlay组件
   *
   * 在线配音是**按 (技能, 干员) 一对一**的：同一个共享技能（如阵营技）由不同干员使用时，
   * 应当播放各自干员的 PRTS 配音，而不是共用一份。因此实例由 whichWayAudio 以
   * 二级 Map（技能 → 干员 → 实例）统一持有，不再挂在 lib.skill[skill].whichWayWebPlay 上。
   *
   * @param {string} skill 配音技能名
   * @param {string} char 角色名
   * @param {string[]} [voices] 配音标题，为空时按 (技能, 干员) 取/生成
   * @param {string} [audioBaseName] 本地下载时的文件名前缀（共享技能为「技能_干员」）
   * @param {Array<string|undefined>} [voiceIds] 每条语音来自哪个语音库（`skin_table` 的
   *   `voiceId`），与 `voices` 等长；`undefined` 表示用干员自己的基础语音。
   *   来自对象形态的 `audio`（`{ "char_003_kalts@boc#6": ["部署1"] }`），
   *   见 `whichWayAudio.skinVoicesOf`。
   */
  constructor(i, e, t = [], o, s = []) {
    this.skill = i, this.char = e, this.audioBaseName = o || i, this.voicesTitle = t.length > 0 ? t.slice() : A.getSkillVoices(i, e), this.voiceIds = s.slice();
  }
  /**
   * PRTS路径
   */
  resourceUrl = "https://torappu.prts.wiki/";
  skill;
  char;
  /**
   * 本地下载时使用的文件名前缀（不含序号与扩展名）
   */
  audioBaseName;
  voicesTitle = [];
  /** 与 `voicesTitle` 等长：第 i 条用哪个语音库（`undefined` = 基础语音） */
  voiceIds = [];
  get useLocalAudio() {
    return C.config("useLocalAudio") || !1;
  }
  get lang() {
    return A.getSkillLang(this.skill, this.char);
  }
  get voiceUrl() {
    return this.voicesTitle.map((i, e) => A.compileVoicePath(this.char, this.lang, i, this.voiceIds[e]));
  }
  get autoDownloadAudio() {
    return C.config("autoDownloadAudio") || !1;
  }
  /**
   * 上一次播放的音频实例。
   *
   * 同一个 (技能, 干员) 再次播放时会先停掉旧的：技能被反复触发时（例如触发技在
   * 玩家选择期间再次结算），否则多段配音会叠在一起，听起来像「配音一直在响」。
   */
  _playing;
  /**
   * 停止这个 (技能, 干员) 上一次播放的配音
   */
  stop() {
    if (this._playing) {
      try {
        this._playing.pause();
      } catch {
      }
      this._playing = void 0;
    }
  }
  play() {
    return this.playLine();
  }
  /**
   * 播放指定的一条在线配音。
   *
   * 序号与本地文件名一一对应：`voicesTitle[i]` 就是下载后会写成 `{前缀}{i+1}.mp3` 的那一句
   * （见 `downloadAudio` 的循环），所以「单条试听」在在线/本地两种来源下听到的是同一句。
   *
   * @param index `voicesTitle` 的下标；缺省随机取一条。显式传入但越界时返回 undefined
   *   （宁可不播，也不要随机播别的一句——用户点的是确定的第几条）
   */
  playLine(i) {
    const e = this.voiceUrl;
    let t;
    if (typeof i == "number") {
      if (t = e[i], !t) return;
    } else
      t = e.randomGet();
    if (!t) return;
    this.stop();
    const o = new Audio(t);
    return o.volume = g.config.volumn_audio / 8, o.play().catch(() => {
    }), this._playing = o, C.config("noTipUseWeb") || L.showToast("[驶舰之向] 正在使用网络!"), this.autoDownloadAudio && A.downloadAudio(this.skill, this.char, this.voiceUrl, this.lang).catch((s) => {
      console.warn(`[whichWayAudio] 自动下载 ${this.skill}/${this.char} 配音失败`, s);
    }), o;
  }
}
class V {
  /**
   * 创建阵亡配音的在线播放器（与 `whichWayWebPlay` 对齐）。
   *
   * @param {WhichWayCharacter} char 角色
   * @param {string[]} [voices] 配音标题，为空时退回「行动失败」
   * @param {Array<string|undefined>} [voiceIds] 与 `voices` 等长：第 i 条来自哪个语音库
   *   （`skin_table` 的 `voiceId`，`undefined` 表示干员自己的基础语音）
   * @param {string} [audioBaseName] 本地下载时的文件名前缀（引擎拼出的 `DieAudio.name`）
   */
  constructor(i, e = [], t = [], o) {
    this.that = i.whichWay, this.audioBaseName = o || i.whichWay?.charId || "", this.voicesTitle = e.length ? e.slice() : ["行动失败"], this.voiceIds = t.slice();
  }
  that;
  /** 本地下载的文件名前缀（引擎解析时用的 `DieAudio.name`，即武将的注册名） */
  audioBaseName;
  voicesTitle = ["行动失败"];
  /** 与 `voicesTitle` 等长：第 i 条用哪个语音库（`undefined` = 基础语音） */
  voiceIds = [];
  get useLocalAudio() {
    return C.config("useLocalAudio") || !1;
  }
  get lang() {
    return A.getCharacterLang(this.that.charId);
  }
  get voiceUrl() {
    return this.voicesTitle.map((i, e) => A.compileVoicePath(this.that.charId, this.lang, i, this.voiceIds[e]));
  }
  get autoDownloadAudio() {
    return C.config("autoDownloadAudio") || !1;
  }
  /** 上一次播放的音频实例：再次播放先停掉旧的，避免两段阵亡语音叠在一起 */
  _playing;
  /** 停止上一次播放的阵亡配音（可重复调用） */
  stop() {
    if (this._playing) {
      try {
        this._playing.pause();
      } catch {
      }
      this._playing = void 0;
    }
  }
  play() {
    return this.playLine();
  }
  /**
   * 播放指定的一条在线阵亡配音。
   *
   * 序号与本地文件名一一对应：`voicesTitle[i]` 就是下载后会写成 `die/{武将名}{i+1}.mp3`
   * 的那一句（见 `downloadAudio`），所以「单条试听」在在线/本地两种来源下听到的是同一句。
   *
   * @param index `voicesTitle` 的下标；缺省随机取一条。显式传入但越界时返回 undefined
   *   （宁可不播，也不要随机播别的一句）
   */
  playLine(i) {
    const e = this.voiceUrl;
    let t;
    if (typeof i == "number") {
      if (t = e[i], !t) return;
    } else
      t = e.randomGet();
    if (!t) return;
    this.stop();
    const o = new Audio(t);
    return o.volume = g.config.volumn_audio / 8, o.play().catch(() => {
    }), this._playing = o, C.config("noTipUseWeb") || L.showToast("[驶舰之向] 正在使用网络!"), this.autoDownloadAudio && A.downloadAudio("", this.audioBaseName, this.voiceUrl, this.lang, !0).catch((s) => {
      console.warn(`[whichWayAudio] 自动下载 ${this.audioBaseName} 阵亡配音失败`, s);
    }), o;
  }
}
const ti = { class: "audio-download-dialog" }, oi = { class: "dialog-content" }, si = /* @__PURE__ */ H({
  __name: "AudioDownloadDialog",
  props: {
    onSelect: { type: Function },
    onClose: { type: Function }
  },
  emits: ["select", "close"],
  setup($, { emit: i }) {
    const e = $, t = i, o = () => {
      e.onClose ? e.onClose() : t("close");
    }, s = (n) => {
      e.onSelect ? e.onSelect(n === "all") : t("select", n === "all");
    }, a = (n) => {
      n.key === "Escape" && o();
    };
    return J(() => {
      document.addEventListener("keydown", a);
    }), q(() => {
      document.removeEventListener("keydown", a);
    }), (n, r) => (Q(), X("div", {
      class: "audio-download-dialog-overlay",
      onClick: Y(o, ["self"])
    }, [
      T("div", ti, [
        T("div", { class: "dialog-header" }, [
          T("div", {
            class: "dialog-close",
            onClick: o
          }),
          r[2] || (r[2] = T("div", { class: "dialog-title" }, "选择下载模式", -1))
        ]),
        T("div", oi, [
          T("div", {
            class: "option-item",
            onClick: r[0] || (r[0] = (c) => s("current"))
          }, [...r[3] || (r[3] = [
            F('<div class="option-icon current-icon" data-v-3dec52d1><div class="icon-text" data-v-3dec52d1>当</div></div><div class="option-info" data-v-3dec52d1><div class="option-title" data-v-3dec52d1>下载当前语言</div><div class="option-desc" data-v-3dec52d1>仅下载当前选择的配音语言</div></div>', 2)
          ])]),
          T("div", {
            class: "option-item",
            onClick: r[1] || (r[1] = (c) => s("all"))
          }, [...r[4] || (r[4] = [
            F('<div class="option-icon all-icon" data-v-3dec52d1><div class="icon-text" data-v-3dec52d1>全</div></div><div class="option-info" data-v-3dec52d1><div class="option-title" data-v-3dec52d1>下载所有可用语言</div><div class="option-desc" data-v-3dec52d1>下载角色的所有配音语言</div></div>', 2)
          ])])
        ])
      ])
    ]));
  }
}), ni = /* @__PURE__ */ ii(si, [["__scopeId", "data-v-3dec52d1"]]), k = window.whichWaySave.audioConfig, j = ["选中干员1", "选中干员2", "部署1", "部署2", "作战中1", "作战中2", "作战中3", "作战中4"], W = "行动失败";
function N($) {
  if (typeof $ == "string") return [$];
  if (!$) return [];
  const i = [];
  for (const t of [$.name, $.name1, $.name2])
    typeof t == "string" && t && !i.includes(t) && i.push(t);
  const e = v.name($);
  return typeof e == "string" && e && !i.includes(e) && i.push(e), i;
}
async function R($) {
  try {
    return await S.promises.getFileList($);
  } catch {
    return [[], []];
  }
}
class ai {
  /**
   * PRTS路径
   */
  resourceUrl = "https://torappu.prts.wiki/";
  /**
   * 全局配置中的默认语言
   * 只开放中、日，因为其他的某些角色不一定有
   */
  vaildDefaultLang = ["CN_MANDARIN", "JP"];
  /** 技能配音最近一次播放时间：`技能|干员` → 时间戳。用于识别同一次技能触发的重复请求 */
  _voicePlayedAt = /* @__PURE__ */ new Map();
  /**
   * 判定本次 `trySkillAudio` 是否为「同一次技能触发的重复请求」。
   *
   * 引擎对**一次**技能触发会调用两次 `game.trySkillAudio`：
   * ① `player.logSkill` 方法里（同步，技能发动瞬间，`directaudio === true`）；
   * ② `logSkill` 事件 content 里（异步，可能隔数秒，`directaudio == null`）。
   * 两次都会真的播出声音：引擎的 `_status.skillaudio` 只在 1 秒内按**文件路径**去重
   * （`game/index.js:2500`），而两次间隔常常超过 1 秒，且扩展语音包每个技能有多条变体
   * （`tryAudio` 每次都随机取一条，路径还不同），于是就成了
   * 「一句播完立刻又随机播另一句」—— 有扩展语音包的干员（如希尔达）才明显。
   *
   * 判定用两次调用的特征差异：**只有 ②（`directaudio == null`）且同一 (技能, 干员)
   * 在最近 30 秒内已经播过**，才判为重复；① 永不拦截 —— 技能真的再次触发时
   * 一定会经 ① 播出声音，因此不会误伤正常触发。
   *
   * @param directaudio 引擎传入的第三个参数（`true` = ①，`null`/`undefined` = ②）
   * @returns 返回 true 表示应跳过本次播放
   */
  isRepeatedSkillAudio(i, e, t) {
    if (t) return !1;
    const o = `${i}|${typeof e == "string" ? e : v.name(e) || ""}`, s = this._voicePlayedAt.get(o);
    return s != null && Date.now() - s < 3e4;
  }
  /** 记录一次技能配音的播放时间（判定通过、确定会播放后调用） */
  markSkillAudioPlayed(i, e) {
    this._voicePlayedAt.set(`${i}|${typeof e == "string" ? e : v.name(e) || ""}`, Date.now());
  }
  /**
   * 交给引擎播放时把**属于本扩展**的候选收敛成一条。
   *
   * ⚠ 必须放在播放层（`game.tryAudio`）而不是解析层（`get.Audio.skill`）：
   * `get.Audio` 就是引擎的 `Audio` 类本身（`get/index.js:22`），在解析层裁剪会连带改掉
   * 所有**只读台词文本**的调用方（`game.parseSkillTextMap`、本体详情弹窗、千幻聆音武将卡台词），
   * 表现为「本体武将台词只剩一句甚至完全消失」。
   *
   * 为什么必须是「一条」：引擎 `game.tryAudio`（`game/index.js:2569-2602`）的机制是
   * ```js
   * const check = () => { if (list.length) return true; if (refresh) { list = audioList.slice(); return true; } return false; };
   * const play  = () => { ...; return game.playAudio({ path: audio, onCanPlay: () => (refresh = true), onError: play }); };
   * ```
   * `refresh` 一旦被 `onCanPlay` 置真就**不会复位**，此后任何一条加载失败的候选都会让
   * `onError → play → check()` 把整表重填并再随机取一条 ⇒ **无限重试**。
   *
   * 只留一条时结果必然是二者之一：
   * - 能播 ⇒ 播完即止（`onended` 只做 remove，不会再产生 error）；
   * - 不能播 ⇒ `onError` 一次后 `list` 已空且 `refresh` 仍为 false ⇒ `check()` 返回 false ⇒ **立即终止**。
   * 随机取一条也保持了原本的随机播放体验。
   *
   * @param audioList 引擎传入 `game.tryAudio` 的候选（各入口一律是 `fileList` 字符串数组）
   * @returns 裁剪后的新列表；候选里没有本扩展的文件时返回 undefined（完全不接管）
   */
  trimOwnAudioList(i) {
    if (!Array.isArray(i)) return;
    const e = (s) => this.toAudioCacheKey(s) != null, t = i.filter(e);
    if (!t.length) return;
    const o = i.filter((s) => !e(s));
    if (this._audioExistCache) {
      const s = t.filter((a) => this._audioExistCache.has(m.compilePath(this.toAudioCacheKey(a))));
      return s.length ? o.concat(s.randomGet()) : o;
    }
    return o.concat(t.randomGet());
  }
  customVoiceGroup = ["CN_TOPOLECT", "ITA", "GER", "RUS", "FRE", "SPA"];
  /**
   * 配音组件初始化
   */
  async init() {
    K({
      name: "whichWayAudio_init",
      fn: async () => {
        await this.ensureAudioCache(), this.initAllAudio(), await A.override();
      }
    }), P({
      name: "whichWayAudioDefaultConfig_add",
      priority: 777,
      obj: {
        name: "audioDefaultLang",
        options: {
          name: "默认配音",
          intro: "默认配音语言",
          init: C.config("audioConfig")?.default || "CN_MANDARIN",
          item: Object.fromEntries(this.vaildDefaultLang.map((i) => [i, _.getVoiceLangTranslation(i)])),
          onclick(i) {
            k.default = i, C.saveConfig("audioDefaultLang", i), A.refreshAudioIndex();
          }
        }
      }
    }), P({
      name: "whichWayAudioUseLocalAudioConfig_add",
      priority: 776,
      obj: {
        name: "useLocalAudio",
        options: {
          name: "强制使用本地音频",
          intro: "是否强制使用本地音频,开启后不会从PRTS请求音频",
          init: !1
        }
      }
    }), P({
      name: "whichWayAudioNoTipUseWebConfig_add",
      obj: {
        name: "noTipUseWeb",
        options: {
          name: "不提示使用网络",
          intro: "开启后获取PRTS上的配音时不会再提示'正在使用网络'",
          init: !1
        }
      },
      priority: 775
    }), P({
      name: "whichWayAudioAutoDownloadAudio_add",
      obj: {
        name: "autoDownloadAudio",
        options: {
          name: "自动下载缺失音频",
          intro: "开启后播放缺失音频时会自动下载",
          init: !1
        }
      },
      priority: 774
    }), P({
      name: "whichWayAudioDownloadAllMissing_add",
      obj: {
        name: "downloadAllMissingAudio",
        options: {
          name: "<button type='button'>一键下载所有缺失配音</button>",
          intro: "自动检测并下载所有缺失的技能配音和死亡配音",
          clear: !0,
          onclick: async function() {
            const i = await A.showDownloadModeDialog();
            i !== null && await A.downloadAllMissingAudio(void 0, i);
          }
        }
      },
      priority: 860
    });
  }
  // ============ 缓存 / 索引 ============
  /**
   * 已存在的音频文件路径集合。
   *
   * 原先每次 exsitAudio 都发一趟 checkFile IPC，开局 262 个干员 × 各自技能会串行检查上千次；
   * 现在改为首次访问时一次性扁平扫描（3 轮并发），之后退化为 O(1) 的 Set 查找。
   */
  _audioExistCache = null;
  _audioExistPromise = null;
  /** 已报警过的「技能|干员」候选对账，避免每次技能触发都刷同样的日志 */
  _auditedKeys = /* @__PURE__ */ new Set();
  /**
   * 扩展语音加载失败时允许的重试次数。
   *
   * 默认为 0：失败即熔断（按需求「静默、只熔断不重试」）。`game.tryAudio` 的重试链是由
   * `game.playAudio` 的 `onError` 驱动的（`onError: play`），把它掐断就不会再有下一次播放尝试。
   * 若日后希望"失败后换一条候选再试一次"，把这个数字改成 1 即可。
   */
  skillAudioErrorRetry = 0;
  /**
   * 语音失败计数：键为**被包装的原始 onError 闭包**。
   *
   * `game.tryAudio` 每次调用都会新建一个 `play` 闭包并把它同时用作 `onError`，因此以闭包为键
   * 恰好等于"以一次重试链为计数"：一次技能触发产生的重试链之间互不干扰，之后正常的再次触发
   * 是全新的闭包、计数从零开始，不会被误熔断。
   */
  _audioErrorCount = /* @__PURE__ */ new WeakMap();
  /** 已打印过失败详情的路径，避免同一路径反复刷屏 */
  _reportedAudioError = /* @__PURE__ */ new Set();
  /** 干员 → 是否属于明日方舟干员（inArknightChars 内部是数组 includes，需缓存） */
  _inArkCache = /* @__PURE__ */ new Map();
  /** 干员 → 配音语言 */
  _charLangCache = /* @__PURE__ */ new Map();
  /** `技能|干员` → 配音语言 */
  _skillLangCache = /* @__PURE__ */ new Map();
  /** 技能 → 引用链终点技能 */
  _referCache = /* @__PURE__ */ new Map();
  /** `技能_干员` → 在线配音标题 */
  _voiceCache = /* @__PURE__ */ new Map();
  /** 启用了 audioname 后缀命名的共享技能 */
  _suffixSkills = /* @__PURE__ */ new Set();
  /** 技能 → (干员 → 在线配音实例) */
  _webPlayMap = /* @__PURE__ */ new Map();
  /** 技能 → 被音频系统改写前的原始 audio 配置（用于切换语言后还原） */
  _originalAudio = /* @__PURE__ */ new Map();
  /**
   * 武将 → 阵亡配音归一化后的条目组（按皮肤分组）。
   *
   * 与技能侧的 `_skinEntries` 完全同构：皮肤键只决定「这一句从哪个语音库取」，
   * 摊平后仍是一条 1..N 的序列，运行期不按皮肤切换播放。
   */
  _dieEntries = /* @__PURE__ */ new Map();
  /** 武将 → 作者写的原始 dieAudios（改写前备份，重复初始化时按它归一化） */
  _originalDieAudios = /* @__PURE__ */ new Map();
  /** 武将 → 上次写回 dieAudios 的内容（用于识别「当前值是不是本模块写的」） */
  _writtenDieAudios = /* @__PURE__ */ new Map();
  // ============ 按武将指定配音（audioname 对象形态） ============
  //
  // 作者侧（与 audio 的对象形态同构，但维度是「武将」而不是皮肤）：
  //   audioname: {
  //     default: ["作战中1"],
  //     "char_003_kalts": ["部署1", "部署2"],
  //     "char_148_nearl": "作战中1",          // 单条 = 单条数组的语法糖
  //   }
  // 初始化时一律归约成引擎原版的 string[]，每个武将的标题序列存在下面这张旁路表里，
  // 运行期不再判断对象形态。
  /** `目标技能|武将` → 该武将的专属配音标题（`目标技能|default` 是兜底组） */
  _charAudioTitles = /* @__PURE__ */ new Map();
  /**
   * `目标技能|武将` → 该武将明确要求「走引擎原生路径」（对象里 value 写成 `"default"`）。
   *
   * 这类武将等同写进数组（`audioname: ["该武将"]`）：仍然追加 `_{武将名}` 后缀，
   * 但**不再套用** `default` 组的标题——这正是它和「漏配」的区别。
   */
  _nativeAudioname = /* @__PURE__ */ new Set();
  /** 目标技能 → 作者写的原始 audioname（改写前备份，用于重建与还原） */
  _originalAudioname = /* @__PURE__ */ new Map();
  /**
   * 目标技能 → 作者写的原始 `audio`（首次读到就备份）。
   *
   * 第一次处理某个干员时会把 `info.audio` 改写成 `ext:…:{N}`，而共享技能后续的干员还会读它——
   * 不备份就只能读到改写后的「数量」，拿不到作者写的标题与皮肤分组。
   */
  _originalTargetAudio = /* @__PURE__ */ new Map();
  /** 目标技能 → 共享技能自动登记的拥有者（重建 audioname 时保留） */
  _autoAudioname = /* @__PURE__ */ new Map();
  /**
   * `技能|干员` → 该干员实际解析出的本地音频信息。
   *
   * 共享技能的 `lib.skill[target].audio` 只能保存一份路径（最后处理的干员会覆盖前面的），
   * 因此播放时不能只看全局 info.audio：这里保存每个干员自己的语言目录 / 文件名前缀 / 条数，
   * 由 game.trySkillAudio 钩子在语言与全局路径不一致时按干员改写候选文件。
   */
  _resolvedAudio = /* @__PURE__ */ new Map();
  /**
   * 确保音频目录存在并建立存在性缓存（幂等，并发出一次）
   */
  async ensureAudioCache() {
    if (!this._audioExistCache)
      return this._audioExistPromise || (this._audioExistPromise = this._buildAudioCache()), this._audioExistPromise;
  }
  /**
   * 建立缓存：建目录 + 扁平扫描。
   *
   * 这里刻意不用 whichWayFile.getFileTree —— 它对每一层目录都会「列一次 + 再递归列一次」，
   * 同一目录被扫描两遍；音频目录的固定结构是 audio/{语言}/{文件} 与 audio/{语言}/die/{文件}，
   * 只有两层，直接分 3 轮并发列出即可（1 + 语言数 + 子目录数 次 IPC）。
   */
  async _buildAudioCache() {
    const i = m.compilePath("audio:"), e = _.getVoiceLangs(), t = /* @__PURE__ */ new Set(), [o] = await R(i), s = e.filter((l) => !o.includes(l));
    s.length && await Promise.all(
      s.map(async (l) => {
        await m.createFolder(`audio:${l}`), await m.createFolder(`audio:${l}/die`);
      })
    );
    const n = o.concat(s).map((l) => i.endsWith("/") ? i + l : `${i}/${l}`), r = await Promise.all(n.map(R)), c = [];
    for (let l = 0; l < n.length; l++) {
      const [d, f] = r[l];
      for (const h of f) t.add(`${n[l]}/${h}`);
      for (const h of d) c.push(`${n[l]}/${h}`);
    }
    const u = await Promise.all(c.map(R));
    for (let l = 0; l < c.length; l++)
      for (const d of u[l][1]) t.add(`${c[l]}/${d}`);
    this._audioExistCache = t, console.debug(`[whichWayAudio] 音频缓存就绪：${t.size} 个文件，${n.length} 个语言目录`);
  }
  _addAudioCacheEntry(i) {
    this._audioExistCache?.add(i);
  }
  /** 清空所有派生缓存（语言/引用/索引），下次访问时重建 */
  clearCaches() {
    this._charLangCache.clear(), this._skillLangCache.clear(), this._referCache.clear(), this._suffixSkills.clear(), this._webPlayMap.clear(), this._skinEntries.clear(), this._dieEntries.clear(), this._charAudioTitles.clear(), this._nativeAudioname.clear(), this._autoAudioname.clear(), this._resolvedAudio.clear();
  }
  /** 配置变更后重建整套音频索引 */
  async refreshAudioIndex() {
    for (const [i, e] of this._originalAudio) {
      const t = g.skill[i];
      t && (t.audio = e);
    }
    this._originalAudio.clear();
    for (const [i, e] of this._originalTargetAudio) {
      const t = g.skill[i];
      t && (e === void 0 ? delete t.audio : t.audio = e);
    }
    this._originalTargetAudio.clear();
    for (const [i, e] of this._originalAudioname) {
      const t = g.skill[i];
      t && (e === void 0 ? delete t.audioname : t.audioname = e);
    }
    this._originalAudioname.clear(), this.clearCaches(), await this.ensureAudioCache(), this.initAllAudio();
  }
  // ============ 索引构建 ============
  /**
   * 一次性为所有干员建立音频索引（全程同步，无 IPC）。
   *
   * 原先的写法有两类问题：
   * 1. 对 262 个干员 × 各自技能逐次 `await exsitAudio`，即使命中缓存也有上千次微任务调度；
   * 2. `lib.skill[skill].audio` 被每个干员反复覆盖（共享技能最终只保留最后一个干员的路径），
   *    在线配音也只挂在技能上的单例 whichWayWebPlay，导致不同干员共用同一份配音。
   *
   * 现在改为：
   * 1. 先汇总「技能 → 拥有该技能的干员」，为共享技能自动登记 audioname（引擎会据此解析
   *    `{技能}_{干员}{n}.mp3`）；
   * 2. 再按 (技能, 干员) 把结果写到 lib.skill[目标技能].audioname2 —— 这是引擎原生的
   *    「按角色覆盖 audio」机制（见 docs/audio-guide.md），各干员互不干扰；
   * 3. 本地缺失的登记到「技能 → 干员」二级在线配音表，每个干员播自己的 PRTS 配音。
   */
  initAllAudio() {
    if (!this._audioExistCache) return;
    const i = [], e = /* @__PURE__ */ new Map();
    for (const t of window.whichWaySave.allCharacters) {
      const o = this.getAudioSkills(t);
      if (o.length) {
        i.push([t, o]);
        for (const s of o) {
          let a = e.get(s);
          a || e.set(s, a = []), a.push(t);
        }
      }
    }
    for (const [t, o] of e) {
      if (o.length < 2 || !this.shouldUseAudioNameSuffix(t, o)) continue;
      const s = this.getReferSkill(t);
      if (!g.skill[s] || !window.whichWaySave.hasSkill(s)) continue;
      let a = this._autoAudioname.get(s);
      a || this._autoAudioname.set(s, a = /* @__PURE__ */ new Set());
      for (const n of o) a.add(n);
      this._suffixSkills.add(t);
    }
    for (const t of e.keys()) this.prepareSkillAudioname(t);
    for (const [t, o] of i) {
      this.initDieAudio(v.character(t), t);
      for (const s of o) this.applySkillAudio(s, t);
    }
    for (const [t, o] of i)
      for (const s of o) this.mirrorSkillLinesToGlobalPath(s, t);
  }
  /**
   * 一个干员参与音频初始化的技能清单：武将技能 + `whichway.affiliates` 附属技 + 本扩展的 `derivation` 派生技。
   *
   * `derivation` 里可能混有本体 / 其他扩展的技能（如 `char_1012_skadi2` 的 `duwu`），只收已在本扩展注册
   * （`allSkills` 有记录）的派生技；这些派生技可能只用于武将卡展示、从不进入 `char.skills`，若不在这里收集，
   * `applySkillAudio` 就不会改写它们的 `audio`，既没有配音也没有台词镜像（如霍尔海雅的羽神 / 诳语 / 昙现）。
   * 不要把派生技塞进 `whichway.affiliates`，那是实际加入技能栏的觉醒 / 变身技。
   */
  getAudioSkills(i) {
    const e = v.character(i)?.skills;
    if (!e?.length) return [];
    const t = e.slice(), o = new Set(t), s = /* @__PURE__ */ new Set(), a = [...e];
    for (; a.length > 0; ) {
      const n = a.pop();
      if (s.has(n)) continue;
      s.add(n);
      const r = g.skill[n], c = r?.whichway?.affiliates;
      if (c?.length)
        for (const u of c)
          o.has(u) || (o.add(u), t.push(u)), s.has(u) || a.push(u);
      if (r?.derivation) {
        const u = Array.isArray(r.derivation) ? r.derivation : [r.derivation];
        for (const l of u)
          typeof l != "string" || !window.whichWaySave.hasSkill(l) || (o.has(l) || (o.add(l), t.push(l)), s.has(l) || a.push(l));
      }
    }
    return t;
  }
  /**
   * 共享技能是否改用 `{技能}_{干员}{n}.mp3` 命名。
   *
   * 多个干员共用一份 `{技能}{n}.mp3` 会互相覆盖，所以新下载一律用带干员名的后缀命名；
   * 但若已存在旧命名文件（老版本下载产物），则沿用旧命名以免已下载的配音失效。
   */
  shouldUseAudioNameSuffix(i, e) {
    const t = this.getReferSkill(i);
    for (const o of e)
      if (this._audioExistCache.has(m.compilePath(`audio:${this.getSkillLang(i, o)}/${t}_${o}1.mp3`)))
        return !0;
    for (const o of e)
      if (this._audioExistCache.has(m.compilePath(`audio:${this.getSkillLang(i, o)}/${t}1.mp3`)))
        return !1;
    return !0;
  }
  // ============ 按武将指定配音（audioname 对象形态） ============
  //
  // 引擎原版 `audioname` 只有 `string[]`：命中玩家时给文件名追加 `_{武将名}`。
  // 本扩展额外接受对象形态（key = 武将注册名 / `"default"`），初始化时一律归约成 `string[]`，
  // 每个武将的标题序列落在 `_charAudioTitles`（键 `目标技能|武将`），运行期不再判断对象形态。
  /**
   * 归一化一个技能的 `audioname`。
   *
   * - `string[]`：引擎原版形态，原样返回（现有干员包的「借用某武将配音」写法）；
   * - 对象：key = 武将注册名（`"default"` 为兜底组），value = 配音标题或标题数组；
   *   单字符串视为单条数组。
   * - value 写 `"default"`：这个武将**走引擎原生路径**（等同把它写进 `audioname` 数组，
   *   套用 `Skill.audio` 的标题与皮肤维度），且**不会被 `default` 组兜底**。
   *   `default` 这个键本身也接受 `"default"`，表示所有未列出的武将都走原生路径。
   *
   * ⚠ 值类型不对**直接抛错**：这是作者写错了配置，静默忽略只会让「配音不响」变成查不出原因的悬案
   * （与按皮肤配置时「查不到 voiceId 就抛错」同一套口径）。武将名查不到只告警，因为共享技能
   * 可能也被其它扩展的武将使用。
   *
   * @returns 摊平后的名字列表 + 每武将标题 + 显式要求走原生路径的武将；`undefined` 表示没有有效配置
   */
  normalizeAudioname(i, e) {
    if (i == null) return;
    if (Array.isArray(i)) {
      const n = i.filter((r) => typeof r == "string" && !!r);
      return n.length ? { names: n, titles: /* @__PURE__ */ new Map(), native: [] } : void 0;
    }
    if (typeof i != "object") {
      console.warn(`[whichWayAudio] 技能 ${e} 的 audioname 既不是数组也不是对象，已忽略：`, i);
      return;
    }
    const t = [], o = [], s = /* @__PURE__ */ new Map();
    let a;
    for (const [n, r] of Object.entries(i)) {
      if (r === "default") {
        if (n === "default") continue;
        v.character(n)?.isNull && console.warn(`[whichWayAudio] 技能 ${e} 的 audioname 里列了未知武将 "${n}"（key 必须是武将注册名）`), t.push(n), o.push(n);
        continue;
      }
      const c = this.toAudioTitleList(r, e, n);
      c.length && (n === "default" ? a = c : (v.character(n)?.isNull && console.warn(`[whichWayAudio] 技能 ${e} 的 audioname 里列了未知武将 "${n}"（key 必须是武将注册名）`), s.set(n, c), t.push(n)));
    }
    return { names: t, titles: s, native: o, defaultTitles: a };
  }
  /** 把一条 audioname 配置值规整成标题数组（单字符串 = 单条；类型不对抛错） */
  toAudioTitleList(i, e, t) {
    if (typeof i == "string") return i ? [i] : [];
    if (Array.isArray(i)) {
      const o = i.filter((s) => typeof s == "string" && !!s);
      if (o.length !== i.length) throw new Error(`[whichWayAudio] 技能 ${e} 的 audioname["${t}"] 里有非字符串的配音标题`);
      return o;
    }
    throw new Error(`[whichWayAudio] 技能 ${e} 的 audioname["${t}"] 必须是配音标题或标题数组（取值见 AudioTitle）`);
  }
  /**
   * 归约并写回一个技能的 `audioname`（对象形态 → 引擎原版 `string[]`）。
   *
   * 写回内容 = 当前数组里已有的名字 ∪ 对象里的武将名 ∪ 自动登记的拥有者，**只增不减**，
   * 因此可以反复调用（initAllAudio / applySkillAudio / 下载后重建都不会重复登记）。
   * 作者原值在第一次调用时备份（`_originalAudioname`），`refreshAudioIndex` 会先还原再重建。
   *
   * @param skill 技能名（内部会解析到引用链终点——引擎解析音频与文件名都用终点技能）
   */
  prepareSkillAudioname(i) {
    const e = this.getReferSkill(i), t = g.skill[e];
    if (!t || !window.whichWaySave.hasSkill(e)) return;
    this._originalAudioname.has(e) || this._originalAudioname.set(e, t.audioname);
    const o = this.normalizeAudioname(this._originalAudioname.get(e), e), s = `${e}|`;
    for (const n of [...this._charAudioTitles.keys()]) n.startsWith(s) && this._charAudioTitles.delete(n);
    for (const n of [...this._nativeAudioname]) n.startsWith(s) && this._nativeAudioname.delete(n);
    if (o) {
      for (const [n, r] of o.titles) this._charAudioTitles.set(`${e}|${n}`, r);
      for (const n of o.native) this._nativeAudioname.add(`${e}|${n}`);
      o.defaultTitles?.length && this._charAudioTitles.set(`${e}|default`, o.defaultTitles);
    }
    const a = new Set(Array.isArray(t.audioname) ? t.audioname.filter((n) => typeof n == "string" && !!n) : []);
    for (const n of o?.names ?? []) a.add(n);
    for (const n of this._autoAudioname.get(e) ?? []) a.add(n);
    if (!a.size) {
      delete t.audioname;
      return;
    }
    t.audioname = [...a];
  }
  /**
   * 该 (技能, 武将) 由 `audioname` 对象指定的标题序列；没有配置时返回 undefined。
   *
   * 优先级：该武将的显式配置 > 对象的 `default` 组。查的是**引用链终点**技能。
   * 值写成 `"default"` 的武将**直接返回 undefined**（走引擎原生路径，且不吃 `default` 组）。
   */
  charAudioTitlesOf(i, e) {
    const t = this.getReferSkill(i);
    if (this._nativeAudioname.has(`${t}|${e}`)) return;
    const o = this._charAudioTitles.get(`${t}|${e}`) ?? this._charAudioTitles.get(`${t}|default`);
    return o?.length ? o : void 0;
  }
  /** 该目标技能是否有明确要求「走引擎原生路径」的武将（value 写 `"default"` 的那些） */
  hasNativeAudioname(i) {
    const e = `${i}|`;
    for (const t of this._nativeAudioname) if (t.startsWith(e)) return !0;
    return !1;
  }
  /**
   * 该目标技能由 `audioname` 配置的最大条数（没有配置时返回 0）。
   *
   * 用于写回 `info.audio` 的数量：`info.audio` 是整条技能一份，不同武将条数不同时只能取最大值，
   * 否则条数少的武将会把条数多的武将的候选截断（多出来的候选由 `trimOwnAudioList` 在播放层滤掉）。
   */
  audionameTitleCount(i) {
    let e = 0;
    const t = `${i}|`;
    for (const [o, s] of this._charAudioTitles)
      o.startsWith(t) && (e = Math.max(e, s.length));
    return e;
  }
  /**
   * 为「技能 × 干员」这一组合确定音频来源并写入引擎可识别的位置。
   *
   * - 本地文件存在 → `lib.skill[目标技能].audioname2[干员] = "ext:WhichWay/audio/{语言}:{数量}"`
   * - 本地文件缺失 → 登记在线配音实例（每个干员一份）
   */
  applySkillAudio(i, e) {
    if (!window.whichWaySave.hasSkill(i)) return;
    const t = g.skill[i];
    if (!t) return;
    const o = `${i}|${e}`;
    t.logAudio || (t.logAudio = () => t.audio);
    const s = this.getReferSkill(i), a = g.skill[s];
    if (!a || !window.whichWaySave.hasSkill(s)) {
      this._resolvedAudio.delete(o);
      return;
    }
    this.prepareSkillAudioname(i), this._originalTargetAudio.has(s) || this._originalTargetAudio.set(s, a.audio);
    const n = this._originalTargetAudio.get(s), r = this.normalizeAudio(n);
    if (r && !this.isCountOnlyAudio(r)) {
      const U = this.expandAudioEntries(r);
      if (U?.length) {
        const O = [];
        for (const b of U) {
          const I = O[O.length - 1];
          I && I.voiceId === b.voiceId ? I.titles.push(b.title) : O.push({ skinId: b.voiceId ?? "default", voiceId: b.voiceId, titles: [b.title] });
        }
        this._skinEntries.set(`${i}|${e}`, O);
      } else
        this._skinEntries.delete(`${i}|${e}`);
    } else
      this._skinEntries.delete(`${i}|${e}`);
    const c = this.parseAudioCount(n);
    if (!c) {
      this.clearWebPlay(i, e), this._resolvedAudio.delete(o);
      return;
    }
    c.voices.length && this.cacheSkillVoices(i, e, c.voices);
    const u = this.charAudioTitlesOf(i, e), l = this.skinTitlesOf(i, e), d = this.skinVoicesOf(i, e), f = u?.length ? u : l.length ? l : c.voices, h = u?.length ? [] : l.length ? d : [], p = this.getSkillLang(i, e), y = this.getAudioBaseName(i, e), w = this._audioExistCache.has(m.compilePath(`audio:${p}/${y}1.mp3`));
    w ? this.clearWebPlay(i, e) : p !== "CUSTOM" ? this.setWebPlay(i, e, new ei(i, e, f, y, h)) : (this.clearWebPlay(i, e), console.warn(`[whichWayAudio] 角色 ${e} 的技能 ${i} 的语言设置为 ${p}，但音频文件不存在！`));
    const x = this.getExistingAudioCount(y, p);
    this._originalAudio.has(i) || this._originalAudio.set(i, t.audio);
    const E = this.audionameTitleCount(s), B = this._charAudioTitles.has(`${s}|default`) && !this.hasNativeAudioname(s) ? 0 : c.count, D = E ? Math.max(1, E, B) : x ? Math.max(1, Math.min(x, c.count)) : c.count;
    this._resolvedAudio.set(o, { lang: p, base: y, count: D, exists: w && x > 0 }), t.audio = `ext:WhichWay/audio/${p}:${D}`, this.mirrorSkillLines(i, e, y, p, D), this.fillOnlineLines(i, e, y, p, D);
  }
  /**
   * 在线配音的台词兜底：从 `charword_table` 取文本补到 `#[音频地址]` 上。
   *
   * 背景：本地配音的台词由作者用 `line()` 写（见 packs/hooks.ts），在线配音的角色
   * 往往一条都没写，于是武将卡里台词区是空的、只有语音能播。而明日方舟本身给每句配音
   * 都配了文本（`charword_table`），文案与 PRTS 播的那句完全对应，直接拿来当兜底最省事。
   *
   * **触发条件**：干员有明日方舟 uid（`getVoiceWordkey` 能取到）、配音语言不是 `CUSTOM`
   * （CUSTOM 是本扩展原创干员的自定义录音，明日方舟那边没有对应文本）。
   *
   * 与手动设置的关系：**只补空位、绝不覆盖**（`copyLine` 同款规则）。作者写了就用作者的，
   * 这里多跑几次也不会改掉已有内容；切换配音语言会重跑，文本相同所以幂等。
   *
   * 序号对齐：引擎按 `{前缀}1..N` 生成候选，第 i 条对应 `getSkillVoices()` 返回的第 i 个
   * 配音标题。数组型 `audio` 是作者显式点名的标题，最精确；数字型是启动期从默认池
   * 随机固化的，可能与磁盘上那一条的具体内容有出入——但仍是该技能该干员的真台词，
   * 作为兜底可以接受（总比整块空着强）。
   *
   * ⚠️ **不能只在「本地无文件」时做**：在线配音一旦被下载成本地 mp3，`exists` 就变成 true，
   * 若只在 else 分支补，下次启动台词就全没了（`lib.translate` 是运行期数据、不落盘）。
   * 所以判断依据是「这个干员在这个语言下有没有 charword 文本」，而不是「有没有本地文件」。
   */
  fillOnlineLines(i, e, t, o, s) {
    if (!o || o === "CUSTOM") return;
    const a = this.charAudioTitlesOf(i, e), n = this.skinTitlesOf(i, e), r = a?.length ? a : n.length ? n : this.getSkillVoices(i, e);
    if (!r.length) return;
    const c = a?.length ? [] : this.skinVoicesOf(i, e), u = `ext:WhichWay/audio/${o}/`, l = this.lineAddressNames(i, e, t), d = this.getVoiceWordkey(e, o), f = /* @__PURE__ */ new Map(), h = (p) => {
      const y = p ? this.applyLangVariant(p, o) : d;
      if (!y) return;
      let w = f.get(y);
      return w || (w = _.getVoiceLines(y), f.set(y, w)), Object.keys(w).length ? w : void 0;
    };
    for (let p = 0; p < s; p++) {
      const y = h(c[p]) ?? h(void 0);
      if (!y) continue;
      const w = y[r[p]];
      if (w)
        for (const x of l) {
          const E = `#${u}${x}${p + 1}`;
          g.translate[E] === void 0 && (g.translate[E] = w);
        }
    }
  }
  /**
   * 给语音库名加语言变体后缀 —— **只用于 `charword` 查表**（台词）。
   *
   * ⚠️ 这里的大小写与 {@link compileVoicePath} 里给 URL 用的后缀**故意不同**，两边是两个独立命名空间：
   * - `charword_table` 的键：`char_427_vigil_ITA`、`char_308_swire_CN_TOPOLECT`（**大写**）
   * - PRTS 目录名：`char_427_vigil_ita`、`char_2024_chyue_cn_topolect`（**小写**）
   * 混用会查不到数据（台词为空 / 404）。
   *
   * 意大利语与中文方言的台词是独立录制的，charword 里是另一个目录。皮肤语音与语言变体
   * 理论上可以叠加；实测 22 个皮肤都没有这两种变体，所以叠加时查不到就自动回退基础。
   */
  applyLangVariant(i, e) {
    return e === "CN_TOPOLECT" ? `${i}_CN_TOPOLECT` : e === "ITA" ? `${i}_ITA` : i;
  }
  /**
   * 一个技能在「某个干员名下」可能出现的**文件名候选**（台词的键就是
   * `#ext:WhichWay/audio/{语言}/{候选}{序号}`）。
   *
   * 三个来源缺一不可，去掉任何一个都会让某类技能的台词漏写：
   * - `skill`：作者按技能名写的台词（`line()` 的常规写法）；
   * - `base`：引擎实际使用的文件名前缀。借用配音（`audio: "其它技能"`）时它是引用链终点，
   *   与技能名不同；共享技能启用后缀命名时它还是 `{终点}_{干员}`；
   * - `{skill}_{char}`：`audioname` 命中干员但没触发后缀命名时，引擎仍会追加 `_干员`。
   *
   * @returns 去重后的候选名（保持稳定顺序，便于调试）
   */
  lineAddressNames(i, e, t) {
    const o = /* @__PURE__ */ new Set([i]);
    t && o.add(t);
    const s = Array.isArray(g.skill[i]?.audioname) && g.skill[i].audioname.includes(e) ? `_${e}` : "";
    return s && o.add(`${i}${s}`), o;
  }
  /**
   * 干员在某个配音语言下的台词表键（即 `charword_table` 里 `voiceAsset` 的目录名）。
   *
   * 绝大多数语言共用一个文本（`char_102_texas`），只有意大利语与中文方言有独立文本，
   * 目录名带 `_ITA` / `_CN_TOPOLECT` 后缀——这两种必须分开取，否则会显示成普通话版。
   *
   * @returns 台词表键；该干员不是明日方舟角色、或数据未加载时返回 undefined
   */
  getVoiceWordkey(i, e) {
    const t = v.character(i)?.whichWay?.arknight?.charId;
    if (t)
      return e === "ITA" ? `${t}_ITA` : e === "CN_TOPOLECT" ? `${t}_CN_TOPOLECT` : t;
  }
  /**
   * 把「按技能名注册的台词」镜像到「实际音频地址」上。
   *
   * 引擎取台词的键是 `#[音频地址]`（`get/audio.ts` 的 `textMap`）：地址在默认路径 `skill/`
   * 时会被剥成技能名，所以在 `audio: 2` 阶段写 `#yinghuomrfz1` 是对的。但
   * {@link applySkillAudio} 会把 `info.audio` 改写成 `ext:WhichWay/audio/{语言}:{N}`，
   * 地址随之变成 `ext:WhichWay/audio/{语言}/{技能名}{序号}`，引擎要查的键就是
   * `#ext:WhichWay/audio/{语言}/{技能名}{序号}` —— 与 `line()` / 手写的 `#技能名N`
   * 对不上，结果是 `get.Audio.skill(...).textList` 恒为空：武将卡、千幻聆音的台词都不显示，
   * 而语音照常能播（播放走 fileList，与 textList 无关），因此很难察觉。
   *
   * 这里在改写之后补一次别名：**同名的**键搬到新目录下；另外当引擎给地址加了 `_干员`
   * 后缀（`audioname` 命中，此时仍用不带后缀的 `#技能名N` 写台词），再额外搬一份到带后缀的地址。
   * 只读取 `lib.translate`、不覆盖已存在的地址键，可反复调用（切换配音语言会再跑一遍）。
   *
   * @param skill 技能名（台词通常就按它注册）
   * @param char 干员名（`audioname` 命中时引擎会给地址追加 `_干员`）
   * @param base 引擎实际使用的文件名前缀（见 `getAudioBaseName`，引用链终点可能与 `skill` 不同）
   * @param lang 配音语言（即地址里的目录名）
   * @param count 引擎会生成的候选数量（`audio: true` 为 1、`audio: 2` 为 2……）
   */
  mirrorSkillLines(i, e, t, o, s) {
    const a = `ext:WhichWay/audio/${o}/`, n = this.lineAddressNames(i, e, t);
    for (const c of n) {
      this.copyLine(`#${c}`, `#${a}${c}`);
      for (let u = 1; u <= s; u++) this.copyLine(`#${c}${u}`, `#${a}${c}${u}`);
    }
    const r = Array.isArray(g.skill[i]?.audioname) && g.skill[i].audioname.includes(e) ? `_${e}` : "";
    if (r) {
      this.copyLine(`#${i}`, `#${a}${i}${r}`);
      for (let c = 1; c <= s; c++) this.copyLine(`#${i}${c}`, `#${a}${i}${r}${c}`);
    }
  }
  /**
   * 共享技能跨配音语言时的台词兜底。
   *
   * `lib.skill[skill].audio` 只能写一个语言目录（实际是最后一个处理干员的语言），而引擎
   * `get.Audio.skill({ skill, player })` 永远按这个全局路径查 `#ext:WhichWay/audio/{语言}/{技能}_{干员}{i}`。
   * 干员自己的台词是由 `mirrorSkillLines` / `fillOnlineLines` 写在其本人语言目录下的，于是
   * 最后一个干员语言不同的共享技能（如砥石）会让其他干员的台词全部查不到（武将卡显示「无台词」，
   * 语音却仍能通过在线音源播放）。这里在初始化收尾时把每位干员自己语言下的台词再补一份到
   * 当前全局路径；只补空位、不覆盖已有键，重复调用幂等。
   */
  mirrorSkillLinesToGlobalPath(i, e) {
    const t = this.getReferSkill(i), o = g.skill[t];
    if (!o || typeof o.audio != "string") return;
    const s = o.audio.match(/^(.*):(\d+)$/);
    if (!s) return;
    const [, a, n] = s, r = Number(n);
    if (!Number.isFinite(r) || r <= 0) return;
    const u = `ext:WhichWay/audio/${this.getSkillLang(i, e)}/`;
    if (u === `${a}/`) return;
    const l = this.getAudioBaseName(i, e);
    for (let d = 1; d <= r; d++)
      this.copyLine(`#${u}${l}${d}`, `#${a}/${l}${d}`);
  }
  /** 台词别名：`to` 尚未登记时，把 `from` 的台词复制过去（`from` 不存在就什么都不做） */
  copyLine(i, e) {
    const t = g.translate[i];
    typeof t == "string" && g.translate[e] === void 0 && (g.translate[e] = t);
  }
  /**
   * 解析 `audio` 配置得到音频数量与（可选的）配音标题列表。
   *
   * 统一走 {@link normalizeAudio}：数组先归一化成 `{ default: [...] }`，
   * 之后只有「对象形态」一条处理路径。
   */
  parseAudioCount(i) {
    const e = this.normalizeAudio(i);
    if (!e) return;
    if (this.isCountOnlyAudio(e)) {
      const o = e.default;
      return { count: Math.max(1, o), voices: [] };
    }
    const t = this.expandAudioEntries(e);
    if (t)
      return { count: t.length, voices: t.map((o) => o.title) };
  }
  // ============ 按皮肤指定语音（audio 为对象） ============
  //
  // 归一化：**只处理对象形态**。
  //   audio: ["作战中1","作战中2"]        ⇒ { default: ["作战中1","作战中2"] }
  //   audio: 2 / true                     ⇒ { default: 2 }（数字保持数字，语义交给下游）
  // 对象形态：key = 皮肤 id 或 "default"，value = 该皮肤下要用到的语音条目。
  //   同一个标题可以出现在多个皮肤下（残余的「部署1」与基础的「部署1」是两条不同的音频）。
  /**
   * 「技能|干员」→ 归一化后的「肤色 id → 条目列表」。
   *
   * 为什么单独存表、而不是塞进 `info.audio`：
   * `lib.skill[x].audio` 必须保持**字符串**形态（`ext:WhichWay/audio/{语言}:{N}`），
   * 因为扩展内有多处代码对它做字符串操作（`nonameEx/custom/skill.ts` 的 `getSkillAudioPath`、
   * `char_1044_hsgma2.ts` 的 `logAudio`，都是 `path.replace(path.slice(-2), "")`），
   * 一旦变成数组就会当场抛错。皮肤信息只影响「取哪条 URL」，与引擎解析路径无关，因此旁路存放。
   *
   * 这里的 key 已从**皮肤 id** 解析成**语音库目录名**（`voiceId`），`undefined` 表示基础语音。
   */
  _skinEntries = /* @__PURE__ */ new Map();
  /**
   * 该 (技能, 干员) 归一化后的条目组（按皮肤分组）。
   *
   * 返回的是**展开后的扁平序列**：把每个皮肤下的条目依次摊平，每条带上它的语音库，
   * 顺序即最终 `fileList` 的顺序。这样「残余的部署1」和「基础的部署1」会各占一个下标，
   * 互不覆盖。
   */
  skinVoicesOf(i, e) {
    const t = this._skinEntries.get(`${i}|${e}`);
    if (!t?.length) return [];
    const o = [];
    for (const s of t) for (let a = 0; a < s.titles.length; a++) o.push(s.voiceId);
    return o;
  }
  /** 该 (技能, 干员) 展开后的配音标题序列（与 `skinVoicesOf` 等长） */
  skinTitlesOf(i, e) {
    const t = this._skinEntries.get(`${i}|${e}`);
    return t?.length ? t.flatMap((o) => o.titles) : [];
  }
  /**
   * 把 `audio` 归一化成**对象形态**（key = 皮肤 id 或 `"default"`，value = 条目列表）。
   *
   * 这是本模块唯一接受的输入形态，其它写法都当语法糖先转过来：
   * ```ts
   * audio: ["作战中1", "作战中2"]   // 语法糖
   * // ⇒ { default: ["作战中1", "作战中2"] }
   *
   * audio: { default: ["部署1"], "char_003_kalts@boc#6": ["部署1"] }
   * // 同一个标题「部署1」在两个皮肤下各有一条，谁都不会覆盖谁
   * ```
   *
   * 数字 / 布尔的处理：`audio: 2` 表示「用默认池随机挑 2 条」，没有标题可言，
   * 因此转成 `{ default: 2 }`，由下游按「数字 = 数量」处理（见 {@link isCountOnlyAudio}）。
   *
   * @returns 归一化后的对象；无法识别时返回 undefined
   */
  normalizeAudio(i) {
    if (i === !1 || i === void 0 || i === null) return;
    if (typeof i == "number") return { default: i };
    if (i === !0) return { default: 1 };
    if (Array.isArray(i)) return { default: i.map(String) };
    if (typeof i == "string") {
      const t = i.match(/:(\d+)$/);
      return t ? { default: parseInt(t[1]) } : void 0;
    }
    if (typeof i != "object") return;
    const e = {};
    for (const [t, o] of Object.entries(i))
      typeof o == "string" ? e[t] = [o] : typeof o == "number" ? e[t] = o : Array.isArray(o) && (e[t] = o.map(String));
    return Object.keys(e).length ? e : void 0;
  }
  /** 归一化结果是否只有数量、没有具体标题（`audio: 2` 这类） */
  isCountOnlyAudio(i) {
    const e = Object.keys(i);
    return e.length === 1 && e[0] === "default" && typeof i.default == "number";
  }
  /**
   * 展开成引擎可用的扁平序列：`[{ title, voiceId }]`。
   *
   * - `"default"` 组不解析语音库（`voiceId` 为 undefined，即干员自己的）；
   * - 其它组按 `skinId → voiceId` 解析。⚠️ **查不到就抛错、不要兜底**：
   *   这是作者写错了皮肤 id 或 `skin_table` 没加载，属于必须暴露的配置错误。
   *   静默降级/丢弃只会让「配音不响」变成查不出原因的悬案。
   * - 组内顺序 = 作者书写顺序；组间顺序 = 对象键顺序，但 `default` 始终排在最前
   *   （保证「基础语音」在下标 0..N 起点，便于人工排查）。
   *
   * @returns 扁平条目序列；数量形态（没有标题）时返回 undefined
   */
  expandAudioEntries(i) {
    const e = Object.keys(i);
    e.sort((o, s) => o === "default" ? -1 : s === "default" ? 1 : 0);
    const t = [];
    for (const o of e) {
      const s = i[o];
      if (typeof s == "number") return;
      if (!s.length) continue;
      let a;
      if (o !== "default" && (a = this.getVoiceIdBySkinId(o), a === void 0))
        throw new Error(`[whichWayAudio] 皮肤 ${o} 找不到对应语音库：skin_table 未加载，或该皮肤没有专属语音（voiceId 为空）`);
      for (const n of s) t.push({ title: n, voiceId: a });
    }
    return t.length ? t : void 0;
  }
  /**
   * 把作者写的 **skinId** 解析成 **voiceId**（真正的语音库目录名）。
   *
   * 这两者几乎总是不同（22 个有语音的皮肤里 22 个都不同）：
   * ```
   * char_003_kalts@boc#6     → char_003_kalts_boc#6   （残余）
   * char_311_mudrok@summer#6 → char_311_mudrok#1      （多个皮肤共用一个语音库）
   * ```
   * 数据来自 `skin_table.charSkins[].voiceId` 的精简映射（见 arknight 模块）。
   *
   * @param skinId 作者写的皮肤 id
   * @returns 语音库目录名；查不到时返回 undefined（调用方按基础语音处理）
   */
  getVoiceIdBySkinId(i) {
    return _.getSkinVoiceId(i);
  }
  /**
   * 把 voiceId 拼成 PRTS 的目录名。
   *
   * PRTS 的路径规则与 skinId 不同：`@` → `_`，`#` → **`__`（双下划线）**。
   * ```
   * char_003_kalts_boc#6 → char_003_kalts_boc__6
   * ```
   * 已实测：22 个皮肤 × 4 种语言共 88 个组合全部 200。
   */
  prtsVoiceDir(i) {
    return i.replace(/@/g, "_").replace(/#/g, "__");
  }
  /**
   * 该技能在该干员名下的本地文件名前缀。
   *
   * 引擎在解析路径时用的是**引用链终点技能名**，并在 audioname 命中该干员时追加 `_干员`，
   * 这里必须与之完全一致，否则存在性判断与下载文件名都会错位。
   */
  getAudioBaseName(i, e) {
    const t = this.getReferSkill(i);
    if (this._suffixSkills.has(i)) return `${t}_${e}`;
    const o = g.skill[t];
    return o && Array.isArray(o.audioname) && o.audioname.includes(e) ? `${t}_${e}` : t;
  }
  /**
   * 取 (技能, 干员) 的在线配音标题；数字型 audio 从中随机抽取并持久化，保证每次选中一致
   */
  getSkillVoices(i, e) {
    const t = `${i}_${e}`, o = this._voiceCache.get(t);
    if (o) return o;
    const s = k.onlineVoicesTitle[t];
    if (Array.isArray(s) && s.length)
      return this._voiceCache.set(t, s), s;
    const a = this.parseAudioCount(g.skill[this.getReferSkill(i)]?.audio);
    let n, r = !1;
    if (a?.voices.length)
      n = a.voices.slice();
    else {
      const c = Math.max(1, Math.min(a?.count ?? 2, j.length));
      n = j.randomGets(c), r = !0;
    }
    return this.cacheSkillVoices(i, e, n, r);
  }
  /** 固化 (技能, 干员) 的在线配音标题 */
  cacheSkillVoices(i, e, t, o = !1) {
    const s = `${i}_${e}`;
    return this._voiceCache.set(s, t), k.onlineVoicesTitle[s] = t, o && C.saveConfig("audioConfig", k), t;
  }
  // ============ 在线配音表 ============
  getWebPlay(i, e) {
    return this._webPlayMap.get(i)?.get(e);
  }
  setWebPlay(i, e, t) {
    let o = this._webPlayMap.get(i);
    o || this._webPlayMap.set(i, o = /* @__PURE__ */ new Map()), o.set(e, t);
  }
  clearWebPlay(i, e) {
    this._webPlayMap.get(i)?.delete(e);
  }
  /**
   * 按玩家查找在线配音实例：依次尝试 name/name1/name2/显示名，再回退到引用技能
   */
  findWebPlay(i, e) {
    const t = N(e), o = this.getReferSkill(i);
    for (const s of i === o ? [i] : [i, o])
      for (const a of t) {
        const n = this.getWebPlay(s, a);
        if (n) return n;
      }
  }
  /**
   * 按 (技能, 干员) 查找解析好的本地音频信息。
   *
   * 共享技能的全局 info.audio 只可能保留最后处理的干员语言；这里提供每个干员自己的
   * 语言目录、文件名前缀与音频条数，播放钩子据此纠正被覆盖的路径。
   */
  findResolvedAudio(i, e) {
    const t = this.getReferSkill(i);
    for (const o of N(e)) {
      const s = this._resolvedAudio.get(`${i}|${o}`) || this._resolvedAudio.get(`${t}|${o}`);
      if (s) return s;
    }
  }
  /** 构造某个 (技能, 干员) 的本地候选文件列表；本地没有文件时返回 undefined */
  getPerCharLocalAudioFiles(i, e) {
    const t = this.findResolvedAudio(i, e);
    if (!(!t?.exists || t.count <= 0))
      return Array.from({ length: t.count }, (o, s) => `ext:WhichWay/audio/${t.lang}/${t.base}${s + 1}.mp3`);
  }
  /**
   * 取 audioname2 中命中该玩家的配置值。
   *
   * 引擎原生 audioname2 用于"按角色覆盖 audio"，命中后通常为以下几种：
   * - 干员代码写的「借用别的技能配音」（`info.audioname2[player.name] = "bianyimrfz"`）→
   *   需要转交那个技能处理，否则在线配音会播错人；
   * - 其它（如引用核心技能）→ 交回引擎。
   *
   * 注意：**本地配音的路径不再走 audioname2**（会与"技能别名"语义冲突，
   * 并会让千幻聆音等扩展崩溃）——本地路径由 `info.audio` 覆写 + `info.audioname`
   * 数组按角色追加后缀共同完成。
   */
  getAudioname2Value(i, e) {
    const t = i?.audioname2;
    if (t)
      for (const o of N(e)) {
        const s = t[o];
        if (typeof s == "string") return s;
      }
  }
  // ============ 引擎 API 覆盖 ============
  async override() {
    await M.appendHook("game.trySkillAudio", {
      //⚠ 这里**必须是同步函数**：appendHook 的同步包装层用 `beforeResult === false` 判断是否短路
      //（override/index.js:116），而 async 函数返回的是 Promise，`return false` 永远拦不住引擎。
      //一旦拦不住，在线配音就会既走扩展的 web.play() 又走引擎的本地文件请求（刷 404），
      //并且下面拦截重复配音的 `return false` 也会一并失效。
      before: function(i, e, t, o, s, a) {
        if (!g.config.background_speak)
          return !1;
        const n = A.getReferSkill(i);
        if (window.whichWaySave.hasSkill(i) || window.whichWaySave.hasSkill(n)) {
          if (A.isRepeatedSkillAudio(i, e, t))
            return console.log(`[驶舰之向] 已拦截重复的技能配音：${i} / ${typeof e == "string" ? e : v.name(e)}`), !1;
          A.markSkillAudioPlayed(i, e);
        }
        const r = s || g.skill[n], c = s || g.skill[i];
        if (!r || !c || c.direct && !t || g.skill.global.includes(i) && !c.forceaudio)
          return !1;
        const u = A.getAudioname2Value(c, e);
        if (u !== void 0)
          return u !== i && !u.startsWith("ext:") && window.whichWaySave.hasSkill(u) ? (S.trySkillAudio(u, e, t, !0, void 0, a), !1) : void 0;
        const l = A.findWebPlay(i, e);
        if (l && !l.useLocalAudio)
          return l.play(), !1;
        if (!s) {
          const d = A.findResolvedAudio(i, e), f = g.skill[n], h = typeof f?.audio == "string" ? f.audio : "";
          if (d?.exists && d.count > 0 && !h.startsWith(`ext:WhichWay/audio/${d.lang}:`)) {
            const p = A.getPerCharLocalAudioFiles(i, e);
            if (p?.length)
              return S.tryAudio({ audioList: p }), !1;
          }
        }
      }
    }), await M.appendHook("game.tryDieAudio", {
      before: function(i) {
        const e = typeof i == "string" ? i : i ? v.name(i) : void 0;
        if (!e) return;
        const t = v.character(e);
        if (t?.whichWay?.dieAudio && !C.config("useLocalAudio"))
          return t.whichWay.dieAudio.play(), !1;
      }
    }), await M.appendHook("game.tryAudio", {
      //必须是同步函数：appendHook 的同步包装层用数组替换参数
      before: function(i) {
        if (!i || typeof i != "object" || Array.isArray(i)) return;
        const e = i.audioList;
        if (!Array.isArray(e) || !e.length) return;
        A.auditEngineAudioList(e);
        const t = A.trimOwnAudioList(e);
        if (t != null)
          return [{ ...i, audioList: t }];
      }
    }), await M.appendHook("game.playAudio", {
      //必须是同步函数：appendHook 的同步包装层用 `beforeResult === false` 判短路、用数组替换参数
      before: function(...i) {
        const e = i.length === 1 ? i[0] : void 0;
        if (!(!e || typeof e != "object" || Array.isArray(e)) && A.isOwnAudioPath(e.path))
          return [{ ...e, onError: A.wrapSkillAudioError(e.path, e.onError) }];
      }
    });
  }
  // ============ 对外 API ============
  /**
   * 检查音频文件夹是否存在，不存在则创建
   *
   * 已并入 ensureAudioCache：建目录与扫描在同一次扁平遍历中完成，不再各自发起 IPC。
   */
  async checkAudioFolder() {
    await this.ensureAudioCache();
  }
  /**
   * 下载音频
   * @param {string} skill 技能名
   * @param {string} char 角色名
   * @param {string[]} urls 音频地址
   * @param {string} [lang] 配音语言
   * @param {boolean} [dieAudio=false] 是否是死亡音频
   */
  async downloadAudio(i, e, t, o, s = !1) {
    if (t === void 0) throw new Error("url is undefined");
    o === void 0 && (o = this.getCharacterLang(e));
    const a = m.compilePath(`audio:${o}${s ? "/die" : ""}/`), n = s ? e : this.getAudioBaseName(i, e), r = `json:cache/audio-download/${Date.now()}_${Math.random().toString(36).slice(2, 8)}/`, c = [], u = [];
    try {
      for (let d = 0; d < t.length; d++) {
        const f = `${n}${d + 1}.mp3`, h = `${d + 1}.mp3`;
        if (!await m.download(t[d], r, h)) throw new Error(`下载失败：${f}`);
        const y = `${r}${h}`;
        if (c.push(y), !await m.isLikelyAudioFile(y))
          throw new Error(`下载内容不是有效音频：${f}`);
        const w = await S.promises.readFile(m.compilePath(y));
        u.push({ file: f, data: w });
      }
      const l = /* @__PURE__ */ new Map();
      for (const d of u)
        try {
          l.set(d.file, await S.promises.readFile(m.compilePath(`${a}${d.file}`)));
        } catch {
          l.set(d.file, void 0);
        }
      try {
        for (const d of u)
          await S.promises.writeFile(d.data, a, d.file);
      } catch (d) {
        for (const f of u)
          try {
            const h = l.get(f.file);
            h !== void 0 ? await S.promises.writeFile(h, a, f.file) : await m.removeFile(`${a}${f.file}`);
          } catch (h) {
            console.error(`[whichWayAudio] 回滚音频文件 ${f.file} 失败`, h);
          }
        throw d;
      }
      for (const d of u) {
        const f = `${a}${d.file}`;
        this._addAudioCacheEntry(f), L.showToast(`下载${d.file}成功`), L.removeToastById(`whichWayAudioDownLoad_${d.file}`);
      }
    } catch (l) {
      throw L.showToast(`下载配音失败：${l?.message ?? l}`, 3e3, "topRight"), l;
    } finally {
      for (const l of c) await m.removeFile(l);
    }
    s ? this.initDieAudio(v.character(e), e) : await this.initAudio(i, e);
  }
  /**
   * 获取所有缺失配音的信息列表
   * @param {boolean} [allLangs=false] 是否获取所有可用语言的配音，而不仅仅是当前语言
   * @returns {Promise<Array<{type: 'skill'|'die', skill?: string, char: string, urls: string[], lang: string}>>}
   */
  async getMissingAudioList(i = !1) {
    await this.ensureAudioCache();
    const e = [];
    for (const t of window.whichWaySave.allCharacters) {
      const o = this.getAudioSkills(t);
      if (!o.length) continue;
      const s = _.getAviableLangs(t) || [], a = this.getCharacterLang(t), n = i ? s.filter((r) => r !== "CUSTOM") : [a];
      if (n.length) {
        for (const r of o) {
          if (!window.whichWaySave.hasSkill(r)) continue;
          const c = this.getAudioBaseName(r, t), u = this.charAudioTitlesOf(r, t), l = this.skinTitlesOf(r, t), d = u?.length ? u : l.length ? l : this.getSkillVoices(r, t), f = u?.length ? [] : this.skinVoicesOf(r, t);
          for (const h of n)
            h === "CUSTOM" || !d.length || d.every((y, w) => this._audioExistCache.has(m.compilePath(`audio:${h}/${c}${w + 1}.mp3`))) || e.push({
              type: "skill",
              skill: r,
              char: t,
              urls: d.map((y, w) => this.compileVoicePath(t, h, y, f[w])),
              lang: h
            });
        }
        for (const r of n) {
          if (r === "CUSTOM") continue;
          const c = this.dieTitlesOf(t), u = c.length ? c : [W], l = this.dieVoicesOf(t);
          u.every((f, h) => this._audioExistCache.has(m.compilePath(`audio:${r}/die/${t}${h + 1}.mp3`)) || h === 0 && this.hasLegacyDieAudio(t, r)) || e.push({
            type: "die",
            char: t,
            urls: u.map((f, h) => this.compileVoicePath(t, r, f, l[h])),
            lang: r
          });
        }
      }
    }
    return e;
  }
  /**
   * 显示下载模式选择对话框
   * @returns {Promise<boolean|null>} 用户选择：true=下载所有语言，false=仅下载当前语言，null=取消
   */
  async showDownloadModeDialog() {
    return new Promise((i) => {
      const e = document.createElement("div");
      document.body.appendChild(e);
      const t = Z(ni, {
        onSelect: (o) => {
          t.unmount(), e.remove(), i(o);
        },
        onClose: () => {
          t.unmount(), e.remove(), i(null);
        }
      });
      t.mount(e);
    });
  }
  /**
   * 一键下载所有缺失配音
   * @param {Function} [onProgress] 进度回调函数 (current: number, total: number, info: string) => void
   * @param {boolean} [allLangs] 是否下载所有语言，true=所有语言，false=仅当前语言
   */
  async downloadAllMissingAudio(i, e) {
    const t = await this.getMissingAudioList(e ?? !1);
    if (t.length === 0) {
      L.showToast("没有发现缺失的配音文件", 3e3, "topRight", "whichWayAudioDownloadAll");
      return;
    }
    const o = e ? "所有可用语言" : this.getCharacterLang(t[0]?.char);
    L.showToast(`发现 ${t.length} 个缺失配音（${o}），开始下载...`, 5e3, "topRight", "whichWayAudioDownloadAll");
    let s = 0, a = 0, n = 0;
    const r = 4;
    let c = 0;
    const u = Array.from({ length: Math.min(r, t.length) }, async () => {
      for (; ; ) {
        const d = c++;
        if (d >= t.length) return;
        const f = t[d], h = ++n;
        i && i(h, t.length, `正在下载 ${f.char}${f.skill ? ` - ${f.skill}` : " 死亡配音"} [${f.lang}]`);
        try {
          await this.downloadAudio(f.skill || "", f.char, f.urls, f.lang, f.type === "die"), s++;
        } catch (p) {
          a++, console.warn(`下载失败: ${f.char}${f.skill ? ` - ${f.skill}` : " 死亡配音"}`, p);
        }
      }
    });
    await Promise.all(u);
    const l = `下载完成！成功 ${s} 个${a > 0 ? `，失败 ${a} 个` : ""}`;
    L.showToast(l, 5e3, "topRight", "whichWayAudioDownloadAll");
  }
  /**
   * 获取技能的配音语言
   * @param {string} skill 技能名
   * @param {string} char 角色名
   * @returns {string} 技能的配音语言
   */
  getSkillLang(i, e) {
    if (e === void 0 || i === void 0) throw new Error("char or skill is undefined");
    const t = `${i}|${e}`, o = this._skillLangCache.get(t);
    if (o !== void 0) return o;
    let s;
    if (!this.inArknightChars(e))
      s = "CUSTOM";
    else {
      const a = this.getCharacterLang(e) || k.default, n = k.custom[e];
      n ? s = this.getAudioSkills(e).includes(i) ? n.lang : a : s = a;
    }
    return this._skillLangCache.set(t, s), s;
  }
  /** inArknightChars 的记忆化包装（内部是数组 includes，逐个调用是 O(n²)） */
  inArknightChars(i) {
    let e = this._inArkCache.get(i);
    return e === void 0 && (e = _.inArknightChars(i), this._inArkCache.set(i, e)), e;
  }
  /**
   * 当前正在播放的「试听」音频.
   *
   * 技能面板 / 配音设置里的试听按钮是**手动触发的单次播放**，与技能结算无关，
   * 因此由扩展自己持有实例，才能做到「再点一次就停」「点另一条先停这一条」。
   * 同一时刻只保留一条，避免两段配音叠在一起。
   */
  _previewAudio;
  /** 当前试听的定位（技能 / 干员 / 第几条）；`line` 为空表示「整个技能随机一条」 */
  _previewTarget;
  /** 试听开始 / 停止 / 自然结束时通知界面还原图标 */
  _previewListeners = /* @__PURE__ */ new Set();
  /**
   * 播放技能音频（试听，随机一条，无视 trySkillAudio 的限制）。
   *
   * 与自动播放的区别：**返回值可用于反向停止**，并且会通知 {@link onPreviewChange}
   * 的订阅者，让界面把 Play 图标切成 Pause。
   *
   * @param skill 技能名
   * @param name 干员名
   * @returns 本次播放的音频实例；无音可播时返回 undefined
   */
  playSkillAudio(i, e) {
    this.stopPreviewAudio();
    const t = this.findWebPlay(i, e);
    if (t) {
      const a = t.play();
      return a && this.trackPreview(a, { skill: i, name: e }), a;
    }
    const o = this.getPerCharLocalAudioFiles(i, e) || v.Audio.skill({ skill: i, player: e }).fileList;
    this.clearAudioDedupe(o);
    const s = S.tryAudio({ audioList: o });
    return s && this.trackPreview(s, { skill: i, name: e }), s;
  }
  /**
   * 清掉引擎对这批音频的「1 秒内不重复播」记录。
   *
   * `game.playAudio` 在开头有 `if (!lib.config.repeat_audio && _status.skillaudio.includes(parsedPath)) return;`
   * —— 它本意是防止技能反复触发时刷屏，但试听按钮是**用户明确点的一次**：
   * 点了播放、停掉、又点一次，若落在 1 秒内就会被这条规则静默吞掉，表现为「按钮没反应」。
   * 这里按引擎同一套路径归一化后把记录摘掉，只影响本扩展自己点名要播的那几条。
   */
  clearAudioDedupe(i) {
    const e = z.skillaudio;
    if (!(!Array.isArray(e) || !e.length))
      for (const t of i) {
        if (typeof t != "string" || !t) continue;
        const o = t.startsWith("ext:") ? t.replace(/^ext:/, "extension/") : `audio/${t}`, s = e.indexOf(o);
        s >= 0 && e.splice(s, 1);
      }
  }
  /**
   * 播放技能的**指定**一条配音（试听用）。
   *
   * 「单独播放某条语音」必须按序号精确取文件，因此不能走 `game.tryAudio`（它随机取一条）：
   * 这里直接拿 `get.Audio.skill(...).fileList[line]` 交给 `game.playAudio`。
   * 在线配音（PRTS）没有稳定的"第几条"映射，退化为 {@link playSkillAudio} 的随机播放。
   *
   * @param skill 技能名
   * @param name 干员名
   * @param line 第几条（从 0 开始，对应 `audioList` 的下标）
   * @param player 可选的完整 player 对象（需要带皮肤名时由调用方传入）
   * @returns 本次播放的音频实例；该序号没有音频时返回 undefined
   */
  playSkillLineAudio(i, e, t, o) {
    this.stopPreviewAudio();
    const s = this.findWebPlay(i, e);
    if (s) {
      const r = s.playLine(t);
      return r && this.trackPreview(r, { skill: i, name: e, line: t }), r;
    }
    let a = this.getPerCharLocalAudioFiles(i, e)?.[t];
    if (!a)
      try {
        a = v.Audio.skill({ skill: i, player: o || e }).fileList[t];
      } catch (r) {
        console.warn(`[whichWayAudio] 取技能 ${i} 的第 ${t + 1} 条配音失败：`, r);
        return;
      }
    if (!a) return;
    this.clearAudioDedupe([a]);
    const n = S.playAudio({ path: a, addVideo: !1 });
    return n && this.trackPreview(n, { skill: i, name: e, line: t }), n;
  }
  /**
   * 接管一个正在播放的音频：登记为当前试听、挂上结束回调。
   *
   * 只在 `ended` / `error` 上收回图标（`pause` 不收回：主动暂停也走 `pause`，
   * 而那是 {@link stopPreviewAudio} 自己触发的，收回交给调用方统一处理）。
   */
  trackPreview(i, e) {
    this._previewAudio = i, this._previewTarget = e;
    const t = () => {
      this._previewAudio === i && (this._previewAudio = void 0, this._previewTarget = void 0, this.emitPreviewChange());
    };
    i.addEventListener("ended", t), i.addEventListener("error", t), this.emitPreviewChange();
  }
  /**
   * 停止当前试听。可重复调用（没有在播时什么也不做）。
   *
   * @returns 是否确实停掉了一条
   */
  stopPreviewAudio() {
    const i = this._previewAudio;
    return i ? (this._previewAudio = void 0, this._previewTarget = void 0, this.silenceAudio(i), this.emitPreviewChange(), !0) : !1;
  }
  /**
   * 让一条音频立刻静音并不可再自行响起。
   *
   * 不能只 `pause()`：`game.playAudio` 的 src 是**异步**挂上去的，而它同时设了
   * `autoplay = true` 并在 `oncanplay` 里无条件 `audio.play()`。若用户在加载完成前就点了停止，
   * 单靠 pause 会在 canplay 到达时又把声音放出来。因此这里把 autoplay 关掉、把 oncanplay 摘掉。
   * 不动 `src`：清 src 会触发 error → 引擎 onError 重试链，反而更糟。
   */
  silenceAudio(i) {
    try {
      i.autoplay = !1, i.oncanplay = null, i.pause(), i.currentTime = 0, i.remove();
    } catch {
    }
  }
  /** 当前试听的定位（技能 / 干员 / 第几条）；没有在播时返回 undefined */
  getPreviewTarget() {
    if (!(!this._previewAudio || !this._previewTarget))
      return { ...this._previewTarget };
  }
  /**
   * 该 (技能, 干员) 的试听是否正在播放（不区分第几条）。
   *
   * 只认「登记在案的实例」而不看 `audio.paused`：`game.playAudio` 的 `src` 是异步挂上的，
   * 点击后到真正开始播放之间 `paused` 恒为 true，用它判断会让图标迟迟不切换。
   * 结束（`ended`）与出错（`error`）都会在 {@link trackPreview} 里清掉登记，状态不会滞留。
   */
  isPreviewPlaying(i, e) {
    const t = this._previewTarget;
    return !this._previewAudio || !t ? !1 : t.skill === i && t.name === e;
  }
  /**
   * 订阅「试听状态变化」（开始 / 暂停 / 自然结束都会通知）。
   *
   * @returns 取消订阅的函数
   */
  onPreviewChange(i) {
    return this._previewListeners.add(i), () => this._previewListeners.delete(i);
  }
  emitPreviewChange() {
    for (const i of this._previewListeners)
      try {
        i();
      } catch (e) {
        console.warn("[whichWayAudio] 试听状态回调出错：", e);
      }
  }
  /**
   * 扩展技能组
   */
  expandSkills(i) {
    const e = [...i];
    for (const t of i) {
      const o = g.skill[t];
      if (!o) continue;
      const s = o.audio;
      if (window.whichWaySave.hasSkill(s) && e.push(this.getReferSkill(s)), o.derivation) {
        const a = Array.isArray(o.derivation) ? o.derivation : [o.derivation];
        for (const n of a)
          window.whichWaySave.hasSkill(n) && e.push(this.getReferSkill(n));
      }
    }
    return e;
  }
  /**
   * 获取角色的配音语言
   * @param {string} char 角色名
   * @param {boolean} [translate=false] 是否翻译
   * @returns {string} 角色的配音语言
   */
  getCharacterLang(i, e = !1) {
    if (i === void 0) throw new Error("char is undefined");
    let t = this._charLangCache.get(i);
    if (t === void 0) {
      const o = k.custom[i];
      if (o)
        t = o.lang;
      else {
        const s = this.getCharacterAvailableLang(i);
        s.length ? s.includes(k.default) ? t = k.default : t = s[0] : t = "CUSTOM";
      }
      this._charLangCache.set(i, t);
    }
    return e ? _.getVoiceLangTranslation(t) : t;
  }
  /**
   * 获取角色可用的配音语言
   * @param {string} char 角色名
   * @returns {string[]} 角色可用的配音语言
   */
  getCharacterAvailableLang(i) {
    return v.character(i)?.whichWay?.arknight?.avaiableLangs || [];
  }
  /**
   * 技能的音频是否存在（同步版本，需先 ensureAudioCache）
   * @param {string} skill 技能名,如果是死亡配音此参数没有意义
   * @param {string} char 角色名
   * @param {boolean} [dieAudio=false] 是否是死亡音频
   */
  exsitAudioSync(i, e, t = !1) {
    if (!this._audioExistCache) return !1;
    if (t) {
      const a = this.getCharacterLang(e);
      return this.getExistingDieAudioCount(e, a) > 0 || this.hasLegacyDieAudio(e, a);
    }
    const o = this.getSkillLang(i, e), s = this.getAudioBaseName(i, e);
    return this._audioExistCache.has(m.compilePath(`audio:${o}/${s}1.mp3`));
  }
  /**
   * 对账「引擎要播放的候选音频」与「本地实际存在的文件」，有缺失时在控制台报警。
   *
   * ⛔ **只对本扩展语音生效**：本体技能（如 `skill/wfyuyan1.mp3`）与其它扩展的音频不在扩展的
   * 存在性缓存（`_audioExistCache`）里，让它们参与对账只会被误报成“全部缺失”。
   * 因此这里先用 `toAudioCacheKey()`（与 `game.playAudio` 熔断钩子共用同一套归一化）
   * 筛出属于本扩展的候选；一条都筛不出来就直接返回，不做任何对账与打印。
   *
   * 排查价值：`info.audio` 里的数量与磁盘文件数应当一致（`applySkillAudio` 已按实际文件数写入）。
   * 这里报出来就意味着两者对不上（下载不完整、文件被手工删过、语言切换后缓存过期…），
   * 播放已被 `trimOwnAudioList` 兜住不会循环重试，但听众会听到比预期少的变体。
   *
   * @param audioList `game.tryAudio` 收到的候选（各入口一律是 `fileList` 字符串数组）
   */
  auditEngineAudioList(i) {
    if (!this._audioExistCache || !Array.isArray(i) || !i.length) return;
    const e = [];
    for (const s of i) {
      const a = this.toAudioCacheKey(s);
      a && e.push({ file: s, key: a });
    }
    if (!e.length) return;
    const t = e.filter((s) => !this._audioExistCache.has(m.compilePath(s.key))).map((s) => s.file);
    if (!t.length) return;
    const o = e.map((s) => s.file).join(",");
    this._auditedKeys.has(o) || (this._auditedKeys.add(o), console.warn(`[whichWayAudio] 本扩展的 ${e.length} 条候选语音里有 ${t.length} 条在本地找不到（${t.length < e.length ? "部分缺失：播放已裁剪为一条确实存在的文件，但配音变体数量与技能配置不一致" : "全部缺失：本次不播放，若该干员应本地配音请检查下载是否完整"}）。候选与缺失项如下：`, { 候选: e.map((s) => s.file), 缺失: t }));
  }
  /**
   * 该 (技能, 干员) 本地**连续存在**的音频文件数（从 1 开始数到第一个缺失为止）。
   *
   * 用于写入 `info.audio` 的数量：引擎按这个数量生成候选路径 `{前缀}1.mp3 ... {前缀}N.mp3`，
   * 只要其中混入缺失文件就会触发 `game.tryAudio` 的无限重试，所以数量必须与磁盘实际文件数一致。
   */
  getExistingAudioCount(i, e) {
    if (!this._audioExistCache) return 0;
    let t = 0;
    for (; t < 32; ) {
      const o = `${i}${t + 1}.mp3`;
      if (!this._audioExistCache.has(m.compilePath(`audio:${e}/${o}`))) break;
      t++;
    }
    return t;
  }
  /**
   * 剥离各种前缀，把音频路径归一化成扩展内的相对路径（`WhichWay/...`）。
   *
   * 扩展语音在不同入口的写法不同，必须都能归一化到同一形态：
   * - 技能语音：`ext:WhichWay/audio/{语言}/{技能}{序号}.mp3`（引擎会把 `ext:` 换成 `extension/`）
   * - 阵亡语音：`whichWayFile.compilePath("audio:...")` 产物，形如 `${lib.assetURL}extension/WhichWay/audio/...`
   * - 其它扩展改写后可能出现 `../extension/WhichWay/audio/...`
   *
   * @returns 归一化后的路径；入参不是字符串或为空时返回 undefined
   */
  normalizeOwnPath(i) {
    if (typeof i != "string" || !i) return;
    let e = i;
    e.startsWith("../") && (e = e.slice(3));
    const t = g.assetURL || "";
    return t && e.startsWith(t) && (e = e.slice(t.length)), e.startsWith("ext:") && (e = e.slice(4)), e.startsWith("extension/") && (e = e.slice(10)), e;
  }
  /**
   * 把引擎解析出的音频路径映射成扩展存在性缓存（`_audioExistCache`）使用的键 `audio:{语言}/{文件名}`。
   *
   * 对账（`auditEngineAudioList`）靠它判断"这条候选是不是扩展语音"，
   * 与 `isOwnAudioPath` 共用同一段归一化，避免两处判定漂移造成误报/漏判。
   *
   * @returns 扩展缓存键；不是扩展语音（例如本体技能的 `skill/xxx1.mp3`）时返回 undefined
   */
  toAudioCacheKey(i) {
    const e = this.normalizeOwnPath(i);
    if (!(!e || !e.startsWith("WhichWay/audio/")))
      return "audio:" + e.slice(15);
  }
  /**
   * 归一化判断：这条播放请求是否属于「扩展自己的音频」。
   *
   * 熔断钩子（`game.playAudio` 的 before）用它决定是否接管，因此判定要比 `toAudioCacheKey`
   * 更宽一点：归一化后只要落在 `WhichWay/` 下即算扩展路径（不限于 `audio/` 子目录）。
   */
  isOwnAudioPath(i) {
    return this.normalizeOwnPath(i)?.startsWith("WhichWay/") ?? !1;
  }
  /**
   * 给 `game.playAudio` 的 `onError` 套一层熔断，切断 `game.tryAudio` 的无限重试。
   *
   * 背景：`game.tryAudio`（`game/index.js:2569-2613`）里
   * ```js
   * const check = () => { if (list.length) return true; if (refresh) { list = audioList.slice(); return true; } return false; };
   * const play  = () => { ...; return game.playAudio({ path: audio, onCanPlay: () => (refresh = true), onError: play }); };
   * ```
   * `refresh` 只由 `onCanPlay` 置真且**永不复位**：一旦成功加载过一次，之后任何一次 `onError`
   * 都会让 `play()` 把候选列表重新填满再随机播一条 ⇒ **无限循环**（表现为"一句播完又随机播另一句"）。
   * 候选是否只有一条都无所谓——单条反复失败同样会循环。**唯一出口就是这里**。
   *
   * @param path 本次播放的路径（用于诊断）
   * @param onError 引擎传入的错误回调（`tryAudio` 里就是重试函数 `play`）
   */
  wrapSkillAudioError(i, e) {
    const t = typeof e == "function" ? e : void 0;
    return (...o) => {
      if (this.reportSkillAudioError(i, o[0]), !t) return;
      const s = (this._audioErrorCount.get(t) || 0) + 1;
      this._audioErrorCount.set(t, s), !(s > this.skillAudioErrorRetry) && t(...o);
    };
  }
  /**
   * 打印扩展语音加载失败的详情（每个路径只打印一次），用于定位"为什么加载失败"。
   *
   * `game.playAudio` 的 `audio.onerror` 会先 `audio.remove()` 再回调，但事件对象仍在内存中，
   * 因此 `evt.target` 上的 `error/currentSrc/readyState/networkState` 都可以读取。
   */
  reportSkillAudioError(i, e) {
    if (this._reportedAudioError.has(i)) return;
    this._reportedAudioError.add(i);
    const t = e?.target, o = t?.error?.code, s = {
      1: "请求被中断(ABORTED)",
      2: "网络/请求失败(NETWORK)",
      3: "解码失败(DECODE)",
      4: "源不支持(SRC_NOT_SUPPORTED)"
    };
    console.warn(`[whichWayAudio] 扩展语音加载失败，本次触发将静默且不再重试：${i}
  · 实际请求地址：${t?.currentSrc || t?.src || "(未知)"}
  · MediaError.code：${o ?? "(无)"} ${o != null && s[o] || ""}
  · readyState=${t?.readyState ?? "?"} networkState=${t?.networkState ?? "?"}`);
  }
  /**
   * 技能的音频是否存在
   * @param {string} skill 技能名,如果是死亡配音此参数没有意义
   * @param {string} char 角色名
   * @param {boolean} [dieAudio=false] 是否是死亡音频
   * @returns {Promise<boolean>} 音频是否存在
   */
  async exsitAudio(i, e, t = !1) {
    return await this.ensureAudioCache(), this.exsitAudioSync(i, e, t);
  }
  async setCustomAudio(i, e) {
    const t = v.character(i)?.skills || [];
    k.custom[i] ? (k.custom[i].lang = e, k.custom[i].skills = t) : k.custom[i] = { lang: e, skills: t }, C.saveConfig("audioConfig", k), this._charLangCache.delete(i);
    for (const o of [...this._skillLangCache.keys()])
      o.endsWith(`|${i}`) && this._skillLangCache.delete(o);
    await this.ensureAudioCache();
    for (const o of this.getAudioSkills(i))
      this.applySkillAudio(o, i);
    this.initDieAudio(v.character(i), i);
  }
  /**
   * 初始化单个技能的音频（下载完成 / 切换配音语言后调用）
   */
  async initAudio(i, e) {
    await this.ensureAudioCache(), this.applySkillAudio(i, e);
  }
  // ============ 阵亡配音（dieAudios 对象形态） ============
  //
  // 与技能侧「按皮肤指定语音条目」同构：
  //   dieAudios: ["行动失败", "部署1"]                              ⇒ { default: [...] }（语法糖）
  //   dieAudios: { default: [...], "char_003_kalts@boc#6": [...] }   ⇒ 按皮肤分组
  // 归一化 / 展开直接复用 normalizeAudio / expandAudioEntries，不另造一套语义。
  /**
   * 作者写的原始 `dieAudios`。
   *
   * 本模块每次初始化都会把 `dieAudios` 改写成引擎原版格式，重复调用时读到的就是**自己写的**
   * 计数式字符串。因此改写前先备份原值：当前值若与上次写回的一致，就按备份归一化；
   * 否则视为作者改过配置，重新备份（与技能侧 `_originalAudio` 同一套思路）。
   */
  dieConfigOf(i, e) {
    const t = this._writtenDieAudios.get(e), o = i.dieAudios;
    return t && Array.isArray(o) && o.length === t.length && o.every((s, a) => s === t[a]) ? this._originalDieAudios.get(e) : (this._originalDieAudios.set(e, o), o);
  }
  /** 这个字符串是不是本扩展认识的配音标题（`AudioTitle`，或 PRTS 的 `001` 这类索引） */
  isVoiceTitle(i) {
    const e = _.shcema.audio;
    return e.name.includes(i) || e.index.includes(i);
  }
  /**
   * 是不是引擎给扩展武将补的默认值 `ext:{扩展名}/{武将名}.mp3`（扩展根目录、不在 `audio/` 下）。
   *
   * 引擎在加载扩展武将时会给没有阵亡语音的补一条（`init/loading.ts:291-294` /
   * `game/index.js:6096-6098`）。本扩展的配音都在 `audio/{语言}/die/` 下，所以根目录下的单条
   * 路径必然是引擎补的默认值，不能当作者配置原样保留。
   */
  isExtensionDefaultDieAudio(i, e) {
    return typeof i != "string" || i.includes("/audio/") ? !1 : e && (i === `ext:WhichWay/${e}.mp3` || i === `extension/WhichWay/${e}.mp3`) ? !0 : /^(?:ext:|extension\/)WhichWay\/[^/]+\.mp3$/.test(i);
  }
  /** 是否是「全部由已知标题组成」的数组（可嵌套）——只有这种数组才当标题列表，其余交给引擎 */
  isVoiceTitleList(i) {
    const e = i.flat(1 / 0);
    return e.length > 0 && e.every((t) => typeof t == "string" && this.isVoiceTitle(t));
  }
  /**
   * 归一化作者的 `dieAudios`。
   *
   * @returns `{ entries }`：展开后的扁平条目（顺序 = 配置顺序 = 文件序号 = 台词序号）；
   *   `{ passThrough: true }`：引擎原生形态（显式路径 / `"die:…"` / 借用其它武将 / 其它扩展
   *   地址 / `false`），原样保留、本模块不接管。
   */
  normalizeDieAudio(i, e) {
    if (Array.isArray(i) && !i.length) return { entries: [{ title: W }] };
    if (Array.isArray(i) && i.length === 1 && this.isExtensionDefaultDieAudio(i[0], e))
      return { entries: [{ title: W }] };
    if (i === !1 || typeof i == "string") return { passThrough: !0 };
    if (Array.isArray(i) && !this.isVoiceTitleList(i)) return { passThrough: !0 };
    if (i != null && typeof i != "object" && i !== !0 && typeof i != "number") return { passThrough: !0 };
    if (i == null || i === !0 || typeof i == "number")
      return { entries: [{ title: W }] };
    const t = this.normalizeAudio(i);
    return !t || this.isCountOnlyAudio(t) ? { entries: [{ title: W }] } : { entries: this.expandAudioEntries(t) ?? [{ title: W }] };
  }
  /** 该武将展开后的阵亡配音标题序列（与 `dieVoicesOf` 等长同序） */
  dieTitlesOf(i) {
    const e = this._dieEntries.get(i);
    return e?.length ? e.flatMap((t) => t.titles) : [];
  }
  /** 该武将每一条阵亡配音对应的语音库（`undefined` = 基础语音），与 `dieTitlesOf` 等长同序 */
  dieVoicesOf(i) {
    const e = this._dieEntries.get(i);
    if (!e?.length) return [];
    const t = [];
    for (const o of e) for (let s = 0; s < o.titles.length; s++) t.push(o.voiceId);
    return t;
  }
  /** 本地**连续存在**的阵亡配音文件数（`die/{武将名}1.mp3` 起数到第一个缺失为止） */
  getExistingDieAudioCount(i, e) {
    if (!this._audioExistCache) return 0;
    let t = 0;
    for (; t < 32 && this._audioExistCache.has(m.compilePath(`audio:${e}/die/${i}${t + 1}.mp3`)); )
      t++;
    return t;
  }
  /** 旧命名（改动前下载的单条 `die/{武将名}.mp3`）是否存在 */
  hasLegacyDieAudio(i, e) {
    return this._audioExistCache?.has(m.compilePath(`audio:${e}/die/${i}.mp3`)) ?? !1;
  }
  /**
   * 把「按武将名注册的阵亡台词」镜像到实际音频地址上（技能侧 `mirrorSkillLines` 的阵亡版）。
   *
   * - `#{武将名}{i}:die` → `#ext:WhichWay/audio/{语言}/die/{武将名}{i}:die`；
   * - 不带序号的 `#{武将名}:die`（作者写单条台词时的既有写法，如安多恩 / 杰）→ 第 1 条。
   *
   * 只补空位、不覆盖：显式写地址键仍然优先，反复调用幂等。
   */
  mirrorDieLines(i, e, t) {
    const o = `ext:WhichWay/audio/${e}/die/`;
    this.copyLine(`#${i}:die`, `#${o}${i}1:die`);
    for (let s = 1; s <= t; s++) this.copyLine(`#${i}${s}:die`, `#${o}${i}${s}:die`);
  }
  /**
   * 阵亡配音的台词兜底：从 `charword_table` 取文本补到 `#ext:…/die/{武将名}{序号}:die`。
   *
   * 与技能侧 `fillOnlineLines` 同一套规则：**只补空位、绝不覆盖**；标题与语音库成对取自
   * 同一份归一化结果；CUSTOM（本扩展原创干员的录音）没有明日方舟文本，直接跳过。
   */
  fillDieOnlineLines(i, e, t, o, s, a = !1) {
    if (!e || e === "CUSTOM") return;
    const n = this.getVoiceWordkey(i, e);
    if (!n) return;
    const r = `ext:WhichWay/audio/${e}/die/`, c = /* @__PURE__ */ new Map(), u = (l) => {
      const d = l ? this.applyLangVariant(l, e) : n;
      let f = c.get(d);
      return f || (f = _.getVoiceLines(d), c.set(d, f)), Object.keys(f).length ? f : void 0;
    };
    for (let l = 0; l < t; l++) {
      const d = o[l] ?? W, h = (u(s[l]) ?? u(void 0))?.[d];
      if (!h) continue;
      const p = a ? `#${r}${i}:die` : `#${r}${i}${l + 1}:die`;
      g.translate[p] === void 0 && (g.translate[p] = h);
    }
  }
  /**
   * 初始化角色死亡音频。
   *
   * 作者可以写引擎原生形态（原样保留），也可以写对象形态 / 标题数组（本模块归一化）。
   * 归一化结果一律归约成**引擎原版格式**写回 `char.dieAudios`：
   * - 本地有文件 → 计数式 `["ext:WhichWay/audio/{语言}/die:{N}"]`，引擎按 `DieAudio.name`
   *   （= `player.name`，换肤时是皮肤名）+ 序号拼出 `die/{名字}{i}.mp3`；
   * - 只有旧命名的单条 `die/{名字}.mp3`（改动前下载的产物）→ 仍写显式路径，避免改名后失效。
   *
   * @param char 角色
   * @param charName 角色注册名（= 引擎的 `player.name`）；缺省取 `char.whichWay.charId`
   */
  initDieAudio(i, e) {
    if (!i?.whichWay?.charId) return;
    const t = e || i.whichWay.charId, o = this.getCharacterLang(t), s = this.normalizeDieAudio(this.dieConfigOf(i, t), t);
    if (s.passThrough) {
      this._dieEntries.delete(t), i.whichWay.dieAudio instanceof V && (i.whichWay.dieAudio = void 0);
      return;
    }
    const a = s.entries ?? [{ title: W }], n = [];
    for (const h of a) {
      const p = n[n.length - 1];
      p && p.voiceId === h.voiceId ? p.titles.push(h.title) : n.push({ skinId: h.voiceId ?? "default", voiceId: h.voiceId, titles: [h.title] });
    }
    this._dieEntries.set(t, n);
    const r = a.map((h) => h.title), c = a.map((h) => h.voiceId), u = this.getExistingDieAudioCount(t, o), l = this.hasLegacyDieAudio(t, o), d = `ext:WhichWay/audio/${o}/die/`;
    if (u > 0) {
      const h = Math.max(1, Math.min(u, r.length));
      i.dieAudios = [`ext:WhichWay/audio/${o}/die:${h}`], this.mirrorDieLines(t, o, h), this.fillDieOnlineLines(t, o, h, r, c);
    } else if (l)
      i.dieAudios = [`${d}${t}.mp3`], this.copyLine(`#${t}:die`, `#${d}${t}:die`), this.fillDieOnlineLines(t, o, 1, r, c, !0);
    else {
      const h = Math.max(1, r.length);
      i.dieAudios = [`ext:WhichWay/audio/${o}/die:${h}`], this.mirrorDieLines(t, o, h), this.fillDieOnlineLines(t, o, h, r, c);
    }
    this._writtenDieAudios.set(t, i.dieAudios.slice());
    const f = !!i.whichWay.dieAudio && !(i.whichWay.dieAudio instanceof V);
    !u && !l ? !f && o !== "CUSTOM" && _.inArknightChars(t) && (i.whichWay.dieAudio = new V(i, r, c, t)) : i.whichWay.dieAudio && !f && (i.whichWay.dieAudio = void 0);
  }
  /**
   * 查找引用技能的最终目标技能
   *
   * 该方法用于递归查找技能引用链的最终目标技能。当一个技能的 audio 属性引用了另一个技能时，
   * 会继续查找被引用技能的 audio 属性，直到找到不为字符串类型或为纯数字字符串的技能为止。
   *
   * 该方法会检测并处理循环引用情况，如果发现循环引用会输出警告并返回原始技能名。
   * 结果会被记忆化，避免 262 个干员 × 各自技能重复走同一条引用链。
   *
   * @param {string} name - 起始技能名称
   * @returns {string} 最终目标技能名称
   */
  getReferSkill(i) {
    const e = this._referCache.get(i);
    if (e !== void 0) return e;
    const t = this._resolveReferSkill(i, /* @__PURE__ */ new Set());
    return this._referCache.set(i, t), t;
  }
  _resolveReferSkill(i, e, t) {
    if (e.has(i))
      return console.warn(`Circular reference detected at skill: ${i}`), i;
    e.add(i);
    const o = g.skill[i];
    if (!o || !o.audio) return t || i;
    const s = o.audio;
    return typeof s == "string" && !/^\d+$/.test(s) ? this._resolveReferSkill(s, e, i) : i;
  }
  /**
   * 拼接成音频路径
   * @param {string} uid 角色UID
   * @param {string} lang 配音语言
   * @param {string} voiceTitle 音频标题
   * @param {string} [voiceId] 语音库目录名（来自 `skin_table` 的 `voiceId`）；
   *   留空表示用干员自己的基础语音。注意**不是** skinId——两者不同，先用
   *   {@link getVoiceIdBySkinId} 转换。
   * @returns {string} 音频路径
   */
  compileVoicePath(i, e, t, o) {
    i = _.shcema.transfer(i, "character", "whichWayUID") || i;
    let s = o ? this.prtsVoiceDir(o) : i;
    return e === "CN_TOPOLECT" ? s = `${s}_cn_topolect` : e === "ITA" && (s = `${s}_ita`), t = this.transferVoiceTitle(t), e = this.transferLang(e), `${this.resourceUrl}assets/audio/${e}/${s}/${t}.wav`;
  }
  /**
   * 将配音语言转化为符合PRTS规范的格式
   * @param {string} lang 配音
   * @returns {string} 符合PRTS规范的格式
   */
  transferLang(i) {
    return _.getVoiceLangs().includes(i) ? i === "JP" || i === "LINKAGE" ? "voice" : this.customVoiceGroup.includes(i) ? "voice_custom" : i === "CN_MANDARIN" ? "voice_cn" : `voice_${i.toLowerCase()}` : i;
  }
  /**
   * 将音频标题转化为符合PRTS规范的格式
   * @param {string} voiceTitle 音频标题
   * @returns {string} 符合PRTS规范的格式
   */
  transferVoiceTitle(i) {
    if (_.shcema.audio.index.includes(i)) return `cn_${i}`;
    let e = _.shcema.transfer(i, "audio", "index");
    if (e === void 0) throw new Error(`voiceTitle ${i} is not exist`);
    return `cn_${e}`;
  }
}
const A = new ai();
await A.init();
G({
  name: "whichWayAudio_dev",
  fn() {
    window.whichWayAudio = A;
  }
});
window.whichWay.register("audio", A);
export {
  A as whichWayAudio
};
