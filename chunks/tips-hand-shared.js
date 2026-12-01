import { onSetDev as q, onArenaReady as J } from "./hooks.js";
import { whichWayAPIOverride as Y } from "./override.js";
import { game as p, get as k, lib as _, _status as D, ui as L } from "noname";
import { c as Z, s as l, n as Q, i as j, a as V, r as ee, p as te } from "./tips-prompt-shared.js";
const S = [];
let E = null;
function be(e) {
  const t = () => {
    e.__dispose?.();
  };
  return E ? e.__dispose = E(e) : S.push(e), () => {
    const r = S.indexOf(e);
    if (r >= 0) {
      S.splice(r, 1);
      return;
    }
    t();
  };
}
function re(e) {
  E = e;
  for (const t of S.splice(0, S.length))
    t.__dispose = e(t);
}
const G = "rule:", O = { refresh: 0, cardEvaluations: 0 }, W = /* @__PURE__ */ new Map(), H = /* @__PURE__ */ new Set();
let B = null;
const F = /* @__PURE__ */ new WeakSet();
let m = null;
const v = /* @__PURE__ */ new Map(), P = /* @__PURE__ */ new Set();
function M() {
  return (p.players ?? []).concat(p.dead ?? []);
}
function $(e) {
  return e.nodeType === 1 && !!e.classList?.contains("card");
}
function ne(e, t) {
  return j(e) ? !0 : t === "hs" && k.position(e) === "s";
}
function z() {
  if (typeof MutationObserver == "function") {
    B ??= new MutationObserver(oe);
    for (const e of M())
      for (const t of [e.node?.handcards1, e.node?.handcards2])
        !t || F.has(t) || (B.observe(t, { childList: !0 }), t.__wwHandOwner = e, F.add(t));
  }
}
function oe(e) {
  for (const t of e) {
    const r = t.target.__wwHandOwner;
    if (!r) continue;
    let o = v.get(r);
    o || (o = { added: /* @__PURE__ */ new Set(), removed: /* @__PURE__ */ new Set() }, v.set(r, o));
    for (const n of Array.from(t.addedNodes))
      $(n) && o.added.add(n);
    for (const n of Array.from(t.removedNodes))
      $(n) && o.removed.add(n);
  }
  K();
}
function K() {
  m == null && (m = Q(() => {
    m = null, ce();
  }));
}
function ce() {
  z();
  const e = new Map(v), t = new Set(P);
  v.clear(), P.clear();
  const r = /* @__PURE__ */ new Set([...t, ...e.keys()]);
  for (const o of r)
    ae(o, t.has(o) ? void 0 : e.get(o));
}
function ae(e, t) {
  if (!e?.node) return;
  O.refresh++;
  const r = !t, o = t ?? { added: /* @__PURE__ */ new Set(), removed: /* @__PURE__ */ new Set() };
  for (const c of W.values()) {
    const a = G + c.id;
    if (c.playerFilter && !c.playerFilter(e)) {
      if (r)
        for (const d of e.getCards("hs")) l(d, a, []);
      else {
        for (const d of o.added) l(d, a, []);
        for (const d of o.removed) l(d, a, []);
      }
      continue;
    }
    const s = c.position ?? "h", i = e.getCards(s), f = { player: e, hand: i, reason: r ? "reset" : "handChange" }, g = r ? i : Array.from(o.added).filter((d) => ne(d, s));
    for (const d of g) {
      O.cardEvaluations++;
      try {
        const y = c.filter(d, e) ? c.text(d, e, f) : null;
        if (y) {
          const u = { id: c.id, text: y, type: "card", keepOnLeave: c.keepOnLeave === !0 };
          l(d, a, [u]);
        } else
          l(d, a, []);
      } catch (y) {
        console.error(`[WhichWayTips] handRule "${c.id}" 求值出错`, y);
      }
    }
    if (!r)
      for (const d of o.removed)
        c.keepOnLeave || j(d) || l(d, a, []);
  }
  const n = {
    player: e,
    hand: e.getCards("h"),
    added: r ? e.getCards("h") : Array.from(o.added),
    removed: r ? [] : Array.from(o.removed),
    full: r
  };
  for (const c of Array.from(H))
    try {
      c(n);
    } catch (a) {
      console.error("[WhichWayTips] onHandChange 回调出错", a);
    }
}
function se(e) {
  const t = G + e;
  for (const r of M())
    for (const o of r.getCards("hs")) l(o, t, []);
}
function N(e) {
  return W.has(e.id) && console.warn(`[WhichWayTips] handRule "${e.id}" 重复注册，后者覆盖前者`), W.set(e.id, e), C(), () => {
    W.delete(e.id), se(e.id);
  };
}
function C(e) {
  if (e) P.add(e);
  else for (const t of M()) P.add(t);
  K();
}
function ie(e) {
  return H.add(e), () => H.delete(e);
}
function de() {
  v.clear(), P.clear(), m != null && (Z(m), m = null), z(), C();
}
function le() {
  const e = /* @__PURE__ */ Symbol.for("whichWayTips.hand.skillHooks"), t = _.hooks;
  t[e] || (t[e] = !0, t.addSkillCheck.push((r, o) => C(o)), t.removeSkillCheck.push((r, o) => C(o)));
}
le();
re(N);
const w = { sessions: 0, registered: 0, applies: 0, playerWrites: 0, cardWrites: 0 }, h = [];
function U(e) {
  return e.map((t) => `${t.id ?? ""}\0${t.type ?? ""}\0${t.keepOnLeave ? "1" : "0"}\0${t.text}`).sort().join("");
}
function X(e, t) {
  const r = t.player, o = typeof t.position == "string" && t.position ? t.position : "h", n = r ? r.getCards(o) : [], c = L.selected.cards.slice(), a = L.selected.targets.slice(), s = k.card(), i = !!t.deadTarget || !!(s && k.info(s)?.deadTarget), f = (p.players ?? []).some((u) => {
    const R = u;
    return !!R.classList?.contains("selectable") || !!R.classList?.contains("selected");
  }), g = typeof t.filterTarget == "function" && f ? (p.players ?? []).concat(i ? p.dead ?? [] : []) : [], d = [], y = e.lastSelected;
  for (const u of c) y.has(u) || d.push(u);
  for (const u of y) c.includes(u) || d.push(u);
  return { event: t, player: r, candidates: n, selected: c, targets: a, targetCandidates: g, changed: d };
}
function fe(e, t) {
  const r = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), n = (a, s) => {
    if (!s) return;
    const i = o.get(a) ?? [];
    i.push(s), o.set(a, i);
  };
  if (t.selected.length) {
    for (const a of t.selected) {
      const s = e.assign ? e.assign(a, t) : t.player, i = s == null ? [] : Array.isArray(s) ? s : [s];
      for (const f of i) {
        if (!f.parentNode) continue;
        const g = r.get(f) ?? [];
        g.push(a), r.set(f, g);
      }
    }
    for (const [a, s] of r) n(a, e.playerText?.(a, s, t));
  }
  if (e.targetText)
    for (const a of t.targetCandidates) n(a, e.targetText(a, t));
  if (e.extraTargets)
    for (const a of e.extraTargets(t) ?? [])
      r.has(a) || a.parentNode && n(a, e.playerText?.(a, [], t));
  const c = [];
  for (const [a, s] of o)
    c.push({ player: a, items: [{ id: e.id, text: s.join("<br>"), type: "character" }] });
  return c;
}
function ue(e, t) {
  const r = /* @__PURE__ */ new Map();
  for (const n of t) {
    const c = r.get(n.player) ?? [];
    for (const a of n.items) {
      const s = {
        id: a.id ?? e.opts.id,
        text: a.text,
        type: a.type ?? "character",
        keepOnLeave: a.keepOnLeave === !0
      }, i = c.findIndex((f) => f.id === s.id);
      i < 0 ? c.push(s) : c.splice(i, 1, s);
    }
    r.set(n.player, c);
  }
  const o = /* @__PURE__ */ new Map();
  for (const [n, c] of r) o.set(n, U(c));
  for (const n of Array.from(e.appliedPlayers.keys()))
    o.has(n) || (l(n, e.owner, []), e.appliedPlayers.delete(n));
  for (const [n, c] of o)
    e.appliedPlayers.get(n) !== c && (l(n, e.owner, r.get(n)), w.playerWrites++, e.appliedPlayers.set(n, c), e.touchedPlayers.add(n));
}
function pe(e, t) {
  if (!e.opts.cardText) return;
  const r = /* @__PURE__ */ new Map();
  for (const n of t.candidates) {
    const c = e.opts.cardText(n, t);
    c && r.set(n, [{ id: e.opts.id, text: c, type: "card" }]);
  }
  const o = /* @__PURE__ */ new Map();
  for (const [n, c] of r) o.set(n, U(c));
  for (const n of Array.from(e.appliedCards.keys()))
    o.has(n) || (l(n, e.owner, []), e.appliedCards.delete(n));
  for (const [n, c] of o)
    e.appliedCards.get(n) !== c && (l(n, e.owner, r.get(n)), w.cardWrites++, e.appliedCards.set(n, c), e.touchedCards.add(n));
}
function he(e, t) {
  const r = X(e, t), o = e.opts.plan ? e.opts.plan(r) : fe(e.opts, r);
  w.applies++, ue(e, o), pe(e, r), e.lastSelected = new Set(r.selected), e.lastContext = r;
}
function x() {
  w.registered = h.length, w.sessions = h.filter((e) => !!e.event && !e.ended).length;
}
function ye(e) {
  for (const t of e.touchedPlayers) l(t, e.owner, []);
  for (const t of e.touchedCards) l(t, e.owner, []);
  e.touchedPlayers.clear(), e.touchedCards.clear(), e.appliedPlayers.clear(), e.appliedCards.clear(), e.lastSelected = /* @__PURE__ */ new Set(), e.lastContext = null, e.event = null, e.errorLogged = !1, x();
}
function A(e) {
  const t = e.event, r = e.lastContext;
  if (ye(e), t && e.opts.onEnd)
    try {
      const o = r ?? X(e, t), n = t.result, c = Array.isArray(n?.cards) && n.cards.length ? n.cards.slice() : o.selected, a = Array.isArray(n?.targets) && n.targets.length ? n.targets.slice() : o.targets;
      e.opts.onEnd({ ...o, selected: c, targets: a, result: n });
    } catch (o) {
      console.error("[WhichWayTips] bindSelectionPrompt onEnd 出错", o);
    }
}
function b(e) {
  if (e.ended) return;
  A(e), e.ended = !0;
  const t = h.indexOf(e);
  t >= 0 && h.splice(t, 1), x();
}
function ge(e, t) {
  if (e.event) {
    if (e.event === t) return !0;
    if (e.event.result === void 0 && D.event === e.event) return !1;
    if (e.persistent) A(e);
    else
      return b(e), !1;
  }
  return t.result !== void 0 || !e.opts.match?.(t) ? !1 : (e.event = t, x(), !0);
}
function ke(e, t) {
  if (!(D.video || !p.me) && !(!e || typeof e.isMine != "function" || !e.isMine())) {
    for (const r of h.slice())
      if (!r.ended && ge(r, e))
        try {
          he(r, e);
        } catch (o) {
          r.errorLogged || (r.errorLogged = !0, console.error(`[WhichWayTips] bindSelectionPrompt "${r.opts.id}" 应用提示出错`, o));
        }
  }
}
function me(e, t) {
  if (!D.video && !(!Array.isArray(t) || t.length !== 3))
    for (const r of h.slice())
      r.event === e && (r.persistent ? A(r) : b(r));
}
function we() {
  const e = _.hooks, t = /* @__PURE__ */ Symbol.for("whichWayTips.selection.hooks");
  e[t] || (e[t] = !0, e.checkEnd.push(ke), e.uncheckEnd.push(me));
}
function Se(e) {
  if (!e.event && !e.match) throw new Error("[WhichWayTips] bindSelectionPrompt 需要 event 或 match");
  we();
  const t = {
    opts: e,
    owner: `selection:${e.id}`,
    event: e.event ?? null,
    appliedPlayers: /* @__PURE__ */ new Map(),
    appliedCards: /* @__PURE__ */ new Map(),
    touchedPlayers: /* @__PURE__ */ new Set(),
    touchedCards: /* @__PURE__ */ new Set(),
    lastSelected: /* @__PURE__ */ new Set(),
    lastContext: null,
    persistent: !e.event,
    ended: !1,
    errorLogged: !1
  };
  return h.push(t), x(), {
    stop() {
      b(t);
    },
    get active() {
      return !t.ended;
    }
  };
}
function ve() {
  for (const e of h.slice())
    e.persistent ? A(e) : b(e);
}
const Pe = /* @__PURE__ */ new Set([
  "addGroup",
  "addNature",
  "checkBegin",
  "checkEnd",
  "uncheckBegin",
  "uncheckEnd",
  "checkOverflow",
  "refreshSkin"
]);
function Ce(e, t) {
  switch (e) {
    case "checkCard":
    case "uncheckCard":
    case "checkTarget":
    case "uncheckTarget":
    case "checkButton":
    case "uncheckButton":
    case "checkUpdate":
    case "checkTipBottom":
    case "checkSkillAnimate":
      return t[0] ?? null;
    case "checkDamage1":
    case "checkDamage2":
    case "checkDamage3":
    case "checkDamage4":
    case "checkDie":
    case "addSkillCheck":
    case "removeSkillCheck":
      return t[1] ?? null;
    default:
      return null;
  }
}
function Te(e, t) {
  switch (e) {
    case "checkBegin":
    case "checkEnd":
    case "uncheckBegin":
    case "uncheckEnd":
    case "checkDamage1":
    case "checkDamage2":
    case "checkDamage3":
    case "checkDamage4":
    case "checkDie":
      return t[0] ?? null;
    case "checkCard":
    case "uncheckCard":
    case "checkTarget":
    case "uncheckTarget":
    case "checkButton":
    case "uncheckButton":
      return t[1] ?? null;
    default:
      return D.event ?? null;
  }
}
class We {
  registerHook(t, r) {
    if (r || (r = this._hookTriggerDefaultFunc), this.triggerHooks[t]) {
      console.warn(`[WhichWayTips] hook ${t} already registered`);
      return;
    }
    if (this.triggerHooks[t] = r, _.hooks[t]) _.hooks[t].push((...o) => r(t, ...o));
    else throw new Error(`[WhichWayTips] hook ${t} not found`);
  }
  _hookTriggerDefaultFunc(t, ...r) {
    T._dispatch(t, ...r);
  }
  /**
   * 自动清除的分发入口。
   *
   * 24 个 trigger 分两类：
   * - **全局触发**（`GLOBAL_DEL_TRIGGERS`）：语义是「id 命中就清」，保持旧的全量扫描；
   * - **实体触发**：只扫参数里那个卡牌 / 角色上的登记，避免 `checkCard` 每张牌回调一次时
   *   退化成 O(P·H²)。
   */
  _dispatch(t, ...r) {
    const o = this.autoDelPrompt;
    if (!o || Object.keys(o.card).length === 0 && Object.keys(o.player).length === 0) return;
    const n = Te(t, r);
    if (!n) return;
    if (Pe.has(t)) {
      this._sweepAll(n, t);
      return;
    }
    const c = Ce(t, r);
    c && this._sweepEntity(c, n, t);
  }
  /** 旧的「全场扫描」：只给全局 trigger 用，语义与改造前一致 */
  _sweepAll(t, r) {
    const o = this.autoDelPrompt, n = { player: /* @__PURE__ */ new Set(), card: /* @__PURE__ */ new Set() };
    for (const c of p.players.concat(p.dead)) {
      for (const a in o.player) {
        const s = o.player[a];
        (s === !0 || typeof s == "function" && s(t, r, c)) && (this.removePrompt(c, a), n.player.add(a));
      }
      for (const a of c.getCards("h"))
        for (const s in o.card) {
          const i = o.card[s];
          (i === !0 || typeof i == "function" && i(t, r, c)) && (this.removePrompt(a, s), n.card.add(s));
        }
    }
    for (const c of n.player) delete o.player[c];
    for (const c of n.card) delete o.card[c];
  }
  /** 新的「按实体扫描」：只扫参数指向的卡牌 / 角色上的登记 */
  _sweepEntity(t, r, o) {
    const n = this.entityRegs.get(t);
    if (!n) return;
    const c = this.isPlayer(t) ? "player" : "card", a = this.isPlayer(t) ? t : k.owner(t);
    for (const [s, i] of Array.from(n)) {
      if (!this.autoDelPrompt[c][s]) {
        n.delete(s);
        continue;
      }
      i !== !0 && !(typeof i == "function" && i(r, o, a)) || (this.removePrompt(t, s), n.delete(s), delete this.autoDelPrompt[c][s]);
    }
  }
  getID(t) {
    return k.itemtype(t) === "player" ? t.playerid : t.cardid;
  }
  registerDel(t, r, o, n) {
    const c = this.isPlayer(t);
    this.autoDelPrompt ??= { player: {}, card: {} }, this.autoDelPrompt[c ? "player" : "card"][o] = n || !0;
    let a = this.entityRegs.get(t);
    a || (a = /* @__PURE__ */ new Map(), this.entityRegs.set(t, a)), a.set(o, n || !0), this.triggerHooks[r] || this.registerHook(r);
  }
  isPlayer = (t) => k.itemtype(t) === "player";
  /**
   * 在卡牌 / 角色上添加一条提示（同 id 则更新文本）。
   *
   * 提示的 DOM 与样式由 `src/tips/promptSJZX.vue` 组件负责（原 `css/extension.css` 里的
   * `.promptSJZX` 系列已挪进该组件，`.promptSJZX-Wrapper` 也由组件渲染 —— 不会再出现
   * "只挂了 `.promptSJZX`、导致 `.promptSJZX-Wrapper .promptSJZX` 匹配不上"的情况），
   * 这里只负责登记与（配合 `registerDel` 的）自动清除。
   *
   * **卡牌提示默认「离手自动清除」**：卡牌离开手牌区（进弃牌堆 / 装备区 / 判定区 / 牌堆 / 特殊区…）后，
   * 该牌上所有未声明保留的提示都会被清掉；需要让提示跟着牌走时把 `keepOnLeave` 传 `true`。
   *
   * @param el 目标卡牌 / 角色
   * @param str 提示内容（按 HTML 渲染，与改造前 `innerHTML` 一致）
   * @param id 提示 id，缺省用内容本身；同 id 视为更新
   * @param del 自动清除的触发时机
   * @param keepOnLeave 仅对卡牌提示有意义：离开手牌区后是否保留，默认 false（自动清除）
   */
  addPrompt(t, r, o, n, c = !1) {
    const a = o || r;
    return V(t, {
      id: a,
      text: r,
      type: this.isPlayer(t) ? "character" : "card",
      keepOnLeave: c
    }), n && this.registerDel(t, n, a), t;
  }
  /**
   * 移除卡牌 / 角色上的提示（删空后容器会自动收掉）
   * @param el 目标卡牌 / 角色
   * @param id 只移除该 id 的提示；不传则移除全部
   */
  removePrompt(t, r) {
    return ee(t, typeof r == "string" ? r : void 0), t;
  }
  /**
   * 声明式手牌规则：作者只描述「哪些牌 / 什么条件 / 显示什么」，
   * 框架在手牌变动时自动重算，不需要写技能监听手牌。
   *
   * 模块顶层（`packs` 阶段）请用 `tips/rules.ts` 的 `handRule`（此时 tips 还没加载）；
   * 运行期（技能 `init` / `content`）用这个方法。
   * @returns 注销函数
   */
  handRule(t) {
    return N(t);
  }
  /** 手牌变化统一回调（已按玩家合并、按差集触发） */
  onHandChange(t) {
    return ie(t);
  }
  /** 手动重算手牌规则；不传 player 则全场重算 */
  refreshHand(t) {
    C(t);
  }
  /**
   * 绑定一次选牌 / 选目标联动。
   *
   * - `assign(card, ctx)`：一张牌算到哪些角色头上（返回数组表示一张牌关联多个角色）；
   * - `playerText(target, cards, ctx)`：该角色名下已选的牌 → 显示文本；
   * - `targetText(target, ctx)`：候选目标自身的文本（替代旧 `filterTarget` 里的副作用）；
   * - `extraTargets(ctx)`：不依赖牌的额外角色；
   * - `plan(ctx)`：完全自定义（同一角色可给多条不同 id 的提示）。
   *
   * 每次 `game.check()` 后按 `checkEnd` 重算，只写内容变化的角色 / 牌；
   * 确认 / 取消 / 超时 / 自动结算都会自动收尾。
   * @returns 会话句柄（`stop()` 立即收尾）
   */
  bindSelectionPrompt(t) {
    return Se(t);
  }
  /**
   * 清理本局运行期状态（建场时由 `onArenaReady` 调用）。
   *
   * 只清「登记表」，不动 `lib.hooks` 里已经 push 的 dispatcher（`lib.hooks` 是
   * `defaultHooks` 的浅拷贝、数组共享引用，push 无法回滚，见 `apps/core/noname/library/index.js:436`）。
   */
  reset() {
    this.autoDelPrompt = {
      player: {},
      card: {}
    }, this.entityRegs = /* @__PURE__ */ new WeakMap(), de(), ve();
  }
  autoDelPrompt = {
    player: {},
    card: {}
  };
  /** 实体 → 该实体上登记的 id（只给「实体触发」用；WeakMap 不阻止卡牌 / 角色回收） */
  entityRegs = /* @__PURE__ */ new WeakMap();
  //@ts-ignore
  triggerHooks = {};
}
const T = new We();
q({
  name: "WhichWayTips_dev",
  fn() {
    window.whichWayTips = T;
    const e = te;
    e.hand = O, e.selection = w, window.whichWayTipsStats = e;
  }
});
J({
  name: "WhichWayTips_reset",
  fn: () => {
    T.reset();
  }
});
const I = /* @__PURE__ */ Symbol.for("whichWayTips.cardCopyHook");
window[I] || (window[I] = !0, Y.appendHook("lib.element.Card.prototype.copy", {
  after(e) {
    return e?.querySelectorAll?.(".promptSJZX-Wrapper").forEach((t) => t.remove()), e;
  }
}).catch((e) => console.warn("[WhichWayTips] 无法挂载 Card.prototype.copy 清理钩子", e)));
window.whichWay.register("tips", T);
const Ee = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  whichWayTips: T
}, Symbol.toStringTag, { value: "Module" }));
export {
  be as h,
  Ee as i,
  T as w
};
