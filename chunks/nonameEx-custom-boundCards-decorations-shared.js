import { _status as p, lib as g, game as b, ui as C, get as u } from "noname";
import { onBeforeContent as B } from "./hooks.js";
import { w as L } from "./tips-hand-shared.js";
import { whichWayUtil as x } from "./utill.js";
const h = window.whichWaySave.customFucSave.skill;
class F {
  /**
   * 使一些卡牌在使用吉占时隐藏花色和数字
   * @param { Card } card
   * @param { Player } player
   *
   * @returns { Card }
   */
  invisableJiZhan(e, n) {
    let i = x.config("enable", "十周年UI") ? e.querySelector(".suit-num") : e.querySelector(".info");
    return i ? i.classList.add("fuckJiZhan") : e.classList.add("fuckJiZhan"), h.eventStackIsProxy || (h.eventStackIsProxy = !0, p.eventManager.eventStack = new Proxy(p.eventManager.eventStack, {
      set(o, r, a, s) {
        let c = o[o.length - 1];
        if (!c)
          return Reflect.set(o, r, a, s);
        let l = c.getParent("oljizhan"), d = `${n.playerid}_oljizhan`;
        return Array.isArray(h.hiddenCardInJiZhan) || (h.hiddenCardInJiZhan = []), Object.keys(l).length > 0 && !h.hiddenCardInJiZhan.includes(d) ? (h.hiddenCardInJiZhan.add(d), x.setCSSVariable("--SJZX-fuckJiZhan", 0)) : Object.keys(l).length === 0 && h.hiddenCardInJiZhan.includes(d) && (h.hiddenCardInJiZhan.remove(d), x.setCSSVariable("--SJZX-fuckJiZhan", 1)), Reflect.set(o, r, a, s);
      }
    })), e;
  }
  /**
   * 获取技能音频文件的路径
   *
   * 该函数用于构建指定技能的音频文件路径。如果技能不存在，则会输出警告并返回 undefined。
   * 音频路径基于技能的 logAudio 或 audio 属性生成，并可选择性地附加数字后缀。
   *
   * @param {string} skill - 技能名称，用于查找对应的音频资源
   * @param {number|number[]} [num] - 可选的音频文件编号，用于指定具体哪一个音频文件（如 skill1.mp3, skill2.mp3）
   *                                  如果传入数组，则会返回多个音频路径
   * @returns {string|string[]|undefined} 返回音频文件路径:
   *                                      - 如果没有提供 num 参数，返回基础路径字符串
   *                                      - 如果提供了 num 参数，返回对应音频文件路径的数组
   *                                      - 如果技能不存在则返回 undefined
   *
   */
  getSkillAudioPath(e, n) {
    if (!g.skill[e]) {
      console.warn(`技能${e}不存在`);
      return;
    }
    !Array.isArray(n) && n !== void 0 && (n = [n]);
    let i = g.skill[e].logAudio ? g.skill[e].logAudio() : g.skill[e].audio;
    if (typeof i != "string" || !i) {
      console.warn(`技能${e}没有可用的字符串音频路径`);
      return;
    }
    return i = i.replace(/:\d+$/, ""), n ? n.map((o) => `${i}/${e}${o}.mp3`) : i;
  }
  /**
   * 定义 setter 和 getter
   * @param {object} target - 目标对象。
   *
   * @param {object} target - 目标对象。
   * @param {string | string[]} prop - 属性名或属性名数组。
   * @param {(() => any) | (() => any)[]=} get - getter 函数或函数数组。
   * @param {((value: any) => void) | ((value: any) => void)[]=} set - setter 函数或函数数组。
   */
  defineAccessor(e, n, i, o) {
    const r = typeof i == "function" || Array.isArray(i) && i.some((s) => typeof s == "function"), a = typeof o == "function" || Array.isArray(o) && o.some((s) => typeof s == "function");
    if (!r && !a)
      throw new Error("get 和 set 至少有一个是 function!");
    if (Array.isArray(n))
      for (let s = 0; s < n.length; s++) {
        let c = i?.[s] || i?.[0] || i, l = o?.[s] || o?.[0] || o;
        this.defineAccessor(e, n[s], c, l);
      }
    Object.defineProperty(e, n, {
      get: typeof i == "function" ? i : void 0,
      set: typeof o == "function" ? o : void 0,
      enumerable: !0,
      configurable: !0
    });
  }
}
const N = new F(), R = /* @__PURE__ */ new Map();
function E(t, e) {
  if (typeof t != "string" || !t) throw new Error("[WhichWay][boundCards] 装饰器名称不能为空");
  if (typeof e != "function") throw new Error(`[WhichWay][boundCards] 装饰器 ${t} 必须是函数`);
  R.set(t, e);
}
function V(t, e, n) {
  if (!(!e || !e.length))
    for (const i of e) {
      if (!i || typeof i.name != "string") continue;
      const o = R.get(i.name);
      if (!o) {
        console.warn(`[WhichWay][boundCards] 未注册的装饰器: ${i.name}`);
        continue;
      }
      try {
        o(t, i.data, n);
      } catch (r) {
        console.error(`[WhichWay][boundCards] 装饰器 ${i.name} 执行失败`, r);
      }
    }
}
E("prompt", (t, e) => {
  const { text: n, id: i, keepOnLeave: o } = e ?? {};
  L.addPrompt(t, String(n ?? ""), typeof i == "string" ? i : void 0, void 0, !!o);
});
E("invisableJiZhan", (t, e, n) => {
  N.invisableJiZhan(t, n.player);
});
const J = "whichWayBoundCards", G = /* @__PURE__ */ new Set(["__proto__", "prototype", "constructor", "cardid", "node", "classList", "style", "gaintag"]);
let O = !1;
function w() {
  return !p.video && !b.online;
}
function $() {
  if (O) return;
  const t = b?.videoContent;
  t && (t[J] = function(e, n) {
    A(e, n);
  }, O = !0);
}
function y(t, e) {
  return t.getCards("hs", (n) => n.hasGaintag(e));
}
function I(t, e) {
  const n = y(t, e).slice();
  for (const i of n) i.delete();
  return n.length;
}
function U(t, e) {
  const n = new Set((e || []).map(String));
  if (!n.size) return 0;
  const i = t.getCards("hs").filter((o) => n.has(String(o.cardid)));
  for (const o of i) o.delete();
  return i.length;
}
function P(t) {
  const e = [], n = [], i = t.sources ?? [];
  for (let o = 0; o < i.length; o++) {
    const r = i[o];
    if (!r || r.cardid == null) continue;
    const a = C.create.card();
    a.init(u.cardInfo(r));
    const s = typeof t.props == "function" ? t.props(r, o) : t.props, c = s && typeof s == "object" ? { ...s } : void 0, l = t.decorate?.(r, o) || void 0;
    e.push({
      cardid: String(a.cardid),
      source: String(r.cardid),
      suit: a.suit,
      number: a.number,
      name: a.name,
      nature: a.nature,
      ...c ? { props: c } : {},
      ...l && l.length ? { decorations: l } : {}
    }), n.push(a);
  }
  return { entries: e, cards: n };
}
function D(t, e) {
  const n = String(t.cardid), i = e?.get(n);
  if (i) return i;
  const o = u.infoCard([t.suit, t.number, t.name, t.nature, t.cardid]);
  if (u.itemtype(o) === "card") return o;
  const r = C.create.card();
  return r.init([t.suit, t.number, t.name, t.nature]), r.cardid = t.cardid, g.cardOL && (g.cardOL[n] = r), r;
}
function T(t, e, n, i) {
  if (!n || !n.length) return;
  const o = /* @__PURE__ */ new Map();
  if (i)
    for (const a of i)
      a && a.cardid != null && o.set(String(a.cardid), a);
  const r = [];
  for (const a of n) {
    if (!a || a.cardid == null) continue;
    const s = D(a, o);
    if (a.props)
      for (const c in a.props)
        G.has(c) || (s[c] = a.props[c]);
    s._cardid = a.source, V(s, a.decorations, { player: t, entry: a }), r.push(s);
  }
  r.length && t.directgains(r, !1, e);
}
function A(t, e, n) {
  if (!(!t || !e || typeof e != "object")) {
    switch (e.op) {
      case "sync":
        I(t, e.tag), T(t, e.tag, e.entries, n);
        break;
      case "add":
        T(t, e.tag, e.entries, n);
        break;
      case "remove":
        U(t, e.cardids);
        break;
      case "clear":
        I(t, e.tag);
        break;
      default:
        console.warn(`[WhichWay][boundCards] 未知的绑定牌消息: ${e?.op}`);
        return;
    }
    typeof C.updatehl == "function" && C.updatehl();
  }
}
function _(t, e, n = []) {
  $(), b.addVideo(J, t, e), b.broadcast(
    function(i, o, r) {
      const a = window?.whichWay?.nonameEx?.customFuc?.gameUtils?.boundCards;
      a && typeof a.receive == "function" ? a.receive(i, o, r) : console.warn("[WhichWay][boundCards] 客机缺少 boundCards.receive 入口");
    },
    t,
    e,
    n
  ), A(t, e, n);
}
function M(t, e) {
  if (!t || !e || !e.tag || !w()) return;
  const n = P(e), i = y(t, e.tag);
  !n.entries.length && !i.length || _(t, { op: "sync", tag: e.tag, entries: n.entries }, n.cards);
}
function z(t, e) {
  if (!t || !e || !e.tag || !w()) return;
  const n = P(e);
  n.entries.length && _(t, { op: "add", tag: e.tag, entries: n.entries }, n.cards);
}
function H(t, e) {
  if (!t || !e || !w()) return;
  const n = Array.isArray(e) ? e : [e], i = new Set(t.getCards("hs")), o = n.filter((r) => r && i.has(r));
  o.length && _(t, { op: "remove", cardids: o.map((r) => String(r.cardid)) }, []);
}
function q(t, e) {
  !t || !e || w() && y(t, e).length && _(t, { op: "clear", tag: e }, []);
}
function X(t, e) {
  return y(t, e);
}
function Y(t) {
  return t?._cardid != null ? String(t._cardid) : void 0;
}
const K = {
  /** 录像自定义 content 类型 */
  videoType: J,
  /** 快照式同步（推荐：长期/临时镜像都直接用这个） */
  sync: M,
  /** 追加若干绑定镜像 */
  add: z,
  /** 按卡片移除指定镜像 */
  remove: H,
  /** 按 tag 清空某玩家的镜像 */
  clear: q,
  /** 读取玩家当前 tag 组的镜像 */
  get: X,
  /** 取镜像的源牌 cardid（_cardid） */
  getSourceId: Y,
  /** 注册可视化装饰器 */
  registerDecoration: E,
  /** 内部：录像 handler 与联机广播回调的落地入口，业务代码不要直接调 */
  receive: A
};
$();
B({
  name: "WhichWayBoundCardVideoHandler",
  fn: () => {
    $();
  }
});
const sn = {
  /**
   * 创建一个标准的Result对象
   */
  createResult(t = {}) {
    return Object.assign({
      cards: [],
      targets: [],
      buttons: [],
      links: [],
      control: "",
      index: -1,
      confirm: "",
      skill: "",
      card: null,
      cost_data: null,
      bool: !1
    }, t);
  },
  /** 绑定牌系统：镜像牌的创建/销毁、录像回放与联机同步 */
  boundCards: K
}, v = ["junling1", "junling2", "junling3", "junling4", "junling5", "junling6"], m = "junlingmrfz4_eff", S = "junlingmrfz5_eff", Z = {
  junling: "军令",
  junling1: "军令一",
  junling1_bg: "令",
  junling1_info: "若被执行，执行者对发起者指定的一名角色造成1点伤害。",
  junling2: "军令二",
  junling2_bg: "令",
  junling2_info: "若被执行，执行者摸一张牌，然后依次交给发起者两张牌。",
  junling3: "军令三",
  junling3_bg: "令",
  junling3_info: "若被执行，执行者失去1点体力。",
  junling4: "军令四",
  junling4_bg: "令",
  junling4_info: "若被执行，直到回合结束，执行者不能使用或打出手牌且非锁定技全部失效。",
  junling5: "军令五",
  junling5_bg: "令",
  junling5_info: "若被执行，执行者将武将牌叠置，且不能回复体力直到回合结束。",
  junling6: "军令六",
  junling6_bg: "令",
  junling6_info: "若被执行，执行者选择一张手牌和一张装备区内牌（若有），然后弃置其余的牌。",
  [m]: "军令四",
  [S]: "军令五"
};
for (const t of Object.keys(Z))
  g.translate[t] || (g.translate[t] = Z[t]);
