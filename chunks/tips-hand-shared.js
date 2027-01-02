import { onSetDev as me, onArenaReady as ge } from "./hooks.js";
import { whichWayAPIOverride as we } from "./override.js";
import { game as v, get as _, lib as F, _status as $, ui as Y } from "noname";
import { ref as Q, onMounted as ke, watch as ve, nextTick as Se, onBeforeUnmount as Ce, openBlock as Z, createElementBlock as G, normalizeStyle as _e, Fragment as xe, renderList as Pe, normalizeClass as Te, createElementVNode as We, reactive as Ae, createApp as De } from "vue";
import { _ as Oe } from "./_plugin-vue_export-helper.js";
const Ee = ["innerHTML"], Le = 15, He = 8, be = {
  __name: "promptSJZX",
  props: {
    /**
     * 提示列表：同一宿主元素上的多条提示会在容器里依次排列（各占一行）
     * `owner` 参与 v-for 的 key（不同来源允许复用同一个 id）
     * @type {Array<{ id: string, text: string, type: "card" | "character", owner?: string, keepOnLeave?: boolean }>}
     */
    prompts: { type: Array, default: () => [] }
  },
  setup(e) {
    const t = e, r = Q(null), n = Q(!1);
    function o(a) {
      const i = (
        /** @type {HTMLElement & { _fitKey?: string }} */
        a
      ), f = i?.firstElementChild, m = i?.clientWidth;
      if (!f || !m) return !1;
      const l = `${m}|${f.textContent}`;
      if (i._fitKey === l) return !0;
      i._fitKey = l;
      let u = Le;
      for (i.style.fontSize = `${u}px`; u > He && f.scrollWidth > m; )
        u -= 1, i.style.fontSize = `${u}px`;
      return !0;
    }
    function s() {
      const a = r.value;
      if (!a) return;
      let i = !1;
      for (const f of Array.from(a.children)) i = o(f) || i;
      (i || !a.children.length) && (n.value = !0);
    }
    let c = null;
    return ke(() => {
      s(), typeof ResizeObserver == "function" ? (c = new ResizeObserver(() => s()), c.observe(r.value)) : window.addEventListener("resize", s), document.fonts?.ready?.then(() => {
        for (const a of Array.from(r.value?.children || []))
          delete a._fitKey;
        s();
      });
    }), ve(
      () => t.prompts.map((a) => a.text).join("\0"),
      () => Se(s)
    ), Ce(() => {
      c?.disconnect(), window.removeEventListener("resize", s);
    }), (a, i) => (Z(), G("div", {
      ref_key: "wrapper",
      ref: r,
      class: "promptSJZX-Wrapper",
      style: _e(n.value ? null : { visibility: "hidden" })
    }, [
      (Z(!0), G(xe, null, Pe(e.prompts, (f) => (Z(), G("div", {
        key: (f.owner || "legacy") + ":" + f.id,
        class: Te(["promptSJZX", f.type === "character" ? "promptCharacterSJZX" : "promptCardSJZX"])
      }, [
        We("span", {
          class: "promptSJZX-Text",
          innerHTML: f.text
        }, null, 8, Ee)
      ], 2))), 128))
    ], 4));
  }
}, Me = /* @__PURE__ */ Oe(be, [["__scopeId", "data-v-de4fb824"]]), Re = "legacy", w = {
  createApp: 0,
  destroy: 0,
  upsert: 0,
  skipped: 0,
  setCalls: 0,
  setDiff: 0,
  deferredDestroy: 0
}, A = /* @__PURE__ */ new WeakMap(), x = /* @__PURE__ */ new WeakMap(), I = /* @__PURE__ */ new Set(), se = "handcards";
let ee = null, N = null;
function ce(e) {
  return typeof requestAnimationFrame == "function" ? requestAnimationFrame(e) : window.setTimeout(e, 0);
}
function ae(e) {
  typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(e) : window.clearTimeout(e);
}
function D(e) {
  return !!((e.timeout && e.destiny?.classList ? e.destiny : null) ?? e.parentNode)?.classList?.contains(se);
}
function ie() {
  ee ??= new MutationObserver(Fe);
  for (const e of document.querySelectorAll(`.${se}`))
    ee.observe(e, { childList: !0 });
}
function Fe() {
  N == null && (N = window.setTimeout(() => {
    N = null, ie();
    for (const e of Array.from(I)) {
      const t = e.deref();
      t ? x.get(t)?.verify() : I.delete(e);
    }
  }, 0));
}
function Ie(e, t) {
  const r = x.get(e);
  if (r) return r.ref;
  const n = new WeakRef(e);
  return x.set(e, { verify: t, ref: n }), I.add(n), ie(), n;
}
function de(e) {
  const t = A.get(e);
  if (t) return t;
  const r = Ae({ prompts: [] }), n = document.createElement("div"), o = De(Me, r);
  o.mount(n), w.createApp++;
  const s = n.firstElementChild;
  e.appendChild(s);
  let c = D(e), a = null, i = !1;
  const f = () => r.prompts.some((d) => d.type === "card" && !d.keepOnLeave), m = () => {
    if (i || !f()) return;
    const d = D(e);
    if (c && !d && (r.prompts = r.prompts.filter((p) => p.type !== "card" || p.keepOnLeave), !r.prompts.length)) {
      M.destroy();
      return;
    }
    c = d;
  }, l = (d) => {
    d.type !== "card" || d.keepOnLeave || x.has(e) || (c = D(e), Ie(e, m));
  }, u = () => {
    a != null && (ae(a), a = null);
  }, g = () => {
    a != null || i || (w.deferredDestroy++, a = ce(() => {
      a = null, !i && !r.prompts.length && M.destroy();
    }));
  }, W = (d) => ({
    ...d,
    owner: d.owner ?? Re,
    keepOnLeave: d.keepOnLeave === !0
  }), U = (d, p) => d.text === p.text && d.type === p.type && d.keepOnLeave === p.keepOnLeave, M = {
    el: s,
    get items() {
      return r.prompts.map((d) => ({ ...d }));
    },
    upsert(d) {
      if (i) return;
      u();
      const p = W(d), C = r.prompts.findIndex((h) => h.owner === p.owner && h.id === p.id);
      if (C < 0)
        r.prompts.push(p), w.upsert++;
      else if (U(r.prompts[C], p)) {
        w.skipped++;
        return;
      } else
        r.prompts.splice(C, 1, p), w.upsert++;
      l(p);
    },
    set(d, p) {
      if (i) return;
      u(), w.setCalls++;
      const C = /* @__PURE__ */ new Map();
      for (const h of p) {
        const k = W({ ...h, owner: d });
        C.set(k.id, k);
      }
      for (let h = r.prompts.length - 1; h >= 0; h--) {
        const k = r.prompts[h];
        k.owner === d && !C.has(k.id) && (r.prompts.splice(h, 1), w.setDiff++);
      }
      for (const h of C.values()) {
        const k = r.prompts.findIndex((V) => V.owner === d && V.id === h.id);
        k < 0 ? (r.prompts.push(h), w.setDiff++) : U(r.prompts[k], h) || (r.prompts.splice(k, 1, h), w.setDiff++), l(h);
      }
      r.prompts.length || g();
    },
    remove(d) {
      if (!i) {
        if (d == null) r.prompts.length = 0;
        else
          for (let p = r.prompts.length - 1; p >= 0; p--)
            r.prompts[p].id === d && r.prompts.splice(p, 1);
        r.prompts.length || g();
      }
    },
    destroy() {
      if (i) return;
      i = !0, u(), A.delete(e);
      const d = x.get(e);
      d && (I.delete(d.ref), x.delete(e)), w.destroy++, o.unmount(), s.remove();
    }
  };
  return A.set(e, M), M;
}
function $e(e, t) {
  const r = de(e);
  return r.upsert(t), r;
}
function ze(e, t) {
  A.get(e)?.remove(t);
}
function y(e, t, r) {
  const n = A.get(e);
  if (!n) {
    if (!r.length) return;
    de(e).set(t, r);
    return;
  }
  n.set(t, r);
}
const O = [];
let J = null;
function mt(e) {
  const t = () => {
    e.__dispose?.();
  };
  return J ? e.__dispose = J(e) : O.push(e), () => {
    const r = O.indexOf(e);
    if (r >= 0) {
      O.splice(r, 1);
      return;
    }
    t();
  };
}
function Be(e) {
  J = e;
  for (const t of O.splice(0, O.length))
    t.__dispose = e(t);
}
const le = "rule:", j = { refresh: 0, cardEvaluations: 0 }, R = /* @__PURE__ */ new Map(), K = /* @__PURE__ */ new Set();
let te = null;
const re = /* @__PURE__ */ new WeakSet();
let P = null;
const E = /* @__PURE__ */ new Map(), L = /* @__PURE__ */ new Set();
function q() {
  return (v.players ?? []).concat(v.dead ?? []);
}
function ne(e) {
  return e.nodeType === 1 && !!e.classList?.contains("card");
}
function Xe(e, t) {
  return D(e) ? !0 : t === "hs" && _.position(e) === "s";
}
function fe() {
  if (typeof MutationObserver == "function") {
    te ??= new MutationObserver(Ze);
    for (const e of q())
      for (const t of [e.node?.handcards1, e.node?.handcards2])
        !t || re.has(t) || (te.observe(t, { childList: !0 }), t.__wwHandOwner = e, re.add(t));
  }
}
function Ze(e) {
  for (const t of e) {
    const r = t.target.__wwHandOwner;
    if (!r) continue;
    let n = E.get(r);
    n || (n = { added: /* @__PURE__ */ new Set(), removed: /* @__PURE__ */ new Set() }, E.set(r, n));
    for (const o of Array.from(t.addedNodes))
      ne(o) && n.added.add(o);
    for (const o of Array.from(t.removedNodes))
      ne(o) && n.removed.add(o);
  }
  pe();
}
function pe() {
  P == null && (P = ce(() => {
    P = null, Ge();
  }));
}
function Ge() {
  fe();
  const e = new Map(E), t = new Set(L);
  E.clear(), L.clear();
  const r = /* @__PURE__ */ new Set([...t, ...e.keys()]);
  for (const n of r)
    Ne(n, t.has(n) ? void 0 : e.get(n));
}
function Ne(e, t) {
  if (!e?.node) return;
  j.refresh++;
  const r = !t, n = t ?? { added: /* @__PURE__ */ new Set(), removed: /* @__PURE__ */ new Set() };
  for (const s of R.values()) {
    const c = le + s.id;
    if (s.playerFilter && !s.playerFilter(e)) {
      if (r)
        for (const l of e.getCards("hs")) y(l, c, []);
      else {
        for (const l of n.added) y(l, c, []);
        for (const l of n.removed) y(l, c, []);
      }
      continue;
    }
    const a = s.position ?? "h", i = e.getCards(a), f = { player: e, hand: i, reason: r ? "reset" : "handChange" }, m = r ? i : Array.from(n.added).filter((l) => Xe(l, a));
    for (const l of m) {
      j.cardEvaluations++;
      try {
        const u = s.filter(l, e) ? s.text(l, e, f) : null;
        if (u) {
          const g = { id: s.id, text: u, type: "card", keepOnLeave: s.keepOnLeave === !0 };
          y(l, c, [g]);
        } else
          y(l, c, []);
      } catch (u) {
        console.error(`[WhichWayTips] handRule "${s.id}" 求值出错`, u);
      }
    }
    if (!r)
      for (const l of n.removed)
        s.keepOnLeave || D(l) || y(l, c, []);
  }
  const o = {
    player: e,
    hand: e.getCards("h"),
    added: r ? e.getCards("h") : Array.from(n.added),
    removed: r ? [] : Array.from(n.removed),
    full: r
  };
  for (const s of Array.from(K))
    try {
      s(o);
    } catch (c) {
      console.error("[WhichWayTips] onHandChange 回调出错", c);
    }
}
function Je(e) {
  const t = le + e;
  for (const r of q())
    for (const n of r.getCards("hs")) y(n, t, []);
}
function ue(e) {
  return R.has(e.id) && console.warn(`[WhichWayTips] handRule "${e.id}" 重复注册，后者覆盖前者`), R.set(e.id, e), H(), () => {
    R.delete(e.id), Je(e.id);
  };
}
function H(e) {
  if (e) L.add(e);
  else for (const t of q()) L.add(t);
  pe();
}
function je(e) {
  return K.add(e), () => K.delete(e);
}
function Ke() {
  E.clear(), L.clear(), P != null && (ae(P), P = null), fe(), H();
}
function qe() {
  const e = /* @__PURE__ */ Symbol.for("whichWayTips.hand.skillHooks"), t = F.hooks;
  t[e] || (t[e] = !0, t.addSkillCheck.push((r, n) => H(n)), t.removeSkillCheck.push((r, n) => H(n)));
}
qe();
Be(ue);
const T = { sessions: 0, registered: 0, applies: 0, playerWrites: 0, cardWrites: 0 }, S = [];
function he(e) {
  return e.map((t) => `${t.id ?? ""}\0${t.type ?? ""}\0${t.keepOnLeave ? "1" : "0"}\0${t.text}`).sort().join("");
}
function ye(e, t) {
  const r = t.player, n = typeof t.position == "string" && t.position ? t.position : "h", o = r ? r.getCards(n) : [], s = Y.selected.cards.slice(), c = Y.selected.targets.slice(), a = _.card(), i = !!t.deadTarget || !!(a && _.info(a)?.deadTarget), f = (v.players ?? []).some((g) => {
    const W = g;
    return !!W.classList?.contains("selectable") || !!W.classList?.contains("selected");
  }), m = typeof t.filterTarget == "function" && f ? (v.players ?? []).concat(i ? v.dead ?? [] : []) : [], l = [], u = e.lastSelected;
  for (const g of s) u.has(g) || l.push(g);
  for (const g of u) s.includes(g) || l.push(g);
  return { event: t, player: r, candidates: o, selected: s, targets: c, targetCandidates: m, changed: l };
}
function Ue(e, t) {
  const r = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), o = (c, a) => {
    if (!a) return;
    const i = n.get(c) ?? [];
    i.push(a), n.set(c, i);
  };
  if (t.selected.length) {
    for (const c of t.selected) {
      const a = e.assign ? e.assign(c, t) : t.player, i = a == null ? [] : Array.isArray(a) ? a : [a];
      for (const f of i) {
        if (!f.parentNode) continue;
        const m = r.get(f) ?? [];
        m.push(c), r.set(f, m);
      }
    }
    for (const [c, a] of r) o(c, e.playerText?.(c, a, t));
  }
  if (e.targetText)
    for (const c of t.targetCandidates) o(c, e.targetText(c, t));
  if (e.extraTargets)
    for (const c of e.extraTargets(t) ?? [])
      r.has(c) || c.parentNode && o(c, e.playerText?.(c, [], t));
  const s = [];
  for (const [c, a] of n)
    s.push({ player: c, items: [{ id: e.id, text: a.join("<br>"), type: "character" }] });
  return s;
}
function Ve(e, t) {
  const r = /* @__PURE__ */ new Map();
  for (const o of t) {
    const s = r.get(o.player) ?? [];
    for (const c of o.items) {
      const a = {
        id: c.id ?? e.opts.id,
        text: c.text,
        type: c.type ?? "character",
        keepOnLeave: c.keepOnLeave === !0
      }, i = s.findIndex((f) => f.id === a.id);
      i < 0 ? s.push(a) : s.splice(i, 1, a);
    }
    r.set(o.player, s);
  }
  const n = /* @__PURE__ */ new Map();
  for (const [o, s] of r) n.set(o, he(s));
  for (const o of Array.from(e.appliedPlayers.keys()))
    n.has(o) || (y(o, e.owner, []), e.appliedPlayers.delete(o));
  for (const [o, s] of n)
    e.appliedPlayers.get(o) !== s && (y(o, e.owner, r.get(o)), T.playerWrites++, e.appliedPlayers.set(o, s), e.touchedPlayers.add(o));
}
function Ye(e, t) {
  if (!e.opts.cardText) return;
  const r = /* @__PURE__ */ new Map();
  for (const o of t.candidates) {
    const s = e.opts.cardText(o, t);
    s && r.set(o, [{ id: e.opts.id, text: s, type: "card" }]);
  }
  const n = /* @__PURE__ */ new Map();
  for (const [o, s] of r) n.set(o, he(s));
  for (const o of Array.from(e.appliedCards.keys()))
    n.has(o) || (y(o, e.owner, []), e.appliedCards.delete(o));
  for (const [o, s] of n)
    e.appliedCards.get(o) !== s && (y(o, e.owner, r.get(o)), T.cardWrites++, e.appliedCards.set(o, s), e.touchedCards.add(o));
}
function Qe(e, t) {
  const r = ye(e, t), n = e.opts.plan ? e.opts.plan(r) : Ue(e.opts, r);
  T.applies++, Ve(e, n), Ye(e, r), e.lastSelected = new Set(r.selected), e.lastContext = r;
}
function z() {
  T.registered = S.length, T.sessions = S.filter((e) => !!e.event && !e.ended).length;
}
function et(e) {
  for (const t of e.touchedPlayers) y(t, e.owner, []);
  for (const t of e.touchedCards) y(t, e.owner, []);
  e.touchedPlayers.clear(), e.touchedCards.clear(), e.appliedPlayers.clear(), e.appliedCards.clear(), e.lastSelected = /* @__PURE__ */ new Set(), e.lastContext = null, e.event = null, e.errorLogged = !1, z();
}
function B(e) {
  const t = e.event, r = e.lastContext;
  if (et(e), t && e.opts.onEnd)
    try {
      const n = r ?? ye(e, t), o = t.result, s = Array.isArray(o?.cards) && o.cards.length ? o.cards.slice() : n.selected, c = Array.isArray(o?.targets) && o.targets.length ? o.targets.slice() : n.targets;
      e.opts.onEnd({ ...n, selected: s, targets: c, result: o });
    } catch (n) {
      console.error("[WhichWayTips] bindSelectionPrompt onEnd 出错", n);
    }
}
function X(e) {
  if (e.ended) return;
  B(e), e.ended = !0;
  const t = S.indexOf(e);
  t >= 0 && S.splice(t, 1), z();
}
function tt(e, t) {
  if (e.event) {
    if (e.event === t) return !0;
    if (e.event.result === void 0 && $.event === e.event) return !1;
    if (e.persistent) B(e);
    else
      return X(e), !1;
  }
  return t.result !== void 0 || !e.opts.match?.(t) ? !1 : (e.event = t, z(), !0);
}
function rt(e, t) {
  if (!($.video || !v.me) && !(!e || typeof e.isMine != "function" || !e.isMine())) {
    for (const r of S.slice())
      if (!r.ended && tt(r, e))
        try {
          Qe(r, e);
        } catch (n) {
          r.errorLogged || (r.errorLogged = !0, console.error(`[WhichWayTips] bindSelectionPrompt "${r.opts.id}" 应用提示出错`, n));
        }
  }
}
function nt(e, t) {
  if (!$.video && !(!Array.isArray(t) || t.length !== 3))
    for (const r of S.slice())
      r.event === e && (r.persistent ? B(r) : X(r));
}
function ot() {
  const e = F.hooks, t = /* @__PURE__ */ Symbol.for("whichWayTips.selection.hooks");
  e[t] || (e[t] = !0, e.checkEnd.push(rt), e.uncheckEnd.push(nt));
}
function st(e) {
  if (!e.event && !e.match) throw new Error("[WhichWayTips] bindSelectionPrompt 需要 event 或 match");
  ot();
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
  return S.push(t), z(), {
    stop() {
      X(t);
    },
    get active() {
      return !t.ended;
    }
  };
}
function ct() {
  for (const e of S.slice())
    e.persistent ? B(e) : X(e);
}
const at = /* @__PURE__ */ new Set([
  "addGroup",
  "addNature",
  "checkBegin",
  "checkEnd",
  "uncheckBegin",
  "uncheckEnd",
  "checkOverflow",
  "refreshSkin"
]);
function it(e, t) {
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
function dt(e, t) {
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
      return $.event ?? null;
  }
}
class lt {
  registerHook(t, r) {
    if (r || (r = this._hookTriggerDefaultFunc), this.triggerHooks[t]) {
      console.warn(`[WhichWayTips] hook ${t} already registered`);
      return;
    }
    if (this.triggerHooks[t] = r, F.hooks[t]) F.hooks[t].push((...n) => r(t, ...n));
    else throw new Error(`[WhichWayTips] hook ${t} not found`);
  }
  _hookTriggerDefaultFunc(t, ...r) {
    b._dispatch(t, ...r);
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
    const n = this.autoDelPrompt;
    if (!n || Object.keys(n.card).length === 0 && Object.keys(n.player).length === 0) return;
    const o = dt(t, r);
    if (!o) return;
    if (at.has(t)) {
      this._sweepAll(o, t);
      return;
    }
    const s = it(t, r);
    s && this._sweepEntity(s, o, t);
  }
  /** 旧的「全场扫描」：只给全局 trigger 用，语义与改造前一致 */
  _sweepAll(t, r) {
    const n = this.autoDelPrompt, o = { player: /* @__PURE__ */ new Set(), card: /* @__PURE__ */ new Set() };
    for (const s of v.players.concat(v.dead)) {
      for (const c in n.player) {
        const a = n.player[c];
        (a === !0 || typeof a == "function" && a(t, r, s)) && (this.removePrompt(s, c), o.player.add(c));
      }
      for (const c of s.getCards("h"))
        for (const a in n.card) {
          const i = n.card[a];
          (i === !0 || typeof i == "function" && i(t, r, s)) && (this.removePrompt(c, a), o.card.add(a));
        }
    }
    for (const s of o.player) delete n.player[s];
    for (const s of o.card) delete n.card[s];
  }
  /** 新的「按实体扫描」：只扫参数指向的卡牌 / 角色上的登记 */
  _sweepEntity(t, r, n) {
    const o = this.entityRegs.get(t);
    if (!o) return;
    const s = this.isPlayer(t) ? "player" : "card", c = this.isPlayer(t) ? t : _.owner(t);
    for (const [a, i] of Array.from(o)) {
      if (!this.autoDelPrompt[s][a]) {
        o.delete(a);
        continue;
      }
      i !== !0 && !(typeof i == "function" && i(r, n, c)) || (this.removePrompt(t, a), o.delete(a), delete this.autoDelPrompt[s][a]);
    }
  }
  getID(t) {
    return _.itemtype(t) === "player" ? t.playerid : t.cardid;
  }
  registerDel(t, r, n, o) {
    const s = this.isPlayer(t);
    this.autoDelPrompt ??= { player: {}, card: {} }, this.autoDelPrompt[s ? "player" : "card"][n] = o || !0;
    let c = this.entityRegs.get(t);
    c || (c = /* @__PURE__ */ new Map(), this.entityRegs.set(t, c)), c.set(n, o || !0), this.triggerHooks[r] || this.registerHook(r);
  }
  isPlayer = (t) => _.itemtype(t) === "player";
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
  addPrompt(t, r, n, o, s = !1) {
    const c = n || r;
    return $e(t, {
      id: c,
      text: r,
      type: this.isPlayer(t) ? "character" : "card",
      keepOnLeave: s
    }), o && this.registerDel(t, o, c), t;
  }
  /**
   * 移除卡牌 / 角色上的提示（删空后容器会自动收掉）
   * @param el 目标卡牌 / 角色
   * @param id 只移除该 id 的提示；不传则移除全部
   */
  removePrompt(t, r) {
    return ze(t, typeof r == "string" ? r : void 0), t;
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
    return ue(t);
  }
  /** 手牌变化统一回调（已按玩家合并、按差集触发） */
  onHandChange(t) {
    return je(t);
  }
  /** 手动重算手牌规则；不传 player 则全场重算 */
  refreshHand(t) {
    H(t);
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
    return st(t);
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
    }, this.entityRegs = /* @__PURE__ */ new WeakMap(), Ke(), ct();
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
const b = new lt();
me({
  name: "WhichWayTips_dev",
  fn() {
    window.whichWayTips = b;
    const e = w;
    e.hand = j, e.selection = T, window.whichWayTipsStats = e;
  }
});
ge({
  name: "WhichWayTips_reset",
  fn: () => {
    b.reset();
  }
});
const oe = /* @__PURE__ */ Symbol.for("whichWayTips.cardCopyHook");
window[oe] || (window[oe] = !0, we.appendHook("lib.element.Card.prototype.copy", {
  after(e) {
    return e?.querySelectorAll?.(".promptSJZX-Wrapper").forEach((t) => t.remove()), e;
  }
}).catch((e) => console.warn("[WhichWayTips] 无法挂载 Card.prototype.copy 清理钩子", e)));
window.whichWay.register("tips", b);
const gt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  whichWayTips: b
}, Symbol.toStringTag, { value: "Module" }));
export {
  $e as a,
  mt as h,
  gt as i,
  ze as r,
  b as w
};
