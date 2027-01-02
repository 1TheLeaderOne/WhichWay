import { onContent as y } from "./hooks.js";
import { a as p, r as b, W as w, e as g } from "./modes-framework-shared.js";
import { g as k, b as x } from "./modes-framework-shared.js";
import { lib as W } from "noname";
import { m as _ } from "./modes-manager-shared.js";
const d = "whichway-hide-submodes-style", i = "data-whichway-hidden-mode", c = ".menubutton, .underlinenode, .new-menubutton, #splash > div[link]";
let u = !1, s = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set();
function l(e) {
  return e.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}
function A(e) {
  if (document.getElementById(d)) return;
  const t = [];
  for (const o of e)
    t.push(`#splash > div[link="${l(o)}"] { display: none !important; }`), t.push(`.new-menu .left.pane .new-menubutton[mode="${l(o)}"] { display: none !important; }`);
  const n = document.createElement("style");
  n.id = d, n.textContent = t.join(`
`), document.head.appendChild(n);
}
function r(e) {
  const t = e;
  if (t.hasAttribute(i)) return;
  t.setAttribute(i, "1"), t.style.setProperty("display", "none", "important");
  const n = t.closest(".newgame");
  n && E(n);
}
function E(e) {
  const t = Array.from(e.children);
  t.length && t.every((n) => n.style.display === "none" || n.hasAttribute(i)) && e.style.setProperty("display", "none", "important");
}
function m(e) {
  const t = e, n = t.classList;
  if (n) {
    if (n.contains("menubutton") && s.has(t.mode)) {
      r(e);
      return;
    }
    if (n.contains("underlinenode") && s.has(t.link) && t.closest(".newgame")) {
      r(e);
      return;
    }
    if (n.contains("new-menubutton") && s.has(e.getAttribute("mode"))) {
      r(e);
      return;
    }
    if (e.hasAttribute("link") && s.has(e.getAttribute("link"))) {
      r(e);
      return;
    }
    if (n.contains("menubutton") && t.closest(".favmodelist")) {
      const o = (e.textContent || "").trim();
      o && f.has(o) && r(e);
    }
  }
}
function h(e) {
  try {
    e.matches?.(c) && m(e), e.querySelectorAll?.(c).forEach(m);
  } catch (t) {
    console.warn("[WhichWay] 隐藏子模式入口时出错", t);
  }
}
function M() {
  if (u) return;
  const e = p();
  if (!e.length) return;
  u = !0, s = new Set(e), f = new Set(
    e.map((n) => {
      try {
        return String(W.translate?.[n] ?? "").trim();
      } catch {
        return "";
      }
    }).filter(Boolean)
  ), A(e), document.body && h(document.body), new MutationObserver((n) => {
    for (const o of n)
      for (const a of Array.from(o.addedNodes))
        a.nodeType === 1 && h(a);
  }).observe(document.documentElement, { childList: !0, subtree: !0 }), console.info(`[WhichWay] 模式选择入口已隐藏子模式：${e.join("、")}`);
}
function C() {
  const e = b(w);
  return M(), e;
}
y({
  name: "whichWayModesEnsureLoaders",
  priority: -1e3,
  fn: () => {
    g();
  }
});
export {
  w as WHICHWAY_MODE_METAS,
  g as ensureWhichWayModeLoaders,
  k as getModeMeta,
  _ as modeManager,
  C as registerAllWhichWayModes,
  x as registerWhichWayMode
};
