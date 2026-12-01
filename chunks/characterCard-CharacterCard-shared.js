import { get as se, lib as ee, game as Wt, ui as $t } from "noname";
import { ref as H, onMounted as Nt, nextTick as Zt, onBeforeUnmount as fn, openBlock as m, createElementBlock as v, Fragment as G, renderList as ne, createElementVNode as d, toDisplayString as L, normalizeClass as N, createCommentVNode as Y, withDirectives as nt, vShow as it, normalizeStyle as _e, unref as Fe, withModifiers as Ht, computed as A, createBlock as Ye, createApp as hn } from "vue";
import { whichWayFile as ve } from "./file.js";
import { whichWayUtil as Be } from "./utill.js";
import { w as te, s as Ue } from "./skin-PortraitLayers-shared.js";
import { whichWayAudio as le } from "./audio.js";
import { whichWayToast as Jt } from "./toast.js";
import { whichWayArknight as Rt } from "./arknight.js";
import { whichWayCharacterModules as ct } from "./modules.js";
import { b as pn, c as gn, g as mn, e as vn } from "./packs-base-characterDesigner-shared.js";
import { _ as Re } from "./_plugin-vue_export-helper.js";
import { w as _n } from "./config-data-shared.js";
import { onContent as wn, onConfig as Ct, onSetDev as yn } from "./hooks.js";
import { whichWayAPIOverride as kn } from "./override.js";
const Kt = "whichWayCharacterCardDerivationDisplay";
function Cn() {
  return Be.config(Kt) === "window" ? "window" : "inline";
}
function we(e) {
  if (typeof window < "u" && window.navigator)
    return !!/* @__PURE__ */ navigator.userAgent.match(e);
}
const De = we(/(?:Trident.*rv[ :]?11\.|msie|iemobile|Windows Phone)/i), _t = we(/Edge/i), Xt = we(/firefox/i), dt = we(/safari/i) && !we(/chrome/i) && !we(/android/i), Ot = we(/iP(ad|od|hone)/i), Qt = we(/chrome/i) && we(/android/i), en = {
  capture: !1,
  passive: !1
};
function x(e, n, t) {
  e.addEventListener(n, t, !De && en);
}
function E(e, n, t) {
  e.removeEventListener(n, t, !De && en);
}
function pt(e, n) {
  if (n) {
    if (n[0] === ">" && (n = n.substring(1)), e)
      try {
        if (e.matches)
          return e.matches(n);
        if (e.msMatchesSelector)
          return e.msMatchesSelector(n);
        if (e.webkitMatchesSelector)
          return e.webkitMatchesSelector(n);
      } catch {
        return !1;
      }
    return !1;
  }
}
function tn(e) {
  return e.host && e !== document && e.host.nodeType ? e.host : e.parentNode;
}
function ce(e, n, t, i) {
  if (e) {
    t = t || document;
    do {
      if (n != null && (n[0] === ">" ? e.parentNode === t && pt(e, n) : pt(e, n)) || i && e === t)
        return e;
      if (e === t) break;
    } while (e = tn(e));
  }
  return null;
}
const Ft = /\s+/g;
function K(e, n, t) {
  if (e && n)
    if (e.classList)
      e.classList[t ? "add" : "remove"](n);
    else {
      let i = (" " + e.className + " ").replace(Ft, " ").replace(" " + n + " ", " ");
      e.className = (i + (t ? " " + n : "")).replace(Ft, " ");
    }
}
function y(e, n, t) {
  let i = e && e.style;
  if (i) {
    if (t === void 0)
      return document.defaultView && document.defaultView.getComputedStyle ? t = document.defaultView.getComputedStyle(e, "") : e.currentStyle && (t = e.currentStyle), n === void 0 ? t : t[n];
    !(n in i) && n.indexOf("webkit") === -1 && (n = "-webkit-" + n), i[n] = t + (typeof t == "string" ? "" : "px");
  }
}
function He(e, n) {
  let t = "";
  if (typeof e == "string")
    t = e;
  else
    do {
      let o = y(e, "transform");
      o && o !== "none" && (t = o + " " + t);
    } while (!n && (e = e.parentNode));
  const i = window.DOMMatrix || window.WebKitCSSMatrix || window.CSSMatrix || window.MSCSSMatrix;
  return i && new i(t);
}
function nn(e, n, t) {
  if (e) {
    let i = e.getElementsByTagName(n), o = 0, a = i.length;
    if (t)
      for (; o < a; o++)
        t(i[o], o);
    return i;
  }
  return [];
}
function Se() {
  let e = document.scrollingElement;
  return e || document.documentElement;
}
function R(e, n, t, i, o) {
  if (!e.getBoundingClientRect && e !== window) return;
  let a, r, s, l, c, _, b;
  if (e !== window && e.parentNode && e !== Se() ? (a = e.getBoundingClientRect(), r = a.top, s = a.left, l = a.bottom, c = a.right, _ = a.height, b = a.width) : (r = 0, s = 0, l = window.innerHeight, c = window.innerWidth, _ = window.innerHeight, b = window.innerWidth), (n || t) && e !== window && (o = o || e.parentNode, !De))
    do
      if (o && o.getBoundingClientRect && (y(o, "transform") !== "none" || t && y(o, "position") !== "static")) {
        let D = o.getBoundingClientRect();
        r -= D.top + parseInt(y(o, "border-top-width")), s -= D.left + parseInt(y(o, "border-left-width")), l = r + a.height, c = s + a.width;
        break;
      }
    while (o = o.parentNode);
  if (i && e !== window) {
    let D = He(o || e), S = D && D.a, T = D && D.d;
    D && (r /= T, s /= S, b /= S, _ /= T, l = r + _, c = s + b);
  }
  return {
    top: r,
    left: s,
    bottom: l,
    right: c,
    width: b,
    height: _
  };
}
function Yt(e, n, t) {
  let i = Gt(e, !0), o = R(e)[n];
  for (; i; ) {
    let a = R(i)[t], r;
    if (r = o >= a, !r) return i;
    if (i === Se()) break;
    i = Gt(i, !1);
  }
  return !1;
}
function qe(e, n, t, i) {
  let o = 0, a = 0, r = e.children;
  for (; a < r.length; ) {
    if (r[a].style.display !== "none" && r[a] !== C.ghost && (i || r[a] !== C.dragged) && ce(r[a], t.draggable, e, !1)) {
      if (o === n)
        return r[a];
      o++;
    }
    a++;
  }
  return null;
}
function At(e, n) {
  let t = e.lastElementChild;
  for (; t && (t === C.ghost || y(t, "display") === "none" || n && !pt(t, n)); )
    t = t.previousElementSibling;
  return t || null;
}
function oe(e, n) {
  let t = 0;
  if (!e || !e.parentNode)
    return -1;
  for (; e = e.previousElementSibling; )
    e.nodeName.toUpperCase() !== "TEMPLATE" && e !== C.clone && (!n || pt(e, n)) && t++;
  return t;
}
function Ut(e) {
  let n = 0, t = 0, i = Se();
  if (e)
    do {
      let o = He(e), a = o.a, r = o.d;
      n += e.scrollLeft * a, t += e.scrollTop * r;
    } while (e !== i && (e = e.parentNode));
  return [n, t];
}
function bn(e, n) {
  for (let t in e)
    if (e.hasOwnProperty(t)) {
      for (let i in n)
        if (n.hasOwnProperty(i) && n[i] === e[t][i]) return Number(t);
    }
  return -1;
}
function Gt(e, n) {
  if (!e || !e.getBoundingClientRect) return Se();
  let t = e, i = !1;
  do
    if (t.clientWidth < t.scrollWidth || t.clientHeight < t.scrollHeight) {
      let o = y(t);
      if (t.clientWidth < t.scrollWidth && (o.overflowX == "auto" || o.overflowX == "scroll") || t.clientHeight < t.scrollHeight && (o.overflowY == "auto" || o.overflowY == "scroll")) {
        if (!t.getBoundingClientRect || t === document.body) return Se();
        if (i || n) return t;
        i = !0;
      }
    }
  while (t = t.parentNode);
  return Se();
}
function Sn(e, n) {
  if (e && n)
    for (let t in n)
      n.hasOwnProperty(t) && (e[t] = n[t]);
  return e;
}
function bt(e, n) {
  return Math.round(e.top) === Math.round(n.top) && Math.round(e.left) === Math.round(n.left) && Math.round(e.height) === Math.round(n.height) && Math.round(e.width) === Math.round(n.width);
}
let St;
function Dn(e, n) {
  return function() {
    if (!St) {
      let t = arguments, i = this;
      t.length === 1 ? e.call(i, t[0]) : e.apply(i, t), St = setTimeout(function() {
        St = void 0;
      }, n);
    }
  };
}
function Tn(e, n, t) {
  e.scrollLeft += n, e.scrollTop += t;
}
function on(e) {
  let n = window.Polymer, t = window.jQuery || window.Zepto;
  return n && n.dom ? n.dom(e).cloneNode(!0) : t ? t(e).clone(!0)[0] : e.cloneNode(!0);
}
function an(e, n, t) {
  const i = {};
  return Array.from(e.children).forEach((o) => {
    if (!ce(o, n.draggable, e, !1) || o.animated || o === t) return;
    const a = R(o);
    i.left = Math.min(i.left ?? 1 / 0, a.left), i.top = Math.min(i.top ?? 1 / 0, a.top), i.right = Math.max(i.right ?? -1 / 0, a.right), i.bottom = Math.max(i.bottom ?? -1 / 0, a.bottom);
  }), i.width = i.right - i.left, i.height = i.bottom - i.top, i.x = i.left, i.y = i.top, i;
}
const ie = "Sortable" + (/* @__PURE__ */ new Date()).getTime();
function En() {
  let e = [], n;
  return {
    captureAnimationState() {
      if (e = [], !this.options.animation) return;
      [].slice.call(this.el.children).forEach((i) => {
        if (y(i, "display") === "none" || i === C.ghost) return;
        e.push({
          target: i,
          rect: R(i)
        });
        let o = { ...e[e.length - 1].rect };
        if (i.thisAnimationDuration) {
          let a = He(i, !0);
          a && (o.top -= a.f, o.left -= a.e);
        }
        i.fromRect = o;
      });
    },
    addAnimationState(t) {
      e.push(t);
    },
    removeAnimationState(t) {
      e.splice(bn(e, { target: t }), 1);
    },
    animateAll(t) {
      if (!this.options.animation) {
        clearTimeout(n), typeof t == "function" && t();
        return;
      }
      let i = !1, o = 0;
      e.forEach((a) => {
        let r = 0, s = a.target, l = s.fromRect, c = R(s), _ = s.prevFromRect, b = s.prevToRect, D = a.rect, S = He(s, !0);
        S && (c.top -= S.f, c.left -= S.e), s.toRect = c, s.thisAnimationDuration && bt(_, c) && !bt(l, c) && // Make sure animatingRect is on line between toRect & fromRect
        (D.top - c.top) / (D.left - c.left) === (l.top - c.top) / (l.left - c.left) && (r = In(D, _, b, this.options)), bt(c, l) || (s.prevFromRect = l, s.prevToRect = c, r || (r = this.options.animation), this.animate(
          s,
          D,
          c,
          r
        )), r && (i = !0, o = Math.max(o, r), clearTimeout(s.animationResetTimer), s.animationResetTimer = setTimeout(function() {
          s.animationTime = 0, s.prevFromRect = null, s.fromRect = null, s.prevToRect = null, s.thisAnimationDuration = null;
        }, r), s.thisAnimationDuration = r);
      }), clearTimeout(n), i ? n = setTimeout(function() {
        typeof t == "function" && t();
      }, o) : typeof t == "function" && t(), e = [];
    },
    animate(t, i, o, a) {
      if (a) {
        y(t, "transition", ""), y(t, "transform", "");
        let r = He(this.el), s = r && r.a, l = r && r.d, c = (i.left - o.left) / (s || 1), _ = (i.top - o.top) / (l || 1);
        t.animatingX = !!c, t.animatingY = !!_, y(t, "transform", "translate3d(" + c + "px," + _ + "px,0)"), this.forRepaintDummy = xn(t), y(t, "transition", "transform " + a + "ms" + (this.options.easing ? " " + this.options.easing : "")), y(t, "transform", "translate3d(0,0,0)"), typeof t.animated == "number" && clearTimeout(t.animated), t.animated = setTimeout(function() {
          y(t, "transition", ""), y(t, "transform", ""), t.animated = !1, t.animatingX = !1, t.animatingY = !1;
        }, a);
      }
    }
  };
}
function xn(e) {
  return e.offsetWidth;
}
function In(e, n, t, i) {
  return Math.sqrt(Math.pow(n.top - e.top, 2) + Math.pow(n.left - e.left, 2)) / Math.sqrt(Math.pow(n.top - t.top, 2) + Math.pow(n.left - t.left, 2)) * i.animation;
}
let Pe = [];
const Dt = {
  initializeByDefault: !0
}, Je = {
  mount(e) {
    for (let n in Dt)
      Dt.hasOwnProperty(n) && !(n in e) && (e[n] = Dt[n]);
    Pe.forEach((n) => {
      if (n.pluginName === e.pluginName)
        throw `Sortable: Cannot mount plugin ${e.pluginName} more than once`;
    }), Pe.push(e);
  },
  pluginEvent(e, n, t) {
    this.eventCanceled = !1, t.cancel = () => {
      this.eventCanceled = !0;
    };
    const i = e + "Global";
    Pe.forEach((o) => {
      n[o.pluginName] && (n[o.pluginName][i] && n[o.pluginName][i]({ sortable: n, ...t }), n.options[o.pluginName] && n[o.pluginName][e] && n[o.pluginName][e]({ sortable: n, ...t }));
    });
  },
  initializePlugins(e, n, t, i) {
    Pe.forEach((o) => {
      const a = o.pluginName;
      if (!e.options[a] && !o.initializeByDefault) return;
      let r = new o(e, n, e.options);
      r.sortable = e, r.options = e.options, e[a] = r, Object.assign(t, r.defaults);
    });
    for (let o in e.options) {
      if (!e.options.hasOwnProperty(o)) continue;
      let a = this.modifyOption(e, o, e.options[o]);
      typeof a < "u" && (e.options[o] = a);
    }
  },
  getEventProperties(e, n) {
    let t = {};
    return Pe.forEach((i) => {
      typeof i.eventProperties == "function" && Object.assign(t, i.eventProperties.call(n[i.pluginName], e));
    }), t;
  },
  modifyOption(e, n, t) {
    let i;
    return Pe.forEach((o) => {
      e[o.pluginName] && o.optionListeners && typeof o.optionListeners[n] == "function" && (i = o.optionListeners[n].call(e[o.pluginName], t));
    }), i;
  }
};
function Mn({
  sortable: e,
  rootEl: n,
  name: t,
  targetEl: i,
  cloneEl: o,
  toEl: a,
  fromEl: r,
  oldIndex: s,
  newIndex: l,
  oldDraggableIndex: c,
  newDraggableIndex: _,
  originalEvent: b,
  putSortable: D,
  extraEventProperties: S
}) {
  if (e = e || n && n[ie], !e) return;
  let T, B = e.options, j = "on" + t.charAt(0).toUpperCase() + t.substr(1);
  window.CustomEvent && !De && !_t ? T = new CustomEvent(t, {
    bubbles: !0,
    cancelable: !0
  }) : (T = document.createEvent("Event"), T.initEvent(t, !0, !0)), T.to = a || n, T.from = r || n, T.item = i || n, T.clone = o, T.oldIndex = s, T.newIndex = l, T.oldDraggableIndex = c, T.newDraggableIndex = _, T.originalEvent = b, T.pullMode = D ? D.lastPutMode : void 0;
  let W = { ...S, ...Je.getEventProperties(t, e) };
  for (let q in W)
    T[q] = W[q];
  n && n.dispatchEvent(T), B[j] && B[j].call(e, T);
}
let V = function(e, n, { evt: t, ...i } = {}) {
  Je.pluginEvent.bind(C)(e, n, {
    dragEl: p,
    parentEl: P,
    ghostEl: k,
    rootEl: M,
    nextEl: We,
    lastDownEl: ut,
    cloneEl: $,
    cloneHidden: be,
    dragStarted: Ge,
    putSortable: F,
    activeSortable: C.active,
    originalEvent: t,
    oldIndex: Ae,
    oldDraggableIndex: ze,
    newIndex: Q,
    newDraggableIndex: Ce,
    hideGhostForTarget: cn,
    unhideGhostForTarget: dn,
    cloneNowHidden() {
      be = !0;
    },
    cloneNowShown() {
      be = !1;
    },
    dispatchSortableEvent(o) {
      z({ sortable: n, name: o, originalEvent: t });
    },
    ...i
  });
};
function z(e) {
  Mn({
    putSortable: F,
    cloneEl: $,
    targetEl: p,
    rootEl: M,
    oldIndex: Ae,
    oldDraggableIndex: ze,
    newIndex: Q,
    newDraggableIndex: Ce,
    ...e
  });
}
let p, P, k, M, We, ut, $, be, Ae, Q, ze, Ce, ot, F, Oe = !1, gt = !1, mt = [], Ie, re, Tt, Et, zt, jt, Ge, Le, je, Ve = !1, at = !1, ft, U, xt = [], Pt = !1, vt = [];
const wt = typeof document < "u", rt = Ot, Vt = _t || De ? "cssFloat" : "float", Wn = wt && !Qt && !Ot && "draggable" in document.createElement("div"), rn = (function() {
  if (!wt) return;
  if (De)
    return !1;
  let e = document.createElement("x");
  return e.style.cssText = "pointer-events:auto", e.style.pointerEvents === "auto";
})(), sn = function(e, n) {
  let t = y(e), i = parseInt(t.width) - parseInt(t.paddingLeft) - parseInt(t.paddingRight) - parseInt(t.borderLeftWidth) - parseInt(t.borderRightWidth), o = qe(e, 0, n), a = qe(e, 1, n), r = o && y(o), s = a && y(a), l = r && parseInt(r.marginLeft) + parseInt(r.marginRight) + R(o).width, c = s && parseInt(s.marginLeft) + parseInt(s.marginRight) + R(a).width;
  if (t.display === "flex")
    return t.flexDirection === "column" || t.flexDirection === "column-reverse" ? "vertical" : "horizontal";
  if (t.display === "grid")
    return t.gridTemplateColumns.split(" ").length <= 1 ? "vertical" : "horizontal";
  if (o && r.float && r.float !== "none") {
    let _ = r.float === "left" ? "left" : "right";
    return a && (s.clear === "both" || s.clear === _) ? "vertical" : "horizontal";
  }
  return o && (r.display === "block" || r.display === "flex" || r.display === "table" || r.display === "grid" || l >= i && t[Vt] === "none" || a && t[Vt] === "none" && l + c > i) ? "vertical" : "horizontal";
}, $n = function(e, n, t) {
  let i = t ? e.left : e.top, o = t ? e.right : e.bottom, a = t ? e.width : e.height, r = t ? n.left : n.top, s = t ? n.right : n.bottom, l = t ? n.width : n.height;
  return i === r || o === s || i + a / 2 === r + l / 2;
}, Pn = function(e, n) {
  let t;
  return mt.some((i) => {
    const o = i[ie].options.emptyInsertThreshold;
    if (!o || At(i)) return;
    const a = R(i), r = e >= a.left - o && e <= a.right + o, s = n >= a.top - o && n <= a.bottom + o;
    if (r && s)
      return t = i;
  }), t;
}, ln = function(e) {
  function n(o, a) {
    return function(r, s, l, c) {
      let _ = r.options.group.name && s.options.group.name && r.options.group.name === s.options.group.name;
      if (o == null && (a || _))
        return !0;
      if (o == null || o === !1)
        return !1;
      if (a && o === "clone")
        return o;
      if (typeof o == "function")
        return n(o(r, s, l, c), a)(r, s, l, c);
      {
        let b = (a ? r : s).options.group.name;
        return o === !0 || typeof o == "string" && o === b || o.join && o.indexOf(b) > -1;
      }
    };
  }
  let t = {}, i = e.group;
  (!i || typeof i != "object") && (i = { name: i }), t.name = i.name, t.checkPull = n(i.pull, !0), t.checkPut = n(i.put), t.revertClone = i.revertClone, e.group = t;
}, cn = function() {
  !rn && k && y(k, "display", "none");
}, dn = function() {
  !rn && k && y(k, "display", "");
};
wt && !Qt && document.addEventListener("click", function(e) {
  if (gt)
    return e.preventDefault(), e.stopPropagation && e.stopPropagation(), e.stopImmediatePropagation && e.stopImmediatePropagation(), gt = !1, !1;
}, !0);
let Me = function(e) {
  if (p) {
    e = e.touches ? e.touches[0] : e;
    let n = Pn(e.clientX, e.clientY);
    if (n) {
      let t = {};
      for (let i in e)
        e.hasOwnProperty(i) && (t[i] = e[i]);
      t.target = t.rootEl = n, t.preventDefault = void 0, t.stopPropagation = void 0, n[ie]._onDragOver(t);
    }
  }
}, Ln = function(e) {
  p && p.parentNode[ie]._isOutsideThisEl(e.target);
};
function C(e, n) {
  if (!(e && e.nodeType && e.nodeType === 1))
    throw `Sortable: \`el\` must be an HTMLElement, not ${{}.toString.call(e)}`;
  this.el = e, this.options = n = Object.assign({}, n), e[ie] = this;
  let t = {
    group: null,
    sort: !0,
    disabled: !1,
    store: null,
    handle: null,
    draggable: /^[uo]l$/i.test(e.nodeName) ? ">li" : ">*",
    swapThreshold: 1,
    // percentage; 0 <= x <= 1
    invertSwap: !1,
    // invert always
    invertedSwapThreshold: null,
    // will be set to same as swapThreshold if default
    removeCloneOnHide: !0,
    direction: function() {
      return sn(e, this.options);
    },
    ghostClass: "sortable-ghost",
    chosenClass: "sortable-chosen",
    dragClass: "sortable-drag",
    ignore: "a, img",
    filter: null,
    preventOnFilter: !0,
    animation: 0,
    easing: null,
    setData: function(i, o) {
      i.setData("Text", o.textContent);
    },
    dropBubble: !1,
    dragoverBubble: !1,
    dataIdAttr: "data-id",
    delay: 0,
    delayOnTouchOnly: !1,
    touchStartThreshold: (Number.parseInt ? Number : window).parseInt(window.devicePixelRatio, 10) || 1,
    forceFallback: !1,
    fallbackClass: "sortable-fallback",
    fallbackOnBody: !1,
    fallbackTolerance: 0,
    fallbackOffset: { x: 0, y: 0 },
    // Disabled on Safari: #1571; Enabled on Safari IOS: #2244
    supportPointer: C.supportPointer !== !1 && "PointerEvent" in window && (!dt || Ot),
    emptyInsertThreshold: 5
  };
  Je.initializePlugins(this, e, t);
  for (let i in t)
    !(i in n) && (n[i] = t[i]);
  ln(n);
  for (let i in this)
    i.charAt(0) === "_" && typeof this[i] == "function" && (this[i] = this[i].bind(this));
  this.nativeDraggable = n.forceFallback ? !1 : Wn, this.nativeDraggable && (this.options.touchStartThreshold = 1), n.supportPointer ? x(e, "pointerdown", this._onTapStart) : (x(e, "mousedown", this._onTapStart), x(e, "touchstart", this._onTapStart)), this.nativeDraggable && (x(e, "dragover", this), x(e, "dragenter", this)), mt.push(this.el), n.store && n.store.get && this.sort(n.store.get(this) || []), Object.assign(this, En());
}
C.prototype = /** @lends Sortable.prototype */
{
  constructor: C,
  _isOutsideThisEl: function(e) {
    !this.el.contains(e) && e !== this.el && (Le = null);
  },
  _getDirection: function(e, n) {
    return typeof this.options.direction == "function" ? this.options.direction.call(this, e, n, p) : this.options.direction;
  },
  _onTapStart: function(e) {
    if (!e.cancelable) return;
    let n = this, t = this.el, i = this.options, o = i.preventOnFilter, a = e.type, r = e.touches && e.touches[0] || e.pointerType && e.pointerType === "touch" && e, s = (r || e).target, l = e.target.shadowRoot && (e.path && e.path[0] || e.composedPath && e.composedPath()[0]) || s, c = i.filter;
    if (Fn(t), !p && !(/mousedown|pointerdown/.test(a) && e.button !== 0 || i.disabled) && !l.isContentEditable && !(!this.nativeDraggable && dt && s && s.tagName.toUpperCase() === "SELECT") && (s = ce(s, i.draggable, t, !1), !(s && s.animated) && ut !== s)) {
      if (Ae = oe(s), ze = oe(s, i.draggable), typeof c == "function") {
        if (c.call(this, e, s, this)) {
          z({
            sortable: n,
            rootEl: l,
            name: "filter",
            targetEl: s,
            toEl: t,
            fromEl: t
          }), V("filter", n, { evt: e }), o && e.preventDefault();
          return;
        }
      } else if (c && (c = c.split(",").some(function(_) {
        if (_ = ce(l, _.trim(), t, !1), _)
          return z({
            sortable: n,
            rootEl: _,
            name: "filter",
            targetEl: s,
            fromEl: t,
            toEl: t
          }), V("filter", n, { evt: e }), !0;
      }), c)) {
        o && e.preventDefault();
        return;
      }
      i.handle && !ce(l, i.handle, t, !1) || this._prepareDragStart(e, r, s);
    }
  },
  _prepareDragStart: function(e, n, t) {
    let i = this, o = i.el, a = i.options, r = o.ownerDocument, s;
    if (t && !p && t.parentNode === o) {
      let l = R(t);
      if (M = o, p = t, P = p.parentNode, We = p.nextSibling, ut = t, ot = a.group, C.dragged = p, Ie = {
        target: p,
        clientX: (n || e).clientX,
        clientY: (n || e).clientY
      }, zt = Ie.clientX - l.left, jt = Ie.clientY - l.top, this._lastX = (n || e).clientX, this._lastY = (n || e).clientY, p.style["will-change"] = "all", s = function() {
        if (V("delayEnded", i, { evt: e }), C.eventCanceled) {
          i._onDrop();
          return;
        }
        i._disableDelayedDragEvents(), !Xt && i.nativeDraggable && (p.draggable = !0), i._triggerDragStart(e, n), z({
          sortable: i,
          name: "choose",
          originalEvent: e
        }), K(p, a.chosenClass, !0);
      }, a.ignore.split(",").forEach(function(c) {
        nn(p, c.trim(), It);
      }), x(r, "dragover", Me), x(r, "mousemove", Me), x(r, "touchmove", Me), a.supportPointer ? (x(r, "pointerup", i._onDrop), !this.nativeDraggable && x(r, "pointercancel", i._onDrop)) : (x(r, "mouseup", i._onDrop), x(r, "touchend", i._onDrop), x(r, "touchcancel", i._onDrop)), Xt && this.nativeDraggable && (this.options.touchStartThreshold = 4, p.draggable = !0), V("delayStart", this, { evt: e }), a.delay && (!a.delayOnTouchOnly || n) && (!this.nativeDraggable || !(_t || De))) {
        if (C.eventCanceled) {
          this._onDrop();
          return;
        }
        a.supportPointer ? (x(r, "pointerup", i._disableDelayedDrag), x(r, "pointercancel", i._disableDelayedDrag)) : (x(r, "mouseup", i._disableDelayedDrag), x(r, "touchend", i._disableDelayedDrag), x(r, "touchcancel", i._disableDelayedDrag)), x(r, "mousemove", i._delayedDragTouchMoveHandler), x(r, "touchmove", i._delayedDragTouchMoveHandler), a.supportPointer && x(r, "pointermove", i._delayedDragTouchMoveHandler), i._dragStartTimer = setTimeout(s, a.delay);
      } else
        s();
    }
  },
  _delayedDragTouchMoveHandler: function(e) {
    let n = e.touches ? e.touches[0] : e;
    Math.max(Math.abs(n.clientX - this._lastX), Math.abs(n.clientY - this._lastY)) >= Math.floor(this.options.touchStartThreshold / (this.nativeDraggable && window.devicePixelRatio || 1)) && this._disableDelayedDrag();
  },
  _disableDelayedDrag: function() {
    p && It(p), clearTimeout(this._dragStartTimer), this._disableDelayedDragEvents();
  },
  _disableDelayedDragEvents: function() {
    let e = this.el.ownerDocument;
    E(e, "mouseup", this._disableDelayedDrag), E(e, "touchend", this._disableDelayedDrag), E(e, "touchcancel", this._disableDelayedDrag), E(e, "pointerup", this._disableDelayedDrag), E(e, "pointercancel", this._disableDelayedDrag), E(e, "mousemove", this._delayedDragTouchMoveHandler), E(e, "touchmove", this._delayedDragTouchMoveHandler), E(e, "pointermove", this._delayedDragTouchMoveHandler);
  },
  _triggerDragStart: function(e, n) {
    n = n || e.pointerType == "touch" && e, !this.nativeDraggable || n ? this.options.supportPointer ? x(document, "pointermove", this._onTouchMove) : n ? x(document, "touchmove", this._onTouchMove) : x(document, "mousemove", this._onTouchMove) : (x(p, "dragend", this), x(M, "dragstart", this._onDragStart));
    try {
      document.selection ? ht(() => {
        document.selection.empty();
      }) : window.getSelection().removeAllRanges();
    } catch {
    }
  },
  _dragStarted: function(e, n) {
    if (Oe = !1, M && p) {
      V("dragStarted", this, { evt: n }), this.nativeDraggable && x(document, "dragover", Ln);
      let t = this.options;
      !e && K(p, t.dragClass, !1), K(p, t.ghostClass, !0), C.active = this, e && this._appendGhost(), z({
        sortable: this,
        name: "start",
        originalEvent: n
      });
    } else
      this._nulling();
  },
  _emulateDragOver: function() {
    if (re) {
      this._lastX = re.clientX, this._lastY = re.clientY, cn();
      let e = document.elementFromPoint(re.clientX, re.clientY), n = e;
      for (; e && e.shadowRoot && (e = e.shadowRoot.elementFromPoint(re.clientX, re.clientY), e !== n); )
        n = e;
      if (p.parentNode[ie]._isOutsideThisEl(e), n)
        do {
          if (n[ie]) {
            let t;
            if (t = n[ie]._onDragOver({
              clientX: re.clientX,
              clientY: re.clientY,
              target: e,
              rootEl: n
            }), t && !this.options.dragoverBubble)
              break;
          }
          e = n;
        } while (n = tn(n));
      dn();
    }
  },
  _onTouchMove: function(e) {
    if (Ie) {
      let n = this.options, t = n.fallbackTolerance, i = n.fallbackOffset, o = e.touches ? e.touches[0] : e, a = k && He(k, !0), r = k && a && a.a, s = k && a && a.d, l = rt && U && Ut(U), c = (o.clientX - Ie.clientX + i.x) / (r || 1) + (l ? l[0] - xt[0] : 0) / (r || 1), _ = (o.clientY - Ie.clientY + i.y) / (s || 1) + (l ? l[1] - xt[1] : 0) / (s || 1);
      if (!C.active && !Oe) {
        if (t && Math.max(Math.abs(o.clientX - this._lastX), Math.abs(o.clientY - this._lastY)) < t)
          return;
        this._onDragStart(e, !0);
      }
      if (k) {
        a ? (a.e += c - (Tt || 0), a.f += _ - (Et || 0)) : a = {
          a: 1,
          b: 0,
          c: 0,
          d: 1,
          e: c,
          f: _
        };
        let b = `matrix(${a.a},${a.b},${a.c},${a.d},${a.e},${a.f})`;
        y(k, "webkitTransform", b), y(k, "mozTransform", b), y(k, "msTransform", b), y(k, "transform", b), Tt = c, Et = _, re = o;
      }
      e.cancelable && e.preventDefault();
    }
  },
  _appendGhost: function() {
    if (!k) {
      let e = this.options.fallbackOnBody ? document.body : M, n = R(p, !0, rt, !0, e), t = this.options;
      if (rt) {
        for (U = e; y(U, "position") === "static" && y(U, "transform") === "none" && U !== document; )
          U = U.parentNode;
        U !== document.body && U !== document.documentElement ? (U === document && (U = Se()), n.top += U.scrollTop, n.left += U.scrollLeft) : U = Se(), xt = Ut(U);
      }
      k = p.cloneNode(!0), K(k, t.ghostClass, !1), K(k, t.fallbackClass, !0), K(k, t.dragClass, !0), y(k, "transition", ""), y(k, "transform", ""), y(k, "box-sizing", "border-box"), y(k, "margin", 0), y(k, "top", n.top), y(k, "left", n.left), y(k, "width", n.width), y(k, "height", n.height), y(k, "opacity", "0.8"), y(k, "position", rt ? "absolute" : "fixed"), y(k, "zIndex", "100000"), y(k, "pointerEvents", "none"), C.ghost = k, e.appendChild(k), y(k, "transform-origin", zt / parseInt(k.style.width) * 100 + "% " + jt / parseInt(k.style.height) * 100 + "%");
    }
  },
  _onDragStart: function(e, n) {
    let t = this, i = e.dataTransfer, o = t.options;
    if (V("dragStart", this, { evt: e }), C.eventCanceled) {
      this._onDrop();
      return;
    }
    V("setupClone", this), C.eventCanceled || ($ = on(p), $.removeAttribute("id"), $.draggable = !1, $.style["will-change"] = "", this._hideClone(), K($, this.options.chosenClass, !1), C.clone = $), t.cloneId = ht(function() {
      V("clone", t), !C.eventCanceled && (t.options.removeCloneOnHide || M.insertBefore($, p), t._hideClone(), z({
        sortable: t,
        name: "clone"
      }));
    }), !n && K(p, o.dragClass, !0), n ? (gt = !0, t._loopId = setInterval(t._emulateDragOver, 50)) : (E(document, "mouseup", t._onDrop), E(document, "touchend", t._onDrop), E(document, "touchcancel", t._onDrop), i && (i.effectAllowed = "move", o.setData && o.setData.call(t, i, p)), x(document, "drop", t), y(p, "transform", "translateZ(0)")), Oe = !0, t._dragStartId = ht(t._dragStarted.bind(t, n, e)), x(document, "selectstart", t), Ge = !0, window.getSelection().removeAllRanges(), dt && y(document.body, "user-select", "none");
  },
  // Returns true - if no further action is needed (either inserted or another condition)
  _onDragOver: function(e) {
    let n = this.el, t = e.target, i, o, a, r = this.options, s = r.group, l = C.active, c = ot === s, _ = r.sort, b = F || l, D, S = this, T = !1;
    if (Pt) return;
    function B(O, X) {
      V(O, S, {
        evt: e,
        isOwner: c,
        axis: D ? "vertical" : "horizontal",
        revert: a,
        dragRect: i,
        targetRect: o,
        canSort: _,
        fromSortable: b,
        target: t,
        completed: W,
        onMove(de, ue) {
          return st(M, n, p, i, de, R(de), e, ue);
        },
        changed: q,
        ...X
      });
    }
    function j() {
      B("dragOverAnimationCapture"), S.captureAnimationState(), S !== b && b.captureAnimationState();
    }
    function W(O) {
      return B("dragOverCompleted", { insertion: O }), O && (c ? l._hideClone() : l._showClone(S), S !== b && (K(p, F ? F.options.ghostClass : l.options.ghostClass, !1), K(p, r.ghostClass, !0)), F !== S && S !== C.active ? F = S : S === C.active && F && (F = null), b === S && (S._ignoreWhileAnimating = t), S.animateAll(function() {
        B("dragOverAnimationComplete"), S._ignoreWhileAnimating = null;
      }), S !== b && (b.animateAll(), b._ignoreWhileAnimating = null)), (t === p && !p.animated || t === n && !t.animated) && (Le = null), !r.dragoverBubble && !e.rootEl && t !== document && (p.parentNode[ie]._isOutsideThisEl(e.target), !O && Me(e)), !r.dragoverBubble && e.stopPropagation && e.stopPropagation(), T = !0;
    }
    function q() {
      Q = oe(p), Ce = oe(p, r.draggable), z({
        sortable: S,
        name: "change",
        toEl: n,
        newIndex: Q,
        newDraggableIndex: Ce,
        originalEvent: e
      });
    }
    if (e.preventDefault !== void 0 && e.cancelable && e.preventDefault(), t = ce(t, r.draggable, n, !0), B("dragOver"), C.eventCanceled) return T;
    if (p.contains(e.target) || t.animated && t.animatingX && t.animatingY || S._ignoreWhileAnimating === t)
      return W(!1);
    if (gt = !1, l && !r.disabled && (c ? _ || (a = P !== M) : F === this || (this.lastPutMode = ot.checkPull(this, l, p, e)) && s.checkPut(this, l, p, e))) {
      if (D = this._getDirection(e, t) === "vertical", i = R(p), B("dragOverValid"), C.eventCanceled) return T;
      if (a)
        return P = M, j(), this._hideClone(), B("revert"), C.eventCanceled || (We ? M.insertBefore(p, We) : M.appendChild(p)), W(!0);
      let O = At(n, r.draggable);
      if (!O || Bn(e, D, this) && !O.animated) {
        if (O === p)
          return W(!1);
        if (O && n === e.target && (t = O), t && (o = R(t)), st(M, n, p, i, t, o, e, !!t) !== !1)
          return j(), O && O.nextSibling ? n.insertBefore(p, O.nextSibling) : n.appendChild(p), P = n, q(), W(!0);
      } else if (O && An(e, D, this)) {
        let X = qe(n, 0, r, !0);
        if (X === p)
          return W(!1);
        if (t = X, o = R(t), st(M, n, p, i, t, o, e, !1) !== !1)
          return j(), n.insertBefore(p, X), P = n, q(), W(!0);
      } else if (t.parentNode === n) {
        o = R(t);
        let X = 0, de, ue = p.parentNode !== n, pe = !$n(p.animated && p.toRect || i, t.animated && t.toRect || o, D), ye = D ? "top" : "left", Z = Yt(t, "top", "top") || Yt(p, "top", "top"), Te = Z ? Z.scrollTop : void 0;
        Le !== t && (de = o[ye], Ve = !1, at = !pe && r.invertSwap || ue), X = Hn(
          e,
          t,
          o,
          D,
          pe ? 1 : r.swapThreshold,
          r.invertedSwapThreshold == null ? r.swapThreshold : r.invertedSwapThreshold,
          at,
          Le === t
        );
        let ae;
        if (X !== 0) {
          let he = oe(p);
          do
            he -= X, ae = P.children[he];
          while (ae && (y(ae, "display") === "none" || ae === k));
        }
        if (X === 0 || ae === t)
          return W(!1);
        Le = t, je = X;
        let fe = t.nextElementSibling, J = !1;
        J = X === 1;
        let ge = st(M, n, p, i, t, o, e, J);
        if (ge !== !1)
          return (ge === 1 || ge === -1) && (J = ge === 1), Pt = !0, setTimeout(On, 30), j(), J && !fe ? n.appendChild(p) : t.parentNode.insertBefore(p, J ? fe : t), Z && Tn(Z, 0, Te - Z.scrollTop), P = p.parentNode, de !== void 0 && !at && (ft = Math.abs(de - R(t)[ye])), q(), W(!0);
      }
      if (n.contains(p))
        return W(!1);
    }
    return !1;
  },
  _ignoreWhileAnimating: null,
  _offMoveEvents: function() {
    E(document, "mousemove", this._onTouchMove), E(document, "touchmove", this._onTouchMove), E(document, "pointermove", this._onTouchMove), E(document, "dragover", Me), E(document, "mousemove", Me), E(document, "touchmove", Me);
  },
  _offUpEvents: function() {
    let e = this.el.ownerDocument;
    E(e, "mouseup", this._onDrop), E(e, "touchend", this._onDrop), E(e, "pointerup", this._onDrop), E(e, "pointercancel", this._onDrop), E(e, "touchcancel", this._onDrop), E(document, "selectstart", this);
  },
  _onDrop: function(e) {
    let n = this.el, t = this.options;
    if (Q = oe(p), Ce = oe(p, t.draggable), V("drop", this, {
      evt: e
    }), P = p && p.parentNode, Q = oe(p), Ce = oe(p, t.draggable), C.eventCanceled) {
      this._nulling();
      return;
    }
    Oe = !1, at = !1, Ve = !1, clearInterval(this._loopId), clearTimeout(this._dragStartTimer), Lt(this.cloneId), Lt(this._dragStartId), this.nativeDraggable && (E(document, "drop", this), E(n, "dragstart", this._onDragStart)), this._offMoveEvents(), this._offUpEvents(), dt && y(document.body, "user-select", ""), y(p, "transform", ""), e && (Ge && (e.cancelable && e.preventDefault(), !t.dropBubble && e.stopPropagation()), k && k.parentNode && k.parentNode.removeChild(k), (M === P || F && F.lastPutMode !== "clone") && $ && $.parentNode && $.parentNode.removeChild($), p && (this.nativeDraggable && E(p, "dragend", this), It(p), p.style["will-change"] = "", Ge && !Oe && K(p, F ? F.options.ghostClass : this.options.ghostClass, !1), K(p, this.options.chosenClass, !1), z({
      sortable: this,
      name: "unchoose",
      toEl: P,
      newIndex: null,
      newDraggableIndex: null,
      originalEvent: e
    }), M !== P ? (Q >= 0 && (z({
      rootEl: P,
      name: "add",
      toEl: P,
      fromEl: M,
      originalEvent: e
    }), z({
      sortable: this,
      name: "remove",
      toEl: P,
      originalEvent: e
    }), z({
      rootEl: P,
      name: "sort",
      toEl: P,
      fromEl: M,
      originalEvent: e
    }), z({
      sortable: this,
      name: "sort",
      toEl: P,
      originalEvent: e
    })), F && F.save()) : Q !== Ae && Q >= 0 && (z({
      sortable: this,
      name: "update",
      toEl: P,
      originalEvent: e
    }), z({
      sortable: this,
      name: "sort",
      toEl: P,
      originalEvent: e
    })), C.active && ((Q == null || Q === -1) && (Q = Ae, Ce = ze), z({
      sortable: this,
      name: "end",
      toEl: P,
      originalEvent: e
    }), this.save()))), this._nulling();
  },
  _nulling: function() {
    V("nulling", this), M = p = P = k = We = $ = ut = be = Ie = re = Ge = Q = Ce = Ae = ze = Le = je = F = ot = C.dragged = C.ghost = C.clone = C.active = null, vt.forEach(function(e) {
      e.checked = !0;
    }), vt.length = Tt = Et = 0;
  },
  handleEvent: function(e) {
    switch (e.type) {
      case "drop":
      case "dragend":
        this._onDrop(e);
        break;
      case "dragenter":
      case "dragover":
        p && (this._onDragOver(e), Nn(e));
        break;
      case "selectstart":
        e.preventDefault();
        break;
    }
  },
  /**
   * Serializes the item into an array of string.
   * @returns {String[]}
   */
  toArray: function() {
    let e = [], n, t = this.el.children, i = 0, o = t.length, a = this.options;
    for (; i < o; i++)
      n = t[i], ce(n, a.draggable, this.el, !1) && e.push(n.getAttribute(a.dataIdAttr) || Xn(n));
    return e;
  },
  /**
   * Sorts the elements according to the array.
   * @param  {String[]}  order  order of the items
   */
  sort: function(e, n) {
    let t = {}, i = this.el;
    this.toArray().forEach(function(o, a) {
      let r = i.children[a];
      ce(r, this.options.draggable, i, !1) && (t[o] = r);
    }, this), n && this.captureAnimationState(), e.forEach(function(o) {
      t[o] && (i.removeChild(t[o]), i.appendChild(t[o]));
    }), n && this.animateAll();
  },
  /**
   * Save the current sorting
   */
  save: function() {
    let e = this.options.store;
    e && e.set && e.set(this);
  },
  /**
   * For each element in the set, get the first element that matches the selector by testing the element itself and traversing up through its ancestors in the DOM tree.
   * @param   {HTMLElement}  el
   * @param   {String}       [selector]  default: `options.draggable`
   * @returns {HTMLElement|null}
   */
  closest: function(e, n) {
    return ce(e, n || this.options.draggable, this.el, !1);
  },
  /**
   * Set/get option
   * @param   {string} name
   * @param   {*}      [value]
   * @returns {*}
   */
  option: function(e, n) {
    let t = this.options;
    if (n === void 0)
      return t[e];
    {
      let i = Je.modifyOption(this, e, n);
      typeof i < "u" ? t[e] = i : t[e] = n, e === "group" && ln(t);
    }
  },
  /**
   * Destroy
   */
  destroy: function() {
    V("destroy", this);
    let e = this.el;
    e[ie] = null, E(e, "mousedown", this._onTapStart), E(e, "touchstart", this._onTapStart), E(e, "pointerdown", this._onTapStart), this.nativeDraggable && (E(e, "dragover", this), E(e, "dragenter", this)), Array.prototype.forEach.call(e.querySelectorAll("[draggable]"), function(n) {
      n.removeAttribute("draggable");
    }), this._onDrop(), this._disableDelayedDragEvents(), mt.splice(mt.indexOf(this.el), 1), this.el = e = null;
  },
  _hideClone: function() {
    if (!be) {
      if (V("hideClone", this), C.eventCanceled) return;
      y($, "display", "none"), this.options.removeCloneOnHide && $.parentNode && $.parentNode.removeChild($), be = !0;
    }
  },
  _showClone: function(e) {
    if (e.lastPutMode !== "clone") {
      this._hideClone();
      return;
    }
    if (be) {
      if (V("showClone", this), C.eventCanceled) return;
      p.parentNode == M && !this.options.group.revertClone ? M.insertBefore($, p) : We ? M.insertBefore($, We) : M.appendChild($), this.options.group.revertClone && this.animate(p, $), y($, "display", ""), be = !1;
    }
  }
};
function Nn(e) {
  e.dataTransfer && (e.dataTransfer.dropEffect = "move"), e.cancelable && e.preventDefault();
}
function st(e, n, t, i, o, a, r, s) {
  let l, c = e[ie], _ = c.options.onMove, b;
  return window.CustomEvent && !De && !_t ? l = new CustomEvent("move", {
    bubbles: !0,
    cancelable: !0
  }) : (l = document.createEvent("Event"), l.initEvent("move", !0, !0)), l.to = n, l.from = e, l.dragged = t, l.draggedRect = i, l.related = o || n, l.relatedRect = a || R(n), l.willInsertAfter = s, l.originalEvent = r, e.dispatchEvent(l), _ && (b = _.call(c, l, r)), b;
}
function It(e) {
  e.draggable = !1;
}
function On() {
  Pt = !1;
}
function An(e, n, t) {
  let i = R(qe(t.el, 0, t.options, !0));
  const o = an(t.el, t.options, k), a = 10;
  return n ? e.clientX < o.left - a || e.clientY < i.top && e.clientX < i.right : e.clientY < o.top - a || e.clientY < i.bottom && e.clientX < i.left;
}
function Bn(e, n, t) {
  const i = R(At(t.el, t.options.draggable)), o = an(t.el, t.options, k), a = 10;
  return n ? e.clientX > o.right + a || e.clientY > i.bottom && e.clientX > i.left : e.clientY > o.bottom + a || e.clientX > i.right && e.clientY > i.top;
}
function Hn(e, n, t, i, o, a, r, s) {
  let l = i ? e.clientY : e.clientX, c = i ? t.height : t.width, _ = i ? t.top : t.left, b = i ? t.bottom : t.right, D = !1;
  if (!r) {
    if (s && ft < c * o) {
      if (!Ve && (je === 1 ? l > _ + c * a / 2 : l < b - c * a / 2) && (Ve = !0), Ve)
        D = !0;
      else if (je === 1 ? l < _ + ft : l > b - ft)
        return -je;
    } else if (l > _ + c * (1 - o) / 2 && l < b - c * (1 - o) / 2)
      return Rn(n);
  }
  return D = D || r, D && (l < _ + c * a / 2 || l > b - c * a / 2) ? l > _ + c / 2 ? 1 : -1 : 0;
}
function Rn(e) {
  return oe(p) < oe(e) ? 1 : -1;
}
function Xn(e) {
  let n = e.tagName + e.className + e.src + e.href + e.textContent, t = n.length, i = 0;
  for (; t--; )
    i += n.charCodeAt(t);
  return i.toString(36);
}
function Fn(e) {
  vt.length = 0;
  let n = e.getElementsByTagName("input"), t = n.length;
  for (; t--; ) {
    let i = n[t];
    i.checked && vt.push(i);
  }
}
function ht(e) {
  return setTimeout(e, 0);
}
function Lt(e) {
  return clearTimeout(e);
}
wt && x(document, "touchmove", function(e) {
  (C.active || Oe) && e.cancelable && e.preventDefault();
});
C.utils = {
  on: x,
  off: E,
  css: y,
  find: nn,
  is: function(e, n) {
    return !!ce(e, n, e, !1);
  },
  extend: Sn,
  throttle: Dn,
  closest: ce,
  toggleClass: K,
  clone: on,
  index: oe,
  nextTick: ht,
  cancelNextTick: Lt,
  detectDirection: sn,
  getChild: qe,
  expando: ie
};
C.get = function(e) {
  return e[ie];
};
C.mount = function(...e) {
  e[0].constructor === Array && (e = e[0]), e.forEach((n) => {
    if (!n.prototype || !n.prototype.constructor)
      throw `Sortable: Mounted plugin must be a constructor function, not ${{}.toString.call(n)}`;
    n.utils && (C.utils = { ...C.utils, ...n.utils }), Je.mount(n);
  });
};
C.create = function(e, n) {
  return new C(e, n);
};
C.version = "1.15.6";
const Yn = { class: "headWrapper" }, Un = { class: "skillname" }, Gn = ["onClick"], zn = ["onClick"], jn = ["onClick"], Vn = ["innerHTML"], qn = { class: "derivationBox lineBox" }, Zn = {
  key: 0,
  class: "lineItem lineEmpty"
}, Jn = ["onClick"], Kn = {
  key: 0,
  class: "lineIndex"
}, Qn = ["innerHTML"], ei = {
  key: 2,
  class: "lineText lineEmptyText"
}, ti = {
  key: 0,
  class: "derivationBox"
}, ni = ["onClick"], ii = ["onPointerdown"], oi = ["onPointerdown"], ai = { class: "derivationWindowTitle" }, ri = ["onClick"], si = { class: "headWrapper" }, li = { class: "dskillname" }, ci = ["onClick"], di = ["onClick"], ui = ["onClick"], fi = ["innerHTML"], hi = { class: "derivationLineBox" }, pi = {
  key: 0,
  class: "lineItem lineEmpty"
}, gi = ["onClick"], mi = {
  key: 0,
  class: "lineIndex"
}, vi = ["innerHTML"], _i = {
  key: 2,
  class: "lineText lineEmptyText"
}, wi = {
  key: 1,
  class: "derivationBox derivationCardBox"
}, yi = ["onClick"], ki = ["onPointerdown"], Ci = ["onPointerdown"], bi = { class: "derivationWindowTitle" }, Si = ["onClick"], Di = { class: "cardText" }, Ti = { class: "cardName" }, Ei = ["innerHTML"];
let Ne = null;
const xi = () => {
  if (Ne) return Ne;
  Ne = /* @__PURE__ */ new Map();
  for (const e in ee.card) {
    const n = ee.card[e]?.skills;
    if (Array.isArray(n))
      for (const t of n)
        Ne.has(t) || Ne.set(t, e);
  }
  return Ne;
}, Ii = {
  __name: "SkillPanel",
  props: { name: { type: String, required: !0 } },
  setup(e) {
    const n = e, t = Cn(), i = H(null);
    let o = null;
    const a = H([]), r = H(null);
    let s = null;
    const l = /* @__PURE__ */ new Map(), c = (h, u) => {
      u ? l.set(h, u) : l.delete(h);
    }, _ = 380, b = 12, D = 8, S = 120, T = 48, B = 100;
    let j = 0, W = null;
    const q = () => ({ open: !1, left: 0, top: 0, z: 0 }), O = (h) => {
      const u = ee.skill[h];
      if (typeof u?.frequent == "boolean")
        return ee.config.autoskilllist.includes(h) ? !1 : u.frequent;
    }, X = (h) => {
      let u = se.skillInfoTranslation(h, void 0, !1);
      return ee.translate[`${h}_append`] && (u += `<br>${se.translation(`${h}_append`)}`), u;
    }, de = (h) => {
      if (ee.skill[h]?.equipSkill) {
        const u = xi().get(h);
        return u ? { type: "card", id: u } : { type: "skill", id: h };
      }
      return ee.card[h] ? { type: "card", id: h } : { type: "skill", id: h };
    }, ue = (h) => {
      const u = window.whichWaySave?.hasChar?.(n.name) === !0 ? te.getCurentSkin(n.name) : n.name, f = { name: n.name, skin: { name: u }, tempname: [u] };
      try {
        return se.Audio.skill({ skill: h, player: f }).audioList.map((g, I) => ({
          index: I,
          file: g.file,
          text: typeof g.text == "string" && g.text.length > 0 ? g.text : ""
        }));
      } catch (w) {
        return console.warn(`[whichWayCharacterCard] 读取技能 ${h} 的台词失败：`, w), [];
      }
    }, pe = () => {
      const h = se.character(n.name)?.skills || [], u = [];
      for (const f of h) {
        const w = O(f), g = {
          id: f,
          label: se.translation(f),
          frequent: w,
          auto: w,
          info: X(f),
          derivations: [],
          cards: [],
          audioEntries: ue(f),
          //台词界面默认收起，由 head 上的台词按钮开合
          showLines: !1,
          //衍生区默认展开，点标题折叠（内嵌展示用）
          foldDerivations: !1,
          foldCards: !1,
          //浮窗展示用：衍生技能 / 衍生卡牌各一个窗口状态
          windows: {
            skill: q(),
            card: q()
          }
        }, I = ee.skill[f]?.derivation, Ee = Array.isArray(I) ? I : I ? [I] : [];
        for (const ke of Ee) {
          const xe = de(ke);
          if (xe.type === "card") {
            g.cards.push({ id: xe.id, label: se.translation(xe.id), info: X(xe.id) });
            continue;
          }
          const me = O(ke);
          g.derivations.push({
            id: ke,
            label: se.translation(ke),
            frequent: me,
            auto: me,
            info: X(ke),
            //附属技能有自己的 audio（如 reed2 的 newminghuomrfz: ["3星结束行动","任命队长"]），
            //台词与试听必须各自独立，不能借用父技能的
            audioEntries: ue(ke),
            //每个附属技能的台词区单独开合，默认收起
            showLines: !1
          });
        }
        u.push(g);
      }
      return u;
    }, ye = () => {
      for (const h of a.value)
        for (const u of h.cards) {
          const f = l.get(`${h.id}|${u.id}`);
          if (!f || f.hasChildNodes()) continue;
          const w = Wt.createCard(u.id);
          $t.create.buttons([w], "card", f, !0), w.remove();
        }
    };
    function Z(h, u) {
      return t === "window" ? !h.windows[u].open : u === "skill" ? h.foldDerivations : h.foldCards;
    }
    function Te(h, u, f) {
      if (t === "window") {
        ae(h, u, f.currentTarget);
        return;
      }
      u === "skill" ? h.foldDerivations = !h.foldDerivations : h.foldCards = !h.foldCards;
    }
    function ae(h, u, f) {
      const w = h.windows[u];
      if (w.open) {
        w.open = !1;
        return;
      }
      const g = f?.getBoundingClientRect?.();
      g && (w.left = Math.max(D, Math.min(g.left - _ - b, window.innerWidth - _ - D)), w.top = Math.max(D, Math.min(g.top, window.innerHeight - T))), w.open = !0, J(h, u);
    }
    function fe(h, u) {
      h.windows[u].open = !1;
    }
    function J(h, u) {
      const f = h.windows[u];
      f.open && (f.z = B + ++j);
    }
    function ge(h, u) {
      if (t !== "window") return null;
      const f = h.windows[u];
      return { left: `${f.left}px`, top: `${f.top}px`, zIndex: String(f.z) };
    }
    function he(h, u, f) {
      if (h.button !== 0) return;
      const w = u.windows[f];
      if (!w.open || h.target?.closest?.(".derivationWindowClose")) return;
      h.preventDefault(), h.stopPropagation(), J(u, f);
      const g = h.clientX, I = h.clientY, Ee = w.left, ke = w.top, xe = (Bt) => {
        w.left = Math.max(S - _, Math.min(Ee + (Bt.clientX - g), window.innerWidth - S)), w.top = Math.max(0, Math.min(ke + (Bt.clientY - I), window.innerHeight - T));
      }, me = () => {
        window.removeEventListener("pointermove", xe), window.removeEventListener("pointerup", me), window.removeEventListener("pointercancel", me), W === me && (W = null);
      };
      W?.(), W = me, window.addEventListener("pointermove", xe), window.addEventListener("pointerup", me), window.addEventListener("pointercancel", me);
    }
    function yt() {
      W?.(), W = null;
      for (const h of a.value)
        h.windows && (h.windows.skill.open = !1, h.windows.card.open = !1);
    }
    function Ke(h) {
      h.showLines = !h.showLines;
    }
    function Qe(h, u) {
      const f = r.value;
      if (f && f.skill === h && f.line === u) {
        le.stopPreviewAudio();
        return;
      }
      le.playSkillLineAudio(h, n.name, u, kt());
    }
    function kt() {
      const h = window.whichWaySave?.hasChar?.(n.name) === !0 ? te.getCurentSkin(n.name) : n.name;
      return { name: n.name, skin: { name: h }, tempname: [h] };
    }
    function et(h) {
      if (Xe(h)) {
        le.stopPreviewAudio();
        return;
      }
      le.playSkillAudio(h, n.name);
    }
    function Xe(h) {
      return r.value?.skill === h;
    }
    function $e(h, u) {
      const f = r.value;
      return f?.skill === h && f?.line === u;
    }
    function tt(h) {
      h.auto = !h.auto, h.auto ? ee.config.autoskilllist.remove(h.id) : ee.config.autoskilllist.add(h.id), Wt.saveConfig("autoskilllist", ee.config.autoskilllist);
    }
    return Nt(async () => {
      a.value = pe(), await Zt(), ye(), o = new C(i.value, {
        draggable: ".skillWrapper",
        animation: 150,
        handle: ".dragHandle"
      }), s = le.onPreviewChange(() => {
        const h = le.getPreviewTarget();
        r.value = h && h.name === n.name ? h : null;
      });
    }), fn(() => {
      yt(), o?.destroy?.(), o = null, l.clear(), s?.(), s = null, le.stopPreviewAudio();
    }), (h, u) => (m(), v("div", {
      ref_key: "listEl",
      ref: i,
      class: "skillList"
    }, [
      (m(!0), v(G, null, ne(a.value, (f, w) => (m(), v("div", {
        key: w,
        class: "skillWrapper"
      }, [
        d("div", Yn, [
          u[0] || (u[0] = d("div", { class: "dragHandle" }, "≡", -1)),
          d("div", Un, L(f.label), 1),
          d("div", {
            class: N(["audioBtn", { audioBtnPlaying: Xe(f.id) }]),
            onClick: (g) => et(f.id)
          }, null, 10, Gn),
          d("div", {
            class: N(["lineBtn", { lineBtnOpened: f.showLines }]),
            onClick: (g) => Ke(f)
          }, null, 10, zn),
          f.frequent !== void 0 ? (m(), v("div", {
            key: 0,
            class: N(["autoSkill", f.auto ? "autoSkillOpened" : "autoSkillClosed"]),
            onClick: (g) => tt(f)
          }, " 自动发动 ", 10, jn)) : Y("", !0)
        ]),
        d("div", {
          class: "skillInfo",
          innerHTML: f.info
        }, null, 8, Vn),
        nt(d("div", qn, [
          f.audioEntries.length ? Y("", !0) : (m(), v("div", Zn, "无台词")),
          (m(!0), v(G, null, ne(f.audioEntries, (g) => (m(), v("div", {
            key: g.index,
            class: "lineItem"
          }, [
            d("div", {
              class: N(["linePlayBtn", { linePlayBtnPlaying: $e(f.id, g.index) }]),
              onClick: (I) => Qe(f.id, g.index)
            }, null, 10, Jn),
            f.audioEntries.length > 1 ? (m(), v("span", Kn, L(g.index + 1) + ".", 1)) : Y("", !0),
            g.text ? (m(), v("span", {
              key: 1,
              class: "lineText",
              innerHTML: g.text
            }, null, 8, Qn)) : (m(), v("span", ei, "无台词"))
          ]))), 128))
        ], 512), [
          [it, f.showLines]
        ]),
        f.derivations.length ? (m(), v("div", ti, [
          d("div", {
            class: N(["derivationTitle", { derivationTitleFolded: Z(f, "skill") }]),
            onClick: (g) => Te(f, "skill", g)
          }, " 衍生技能 ", 10, ni),
          nt(d("div", {
            class: N(["derivationBody", { derivationWindow: Fe(t) === "window" }]),
            style: _e(ge(f, "skill")),
            onPointerdown: (g) => J(f, "skill")
          }, [
            Fe(t) === "window" ? (m(), v("div", {
              key: 0,
              class: "derivationWindowBar",
              onPointerdown: (g) => he(g, f, "skill")
            }, [
              d("span", ai, L(f.label) + " · 衍生技能", 1),
              d("span", {
                class: "derivationWindowClose",
                title: "关闭",
                onClick: Ht((g) => fe(f, "skill"), ["stop"])
              }, "×", 8, ri)
            ], 40, oi)) : Y("", !0),
            (m(!0), v(G, null, ne(f.derivations, (g) => (m(), v("div", {
              key: g.id,
              class: "derivationItem"
            }, [
              d("div", si, [
                d("div", li, L(g.label), 1),
                d("div", {
                  class: N(["audioBtn", { audioBtnPlaying: Xe(g.id) }]),
                  onClick: (I) => et(g.id)
                }, null, 10, ci),
                d("div", {
                  class: N(["lineBtn lineBtnSmall", { lineBtnOpened: g.showLines }]),
                  onClick: (I) => Ke(g)
                }, null, 10, di),
                g.frequent !== void 0 ? (m(), v("div", {
                  key: 0,
                  class: N(["autoSkill", g.auto ? "autoSkillOpened" : "autoSkillClosed"]),
                  onClick: (I) => tt(g)
                }, " 自动发动 ", 10, ui)) : Y("", !0)
              ]),
              d("div", {
                class: "derivationInfo",
                innerHTML: g.info
              }, null, 8, fi),
              nt(d("div", hi, [
                g.audioEntries.length ? Y("", !0) : (m(), v("div", pi, "无台词")),
                (m(!0), v(G, null, ne(g.audioEntries, (I) => (m(), v("div", {
                  key: I.index,
                  class: "lineItem"
                }, [
                  d("div", {
                    class: N(["linePlayBtn", { linePlayBtnPlaying: $e(g.id, I.index) }]),
                    onClick: (Ee) => Qe(g.id, I.index)
                  }, null, 10, gi),
                  g.audioEntries.length > 1 ? (m(), v("span", mi, L(I.index + 1) + ".", 1)) : Y("", !0),
                  I.text ? (m(), v("span", {
                    key: 1,
                    class: "lineText",
                    innerHTML: I.text
                  }, null, 8, vi)) : (m(), v("span", _i, "无台词"))
                ]))), 128))
              ], 512), [
                [it, g.showLines]
              ])
            ]))), 128))
          ], 46, ii), [
            [it, !Z(f, "skill")]
          ])
        ])) : Y("", !0),
        f.cards.length ? (m(), v("div", wi, [
          d("div", {
            class: N(["derivationTitle", { derivationTitleFolded: Z(f, "card") }]),
            onClick: (g) => Te(f, "card", g)
          }, " 衍生卡牌 ", 10, yi),
          nt(d("div", {
            class: N(["derivationBody", { derivationWindow: Fe(t) === "window", derivationWindowCard: Fe(t) === "window" }]),
            style: _e(ge(f, "card")),
            onPointerdown: (g) => J(f, "card")
          }, [
            Fe(t) === "window" ? (m(), v("div", {
              key: 0,
              class: "derivationWindowBar",
              onPointerdown: (g) => he(g, f, "card")
            }, [
              d("span", bi, L(f.label) + " · 衍生卡牌", 1),
              d("span", {
                class: "derivationWindowClose",
                title: "关闭",
                onClick: Ht((g) => fe(f, "card"), ["stop"])
              }, "×", 8, Si)
            ], 40, Ci)) : Y("", !0),
            (m(!0), v(G, null, ne(f.cards, (g) => (m(), v("div", {
              key: g.id,
              class: "derivationCardItem"
            }, [
              d("div", {
                class: "derivationCards buttons",
                ref_for: !0,
                ref: (I) => c(f.id + "|" + g.id, I)
              }, null, 512),
              d("div", Di, [
                d("div", Ti, L(g.label), 1),
                d("div", {
                  class: "derivationInfo",
                  innerHTML: g.info
                }, null, 8, Ei)
              ])
            ]))), 128))
          ], 46, ki), [
            [it, !Z(f, "card")]
          ])
        ])) : Y("", !0)
      ]))), 128))
    ], 512));
  }
}, Mi = /* @__PURE__ */ Re(Ii, [["__scopeId", "data-v-e708de11"]]), Wi = { class: "skinList" }, $i = ["onClick"], Pi = { class: "skinAvatorWrapper" }, Li = { class: "skinTextWrapper" }, Ni = { class: "skinText" }, Oi = {
  key: 0,
  class: "skinSelectedSJZX"
}, Ai = {
  __name: "SkinPanel",
  props: { name: { type: String, required: !0 } },
  emits: ["skinChange"],
  setup(e, { emit: n }) {
    const t = e, i = n, o = A(() => {
      const s = te.getCharacterSkin(t.name) || {};
      return Object.keys(s).map((l) => ({ name: l, path: s[l] }));
    }), a = H(te.getCurentSkin(t.name));
    function r(s) {
      s.name !== a.value && te.setCharacterSkin(t.name, s.name) && (a.value = s.name, i("skinChange", { skinName: s.name, path: s.path }));
    }
    return (s, l) => (m(), v("div", Wi, [
      (m(!0), v(G, null, ne(o.value, (c) => (m(), v("div", {
        key: c.name,
        class: N(["skinListWrapper", { skinListSelectedWrapper: c.name === a.value }]),
        onClick: (_) => r(c)
      }, [
        d("div", Pi, [
          d("div", {
            class: "imageSkin",
            style: _e({ backgroundImage: `url('${c.path}')` })
          }, null, 4)
        ]),
        d("div", Li, [
          d("div", Ni, L(c.name), 1)
        ]),
        c.name === a.value ? (m(), v("div", Oi)) : Y("", !0)
      ], 10, $i))), 128))
    ]));
  }
}, Bi = /* @__PURE__ */ Re(Ai, [["__scopeId", "data-v-7d4d9e46"]]), Hi = { class: "moduleList" }, Ri = ["onClick"], Xi = { class: "modulesTitle" }, Fi = { class: "modulesInfoWrapper" }, Yi = { class: "modulesInfo" }, Ui = ["innerHTML"], Gi = ["innerHTML"], zi = {
  key: 1,
  class: "modulesSelectedSJZX"
}, ji = {
  __name: "ModulePanel",
  props: { name: { type: String, required: !0 } },
  setup(e) {
    const n = e, t = H(0), i = A(() => {
      t.value;
      const s = ct.getCharModules(n.name, !1) || {};
      return Object.keys(s).map((l) => {
        const c = s[l];
        return {
          id: l,
          name: c.name,
          url: c.url,
          intro: (Array.isArray(c.intro) ? c.intro : [c.intro]).filter(Boolean),
          effectIntro: r(c.effect?.intro)
        };
      });
    }), o = A(() => (t.value, ct.getCharModules(n.name)?.id));
    function a(s) {
      s !== o.value && (ct.setCharModules(n.name, s), t.value++, Jt.showToast("[驶舰之向] 更换模组后部分效果可能需要重启才能生效"));
    }
    function r(s) {
      return s ? (Array.isArray(s) ? s : [s]).map((c) => typeof c == "function" ? c() : c).join("<br>") : "";
    }
    return (s, l) => (m(), v("div", Hi, [
      (m(!0), v(G, null, ne(i.value, (c) => (m(), v("div", {
        key: c.id,
        class: N(["charModulesWrapper", { modulesSelectedWrapper: c.id === o.value }]),
        onClick: (_) => a(c.id)
      }, [
        d("div", Xi, L(c.name), 1),
        d("div", Fi, [
          d("div", {
            class: "modulesImage",
            style: _e({ backgroundImage: `url('${c.url}')` })
          }, null, 4),
          d("div", Yi, [
            (m(!0), v(G, null, ne(c.intro, (_, b) => (m(), v("div", {
              key: b,
              class: "infoText",
              innerHTML: _
            }, null, 8, Ui))), 128))
          ])
        ]),
        c.effectIntro ? (m(), v(G, { key: 0 }, [
          l[0] || (l[0] = d("div", { class: "modulesEffectTitle" }, "模组效果", -1)),
          d("div", {
            class: "modulesEffectInfo",
            innerHTML: c.effectIntro
          }, null, 8, Gi)
        ], 64)) : Y("", !0),
        c.id === o.value ? (m(), v("div", zi)) : Y("", !0)
      ], 10, Ri))), 128))
    ]));
  }
}, Vi = /* @__PURE__ */ Re(ji, [["__scopeId", "data-v-e86d65dc"]]), qi = { class: "charInfoWrapper" }, Zi = ["innerHTML"], Ji = {
  __name: "ResumePanel",
  props: { name: { type: String, required: !0 } },
  setup(e) {
    const n = e, t = A(() => se.characterIntro(n.name) || "");
    return (i, o) => (m(), v("div", qi, [
      o[0] || (o[0] = d("div", { class: "charTitle" }, "干员档案", -1)),
      d("div", {
        class: "charInfo",
        innerHTML: t.value
      }, null, 8, Zi)
    ]));
  }
}, Ki = /* @__PURE__ */ Re(Ji, [["__scopeId", "data-v-489a3cf2"]]), un = "characterCardBackgroundSource", Qi = {
  featured: "精选",
  all: "全部"
};
function eo() {
  return Be.config(un) === "all" ? "all" : "featured";
}
const to = { class: "backgroundPanel" }, no = {
  key: 0,
  class: "backgroundLoading"
}, io = {
  key: 1,
  class: "backgroundLoading"
}, oo = { class: "backgroundList" }, ao = ["onClick"], ro = ["src"], so = { class: "backgroundText" };
let Mt = null;
const lo = {
  __name: "BackgroundPanel",
  props: {
    /** 当前选中的背景值（`<scheme>:<相对路径>`） */
    value: { type: String, default: "" }
  },
  emits: ["select"],
  setup(e, { emit: n }) {
    const t = n, i = H([]), o = H(!0), a = { dir: "dybg:", prefix: "dybg:" }, r = {
      featured: [a],
      all: [a, { dir: "ui:background/", prefix: "ui:background/" }, { dir: "bg:", prefix: "bg:" }]
    };
    return Nt(async () => {
      const s = eo();
      if (Mt?.mode === s) {
        i.value = Mt.list, o.value = !1;
        return;
      }
      try {
        const l = _n.getBackgroundData?.() || {}, c = [];
        for (const { dir: _, prefix: b } of r[s]) {
          const S = ((await ve.getFileTree(_, 0))?.files || []).slice().sort((T, B) => T.name.localeCompare(B.name));
          for (const T of S) {
            const B = b + T.name, j = T.name.replace(/\.[^.]+$/, "");
            c.push({ value: B, url: ve.compilePath(B), label: l[j] || j });
          }
        }
        Mt = { mode: s, list: c }, i.value = c;
      } catch (l) {
        console.warn("[WhichWay] 读取武将卡背景列表失败：", l);
      } finally {
        o.value = !1;
      }
    }), (s, l) => (m(), v("div", to, [
      l[0] || (l[0] = d("div", { class: "backgroundHint" }, "点击选择武将卡背景", -1)),
      o.value ? (m(), v("div", no, "正在读取背景列表…")) : i.value.length ? Y("", !0) : (m(), v("div", io, "没有找到可用的背景图片")),
      d("div", oo, [
        (m(!0), v(G, null, ne(i.value, (c) => (m(), v("div", {
          key: c.value,
          class: N(["backgroundItem", { backgroundSelected: c.value === e.value }]),
          onClick: (_) => t("select", c.value)
        }, [
          d("img", {
            class: "backgroundPreview",
            src: c.url,
            loading: "lazy",
            decoding: "async",
            fetchpriority: "low",
            alt: ""
          }, null, 8, ro),
          d("div", so, L(c.label), 1)
        ], 10, ao))), 128))
      ])
    ]));
  }
}, co = /* @__PURE__ */ Re(lo, [["__scopeId", "data-v-d493a85a"]]), uo = { class: "camplogo-wrapper" }, fo = {
  key: 0,
  class: "group-text"
}, ho = { class: "topMenu-wrapper" }, po = { class: "imageBox" }, go = ["src"], mo = ["onClick"], vo = { class: "btn-enSJZX" }, _o = { class: "btn-cnSJZX" }, wo = { class: "btnImage-wrapper" }, yo = ["src"], ko = { class: "skinnameAudio-wrapper" }, Co = { class: "skinnameWrapper" }, bo = { class: "titleWrapper" }, So = { class: "imageWrapper" }, Do = ["src"], To = { class: "textWrapper" }, Eo = { class: "designerWrapper" }, xo = { class: "titleWrapper" }, Io = { class: "imageWrapper" }, Mo = ["src"], Wo = { class: "textWrapper" }, $o = { class: "audioTitleWrapper" }, Po = { class: "imageWrapper" }, Lo = ["src"], No = { class: "textWrapper" }, Oo = ["src"], Ao = { class: "content" }, Bo = ["onClick"], Ho = { class: "selectTextSJZX" }, Ro = { class: "charName-wrapper" }, Xo = { class: "charNameTitleWrapper" }, Fo = ["innerHTML"], Yo = { class: "charNameTextWrapper" }, Uo = ["innerHTML"], Go = { class: "hpWrapper" }, zo = { class: "hpNumWrapper" }, jo = { class: "hpNumText" }, Vo = {
  key: 0,
  class: "hpNumWrapper"
}, qo = { class: "hpNumText" }, Zo = {
  key: 0,
  class: "charDycWrapper"
}, Jo = { class: "buttonText" }, Ko = { class: "displayArenaSJZX" }, Qo = {
  key: 2,
  class: "UseLLMTips-wrapper"
}, ea = { class: "LLM-wrapper" }, ta = { class: "LLM-Icon" }, na = ["src"], ia = { class: "LLM-Text" }, lt = "ui:background/default.png", oa = {
  __name: "CharacterCard",
  props: {
    /** 武将名（char id） */
    name: { type: String, required: !0 },
    /** 关闭回调：由 WhichWayCharacterCard 卸载应用并复原 */
    onClose: { type: Function, default: null }
  },
  setup(e) {
    const n = e, t = H(Be.config("characterCardBackground") || lt), i = H(t.value), o = H(!1), a = A(() => ve.compilePath(i.value)), r = A(() => ({ backgroundImage: `url("${o.value ? ve.compilePath(lt) : a.value}")` })), s = H("skill"), l = (u) => ve.compilePath(`ui:${u}`), c = (u) => ve.compilePath(`logo:${u}`), _ = A(() => {
      const u = pn(n.name), f = se.character(n.name), w = f?.whichWay?.arknight?.camp, g = gn(f?.group, Be.getCharExtConfig(n.name)?.reallyGroup, w), I = w || g?.logo || g?.reallyGroup, Ee = g?.filter ?? !!I;
      return I ? { useFilter: Ee, logoUrl: `${ve.extDir}image/camplogo/arknight/${I}.png`, text: "" } : u ? { useFilter: Ee, logoUrl: `${ve.extDir}image/camplogo/noname/name_${u}.png`, text: "" } : { useFilter: !1, logoUrl: "", text: ee.translate[f?.group] || "" };
    }), b = A(() => ee.characterTitle[n.name] || ""), D = A(() => se.translation(n.name)), S = A(() => {
      const { maxHp: u = 0, hp: f = 0, hujia: w = 0 } = se.character(n.name) || {};
      return { maxHp: u, hp: f, hujia: w };
    }), T = A(() => {
      const u = [
        { key: "resume", en: "QUIT", cn: "简介", image: "resume.png" },
        { key: "skill", en: "SKILL", cn: "技能", image: "skill.png" },
        { key: "skin", en: "SKIN", cn: "皮肤", image: "skin.png" }
      ];
      return ct.getCharModules(n.name, !1) && u.push({ key: "mode", en: "MODE", cn: "模组", image: "mode.png" }), u.push({ key: "background", en: "BG", cn: "背景", image: "back_switch.png" }), u;
    }), B = H(te.getCurentSkin(n.name)), j = A(() => mn(n.name).join("、")), W = H(null), q = H(null), O = H(te.getCurrentSkinPath(n.name)), X = A(() => {
      const u = O.value;
      return { backgroundImage: u.startsWith("url") ? u : `url("${u}")` };
    }), de = A(() => window.whichWaySave.hasChar(n.name) && !Rt.isArknght(n.name)), ue = H(!1), pe = H(!1);
    function ye() {
      const u = te.getCurentSkin(n.name);
      ue.value = !!Ue.getSkinData(n.name, u), pe.value = Ue.isEnabledSkin(n.name, u);
    }
    const Z = A(() => ue.value && pe.value && Ue.needEnable()), Te = A(() => Z.value ? q.value : W.value);
    async function ae() {
      await Zt(), Te.value && await Ue.updateDyc(n.name, Te.value);
    }
    const fe = H(le.getCharacterLang(n.name)), J = A(() => le.getCharacterAvailableLang(n.name) || []), ge = A(() => le.getCharacterLang(n.name, !0)), he = H(!0), yt = (u) => Rt.getVoiceLangTranslation(u);
    async function Ke(u) {
      if (u !== fe.value) {
        if (!window.whichWaySave.hasChar(n.name)) {
          Jt.showToast("[驶舰之向] 请勿修改非驶舰之向的武将配音！");
          return;
        }
        await le.setCustomAudio(n.name, u), fe.value = u;
      }
    }
    async function Qe({ skinName: u, path: f }) {
      B.value = u, O.value = te.getCurrentSkinPath(n.name), ye(), await ae(), te.refreshSkin();
    }
    function kt(u) {
      if (u === t.value) return;
      t.value = u, o.value = !1, Be.saveConfig("characterCardBackground", u);
      const f = new Image();
      f.decoding = "async", f.src = ve.compilePath(u);
      const w = () => {
        t.value === u && (i.value = u);
      };
      f.decode().then(w, w);
    }
    async function et() {
      const u = te.getCurentSkin(n.name);
      await Ue.toggleDycSkin(n.name, u), ye(), await ae(), te.refreshSkin();
    }
    function Xe() {
      typeof n.onClose == "function" && n.onClose();
    }
    Nt(async () => {
      if (i.value !== lt) {
        const u = new Image();
        u.onerror = () => {
          i.value !== lt && (o.value = !0);
        }, u.src = a.value;
      }
      ye(), await ae();
    });
    const $e = A(() => vn(n.name)), tt = A(() => $e.value ?? "占位符"), h = A(() => {
      const u = $e.value?.split("-")[0];
      return c((u || "deepseek") + ".png");
    });
    return (u, f) => (m(), v("div", {
      class: "container-CC-SJZX",
      style: _e(r.value)
    }, [
      d("div", uo, [
        d("div", {
          class: N(["img-def", { arknightCamp: _.value.useFilter }]),
          style: _e(_.value.logoUrl ? { backgroundImage: `url('${_.value.logoUrl}')` } : null)
        }, [
          !_.value.logoUrl && _.value.text ? (m(), v("div", fo, L(_.value.text), 1)) : Y("", !0)
        ], 6)
      ]),
      d("div", ho, [
        d("div", {
          class: "btn-back",
          onClick: Xe
        }, [
          d("div", po, [
            d("img", {
              src: l("back.png"),
              alt: ""
            }, null, 8, go)
          ])
        ]),
        (m(!0), v(G, null, ne(T.value, (w) => (m(), v("div", {
          key: w.key,
          class: N(["btn-background", { "btn-selected-SJZX": s.value === w.key }]),
          onClick: (g) => s.value = w.key
        }, [
          d("div", vo, L(w.en), 1),
          d("div", _o, L(w.cn), 1),
          d("div", wo, [
            d("img", {
              class: "btn-img",
              src: l(w.image),
              alt: ""
            }, null, 8, yo)
          ])
        ], 10, mo))), 128))
      ]),
      d("div", ko, [
        d("div", Co, [
          d("div", bo, [
            d("div", So, [
              d("img", {
                src: l("painter.png"),
                alt: ""
              }, null, 8, Do)
            ]),
            d("div", To, L(B.value), 1)
          ])
        ]),
        d("div", Eo, [
          d("div", xo, [
            d("div", Io, [
              d("img", {
                class: "imageLimit",
                src: l("designer.png"),
                alt: ""
              }, null, 8, Mo)
            ]),
            d("div", Wo, L(j.value), 1)
          ])
        ]),
        d("div", {
          class: "audioWrapper",
          style: _e(he.value ? null : { height: `${(J.value.length + 1) * 50}px` })
        }, [
          d("div", $o, [
            d("div", Po, [
              d("img", {
                src: l("cv.png"),
                alt: ""
              }, null, 8, Lo)
            ]),
            d("div", No, L(ge.value), 1),
            d("div", {
              class: "collapseWrapper",
              onClick: f[0] || (f[0] = (w) => he.value = !he.value)
            }, [
              d("img", {
                src: l(he.value ? "plus.png" : "sub.png"),
                style: { height: "50%" },
                alt: ""
              }, null, 8, Oo)
            ])
          ]),
          d("div", Ao, [
            (m(!0), v(G, null, ne(J.value, (w) => (m(), v("div", {
              key: w,
              class: "selectWrapper",
              onClick: (g) => Ke(w)
            }, [
              d("div", {
                class: N(w === fe.value ? "choice" : "nochoice")
              }, null, 2),
              d("div", {
                class: N(w === fe.value ? "choice-contentTextWrapper" : "nochoice-contentTextWrapper")
              }, [
                d("div", Ho, L(yt(w)), 1)
              ], 2)
            ], 8, Bo))), 128))
          ])
        ], 4)
      ]),
      d("div", Ro, [
        d("div", Xo, [
          d("div", {
            class: "charNameTitle",
            innerHTML: b.value
          }, null, 8, Fo)
        ]),
        d("div", Yo, [
          d("div", {
            class: "charNameText",
            innerHTML: D.value
          }, null, 8, Uo)
        ]),
        d("div", Go, [
          S.value.maxHp + S.value.hujia > 6 ? (m(), v(G, { key: 0 }, [
            d("div", zo, [
              f[1] || (f[1] = d("div", { class: "actualHpSJZX" }, null, -1)),
              d("div", jo, L(S.value.hp) + "/" + L(S.value.maxHp), 1)
            ]),
            S.value.hujia > 0 ? (m(), v("div", Vo, [
              f[2] || (f[2] = d("div", { class: "shieldSJZX" }, null, -1)),
              d("div", qo, L(S.value.hujia), 1)
            ])) : Y("", !0)
          ], 64)) : (m(), v(G, { key: 1 }, [
            (m(!0), v(G, null, ne(S.value.maxHp, (w) => (m(), v("div", {
              key: `hp${w}`,
              class: N(w <= S.value.hp ? "actualHpSJZX" : "emptyHpSJZX")
            }, null, 2))), 128)),
            (m(!0), v(G, null, ne(S.value.hujia, (w) => (m(), v("div", {
              key: `shield${w}`,
              class: "shieldSJZX"
            }))), 128))
          ], 64))
        ])
      ]),
      Z.value ? (m(), v("div", Zo, [
        d("div", {
          ref_key: "charDycEl",
          ref: q,
          class: "charDyc"
        }, null, 512)
      ])) : (m(), v("div", {
        key: 1,
        class: N(["charImageWrapper", { "charImageWrapper-plot": de.value }])
      }, [
        d("div", {
          ref_key: "charImageEl",
          ref: W,
          class: "charImage",
          style: _e(X.value)
        }, null, 4)
      ], 2)),
      d("div", {
        class: "charSkinBottomUIWrapper",
        style: _e({ display: ue.value ? "" : "none" })
      }, [
        d("div", {
          class: N(["buttonWrapper", { "buttonWrapper-enableSkinBG": pe.value }]),
          onClick: et
        }, [
          d("div", Jo, L(pe.value ? "关闭动皮" : "开启动皮"), 1)
        ], 2)
      ], 4),
      d("div", Ko, [
        s.value === "skill" ? (m(), Ye(Mi, {
          key: 0,
          name: e.name
        }, null, 8, ["name"])) : s.value === "skin" ? (m(), Ye(Bi, {
          key: 1,
          name: e.name,
          onSkinChange: Qe
        }, null, 8, ["name"])) : s.value === "mode" ? (m(), Ye(Vi, {
          key: 2,
          name: e.name
        }, null, 8, ["name"])) : s.value === "background" ? (m(), Ye(co, {
          key: 3,
          value: t.value,
          onSelect: kt
        }, null, 8, ["value"])) : (m(), Ye(Ki, {
          key: 4,
          name: e.name
        }, null, 8, ["name"]))
      ]),
      $e.value ? (m(), v("div", Qo, [
        d("div", ea, [
          d("div", ta, [
            d("img", {
              src: h.value,
              alt: "",
              class: "imageLimit"
            }, null, 8, na)
          ]),
          d("div", ia, L(tt.value), 1)
        ]),
        f[3] || (f[3] = d("div", { class: "LLM-Content" }, "技能代码由AI生成", -1))
      ])) : Y("", !0)
    ], 4));
  }
}, aa = /* @__PURE__ */ Re(oa, [["__scopeId", "data-v-49e98325"]]), qt = "enableWhichWayCharacterCardStyle";
class ra {
  /** 当前武将卡的 Vue 应用与挂载容器（同一时刻只会存在一张卡） */
  #e = null;
  #t = null;
  constructor() {
    wn({
      name: "whichWayCharacterCardStyleOverride_add",
      fn() {
        Object.defineProperty($t.click, "charactercard", {
          value: $t.click.charactercard,
          writable: !0,
          configurable: !0,
          enumerable: !0
        }), kn.appendHook("ui.click.charactercard", {
          before: function(n, t, i, o, a, r) {
            if (Ze.shouldUseStyle(n))
              return Ze.create(n), !1;
          }
        });
      }
    }), Ct({
      name: "whichWayCharacterCardStyleConfig_add",
      priority: 770,
      obj: {
        name: qt,
        options: {
          name: "启用驶舰之向武将卡样式",
          intro: "选择哪些武将使用驶舰之向的武将卡样式（关闭 / 仅驶舰之向角色 / 所有角色）",
          init: "whichWay",
          item: {
            off: "关闭",
            whichWay: "扩展角色",
            all: "所有角色"
          }
        }
      }
    }), Ct({
      name: "whichWayCharacterCardBackgroundSourceConfig_add",
      priority: 769,
      obj: {
        name: un,
        options: {
          name: "武将卡背景来源",
          intro: "武将卡「背景」面板扫描哪些目录（精选：仅 dynamicSkin/background，省性能；全部：再加上 image/background 与 image/ui/background）",
          init: "featured",
          item: Qi
        }
      }
    }), Ct({
      name: "whichWayCharacterCardDerivationDisplayConfig_add",
      priority: 768,
      obj: {
        name: Kt,
        options: {
          name: "衍生技能/卡牌展示方式",
          intro: "武将卡「技能」面板里衍生技能 / 衍生卡牌的展示方式：内嵌 = 点标题在技能条目下方折叠 / 展开；浮窗 = 点标题在标题文字的左边弹出可拖拽、可关闭的窗口（改完重新打开武将卡生效）",
          init: "inline",
          item: {
            inline: "内嵌展开",
            window: "浮窗展示"
          }
        }
      }
    });
  }
  /**
   * 当前样式模式。
   *
   * 兼容旧版本的布尔配置：旧版本这个选项是开关（`true` / `false`），
   * 老存档里存的就是布尔值 —— `true` 视为「所有角色」（旧版开启后对所有武将生效）、`false` 视为「关闭」。
   */
  getStyleMode() {
    const n = Be.config(qt);
    return n === !0 ? "all" : n === !1 ? "off" : n === "off" || n === "whichWay" || n === "all" ? n : "whichWay";
  }
  /** 该武将是否应使用驶舰之向武将卡样式 */
  shouldUseStyle(n) {
    const t = this.getStyleMode();
    return t === "off" ? !1 : t === "all" ? !0 : window.whichWaySave.hasChar(n);
  }
  /**
   * 打开某位武将的武将卡。
   *
   * 额外参数（`sourcenode` / `noedit` / `resume` / `avatar` / `audioName`）是引擎 `ui.click.charactercard`
   * 的原始入参，本实现用不到，保留形参只是为了让劫持处的调用签名保持兼容。
   */
  async create(n, t, i, o, a, r) {
    this.#e && this.close();
    const s = document.createElement("div");
    Object.assign(s.style, {
      //用 fixed 而不是 absolute：fixed 的包含块一定是视口，不受 body/html 高度定义的影响，
      //这样 100%×100% 必定等于整屏（absolute 一旦碰上高度为 auto 的定位祖先就会塌成 0）
      position: "fixed",
      left: "0",
      top: "0",
      width: "100%",
      height: "100%",
      zIndex: "20"
    }), document.body.appendChild(s);
    const l = hn(aa, {
      name: n,
      onClose: () => this.close()
    });
    l.mount(s), this.#e = l, this.#t = s;
  }
  /** 关闭武将卡：卸载 Vue 应用、移除容器，并让场上玩家头像与动皮同步 */
  close() {
    this.#e?.unmount(), this.#e = null, this.#t?.remove(), this.#t = null, te.refreshSkin(), Wt.resume2();
  }
}
const Ze = new ra();
yn({
  name: "whichwayCharacterCard_dev",
  fn: () => {
    window.whichWayCharacterCard = Ze;
  }
});
window.whichWay.register("characterCard", Ze);
const ka = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  whichWayCharacterCard: Ze
}, Symbol.toStringTag, { value: "Module" }));
export {
  Vi as M,
  ka as i,
  Ze as w
};
