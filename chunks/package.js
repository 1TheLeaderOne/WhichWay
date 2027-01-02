import { defineComponent as w, openBlock as h, createElementBlock as d, createElementVNode as e, Fragment as f, renderList as v, toDisplayString as _, createApp as L } from "vue";
import { lib as y, ui as b } from "noname";
import { _ as E } from "./_plugin-vue_export-helper.js";
import { w as $ } from "./arknight-arkidMigration-shared.js";
import { onArenaReady as x } from "./hooks.js";
const W = { class: "author-background" }, A = ["src"], S = { class: "author-name" }, C = ["src"], R = { class: "author-name agent-name" }, T = /* @__PURE__ */ w({
  __name: "author",
  setup(t) {
    const r = `${y.assetURL}extension/WhichWay/image/decoration/`, n = `${y.assetURL}extension/WhichWay/image/logo/`, i = [
      ["TheLeaderOne", `${r}1.jpg`],
      ["圣晴天空", `${r}0.jpg`]
    ], c = [
      ["DeepSeek-v4.1-Flash", `${n}DeepSeek.png`],
      ["Qwen3.8-Flash", `${n}Qwen.png`]
    ], l = `${n}github.png`;
    return (o, a) => (h(), d("div", W, [
      a[1] || (a[1] = e("div", { class: "author-title" }, "作者", -1)),
      (h(), d(f, null, v(i, (s, u) => e("div", {
        key: u,
        class: "author-container"
      }, [
        e("img", {
          src: s[1],
          class: "author-icon",
          alt: ""
        }, null, 8, A),
        e("div", S, _(s[0]), 1)
      ])), 64)),
      a[2] || (a[2] = e("div", { class: "author-title" }, "LLM", -1)),
      (h(), d(f, null, v(c, (s, u) => e("div", {
        key: u,
        class: "author-container"
      }, [
        e("img", {
          src: s[1],
          class: "author-icon",
          alt: ""
        }, null, 8, C),
        e("div", R, _(s[0]), 1)
      ])), 64)),
      e("div", { class: "github-container" }, [
        e("img", {
          src: l,
          class: "github-img",
          alt: ""
        }),
        a[0] || (a[0] = e("div", { class: "github-text" }, "访问本扩展仓库", -1))
      ])
    ]));
  }
}), O = /* @__PURE__ */ E(T, [["__scopeId", "data-v-61952602"]]);
await Promise.resolve({ });
const B = () => {
  const t = {
    character: {
      character: {},
      translate: {}
    },
    card: {
      card: {},
      translate: {},
      list: []
    },
    skill: {
      skill: {},
      translate: {}
    },
    diskURL: "",
    forumURL: ""
  };
  return t.author = U(), t.version = $.ext, t;
};
let m = !1, p = null, k = !1, g = null;
function U() {
  if (p === null) {
    const t = document.createElement("div");
    L(O).mount(t), p = `<div class = "whichway-author-layout">${t.innerHTML}</div>`;
  }
  return k || (k = !0, x({
    name: "whichWayPackage_AuthorCreate_change",
    fn: () => {
      m || !b.menuContainer || (g = q(
        "whichway-author-layout",
        (t) => {
          if (m) return;
          m = !0, g?.disconnect(), g = null;
          const r = t.parentElement.parentElement;
          r.appendChild(t), r.querySelector("span")?.remove();
          const n = t.querySelector(".github-container");
          n ? n.addEventListener("click", () => {
            navigator.clipboard.writeText("https://github.com/1TheLeaderOne/WhichWay"), alert("已复制到剪贴板,请使用浏览器访问,访问可能需要科学上网");
          }) : console.warn("找不到.github-container元素");
        },
        b.menuContainer
      ));
    }
  })), p;
}
function q(t, r, n = document.body) {
  const i = new MutationObserver((c) => {
    c.forEach((l) => {
      l.addedNodes.forEach((o) => {
        o.nodeType === 1 && (o.classList.contains(t) && r(o), o.querySelectorAll(`.${t}`).forEach((a) => {
          r(a);
        }));
      });
    });
  });
  return i.observe(n, {
    childList: !0,
    subtree: !0
  }), i;
}
export {
  B as mainPackage
};
