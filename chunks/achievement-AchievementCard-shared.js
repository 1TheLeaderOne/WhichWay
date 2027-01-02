import { get as _e, lib as ye, game as tn, ui as Tn } from "noname";
import { ref as F, onMounted as In, nextTick as nn, onBeforeUnmount as Kn, onUnmounted as _i, openBlock as g, createElementBlock as y, Fragment as J, renderList as ce, createElementVNode as p, toDisplayString as $, normalizeClass as X, createCommentVNode as B, withDirectives as Rt, vShow as jt, createBlock as Xe, Teleport as On, unref as be, normalizeStyle as xe, withModifiers as We, computed as W, watch as fn, createApp as Ci } from "vue";
import { whichWayFile as Ce } from "./file.js";
import { whichWayUtil as rt } from "./utill.js";
import { w as le, s as ut } from "./skin-PortraitLayers-shared.js";
import { whichWayAudio as De } from "./audio.js";
import { whichWayToast as qt } from "./toast.js";
import { whichWayArknight as Hn } from "./arknight.js";
import { whichWayCharacterModules as Zt } from "./modules.js";
import { o as ki, q as bi, j as Si, u as Di } from "./packs-base-achievement-shared.js";
import { _ as st } from "./_plugin-vue_export-helper.js";
import { G as Ti, L as xi, H as Ei, F as Bn, q as Mi, e as Pi } from "./achievement-data-shared.js";
import { w as Ii } from "./config-data-shared.js";
import { onContent as Wi, onConfig as pn, onSetDev as $i } from "./hooks.js";
import { whichWayAPIOverride as Rn } from "./override.js";
const Qn = "whichWayCharacterCardDerivationDisplay";
function Ai() {
  return rt.config(Qn) === "window" ? "window" : "inline";
}
function He(e) {
  if (typeof window < "u" && window.navigator)
    return !!/* @__PURE__ */ navigator.userAgent.match(e);
}
const Ue = He(/(?:Trident.*rv[ :]?11\.|msie|iemobile|Windows Phone)/i), ln = He(/Edge/i), jn = He(/firefox/i), Jt = He(/safari/i) && !He(/chrome/i) && !He(/android/i), Wn = He(/iP(ad|od|hone)/i), ei = He(/chrome/i) && He(/android/i), ti = {
  capture: !1,
  passive: !1
};
function N(e, t, n) {
  e.addEventListener(t, n, !Ue && ti);
}
function L(e, t, n) {
  e.removeEventListener(t, n, !Ue && ti);
}
function on(e, t) {
  if (t) {
    if (t[0] === ">" && (t = t.substring(1)), e)
      try {
        if (e.matches)
          return e.matches(t);
        if (e.msMatchesSelector)
          return e.msMatchesSelector(t);
        if (e.webkitMatchesSelector)
          return e.webkitMatchesSelector(t);
      } catch {
        return !1;
      }
    return !1;
  }
}
function ni(e) {
  return e.host && e !== document && e.host.nodeType ? e.host : e.parentNode;
}
function Ee(e, t, n, i) {
  if (e) {
    n = n || document;
    do {
      if (t != null && (t[0] === ">" ? e.parentNode === n && on(e, t) : on(e, t)) || i && e === n)
        return e;
      if (e === n) break;
    } while (e = ni(e));
  }
  return null;
}
const Fn = /\s+/g;
function ve(e, t, n) {
  if (e && t)
    if (e.classList)
      e.classList[n ? "add" : "remove"](t);
    else {
      let i = (" " + e.className + " ").replace(Fn, " ").replace(" " + t + " ", " ");
      e.className = (i + (n ? " " + t : "")).replace(Fn, " ");
    }
}
function D(e, t, n) {
  let i = e && e.style;
  if (i) {
    if (n === void 0)
      return document.defaultView && document.defaultView.getComputedStyle ? n = document.defaultView.getComputedStyle(e, "") : e.currentStyle && (n = e.currentStyle), t === void 0 ? n : n[t];
    !(t in i) && t.indexOf("webkit") === -1 && (t = "-webkit-" + t), i[t] = n + (typeof n == "string" ? "" : "px");
  }
}
function vt(e, t) {
  let n = "";
  if (typeof e == "string")
    n = e;
  else
    do {
      let o = D(e, "transform");
      o && o !== "none" && (n = o + " " + n);
    } while (!t && (e = e.parentNode));
  const i = window.DOMMatrix || window.WebKitCSSMatrix || window.CSSMatrix || window.MSCSSMatrix;
  return i && new i(n);
}
function ii(e, t, n) {
  if (e) {
    let i = e.getElementsByTagName(t), o = 0, r = i.length;
    if (n)
      for (; o < r; o++)
        n(i[o], o);
    return i;
  }
  return [];
}
function Ye() {
  let e = document.scrollingElement;
  return e || document.documentElement;
}
function ae(e, t, n, i, o) {
  if (!e.getBoundingClientRect && e !== window) return;
  let r, l, c, d, u, k, b;
  if (e !== window && e.parentNode && e !== Ye() ? (r = e.getBoundingClientRect(), l = r.top, c = r.left, d = r.bottom, u = r.right, k = r.height, b = r.width) : (l = 0, c = 0, d = window.innerHeight, u = window.innerWidth, k = window.innerHeight, b = window.innerWidth), (t || n) && e !== window && (o = o || e.parentNode, !Ue))
    do
      if (o && o.getBoundingClientRect && (D(o, "transform") !== "none" || n && D(o, "position") !== "static")) {
        let I = o.getBoundingClientRect();
        l -= I.top + parseInt(D(o, "border-top-width")), c -= I.left + parseInt(D(o, "border-left-width")), d = l + r.height, u = c + r.width;
        break;
      }
    while (o = o.parentNode);
  if (i && e !== window) {
    let I = vt(o || e), S = I && I.a, M = I && I.d;
    I && (l /= M, c /= S, b /= S, k /= M, d = l + k, u = c + b);
  }
  return {
    top: l,
    left: c,
    bottom: d,
    right: u,
    width: b,
    height: k
  };
}
function Xn(e, t, n) {
  let i = Yn(e, !0), o = ae(e)[t];
  for (; i; ) {
    let r = ae(i)[n], l;
    if (l = o >= r, !l) return i;
    if (i === Ye()) break;
    i = Yn(i, !1);
  }
  return !1;
}
function Mt(e, t, n, i) {
  let o = 0, r = 0, l = e.children;
  for (; r < l.length; ) {
    if (l[r].style.display !== "none" && l[r] !== E.ghost && (i || l[r] !== E.dragged) && Ee(l[r], n.draggable, e, !1)) {
      if (o === t)
        return l[r];
      o++;
    }
    r++;
  }
  return null;
}
function $n(e, t) {
  let n = e.lastElementChild;
  for (; n && (n === E.ghost || D(n, "display") === "none" || t && !on(n, t)); )
    n = n.previousElementSibling;
  return n || null;
}
function Se(e, t) {
  let n = 0;
  if (!e || !e.parentNode)
    return -1;
  for (; e = e.previousElementSibling; )
    e.nodeName.toUpperCase() !== "TEMPLATE" && e !== E.clone && (!t || on(e, t)) && n++;
  return n;
}
function zn(e) {
  let t = 0, n = 0, i = Ye();
  if (e)
    do {
      let o = vt(e), r = o.a, l = o.d;
      t += e.scrollLeft * r, n += e.scrollTop * l;
    } while (e !== i && (e = e.parentNode));
  return [t, n];
}
function Li(e, t) {
  for (let n in e)
    if (e.hasOwnProperty(n)) {
      for (let i in t)
        if (t.hasOwnProperty(i) && t[i] === e[n][i]) return Number(n);
    }
  return -1;
}
function Yn(e, t) {
  if (!e || !e.getBoundingClientRect) return Ye();
  let n = e, i = !1;
  do
    if (n.clientWidth < n.scrollWidth || n.clientHeight < n.scrollHeight) {
      let o = D(n);
      if (n.clientWidth < n.scrollWidth && (o.overflowX == "auto" || o.overflowX == "scroll") || n.clientHeight < n.scrollHeight && (o.overflowY == "auto" || o.overflowY == "scroll")) {
        if (!n.getBoundingClientRect || n === document.body) return Ye();
        if (i || t) return n;
        i = !0;
      }
    }
  while (n = n.parentNode);
  return Ye();
}
function Ni(e, t) {
  if (e && t)
    for (let n in t)
      t.hasOwnProperty(n) && (e[n] = t[n]);
  return e;
}
function mn(e, t) {
  return Math.round(e.top) === Math.round(t.top) && Math.round(e.left) === Math.round(t.left) && Math.round(e.height) === Math.round(t.height) && Math.round(e.width) === Math.round(t.width);
}
let gn;
function Oi(e, t) {
  return function() {
    if (!gn) {
      let n = arguments, i = this;
      n.length === 1 ? e.call(i, n[0]) : e.apply(i, n), gn = setTimeout(function() {
        gn = void 0;
      }, t);
    }
  };
}
function Hi(e, t, n) {
  e.scrollLeft += t, e.scrollTop += n;
}
function oi(e) {
  let t = window.Polymer, n = window.jQuery || window.Zepto;
  return t && t.dom ? t.dom(e).cloneNode(!0) : n ? n(e).clone(!0)[0] : e.cloneNode(!0);
}
function ai(e, t, n) {
  const i = {};
  return Array.from(e.children).forEach((o) => {
    if (!Ee(o, t.draggable, e, !1) || o.animated || o === n) return;
    const r = ae(o);
    i.left = Math.min(i.left ?? 1 / 0, r.left), i.top = Math.min(i.top ?? 1 / 0, r.top), i.right = Math.max(i.right ?? -1 / 0, r.right), i.bottom = Math.max(i.bottom ?? -1 / 0, r.bottom);
  }), i.width = i.right - i.left, i.height = i.bottom - i.top, i.x = i.left, i.y = i.top, i;
}
const ke = "Sortable" + (/* @__PURE__ */ new Date()).getTime();
function Bi() {
  let e = [], t;
  return {
    captureAnimationState() {
      if (e = [], !this.options.animation) return;
      [].slice.call(this.el.children).forEach((i) => {
        if (D(i, "display") === "none" || i === E.ghost) return;
        e.push({
          target: i,
          rect: ae(i)
        });
        let o = { ...e[e.length - 1].rect };
        if (i.thisAnimationDuration) {
          let r = vt(i, !0);
          r && (o.top -= r.f, o.left -= r.e);
        }
        i.fromRect = o;
      });
    },
    addAnimationState(n) {
      e.push(n);
    },
    removeAnimationState(n) {
      e.splice(Li(e, { target: n }), 1);
    },
    animateAll(n) {
      if (!this.options.animation) {
        clearTimeout(t), typeof n == "function" && n();
        return;
      }
      let i = !1, o = 0;
      e.forEach((r) => {
        let l = 0, c = r.target, d = c.fromRect, u = ae(c), k = c.prevFromRect, b = c.prevToRect, I = r.rect, S = vt(c, !0);
        S && (u.top -= S.f, u.left -= S.e), c.toRect = u, c.thisAnimationDuration && mn(k, u) && !mn(d, u) && // Make sure animatingRect is on line between toRect & fromRect
        (I.top - u.top) / (I.left - u.left) === (d.top - u.top) / (d.left - u.left) && (l = ji(I, k, b, this.options)), mn(u, d) || (c.prevFromRect = d, c.prevToRect = u, l || (l = this.options.animation), this.animate(
          c,
          I,
          u,
          l
        )), l && (i = !0, o = Math.max(o, l), clearTimeout(c.animationResetTimer), c.animationResetTimer = setTimeout(function() {
          c.animationTime = 0, c.prevFromRect = null, c.fromRect = null, c.prevToRect = null, c.thisAnimationDuration = null;
        }, l), c.thisAnimationDuration = l);
      }), clearTimeout(t), i ? t = setTimeout(function() {
        typeof n == "function" && n();
      }, o) : typeof n == "function" && n(), e = [];
    },
    animate(n, i, o, r) {
      if (r) {
        D(n, "transition", ""), D(n, "transform", "");
        let l = vt(this.el), c = l && l.a, d = l && l.d, u = (i.left - o.left) / (c || 1), k = (i.top - o.top) / (d || 1);
        n.animatingX = !!u, n.animatingY = !!k, D(n, "transform", "translate3d(" + u + "px," + k + "px,0)"), this.forRepaintDummy = Ri(n), D(n, "transition", "transform " + r + "ms" + (this.options.easing ? " " + this.options.easing : "")), D(n, "transform", "translate3d(0,0,0)"), typeof n.animated == "number" && clearTimeout(n.animated), n.animated = setTimeout(function() {
          D(n, "transition", ""), D(n, "transform", ""), n.animated = !1, n.animatingX = !1, n.animatingY = !1;
        }, r);
      }
    }
  };
}
function Ri(e) {
  return e.offsetWidth;
}
function ji(e, t, n, i) {
  return Math.sqrt(Math.pow(t.top - e.top, 2) + Math.pow(t.left - e.left, 2)) / Math.sqrt(Math.pow(t.top - n.top, 2) + Math.pow(t.left - n.left, 2)) * i.animation;
}
let ht = [];
const vn = {
  initializeByDefault: !0
}, Wt = {
  mount(e) {
    for (let t in vn)
      vn.hasOwnProperty(t) && !(t in e) && (e[t] = vn[t]);
    ht.forEach((t) => {
      if (t.pluginName === e.pluginName)
        throw `Sortable: Cannot mount plugin ${e.pluginName} more than once`;
    }), ht.push(e);
  },
  pluginEvent(e, t, n) {
    this.eventCanceled = !1, n.cancel = () => {
      this.eventCanceled = !0;
    };
    const i = e + "Global";
    ht.forEach((o) => {
      t[o.pluginName] && (t[o.pluginName][i] && t[o.pluginName][i]({ sortable: t, ...n }), t.options[o.pluginName] && t[o.pluginName][e] && t[o.pluginName][e]({ sortable: t, ...n }));
    });
  },
  initializePlugins(e, t, n, i) {
    ht.forEach((o) => {
      const r = o.pluginName;
      if (!e.options[r] && !o.initializeByDefault) return;
      let l = new o(e, t, e.options);
      l.sortable = e, l.options = e.options, e[r] = l, Object.assign(n, l.defaults);
    });
    for (let o in e.options) {
      if (!e.options.hasOwnProperty(o)) continue;
      let r = this.modifyOption(e, o, e.options[o]);
      typeof r < "u" && (e.options[o] = r);
    }
  },
  getEventProperties(e, t) {
    let n = {};
    return ht.forEach((i) => {
      typeof i.eventProperties == "function" && Object.assign(n, i.eventProperties.call(t[i.pluginName], e));
    }), n;
  },
  modifyOption(e, t, n) {
    let i;
    return ht.forEach((o) => {
      e[o.pluginName] && o.optionListeners && typeof o.optionListeners[t] == "function" && (i = o.optionListeners[t].call(e[o.pluginName], n));
    }), i;
  }
};
function Fi({
  sortable: e,
  rootEl: t,
  name: n,
  targetEl: i,
  cloneEl: o,
  toEl: r,
  fromEl: l,
  oldIndex: c,
  newIndex: d,
  oldDraggableIndex: u,
  newDraggableIndex: k,
  originalEvent: b,
  putSortable: I,
  extraEventProperties: S
}) {
  if (e = e || t && t[ke], !e) return;
  let M, K = e.options, ie = "on" + n.charAt(0).toUpperCase() + n.substr(1);
  window.CustomEvent && !Ue && !ln ? M = new CustomEvent(n, {
    bubbles: !0,
    cancelable: !0
  }) : (M = document.createEvent("Event"), M.initEvent(n, !0, !0)), M.to = r || t, M.from = l || t, M.item = i || t, M.clone = o, M.oldIndex = c, M.newIndex = d, M.oldDraggableIndex = u, M.newDraggableIndex = k, M.originalEvent = b, M.pullMode = I ? I.lastPutMode : void 0;
  let G = { ...S, ...Wt.getEventProperties(n, e) };
  for (let j in G)
    M[j] = G[j];
  t && t.dispatchEvent(M), K[ie] && K[ie].call(e, M);
}
let ge = function(e, t, { evt: n, ...i } = {}) {
  Wt.pluginEvent.bind(E)(e, t, {
    dragEl: v,
    parentEl: Z,
    ghostEl: x,
    rootEl: U,
    nextEl: ot,
    lastDownEl: Kt,
    cloneEl: q,
    cloneHidden: ze,
    dragStarted: St,
    putSortable: se,
    activeSortable: E.active,
    originalEvent: n,
    oldIndex: gt,
    oldDraggableIndex: Dt,
    newIndex: we,
    newDraggableIndex: Fe,
    hideGhostForTarget: ci,
    unhideGhostForTarget: di,
    cloneNowHidden() {
      ze = !0;
    },
    cloneNowShown() {
      ze = !1;
    },
    dispatchSortableEvent(o) {
      he({ sortable: t, name: o, originalEvent: n });
    },
    ...i
  });
};
function he(e) {
  Fi({
    putSortable: se,
    cloneEl: q,
    targetEl: v,
    rootEl: U,
    oldIndex: gt,
    oldDraggableIndex: Dt,
    newIndex: we,
    newDraggableIndex: Fe,
    ...e
  });
}
let v, Z, x, U, ot, Kt, q, ze, gt, we, Dt, Fe, Ft, se, mt = !1, an = !1, rn = [], nt, Te, wn, yn, Un, Gn, St, ft, Tt, xt = !1, Xt = !1, Qt, de, _n = [], xn = !1, sn = [];
const cn = typeof document < "u", zt = Wn, Vn = ln || Ue ? "cssFloat" : "float", Xi = cn && !ei && !Wn && "draggable" in document.createElement("div"), ri = (function() {
  if (!cn) return;
  if (Ue)
    return !1;
  let e = document.createElement("x");
  return e.style.cssText = "pointer-events:auto", e.style.pointerEvents === "auto";
})(), si = function(e, t) {
  let n = D(e), i = parseInt(n.width) - parseInt(n.paddingLeft) - parseInt(n.paddingRight) - parseInt(n.borderLeftWidth) - parseInt(n.borderRightWidth), o = Mt(e, 0, t), r = Mt(e, 1, t), l = o && D(o), c = r && D(r), d = l && parseInt(l.marginLeft) + parseInt(l.marginRight) + ae(o).width, u = c && parseInt(c.marginLeft) + parseInt(c.marginRight) + ae(r).width;
  if (n.display === "flex")
    return n.flexDirection === "column" || n.flexDirection === "column-reverse" ? "vertical" : "horizontal";
  if (n.display === "grid")
    return n.gridTemplateColumns.split(" ").length <= 1 ? "vertical" : "horizontal";
  if (o && l.float && l.float !== "none") {
    let k = l.float === "left" ? "left" : "right";
    return r && (c.clear === "both" || c.clear === k) ? "vertical" : "horizontal";
  }
  return o && (l.display === "block" || l.display === "flex" || l.display === "table" || l.display === "grid" || d >= i && n[Vn] === "none" || r && n[Vn] === "none" && d + u > i) ? "vertical" : "horizontal";
}, zi = function(e, t, n) {
  let i = n ? e.left : e.top, o = n ? e.right : e.bottom, r = n ? e.width : e.height, l = n ? t.left : t.top, c = n ? t.right : t.bottom, d = n ? t.width : t.height;
  return i === l || o === c || i + r / 2 === l + d / 2;
}, Yi = function(e, t) {
  let n;
  return rn.some((i) => {
    const o = i[ke].options.emptyInsertThreshold;
    if (!o || $n(i)) return;
    const r = ae(i), l = e >= r.left - o && e <= r.right + o, c = t >= r.top - o && t <= r.bottom + o;
    if (l && c)
      return n = i;
  }), n;
}, li = function(e) {
  function t(o, r) {
    return function(l, c, d, u) {
      let k = l.options.group.name && c.options.group.name && l.options.group.name === c.options.group.name;
      if (o == null && (r || k))
        return !0;
      if (o == null || o === !1)
        return !1;
      if (r && o === "clone")
        return o;
      if (typeof o == "function")
        return t(o(l, c, d, u), r)(l, c, d, u);
      {
        let b = (r ? l : c).options.group.name;
        return o === !0 || typeof o == "string" && o === b || o.join && o.indexOf(b) > -1;
      }
    };
  }
  let n = {}, i = e.group;
  (!i || typeof i != "object") && (i = { name: i }), n.name = i.name, n.checkPull = t(i.pull, !0), n.checkPut = t(i.put), n.revertClone = i.revertClone, e.group = n;
}, ci = function() {
  !ri && x && D(x, "display", "none");
}, di = function() {
  !ri && x && D(x, "display", "");
};
cn && !ei && document.addEventListener("click", function(e) {
  if (an)
    return e.preventDefault(), e.stopPropagation && e.stopPropagation(), e.stopImmediatePropagation && e.stopImmediatePropagation(), an = !1, !1;
}, !0);
let it = function(e) {
  if (v) {
    e = e.touches ? e.touches[0] : e;
    let t = Yi(e.clientX, e.clientY);
    if (t) {
      let n = {};
      for (let i in e)
        e.hasOwnProperty(i) && (n[i] = e[i]);
      n.target = n.rootEl = t, n.preventDefault = void 0, n.stopPropagation = void 0, t[ke]._onDragOver(n);
    }
  }
}, Ui = function(e) {
  v && v.parentNode[ke]._isOutsideThisEl(e.target);
};
function E(e, t) {
  if (!(e && e.nodeType && e.nodeType === 1))
    throw `Sortable: \`el\` must be an HTMLElement, not ${{}.toString.call(e)}`;
  this.el = e, this.options = t = Object.assign({}, t), e[ke] = this;
  let n = {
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
      return si(e, this.options);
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
    supportPointer: E.supportPointer !== !1 && "PointerEvent" in window && (!Jt || Wn),
    emptyInsertThreshold: 5
  };
  Wt.initializePlugins(this, e, n);
  for (let i in n)
    !(i in t) && (t[i] = n[i]);
  li(t);
  for (let i in this)
    i.charAt(0) === "_" && typeof this[i] == "function" && (this[i] = this[i].bind(this));
  this.nativeDraggable = t.forceFallback ? !1 : Xi, this.nativeDraggable && (this.options.touchStartThreshold = 1), t.supportPointer ? N(e, "pointerdown", this._onTapStart) : (N(e, "mousedown", this._onTapStart), N(e, "touchstart", this._onTapStart)), this.nativeDraggable && (N(e, "dragover", this), N(e, "dragenter", this)), rn.push(this.el), t.store && t.store.get && this.sort(t.store.get(this) || []), Object.assign(this, Bi());
}
E.prototype = /** @lends Sortable.prototype */
{
  constructor: E,
  _isOutsideThisEl: function(e) {
    !this.el.contains(e) && e !== this.el && (ft = null);
  },
  _getDirection: function(e, t) {
    return typeof this.options.direction == "function" ? this.options.direction.call(this, e, t, v) : this.options.direction;
  },
  _onTapStart: function(e) {
    if (!e.cancelable) return;
    let t = this, n = this.el, i = this.options, o = i.preventOnFilter, r = e.type, l = e.touches && e.touches[0] || e.pointerType && e.pointerType === "touch" && e, c = (l || e).target, d = e.target.shadowRoot && (e.path && e.path[0] || e.composedPath && e.composedPath()[0]) || c, u = i.filter;
    if (eo(n), !v && !(/mousedown|pointerdown/.test(r) && e.button !== 0 || i.disabled) && !d.isContentEditable && !(!this.nativeDraggable && Jt && c && c.tagName.toUpperCase() === "SELECT") && (c = Ee(c, i.draggable, n, !1), !(c && c.animated) && Kt !== c)) {
      if (gt = Se(c), Dt = Se(c, i.draggable), typeof u == "function") {
        if (u.call(this, e, c, this)) {
          he({
            sortable: t,
            rootEl: d,
            name: "filter",
            targetEl: c,
            toEl: n,
            fromEl: n
          }), ge("filter", t, { evt: e }), o && e.preventDefault();
          return;
        }
      } else if (u && (u = u.split(",").some(function(k) {
        if (k = Ee(d, k.trim(), n, !1), k)
          return he({
            sortable: t,
            rootEl: k,
            name: "filter",
            targetEl: c,
            fromEl: n,
            toEl: n
          }), ge("filter", t, { evt: e }), !0;
      }), u)) {
        o && e.preventDefault();
        return;
      }
      i.handle && !Ee(d, i.handle, n, !1) || this._prepareDragStart(e, l, c);
    }
  },
  _prepareDragStart: function(e, t, n) {
    let i = this, o = i.el, r = i.options, l = o.ownerDocument, c;
    if (n && !v && n.parentNode === o) {
      let d = ae(n);
      if (U = o, v = n, Z = v.parentNode, ot = v.nextSibling, Kt = n, Ft = r.group, E.dragged = v, nt = {
        target: v,
        clientX: (t || e).clientX,
        clientY: (t || e).clientY
      }, Un = nt.clientX - d.left, Gn = nt.clientY - d.top, this._lastX = (t || e).clientX, this._lastY = (t || e).clientY, v.style["will-change"] = "all", c = function() {
        if (ge("delayEnded", i, { evt: e }), E.eventCanceled) {
          i._onDrop();
          return;
        }
        i._disableDelayedDragEvents(), !jn && i.nativeDraggable && (v.draggable = !0), i._triggerDragStart(e, t), he({
          sortable: i,
          name: "choose",
          originalEvent: e
        }), ve(v, r.chosenClass, !0);
      }, r.ignore.split(",").forEach(function(u) {
        ii(v, u.trim(), Cn);
      }), N(l, "dragover", it), N(l, "mousemove", it), N(l, "touchmove", it), r.supportPointer ? (N(l, "pointerup", i._onDrop), !this.nativeDraggable && N(l, "pointercancel", i._onDrop)) : (N(l, "mouseup", i._onDrop), N(l, "touchend", i._onDrop), N(l, "touchcancel", i._onDrop)), jn && this.nativeDraggable && (this.options.touchStartThreshold = 4, v.draggable = !0), ge("delayStart", this, { evt: e }), r.delay && (!r.delayOnTouchOnly || t) && (!this.nativeDraggable || !(ln || Ue))) {
        if (E.eventCanceled) {
          this._onDrop();
          return;
        }
        r.supportPointer ? (N(l, "pointerup", i._disableDelayedDrag), N(l, "pointercancel", i._disableDelayedDrag)) : (N(l, "mouseup", i._disableDelayedDrag), N(l, "touchend", i._disableDelayedDrag), N(l, "touchcancel", i._disableDelayedDrag)), N(l, "mousemove", i._delayedDragTouchMoveHandler), N(l, "touchmove", i._delayedDragTouchMoveHandler), r.supportPointer && N(l, "pointermove", i._delayedDragTouchMoveHandler), i._dragStartTimer = setTimeout(c, r.delay);
      } else
        c();
    }
  },
  _delayedDragTouchMoveHandler: function(e) {
    let t = e.touches ? e.touches[0] : e;
    Math.max(Math.abs(t.clientX - this._lastX), Math.abs(t.clientY - this._lastY)) >= Math.floor(this.options.touchStartThreshold / (this.nativeDraggable && window.devicePixelRatio || 1)) && this._disableDelayedDrag();
  },
  _disableDelayedDrag: function() {
    v && Cn(v), clearTimeout(this._dragStartTimer), this._disableDelayedDragEvents();
  },
  _disableDelayedDragEvents: function() {
    let e = this.el.ownerDocument;
    L(e, "mouseup", this._disableDelayedDrag), L(e, "touchend", this._disableDelayedDrag), L(e, "touchcancel", this._disableDelayedDrag), L(e, "pointerup", this._disableDelayedDrag), L(e, "pointercancel", this._disableDelayedDrag), L(e, "mousemove", this._delayedDragTouchMoveHandler), L(e, "touchmove", this._delayedDragTouchMoveHandler), L(e, "pointermove", this._delayedDragTouchMoveHandler);
  },
  _triggerDragStart: function(e, t) {
    t = t || e.pointerType == "touch" && e, !this.nativeDraggable || t ? this.options.supportPointer ? N(document, "pointermove", this._onTouchMove) : t ? N(document, "touchmove", this._onTouchMove) : N(document, "mousemove", this._onTouchMove) : (N(v, "dragend", this), N(U, "dragstart", this._onDragStart));
    try {
      document.selection ? en(() => {
        document.selection.empty();
      }) : window.getSelection().removeAllRanges();
    } catch {
    }
  },
  _dragStarted: function(e, t) {
    if (mt = !1, U && v) {
      ge("dragStarted", this, { evt: t }), this.nativeDraggable && N(document, "dragover", Ui);
      let n = this.options;
      !e && ve(v, n.dragClass, !1), ve(v, n.ghostClass, !0), E.active = this, e && this._appendGhost(), he({
        sortable: this,
        name: "start",
        originalEvent: t
      });
    } else
      this._nulling();
  },
  _emulateDragOver: function() {
    if (Te) {
      this._lastX = Te.clientX, this._lastY = Te.clientY, ci();
      let e = document.elementFromPoint(Te.clientX, Te.clientY), t = e;
      for (; e && e.shadowRoot && (e = e.shadowRoot.elementFromPoint(Te.clientX, Te.clientY), e !== t); )
        t = e;
      if (v.parentNode[ke]._isOutsideThisEl(e), t)
        do {
          if (t[ke]) {
            let n;
            if (n = t[ke]._onDragOver({
              clientX: Te.clientX,
              clientY: Te.clientY,
              target: e,
              rootEl: t
            }), n && !this.options.dragoverBubble)
              break;
          }
          e = t;
        } while (t = ni(t));
      di();
    }
  },
  _onTouchMove: function(e) {
    if (nt) {
      let t = this.options, n = t.fallbackTolerance, i = t.fallbackOffset, o = e.touches ? e.touches[0] : e, r = x && vt(x, !0), l = x && r && r.a, c = x && r && r.d, d = zt && de && zn(de), u = (o.clientX - nt.clientX + i.x) / (l || 1) + (d ? d[0] - _n[0] : 0) / (l || 1), k = (o.clientY - nt.clientY + i.y) / (c || 1) + (d ? d[1] - _n[1] : 0) / (c || 1);
      if (!E.active && !mt) {
        if (n && Math.max(Math.abs(o.clientX - this._lastX), Math.abs(o.clientY - this._lastY)) < n)
          return;
        this._onDragStart(e, !0);
      }
      if (x) {
        r ? (r.e += u - (wn || 0), r.f += k - (yn || 0)) : r = {
          a: 1,
          b: 0,
          c: 0,
          d: 1,
          e: u,
          f: k
        };
        let b = `matrix(${r.a},${r.b},${r.c},${r.d},${r.e},${r.f})`;
        D(x, "webkitTransform", b), D(x, "mozTransform", b), D(x, "msTransform", b), D(x, "transform", b), wn = u, yn = k, Te = o;
      }
      e.cancelable && e.preventDefault();
    }
  },
  _appendGhost: function() {
    if (!x) {
      let e = this.options.fallbackOnBody ? document.body : U, t = ae(v, !0, zt, !0, e), n = this.options;
      if (zt) {
        for (de = e; D(de, "position") === "static" && D(de, "transform") === "none" && de !== document; )
          de = de.parentNode;
        de !== document.body && de !== document.documentElement ? (de === document && (de = Ye()), t.top += de.scrollTop, t.left += de.scrollLeft) : de = Ye(), _n = zn(de);
      }
      x = v.cloneNode(!0), ve(x, n.ghostClass, !1), ve(x, n.fallbackClass, !0), ve(x, n.dragClass, !0), D(x, "transition", ""), D(x, "transform", ""), D(x, "box-sizing", "border-box"), D(x, "margin", 0), D(x, "top", t.top), D(x, "left", t.left), D(x, "width", t.width), D(x, "height", t.height), D(x, "opacity", "0.8"), D(x, "position", zt ? "absolute" : "fixed"), D(x, "zIndex", "100000"), D(x, "pointerEvents", "none"), E.ghost = x, e.appendChild(x), D(x, "transform-origin", Un / parseInt(x.style.width) * 100 + "% " + Gn / parseInt(x.style.height) * 100 + "%");
    }
  },
  _onDragStart: function(e, t) {
    let n = this, i = e.dataTransfer, o = n.options;
    if (ge("dragStart", this, { evt: e }), E.eventCanceled) {
      this._onDrop();
      return;
    }
    ge("setupClone", this), E.eventCanceled || (q = oi(v), q.removeAttribute("id"), q.draggable = !1, q.style["will-change"] = "", this._hideClone(), ve(q, this.options.chosenClass, !1), E.clone = q), n.cloneId = en(function() {
      ge("clone", n), !E.eventCanceled && (n.options.removeCloneOnHide || U.insertBefore(q, v), n._hideClone(), he({
        sortable: n,
        name: "clone"
      }));
    }), !t && ve(v, o.dragClass, !0), t ? (an = !0, n._loopId = setInterval(n._emulateDragOver, 50)) : (L(document, "mouseup", n._onDrop), L(document, "touchend", n._onDrop), L(document, "touchcancel", n._onDrop), i && (i.effectAllowed = "move", o.setData && o.setData.call(n, i, v)), N(document, "drop", n), D(v, "transform", "translateZ(0)")), mt = !0, n._dragStartId = en(n._dragStarted.bind(n, t, e)), N(document, "selectstart", n), St = !0, window.getSelection().removeAllRanges(), Jt && D(document.body, "user-select", "none");
  },
  // Returns true - if no further action is needed (either inserted or another condition)
  _onDragOver: function(e) {
    let t = this.el, n = e.target, i, o, r, l = this.options, c = l.group, d = E.active, u = Ft === c, k = l.sort, b = se || d, I, S = this, M = !1;
    if (xn) return;
    function K(Q, R) {
      ge(Q, S, {
        evt: e,
        isOwner: u,
        axis: I ? "vertical" : "horizontal",
        revert: r,
        dragRect: i,
        targetRect: o,
        canSort: k,
        fromSortable: b,
        target: n,
        completed: G,
        onMove(Me, Be) {
          return Yt(U, t, v, i, Me, ae(Me), e, Be);
        },
        changed: j,
        ...R
      });
    }
    function ie() {
      K("dragOverAnimationCapture"), S.captureAnimationState(), S !== b && b.captureAnimationState();
    }
    function G(Q) {
      return K("dragOverCompleted", { insertion: Q }), Q && (u ? d._hideClone() : d._showClone(S), S !== b && (ve(v, se ? se.options.ghostClass : d.options.ghostClass, !1), ve(v, l.ghostClass, !0)), se !== S && S !== E.active ? se = S : S === E.active && se && (se = null), b === S && (S._ignoreWhileAnimating = n), S.animateAll(function() {
        K("dragOverAnimationComplete"), S._ignoreWhileAnimating = null;
      }), S !== b && (b.animateAll(), b._ignoreWhileAnimating = null)), (n === v && !v.animated || n === t && !n.animated) && (ft = null), !l.dragoverBubble && !e.rootEl && n !== document && (v.parentNode[ke]._isOutsideThisEl(e.target), !Q && it(e)), !l.dragoverBubble && e.stopPropagation && e.stopPropagation(), M = !0;
    }
    function j() {
      we = Se(v), Fe = Se(v, l.draggable), he({
        sortable: S,
        name: "change",
        toEl: t,
        newIndex: we,
        newDraggableIndex: Fe,
        originalEvent: e
      });
    }
    if (e.preventDefault !== void 0 && e.cancelable && e.preventDefault(), n = Ee(n, l.draggable, t, !0), K("dragOver"), E.eventCanceled) return M;
    if (v.contains(e.target) || n.animated && n.animatingX && n.animatingY || S._ignoreWhileAnimating === n)
      return G(!1);
    if (an = !1, d && !l.disabled && (u ? k || (r = Z !== U) : se === this || (this.lastPutMode = Ft.checkPull(this, d, v, e)) && c.checkPut(this, d, v, e))) {
      if (I = this._getDirection(e, n) === "vertical", i = ae(v), K("dragOverValid"), E.eventCanceled) return M;
      if (r)
        return Z = U, ie(), this._hideClone(), K("revert"), E.eventCanceled || (ot ? U.insertBefore(v, ot) : U.appendChild(v)), G(!0);
      let Q = $n(t, l.draggable);
      if (!Q || Zi(e, I, this) && !Q.animated) {
        if (Q === v)
          return G(!1);
        if (Q && t === e.target && (n = Q), n && (o = ae(n)), Yt(U, t, v, i, n, o, e, !!n) !== !1)
          return ie(), Q && Q.nextSibling ? t.insertBefore(v, Q.nextSibling) : t.appendChild(v), Z = t, j(), G(!0);
      } else if (Q && qi(e, I, this)) {
        let R = Mt(t, 0, l, !0);
        if (R === v)
          return G(!1);
        if (n = R, o = ae(n), Yt(U, t, v, i, n, o, e, !1) !== !1)
          return ie(), t.insertBefore(v, R), Z = t, j(), G(!0);
      } else if (n.parentNode === t) {
        o = ae(n);
        let R = 0, Me, Be = v.parentNode !== t, fe = !zi(v.animated && v.toRect || i, n.animated && n.toRect || o, I), pe = I ? "top" : "left", V = Xn(n, "top", "top") || Xn(v, "top", "top"), Ge = V ? V.scrollTop : void 0;
        ft !== n && (Me = o[pe], xt = !1, Xt = !fe && l.invertSwap || Be), R = Ji(
          e,
          n,
          o,
          I,
          fe ? 1 : l.swapThreshold,
          l.invertedSwapThreshold == null ? l.swapThreshold : l.invertedSwapThreshold,
          Xt,
          ft === n
        );
        let ue;
        if (R !== 0) {
          let Ae = Se(v);
          do
            Ae -= R, ue = Z.children[Ae];
          while (ue && (D(ue, "display") === "none" || ue === x));
        }
        if (R === 0 || ue === n)
          return G(!1);
        ft = n, Tt = R;
        let Ve = n.nextElementSibling, me = !1;
        me = R === 1;
        let z = Yt(U, t, v, i, n, o, e, me);
        if (z !== !1)
          return (z === 1 || z === -1) && (me = z === 1), xn = !0, setTimeout(Vi, 30), ie(), me && !Ve ? t.appendChild(v) : n.parentNode.insertBefore(v, me ? Ve : n), V && Hi(V, 0, Ge - V.scrollTop), Z = v.parentNode, Me !== void 0 && !Xt && (Qt = Math.abs(Me - ae(n)[pe])), j(), G(!0);
      }
      if (t.contains(v))
        return G(!1);
    }
    return !1;
  },
  _ignoreWhileAnimating: null,
  _offMoveEvents: function() {
    L(document, "mousemove", this._onTouchMove), L(document, "touchmove", this._onTouchMove), L(document, "pointermove", this._onTouchMove), L(document, "dragover", it), L(document, "mousemove", it), L(document, "touchmove", it);
  },
  _offUpEvents: function() {
    let e = this.el.ownerDocument;
    L(e, "mouseup", this._onDrop), L(e, "touchend", this._onDrop), L(e, "pointerup", this._onDrop), L(e, "pointercancel", this._onDrop), L(e, "touchcancel", this._onDrop), L(document, "selectstart", this);
  },
  _onDrop: function(e) {
    let t = this.el, n = this.options;
    if (we = Se(v), Fe = Se(v, n.draggable), ge("drop", this, {
      evt: e
    }), Z = v && v.parentNode, we = Se(v), Fe = Se(v, n.draggable), E.eventCanceled) {
      this._nulling();
      return;
    }
    mt = !1, Xt = !1, xt = !1, clearInterval(this._loopId), clearTimeout(this._dragStartTimer), En(this.cloneId), En(this._dragStartId), this.nativeDraggable && (L(document, "drop", this), L(t, "dragstart", this._onDragStart)), this._offMoveEvents(), this._offUpEvents(), Jt && D(document.body, "user-select", ""), D(v, "transform", ""), e && (St && (e.cancelable && e.preventDefault(), !n.dropBubble && e.stopPropagation()), x && x.parentNode && x.parentNode.removeChild(x), (U === Z || se && se.lastPutMode !== "clone") && q && q.parentNode && q.parentNode.removeChild(q), v && (this.nativeDraggable && L(v, "dragend", this), Cn(v), v.style["will-change"] = "", St && !mt && ve(v, se ? se.options.ghostClass : this.options.ghostClass, !1), ve(v, this.options.chosenClass, !1), he({
      sortable: this,
      name: "unchoose",
      toEl: Z,
      newIndex: null,
      newDraggableIndex: null,
      originalEvent: e
    }), U !== Z ? (we >= 0 && (he({
      rootEl: Z,
      name: "add",
      toEl: Z,
      fromEl: U,
      originalEvent: e
    }), he({
      sortable: this,
      name: "remove",
      toEl: Z,
      originalEvent: e
    }), he({
      rootEl: Z,
      name: "sort",
      toEl: Z,
      fromEl: U,
      originalEvent: e
    }), he({
      sortable: this,
      name: "sort",
      toEl: Z,
      originalEvent: e
    })), se && se.save()) : we !== gt && we >= 0 && (he({
      sortable: this,
      name: "update",
      toEl: Z,
      originalEvent: e
    }), he({
      sortable: this,
      name: "sort",
      toEl: Z,
      originalEvent: e
    })), E.active && ((we == null || we === -1) && (we = gt, Fe = Dt), he({
      sortable: this,
      name: "end",
      toEl: Z,
      originalEvent: e
    }), this.save()))), this._nulling();
  },
  _nulling: function() {
    ge("nulling", this), U = v = Z = x = ot = q = Kt = ze = nt = Te = St = we = Fe = gt = Dt = ft = Tt = se = Ft = E.dragged = E.ghost = E.clone = E.active = null, sn.forEach(function(e) {
      e.checked = !0;
    }), sn.length = wn = yn = 0;
  },
  handleEvent: function(e) {
    switch (e.type) {
      case "drop":
      case "dragend":
        this._onDrop(e);
        break;
      case "dragenter":
      case "dragover":
        v && (this._onDragOver(e), Gi(e));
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
    let e = [], t, n = this.el.children, i = 0, o = n.length, r = this.options;
    for (; i < o; i++)
      t = n[i], Ee(t, r.draggable, this.el, !1) && e.push(t.getAttribute(r.dataIdAttr) || Qi(t));
    return e;
  },
  /**
   * Sorts the elements according to the array.
   * @param  {String[]}  order  order of the items
   */
  sort: function(e, t) {
    let n = {}, i = this.el;
    this.toArray().forEach(function(o, r) {
      let l = i.children[r];
      Ee(l, this.options.draggable, i, !1) && (n[o] = l);
    }, this), t && this.captureAnimationState(), e.forEach(function(o) {
      n[o] && (i.removeChild(n[o]), i.appendChild(n[o]));
    }), t && this.animateAll();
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
  closest: function(e, t) {
    return Ee(e, t || this.options.draggable, this.el, !1);
  },
  /**
   * Set/get option
   * @param   {string} name
   * @param   {*}      [value]
   * @returns {*}
   */
  option: function(e, t) {
    let n = this.options;
    if (t === void 0)
      return n[e];
    {
      let i = Wt.modifyOption(this, e, t);
      typeof i < "u" ? n[e] = i : n[e] = t, e === "group" && li(n);
    }
  },
  /**
   * Destroy
   */
  destroy: function() {
    ge("destroy", this);
    let e = this.el;
    e[ke] = null, L(e, "mousedown", this._onTapStart), L(e, "touchstart", this._onTapStart), L(e, "pointerdown", this._onTapStart), this.nativeDraggable && (L(e, "dragover", this), L(e, "dragenter", this)), Array.prototype.forEach.call(e.querySelectorAll("[draggable]"), function(t) {
      t.removeAttribute("draggable");
    }), this._onDrop(), this._disableDelayedDragEvents(), rn.splice(rn.indexOf(this.el), 1), this.el = e = null;
  },
  _hideClone: function() {
    if (!ze) {
      if (ge("hideClone", this), E.eventCanceled) return;
      D(q, "display", "none"), this.options.removeCloneOnHide && q.parentNode && q.parentNode.removeChild(q), ze = !0;
    }
  },
  _showClone: function(e) {
    if (e.lastPutMode !== "clone") {
      this._hideClone();
      return;
    }
    if (ze) {
      if (ge("showClone", this), E.eventCanceled) return;
      v.parentNode == U && !this.options.group.revertClone ? U.insertBefore(q, v) : ot ? U.insertBefore(q, ot) : U.appendChild(q), this.options.group.revertClone && this.animate(v, q), D(q, "display", ""), ze = !1;
    }
  }
};
function Gi(e) {
  e.dataTransfer && (e.dataTransfer.dropEffect = "move"), e.cancelable && e.preventDefault();
}
function Yt(e, t, n, i, o, r, l, c) {
  let d, u = e[ke], k = u.options.onMove, b;
  return window.CustomEvent && !Ue && !ln ? d = new CustomEvent("move", {
    bubbles: !0,
    cancelable: !0
  }) : (d = document.createEvent("Event"), d.initEvent("move", !0, !0)), d.to = t, d.from = e, d.dragged = n, d.draggedRect = i, d.related = o || t, d.relatedRect = r || ae(t), d.willInsertAfter = c, d.originalEvent = l, e.dispatchEvent(d), k && (b = k.call(u, d, l)), b;
}
function Cn(e) {
  e.draggable = !1;
}
function Vi() {
  xn = !1;
}
function qi(e, t, n) {
  let i = ae(Mt(n.el, 0, n.options, !0));
  const o = ai(n.el, n.options, x), r = 10;
  return t ? e.clientX < o.left - r || e.clientY < i.top && e.clientX < i.right : e.clientY < o.top - r || e.clientY < i.bottom && e.clientX < i.left;
}
function Zi(e, t, n) {
  const i = ae($n(n.el, n.options.draggable)), o = ai(n.el, n.options, x), r = 10;
  return t ? e.clientX > o.right + r || e.clientY > i.bottom && e.clientX > i.left : e.clientY > o.bottom + r || e.clientX > i.right && e.clientY > i.top;
}
function Ji(e, t, n, i, o, r, l, c) {
  let d = i ? e.clientY : e.clientX, u = i ? n.height : n.width, k = i ? n.top : n.left, b = i ? n.bottom : n.right, I = !1;
  if (!l) {
    if (c && Qt < u * o) {
      if (!xt && (Tt === 1 ? d > k + u * r / 2 : d < b - u * r / 2) && (xt = !0), xt)
        I = !0;
      else if (Tt === 1 ? d < k + Qt : d > b - Qt)
        return -Tt;
    } else if (d > k + u * (1 - o) / 2 && d < b - u * (1 - o) / 2)
      return Ki(t);
  }
  return I = I || l, I && (d < k + u * r / 2 || d > b - u * r / 2) ? d > k + u / 2 ? 1 : -1 : 0;
}
function Ki(e) {
  return Se(v) < Se(e) ? 1 : -1;
}
function Qi(e) {
  let t = e.tagName + e.className + e.src + e.href + e.textContent, n = t.length, i = 0;
  for (; n--; )
    i += t.charCodeAt(n);
  return i.toString(36);
}
function eo(e) {
  sn.length = 0;
  let t = e.getElementsByTagName("input"), n = t.length;
  for (; n--; ) {
    let i = t[n];
    i.checked && sn.push(i);
  }
}
function en(e) {
  return setTimeout(e, 0);
}
function En(e) {
  return clearTimeout(e);
}
cn && N(document, "touchmove", function(e) {
  (E.active || mt) && e.cancelable && e.preventDefault();
});
E.utils = {
  on: N,
  off: L,
  css: D,
  find: ii,
  is: function(e, t) {
    return !!Ee(e, t, e, !1);
  },
  extend: Ni,
  throttle: Oi,
  closest: Ee,
  toggleClass: ve,
  clone: oi,
  index: Se,
  nextTick: en,
  cancelNextTick: En,
  detectDirection: si,
  getChild: Mt,
  expando: ke
};
E.get = function(e) {
  return e[ke];
};
E.mount = function(...e) {
  e[0].constructor === Array && (e = e[0]), e.forEach((t) => {
    if (!t.prototype || !t.prototype.constructor)
      throw `Sortable: Mounted plugin must be a constructor function, not ${{}.toString.call(t)}`;
    t.utils && (E.utils = { ...E.utils, ...t.utils }), Wt.mount(t);
  });
};
E.create = function(e, t) {
  return new E(e, t);
};
E.version = "1.15.6";
const to = { class: "headWrapper" }, no = { class: "skillname" }, io = ["onClick"], oo = ["onClick"], ao = ["onClick"], ro = ["innerHTML"], so = { class: "derivationBox lineBox" }, lo = {
  key: 0,
  class: "lineItem lineEmpty"
}, co = ["onClick"], uo = {
  key: 0,
  class: "lineIndex"
}, ho = ["innerHTML"], fo = {
  key: 2,
  class: "lineText lineEmptyText"
}, po = {
  key: 0,
  class: "derivationBox"
}, mo = ["onClick"], go = ["onPointerdown", "onTouchstart", "onTouchmove", "onTouchend", "onTouchcancel"], vo = { class: "derivationScroll" }, wo = ["onPointerdown"], yo = { class: "derivationWindowTitle" }, _o = ["onClick"], Co = { class: "headWrapper" }, ko = { class: "dskillname" }, bo = ["onClick"], So = ["onClick"], Do = ["onClick"], To = ["innerHTML"], xo = { class: "derivationLineBox" }, Eo = {
  key: 0,
  class: "lineItem lineEmpty"
}, Mo = ["onClick"], Po = {
  key: 0,
  class: "lineIndex"
}, Io = ["innerHTML"], Wo = {
  key: 2,
  class: "lineText lineEmptyText"
}, $o = ["onPointerdown"], Ao = {
  key: 1,
  class: "derivationBox derivationCardBox"
}, Lo = ["onClick"], No = ["onPointerdown", "onTouchstart", "onTouchmove", "onTouchend", "onTouchcancel"], Oo = { class: "derivationScroll" }, Ho = ["onPointerdown"], Bo = { class: "derivationWindowTitle" }, Ro = ["onClick"], jo = { class: "cardText" }, Fo = { class: "cardName" }, Xo = ["innerHTML"], zo = ["onPointerdown"];
let at = null;
const Yo = () => {
  if (at?.isConnected) return at;
  const e = document.createElement("div");
  return e.className = "whichWayDerivationWindowLayer", e.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;overflow:visible;", document.documentElement.appendChild(e), at = e, e;
}, Uo = () => {
  !at || at.childElementCount > 0 || (at.remove(), at = null);
};
let pt = null;
const Go = () => {
  if (pt) return pt;
  pt = /* @__PURE__ */ new Map();
  for (const e in ye.card) {
    const t = ye.card[e]?.skills;
    if (Array.isArray(t))
      for (const n of t)
        pt.has(n) || pt.set(n, e);
  }
  return pt;
}, Vo = {
  __name: "SkillPanel",
  props: { name: { type: String, required: !0 } },
  setup(e) {
    const t = e, n = Ai(), i = Yo(), o = /* @__PURE__ */ new Map(), r = (s, m) => {
      m ? o.set(s, m) : o.delete(s);
    }, l = F(null);
    let c = null;
    const d = F([]), u = F(null);
    let k = null;
    const b = /* @__PURE__ */ new Map(), I = (s, m) => {
      m ? b.set(s, m) : b.delete(s);
    }, S = /* @__PURE__ */ new Map(), M = (s, m) => {
      m ? S.set(s, m) : S.delete(s);
    }, K = 380, ie = 220, G = 12, j = 8, Q = 120, R = 48, Me = 100;
    let Be = 0, fe = null, pe = null, V = null;
    const Ge = ["n", "s", "e", "w", "ne", "nw", "se", "sw"], ue = 120, Ve = () => ({ open: !1, left: 0, top: 0, z: 0, maxHeight: 0, width: 0, height: 0 }), me = () => ({
      width: document.documentElement.clientWidth || window.innerWidth,
      height: document.documentElement.clientHeight || window.innerHeight
    }), z = (s, m, f) => Math.min(Math.max(s, m), Math.max(m, f));
    function Ae(s, m) {
      const f = S.get(`${s.id}|${m}`);
      if (!f) return null;
      const _ = f.getBoundingClientRect();
      return { width: _.width, height: _.height };
    }
    const qe = (s) => {
      const m = ye.skill[s];
      if (typeof m?.frequent == "boolean")
        return ye.config.autoskilllist.includes(s) ? !1 : m.frequent;
    }, Pe = (s) => {
      let m = _e.skillInfoTranslation(s, void 0, !1);
      return ye.translate[`${s}_append`] && (m += `<br>${_e.translation(`${s}_append`)}`), m;
    }, Le = (s) => {
      if (ye.skill[s]?.equipSkill) {
        const m = Go().get(s);
        return m ? { type: "card", id: m } : { type: "skill", id: s };
      }
      return ye.card[s] ? { type: "card", id: s } : { type: "skill", id: s };
    }, wt = (s) => {
      const m = window.whichWaySave?.hasChar?.(t.name) === !0 ? le.getCurentSkin(t.name) : t.name, f = { name: t.name, skin: { name: m }, tempname: [m] };
      try {
        return _e.Audio.skill({ skill: s, player: f }).audioList.map((h, T) => ({
          index: T,
          file: h.file,
          text: typeof h.text == "string" && h.text.length > 0 ? h.text : ""
        }));
      } catch (_) {
        return console.warn(`[whichWayCharacterCard] 读取技能 ${s} 的台词失败：`, _), [];
      }
    }, lt = () => {
      const s = _e.character(t.name)?.skills || [], m = [];
      for (const f of s) {
        const _ = qe(f), h = {
          id: f,
          label: _e.translation(f),
          frequent: _,
          auto: _,
          info: Pe(f),
          derivations: [],
          cards: [],
          audioEntries: wt(f),
          //台词界面默认收起，由 head 上的台词按钮开合
          showLines: !1,
          //衍生区默认展开，点标题折叠（内嵌展示用）
          foldDerivations: !1,
          foldCards: !1,
          //浮窗展示用：衍生技能 / 衍生卡牌各一个窗口状态
          windows: {
            skill: Ve(),
            card: Ve()
          }
        }, T = ye.skill[f]?.derivation, P = Array.isArray(T) ? T : T ? [T] : [];
        for (const H of P) {
          const O = Le(H);
          if (O.type === "card") {
            h.cards.push({ id: O.id, label: _e.translation(O.id), info: Pe(O.id) });
            continue;
          }
          const ne = qe(H);
          h.derivations.push({
            id: H,
            label: _e.translation(H),
            frequent: ne,
            auto: ne,
            info: Pe(H),
            //附属技能有自己的 audio（如 reed2 的 newminghuomrfz: ["3星结束行动","任命队长"]），
            //台词与试听必须各自独立，不能借用父技能的
            audioEntries: wt(H),
            //每个附属技能的台词区单独开合，默认收起
            showLines: !1
          });
        }
        m.push(h);
      }
      return m;
    }, ct = () => {
      for (const s of d.value)
        for (const m of s.cards) {
          const f = b.get(`${s.id}|${m.id}`);
          if (!f || f.hasChildNodes()) continue;
          const _ = tn.createCard(m.id);
          Tn.create.buttons([_], "card", f, !0), _.remove();
        }
    };
    function Ze(s, m) {
      return n === "window" ? !s.windows[m].open : m === "skill" ? s.foldDerivations : s.foldCards;
    }
    function Ne(s, m, f) {
      if (n === "window") {
        Re(s, m, f.currentTarget);
        return;
      }
      m === "skill" ? s.foldDerivations = !s.foldDerivations : s.foldCards = !s.foldCards;
    }
    async function Re(s, m, f) {
      const _ = s.windows[m];
      if (_.open) {
        _.open = !1;
        return;
      }
      const h = f?.getBoundingClientRect?.();
      r(`${s.id}|${m}`, f);
      const T = me(), P = Math.min(
        _.width > 0 ? _.width : K,
        T.width - j * 2
      );
      _.left = h ? h.left - P - G : j, _.top = h ? h.top : j, _.maxHeight = 0, _.open = !0, je(s, m), await nn(), $t(s, m, f);
    }
    function $t(s, m, f) {
      const _ = s.windows[m];
      if (!_.open) return;
      const h = S.get(`${s.id}|${m}`);
      if (!h) return;
      const T = f || o.get(`${s.id}|${m}`) || null, P = T?.isConnected ? T.getBoundingClientRect() : null;
      if (!P) return;
      const H = me(), O = Math.max(1, H.width - j * 2), ne = Math.min(ie, O), oe = Math.max(1, H.height - j * 2), ee = Math.min(ue, oe);
      _.width > 0 && (_.width = z(_.width, ne, O)), _.height > 0 && (_.height = z(_.height, ee, oe));
      const Y = h.getBoundingClientRect(), a = _.width > 0 ? _.width : Y.width || Math.min(K, H.width - j * 2), w = _.height > 0 ? _.height : Y.height || 0;
      _.left = z(P.left - a - G, j, H.width - a - j), _.top = z(P.top, j, H.height - w - j), _.maxHeight = Math.max(ue, H.height - _.top - j);
    }
    function re() {
      for (const s of d.value)
        if (s.windows)
          for (const m of ["skill", "card"])
            s.windows[m].open && $t(s, m);
    }
    function Ie(s, m) {
      V?.key === `${s.id}|${m}` && (V = null), s.windows[m].open = !1;
    }
    function je(s, m) {
      const f = s.windows[m];
      f.open && (f.z = Me + ++Be);
    }
    function Oe(s, m) {
      if (n !== "window") return null;
      const f = s.windows[m];
      return {
        left: `${f.left}px`,
        top: `${f.top}px`,
        zIndex: String(f.z),
        //自由缩放后宽高变成显式值；未缩放过时仍是 undefined，交给 CSS 的自适应尺寸
        width: f.width > 0 ? `${f.width}px` : void 0,
        height: f.height > 0 ? `${f.height}px` : void 0,
        //打开后由 placeDerivationWindow 按剩余视口高度兜底；0 表示还没算过，交给 CSS 的 max-height
        maxHeight: f.maxHeight > 0 ? `${f.maxHeight}px` : void 0
      };
    }
    function At(s, m, f) {
      if (s.button !== 0 || s.isPrimary === !1) return;
      const _ = m.windows[f];
      if (!_.open || s.target?.closest?.(".derivationWindowClose")) return;
      s.preventDefault(), s.stopPropagation(), pe?.(), V = null, je(m, f);
      const h = me(), T = Ae(m, f)?.width || Math.min(K, h.width - j * 2), P = s.clientX, H = s.clientY, O = _.left, ne = _.top, oe = (Y) => {
        _.left = z(O + (Y.clientX - P), Q - T, h.width - Q);
        const a = _.height > 0 ? Math.max(0, h.height - _.height - j) : h.height - R;
        _.top = z(ne + (Y.clientY - H), 0, a), _.maxHeight = Math.max(ue, h.height - _.top - j);
      }, ee = () => {
        window.removeEventListener("pointermove", oe), window.removeEventListener("pointerup", ee), window.removeEventListener("pointercancel", ee), fe === ee && (fe = null);
      };
      fe?.(), fe = ee, window.addEventListener("pointermove", oe), window.addEventListener("pointerup", ee), window.addEventListener("pointercancel", ee);
    }
    function Je(s, m, f, _) {
      if (s.isPrimary === !1 || s.pointerType === "mouse" && s.button !== 0) return;
      const h = m.windows[f];
      if (!h.open) return;
      const T = S.get(`${m.id}|${f}`);
      if (!T) return;
      s.preventDefault(), s.stopPropagation(), je(m, f), fe?.(), pe?.(), V = null;
      const P = T.getBoundingClientRect();
      h.left = P.left, h.top = P.top, h.width = P.width, h.height = P.height;
      const H = {
        left: P.left,
        top: P.top,
        width: P.width,
        height: P.height
      }, O = s.clientX, ne = s.clientY, oe = s.pointerId, ee = (a) => {
        a.pointerId === oe && Lt(h, H, a.clientX - O, a.clientY - ne, _);
      }, Y = (a) => {
        a && a.pointerId !== void 0 && a.pointerId !== oe || (window.removeEventListener("pointermove", ee), window.removeEventListener("pointerup", Y), window.removeEventListener("pointercancel", Y), pe === Y && (pe = null));
      };
      pe = Y, window.addEventListener("pointermove", ee), window.addEventListener("pointerup", Y), window.addEventListener("pointercancel", Y);
    }
    function Lt(s, m, f, _, h) {
      const T = me(), P = j, H = Math.max(1, T.width - P * 2), O = Math.max(1, T.height - P * 2), ne = Math.min(ie, H), oe = Math.min(ue, O);
      let ee = m.left, Y = m.top, a = m.width, w = m.height;
      if (h.includes("e")) {
        const C = Math.max(ne, Math.min(H, T.width - P - ee));
        a = z(m.width + f, ne, C);
      } else if (h.includes("w")) {
        const C = m.left + m.width, A = Math.max(P, C - H), te = Math.max(A, C - ne);
        ee = z(m.left + f, A, te), a = z(C - ee, ne, H), ee = C - a;
      }
      if (h.includes("s")) {
        const C = Math.max(oe, Math.min(O, T.height - P - Y));
        w = z(m.height + _, oe, C);
      } else if (h.includes("n")) {
        const C = m.top + m.height, A = Math.max(P, C - O), te = Math.max(A, C - oe);
        Y = z(m.top + _, A, te), w = z(C - Y, oe, O), Y = C - w;
      }
      s.left = ee, s.top = Y, s.width = a, s.height = w, s.maxHeight = Math.max(w, T.height - Y - P);
    }
    const yt = (s, m) => Math.hypot(s.clientX - m.clientX, s.clientY - m.clientY);
    function _t(s, m, f) {
      if (s.touches.length < 2) return;
      const _ = m.windows[f];
      if (!_.open) return;
      const h = S.get(`${m.id}|${f}`);
      if (!h) return;
      const [T, P] = s.touches, H = yt(T, P);
      if (!(H > 0)) return;
      const O = h.getBoundingClientRect(), ne = me();
      fe?.(), pe?.(), _.width = O.width, _.height = O.height, _.left = O.left, _.top = O.top, _.maxHeight = Math.max(_.height, ne.height - _.top - j), V = {
        key: `${m.id}|${f}`,
        state: _,
        startDistance: H,
        startWidth: O.width,
        startHeight: O.height,
        startLeft: O.left,
        startTop: O.top
      }, je(m, f), s.cancelable && s.preventDefault();
    }
    function dt(s, m, f) {
      if (!V || V.key !== `${m.id}|${f}`) return;
      if (s.touches.length < 2) {
        V = null;
        return;
      }
      s.cancelable && s.preventDefault();
      const [_, h] = s.touches, T = yt(_, h);
      if (!(T > 0)) return;
      const { state: P, startDistance: H, startWidth: O, startHeight: ne, startLeft: oe, startTop: ee } = V, Y = T / H, a = me(), w = j, C = Math.max(1, a.width - w * 2), A = Math.max(1, a.height - w * 2), te = Math.min(ie, C), et = Math.min(ue, A), tt = z(O * Y, te, C), Bt = z(ne * Y, et, A), wi = oe + O / 2, yi = ee + ne / 2;
      P.width = tt, P.height = Bt, P.left = z(wi - tt / 2, w, Math.max(w, a.width - tt - w)), P.top = z(yi - Bt / 2, w, Math.max(w, a.height - Bt - w)), P.maxHeight = Math.max(Bt, a.height - P.top - w);
    }
    function Ke(s) {
      V && (!s.touches || s.touches.length < 2) && (V = null);
    }
    function un() {
      fe?.(), fe = null, pe?.(), pe = null, V = null;
      for (const s of d.value)
        s.windows && (s.windows.skill.open = !1, s.windows.card.open = !1);
    }
    function Nt(s) {
      s.showLines = !s.showLines;
    }
    function Ct(s, m) {
      const f = u.value;
      if (f && f.skill === s && f.line === m) {
        De.stopPreviewAudio();
        return;
      }
      De.playSkillLineAudio(s, t.name, m, hn());
    }
    function hn() {
      const s = window.whichWaySave?.hasChar?.(t.name) === !0 ? le.getCurentSkin(t.name) : t.name;
      return { name: t.name, skin: { name: s }, tempname: [s] };
    }
    function Ot(s) {
      if (Qe(s)) {
        De.stopPreviewAudio();
        return;
      }
      De.playSkillAudio(s, t.name);
    }
    function Qe(s) {
      return u.value?.skill === s;
    }
    function Ht(s, m) {
      const f = u.value;
      return f?.skill === s && f?.line === m;
    }
    function kt(s) {
      s.auto = !s.auto, s.auto ? ye.config.autoskilllist.remove(s.id) : ye.config.autoskilllist.add(s.id), tn.saveConfig("autoskilllist", ye.config.autoskilllist);
    }
    return In(async () => {
      d.value = lt(), await nn(), ct(), c = new E(l.value, {
        draggable: ".skillWrapper",
        animation: 150,
        handle: ".dragHandle"
      }), window.addEventListener("resize", re), window.visualViewport?.addEventListener?.("resize", re), k = De.onPreviewChange(() => {
        const s = De.getPreviewTarget();
        u.value = s && s.name === t.name ? s : null;
      });
    }), Kn(() => {
      un(), window.removeEventListener("resize", re), window.visualViewport?.removeEventListener?.("resize", re), c?.destroy?.(), c = null, b.clear(), S.clear(), o.clear(), k?.(), k = null, De.getPreviewTarget()?.name === t.name && De.stopPreviewAudio();
    }), _i(() => {
      Uo();
    }), (s, m) => (g(), y("div", {
      ref_key: "listEl",
      ref: l,
      class: "skillList"
    }, [
      (g(!0), y(J, null, ce(d.value, (f, _) => (g(), y("div", {
        key: _,
        class: "skillWrapper"
      }, [
        p("div", to, [
          m[0] || (m[0] = p("div", { class: "dragHandle" }, "≡", -1)),
          p("div", no, $(f.label), 1),
          p("div", {
            class: X(["audioBtn", { audioBtnPlaying: Qe(f.id) }]),
            onClick: (h) => Ot(f.id)
          }, null, 10, io),
          p("div", {
            class: X(["lineBtn", { lineBtnOpened: f.showLines }]),
            onClick: (h) => Nt(f)
          }, null, 10, oo),
          f.frequent !== void 0 ? (g(), y("div", {
            key: 0,
            class: X(["autoSkill", f.auto ? "autoSkillOpened" : "autoSkillClosed"]),
            onClick: (h) => kt(f)
          }, " 自动发动 ", 10, ao)) : B("", !0)
        ]),
        p("div", {
          class: "skillInfo",
          innerHTML: f.info
        }, null, 8, ro),
        Rt(p("div", so, [
          f.audioEntries.length ? B("", !0) : (g(), y("div", lo, "无台词")),
          (g(!0), y(J, null, ce(f.audioEntries, (h) => (g(), y("div", {
            key: h.index,
            class: "lineItem"
          }, [
            p("div", {
              class: X(["linePlayBtn", { linePlayBtnPlaying: Ht(f.id, h.index) }]),
              onClick: (T) => Ct(f.id, h.index)
            }, null, 10, co),
            f.audioEntries.length > 1 ? (g(), y("span", uo, $(h.index + 1) + ".", 1)) : B("", !0),
            h.text ? (g(), y("span", {
              key: 1,
              class: "lineText",
              innerHTML: h.text
            }, null, 8, ho)) : (g(), y("span", fo, "无台词"))
          ]))), 128))
        ], 512), [
          [jt, f.showLines]
        ]),
        f.derivations.length ? (g(), y("div", po, [
          p("div", {
            class: X(["derivationTitle", { derivationTitleFolded: Ze(f, "skill") }]),
            onClick: (h) => Ne(f, "skill", h)
          }, " 衍生技能 ", 10, mo),
          (g(), Xe(On, {
            to: be(i),
            disabled: be(n) !== "window"
          }, [
            Rt(p("div", {
              ref_for: !0,
              ref: (h) => M(f.id + "|skill", h),
              class: X(["derivationBody", { derivationWindow: be(n) === "window" }]),
              style: xe(Oe(f, "skill")),
              onPointerdown: (h) => je(f, "skill"),
              onTouchstart: (h) => _t(h, f, "skill"),
              onTouchmove: (h) => dt(h, f, "skill"),
              onTouchend: (h) => Ke(h),
              onTouchcancel: (h) => Ke(h)
            }, [
              p("div", vo, [
                be(n) === "window" ? (g(), y("div", {
                  key: 0,
                  class: "derivationWindowBar",
                  onPointerdown: (h) => At(h, f, "skill")
                }, [
                  p("span", yo, $(f.label) + " · 衍生技能", 1),
                  p("span", {
                    class: "derivationWindowClose",
                    title: "关闭",
                    onClick: We((h) => Ie(f, "skill"), ["stop"])
                  }, "×", 8, _o)
                ], 40, wo)) : B("", !0),
                (g(!0), y(J, null, ce(f.derivations, (h) => (g(), y("div", {
                  key: h.id,
                  class: "derivationItem"
                }, [
                  p("div", Co, [
                    p("div", ko, $(h.label), 1),
                    p("div", {
                      class: X(["audioBtn", { audioBtnPlaying: Qe(h.id) }]),
                      onClick: (T) => Ot(h.id)
                    }, null, 10, bo),
                    p("div", {
                      class: X(["lineBtn lineBtnSmall", { lineBtnOpened: h.showLines }]),
                      onClick: (T) => Nt(h)
                    }, null, 10, So),
                    h.frequent !== void 0 ? (g(), y("div", {
                      key: 0,
                      class: X(["autoSkill", h.auto ? "autoSkillOpened" : "autoSkillClosed"]),
                      onClick: (T) => kt(h)
                    }, " 自动发动 ", 10, Do)) : B("", !0)
                  ]),
                  p("div", {
                    class: "derivationInfo",
                    innerHTML: h.info
                  }, null, 8, To),
                  Rt(p("div", xo, [
                    h.audioEntries.length ? B("", !0) : (g(), y("div", Eo, "无台词")),
                    (g(!0), y(J, null, ce(h.audioEntries, (T) => (g(), y("div", {
                      key: T.index,
                      class: "lineItem"
                    }, [
                      p("div", {
                        class: X(["linePlayBtn", { linePlayBtnPlaying: Ht(h.id, T.index) }]),
                        onClick: (P) => Ct(h.id, T.index)
                      }, null, 10, Mo),
                      h.audioEntries.length > 1 ? (g(), y("span", Po, $(T.index + 1) + ".", 1)) : B("", !0),
                      T.text ? (g(), y("span", {
                        key: 1,
                        class: "lineText",
                        innerHTML: T.text
                      }, null, 8, Io)) : (g(), y("span", Wo, "无台词"))
                    ]))), 128))
                  ], 512), [
                    [jt, h.showLines]
                  ])
                ]))), 128))
              ]),
              be(n) === "window" ? (g(), y(J, { key: 0 }, ce(Ge, (h) => p("div", {
                key: h,
                class: X(["derivationResizeHandle", "derivationResize-" + h]),
                onPointerdown: We((T) => Je(T, f, "skill", h), ["stop", "prevent"])
              }, null, 42, $o)), 64)) : B("", !0)
            ], 46, go), [
              [jt, !Ze(f, "skill")]
            ])
          ], 8, ["to", "disabled"]))
        ])) : B("", !0),
        f.cards.length ? (g(), y("div", Ao, [
          p("div", {
            class: X(["derivationTitle", { derivationTitleFolded: Ze(f, "card") }]),
            onClick: (h) => Ne(f, "card", h)
          }, " 衍生卡牌 ", 10, Lo),
          (g(), Xe(On, {
            to: be(i),
            disabled: be(n) !== "window"
          }, [
            Rt(p("div", {
              ref_for: !0,
              ref: (h) => M(f.id + "|card", h),
              class: X(["derivationBody", { derivationWindow: be(n) === "window", derivationWindowCard: be(n) === "window" }]),
              style: xe(Oe(f, "card")),
              onPointerdown: (h) => je(f, "card"),
              onTouchstart: (h) => _t(h, f, "card"),
              onTouchmove: (h) => dt(h, f, "card"),
              onTouchend: (h) => Ke(h),
              onTouchcancel: (h) => Ke(h)
            }, [
              p("div", Oo, [
                be(n) === "window" ? (g(), y("div", {
                  key: 0,
                  class: "derivationWindowBar",
                  onPointerdown: (h) => At(h, f, "card")
                }, [
                  p("span", Bo, $(f.label) + " · 衍生卡牌", 1),
                  p("span", {
                    class: "derivationWindowClose",
                    title: "关闭",
                    onClick: We((h) => Ie(f, "card"), ["stop"])
                  }, "×", 8, Ro)
                ], 40, Ho)) : B("", !0),
                (g(!0), y(J, null, ce(f.cards, (h) => (g(), y("div", {
                  key: h.id,
                  class: "derivationCardItem"
                }, [
                  p("div", {
                    class: "derivationCards buttons",
                    ref_for: !0,
                    ref: (T) => I(f.id + "|" + h.id, T)
                  }, null, 512),
                  p("div", jo, [
                    p("div", Fo, $(h.label), 1),
                    p("div", {
                      class: "derivationInfo",
                      innerHTML: h.info
                    }, null, 8, Xo)
                  ])
                ]))), 128))
              ]),
              be(n) === "window" ? (g(), y(J, { key: 0 }, ce(Ge, (h) => p("div", {
                key: h,
                class: X(["derivationResizeHandle", "derivationResize-" + h]),
                onPointerdown: We((T) => Je(T, f, "card", h), ["stop", "prevent"])
              }, null, 42, zo)), 64)) : B("", !0)
            ], 46, No), [
              [jt, !Ze(f, "card")]
            ])
          ], 8, ["to", "disabled"]))
        ])) : B("", !0)
      ]))), 128))
    ], 512));
  }
}, qo = /* @__PURE__ */ st(Vo, [["__scopeId", "data-v-a48fb844"]]), Zo = { class: "skinList" }, Jo = ["onClick"], Ko = { class: "skinAvatorWrapper" }, Qo = { class: "skinTextWrapper" }, ea = { class: "skinText" }, ta = {
  key: 0,
  class: "skinSelectedSJZX"
}, na = {
  __name: "SkinPanel",
  props: { name: { type: String, required: !0 } },
  emits: ["skinChange"],
  setup(e, { emit: t }) {
    const n = e, i = t, o = W(() => {
      const c = le.getCharacterSkin(n.name) || {};
      return Object.keys(c).map((d) => ({ name: d, path: c[d] }));
    }), r = F(le.getCurentSkin(n.name));
    function l(c) {
      c.name !== r.value && le.setCharacterSkin(n.name, c.name) && (r.value = c.name, i("skinChange", { skinName: c.name, path: c.path }));
    }
    return (c, d) => (g(), y("div", Zo, [
      (g(!0), y(J, null, ce(o.value, (u) => (g(), y("div", {
        key: u.name,
        class: X(["skinListWrapper", { skinListSelectedWrapper: u.name === r.value }]),
        onClick: (k) => l(u)
      }, [
        p("div", Ko, [
          p("div", {
            class: "imageSkin",
            style: xe({ backgroundImage: `url('${u.path}')` })
          }, null, 4)
        ]),
        p("div", Qo, [
          p("div", ea, $(u.name), 1)
        ]),
        u.name === r.value ? (g(), y("div", ta)) : B("", !0)
      ], 10, Jo))), 128))
    ]));
  }
}, ia = /* @__PURE__ */ st(na, [["__scopeId", "data-v-7d4d9e46"]]), oa = { class: "moduleList" }, aa = ["onClick"], ra = { class: "modulesTitle" }, sa = { class: "modulesInfoWrapper" }, la = { class: "modulesInfo" }, ca = ["innerHTML"], da = ["innerHTML"], ua = {
  key: 1,
  class: "modulesSelectedSJZX"
}, ha = {
  __name: "ModulePanel",
  props: { name: { type: String, required: !0 } },
  setup(e) {
    const t = e, n = F(0), i = W(() => {
      n.value;
      const c = Zt.getCharModules(t.name, !1) || {};
      return Object.keys(c).map((d) => {
        const u = c[d];
        return {
          id: d,
          name: u.name,
          url: u.url,
          intro: (Array.isArray(u.intro) ? u.intro : [u.intro]).filter(Boolean),
          effectIntro: l(u.effect?.intro)
        };
      });
    }), o = W(() => (n.value, Zt.getCharModules(t.name)?.id));
    function r(c) {
      c !== o.value && (Zt.setCharModules(t.name, c), n.value++, qt.showToast("[驶舰之向] 更换模组后部分效果可能需要重启才能生效"));
    }
    function l(c) {
      return c ? (Array.isArray(c) ? c : [c]).map((u) => typeof u == "function" ? u() : u).join("<br>") : "";
    }
    return (c, d) => (g(), y("div", oa, [
      (g(!0), y(J, null, ce(i.value, (u) => (g(), y("div", {
        key: u.id,
        class: X(["charModulesWrapper", { modulesSelectedWrapper: u.id === o.value }]),
        onClick: (k) => r(u.id)
      }, [
        p("div", ra, $(u.name), 1),
        p("div", sa, [
          p("div", {
            class: "modulesImage",
            style: xe({ backgroundImage: `url('${u.url}')` })
          }, null, 4),
          p("div", la, [
            (g(!0), y(J, null, ce(u.intro, (k, b) => (g(), y("div", {
              key: b,
              class: "infoText",
              innerHTML: k
            }, null, 8, ca))), 128))
          ])
        ]),
        u.effectIntro ? (g(), y(J, { key: 0 }, [
          d[0] || (d[0] = p("div", { class: "modulesEffectTitle" }, "模组效果", -1)),
          p("div", {
            class: "modulesEffectInfo",
            innerHTML: u.effectIntro
          }, null, 8, da)
        ], 64)) : B("", !0),
        u.id === o.value ? (g(), y("div", ua)) : B("", !0)
      ], 10, aa))), 128))
    ]));
  }
}, fa = /* @__PURE__ */ st(ha, [["__scopeId", "data-v-e86d65dc"]]), pa = ["title"], ma = { class: "achImage" }, ga = ["src", "alt"], va = { class: "achInfo" }, wa = { class: "achName" }, ya = {
  key: 0,
  class: "achCondition"
}, _a = {
  key: 1,
  class: "achChar"
}, Ca = {
  key: 1,
  class: "achCondition"
}, ka = {
  __name: "AchievementCard",
  props: {
    /** 成就数据（注册表条目） */
    item: { type: Object, required: !0 },
    /** 是否已解锁 */
    unlocked: { type: Boolean, required: !0 },
    /** 是否显示关联干员的名字（干员卡简介里本身就是该干员，不需要重复） */
    showChar: { type: Boolean, default: !0 }
  },
  setup(e) {
    const t = e, n = (b) => String(b ?? "").replace(/<[^>]+>/g, ""), i = W(() => n(t.item.name)), o = Ti(xi), r = W(() => t.unlocked ? Ei(t.item.id) : o), l = W(() => !t.unlocked && t.item.hidden ? "『???』" : i.value.startsWith("『") ? i.value : `『${i.value}』`), c = W(() => t.item.hidden ? "这是一个隐藏成就" : n(t.item.condition || "")), d = W(() => t.unlocked ? Bn(t.item) : []), u = W(() => {
      if (!t.showChar || !t.item.relation || t.item.char === !1) return "";
      const b = n(_e.translation(t.item.relation));
      return b && b !== t.item.relation ? b : "";
    }), k = W(() => {
      if (!t.unlocked && t.item.hidden) return `『???』
这是一个隐藏成就`;
      const b = [n(t.item.name)];
      return t.item.condition && b.push(n(t.item.condition)), t.unlocked && b.push(...Bn(t.item)), b.join(`
`);
    });
    return (b, I) => (g(), y("div", {
      class: X(["achievementBox", { hiddenBox: e.unlocked && e.item.hidden, lockedBox: !e.unlocked }]),
      title: k.value
    }, [
      p("div", ma, [
        p("img", {
          src: r.value,
          alt: e.unlocked ? i.value : ""
        }, null, 8, ga)
      ]),
      p("div", va, [
        p("div", wa, $(l.value), 1),
        e.unlocked ? (g(), y(J, { key: 0 }, [
          e.item.condition ? (g(), y("div", ya, $(n(e.item.condition)), 1)) : B("", !0),
          (g(!0), y(J, null, ce(d.value, (S, M) => (g(), y("div", {
            key: M,
            class: "achIntro"
          }, $(S), 1))), 128)),
          e.showChar && u.value ? (g(), y("div", _a, $(u.value), 1)) : B("", !0)
        ], 64)) : (g(), y("div", Ca, $(c.value), 1))
      ])
    ], 10, pa));
  }
}, ba = /* @__PURE__ */ st(ka, [["__scopeId", "data-v-4b951053"]]), Sa = { class: "charInfoWrapper" }, Da = ["innerHTML"], Ta = { class: "gloryList" }, xa = {
  __name: "ResumePanel",
  props: { name: { type: String, required: !0 } },
  setup(e) {
    const t = e, n = W(() => _e.characterIntro(t.name) || ""), i = W(() => Mi().filter((o) => o.relation === t.name));
    return (o, r) => (g(), y("div", Sa, [
      r[1] || (r[1] = p("div", { class: "charTitle" }, "干员档案", -1)),
      p("div", {
        class: "charInfo",
        innerHTML: n.value
      }, null, 8, Da),
      i.value.length ? (g(), y(J, { key: 0 }, [
        r[0] || (r[0] = p("div", { class: "charTitle" }, "光荣之路", -1)),
        p("div", Ta, [
          (g(!0), y(J, null, ce(i.value, (l) => (g(), Xe(ba, {
            key: l.id,
            item: l,
            unlocked: be(Pi)(l.id),
            "show-char": !1
          }, null, 8, ["item", "unlocked"]))), 128))
        ])
      ], 64)) : B("", !0)
    ]));
  }
}, Ea = /* @__PURE__ */ st(xa, [["__scopeId", "data-v-c4979f2f"]]), ui = "characterCardBackgroundSource", Ma = {
  featured: "精选",
  all: "全部"
};
function Pa() {
  return rt.config(ui) === "all" ? "all" : "featured";
}
const Ia = { class: "backgroundPanel" }, Wa = {
  key: 0,
  class: "backgroundLoading"
}, $a = {
  key: 1,
  class: "backgroundLoading"
}, Aa = { class: "backgroundList" }, La = ["onClick"], Na = ["src"], Oa = { class: "backgroundText" };
let kn = null;
const Ha = {
  __name: "BackgroundPanel",
  props: {
    /** 当前选中的背景值（`<scheme>:<相对路径>`） */
    value: { type: String, default: "" }
  },
  emits: ["select"],
  setup(e, { emit: t }) {
    const n = t, i = F([]), o = F(!0), r = { dir: "dybg:", prefix: "dybg:" }, l = {
      featured: [r],
      all: [r, { dir: "ui:background/", prefix: "ui:background/" }, { dir: "bg:", prefix: "bg:" }]
    };
    return In(async () => {
      const c = Pa();
      if (kn?.mode === c) {
        i.value = kn.list, o.value = !1;
        return;
      }
      try {
        const d = Ii.getBackgroundData?.() || {}, u = [];
        for (const { dir: k, prefix: b } of l[c]) {
          const S = ((await Ce.getFileTree(k, 0))?.files || []).slice().sort((M, K) => M.name.localeCompare(K.name));
          for (const M of S) {
            const K = b + M.name, ie = M.name.replace(/\.[^.]+$/, "");
            u.push({ value: K, url: Ce.compilePath(K), label: d[ie] || ie });
          }
        }
        kn = { mode: c, list: u }, i.value = u;
      } catch (d) {
        console.warn("[WhichWay] 读取武将卡背景列表失败：", d);
      } finally {
        o.value = !1;
      }
    }), (c, d) => (g(), y("div", Ia, [
      d[0] || (d[0] = p("div", { class: "backgroundHint" }, "点击选择武将卡背景", -1)),
      o.value ? (g(), y("div", Wa, "正在读取背景列表…")) : i.value.length ? B("", !0) : (g(), y("div", $a, "没有找到可用的背景图片")),
      p("div", Aa, [
        (g(!0), y(J, null, ce(i.value, (u) => (g(), y("div", {
          key: u.value,
          class: X(["backgroundItem", { backgroundSelected: u.value === e.value }]),
          onClick: (k) => n("select", u.value)
        }, [
          p("img", {
            class: "backgroundPreview",
            src: u.url,
            loading: "lazy",
            decoding: "async",
            fetchpriority: "low",
            alt: ""
          }, null, 8, Na),
          p("div", Oa, $(u.label), 1)
        ], 10, La))), 128))
      ])
    ]));
  }
}, Ba = /* @__PURE__ */ st(Ha, [["__scopeId", "data-v-d493a85a"]]), hi = F(0), Ra = ["static", "dynamic"], Et = Object.freeze({ x: 0, y: 0, scale: 1 }), fi = 0.2, pi = 5, Mn = "json:charCardPos.json", ja = "charCardPos.json", An = 2;
let $e = {}, qn = !1, bt = null;
const mi = F(0);
function Ln() {
  mi.value++;
}
function bn(e, t) {
  const n = typeof e == "number" ? e : Number(e);
  return Number.isFinite(n) ? n : t;
}
function Fa(e, t, n) {
  return Math.max(t, Math.min(n, e));
}
function dn(e) {
  return e === "static" || e === "dynamic";
}
function Pn(e) {
  return {
    x: bn(e?.x, Et.x),
    y: bn(e?.y, Et.y),
    scale: Fa(bn(e?.scale, Et.scale), fi, pi)
  };
}
function Ut(e, t, n) {
  if (!e || !t || !dn(n)) return { ...Et };
  const i = $e[e]?.[n]?.[t];
  return i ? { ...i } : { ...Et };
}
function os(e, t, n) {
  return !e || !t || !dn(n) ? !1 : Object.prototype.hasOwnProperty.call($e[e]?.[n] ?? {}, t);
}
function as() {
  return $e;
}
function Xa(e, t, n, i) {
  const o = Pn(i);
  if (!e || !t || !dn(n)) return o;
  const r = $e[e] ??= {}, l = r[n] ??= {};
  return l[t] = o, Ln(), vi(), { ...o };
}
function za(e, t, n) {
  if (!e || !t || !dn(n)) return !1;
  const i = $e[e], o = i?.[n];
  return !o || !Object.prototype.hasOwnProperty.call(o, t) ? !1 : (delete o[t], Object.keys(o).length === 0 && delete i[n], Object.keys(i).length === 0 && delete $e[e], Ln(), vi(), !0);
}
function rs() {
  return JSON.stringify({ schema: An, data: $e }, null, "	");
}
function Ya() {
  return qn ? Promise.resolve() : bt || (bt = (async () => {
    try {
      if (!await Ce.exsitFile(Mn, "file")) return;
      const e = await Ce.readFile(Mn), t = e?.data;
      if (!t || typeof t != "object") return;
      const n = e.schema !== An, i = {};
      for (const o of Object.keys(t)) {
        const r = t[o];
        if (!r || typeof r != "object") continue;
        const l = {};
        if (n) {
          const c = {};
          for (const d of Object.keys(r)) {
            const u = r[d];
            !u || typeof u != "object" || (c[d] = Pn(u));
          }
          if (Object.keys(c).length) {
            l.static = c, l.dynamic = {};
            for (const d of Object.keys(c)) l.dynamic[d] = { ...c[d] };
          }
        } else
          for (const c of Ra) {
            const d = r[c];
            if (!d || typeof d != "object") continue;
            const u = {};
            for (const k of Object.keys(d)) {
              const b = d[k];
              !b || typeof b != "object" || (u[k] = Pn(b));
            }
            Object.keys(u).length && (l[c] = u);
          }
        Object.keys(l).length && (i[o] = l);
      }
      $e = i;
    } catch (e) {
      console.error("[whichWayCharCardPos] 读取 charCardPos.json 失败，本次按默认位置显示", e);
    } finally {
      qn = !0, bt = null, Ln();
    }
  })(), bt);
}
let Pt, Nn = !1;
function gi() {
  Pt = void 0, Nn = !1, Ce.writeFileAsJson({ schema: An, data: $e }, "json:", ja).then(() => {
    rt.isDeveloperMode() && console.log("[whichWayCharCardPos] 已写入", Ce.compilePath(Mn), "共", Object.keys($e).length, "名干员");
  }).catch((e) => {
    console.error("[whichWayCharCardPos] 保存 charCardPos.json 失败", e);
  });
}
function vi() {
  Nn = !0, clearTimeout(Pt), Pt = setTimeout(gi, 300);
}
function Gt() {
  !Nn && Pt === void 0 || (clearTimeout(Pt), gi());
}
const Ua = {
  key: 0,
  class: "camplogo-wrapper"
}, Ga = {
  key: 0,
  class: "group-text"
}, Va = {
  key: 1,
  class: "topMenu-wrapper"
}, qa = { class: "imageBox" }, Za = ["src"], Ja = ["onClick"], Ka = { class: "btn-enSJZX" }, Qa = { class: "btn-cnSJZX" }, er = { class: "btnImage-wrapper" }, tr = ["src"], nr = {
  key: 2,
  class: "skinnameAudio-wrapper"
}, ir = { class: "skinnameWrapper" }, or = { class: "titleWrapper" }, ar = { class: "imageWrapper" }, rr = ["src"], sr = { class: "textWrapper" }, lr = { class: "designerWrapper" }, cr = { class: "titleWrapper" }, dr = { class: "imageWrapper" }, ur = ["src"], hr = { class: "textWrapper" }, fr = { class: "audioTitleWrapper" }, pr = { class: "imageWrapper" }, mr = ["src"], gr = { class: "textWrapper" }, vr = ["src"], wr = { class: "content" }, yr = ["onClick"], _r = { class: "selectTextSJZX" }, Cr = {
  key: 3,
  class: "charName-wrapper"
}, kr = { class: "charNameTitleWrapper" }, br = ["innerHTML"], Sr = ["innerHTML"], Dr = { class: "hpWrapper" }, Tr = { class: "hpNumWrapper" }, xr = { class: "hpNumText" }, Er = {
  key: 0,
  class: "hpNumWrapper"
}, Mr = { class: "hpNumText" }, Pr = { class: "buttonText" }, Ir = {
  key: 7,
  class: "displayArenaSJZX"
}, Wr = {
  key: 8,
  class: "UseLLMTips-wrapper"
}, $r = { class: "LLM-wrapper" }, Ar = { class: "LLM-Icon" }, Lr = ["src"], Nr = { class: "LLM-Text" }, Or = { class: "charCardAdjustLine" }, Hr = { class: "charCardAdjustLine" }, Br = { class: "charCardAdjustButtons" }, Vt = "ui:background/default.png", Sn = 52, Dn = 1, Rr = {
  __name: "CharacterCard",
  props: {
    /** 武将名（char id） */
    name: { type: String, required: !0 },
    /** 关闭回调：由 WhichWayCharacterCard 卸载应用并复原 */
    onClose: { type: Function, default: null },
    /** 预览模式：只保留背景与立绘/动皮，不挂载菜单、右侧面板、音频等交互，供开发面板复用同一张卡 */
    preview: { type: Boolean, default: !1 },
    /** 预览皮肤名（preview=true 时生效） */
    previewSkin: { type: String, default: "" },
    /** 预览是否展示动皮（preview=true 时生效；对应皮肤没有动皮数据时自动回退静皮） */
    previewDynamic: { type: Boolean, default: !1 },
    /** 预览模式下是否处于拖拽调整状态（由面板开关控制，避免预览卡自己抢 F 键） */
    previewAdjust: { type: Boolean, default: !1 }
  },
  setup(e) {
    const t = e, n = F(rt.config("characterCardBackground") || Vt), i = F(n.value), o = F(!1), r = W(() => Ce.compilePath(i.value)), l = W(() => ({ backgroundImage: `url("${o.value ? Ce.compilePath(Vt) : r.value}")` })), c = F("skill"), d = (a) => Ce.compilePath(`ui:${a}`), u = (a) => Ce.compilePath(`logo:${a}`), k = W(() => {
      const a = ki(t.name), w = _e.character(t.name), C = w?.whichWay?.arknight?.camp, A = bi(w?.group, rt.getCharExtConfig(t.name)?.reallyGroup, C), te = C || A?.logo || A?.reallyGroup, et = A?.filter ?? !!te;
      return te ? { useFilter: et, logoUrl: `${Ce.extDir}image/camplogo/arknight/${te}.png`, text: "" } : a ? { useFilter: et, logoUrl: `${Ce.extDir}image/camplogo/noname/name_${a}.png`, text: "" } : { useFilter: !1, logoUrl: "", text: ye.translate[w?.group] || "" };
    }), b = W(() => ye.characterTitle[t.name] || ""), I = W(() => (hi.value, _e.slimNameHorizontal(t.name) || _e.translation(t.name))), S = W(() => {
      const { maxHp: a = 0, hp: w = 0, hujia: C = 0 } = _e.character(t.name) || {};
      return { maxHp: a, hp: w, hujia: C };
    }), M = F(null), K = F(null);
    let ie = null;
    function G() {
      const a = M.value, w = K.value;
      if (!a || !w) return;
      const C = a.clientWidth;
      if (!C) return;
      w.style.fontSize = `${Sn}px`;
      const A = w.scrollWidth;
      if (!A) return;
      let te = Sn;
      if (A > C)
        for (te = Math.max(Dn, Sn * C / A), te = Math.floor(te * 100) / 100, w.style.fontSize = `${te}px`; te > Dn && w.scrollWidth > C; )
          te = Math.max(Dn, te - 0.25), w.style.fontSize = `${te}px`;
    }
    fn(I, () => nn(G));
    const j = W(() => {
      const a = [
        { key: "resume", en: "QUIT", cn: "简介", image: "resume.png" },
        { key: "skill", en: "SKILL", cn: "技能", image: "skill.png" },
        { key: "skin", en: "SKIN", cn: "皮肤", image: "skin.png" }
      ];
      return Zt.getCharModules(t.name, !1) && a.push({ key: "mode", en: "MODE", cn: "模组", image: "mode.png" }), a.push({ key: "background", en: "BG", cn: "背景", image: "back_switch.png" }), a;
    }), Q = t.preview ? t.previewSkin || le.getCurentSkin(t.name) : le.getCurentSkin(t.name), R = F(Q), Me = W(() => Si(t.name).join("、")), Be = F(null), fe = F(null), pe = F(null), V = F(null);
    function Ge(a, w) {
      return t.preview ? le.getCharacterSkin(a, w)?.path || le.getCurrentSkinPath(a) : le.getCurrentSkinPath(a);
    }
    const ue = F(Ge(t.name, Q)), Ve = W(() => {
      const a = ue.value;
      return { backgroundImage: a.startsWith("url") ? a : `url("${a}")` };
    }), me = W(() => window.whichWaySave.hasChar(t.name) && !Hn.isArknght(t.name)), z = F(!1), Ae = F(!1);
    function qe() {
      const a = t.preview ? R.value : le.getCurentSkin(t.name);
      z.value = !!ut.getSkinData(t.name, a), Ae.value = t.preview ? !!t.previewDynamic : ut.isEnabledSkin(t.name, a);
    }
    const Pe = W(() => z.value ? t.preview ? !!t.previewDynamic : Ae.value && ut.needEnable() : !1), Le = W(() => Pe.value ? "dynamic" : "static"), wt = W(() => Pe.value ? V.value : Be.value);
    async function lt() {
      if (await nn(), t.preview) {
        if (!Pe.value || !V.value) return;
        await ut.updateDycBySkin(t.name, R.value, V.value, "default", !0);
        return;
      }
      wt.value && await ut.updateDyc(t.name, wt.value);
    }
    fn(
      () => [t.preview ? t.name : "", t.preview ? t.previewSkin : "", t.preview ? t.previewDynamic : !1],
      async () => {
        if (!t.preview) return;
        const a = t.previewSkin || le.getCurentSkin(t.name);
        R.value = a, ue.value = Ge(t.name, a), qe(), await lt();
      }
    );
    const ct = W(() => (mi.value, Ut(t.name, R.value, Le.value))), Ze = W(() => {
      const a = ct.value;
      return {
        transform: `translate(${(a.x * 100).toFixed(4)}%, ${(a.y * 100).toFixed(4)}%)`,
        transformOrigin: "center center",
        "--char-card-scale": String(a.scale)
      };
    }), Ne = F(!1), Re = W(() => t.preview ? !!t.previewAdjust : Ne.value), $t = F(null), re = /* @__PURE__ */ new Map();
    let Ie = 0;
    function je() {
      return (Pe.value ? pe.value : fe.value) || null;
    }
    function Oe(a) {
      Xa(t.name, R.value, Le.value, a);
    }
    function At(a, w) {
      const C = je();
      if (!C) return;
      const A = C.clientWidth, te = C.clientHeight;
      if (!A || !te) return;
      const et = tn.documentZoom || 1, tt = Ut(t.name, R.value, Le.value);
      Oe({ x: tt.x + a / et / A, y: tt.y + w / et / te, scale: tt.scale });
    }
    function Je(a) {
      const w = Ut(t.name, R.value, Le.value), C = Math.min(pi, Math.max(fi, w.scale * a));
      C !== w.scale && Oe({ x: w.x, y: w.y, scale: C });
    }
    function Lt() {
      const a = [...re.values()];
      return a.length < 2 ? 0 : Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
    }
    function yt(a) {
      if (!(a.pointerType === "mouse" && a.button !== 0)) {
        a.preventDefault(), a.stopPropagation(), re.set(a.pointerId, { x: a.clientX, y: a.clientY }), re.size === 2 && (Ie = Lt());
        try {
          a.currentTarget.setPointerCapture?.(a.pointerId);
        } catch {
        }
      }
    }
    function _t(a) {
      const w = re.get(a.pointerId);
      if (w) {
        if (a.preventDefault(), re.set(a.pointerId, { x: a.clientX, y: a.clientY }), re.size >= 2) {
          const C = Lt();
          Ie > 0 && C > 0 && Je(C / Ie), Ie = C;
          return;
        }
        At(a.clientX - w.x, a.clientY - w.y);
      }
    }
    function dt(a) {
      if (re.has(a.pointerId)) {
        re.delete(a.pointerId);
        try {
          a.currentTarget.releasePointerCapture?.(a.pointerId);
        } catch {
        }
        re.size < 2 && (Ie = 0), Gt();
      }
    }
    function Ke(a) {
      a.preventDefault();
      const w = Number(a.deltaY) || 0, C = Math.min(1.25, Math.max(0.8, Math.exp(-w * 2e-3)));
      Je(C);
    }
    function un(a) {
      !t.preview || !Re.value || yt(a);
    }
    function Nt(a) {
      !t.preview || !Re.value || _t(a);
    }
    function Ct(a) {
      !t.preview || !Re.value || dt(a);
    }
    function hn(a) {
      !t.preview || !Re.value || Ke(a);
    }
    function Ot() {
      const a = za(t.name, R.value, Le.value);
      Gt();
      const w = Le.value === "dynamic" ? "动皮" : "静皮";
      qt.showToast(a ? `[驶舰之向] 已重置 ${R.value} 的${w}立绘调整` : "[驶舰之向] 当前立绘已是默认位置 / 大小", 2e3);
    }
    function Qe() {
      re.clear(), Ie = 0, Ne.value && (Ne.value = !1, Gt());
    }
    function Ht(a) {
      if (!(a instanceof HTMLElement)) return !1;
      if (a.isContentEditable) return !0;
      const w = a.tagName;
      return w === "INPUT" || w === "TEXTAREA" || w === "SELECT";
    }
    function kt(a) {
      if (t.preview || a.repeat || Ht(a.target)) return;
      const w = a.key;
      if (!a.ctrlKey && !a.metaKey && !a.altKey && (w === "f" || w === "F")) {
        a.preventDefault(), a.stopPropagation(), Ne.value ? Qe() : (Ne.value = !0, qt.showToast("[驶舰之向] 已进入武将卡立绘调整：拖动改位置、滚轮缩放、方向键微调，再按 F 退出", 3200));
        return;
      }
      if (!Ne.value) return;
      if (w === "Escape") {
        a.preventDefault(), a.stopPropagation(), Qe();
        return;
      }
      const C = a.shiftKey ? 0.02 : 5e-3, A = Ut(t.name, R.value, Le.value);
      switch (w) {
        case "ArrowLeft":
          a.preventDefault(), Oe({ ...A, x: A.x - C });
          break;
        case "ArrowRight":
          a.preventDefault(), Oe({ ...A, x: A.x + C });
          break;
        case "ArrowUp":
          a.preventDefault(), Oe({ ...A, y: A.y - C });
          break;
        case "ArrowDown":
          a.preventDefault(), Oe({ ...A, y: A.y + C });
          break;
        case "+":
        case "=":
          a.preventDefault(), Je(a.shiftKey ? 1.05 : 1.02);
          break;
        case "-":
        case "_":
          a.preventDefault(), Je(a.shiftKey ? 1 / 1.05 : 1 / 1.02);
          break;
      }
    }
    const s = F(De.getCharacterLang(t.name)), m = W(() => De.getCharacterAvailableLang(t.name) || []), f = W(() => De.getCharacterLang(t.name, !0)), _ = F(!0), h = (a) => Hn.getVoiceLangTranslation(a);
    async function T(a) {
      if (a !== s.value) {
        if (!window.whichWaySave.hasChar(t.name)) {
          qt.showToast("[驶舰之向] 请勿修改非驶舰之向的武将配音！");
          return;
        }
        await De.setCustomAudio(t.name, a), s.value = a;
      }
    }
    async function P({ skinName: a, path: w }) {
      t.preview || (R.value = a, ue.value = le.getCurrentSkinPath(t.name), qe(), await lt(), le.refreshSkin());
    }
    function H(a) {
      if (a === n.value) return;
      n.value = a, o.value = !1, rt.saveConfig("characterCardBackground", a);
      const w = new Image();
      w.decoding = "async", w.src = Ce.compilePath(a);
      const C = () => {
        n.value === a && (o.value = !1, i.value = a);
      }, A = () => {
        n.value === a && (o.value = !0);
      };
      w.decode().then(C, A);
    }
    async function O() {
      if (t.preview) return;
      const a = le.getCurentSkin(t.name);
      await ut.toggleDycSkin(t.name, a), qe(), await lt(), le.refreshSkin();
    }
    function ne() {
      typeof t.onClose == "function" && t.onClose();
    }
    In(async () => {
      if (G(), typeof ResizeObserver == "function" ? (ie = new ResizeObserver(() => G()), M.value && ie.observe(M.value)) : window.addEventListener("resize", G), document.fonts?.ready?.then(() => G()), i.value !== Vt) {
        const a = new Image();
        a.onerror = () => {
          i.value !== Vt && (o.value = !0);
        }, a.src = r.value;
      }
      t.preview || window.addEventListener("keydown", kt, !0), qe(), await lt();
    }), Kn(() => {
      ie?.disconnect(), ie = null, window.removeEventListener("resize", G), window.removeEventListener("keydown", kt, !0), re.clear(), Gt();
    }), fn(
      () => t.previewAdjust,
      (a) => {
        a || (re.clear(), Ie = 0);
      }
    );
    const oe = W(() => Di(t.name)), ee = W(() => oe.value ?? "占位符"), Y = W(() => {
      const a = oe.value?.split("-")[0];
      return u((a || "deepseek") + ".png");
    });
    return (a, w) => (g(), y("div", {
      class: X(["container-CC-SJZX", { charCardAdjustingPreview: e.preview && Re.value }]),
      style: xe(l.value),
      onPointerdown: un,
      onPointermove: Nt,
      onPointerup: Ct,
      onPointercancel: Ct,
      onWheel: hn
    }, [
      e.preview ? B("", !0) : (g(), y("div", Ua, [
        p("div", {
          class: X(["img-def", { arknightCamp: k.value.useFilter }]),
          style: xe(k.value.logoUrl ? { backgroundImage: `url('${k.value.logoUrl}')` } : null)
        }, [
          !k.value.logoUrl && k.value.text ? (g(), y("div", Ga, $(k.value.text), 1)) : B("", !0)
        ], 6)
      ])),
      e.preview ? B("", !0) : (g(), y("div", Va, [
        p("div", {
          class: "btn-back",
          onClick: ne
        }, [
          p("div", qa, [
            p("img", {
              src: d("back.png"),
              alt: ""
            }, null, 8, Za)
          ])
        ]),
        (g(!0), y(J, null, ce(j.value, (C) => (g(), y("div", {
          key: C.key,
          class: X(["btn-background", { "btn-selected-SJZX": c.value === C.key }]),
          onClick: (A) => c.value = C.key
        }, [
          p("div", Ka, $(C.en), 1),
          p("div", Qa, $(C.cn), 1),
          p("div", er, [
            p("img", {
              class: "btn-img",
              src: d(C.image),
              alt: ""
            }, null, 8, tr)
          ])
        ], 10, Ja))), 128))
      ])),
      e.preview ? B("", !0) : (g(), y("div", nr, [
        p("div", ir, [
          p("div", or, [
            p("div", ar, [
              p("img", {
                src: d("painter.png"),
                alt: ""
              }, null, 8, rr)
            ]),
            p("div", sr, $(R.value), 1)
          ])
        ]),
        p("div", lr, [
          p("div", cr, [
            p("div", dr, [
              p("img", {
                class: "imageLimit",
                src: d("designer.png"),
                alt: ""
              }, null, 8, ur)
            ]),
            p("div", hr, $(Me.value), 1)
          ])
        ]),
        p("div", {
          class: "audioWrapper",
          style: xe(_.value ? null : { height: `${(m.value.length + 1) * 50}px` })
        }, [
          p("div", fr, [
            p("div", pr, [
              p("img", {
                src: d("cv.png"),
                alt: ""
              }, null, 8, mr)
            ]),
            p("div", gr, $(f.value), 1),
            p("div", {
              class: "collapseWrapper",
              onClick: w[0] || (w[0] = (C) => _.value = !_.value)
            }, [
              p("img", {
                src: d(_.value ? "plus.png" : "sub.png"),
                style: { height: "50%" },
                alt: ""
              }, null, 8, vr)
            ])
          ]),
          p("div", wr, [
            (g(!0), y(J, null, ce(m.value, (C) => (g(), y("div", {
              key: C,
              class: "selectWrapper",
              onClick: (A) => T(C)
            }, [
              p("div", {
                class: X(C === s.value ? "choice" : "nochoice")
              }, null, 2),
              p("div", {
                class: X(C === s.value ? "choice-contentTextWrapper" : "nochoice-contentTextWrapper")
              }, [
                p("div", _r, $(h(C)), 1)
              ], 2)
            ], 8, yr))), 128))
          ])
        ], 4)
      ])),
      e.preview ? B("", !0) : (g(), y("div", Cr, [
        p("div", kr, [
          p("div", {
            class: "charNameTitle",
            innerHTML: b.value
          }, null, 8, br)
        ]),
        p("div", {
          ref_key: "charNameWrapperEl",
          ref: M,
          class: "charNameTextWrapper"
        }, [
          p("div", {
            ref_key: "charNameTextEl",
            ref: K,
            class: "charNameText",
            innerHTML: I.value
          }, null, 8, Sr)
        ], 512),
        p("div", Dr, [
          S.value.maxHp + S.value.hujia > 6 ? (g(), y(J, { key: 0 }, [
            p("div", Tr, [
              w[4] || (w[4] = p("div", { class: "actualHpSJZX" }, null, -1)),
              p("div", xr, $(S.value.hp) + "/" + $(S.value.maxHp), 1)
            ]),
            S.value.hujia > 0 ? (g(), y("div", Er, [
              w[5] || (w[5] = p("div", { class: "shieldSJZX" }, null, -1)),
              p("div", Mr, $(S.value.hujia), 1)
            ])) : B("", !0)
          ], 64)) : (g(), y(J, { key: 1 }, [
            (g(!0), y(J, null, ce(S.value.maxHp, (C) => (g(), y("div", {
              key: `hp${C}`,
              class: X(C <= S.value.hp ? "actualHpSJZX" : "emptyHpSJZX")
            }, null, 2))), 128)),
            (g(!0), y(J, null, ce(S.value.hujia, (C) => (g(), y("div", {
              key: `shield${C}`,
              class: "shieldSJZX"
            }))), 128))
          ], 64))
        ])
      ])),
      Pe.value ? (g(), y("div", {
        key: 4,
        ref_key: "charDycWrapperEl",
        ref: pe,
        class: "charDycWrapper",
        style: xe(Ze.value)
      }, [
        p("div", {
          ref_key: "charDycEl",
          ref: V,
          class: "charDyc",
          "data-dyc-fit": "contain"
        }, null, 512)
      ], 4)) : (g(), y("div", {
        key: 5,
        ref_key: "charImageWrapperEl",
        ref: fe,
        class: X(["charImageWrapper", { "charImageWrapper-plot": me.value }]),
        style: xe(Ze.value)
      }, [
        p("div", {
          ref_key: "charImageEl",
          ref: Be,
          class: "charImage",
          style: xe(Ve.value)
        }, null, 4)
      ], 6)),
      e.preview ? B("", !0) : (g(), y("div", {
        key: 6,
        class: "charSkinBottomUIWrapper",
        style: xe({ display: z.value ? "" : "none" })
      }, [
        p("div", {
          class: X(["buttonWrapper", { "buttonWrapper-enableSkinBG": Ae.value }]),
          onClick: O
        }, [
          p("div", Pr, $(Ae.value ? "关闭动皮" : "开启动皮"), 1)
        ], 2)
      ], 4)),
      e.preview ? B("", !0) : (g(), y("div", Ir, [
        c.value === "skill" ? (g(), Xe(qo, {
          key: 0,
          name: e.name
        }, null, 8, ["name"])) : c.value === "skin" ? (g(), Xe(ia, {
          key: 1,
          name: e.name,
          onSkinChange: P
        }, null, 8, ["name"])) : c.value === "mode" ? (g(), Xe(fa, {
          key: 2,
          name: e.name
        }, null, 8, ["name"])) : c.value === "background" ? (g(), Xe(Ba, {
          key: 3,
          value: n.value,
          onSelect: H
        }, null, 8, ["value"])) : (g(), Xe(Ea, {
          key: 4,
          name: e.name
        }, null, 8, ["name"]))
      ])),
      !e.preview && oe.value ? (g(), y("div", Wr, [
        p("div", $r, [
          p("div", Ar, [
            p("img", {
              src: Y.value,
              alt: "",
              class: "imageLimit"
            }, null, 8, Lr)
          ]),
          p("div", Nr, $(ee.value), 1)
        ]),
        w[6] || (w[6] = p("div", { class: "LLM-Content" }, "技能代码由AI生成", -1))
      ])) : B("", !0),
      Re.value && !e.preview ? (g(), y("div", {
        key: 9,
        ref_key: "adjustLayerEl",
        ref: $t,
        class: "charCardAdjustLayer",
        onPointerdown: yt,
        onPointermove: _t,
        onPointerup: dt,
        onPointercancel: dt,
        onWheel: We(Ke, ["prevent"]),
        onContextmenu: w[3] || (w[3] = We(() => {
        }, ["prevent"]))
      }, [
        p("div", {
          class: "charCardAdjustHud",
          onPointerdown: w[1] || (w[1] = We(() => {
          }, ["stop"])),
          onWheel: w[2] || (w[2] = We(() => {
          }, ["stop"]))
        }, [
          w[7] || (w[7] = p("div", { class: "charCardAdjustTitle" }, "武将卡立绘调整 · F 模式", -1)),
          p("div", Or, $(e.name) + " · " + $(R.value) + " · " + $(Pe.value ? "动皮" : "静皮"), 1),
          p("div", Hr, " X " + $(ct.value.x.toFixed(3)) + " · Y " + $(ct.value.y.toFixed(3)) + " · 缩放 " + $(ct.value.scale.toFixed(2)) + "× ", 1),
          w[8] || (w[8] = p("div", { class: "charCardAdjustTip" }, "拖动移动 · 滚轮缩放 · 方向键微调位置 · Shift+方向键大步 · +/- 缩放", -1)),
          p("div", Br, [
            p("button", {
              type: "button",
              class: "charCardAdjustBtn",
              onClick: We(Ot, ["stop"])
            }, "重置当前"),
            p("button", {
              type: "button",
              class: "charCardAdjustBtn",
              onClick: We(Qe, ["stop"])
            }, "退出（F）")
          ])
        ], 32)
      ], 544)) : B("", !0)
    ], 38));
  }
}, jr = /* @__PURE__ */ st(Rr, [["__scopeId", "data-v-ce25080b"]]), Zn = "enableWhichWayCharacterCardStyle";
let Jn = !1;
class Fr {
  /** 当前武将卡的 Vue 应用与挂载容器（同一时刻只会存在一张卡） */
  #e = null;
  #t = null;
  constructor() {
    Wi({
      name: "whichWayCharacterCardStyleOverride_add",
      fn() {
        Object.defineProperty(Tn.click, "charactercard", {
          value: Tn.click.charactercard,
          writable: !0,
          configurable: !0,
          enumerable: !0
        }), !Jn && (Jn = !0, Rn.appendHook("ui.click.charactercard", {
          before: function(t, n, i, o, r, l) {
            if (It.shouldUseStyle(t))
              return It.create(t), !1;
          }
        }), Rn.appendHook("game.saveConfig", {
          after: function(t, n) {
            n === "buttoncharacter_prefix" && hi.value++;
          }
        }));
      }
    }), pn({
      name: "whichWayCharacterCardStyleConfig_add",
      priority: 770,
      obj: {
        name: Zn,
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
    }), pn({
      name: "whichWayCharacterCardBackgroundSourceConfig_add",
      priority: 769,
      obj: {
        name: ui,
        options: {
          name: "武将卡背景来源",
          intro: "武将卡「背景」面板扫描哪些目录（精选：仅 dynamicSkin/background，省性能；全部：再加上 image/background 与 image/ui/background）",
          init: "featured",
          item: Ma
        }
      }
    }), pn({
      name: "whichWayCharacterCardDerivationDisplayConfig_add",
      priority: 768,
      obj: {
        name: Qn,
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
    const t = rt.config(Zn);
    return t === !0 ? "all" : t === !1 ? "off" : t === "off" || t === "whichWay" || t === "all" ? t : "whichWay";
  }
  /** 该武将是否应使用驶舰之向武将卡样式 */
  shouldUseStyle(t) {
    const n = this.getStyleMode();
    return n === "off" ? !1 : n === "all" ? !0 : window.whichWaySave.hasChar(t);
  }
  /**
   * 打开某位武将的武将卡。
   *
   * 额外参数（`sourcenode` / `noedit` / `resume` / `avatar` / `audioName`）是引擎 `ui.click.charactercard`
   * 的原始入参，本实现用不到，保留形参只是为了让劫持处的调用签名保持兼容。
   */
  async create(t, n, i, o, r, l) {
    this.#e && this.close(), await Ya(), this.#e && this.close();
    const c = document.createElement("div");
    Object.assign(c.style, {
      //用 fixed 而不是 absolute：fixed 的包含块一定是视口，不受 body/html 高度定义的影响，
      //这样 100%×100% 必定等于整屏（absolute 一旦碰上高度为 auto 的定位祖先就会塌成 0）
      position: "fixed",
      left: "0",
      top: "0",
      width: "100%",
      height: "100%",
      zIndex: "20"
    }), document.body.appendChild(c);
    const d = Ci(jr, {
      name: t,
      onClose: () => this.close()
    });
    d.mount(c), this.#e = d, this.#t = c;
  }
  /** 关闭武将卡：卸载 Vue 应用、移除容器，并让场上玩家头像与动皮同步 */
  close() {
    this.#e?.unmount(), this.#e = null, this.#t?.remove(), this.#t = null, le.refreshSkin(), tn.resume2();
  }
}
const It = new Fr();
$i({
  name: "whichwayCharacterCard_dev",
  fn: () => {
    window.whichWayCharacterCard = It;
  }
});
window.whichWay.register("characterCard", It);
const ss = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  whichWayCharacterCard: It
}, Symbol.toStringTag, { value: "Module" }));
export {
  ba as A,
  jr as C,
  fa as M,
  as as a,
  mi as c,
  Gt as f,
  Ut as g,
  os as h,
  ss as i,
  Ya as l,
  za as r,
  rs as s,
  It as w
};