for (const t of v)
  g.card[t] || (g.card[t] = { type: "junling", vanish: !0 });
g.skill[m] || (g.skill[m] = {
  mod: {
    cardEnabled2(t) {
      if (u.position(t) === "h") return !1;
    }
  },
  mark: !0,
  marktext: "令",
  intro: {
    content: "不能使用或打出手牌"
  }
});
g.skill[S] || (g.skill[S] = {
  trigger: { player: "recoverBefore" },
  priority: 44,
  forced: !0,
  silent: !0,
  popup: !1,
  async content(t, e) {
    e.cancel();
  },
  mark: !0,
  marktext: "令",
  intro: {
    content: "不能回复体力"
  }
});
function W(t, e, n, i = [], o) {
  const r = u.attitude(o, t), a = u.attitude(o, n);
  let s = 0, c = 0;
  switch (e) {
    case "junling1": {
      if (!i.length && b.countPlayer((l) => u.damageEffect(o, l, o) > 0)) {
        s = 2;
        break;
      }
      s = i.length && u.damageEffect(i[0], n, t) >= 0 ? 2 : -2, c = i.length && u.damageEffect(i[0], t, n) >= 0 ? 2 : -2;
      break;
    }
    case "junling2":
      n.countCards("he") ? (s = 1, c = 0) : (s = 2, c = -1);
      break;
    case "junling3":
      n.hp === 1 && !n.hasSkillTag("save", !0) ? c = -5 : n === o ? c = n.hasSkillTag("maihp", !0) ? 3 : -2 : c = n.hasSkillTag("maihp", !1) ? 3 : -2;
      break;
    case "junling4":
      s = 0, c = -2;
      break;
    case "junling5": {
      n.isTurnedOver() ? c = n === o && p.currentPhase === n && n.hasSkill("jushou") ? -3 : 3 : n === o ? c = n.hasSkillTag("noturn", !0) ? 0 : -3 : c = n.hasSkillTag("noturn", !1) ? 0 : -3;
      break;
    }
    case "junling6":
      n.countCards("h") > 1 && (c += 1 - n.countCards("h")), n.countCards("e") > 1 && (c += 1 - n.countCards("e"));
      break;
  }
  return Math.sign(r) * s + Math.sign(a) * c;
}
const Q = async (t, e, n) => {
  const i = t, o = i.num ?? 2, r = i.target, a = (i.junlingNames ?? [...v]).slice().randomGets(o).sort();
  let s = i.prompt;
  !s && r && (s = `选择一张军令，令${u.translation(r)}${r === n ? "（你）" : ""}选择是否执行`);
  const c = [s ?? "选择一张军令", [[...a.map((f) => ["军令", "", f])], "vcard"]];
  for (const f of a)
    c.push(`<div class="popup text" style="width:calc(100% - 10px);display:inline-block;text-align:left">${u.translation(f)}：${u.translation(f + "_info")}</div>`);
  const d = (await n.chooseButton({ createDialog: c, forced: !0 }).set("ai", (f) => W(n, f.link[2], r ?? n, [], n)).forResult()).links?.[0]?.[2];
  if (!d) return;
  const k = { junling: d, unchosenJunling: a.filter((f) => f !== d), targets: [] };
  if (d === "junling1") {
    const f = await n.chooseTarget({
      prompt: "选择一名角色，做为若该军令被执行，受到伤害的角色",
      forced: !0
    }).set("ai", (j) => u.damageEffect(j, r, n)).forResult();
    f.targets?.length && (k.targets = f.targets);
  }
  i.result = k;
}, nn = async (t, e, n) => {
  const i = t, o = i.source, r = i.junling, a = i.targets ?? [], s = [];
  i.prompt && s.push(i.prompt);
  const c = o === n ? "（你）" : "", l = a.length ? `（被指定的角色为${u.translation(a)}）` : "";
  s.push(`${u.translation(o)}${c}选择的军令${l}为`), s.push([[r], "vcard"]), s.push(`<div class="popup text" style="width:calc(100% - 10px);display:inline-block;text-align:left">${u.translation(r)}：${u.translation(r + "_info")}</div>`);
  let d = i.controls;
  if (i.choiceList) {
    d = [];
    for (let j = 0; j < i.choiceList.length; j++)
      s.push('<div class="popup text" style="width:calc(100% - 10px);display:inline-block">选项' + u.cnNumber(j + 1, !0) + "：" + i.choiceList[j] + "</div>"), d.push("选项" + u.cnNumber(j + 1, !0));
  } else d || (d = ["执行该军令", "不执行该军令"]);
  const k = i.ai ?? (() => W(o, r, n, a, n) > 0 ? 0 : 1), f = await n.chooseControl({ controls: d }).set("dialog", s).set("ai", k).forResult();
  i.result = { index: f.index, control: f.control };
}, tn = async (t, e, n) => {
  const i = t, o = i.source, r = i.targets ?? [];
  switch (i.junling) {
    case "junling1":
      r[0]?.isAlive() && await r[0].damage({ source: n });
      break;
    case "junling2": {
      if (await n.draw(), o === n) break;
      for (let a = 0; a < 2 && n.countCards("he") > 0; a++) {
        const s = await n.chooseCard({ prompt: `交给${u.translation(o)}第${u.cnNumber(a + 1)}张牌（共两张）`, position: "he", forced: !0, ai: (c) => 6 - u.value(c) }).forResult();
        s.cards?.length && await n.give(s.cards, o);
      }
      break;
    }
    case "junling3":
      await n.loseHp();
      break;
    case "junling4":
      n.addTempSkill(m), n.addTempSkill("fengyin");
      break;
    case "junling5":
      await n.turnOver(), n.addTempSkill(S);
      break;
    case "junling6": {
      const a = [];
      if (n.countCards("h") && a.push("h"), n.countCards("e") && a.push("e"), !a.length) break;
      const s = await n.chooseCard({
        prompt: "选择一张手牌和一张装备区内牌（若有），然后弃置其余的牌",
        position: a.join(""),
        selectCard: a.length,
        filterCard: (l) => C.selected.cards.length ? u.position(l) !== u.position(C.selected.cards[0]) : !0,
        forced: !0,
        complexCard: !0,
        ai: (l) => u.value(l)
      }).forResult();
      if (!s.bool || !s.cards?.length) break;
      const c = n.getCards("he");
      for (const l of s.cards) c.remove(l);
      await n.discard({ cards: c });
      break;
    }
  }
}, cn = {
  names: [...v],
  /** 随机抽取 num 张军令（默认 2，与国战一致） */
  random(t = 2) {
    return [...v].randomGets(t).sort();
  },
  /** 发起军令：让 player 从随机军令里选一张，令 target 执行 */
  chooseJunlingFor(t, e, n = {}) {
    const i = b.createEvent("junlingChooseFor");
    return i.player = t, Object.assign(i, n), e && (i.target = e), i.setContent(Q), i;
  },
  /** 执行者选择是否执行军令 */
  chooseJunlingControl(t, e, n, i = [], o = {}) {
    const r = b.createEvent("junlingChooseControl");
    return r.player = t, r.source = e, r.junling = n, i.length && (r.targets = i.slice()), Object.assign(r, o), r.setContent(nn), r;
  },
  /** 执行军令的结算 */
  carryOutJunling(t, e, n, i = []) {
    const o = b.createEvent("junlingCarryOut");
    return o.player = t, o.source = e, o.junling = n, i.length && (o.targets = i.slice()), o.setContent(tn), o;
  },
  effect: W
};
export {
  K as b,
  sn as g,
  cn as j,
  N as s
};
