import { defineComponent as ae, ref as m, computed as w, watch as le, onBeforeUnmount as he, openBlock as E, createElementBlock as P, normalizeStyle as $, normalizeClass as St, Fragment as ue, createElementVNode as y, createCommentVNode as _, toDisplayString as Z, createTextVNode as Mt, nextTick as ct, createApp as ce, reactive as fe } from "vue";
import { whichWayFile as Q } from "./file.js";
import { onSetDev as de } from "./hooks.js";
import { _ as pe } from "./_plugin-vue_export-helper.js";
const Wt = { x: 0, y: 0, width: 0, height: 0 };
function jt() {
  return typeof window > "u" ? { width: 0, height: 0 } : {
    width: window.innerWidth || document.documentElement?.clientWidth || 0,
    height: window.innerHeight || document.documentElement?.clientHeight || 0
  };
}
function k(e) {
  return typeof Element < "u" && e instanceof Element;
}
function H(e) {
  return typeof DOMRect < "u" && e instanceof DOMRect;
}
function $t(e) {
  return !!e && typeof e == "object" && !k(e) && !H(e);
}
function O(e) {
  if (!$t(e) || "selector" in e || "element" in e || "rect" in e) return !1;
  const t = e, i = typeof t.width == "number", n = typeof t.height == "number", s = typeof t.x == "number" || typeof t.left == "number", a = typeof t.y == "number" || typeof t.top == "number";
  return i && n && s && a;
}
function C(e) {
  const t = e, i = typeof t.x == "number" ? t.x : typeof t.left == "number" ? t.left : 0, n = typeof t.y == "number" ? t.y : typeof t.top == "number" ? t.top : 0, s = typeof t.width == "number" ? t.width : 0, a = typeof t.height == "number" ? t.height : 0;
  return {
    x: Number.isFinite(i) ? i : 0,
    y: Number.isFinite(n) ? n : 0,
    width: Number.isFinite(s) ? Math.max(0, s) : 0,
    height: Number.isFinite(a) ? Math.max(0, a) : 0
  };
}
function Jt(e) {
  return C(e.getBoundingClientRect());
}
function Kt(e, t) {
  return t ? {
    x: e.x - t,
    y: e.y - t,
    width: e.width + t * 2,
    height: e.height + t * 2
  } : { ...e };
}
function ge(e, t) {
  const i = Math.max(0, Math.min(t.width, e.x)), n = Math.max(0, Math.min(t.height, e.y)), s = Math.max(i, Math.min(t.width, e.x + e.width)), a = Math.max(n, Math.min(t.height, e.y + e.height));
  return { x: i, y: n, width: s - i, height: a - n };
}
function we(e, t, i = 0.5) {
  return e === t ? !0 : !e || !t ? !1 : Math.abs(e.x - t.x) <= i && Math.abs(e.y - t.y) <= i && Math.abs(e.width - t.width) <= i && Math.abs(e.height - t.height) <= i;
}
function me(e, t, i) {
  return e >= i.x && e <= i.x + i.width && t >= i.y && t <= i.y + i.height;
}
function Yt(e, t = 0, i) {
  let n = !1;
  const s = () => {
    try {
      return document.querySelector(e);
    } catch (h) {
      return n = !0, console.warn(`[WhichWayHelper] 无效的高亮选择器：${e}`, h), null;
    }
  }, a = s();
  return a || n || t <= 0 || i?.aborted ? Promise.resolve(a) : new Promise((h) => {
    let l = !1, f = 0, p = 0;
    const v = () => F(null), x = () => {
      f && window.clearInterval(f), p && window.clearTimeout(p), i?.removeEventListener("abort", v);
    }, F = (M) => {
      l || (l = !0, x(), h(M));
    };
    i?.addEventListener("abort", v, { once: !0 }), f = window.setInterval(() => {
      if (i?.aborted) return F(null);
      const M = s();
      M && F(M);
    }, 50), p = window.setTimeout(() => F(null), t);
  });
}
function ye(e, t) {
  if (!$t(e)) return;
  const i = e;
  typeof i.padding == "number" && Number.isFinite(i.padding) && (t.padding = Math.max(0, i.padding)), typeof i.radius == "number" && Number.isFinite(i.radius) && (t.radius = Math.max(0, i.radius)), typeof i.follow == "boolean" && (t.follow = i.follow);
}
async function ve(e, t = {}) {
  if (e == null) return null;
  const i = {
    padding: t.defaultPadding ?? 8,
    radius: t.defaultRadius ?? 8,
    follow: !0
  };
  let n = e;
  if (typeof n == "function")
    try {
      n = n();
    } catch (l) {
      return console.warn("[WhichWayHelper] 高亮解析函数抛错", l), null;
    }
  let s = null, a = null, h = !1;
  if (typeof n == "string") {
    if (s = await Yt(n, t.waitFor ?? 0, t.signal), h = !0, !s)
      return console.warn(`[WhichWayHelper] 未找到高亮元素：${n}`), null;
  } else if (k(n))
    s = n, h = !0;
  else if (H(n) || O(n))
    a = C(n);
  else if ($t(n)) {
    ye(n, i);
    const l = n;
    if (typeof l.selector == "string" && l.selector) {
      if (s = await Yt(l.selector, t.waitFor ?? 0, t.signal), h = !0, !s)
        return console.warn(`[WhichWayHelper] 未找到高亮元素：${l.selector}`), null;
    } else if (k(l.element))
      s = l.element, h = !0;
    else if (l.rect && (H(l.rect) || O(l.rect)))
      a = C(l.rect);
    else
      return console.warn("[WhichWayHelper] 无法识别的 highlight 配置", n), null;
  } else
    return console.warn("[WhichWayHelper] 无法识别的 highlight 配置", n), null;
  if (s) {
    if (!s.isConnected)
      return console.warn("[WhichWayHelper] 高亮元素不在文档中", s), null;
    a = Jt(s);
  }
  return a ? {
    element: h ? s : null,
    rect: Kt(a, i.padding),
    padding: i.padding,
    radius: i.radius,
    follow: i.follow
  } : null;
}
function xe(e, t) {
  const i = () => ({
    top: { x: 0, y: 0, width: t.width, height: t.height },
    bottom: { ...Wt },
    left: { ...Wt },
    right: { ...Wt },
    hole: null
  });
  if (!e || e.width <= 0 || e.height <= 0) return i();
  const n = ge(e, t);
  if (n.width <= 0 || n.height <= 0) return i();
  const s = Math.ceil(n.y), a = Math.floor(n.y + n.height), h = Math.ceil(n.x), l = Math.floor(n.x + n.width);
  return {
    top: { x: 0, y: 0, width: t.width, height: Math.max(0, Math.min(t.height, s)) },
    bottom: { x: 0, y: Math.max(0, a), width: t.width, height: Math.max(0, t.height - Math.max(0, a)) },
    left: { x: 0, y: n.y, width: Math.max(0, Math.min(t.width, h)), height: n.height },
    right: { x: Math.max(0, l), y: n.y, width: Math.max(0, t.width - Math.max(0, l)), height: n.height },
    hole: n
  };
}
function Zt(e, t, i = 0) {
  if (e == null) return {};
  if (typeof e == "string") return { preset: e };
  if (typeof e == "function") {
    if (i >= 3)
      return console.warn("[WhichWayHelper] position 函数递归层级过深，已忽略"), {};
    try {
      const n = e(t);
      return Zt(n, t, i + 1);
    } catch (n) {
      return console.warn("[WhichWayHelper] position 解析函数抛错", n), {};
    }
  }
  return typeof e == "object" ? { options: e } : {};
}
function Xt(e, t, i) {
  if (e === "top" || e === "bottom" || e === "left" || e === "right" || e === "center")
    switch (e) {
      case "top":
        return { x: (i.width - t.width) / 2, y: 0 };
      case "bottom":
        return { x: (i.width - t.width) / 2, y: i.height - t.height };
      case "left":
        return { x: 0, y: (i.height - t.height) / 2 };
      case "right":
        return { x: i.width - t.width, y: (i.height - t.height) / 2 };
      default:
        return { x: (i.width - t.width) / 2, y: (i.height - t.height) / 2 };
    }
  const n = e.includes("left"), s = e.includes("right"), a = e.includes("top"), h = e.includes("bottom");
  return {
    x: n ? 0 : s ? i.width - t.width : (i.width - t.width) / 2,
    y: a ? 0 : h ? i.height - t.height : (i.height - t.height) / 2
  };
}
function ft(e, t, i, n, s) {
  return s === "start" ? i : s === "end" ? i + n - t : i + (n - t) / 2;
}
function Bt(e, t, i, n, s) {
  switch (e) {
    case "right":
      return { x: t.x + t.width + n, y: ft(0, i.height, t.y, t.height, s) };
    case "left":
      return { x: t.x - i.width - n, y: ft(0, i.height, t.y, t.height, s) };
    case "bottom":
      return { x: ft(0, i.width, t.x, t.width, s), y: t.y + t.height + n };
    case "top":
      return { x: ft(0, i.width, t.x, t.width, s), y: t.y - i.height - n };
  }
}
function Vt(e, t, i, n) {
  return Math.max(0, n - e.x) + Math.max(0, e.x + t.width - (i.width - n)) + Math.max(0, n - e.y) + Math.max(0, e.y + t.height - (i.height - n));
}
function be(e, t, i, n) {
  return e.x >= n && e.y >= n && e.x + t.width <= i.width - n && e.y + t.height <= i.height - n;
}
function Se(e, t, i, n) {
  const s = Math.max(0, i.width - t.width), a = Math.max(0, i.height - t.height), h = Math.min(n, s), l = Math.min(n, a), f = Math.max(h, s - n), p = Math.max(l, a - n);
  return {
    x: Math.min(Math.max(e.x, h), f),
    y: Math.min(Math.max(e.y, l), p)
  };
}
function Me(e) {
  const { position: t, rect: i, viewport: n, guide: s, dialog: a, style: h, step: l, index: f, total: p } = e, v = Math.max(0, h.viewportPadding), x = {
    x: (n.width - s.width) / 2,
    y: (n.height - s.height) / 2
  }, F = { step: l, index: f, total: p, rect: i, viewport: n, guide: s, dialog: a, defaultPoint: x }, { preset: M, options: D } = Zt(t, F), d = D ?? {}, b = typeof d.gap == "number" && Number.isFinite(d.gap) ? d.gap : 20, U = d.align === "start" || d.align === "end" ? d.align : "center", it = typeof d.offsetX == "number" && Number.isFinite(d.offsetX) ? d.offsetX : 0, nt = typeof d.offsetY == "number" && Number.isFinite(d.offsetY) ? d.offsetY : 0, gt = d.clamp !== !1;
  let R, T, S;
  if (typeof d.x == "number" && typeof d.y == "number")
    S = { x: d.x, y: d.y }, T = "absolute";
  else if (M)
    S = Xt(M, s, n), T = "anchor";
  else if (d.anchor)
    S = Xt(d.anchor, s, n), T = "anchor";
  else if (i) {
    const q = d.placement ?? "auto";
    if (q === "auto") {
      const z = ["right", "left", "bottom", "top"].map((A) => ({ side: A, point: Bt(A, i, s, b, U) })), st = z.find((A) => be(A.point, s, n, v)) ?? z.reduce((A, ot) => Vt(ot.point, s, n, v) < Vt(A.point, s, n, v) ? ot : A, z[0]);
      S = st.point, T = st.side;
    } else
      S = Bt(q, i, s, b, U), T = q;
  } else
    S = x, T = "center";
  R = gt ? Se(S, s, n, v) : { ...S }, R.x += it, R.y += nt;
  const rt = Math.abs(R.x - S.x - it) > 0.5 || Math.abs(R.y - S.y - nt) > 0.5;
  return { x: R.x, y: R.y, placement: T, clamped: rt };
}
const We = ["aria-label"], ke = { class: "wwh-portrait" }, He = ["src", "alt"], Fe = { class: "wwh-dialog-content" }, Ee = {
  key: 0,
  class: "wwh-title"
}, Pe = {
  class: "wwh-text",
  "aria-live": "polite"
}, $e = {
  key: 1,
  class: "wwh-footer"
}, Ce = {
  key: 0,
  class: "wwh-progress"
}, Re = {
  key: 1,
  class: "wwh-preview-badge"
}, Te = {
  key: 2,
  class: "wwh-hint"
}, Ae = /* @__PURE__ */ ae({
  __name: "GuideOverlay",
  props: {
    state: {},
    advance: { type: Function },
    abort: { type: Function },
    notifyReady: { type: Function },
    notifyLayout: { type: Function },
    resolveImage: { type: Function }
  },
  setup(e) {
    const t = e, i = m(null), n = m(null), s = m(null), a = m(!1), h = m({ width: 0, height: 0 }), l = m(null), f = m(null), p = m({ width: 0, height: 0 }), v = m({ width: 0, height: 0 }), x = m(null), F = m(8), M = m(8), D = m(!0), d = m(!0), b = m("any");
    w(() => t.state.step), w(() => t.state.style);
    const U = w(() => {
      const r = l.value;
      return !!r && r.width > 0 && r.height > 0;
    }), it = w(() => U.value && (!x.value || !d.value)), nt = w(() => xe(l.value, h.value)), gt = w(() => String(t.state.index) + "-" + (t.state.step?.id ?? "")), R = w(() => String(t.state.index + 1).padStart(2, "0")), T = w(() => String(t.state.total).padStart(2, "0")), S = w(() => t.state.style.showProgress && t.state.total > 1), rt = w(() => t.state.style.showHint), q = w(() => S.value || rt.value || t.state.preview), Ct = w(() => b.value === "highlight" ? "点击高亮区域继续" : "点击任意位置继续"), z = w(() => {
      let r = t.state.assets.defaultPortrait, o = t.state.step?.title || "新手帮助", u = t.state.style.portraitFit;
      const g = t.state.step?.portrait;
      return typeof g == "string" ? g && (r = g) : g && (g.src && (r = g.src), g.alt && (o = g.alt), g.fit && (u = g.fit)), { src: r, alt: o, fit: u };
    }), Rt = w(() => te(z.value.src)), st = w(() => {
      const r = t.state.style, o = {
        "--wwh-z-index": String(r.zIndex),
        "--wwh-mask-color": r.maskColor,
        "--wwh-mask-opacity": String(r.maskOpacity),
        "--wwh-highlight-color": r.highlightColor,
        "--wwh-highlight-width": r.highlightWidth + "px",
        "--wwh-highlight-radius": r.highlightRadius + "px",
        "--wwh-portrait-size": r.portraitSize + "px",
        "--wwh-portrait-fit": r.portraitFit,
        "--wwh-dialog-min-width": r.dialogMinWidth + "px",
        "--wwh-dialog-max-width": r.dialogMaxWidth + "px",
        "--wwh-dialog-min-height": r.dialogMinHeight + "px",
        "--wwh-line-height": String(r.lineHeight),
        "--wwh-dialog-border": r.dialogBorderColor,
        "--wwh-texture": 'url("' + t.state.assets.dialogTexture + '")',
        "--wwh-frame": 'url("' + t.state.assets.portraitFrame + '")',
        "--wwh-portrait-backing": 'url("' + t.state.assets.portraitBacking + '")'
      };
      return r.fontSize && (o["--wwh-font-size"] = r.fontSize + "px"), o;
    }), A = w(() => ({
      left: (f.value?.x ?? -1e4) + "px",
      top: (f.value?.y ?? -1e4) + "px",
      visibility: a.value ? "visible" : "hidden"
    })), ot = w(() => {
      const r = l.value;
      return r ? {
        left: r.x + "px",
        top: r.y + "px",
        width: r.width + "px",
        height: r.height + "px",
        borderRadius: M.value + "px"
      } : { display: "none" };
    }), Qt = w(() => {
      const r = l.value;
      return r ? {
        left: r.x + "px",
        top: r.y + "px",
        width: r.width + "px",
        height: r.height + "px",
        borderRadius: M.value + "px"
      } : { display: "none" };
    });
    function G(r) {
      let o;
      return r === "full" ? o = { x: 0, y: 0, width: h.value.width, height: h.value.height } : o = nt.value[r], {
        left: o.x + "px",
        top: o.y + "px",
        width: o.width + "px",
        height: o.height + "px",
        backgroundColor: t.state.style.maskColor,
        opacity: String(t.state.style.maskOpacity)
      };
    }
    function te(r) {
      if (!r) return t.state.assets.defaultPortrait;
      try {
        return t.resolveImage?.(r) || r;
      } catch (o) {
        return console.warn("[WhichWayHelper] 解析人物图路径失败", o), r;
      }
    }
    function wt() {
      return new Promise((r) => window.requestAnimationFrame(() => r()));
    }
    function Tt(r) {
      const o = ":" + t.state.style.highlightPadding + ":" + t.state.style.highlightRadius;
      if (!r) return "none" + o;
      if (typeof r == "string") return "selector:" + r + o;
      if (typeof r == "function" || k(r)) return null;
      if (H(r) || O(r)) return "rect:" + JSON.stringify(C(r)) + o;
      if (typeof r == "object") {
        const u = r;
        if (typeof u.selector == "string")
          return "selector:" + u.selector + ":" + String(u.padding ?? "") + ":" + String(u.radius ?? "") + ":" + String(u.follow ?? "");
        if (u.rect && (H(u.rect) || O(u.rect)))
          return "rect:" + JSON.stringify(C(u.rect)) + ":" + String(u.padding ?? "") + ":" + String(u.radius ?? "") + ":" + String(u.follow ?? "");
      }
      return null;
    }
    function At() {
      const r = x.value, o = l.value;
      if (!r || !o) {
        d.value = !0;
        return;
      }
      if (!r.isConnected) {
        d.value = !1;
        return;
      }
      const u = Math.min(Math.max(0, o.x + o.width / 2), Math.max(0, window.innerWidth - 1)), g = Math.min(Math.max(0, o.y + o.height / 2), Math.max(0, window.innerHeight - 1)), bt = (typeof document.elementsFromPoint == "function" ? document.elementsFromPoint(u, g) : [document.elementFromPoint(u, g)].filter(Boolean)).find((oe) => !i.value?.contains(oe));
      d.value = !!bt && (bt === r || r.contains(bt));
    }
    let j = null, L = null, Y = 0, J = !1, at = !1, W = 0, X = null, lt = null, ht = null, mt = !1, yt = -1, vt = null;
    function ut() {
      j === null && (j = window.setTimeout(() => {
        j = null, t.state.visible && a.value && t.advance();
      }, 0));
    }
    function Ot() {
      const r = n.value;
      r && (r.classList.remove("wwh-nudge"), r.offsetWidth, r.classList.add("wwh-nudge"), L !== null && window.clearTimeout(L), L = window.setTimeout(() => {
        L = null, r.classList.remove("wwh-nudge");
      }, 380));
    }
    function K(r) {
      if (r.stopPropagation(), !!a.value) {
        if (b.value === "highlight") {
          Ot();
          return;
        }
        ut();
      }
    }
    function ee(r) {
      if (r.stopPropagation(), !!a.value) {
        if (b.value === "highlight") {
          Ot();
          return;
        }
        ut();
      }
    }
    function ie(r) {
      r.stopPropagation(), a.value && ut();
    }
    function Nt(r) {
      if (!t.state.visible || !a.value) return;
      const o = r.target;
      if (!(o && i.value?.contains(o)) && !(o instanceof Element && o.closest("[data-wwh-ignore]"))) {
        if (b.value === "highlight") {
          const u = x.value;
          if (u) {
            if (!(o instanceof Node) || !u.contains(o)) return;
          } else {
            const g = l.value;
            if (!g || !me(r.clientX, r.clientY, g)) return;
          }
        }
        ut();
      }
    }
    function zt(r) {
      r.key !== "Escape" || !t.state.escapable || (r.preventDefault(), r.stopPropagation(), t.abort("escape"));
    }
    function ne() {
      window.addEventListener("click", Nt, !0), document.addEventListener("keydown", zt, !0), window.addEventListener("resize", I), D.value && window.addEventListener("scroll", I, !0);
      const r = x.value;
      r && typeof ResizeObserver < "u" && (lt = new ResizeObserver(I), lt.observe(r));
      const o = n.value;
      o && typeof ResizeObserver < "u" && (ht = new ResizeObserver(I), ht.observe(o));
    }
    function Lt() {
      window.removeEventListener("click", Nt, !0), document.removeEventListener("keydown", zt, !0), window.removeEventListener("resize", I), window.removeEventListener("scroll", I, !0), lt?.disconnect(), lt = null, ht?.disconnect(), ht = null, Y && window.cancelAnimationFrame(Y), Y = 0, j !== null && window.clearTimeout(j), j = null, L !== null && window.clearTimeout(L), L = null;
    }
    function xt() {
      const r = n.value;
      if (!r) return !1;
      p.value = { width: r.offsetWidth, height: r.offsetHeight };
      const o = s.value;
      return v.value = o ? { width: o.offsetWidth, height: o.offsetHeight } : { ...p.value }, p.value.width > 0 && p.value.height > 0;
    }
    function It() {
      const r = t.state.step;
      if (!r || !n.value) return !1;
      const o = Me({
        position: r.position,
        rect: l.value,
        viewport: h.value,
        guide: p.value,
        dialog: v.value,
        style: t.state.style,
        step: r,
        index: t.state.index,
        total: t.state.total
      });
      return f.value = { x: o.x, y: o.y }, !0;
    }
    function re() {
      const r = t.state.step;
      return !r || !f.value ? null : {
        step: r,
        index: t.state.index,
        total: t.state.total,
        rect: l.value ? { ...l.value } : null,
        position: { ...f.value },
        guide: { ...p.value },
        dialog: { ...v.value }
      };
    }
    function _t(r) {
      const o = re();
      o && (r === "ready" ? t.notifyReady(o) : t.notifyLayout(o));
    }
    function I() {
      if (Y || J) {
        J && (at = !0);
        return;
      }
      Y = window.requestAnimationFrame(() => {
        Y = 0, Dt();
      });
    }
    async function Dt() {
      if (J) {
        at = !0;
        return;
      }
      if (!t.state.visible || !a.value || !t.state.step) return;
      const r = W;
      J = !0;
      try {
        const o = t.state.step;
        o && (b.value = o.advanceOn === "highlight" && (x.value || l.value) ? "highlight" : "any"), h.value = jt();
        const u = x.value;
        if (u && D.value)
          if (u.isConnected) {
            const g = Kt(Jt(u), F.value);
            we(g, l.value) || (l.value = g);
          } else mt || (mt = !0, console.warn("[WhichWayHelper] 高亮目标已从文档中移除，保留最后一次位置"));
        if (await ct(), r !== W || !t.state.visible || !a.value || (At(), !xt()) || (It(), await ct(), r !== W)) return;
        _t("layout");
      } finally {
        J = !1, at && (at = !1, I());
      }
    }
    async function se() {
      const r = ++W;
      Lt(), X?.abort(), X = null, a.value = !1, f.value = null, l.value = null, x.value = null, b.value = "any", F.value = t.state.style.highlightPadding, M.value = t.state.style.highlightRadius, D.value = !0, d.value = !0, mt = !1, h.value = jt();
      const o = t.state.step;
      if (!t.state.visible || !o) {
        yt = -1, vt = null;
        return;
      }
      if (yt = t.state.index, vt = Tt(o.highlight), X = new AbortController(), await wt(), r !== W) return;
      let u = null;
      if (o.highlight)
        try {
          u = await ve(o.highlight, {
            waitFor: o.waitFor ?? 0,
            signal: X.signal,
            defaultPadding: t.state.style.highlightPadding,
            defaultRadius: t.state.style.highlightRadius
          });
        } catch (g) {
          console.warn("[WhichWayHelper] 解析高亮目标失败", g), u = null;
        }
      r === W && (o.highlight && !u ? (console.warn("[WhichWayHelper] 第 " + (t.state.index + 1) + " 步高亮目标未找到，本步降级为全屏遮罩"), b.value = "any") : b.value = o.advanceOn === "highlight" ? "highlight" : "any", l.value = u?.rect ?? null, x.value = u?.element ?? null, F.value = u?.padding ?? t.state.style.highlightPadding, M.value = u?.radius ?? t.state.style.highlightRadius, D.value = u?.follow ?? !0, await ct(), r === W && (At(), !(!n.value && (await wt(), r !== W)) && n.value && (!xt() && (await wt(), r !== W || !xt()) || (It(), await ct(), r === W && (a.value = !0, ne(), _t("ready"))))));
    }
    return le(
      () => [t.state.visible, t.state.step, t.state.index, t.state.total, t.state.style, t.state.escapable],
      () => {
        const r = t.state.step;
        if (t.state.visible && a.value && r) {
          const o = Tt(r.highlight);
          if (o !== null && o === vt && t.state.index === yt && (!r.highlight || l.value)) {
            Dt();
            return;
          }
        }
        se();
      },
      { deep: !0, immediate: !0 }
    ), he(() => {
      W++, X?.abort(), X = null, Lt();
    }), (r, o) => e.state.visible && e.state.step ? (E(), P("div", {
      key: 0,
      ref_key: "rootEl",
      ref: i,
      class: St(["wwh-root", { "wwh-no-animation": !e.state.style.animation, "wwh-highlight-only": b.value === "highlight" }]),
      style: $(st.value),
      role: "dialog",
      "aria-modal": "true",
      "aria-label": e.state.step.title || "新手帮助"
    }, [
      U.value ? (E(), P(ue, { key: 0 }, [
        y("div", {
          class: "wwh-mask wwh-mask-top",
          style: $(G("top")),
          onClick: K
        }, null, 4),
        y("div", {
          class: "wwh-mask wwh-mask-bottom",
          style: $(G("bottom")),
          onClick: K
        }, null, 4),
        y("div", {
          class: "wwh-mask wwh-mask-left",
          style: $(G("left")),
          onClick: K
        }, null, 4),
        y("div", {
          class: "wwh-mask wwh-mask-right",
          style: $(G("right")),
          onClick: K
        }, null, 4),
        y("div", {
          class: "wwh-spot",
          style: $(ot.value),
          "aria-hidden": "true"
        }, null, 4),
        it.value ? (E(), P("div", {
          key: 0,
          class: "wwh-catcher",
          style: $(Qt.value),
          "aria-hidden": "true",
          onClick: ie
        }, null, 4)) : _("", !0)
      ], 64)) : (E(), P("div", {
        key: 1,
        class: "wwh-mask wwh-mask-full",
        style: $(G("full")),
        onClick: K
      }, null, 4)),
      (E(), P("div", {
        key: gt.value,
        ref_key: "guideEl",
        ref: n,
        class: St(["wwh-guide", { "is-ready": a.value }]),
        style: $(A.value),
        onClick: ee
      }, [
        y("div", ke, [
          y("img", {
            class: "wwh-portrait-img",
            src: Rt.value,
            alt: z.value.alt,
            style: $({ objectFit: z.value.fit }),
            draggable: "false"
          }, null, 12, He),
          o[0] || (o[0] = y("div", {
            class: "wwh-portrait-vignette",
            "aria-hidden": "true"
          }, null, -1)),
          o[1] || (o[1] = y("div", {
            class: "wwh-portrait-frame",
            "aria-hidden": "true"
          }, null, -1))
        ]),
        y("div", {
          ref_key: "dialogEl",
          ref: s,
          class: St(["wwh-dialog", { "wwh-dialog-clickable": b.value === "any" }])
        }, [
          o[4] || (o[4] = y("div", {
            class: "wwh-dialog-texture",
            "aria-hidden": "true"
          }, null, -1)),
          y("div", Fe, [
            e.state.step.title ? (E(), P("div", Ee, Z(e.state.step.title), 1)) : _("", !0),
            y("div", Pe, Z(e.state.step.text), 1),
            q.value ? (E(), P("div", $e, [
              S.value ? (E(), P("span", Ce, [
                Mt(Z(R.value), 1),
                o[2] || (o[2] = y("span", { class: "wwh-progress-divider" }, "/", -1)),
                Mt(Z(T.value), 1)
              ])) : _("", !0),
              e.state.preview ? (E(), P("span", Re, "预览")) : _("", !0),
              rt.value ? (E(), P("span", Te, [
                Mt(Z(Ct.value), 1),
                o[3] || (o[3] = y("span", { class: "wwh-chevron" }, "›", -1))
              ])) : _("", !0)
            ])) : _("", !0)
          ])
        ], 2)
      ], 6))
    ], 14, We)) : _("", !0);
  }
}), Oe = /* @__PURE__ */ pe(Ae, [["__scopeId", "data-v-7d27905a"]]), Ut = /* @__PURE__ */ new Set(["center", "top", "bottom", "left", "right", "top-left", "top-right", "bottom-left", "bottom-right"]), Ne = /* @__PURE__ */ new Set(["auto", "top", "bottom", "left", "right"]), ze = /* @__PURE__ */ new Set(["start", "center", "end"]);
class N extends Error {
  errors;
  constructor(t) {
    super(`[WhichWayHelper] 提示链校验失败：
${t.map((i) => `  - ${i}`).join(`
`)}`), this.name = "HelperValidationError", this.errors = t;
  }
}
function et(e) {
  return !!e && typeof e == "object" && !k(e) && !H(e);
}
function Le(e) {
  if (e != null) {
    if (typeof e == "string" || typeof e == "function" || k(e)) return e;
    if (H(e) || O(e)) return C(e);
    if (et(e)) {
      const t = { ...e };
      return t.rect && (H(t.rect) || O(t.rect)) && (t.rect = C(t.rect)), t;
    }
    return e;
  }
}
function B(e) {
  const t = { ...e };
  return e.portrait && typeof e.portrait == "object" && (t.portrait = { ...e.portrait }), e.style && (t.style = { ...e.style }), e.data && (t.data = { ...e.data }), e.highlight && (t.highlight = Le(e.highlight)), e.position && typeof e.position == "object" && (t.position = { ...e.position }), t;
}
function V(e) {
  const t = { ...e, steps: e.steps.map(B) };
  return e.style && (t.style = { ...e.style }), t;
}
function qt(e) {
  if (Array.isArray(e)) return { steps: e };
  if (!e || typeof e != "object")
    throw new TypeError("[WhichWayHelper] 提示链必须是 HelperChain、HelperStep[] 或 HelperStep");
  if (Array.isArray(e.steps)) return e;
  if (typeof e.text == "string") return { steps: [e] };
  throw new TypeError("[WhichWayHelper] 提示链必须是 HelperChain、HelperStep[] 或 HelperStep");
}
function Ie(e, t, i) {
  if (e == null) return;
  if (typeof e == "string") {
    e.trim() || t.push(`${i}：selector 不能为空`);
    return;
  }
  if (typeof e == "function" || k(e)) return;
  if (H(e) || O(e)) {
    const s = C(e);
    (!Number.isFinite(s.width) || !Number.isFinite(s.height)) && t.push(`${i}：矩形 width / height 必须是有限数字`);
    return;
  }
  if (!et(e)) {
    t.push(`${i}：无法识别的 highlight 配置`);
    return;
  }
  const n = e;
  if (n.padding !== void 0 && (!Number.isFinite(n.padding) || n.padding < 0) && t.push(`${i}：padding 必须是非负数字`), n.radius !== void 0 && (!Number.isFinite(n.radius) || n.radius < 0) && t.push(`${i}：radius 必须是非负数字`), n.follow !== void 0 && typeof n.follow != "boolean" && t.push(`${i}：follow 必须是布尔值`), typeof e.selector == "string") {
    e.selector.trim() || t.push(`${i}：selector 不能为空`);
    return;
  }
  if (!k(e.element)) {
    if (e.rect && (H(e.rect) || O(e.rect))) {
      const s = C(e.rect);
      (!Number.isFinite(s.width) || !Number.isFinite(s.height)) && t.push(`${i}：矩形 width / height 必须是有限数字`);
      return;
    }
    t.push(`${i}：必须提供 selector / element / rect 之一`);
  }
}
function _e(e, t, i) {
  if (e == null) return;
  if (typeof e == "string") {
    Ut.has(e) || t.push(`${i}：未知的位置预设 "${e}"`);
    return;
  }
  if (typeof e == "function") return;
  if (!et(e)) {
    t.push(`${i}：position 必须是预设字符串、对象或函数`);
    return;
  }
  const n = e, s = n.x !== void 0, a = n.y !== void 0;
  s !== a && t.push(`${i}：x 与 y 必须同时提供`), s && (typeof n.x != "number" || !Number.isFinite(n.x)) && t.push(`${i}：x 必须是有限数字`), a && (typeof n.y != "number" || !Number.isFinite(n.y)) && t.push(`${i}：y 必须是有限数字`), n.anchor !== void 0 && !Ut.has(n.anchor) && t.push(`${i}：未知的 anchor "${n.anchor}"`), n.placement !== void 0 && !Ne.has(n.placement) && t.push(`${i}：未知的 placement "${n.placement}"`), n.align !== void 0 && !ze.has(n.align) && t.push(`${i}：未知的 align "${n.align}"`), n.gap !== void 0 && (typeof n.gap != "number" || !Number.isFinite(n.gap)) && t.push(`${i}：gap 必须是有限数字`), n.offsetX !== void 0 && (typeof n.offsetX != "number" || !Number.isFinite(n.offsetX)) && t.push(`${i}：offsetX 必须是有限数字`), n.offsetY !== void 0 && (typeof n.offsetY != "number" || !Number.isFinite(n.offsetY)) && t.push(`${i}：offsetY 必须是有限数字`), n.clamp !== void 0 && typeof n.clamp != "boolean" && t.push(`${i}：clamp 必须是布尔值`);
}
function dt(e, t) {
  const i = [], n = `第 ${t + 1} 步`;
  return !e || typeof e != "object" ? (i.push(`${n}：步骤必须是对象`), i) : (typeof e.text != "string" && i.push(`${n}：text 必须是字符串`), e.id !== void 0 && typeof e.id != "string" && i.push(`${n}：id 必须是字符串`), e.title !== void 0 && typeof e.title != "string" && i.push(`${n}：title 必须是字符串`), e.advanceOn !== void 0 && e.advanceOn !== "any" && e.advanceOn !== "highlight" && i.push(`${n}：advanceOn 只能是 "any" 或 "highlight"`), e.advanceOn === "highlight" && (e.highlight === void 0 || e.highlight === null) && i.push(`${n}：advanceOn 为 "highlight" 时必须提供 highlight`), e.waitFor !== void 0 && (typeof e.waitFor != "number" || !Number.isFinite(e.waitFor) || e.waitFor < 0) && i.push(`${n}：waitFor 必须是非负数字`), e.portrait !== void 0 && typeof e.portrait != "string" && !et(e.portrait) && i.push(`${n}：portrait 必须是字符串或 { src, alt, fit } 对象`), e.portrait && typeof e.portrait == "object" && e.portrait.fit !== void 0 && e.portrait.fit !== "cover" && e.portrait.fit !== "contain" && i.push(`${n}：portrait.fit 只能是 "cover" 或 "contain"`), Ie(e.highlight, i, `${n}：highlight`), _e(e.position, i, `${n}：position`), i);
}
function tt(e) {
  const t = [];
  if (!e || typeof e != "object") return ["提示链必须是对象"];
  if (!Array.isArray(e.steps) || e.steps.length === 0)
    return t.push("steps 不能为空"), t;
  e.id !== void 0 && typeof e.id != "string" && t.push("id 必须是字符串"), e.name !== void 0 && typeof e.name != "string" && t.push("name 必须是字符串"), e.closeOnFinish !== void 0 && typeof e.closeOnFinish != "boolean" && t.push("closeOnFinish 必须是布尔值"), e.escapable !== void 0 && typeof e.escapable != "boolean" && t.push("escapable 必须是布尔值");
  const i = /* @__PURE__ */ new Set();
  return e.steps.forEach((n, s) => {
    t.push(...dt(n, s)), n && typeof n.id == "string" && n.id && (i.has(n.id) && t.push(`第 ${s + 1} 步：id "${n.id}" 重复`), i.add(n.id));
  }), t;
}
function De(e) {
  const t = tt(e);
  if (t.length) throw new N(t);
}
function Gt(e) {
  const t = e.id;
  if (!t) return null;
  try {
    if (typeof CSS < "u" && typeof CSS.escape == "function") return `#${CSS.escape(t)}`;
  } catch {
  }
  return /^[A-Za-z][\w-]*$/.test(t) ? `#${t}` : null;
}
function Ht(e, t, i, n) {
  if (e === null) return null;
  if (typeof e == "string" || typeof e == "number" || typeof e == "boolean") return e;
  if (typeof e == "function") {
    t.push(`${i} 是函数，导出时已丢弃`);
    return;
  }
  if (k(e)) {
    t.push(`${i} 是 DOM 元素，导出时已丢弃`);
    return;
  }
  if (typeof e != "object") return;
  if (H(e) || O(e)) return C(e);
  if (n.has(e)) {
    t.push(`${i} 存在循环引用，导出时已丢弃`);
    return;
  }
  if (n.add(e), Array.isArray(e)) {
    const a = [];
    return e.forEach((h, l) => {
      const f = Ht(h, t, `${i}[${l}]`, n);
      f !== void 0 && a.push(f);
    }), n.delete(e), a;
  }
  const s = {};
  for (const [a, h] of Object.entries(e)) {
    const l = Ht(h, t, `${i}.${a}`, n);
    l !== void 0 && (s[a] = l);
  }
  return n.delete(e), s;
}
function Ft(e, t = 0) {
  if (!e) return { step: null, warnings: [] };
  const i = [], n = B(e);
  if (typeof e.highlight == "function")
    n.highlight = void 0, i.push(`第 ${t + 1} 步的 highlight 是函数，导出时已丢弃`);
  else if (k(e.highlight)) {
    const s = Gt(e.highlight);
    s ? n.highlight = { selector: s } : (n.highlight = void 0, i.push(`第 ${t + 1} 步的 highlight 是元素但没有 id，导出时已丢弃`));
  } else if (e.highlight && et(e.highlight) && k(e.highlight.element)) {
    const s = Gt(e.highlight.element);
    if (s) {
      const a = e.highlight;
      n.highlight = { ...a, selector: s, element: void 0 };
    } else
      n.highlight = void 0, i.push(`第 ${t + 1} 步的 highlight 是元素但没有 id，导出时已丢弃`);
  }
  if (typeof e.position == "function" && (n.position = void 0, i.push(`第 ${t + 1} 步的 position 是函数，导出时已丢弃`)), e.data) {
    const s = Ht(e.data, i, `第 ${t + 1} 步的 data`, /* @__PURE__ */ new WeakSet());
    s === void 0 ? n.data = void 0 : n.data = s;
  }
  return { step: n, warnings: i };
}
function Et(e) {
  if (!e) return { chain: null, warnings: [] };
  const t = [], i = [];
  return e.steps.forEach((s, a) => {
    const h = Ft(s, a);
    h.step && i.push(h.step), t.push(...h.warnings);
  }), { chain: {
    id: e.id,
    name: e.name,
    steps: i,
    style: e.style ? { ...e.style } : void 0,
    closeOnFinish: e.closeOnFinish,
    escapable: e.escapable
  }, warnings: t };
}
class je {
  #r = null;
  #n = [];
  #t = 0;
  #e = !1;
  #s = !1;
  #o = 0;
  #i;
  constructor(t = {}) {
    this.#i = t;
  }
  /** 当前链（克隆后的内部副本） */
  get chain() {
    return this.#r ? V(this.#r) : null;
  }
  /** 所有步骤（克隆后的内部副本） */
  get steps() {
    return this.#n.map((t) => B(t));
  }
  /** 当前步骤；结束后仍保留最后一步，便于外部读取 */
  get currentStep() {
    return this.#n[this.#t] ?? null;
  }
  /** 当前下标 */
  get index() {
    return this.#t;
  }
  /** 总步数 */
  get total() {
    return this.#n.length;
  }
  /** 是否正在运行 */
  get active() {
    return this.#e;
  }
  /** 是否预览模式 */
  get preview() {
    return this.#s;
  }
  /**
   * 启动任务链。
   *
   * @param chain 提示链
   * @param options.startIndex 起始下标（越界会被夹到合法范围）
   * @param options.preview 预览模式：最后一步不 finish，只发 preview-end
   */
  start(t, i = {}) {
    De(t), this.#r = V(t), this.#n = this.#r.steps, this.#s = i.preview === !0;
    const n = Math.floor(i.startIndex ?? 0);
    return this.#t = Number.isFinite(n) ? Math.min(Math.max(0, n), this.#n.length - 1) : 0, this.#e = !0, this.#o = 0, this.#i.onStart?.(this.cloneChain(), this.#s), this.emitStep(), this;
  }
  /** 内部用：克隆当前链 */
  cloneChain() {
    return this.#r ? V(this.#r) : { steps: [] };
  }
  /** 触发 onStep */
  emitStep() {
    const t = this.currentStep;
    t && this.#i.onStep?.(t, this.#t, this.total);
  }
  /**
   * 进入下一步。
   *
   * @param force 跳过 150ms 的防连点冷却（程序化调用可用）
   * @returns 是否真的推进 / 触发了结束
   */
  next(t = !1) {
    if (!this.#e) return !1;
    const i = Date.now();
    if (!t && i - this.#o < 150) return !1;
    this.#o = i;
    const n = this.#t, s = this.currentStep;
    if (!s) return !1;
    if (n + 1 >= this.#n.length)
      return this.#s ? (this.#i.onPreviewEnd?.(s, n, this.total), !0) : (this.#i.onAdvance?.(n, null, s, this.total), this.finish("complete"), !0);
    this.#t = n + 1;
    const a = this.currentStep;
    return a ? (this.#i.onAdvance?.(n, this.#t, a, this.total), this.emitStep(), !0) : !1;
  }
  /**
   * 跳到指定步骤（编辑器单步调试用）。
   * @returns 下标非法或链未运行时返回 false
   */
  goto(t) {
    if (!this.#e) return !1;
    const i = Math.floor(t);
    return !Number.isFinite(i) || i < 0 || i >= this.#n.length ? !1 : (this.#t = i, this.#o = Date.now(), this.emitStep(), !0);
  }
  /** 结束（默认原因 complete） */
  finish(t = "complete") {
    if (!this.#e) return;
    const i = this.currentStep, n = this.#t, s = this.total;
    this.#e = !1, i && this.#i.onFinish?.({ reason: t, step: i, index: n, total: s });
  }
  /** 中止（Esc / 外部 stop） */
  abort(t = "abort") {
    if (!this.#e) return;
    const i = this.currentStep, n = this.#t, s = this.total;
    this.#e = !1, this.#i.onAbort?.({ reason: t, index: n, total: s, step: i });
  }
  /**
   * 热更新当前步骤（只合并传入字段）。
   *
   * 校验失败会抛出 {@link HelperValidationError}，不会写入坏数据。
   */
  updateCurrent(t) {
    if (!this.#e) return null;
    const i = this.currentStep;
    if (!i) return null;
    const n = { ...i, ...t };
    t.style && (n.style = { ...i.style, ...t.style });
    const s = dt(n, this.#t);
    if (s.length) throw new N(s);
    return this.#n[this.#t] = n, this.#i.onUpdate?.(n, this.#t, this.total), n;
  }
  /** 整体替换当前步骤 */
  replaceCurrent(t) {
    const i = dt(t, this.#t);
    if (i.length) throw new N(i);
    const n = B(t);
    return this.#n[this.#t] = n, this.#i.onUpdate?.(n, this.#t, this.total), n;
  }
  /** 替换指定步骤（编辑非当前步骤用） */
  setStep(t, i) {
    const n = Math.floor(t);
    if (!Number.isFinite(n) || n < 0 || n >= this.#n.length)
      throw new RangeError(`[WhichWayHelper] 步骤下标越界：${t}`);
    const s = dt(i, n);
    if (s.length) throw new N(s);
    const a = B(i);
    return this.#n[n] = a, n === this.#t && this.#i.onUpdate?.(a, n, this.total), a;
  }
  /** 替换全部步骤（编辑器重建链用） */
  setSteps(t) {
    const i = tt({ ...this.#r ?? {}, steps: t });
    if (i.length) throw new N(i);
    this.#n = t.map(B), this.#r && (this.#r.steps = this.#n), this.#t = Math.min(this.#t, this.#n.length - 1);
    const n = this.currentStep;
    n && this.#i.onUpdate?.(n, this.#t, this.total);
  }
  /** 导出当前链（序列化清洗后的副本） */
  export() {
    return Et(this.#r);
  }
}
function Ye() {
  const e = typeof window > "u" ? 1280 : window.innerWidth, t = typeof window > "u" ? 720 : window.innerHeight, i = {
    x: Math.max(24, e / 2 - 160),
    y: Math.max(24, t / 2 - 80),
    width: Math.min(320, e - 48),
    height: Math.min(160, t - 48)
  };
  return {
    id: "whichWayHelperDemo",
    name: "新手帮助演示",
    escapable: !0,
    steps: [
      {
        id: "welcome",
        title: "阿米娅",
        portrait: "illu:character/char_002_amiya.png",
        text: `博士，欢迎来到驶舰之向。
这里是新手帮助的演示：点击任意位置即可继续。`,
        position: "center"
      },
      {
        id: "element-highlight",
        text: `这一步会高亮一个真实存在的界面元素。
点击高亮区域完成本步，元素本身的点击仍会生效。`,
        // 游戏外的界面不一定有 #roundmenu；找不到就突出屏幕中间一块区域，保证演示可继续
        highlight: () => document.querySelector("#roundmenu") ?? document.querySelector(".menu-container:not(.hidden)") ?? i,
        advanceOn: "highlight",
        waitFor: 1e3,
        position: { placement: "bottom", align: "center", gap: 24 }
      },
      {
        id: "rect-highlight",
        text: `这一步高亮的是屏幕上的任意区域，并把提示框固定在右下角。
点击高亮区域继续。`,
        highlight: {
          rect: {
            x: Math.max(24, e * 0.08),
            y: Math.max(24, t * 0.18),
            width: Math.min(420, Math.max(160, e * 0.32)),
            height: Math.min(220, Math.max(100, t * 0.28))
          }
        },
        advanceOn: "highlight",
        position: { anchor: "bottom-right", offsetX: -24, offsetY: -24 }
      },
      {
        id: "long-text",
        text: `最后演示文字框的自适应宽度：短文本时保持最小宽度；长文本会先横向撑开，达到上限后再自动换行增高。
点击任意位置完成演示。`,
        position: { x: Math.max(24, e / 2 - 380), y: Math.max(24, t / 2 - 140) }
      }
    ]
  };
}
const Xe = "dec:1.jpg", kt = {
  dialogTexture: "ui:guide/dialog_bg.png",
  portraitFrame: "ui:guide/frame_1px$0.png",
  portraitBacking: "ui:guide/emoji_bkg$0.png"
}, Be = {
  maskColor: "#050608",
  maskOpacity: 0.72,
  highlightColor: "#c94b4b",
  highlightWidth: 2,
  highlightPadding: 8,
  highlightRadius: 8,
  portraitSize: 176,
  portraitFit: "cover",
  dialogMinWidth: 320,
  dialogMaxWidth: 760,
  dialogMinHeight: 136,
  fontSize: null,
  lineHeight: 1.65,
  viewportPadding: 16,
  zIndex: 2147483e3,
  dialogBorderColor: "#b54242",
  showProgress: !0,
  showHint: !0,
  animation: !0
}, Ve = (e, t, i) => Math.min(i, Math.max(t, e));
function pt(...e) {
  const t = { ...Be };
  for (const i of e)
    if (i)
      for (const n of Object.keys(t)) {
        const s = i[n];
        s != null && (t[n] = s);
      }
  return t.maskOpacity = Ve(t.maskOpacity, 0, 1), t.highlightWidth = Math.max(0, t.highlightWidth), t.highlightPadding = Math.max(0, t.highlightPadding), t.highlightRadius = Math.max(0, t.highlightRadius), t.portraitSize = Math.max(48, t.portraitSize), t.dialogMinWidth = Math.max(0, t.dialogMinWidth), t.dialogMaxWidth = Math.max(t.dialogMinWidth, t.dialogMaxWidth), t.dialogMinHeight = Math.max(0, t.dialogMinHeight), t.fontSize = t.fontSize && t.fontSize > 0 ? t.fontSize : null, t.lineHeight = Math.max(0.8, t.lineHeight), t.viewportPadding = Math.max(0, t.viewportPadding), t.zIndex = Math.round(t.zIndex), t;
}
const Ue = {
  defaultPortrait: Q.compilePath(Xe),
  dialogTexture: Q.compilePath(kt.dialogTexture),
  portraitFrame: Q.compilePath(kt.portraitFrame),
  portraitBacking: Q.compilePath(kt.portraitBacking)
}, c = fe({
  visible: !1,
  preview: !1,
  step: null,
  index: 0,
  total: 0,
  style: pt(),
  assets: Ue,
  escapable: !0
});
class qe {
  #r = null;
  #n = null;
  #t = null;
  #e = null;
  #s = null;
  #o = !1;
  #i = !1;
  #f = null;
  #d = null;
  #h = null;
  #u = null;
  #p = /* @__PURE__ */ new Map();
  #c = /* @__PURE__ */ new Map();
  /** 当前是否正在运行任务链 */
  get isActive() {
    return this.#o;
  }
  /** 当前是否可见（预览停在最后一步、closeOnFinish=false 时 active 为 false 但 visible 仍为 true） */
  get isVisible() {
    return c.visible;
  }
  /** 当前任务链状态机（供高级调用 / 测试使用；编辑器可改用 below 的封装 API） */
  get taskChain() {
    return this.#t;
  }
  /** 当前步骤（序列化清洗后的副本） */
  get currentStep() {
    const t = this.#t?.currentStep ?? c.step;
    return Ft(t, this.#t?.index ?? c.index).step;
  }
  /**
   * 启动任务链。
   *
   * @param input 链对象、步骤数组，或已注册的链 id
   * @param options 运行选项（起始步、样式覆盖、预览、事件回调）
   * @throws {HelperValidationError} 链结构非法
   */
  run(t, i = {}) {
    let n;
    if (typeof t == "string") {
      const l = this.#c.get(t);
      if (!l) throw new Error("[WhichWayHelper] 未注册的提示链：" + t);
      n = l;
    } else
      n = t;
    const s = qt(n), a = tt(s);
    if (a.length) throw new N(a);
    if (this.#o && i.replace === !1)
      throw new Error("[WhichWayHelper] 已有新手帮助正在运行；如需替换请传 replace: true");
    this.#o && this.stop("replaced"), this.#y(), this.#w(), this.#s = s, this.#e = i, this.#o = !0, this.#i = !1, this.#l(), this.#h = null, this.#u = null, c.preview = i.preview === !0, c.visible = !0, c.step = null, c.index = 0, c.total = s.steps.length, c.style = pt(s.style, i.style), c.escapable = s.escapable ?? !0;
    const h = new je({
      onStart: (l, f) => {
        this.#a("start", { chain: l, preview: f });
      },
      onStep: (l, f, p) => {
        this.#x(l, f, p);
      },
      onAdvance: (l, f, p, v) => {
        this.#a("advance", { from: l, to: f, step: p, total: v });
      },
      onFinish: (l) => {
        this.#W(l);
      },
      onAbort: (l) => {
        this.#k(l);
      },
      onUpdate: (l, f, p) => {
        this.#M(l, f, p);
      },
      onPreviewEnd: (l, f, p) => {
        this.#H(l, f, p);
      }
    });
    return this.#t = h, h.start(s, { startIndex: i.startIndex, preview: i.preview }), this;
  }
  /**
   * 编辑器预览：与 run 相同，但最后一步被点击时不自动关闭，只发 preview-end。
   * 预览期间可以用 updateCurrent / setStep 热更新，用 stop() 关闭。
   */
  preview(t, i = {}) {
    return this.run(t, { ...i, preview: !0, replace: !0 });
  }
  /** 程序化进入下一步（不受点击锁影响，但会受任务链 150ms 防连点限制） */
  next() {
    return this.#t?.next(!0) ?? !1;
  }
  /** 跳到指定步骤（编辑器单步调试） */
  goto(t) {
    return this.#t?.goto(t) ?? !1;
  }
  /** 中止当前帮助；reason 会透传给 abort 事件 */
  stop(t = "api") {
    return this.#t?.active ? this.#t.abort(t) : (this.#o = !1, this.#e = null, c.visible && this.#g()), this;
  }
  /** 直接结束当前帮助（会触发 finish 事件） */
  finish(t = "api") {
    return this.#t?.active ? this.#t.finish(t) : c.visible && this.#g(), this;
  }
  /**
   * 热更新当前步骤（只合并传入字段）。
   *
   * 编辑器拖拽提示框时可直接传 { position: { x, y } }；改文案传 { text }。
   * 校验失败会抛错，不会写入坏数据。
   */
  updateCurrent(t) {
    return this.#t?.updateCurrent(t) ?? null;
  }
  /** 整体替换当前步骤 */
  replaceCurrent(t) {
    const i = this.#t?.replaceCurrent(t) ?? null;
    return this.#m(), i;
  }
  /** 替换指定步骤（编辑非当前步骤用） */
  setStep(t, i) {
    const n = this.#t?.setStep(t, i) ?? null;
    return this.#m(), n;
  }
  /** 替换全部步骤（编辑器重建链用） */
  setSteps(t) {
    this.#t?.setSteps(t), this.#m();
  }
  /** 当前链（序列化清洗后的副本） */
  export() {
    const { chain: t, warnings: i } = Et(this.#s ?? this.#t?.chain ?? null);
    return i.length && console.warn(`[WhichWayHelper] 导出提示链时丢弃了以下内容：
` + i.join(`
`)), t;
  }
  /** 导出并保留 warnings（编辑器需要提示用户哪些字段无法序列化） */
  serialize() {
    return Et(this.#s ?? this.#t?.chain ?? null);
  }
  /**
   * 导入 / 规范化一条链（只校验与克隆，不会运行）。
   * 编辑器可以先用它校验用户导入的 JSON，再交给 run()。
   */
  importChain(t) {
    const i = qt(t), n = tt(i);
    if (n.length) throw new N(n);
    return V(i);
  }
  /** 注册一条可被 run(id) 引用的提示链（必须有唯一 id） */
  registerChain(t) {
    const i = tt(t);
    if (i.length) throw new N(i);
    if (!t.id) throw new Error("[WhichWayHelper] registerChain 需要链 id");
    return this.#c.set(t.id, V(t)), t.id;
  }
  /** 注销已注册的链 */
  unregisterChain(t) {
    return this.#c.delete(t);
  }
  /** 取已注册的链（克隆副本） */
  getChain(t) {
    const i = this.#c.get(t);
    return i ? V(i) : null;
  }
  /** 列出已注册的链（供编辑器列表使用） */
  listChains() {
    return Array.from(this.#c.values()).map((t) => ({ id: t.id ?? "", name: t.name, steps: t.steps.length }));
  }
  /** 当前状态快照（编辑器同步 UI 用；关闭后 step / rect / position 归空） */
  getState() {
    const t = c.visible, i = t ? this.#t?.currentStep ?? c.step : null, n = t ? this.#t?.index ?? c.index : 0;
    return {
      active: this.#o,
      visible: t,
      preview: c.preview,
      chainId: this.#s?.id,
      index: n,
      total: t ? c.total : 0,
      step: Ft(i, n).step,
      rect: t && this.#h ? { ...this.#h } : null,
      position: t && this.#u ? { ...this.#u } : null
    };
  }
  /**
   * 订阅事件。
   * @returns 取消订阅函数
   */
  on(t, i) {
    let n = this.#p.get(t);
    return n || (n = /* @__PURE__ */ new Set(), this.#p.set(t, n)), n.add(i), () => this.off(t, i);
  }
  /** 取消订阅 */
  off(t, i) {
    this.#p.get(t)?.delete(i);
  }
  /** 运行内置演示链（开发者模式入口；正式环境也可手动调用） */
  runDemo() {
    return this.run(Ye(), { replace: !0 });
  }
  /** 卸载 Vue 应用、清空注册表（扩展卸载 / 测试用） */
  destroy() {
    this.stop("destroy"), this.#w(), this.#l();
    try {
      this.#r?.unmount();
    } catch (t) {
      console.warn("[WhichWayHelper] 卸载 Vue 应用失败", t);
    }
    this.#r = null, this.#n?.remove(), this.#n = null, this.#t = null, this.#e = null, this.#s = null, this.#o = !1, this.#p.clear(), this.#c.clear();
  }
  /** 首次运行时挂载常驻 Vue 应用 */
  #y() {
    if (this.#r) return;
    const t = document.createElement("div");
    t.className = "wwh-host", t.style.cssText = "position:static;display:contents;", (document.documentElement || document.body).appendChild(t), this.#n = t, this.#r = ce(Oe, {
      state: c,
      advance: () => this.#v(),
      abort: (i) => this.stop(i),
      notifyReady: (i) => this.#b(i),
      notifyLayout: (i) => this.#S(i),
      resolveImage: (i) => Q.compilePath(i)
    }), this.#r.mount(t);
  }
  /** 点击 / 遮罩推进（带锁，防止一次点击跳两步） */
  #v() {
    if (!this.#o || this.#i) return;
    this.#i = !0, this.#l(), this.#f = window.setTimeout(() => {
      this.#f = null, this.#i = !1;
    }, 1200), (this.#t?.next() ?? !1) || (this.#i = !1, this.#l());
  }
  /** 步骤切换 */
  #x(t, i, n) {
    const s = this.#e;
    this.#h = null, this.#u = null, c.step = t, c.index = i, c.total = n, c.style = pt(this.#s?.style, this.#e?.style, t.style), c.escapable = this.#s?.escapable ?? !0, c.visible = !0, this.#w();
    const a = { step: t, index: i, total: n };
    this.#a("step", a), s?.onStep?.(t, i, n);
  }
  /** 布局完成 */
  #b(t) {
    const i = this.#e;
    this.#h = t.rect ? { ...t.rect } : null, this.#u = { ...t.position }, this.#i = !1, this.#l(), this.#a("ready", t), i?.onReady?.(t);
  }
  /** 滚动 / 缩放导致的重新布局 */
  #S(t) {
    const i = this.#e;
    this.#h = t.rect ? { ...t.rect } : null, this.#u = { ...t.position }, this.#a("layout", t), i?.onLayout?.(t);
  }
  /** 热更新 */
  #M(t, i, n) {
    c.step = t, c.index = i, c.total = n, c.style = pt(this.#s?.style, this.#e?.style, t.style), this.#m(), this.#a("update", { step: t, index: i, total: n });
  }
  /** 结束 */
  #W(t) {
    const i = this.#t, n = this.#s, s = this.#e;
    this.#o = !1, this.#i = !1, this.#l(), this.#a("finish", t), s?.onFinish?.(t), !(i?.preview === !0) && (n?.closeOnFinish ?? !0) && this.#t === i && this.#g(), this.#e === s && (this.#e = null);
  }
  /** 中止 */
  #k(t) {
    const i = this.#t, n = this.#e;
    this.#o = !1, this.#i = !1, this.#l(), this.#a("abort", t), n?.onAbort?.(t), this.#t === i && this.#g(), this.#e === n && (this.#e = null);
  }
  /** 预览模式最后一步被点击 */
  #H(t, i, n) {
    const s = this.#e;
    this.#i = !1, this.#l();
    const a = { step: t, index: i, total: n };
    this.#a("preview-end", a), s?.onPreviewEnd?.(a);
  }
  /** 隐藏覆盖层（延迟清空 step，让组件有机会做退出前的收尾） */
  #g() {
    c.visible = !1, this.#w(), this.#d = window.setTimeout(() => {
      this.#d = null, c.visible || (c.step = null, c.index = 0, c.total = 0);
    }, 260);
  }
  #w() {
    this.#d !== null && window.clearTimeout(this.#d), this.#d = null;
  }
  #l() {
    this.#f !== null && window.clearTimeout(this.#f), this.#f = null;
  }
  /** 编辑 API 改了 runner 内部步骤后，同步管理器的导出副本 */
  #m() {
    this.#t?.chain && (this.#s = this.#t.chain);
  }
  #a(t, i) {
    const n = this.#p.get(t);
    if (n)
      for (const s of Array.from(n))
        try {
          s(i);
        } catch (a) {
          console.error("[WhichWayHelper] 事件监听器抛错：" + t, a);
        }
  }
}
const Pt = new qe();
window.whichWay.register("helper", Pt);
de({
  name: "whichWayHelper_dev",
  fn: () => {
    window.whichWayHelper = Pt, window.whichWayHelperDemo = () => Pt.runDemo(), console.log("[WhichWayHelper] 新手帮助已就绪。控制台运行 window.whichWayHelperDemo() 可查看演示；API 说明见 src/helper/README.md");
  }
});
export {
  qe as WhichWayHelper,
  Pt as default,
  Pt as whichWayHelper
};
