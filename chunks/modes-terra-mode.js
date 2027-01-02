import { lib as T, game as c } from "noname";
import { ref as B, computed as k, onMounted as D, onBeforeUnmount as N, openBlock as u, createElementBlock as m, createElementVNode as r, normalizeClass as v, normalizeStyle as x, toDisplayString as E, Fragment as R, renderList as $, createVNode as L, createApp as P } from "vue";
import { _ as S } from "./_plugin-vue_export-helper.js";
import { a as z, g as U } from "./modes-framework-shared.js";
import { m as p } from "./modes-manager-shared.js";
const q = { class: "terra-selection" }, K = { class: "terra-cardBox" }, V = { class: "terra-cardInfo" }, W = { class: "terra-cardName" }, j = { class: "terra-cardDesc" }, F = { class: "terra-dots" }, G = ["onClick"], H = {
  __name: "TerraSelection",
  props: {
    /** 模式条目：{ id, name, desc, cover } */
    items: { type: Array, required: !0 },
    /** 初始选中的模式 id */
    initial: { type: String, default: "" }
  },
  emits: ["pick"],
  setup(e, { emit: t }) {
    const n = e, f = t, i = B(Math.max(0, n.items.findIndex((a) => a.id === n.initial))), s = k(() => n.items[i.value] || n.items[0] || { id: "", name: "", desc: "", cover: "" }), d = k(() => s.value.cover ? { backgroundImage: `url("${s.value.cover}")` } : {});
    function o(a) {
      a < 0 || a >= n.items.length || (i.value = a);
    }
    function y() {
      n.items.length < 2 || (i.value = (i.value - 1 + n.items.length) % n.items.length);
    }
    function h() {
      n.items.length < 2 || (i.value = (i.value + 1) % n.items.length);
    }
    function w() {
      s.value?.id && f("pick", s.value.id);
    }
    function _(a) {
      a.key === "ArrowLeft" ? y() : a.key === "ArrowRight" ? h() : a.key === "Enter" && w();
    }
    return D(() => window.addEventListener("keydown", _)), N(() => window.removeEventListener("keydown", _)), (a, M) => (u(), m("div", q, [
      r("div", {
        class: v(["terra-arrow terra-arrowPrev", { "terra-arrowDisabled": e.items.length < 2 }]),
        onClick: y
      }, "<", 2),
      r("div", K, [
        r("div", {
          class: "terra-card",
          style: x(d.value),
          onClick: w
        }, [...M[0] || (M[0] = [
          r("div", { class: "terra-cardEnter" }, "点击进入", -1)
        ])], 4),
        r("div", V, [
          r("div", W, E(s.value.name), 1),
          r("div", j, E(s.value.desc), 1)
        ]),
        r("div", F, [
          (u(!0), m(R, null, $(e.items, (C, b) => (u(), m("span", {
            key: C.id,
            class: v(["terra-dot", { "terra-dotActive": b === i.value }]),
            onClick: (ne) => o(b)
          }, null, 10, G))), 128))
        ])
      ]),
      r("div", {
        class: v(["terra-arrow terra-arrowNext", { "terra-arrowDisabled": e.items.length < 2 }]),
        onClick: h
      }, ">", 2)
    ]));
  }
}, O = /* @__PURE__ */ S(H, [["__scopeId", "data-v-76e3989c"]]), J = { class: "terra-stage" }, Q = {
  __name: "TerraEncyclopedia",
  props: {
    /** 模式条目：{ id, name, desc, cover } */
    items: { type: Array, required: !0 },
    /** 初始选中模式 */
    initialMode: { type: String, default: "" },
    /** 背景图 URL */
    background: { type: String, default: "" }
  },
  emits: ["pick"],
  setup(e, { emit: t }) {
    const n = e, f = t, i = k(() => n.background ? { backgroundImage: `url("${n.background}")` } : {});
    function s(d) {
      f("pick", d);
    }
    return (d, o) => (u(), m("div", {
      class: "terra-encyclopedia",
      style: x(i.value)
    }, [
      o[0] || (o[0] = r("div", { class: "terra-mask" }, null, -1)),
      o[1] || (o[1] = r("div", { class: "terra-header" }, [
        r("div", { class: "terra-title" }, "泰拉大典"),
        r("div", { class: "terra-subtitle" }, "选择游玩的模式")
      ], -1)),
      r("div", J, [
        L(O, {
          items: e.items,
          initial: e.initialMode,
          onPick: s
        }, null, 8, ["items", "initial"])
      ]),
      o[2] || (o[2] = r("div", { class: "terra-footer" }, [
        r("span", { class: "terra-tipItem" }, "← → 切换模式"),
        r("span", { class: "terra-tipSep" }, "·"),
        r("span", { class: "terra-tipItem" }, "点击封面或按回车进入")
      ], -1))
    ], 4));
  }
}, X = /* @__PURE__ */ S(Q, [["__scopeId", "data-v-860dd3f4"]]), Y = "ext:WhichWay/mode/start/image/bg.jpg";
function A(e) {
  if (!e) return "";
  try {
    return T.init.parseResourceAddress(e)?.href || "";
  } catch (t) {
    return console.warn("[terra] 资源地址解析失败，原样使用", e, t), e;
  }
}
function Z() {
  return z().map((e) => {
    const t = U(e);
    return t ? {
      id: e,
      name: t.name,
      desc: t.desc ?? "",
      cover: A(t.cover ?? t.splash ?? "")
    } : null;
  }).filter((e) => e !== null);
}
let g = null, l = null, I = !1;
function ee(e) {
  const t = p.currentMode, n = p.lastMode;
  return t && e.includes(t) ? t : n && e.includes(n) ? n : e[0] ?? "";
}
function te() {
  if (g) return !0;
  const e = Z();
  return e.length ? (l = document.createElement("div"), l.id = "terra-encyclopedia-mode", l.style.cssText = "position:fixed!important;inset:0!important;left:0!important;top:0!important;width:100vw!important;height:100vh!important;overflow:hidden!important;background:#07090f!important;z-index:2147483000!important;", document.documentElement.appendChild(l), g = P(X, {
    items: e,
    initialMode: ee(e.map((t) => t.id)),
    background: A(Y),
    onPick: re
  }), g.mount(l), !0) : (console.error("[terra] 没有可选的模式，无法显示泰拉大典"), !1);
}
function re(e) {
  I || !e || (I = !0, p.currentMode = e, p.lastMode = e, c.saveConfig("mode", e, void 0, () => {
    c.reload();
  }));
}
const ce = {
  async start() {
    if (c.pause(), !te()) {
      c.resume();
      return;
    }
    await c.pause();
  }
};
export {
  ce as default
};
