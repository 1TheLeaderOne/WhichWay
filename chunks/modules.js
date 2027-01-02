import { get as d, lib as h, _status as b, game as v } from "noname";
import { whichWayFile as k } from "./file.js";
import { onContent as x, onSetDev as A } from "./hooks.js";
import { whichWayUtil as M } from "./utill.js";
const C = {
  //普瑞赛斯
  puruisaisimrfz: {
    zaowuzhu: {
      name: "造物主",
      intro: ["博士，", "你想要的一切我都能实现"],
      effect: {
        changeSkill: ["bianyimrfz"],
        intro: [
          "·体力上限/初始体力值 + 1",
          "·变更技能组：",
          "【编译】",
          () => d.skillInfoTranslation("bianyimrfz")
        ],
        content(c) {
          c && (c.hp = 4, c.maxHp = 4);
        }
      }
    }
  },
  //嵯峨
  char_362_saga: {
    hechuxuntuo: {
      name: "何处寻驼？",
      intro: [
        "<font color='#8a2be2'>设计者：涵涵喵</font>",
        "温热的气息拂过脸庞，熟悉的景象开始在视野边缘生长。回过神来，周遭的一切已然与回忆中别无二致，老樟树下还倚着师兄亲手雕的木驮兽，黑毛的小牙兽正抱在上面磨着长牙。",
        "斗笠边沿毛毛刺刺的棕丝刮过她的额头，挟来熟悉的棉霉气味。嵯峨心里一惊，从眼前踱过的老僧不是别人，正是住持爷爷。她赶忙打起精神，端正姿态，但僵硬的腰背却不允许她挺起身子。当初下山时，年少的嵯峨才刚及住持爷爷的肩高，而如今，她已被上百个春天的落雨和上百个秋天的落叶压得佝偻龙钟，又一次只及住持爷爷的肩高了。",
        "“住持爷爷，小僧......”",
        "老住持似乎对她要说的话不以为意，只撇了撇头，示意她挪挪脚，然后毫不客气地将拖把伸了过来。她只得拖着沉重的双腿，一面颤颤巍巍避着拖把，一面磕磕巴巴诉说困惑。这拖把杆子嵯峨是认得的——那是住持爷爷曾经与她过招时所用的栎木杆。只是不知为何，如今它被绑上布条，成了擦地的拖把。",
        "“小僧......愚僧惭愧，但愚僧还有疑惑要求问！",
        "“愚僧在外游历，至今也有百年之久了，可到头来，却好像越来越糊涂了。初下山时，愚僧以为事物总有分明的道理，诚然世间种种都令人感到不解，但也处处皆有答案可寻，因此在夕先生的画卷中盘桓十载，也只觉得妙趣横生。",
        "“可后来，愚僧自认的道理全都没了道理。见得越多，就越觉得世间的人和事全是同一副模样。人活在世间不过都是拿一面镜子，或照着自己，或照着别人，然后四处取些色彩，在镜子里的人形上涂涂抹抹、修修补补罢了。人将那镜子涂得满满当当、密不透光，便以为自己通善恶、知真假了。愚僧求学问道上百年，最后瞅瞅行囊，得来的全是脏兮兮的镜子。愚僧不明白，如果世道净是如此，还能在何处见道？”",
        "待嵯峨说完，老住持才停下手中活计，抬头答道：“若你是驮兽，便能见道了。”说罢，不等她再发问，老住持便抄起拖把，直朝她脸上打来。",
        "",
        "嵯峨从梦中惊醒时已是正午。定睛一瞧，原来是同行的驮兽等得不耐烦，正用粗大的舌头舔刷着她的脸。",
        "“好了，走了！”"
      ],
      effect: {
        changeSkill: ["qianxianmrfz", "ziwumrfz"],
        intro: [
          "·变更技能组：",
          "【千相】",
          () => d.skillInfoTranslation("qianxianmrfz"),
          "【自悟】",
          () => d.skillInfoTranslation("ziwumrfz"),
          "【遁空】(非初始技能)",
          () => d.skillInfoTranslation("dunkongmrfz")
        ]
      }
    }
  }
}, O = Object.values(C).flatMap((c) => Object.keys(c)), l = window.whichWaySave.modulesSet;
class H {
  modules = {};
  modulesList = [];
  /**
   * 角色被模组改写前的原始数据快照。
   *
   * 模组效果直接写 `lib.character[name]`（hp/maxHp/skills 等），必须保留一份不可变原值，
   * 否则切回默认模组或切换其它模组时会一直残留上一次的效果。
   */
  charOriginals = /* @__PURE__ */ new Map();
  /** 记录模组应用过程中新增到角色模板上的字段（例如 maxHp），还原时只清理这些字段 */
  moduleAddedKeys = /* @__PURE__ */ new Map();
  async init() {
    this.modules = {
      ...C
    }, this.modulesList.push(...O), x({
      name: "whichWayCharacterModules_init",
      fn: () => {
        this.initCharModules();
      }
    });
  }
  /**
   * 构造基础证章（`default`）模组。`intro` 会内嵌角色译名，故需传入角色名。
   */
  buildDefaultModule(i) {
    return {
      url: k.compilePath("mod:default.png"),
      name: "基础证章",
      id: "default",
      intro: ["基础证章，无特殊效果。", `${d.translation(i)}通过罗德岛人事部考核，准许参加外勤任务`, "特别颁发此证章", "以兹证明"]
    };
  }
  getCharModules(i, r = !0) {
    const e = d.itemtype(i) === "player" ? i.name : i;
    if (window.whichWaySave.hasChar(e) && this.modulesList.includes(e))
      throw new Error(`${e} 即是角色名也是模组名，请重新命名模组！`);
    if (e === "default") return this.buildDefaultModule(e);
    if (window.whichWaySave.hasChar(e)) {
      if (r)
        return l[e] ? this.getCharModules(l[e]) : this.buildDefaultModule(e);
      const t = { default: this.buildDefaultModule(e) }, a = this.modules[e];
      if (!a) return t;
      for (const s in a) {
        const n = a[s];
        n.url || (n.url = k.compilePath(`mod:${e}/${s}.png`)), n.id || (n.id = s), t[s] = n;
      }
      return t;
    }
    if (this.modulesList.includes(e))
      for (const t in this.modules) {
        const a = this.modules[t];
        if (Object.keys(a).includes(e))
          return {
            url: k.compilePath(`mod:${t}/${e}.png`),
            id: e,
            ...a[e]
          };
      }
    M.isDeveloperMode() && console.warn(`角色或模组 ${e} 不存在`);
  }
  /**
   * 设置角色的模组
   *
   * 如果尚未存在全局配置对象 `lib.config.sjzxModuleSet`，则会自动创建。
   * 如果未提供 `moduleName`，则默认使用 "default" 模组。
   * 如果指定的角色或模组不存在，则会抛出错误。
   *
   * @param {string} name - 角色名称，用于标识要设置模组的角色。
   * @param {string} [moduleName] - 要设置的模组名称，默认为 "default"。
   * @returns {string} 模组名。
   */
  setCharModules(i, r = "default") {
    const e = this.getCharModules(i, !1);
    if (!e) return r;
    if (!e[r]) throw new Error(`设置失败：${i} 的模组 ${r} 不存在`);
    return l[i] = r, M.saveConfig("modulesSet", l), this.initCharModules(), r;
  }
  /** 首次改写某角色前保存原始快照（skills 单独复制，避免后续数组操作改到快照） */
  saveOriginalCharacter(i) {
    if (this.charOriginals.has(i)) return;
    const r = h.character[i];
    if (!r) return;
    const e = { ...r };
    Array.isArray(r.skills) && (e.skills = [...r.skills]), this.charOriginals.set(i, e);
  }
  /** 把角色数据还原到首次应用模组前的状态 */
  restoreOriginalCharacter(i) {
    const r = this.charOriginals.get(i), e = h.character[i];
    if (!r || !e) return;
    const t = this.moduleAddedKeys.get(i);
    if (t) {
      for (const a of t)
        a in r || delete e[a];
      this.moduleAddedKeys.delete(i);
    }
    Object.assign(e, r), Array.isArray(r.skills) && (e.skills = [...r.skills]);
  }
  /** 记录本次模组应用到模板上新增的字段，供 restoreOriginalCharacter 精准清理 */
  recordModuleAddedKeys(i) {
    const r = this.charOriginals.get(i), e = h.character[i];
    if (!r || !e) return;
    const t = /* @__PURE__ */ new Set();
    for (const a of Object.keys(e))
      a in r || t.add(a);
    t.size ? this.moduleAddedKeys.set(i, t) : this.moduleAddedKeys.delete(i);
  }
  initCharModules() {
    if (b.gameStarted) {
      const i = [...v.players, ...v.dead || []], r = /* @__PURE__ */ new Map(), e = /* @__PURE__ */ new Map();
      for (const t of i) {
        if (!t?.name) continue;
        const a = h.character[t.name];
        r.set(t, Array.isArray(a?.skills) ? [...a.skills] : []), a && e.set(t, {
          hp: typeof a.hp == "number" ? a.hp : void 0,
          maxHp: typeof a.maxHp == "number" ? a.maxHp : typeof a.hp == "number" ? a.hp : void 0
        });
      }
      for (const t of this.charOriginals.keys()) this.restoreOriginalCharacter(t);
      for (const t of i) {
        const a = t?.name;
        if (!a || !h.character[a]) continue;
        const s = h.character[a], n = Array.isArray(s.skills) ? [...s.skills] : [], m = r.get(t) || [];
        (m.length !== n.length || m.some((o) => !n.includes(o))) && (t.removeSkill(m), t.addSkill(n));
        const y = l[a], p = y && y !== "default" ? this.getCharModules(y) : void 0;
        if (p && p.id !== "default" && p.effect) {
          this.saveOriginalCharacter(a);
          const o = p.effect;
          if (o.content && o.content(s, t), o.changeSkill) {
            const u = Array.isArray(o.changeSkill) ? o.changeSkill : [o.changeSkill];
            t.removeSkill(n), t.addSkill(u), s.skills = u;
          }
          this.recordModuleAddedKeys(a);
        }
        const f = e.get(t), g = typeof s.maxHp == "number" ? s.maxHp : typeof s.hp == "number" ? s.hp : void 0, S = typeof s.hp == "number" ? s.hp : g;
        if (f && f.maxHp !== void 0 && f.hp !== void 0 && g !== void 0 && S !== void 0) {
          const o = g - f.maxHp, u = S - f.hp;
          o && (t.maxHp = Math.max(1, t.maxHp + o)), u && (t.hp = Math.max(1, t.hp + u)), t.hp > t.maxHp && (t.hp = t.maxHp);
        }
      }
      return;
    }
    for (const i of this.charOriginals.keys()) this.restoreOriginalCharacter(i);
    this.clearCharModuleDefaultSet();
    for (let i in l) {
      let r = l[i];
      if (!r || r === "default") continue;
      let e = this.getCharModules(r), t = h.character[i];
      if (!(!e || e.id === "default" || !t) && (this.saveOriginalCharacter(i), e.effect)) {
        let a = e.effect;
        if (a.content && a.content(t), a.changeSkill) {
          let s = Array.isArray(a.changeSkill) ? a.changeSkill : [a.changeSkill];
          h.character[i].skills = s;
        }
        this.recordModuleAddedKeys(i);
      }
    }
  }
  clearCharModuleDefaultSet() {
    for (let i in l)
      l[i] === "default" && delete l[i];
    return M.saveConfig("modulesSet", l), l;
  }
}
const w = new H();
await w.init();
A({
  name: "whichWayCharacterModules_setDev",
  fn: () => {
    window.whichWayCharacterModules = w;
  }
});
window.whichWay.register("characterModules", w);
export {
  w as whichWayCharacterModules
};
