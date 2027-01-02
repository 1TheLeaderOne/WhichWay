import { lib as y, game as c, get as G, _status as _ } from "noname";
import { whichWayUtil as d } from "./utill.js";
import { onBeforeInit as H } from "./hooks.js";
import { whichWayFile as O } from "./file.js";
const K = "_WhichWayAchSkill_", D = {
  Ach_mrfz: !0,
  forced: !0,
  charlotte: !0,
  lastDo: !0,
  popup: !1
}, F = "ext:WhichWay/", q = "image/gloryroad/", W = [];
let X = 0, p = !1;
const u = /* @__PURE__ */ Object.create(null);
let g = [], E = !1;
function Ae(e) {
  if (p)
    throw new Error(
      `[WhichWay][成就] addAchievement 只能在模块顶层声明式调用（onBeforeInit 之前），不能再添加成就：${String(e?.id)}`
    );
  if (!e || typeof e != "object")
    throw new Error("[WhichWay][成就] addAchievement 的参数必须是对象");
  if (typeof e.id != "string" || !e.id)
    throw new Error(`[WhichWay][成就] 成就 id 必须是非空字符串，收到 ${JSON.stringify(e.id)}`);
  if (typeof e.name != "string" || !e.name)
    throw new Error(`[WhichWay][成就] 成就「${e.id}」必须提供非空的 name`);
  if (e.skill !== void 0 && (typeof e.skill != "object" || e.skill === null))
    throw new Error(`[WhichWay][成就] 成就「${e.id}」的 skill 必须是技能对象`);
  if (e.check !== void 0 && typeof e.check != "function")
    throw new Error(`[WhichWay][成就] 成就「${e.id}」的 check 必须是函数`);
  if (W.some((t) => t.obj.id === e.id))
    throw new Error(`[WhichWay][成就] 重复的成就 id：「${e.id}」`);
  W.push({ obj: e, seq: X++ });
}
function B(e, t) {
  const i = e.obj.hidden === !0, n = t.obj.hidden === !0;
  if (i !== n) return i ? -1 : 1;
  const r = e.obj.order, o = t.obj.order, a = typeof r == "number", f = typeof o == "number";
  if (a && f) {
    if (r !== o) return r - o;
  } else if (a !== f)
    return a ? -1 : 1;
  return e.seq - t.seq;
}
function V(e) {
  for (const t of Object.keys(D))
    e[t] === void 0 && (e[t] = D[t]);
  return e;
}
function Z() {
  if (p) return;
  const e = /* @__PURE__ */ new Set(), t = [];
  for (const i of W.sort(B)) {
    const n = i.obj, r = n.skill ? K + n.id : void 0;
    if (r) {
      if (e.has(r) || u[n.id])
        throw new Error(`[WhichWay][成就] 重复的技能 id：「${r}」`);
      e.add(r);
    }
    if (u[n.id])
      throw new Error(`[WhichWay][成就] 重复的成就 id：「${n.id}」`);
    const o = {
      id: n.id,
      name: n.name,
      name2: n.name2 ?? n.id,
      image: n.image ?? `${F}${q}${n.id}.png`,
      condition: n.condition,
      intro: n.intro,
      hidden: n.hidden === !0,
      relation: n.relation,
      char: n.char ?? n.relation !== void 0,
      order: n.order,
      check: n.check,
      skillId: r
    };
    if (n.skill && r) {
      const a = V({ ...n.skill });
      o.skill = a;
    }
    u[o.id] = o, t.push(o);
  }
  g = t.map((i) => i.id), p = !0;
}
function pe() {
  return p;
}
function Y(e) {
  return u[e];
}
function P() {
  return g.map((e) => u[e]);
}
function k() {
  return [...g];
}
function ve() {
  const e = [];
  if (E) return e;
  for (const t of g) {
    const i = u[t], n = i?.skillId;
    if (!n) continue;
    const r = i.skill;
    r && (y.skill[n] = r, c.addGlobalSkill(n), e.push(n));
  }
  return E = !0, e;
}
function ke() {
  const e = [];
  for (const t of g) {
    const i = u[t]?.skillId;
    if (!i) continue;
    const n = y, r = n.skill?.[i] !== void 0 || n.skill?.global?.has?.(i) || n.skill?.global?.includes?.(i);
    try {
      (n.skill?.global?.has?.(i) || n.skill?.global?.includes?.(i)) && c.removeGlobalSkill(i);
    } catch (o) {
      console.warn(`[WhichWay][成就] 卸载全局技能失败：${i}`, o);
    }
    n.skill?.[i] !== void 0 && delete n.skill[i], r && e.push(i);
  }
  return E = !1, e;
}
H({
  name: "whichWayAchievementRegistry_commit",
  priority: 0,
  fn: () => {
    Z();
  }
});
const h = "ext:WhichWay/", C = "image/gloryroad/", J = h + C + "locked.png", we = h + C + "getSKZ2_mrfz.png", j = h + C + "getSKZ_mrfz.mp3";
function b(e) {
  return Y(e);
}
function We() {
  return P();
}
function Ee() {
  return k();
}
function S(e) {
  return typeof e != "string" || !e.length ? "" : e.startsWith(h) ? O.extDir + e.slice(h.length) : O.compileAbsolutePath(e);
}
function Se(e) {
  const t = b(e);
  return S(t ? t.image : J);
}
function Ie(e) {
  const t = e.intro;
  return t === void 0 ? [] : (Array.isArray(t) ? t : [t]).map((n) => {
    const r = String(n);
    if (r.includes("<") && typeof G?.plainText == "function")
      try {
        return G.plainText(r);
      } catch {
      }
    return r.replace(/<[^>]+>/g, "");
  });
}
const m = "achievements", Q = "whichWayAchievementEnabled";
let l = null;
function w() {
  const e = d.config(Q);
  return e === void 0 ? !0 : e === !0;
}
function A() {
  const e = d.config(m);
  return e && typeof e == "object" && !Array.isArray(e) ? (l !== e && (l = e), l) : (l || (l = {}, d.saveConfig(m, l)), l);
}
function _e() {
  const e = A();
  let t = !1;
  for (const i of k())
    e[i] !== !0 && e[i] !== !1 && (e[i] = !1, t = !0);
  return t && d.saveConfig(m, e), e;
}
function T(e) {
  return A()[e] === !0;
}
function ee(e) {
  if (T(e)) return !1;
  const t = A();
  return t[e] = !0, d.saveConfig(m, t), !0;
}
function Ce() {
  const e = A();
  return k().filter((t) => e[t] === !0).length;
}
function be() {
  return k().length;
}
function Te() {
  const e = A();
  for (const t of Object.keys(e)) e[t] = !1;
  d.saveConfig(m, e);
}
const z = [];
let I = !1, s = null, v = null, N = 0;
const te = 1e3, ne = 260;
function ie() {
  if (s?.isConnected) return s;
  const e = document.createElement("div");
  return e.className = "whichWayAchievementUnlockLayer", e.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;overflow:visible;", document.documentElement.appendChild(e), s = e, e;
}
function re() {
  s && (s.remove(), s = null);
}
function oe() {
  const e = Date.now();
  if (!(e - N < te)) {
    N = e;
    try {
      new Audio(S(j)).play().catch((i) => console.warn("[WhichWay][成就] 解锁音效播放失败", i));
    } catch (t) {
      console.warn("[WhichWay][成就] 解锁音效播放失败", t);
    }
  }
}
function ce() {
  const e = v;
  e && (v = null, e.unmount(), s && (s.innerHTML = ""), window.setTimeout(() => {
    L();
  }, ne));
}
async function L() {
  const e = z.shift();
  if (!e) {
    I = !1, re();
    return;
  }
  const t = b(e);
  if (!t) {
    console.warn(`[WhichWay][成就] 未知成就：${e}`), L();
    return;
  }
  I = !0, oe();
  const [{ createApp: i }, { default: n }] = await Promise.all([import("vue"), import("./achievement-AchievementUnlock.js")]);
  v = i(n, { achievement: t, onClose: ce }), v.mount(ie());
}
function se(e) {
  return w() ? b(e) ? T(e) || !ee(e) ? !1 : (z.push(e), I || L(), !0) : (console.warn(`[WhichWay][成就] 未知成就：${e}`), !1) : !1;
}
function Le() {
  return w() && !_.connectMode;
}
let $ = !1, M = null;
function $e(e) {
  M = e;
}
function Me() {
  return M;
}
function ae() {
  $ = !1, M = null;
}
function le() {
  return $;
}
function ue() {
  $ = !0;
}
function Ge() {
  return w() && !_.connectMode;
}
function Oe(e) {
  return !!c.me && e === c.me;
}
function De() {
  return y.config.mode === "identity";
}
function Ne(e) {
  return Array.isArray(e.targets) && e.targets.length ? e.targets : e.target ? [e.target] : [];
}
function Re(e) {
  const t = e.getStat ? e.getStat() : null;
  return typeof t?.damage == "number" ? t.damage : 0;
}
let R = !1, U = null;
function Ue() {
  ae();
}
function x(e) {
  switch (e) {
    case "zhu":
    case "zhong":
    case "mingzhong":
      return "zhu";
    case "fan":
      return "fan";
    case "nei":
      return "nei";
    default:
      return e ?? "unknown";
  }
}
function fe() {
  return [...c.players ?? [], ...c.dead ?? []];
}
function xe(e) {
  const t = x(e.identity);
  return fe().filter((i) => i !== e && x(i.identity) === t);
}
function Pe(e) {
  return e ? typeof e.isDead == "function" ? e.isDead() : (c.dead ?? []).includes(e) : !1;
}
function ze(e) {
  const t = y.config?.gameRecord?.identity?.data;
  if (!t || typeof t != "object") return 0;
  const i = e === "win" ? 0 : 1;
  let n = 0;
  for (const r of Object.keys(t)) {
    const o = t[r];
    if (Array.isArray(o))
      typeof o[i] == "number" && (n += o[i]);
    else if (o && typeof o == "object")
      for (const a of Object.keys(o)) {
        const f = o[a];
        Array.isArray(f) && typeof f[i] == "number" && (n += f[i]);
      }
  }
  return n;
}
function de(e) {
  if (!le() && (ue(), !(!w() || _.connectMode) && y.config.mode === "identity" && c.me)) {
    for (const t of P())
      if (typeof t.check == "function" && !T(t.id))
        try {
          t.check(e) && se(t.id);
        } catch (i) {
          console.error(`[WhichWay][成就] 结算判定出错：${t.id}`, i);
        }
  }
}
function He() {
  if (R) return !0;
  if (typeof c.over != "function")
    return console.warn("[WhichWay][成就] game.over 不可用，结算类成就不会判定"), !1;
  U = c.over;
  const e = function(...t) {
    const i = U.apply(this, t);
    try {
      de(t[0]);
    } catch (n) {
      console.error("[WhichWay][成就] 结算成就判定出错", n);
    }
    return i;
  };
  return c.over = e, R = !0, !0;
}
export {
  Q as A,
  De as B,
  Re as C,
  Ne as D,
  Me as E,
  Ie as F,
  S as G,
  Se as H,
  J as L,
  we as U,
  Le as a,
  Ae as b,
  Ce as c,
  se as d,
  T as e,
  w as f,
  b as g,
  _e as h,
  pe as i,
  He as j,
  Ue as k,
  Ee as l,
  ve as m,
  m as n,
  j as o,
  ze as p,
  We as q,
  Te as r,
  $e as s,
  be as t,
  ke as u,
  ee as v,
  Ge as w,
  Oe as x,
  Pe as y,
  xe as z
};
