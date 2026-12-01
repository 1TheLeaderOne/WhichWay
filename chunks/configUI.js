import { ui as Z, lib as X, game as se, get as Q } from "noname";
import { ref as k, computed as I, onMounted as J, nextTick as F, onUnmounted as ue, watch as Y, openBlock as a, createElementBlock as l, createElementVNode as e, toDisplayString as f, unref as R, createCommentVNode as O, Fragment as V, renderList as N, reactive as xe, withDirectives as oe, vModelText as re, createTextVNode as j, normalizeClass as W, vShow as be, renderSlot as Te, createVNode as de, normalizeStyle as Le, createBlock as we, onBeforeUnmount as ke, withCtx as Ue, withModifiers as ve, resolveDynamicComponent as Ie, createApp as Se } from "vue";
import { onArenaReady as Pe, onContent as Ae, onSetDev as Ee } from "./hooks.js";
import { whichWayUtil as K } from "./utill.js";
import { w as he } from "./arknight-arkidMigration-shared.js";
import { w as ce, s as He, r as Be } from "./updateLog-shared.js";
import { w as Me, M as We } from "./characterCard-CharacterCard-shared.js";
import { _ as q } from "./_plugin-vue_export-helper.js";
import { w as me, E as Ve } from "./config-data-shared.js";
import * as ee from "pinyin-pro";
import { whichWayFile as D } from "./file.js";
import { whichWayAudio as ae } from "./audio.js";
import { w as G, i as Oe, D as te, a as Ne, e as ge, m as je, b as De } from "./skin-PortraitLayers-shared.js";
import { whichWayArknight as ne } from "./arknight.js";
import { whichWayToast as z } from "./toast.js";
import { whichWayCharacterModules as Fe } from "./modules.js";
import fe from "./helper.js";
const qe = { class: "UpdateCurrentTitle" }, Re = {
  key: 0,
  class: "UpdateCurrentActions"
}, Ge = ["disabled"], ze = { class: "UpdateCurrentOverVersion" }, Qe = ["innerHTML"], Ke = {
  key: 1,
  class: "UpdateCurrentOther"
}, Je = { class: "section-title" }, Xe = {
  key: 2,
  class: "UpdateCurrentOther"
}, Ye = { class: "section-title" }, Ze = {
  __name: "updateCurrent",
  setup(S) {
    const $ = k(he.ext), m = k(he.noname.over), o = ce.currentLog, v = I(() => He(o?.md, o)), _ = (s) => {
      const p = s.type === "player", n = s.group !== "adjust";
      return p ? n ? "新增干员" : "调整干员" : n ? "新增卡牌" : "调整卡牌";
    }, b = /* @__PURE__ */ new Map(), y = (s, p) => {
      s ? b.set(p, s) : b.delete(p);
    }, U = () => {
      b.forEach((s, p) => {
        const n = v.value[p];
        if (!s || !n || n.type === "html") return;
        s.innerHTML = "";
        const r = n.type === "player", h = r ? Z?.create?.buttonPresets?.character : Z?.create?.buttonPresets?.vcard;
        if (typeof h != "function") {
          console.warn(`[UpdateCurrent] 按钮 API 不可用，跳过渲染：${n.type}`);
          return;
        }
        n.items.forEach((T) => {
          try {
            const P = h(T, r ? "player" : "card");
            if (P?.nodeType !== 1) return;
            r && P.addEventListener("dblclick", (A) => {
              A.stopPropagation(), Me.create(T);
            }), s.appendChild(P);
          } catch (P) {
            console.error(`创建${r ? "角色" : "卡片"} ${T} 失败:`, P);
          }
        });
      });
    };
    J(() => {
      F(U);
    }), ue(() => {
      b.forEach((s) => {
        s.innerHTML = "";
      }), b.clear();
    }), Y(
      () => v.value,
      () => {
        F(U);
      },
      { deep: !0 }
    );
    const C = k(null), x = k(!1), L = K.isDeveloperMode(), w = async () => {
      const s = C.value;
      if (!s || x.value) return;
      x.value = !0;
      const p = {
        transition: s.style.transition,
        position: s.style.position,
        height: s.style.height,
        maxHeight: s.style.maxHeight,
        overflow: s.style.overflow
      };
      s.style.transition = "none", s.style.position = "static", s.style.height = "auto", s.style.maxHeight = "none", s.style.overflow = "visible", s.offsetHeight;
      const n = s.offsetWidth, r = s.offsetHeight;
      try {
        const { domToJpeg: h } = await import("./index.js"), T = await h(s, {
          width: n,
          height: r,
          scale: 1.5,
          quality: 0.82,
          backgroundColor: "#1e2733",
          //排除操作栏（截图按钮自身）
          filter: (A) => !(A instanceof HTMLElement && A.classList.contains("UpdateCurrentActions"))
        }), P = document.createElement("a");
        P.download = `驶舰之向-更新公告-v${$.value}.jpg`, P.href = T, P.click();
      } catch (h) {
        console.error("[UpdateCurrent] 截图失败:", h), alert("截图失败，详见控制台");
      } finally {
        s.style.transition = p.transition, s.style.position = p.position, s.style.height = p.height, s.style.maxHeight = p.maxHeight, s.style.overflow = p.overflow, x.value = !1;
      }
    };
    return (s, p) => (a(), l("div", {
      ref_key: "rootRef",
      ref: C,
      class: "updateCurrent"
    }, [
      e("div", qe, "驶舰之向 v" + f($.value) + "更新内容", 1),
      R(L) ? (a(), l("div", Re, [
        e("button", {
          type: "button",
          class: "capture-btn",
          disabled: x.value,
          onClick: w
        }, f(x.value ? "截图中…" : "截图本页"), 9, Ge)
      ])) : O("", !0),
      e("div", ze, "最低适配版本: " + f(m.value), 1),
      (a(!0), l(V, null, N(v.value, (n, r) => (a(), l(V, { key: r }, [
        n.type === "html" ? (a(), l("div", {
          key: 0,
          class: "UpdateCurrentContent md-body",
          innerHTML: n.html
        }, null, 8, Qe)) : n.type === "player" ? (a(), l("div", Ke, [
          e("div", Je, f(_(n)), 1),
          e("div", {
            ref_for: !0,
            ref: (h) => y(h, r),
            class: "character-container"
          }, null, 512)
        ])) : (a(), l("div", Xe, [
          e("div", Ye, f(_(n)), 1),
          e("div", {
            ref_for: !0,
            ref: (h) => y(h, r),
            class: "card-container"
          }, null, 512)
        ]))
      ], 64))), 128))
    ], 512));
  }
}, et = /* @__PURE__ */ q(Ze, [["__scopeId", "data-v-1106bf04"]]), tt = { class: "background-setting-wrapper" }, nt = { class: "search-box" }, st = { class: "image-box" }, ot = ["src"], it = { class: "bg-section" }, at = { class: "bg-title" }, lt = { class: "highlight" }, rt = ["onClick"], ct = { class: "img-box" }, ut = ["src", "alt"], dt = { class: "title" }, pt = {
  key: 0,
  class: "current-tag"
}, vt = { class: "bg-section" }, ht = { class: "bg-title" }, mt = { class: "highlight" }, gt = ["onClick"], ft = { class: "img-box" }, _t = ["src", "alt"], yt = { class: "title" }, $t = {
  key: 0,
  class: "current-tag"
}, wt = {
  __name: "backgroundSet",
  emits: ["loaded"],
  setup(S, { emit: $ }) {
    const m = $, o = k(null), v = k(""), _ = k(""), b = k(!1), y = k(!1), U = xe({
      original: {},
      ext: {}
    }), C = k(""), x = k(`${X.assetURL}image/background/`), L = k(""), w = k("");
    J(async () => {
      try {
        U.original = X.configMenu.appearence.config.image_background.item || {};
        const u = me.getBackgroundData();
        U.ext = u || {};
        const i = me.getBackgroundData(null, !0);
        C.value = i?.url || "";
        const t = X.config.ChangeBgI_mrfz || X.config.image_background;
        L.value = t, Object.keys(U.ext).includes(t) ? w.value = "ext" : Object.keys(U.original).includes(t) && (w.value = "original"), _.value = D.compilePath("ui:watch.png"), o.value && m("loaded");
      } catch (u) {
        console.error("[BackgroundSetting] 初始化失败:", u);
      }
    });
    const s = I(() => n(U.ext)), p = I(() => n(U.original));
    function n(u) {
      const i = v.value.trim().toLowerCase();
      if (!i) return u;
      const t = {};
      for (const [d, B] of Object.entries(u)) {
        if (B.toLowerCase().includes(i)) {
          t[d] = B;
          continue;
        }
        try {
          typeof ee < "u" && ee.pinyin(B, {
            type: "array",
            toneType: "none"
          }).join(" ").toLowerCase().includes(i) && (t[d] = B);
        } catch (c) {
          return console.warn("拼音转换失败:", c), u;
        }
      }
      return t;
    }
    function r(u) {
      return `${C.value}${u}.jpg`;
    }
    function h(u) {
      return `${x.value}${u}.jpg`;
    }
    function T(u, i) {
      return L.value === u && w.value === i;
    }
    function P(u, i) {
      T(u, i) || (L.value = u, w.value = i, i === "ext" ? (se.saveConfig("ChangeBgI_mrfz", u), K.setBgI()) : (se.saveConfig("ChangeBgI_mrfz", void 0), K.setBgI(), X.configMenu.appearence.config.image_background.onclick(u)));
    }
    function A() {
      b.value = !b.value;
    }
    function H() {
      y.value = !y.value;
    }
    return ue(() => {
    }), (u, i) => (a(), l("div", tt, [
      e("div", nt, [
        e("div", st, [
          _.value ? (a(), l("img", {
            key: 0,
            src: _.value,
            alt: "搜索图标"
          }, null, 8, ot)) : O("", !0)
        ]),
        oe(e("input", {
          "onUpdate:modelValue": i[0] || (i[0] = (t) => v.value = t),
          type: "text",
          class: "search-input",
          placeholder: "支持中文和拼音搜索~"
        }, null, 512), [
          [re, v.value]
        ])
      ]),
      e("div", {
        ref_key: "scrollContainer",
        ref: o,
        class: "scroll-container"
      }, [
        e("div", it, [
          e("div", at, [
            i[3] || (i[3] = j(" 驶舰之向扩展背景 ", -1)),
            e("span", {
              class: "hidden-button",
              onClick: A
            }, [
              i[1] || (i[1] = j(" [", -1)),
              e("span", lt, f(b.value ? "展示" : "隐藏"), 1),
              i[2] || (i[2] = j("] ", -1))
            ])
          ]),
          e("div", {
            class: W(["bg-container", { "hidden-sjzx": b.value }])
          }, [
            (a(!0), l(V, null, N(s.value, (t, d) => (a(), l("div", {
              key: `ext-${d}`,
              class: W(["bg-box", { "current-bg": T(d, "ext") }]),
              onClick: (B) => P(d, "ext")
            }, [
              e("div", ct, [
                e("img", {
                  src: r(d),
                  alt: t
                }, null, 8, ut)
              ]),
              e("div", dt, [
                j(f(t) + " ", 1),
                T(d, "ext") ? (a(), l("span", pt, "(当前背景)")) : O("", !0)
              ])
            ], 10, rt))), 128))
          ], 2)
        ]),
        e("div", vt, [
          e("div", ht, [
            i[6] || (i[6] = j(" 无名杀自带背景 ", -1)),
            e("span", {
              class: "hidden-button",
              onClick: H
            }, [
              i[4] || (i[4] = j(" [", -1)),
              e("span", mt, f(y.value ? "展示" : "隐藏"), 1),
              i[5] || (i[5] = j("] ", -1))
            ])
          ]),
          e("div", {
            class: W(["bg-container", { "hidden-sjzx": y.value }])
          }, [
            (a(!0), l(V, null, N(p.value, (t, d) => (a(), l("div", {
              key: `original-${d}`,
              class: W(["bg-box", { "current-bg": T(d, "original") }]),
              onClick: (B) => P(d, "original")
            }, [
              e("div", ft, [
                e("img", {
                  src: h(d),
                  alt: t
                }, null, 8, _t)
              ]),
              e("div", yt, [
                j(f(t) + " ", 1),
                T(d, "original") ? (a(), l("span", $t, "(当前背景)")) : O("", !0)
              ])
            ], 10, gt))), 128))
          ], 2)
        ])
      ], 512)
    ]));
  }
}, kt = /* @__PURE__ */ q(wt, [["__scopeId", "data-v-b56c40f0"]]), Ct = { class: "update-log-wrapper" }, xt = { class: "search-box" }, bt = { class: "image-box" }, Tt = ["src"], Lt = {
  key: 0,
  class: "welcome-section"
}, Ut = ["innerHTML"], It = { class: "version-list" }, St = ["onClick"], Pt = { class: "version-info" }, At = { class: "version-number" }, Et = { class: "version-date" }, Ht = { class: "version-toggle" }, Bt = { class: "toggle-icon" }, Mt = { class: "update-count" }, Wt = { class: "version-content" }, Vt = { class: "update-items" }, Ot = ["innerHTML"], Nt = {
  key: 0,
  class: "no-results"
}, jt = {
  __name: "updateLog",
  emits: ["loaded"],
  setup(S, { emit: $ }) {
    const m = $, o = k(null), v = k(""), _ = k(""), b = k(""), y = k([]), U = I(() => {
      if (!v.value.trim())
        return y.value;
      const p = v.value.trim().toLowerCase();
      return y.value.filter((n) => n.version.toLowerCase().includes(p) || n.date.toLowerCase().includes(p) ? !0 : n.items.some((r) => r.replace(/<[^>]*>/g, "").toLowerCase().includes(p)));
    });
    function C(p) {
      if (!p) {
        console.warn("[UpdateLog] 更新日志为空");
        return;
      }
      try {
        const r = p.replace(/<pre[^>]*>/g, "").replace(/<\/pre>/g, "").trim().split(`
`).map((H) => H.trim()), h = [];
        let T = 0;
        for (let H = 0; H < r.length; H++) {
          if (/^\d{4}\.\d{1,2}\.\d{1,2}\s+v\d+\.\d+/.test(r[H])) {
            T = H;
            break;
          }
          r[H] && h.push(r[H]);
        }
        h.length > 0 && (b.value = h.join("<br>"));
        const P = [];
        let A = null;
        for (let H = T; H < r.length; H++) {
          const u = r[H].trim(), i = u.match(/^(\d{4}\.\d{1,2}\.\d{1,2})\s+(v\d+\.\d+(?:\.\d+)?)/);
          if (i) {
            A && P.push(A), A = {
              id: `v${P.length + 1}`,
              date: i[1],
              version: i[2],
              items: [],
              collapsed: P.length > 2
              // 默认折叠较旧的版本
            };
            continue;
          }
          if (A && u) {
            let t = u.replace(/^"/, "").replace(/",?$/, "").trim();
            t && A.items.push(t);
          }
        }
        A && P.push(A), y.value = P, console.log("[UpdateLog] 已解析", P.length, "个版本");
      } catch (n) {
        console.error("[UpdateLog] 解析更新日志失败:", n);
      }
    }
    const x = [
      { pattern: /新增(干员|皮肤|动态皮肤|背景|成就|模组|功能|模式)/g, className: "keyword-add" },
      { pattern: /调整(技能|武将)/g, className: "keyword-modify" },
      { pattern: /修复.*?的bug/g, className: "keyword-fix" },
      { pattern: /优化.*?/g, className: "keyword-optimize" },
      { pattern: /删除.*?/g, className: "keyword-remove" }
    ];
    function L(p, n, r) {
      return p.split(/(<[^>]+>)/).map((h) => h.startsWith("<") ? h : h.replace(n, (T) => `<span class="${r}">${T}</span>`)).join("");
    }
    function w(p) {
      let n = p;
      n = n.replace(/\\`/g, "`"), n = n.replace(/^[-*+]\s+/, ""), n = n.replace(/&lt;/g, "<").replace(/&gt;/g, ">");
      let r = Be(n);
      for (const { pattern: h, className: T } of x)
        r = L(r, h, T);
      return r;
    }
    function s(p) {
      p.collapsed = !p.collapsed;
    }
    return J(async () => {
      try {
        ce.updateLog ? C(ce.updateLog) : console.warn("[UpdateLog] 未找到更新日志数据"), _.value = D.compilePath("ui:watch.png"), o.value && m("loaded");
      } catch (p) {
        console.error("[UpdateLog] 初始化失败:", p);
      }
    }), ue(() => {
    }), (p, n) => (a(), l("div", Ct, [
      e("div", xt, [
        e("div", bt, [
          _.value ? (a(), l("img", {
            key: 0,
            src: _.value,
            alt: "搜索图标"
          }, null, 8, Tt)) : O("", !0)
        ]),
        oe(e("input", {
          "onUpdate:modelValue": n[0] || (n[0] = (r) => v.value = r),
          type: "text",
          class: "search-input",
          placeholder: "搜索版本号、日期或更新内容..."
        }, null, 512), [
          [re, v.value]
        ])
      ]),
      e("div", {
        ref_key: "scrollContainer",
        ref: o,
        class: "scroll-container"
      }, [
        b.value ? (a(), l("div", Lt, [
          e("div", {
            class: "welcome-content",
            innerHTML: b.value
          }, null, 8, Ut)
        ])) : O("", !0),
        e("div", It, [
          (a(!0), l(V, null, N(U.value, (r) => (a(), l("div", {
            key: r.id,
            class: W(["version-card", { collapsed: r.collapsed }])
          }, [
            e("div", {
              class: "version-header",
              onClick: (h) => s(r)
            }, [
              e("div", Pt, [
                e("span", At, f(r.version), 1),
                e("span", Et, f(r.date), 1)
              ]),
              e("div", Ht, [
                e("span", Bt, f(r.collapsed ? "▶" : "▼"), 1),
                e("span", Mt, f(r.items.length) + " 项更新", 1)
              ])
            ], 8, St),
            oe(e("div", Wt, [
              e("ul", Vt, [
                (a(!0), l(V, null, N(r.items, (h, T) => (a(), l("li", {
                  key: T,
                  class: "update-item",
                  innerHTML: w(h)
                }, null, 8, Ot))), 128))
              ])
            ], 512), [
              [be, !r.collapsed]
            ])
          ], 2))), 128)),
          U.value.length === 0 ? (a(), l("div", Nt, [...n[1] || (n[1] = [
            e("div", { class: "no-results-icon" }, "🔍", -1),
            e("div", { class: "no-results-text" }, "没有找到匹配的更新记录", -1)
          ])])) : O("", !0)
        ])
      ], 512)
    ]));
  }
}, Dt = /* @__PURE__ */ q(jt, [["__scopeId", "data-v-236dc088"]]);
function le(S) {
  return String(Q.translation(S) || S).replace(/<[^>]+>/g, "");
}
function Ft(S) {
  const $ = /* @__PURE__ */ new Map();
  for (const m of S) {
    const o = le(m), v = [o, m];
    try {
      if (typeof ee < "u") {
        const _ = ee.pinyin(o, {
          type: "array",
          toneType: "none"
        }).join(" ").toLowerCase();
        v.push(_, _.replace(/\s/g, ""));
      }
    } catch (_) {
      console.warn("[charSearch] 拼音转换失败:", _);
    }
    for (const _ of Q.character(m)?.skills || [])
      v.push(_), v.push(String(Q.translation(_) || "").replace(/<[^>]+>/g, ""));
    $.set(m, v.join(" ").toLowerCase());
  }
  return $;
}
function qt(S, $, m) {
  const o = $.trim().toLowerCase();
  if (!o) return S;
  const v = o.replace(/\s/g, ""), _ = [];
  for (const b of S) {
    const y = m.get(b) || "";
    (y.includes(o) || y.replace(/\s/g, "").includes(v)) && _.push(b);
  }
  return _;
}
const Rt = { class: "char-picker" }, Gt = { class: "search-box" }, zt = { class: "image-box" }, Qt = ["src"], Kt = ["placeholder"], Jt = { class: "char-grid" }, Xt = ["onClick"], Yt = {
  key: 0,
  class: "empty-tip"
}, Zt = {
  __name: "charPicker",
  props: {
    /** 候选干员 id 列表 */
    names: { type: Array, default: () => [] },
    /** 当前选中的干员 id（v-model） */
    modelValue: { type: String, default: "" },
    placeholder: { type: String, default: "支持中文、拼音和技能搜索~" },
    emptyText: { type: String, default: "没有匹配的干员" }
  },
  emits: ["update:modelValue", "filtered"],
  setup(S, { emit: $ }) {
    const m = S, o = $, v = k(""), _ = D.compilePath("ui:watch.png"), b = (x) => le(x), y = I(() => Ft(m.names)), U = I(() => qt(m.names, v.value, y.value));
    Y(
      U,
      (x) => o("filtered", x),
      { immediate: !0 }
    );
    function C(x) {
      o("update:modelValue", x);
    }
    return (x, L) => (a(), l("div", Rt, [
      e("div", Gt, [
        e("div", zt, [
          R(_) ? (a(), l("img", {
            key: 0,
            src: R(_),
            alt: "搜索图标"
          }, null, 8, Qt)) : O("", !0)
        ]),
        oe(e("input", {
          "onUpdate:modelValue": L[0] || (L[0] = (w) => v.value = w),
          type: "text",
          class: "search-input",
          placeholder: S.placeholder
        }, null, 8, Kt), [
          [re, v.value]
        ])
      ]),
      e("div", Jt, [
        (a(!0), l(V, null, N(U.value, (w) => (a(), l(V, { key: w }, [
          x.$slots.item ? Te(x.$slots, "item", {
            key: 0,
            char: w,
            active: w === S.modelValue,
            pick: C
          }, void 0, !0) : (a(), l("div", {
            key: 1,
            class: W(["char-item", { "char-item-active": w === S.modelValue }]),
            onClick: (s) => C(w)
          }, f(b(w)), 11, Xt))
        ], 64))), 128)),
        U.value.length ? O("", !0) : (a(), l("div", Yt, f(S.emptyText), 1))
      ])
    ]));
  }
}, pe = /* @__PURE__ */ q(Zt, [["__scopeId", "data-v-eb466f81"]]), en = { class: "audio-setting" }, tn = { class: "picker-col" }, nn = { class: "detail-col" }, sn = {
  key: 0,
  class: "hint"
}, on = { class: "char-card" }, an = { class: "char-meta" }, ln = { class: "detail-title" }, rn = { class: "current-line" }, cn = { class: "current-value" }, un = {
  key: 0,
  class: "lang-list"
}, dn = ["onClick"], pn = { class: "selectText" }, vn = {
  key: 1,
  class: "hint"
}, hn = {
  key: 2,
  class: "play-list"
}, mn = { class: "play-name" }, gn = ["onClick"], fn = {
  key: 3,
  class: "hint"
}, _n = { class: "play-row" }, yn = { class: "play-name" }, $n = {
  __name: "audioSetting",
  emits: ["loaded"],
  setup(S, { emit: $ }) {
    const m = $, o = k(""), v = k(0), _ = I(() => window.whichWaySave?.allCharacters || []), b = I(() => {
      const n = Q.translation(o.value) || o.value;
      return String(n).replace(/<[^>]+>/g, "");
    }), y = I(() => {
      if (v.value, !o.value) return {};
      const n = G.getCurrentSkinPath(o.value) || "";
      return { backgroundImage: n.startsWith("url") ? n : `url("${n}")` };
    }), U = I(() => o.value ? ae.getCharacterAvailableLang(o.value) || [] : []), C = I(() => (v.value, o.value ? ae.getCharacterLang(o.value) : "")), x = I(() => (v.value, o.value ? (Q.character(o.value)?.skills || []).map((n) => ({ id: n, label: Q.translation(n) })) : [])), L = (n) => ne.getVoiceLangTranslation(n) || n;
    async function w(n) {
      if (n !== C.value) {
        if (!window.whichWaySave?.hasChar(o.value)) {
          z.showToast("[驶舰之向] 请勿修改非驶舰之向的武将配音！");
          return;
        }
        await ae.setCustomAudio(o.value, n), v.value++;
      }
    }
    function s(n) {
      ae.playSkillAudio(n, o.value);
    }
    function p() {
      se.tryDieAudio(o.value);
    }
    return J(() => m("loaded")), (n, r) => (a(), l("div", en, [
      e("div", tn, [
        de(pe, {
          modelValue: o.value,
          "onUpdate:modelValue": r[0] || (r[0] = (h) => o.value = h),
          names: _.value
        }, null, 8, ["modelValue", "names"])
      ]),
      e("div", nn, [
        o.value ? (a(), l(V, { key: 1 }, [
          e("div", on, [
            e("div", {
              class: "char-avatar",
              style: Le(y.value)
            }, null, 4),
            e("div", an, [
              e("div", ln, f(b.value), 1),
              e("div", rn, [
                r[1] || (r[1] = j("当前配音：", -1)),
                e("span", cn, f(L(C.value)), 1)
              ])
            ])
          ]),
          r[2] || (r[2] = e("div", { class: "section-title" }, "配音语言", -1)),
          U.value.length ? (a(), l("div", un, [
            (a(!0), l(V, null, N(U.value, (h) => (a(), l("div", {
              key: h,
              class: "selectWrapper",
              onClick: (T) => w(h)
            }, [
              e("div", {
                class: W(h === C.value ? "choice" : "nochoice")
              }, null, 2),
              e("div", {
                class: W(h === C.value ? "choice-content" : "nochoice-content")
              }, [
                e("div", pn, f(L(h)), 1)
              ], 2)
            ], 8, dn))), 128))
          ])) : (a(), l("div", vn, "该干员暂无可切换的配音语言")),
          r[3] || (r[3] = e("div", { class: "section-title" }, "技能配音", -1)),
          x.value.length ? (a(), l("div", hn, [
            (a(!0), l(V, null, N(x.value, (h) => (a(), l("div", {
              key: h.id,
              class: "play-row"
            }, [
              e("div", mn, f(h.label), 1),
              e("div", {
                class: "play-btn",
                onClick: (T) => s(h.id)
              }, null, 8, gn)
            ]))), 128))
          ])) : (a(), l("div", fn, "该干员暂无技能")),
          r[4] || (r[4] = e("div", { class: "section-title" }, "死亡配音", -1)),
          e("div", _n, [
            e("div", yn, f(b.value) + " 阵亡语音", 1),
            e("div", {
              class: "play-btn",
              onClick: p
            })
          ])
        ], 64)) : (a(), l("div", sn, "请先在左侧选择一名驶舰之向干员"))
      ])
    ]));
  }
}, wn = /* @__PURE__ */ q($n, [["__scopeId", "data-v-3cb8014e"]]), kn = { class: "module-setting" }, Cn = { class: "picker-col" }, xn = { class: "detail-col" }, bn = {
  key: 0,
  class: "hint"
}, Tn = { class: "detail-title" }, Ln = {
  __name: "moduleSetting",
  emits: ["loaded"],
  setup(S, { emit: $ }) {
    const m = $, o = k(""), v = I(() => Object.keys(Fe.modules || {})), _ = I(() => {
      const b = Q.translation(o.value) || o.value;
      return String(b).replace(/<[^>]+>/g, "");
    });
    return J(() => m("loaded")), (b, y) => (a(), l("div", kn, [
      e("div", Cn, [
        de(pe, {
          modelValue: o.value,
          "onUpdate:modelValue": y[0] || (y[0] = (U) => o.value = U),
          names: v.value,
          "empty-text": "没有配置模组的干员"
        }, null, 8, ["modelValue", "names"])
      ]),
      e("div", xn, [
        o.value ? (a(), l(V, { key: 1 }, [
          e("div", Tn, f(_.value) + " · 模组", 1),
          (a(), we(We, {
            key: o.value,
            name: o.value
          }, null, 8, ["name"]))
        ], 64)) : (a(), l("div", bn, "请先在左侧选择一名干员"))
      ])
    ]));
  }
}, Un = /* @__PURE__ */ q(Ln, [["__scopeId", "data-v-03a92dac"]]), In = { class: "solicit-forth" }, Sn = { class: "left-pane" }, Pn = { class: "search-box" }, An = { class: "image-box" }, En = ["src"], Hn = { class: "card-grid" }, Bn = { class: "image-box-card" }, Mn = ["src", "alt"], Wn = {
  key: 1,
  class: "operator-image no-image"
}, Vn = { class: "operator-name" }, On = { class: "operator-id" }, Nn = {
  key: 0,
  class: "empty-tip"
}, jn = { class: "right-pane" }, Dn = { class: "submut-total submut-total-extra" }, Fn = { class: "submit-channel" }, qn = ["src"], Rn = { class: "group-btns" }, Gn = { class: "submit-rules" }, zn = { class: "rules-list" }, Qn = {
  key: 1,
  class: "char-plain"
}, _e = "104537053", ye = "ol_feiyi", Kn = "https://qm.qq.com/cgi-bin/qm/qr?_wv=1027&k=f5IbwM5In_2WKgo4e6-eGdRKpyszhmZV&authKey=cQ6aXKkQ4skbgLGtO6LP5IV66qaaU0sNn1BaDqK1dr02R2inCUGlHLpabzqc2JOS&noverify=0&group_code=104537053", Jn = {
  __name: "solicitForth",
  emits: ["loaded"],
  setup(S, { emit: $ }) {
    const m = $, o = k(""), v = D.compilePath("ui:watch.png"), _ = D.compilePath("dec:qq1.jpg"), b = { backgroundImage: `url("${D.compilePath("ui:solicitForth/poster.png")}")` }, y = k([]);
    function U(g) {
      return D.characterPortraitExt[g] ? D.getCharacterPortraitPath(g) : "";
    }
    function C(g, c) {
      const E = [g, c];
      try {
        if (typeof ee < "u") {
          const M = ee.pinyin(c, {
            type: "array",
            toneType: "none"
          }).join(" ").toLowerCase();
          E.push(M, M.replace(/\s/g, ""));
        }
      } catch (M) {
        console.warn("[solicitForth] 拼音转换失败:", M);
      }
      return E.join(" ").toLowerCase();
    }
    J(() => {
      const g = ne.arknightData?.character_table ?? {}, c = new Set(ne.exsitArk), E = [];
      for (const M of ne.vaildArkId) {
        const ie = g[M]?.name ?? M;
        E.push({
          id: M,
          name: ie,
          image: U(M),
          implemented: c.has(M),
          //游戏内拿不得到的角色不进征稿名单，但搜索时仍要说明原因，否则玩家以为表里没这个人
          obtainable: ne.isObtainable(M),
          search: C(M, ie)
        });
      }
      E.sort((M, ie) => M.name.localeCompare(ie.name, "zh-Hans-CN")), y.value = E, m("loaded");
    });
    const x = I(() => o.value.trim().toLowerCase());
    function L(g, c) {
      const E = g.search;
      return E.includes(c) || E.replace(/\s/g, "").includes(c.replace(/\s/g, ""));
    }
    const w = I(() => y.value.filter((g) => !g.implemented && g.obtainable)), s = I(() => {
      const g = x.value;
      return g ? w.value.filter((c) => L(c, g)) : w.value;
    }), p = I(() => {
      const g = x.value;
      return g ? y.value.filter((c) => c.implemented && c.obtainable && L(c, g)) : [];
    }), n = I(() => {
      const g = x.value;
      return g ? y.value.filter((c) => !c.implemented && !c.obtainable && L(c, g)) : [];
    }), r = I(() => {
      if (!x.value) {
        const g = y.value.filter((c) => c.obtainable).length;
        return `未实装 ${w.value.length} / 共 ${g} 名可获取干员`;
      }
      return `命中 ${s.value.length} 名`;
    }), h = I(() => x.value !== "" && (s.value.length > 0 || p.value.length > 0)), T = I(() => {
      if (!x.value) return "";
      if (p.value.length > 0) {
        const c = p.value.slice(0, 5).map((M) => M.name), E = p.value.length > c.length ? ` 等${p.value.length}名` : "";
        return `「${c.join("、")}${E}」明日方舟里有，驶舰之向也已实装`;
      }
      if (s.value.length > 0) return "";
      if (n.value.length > 0) {
        const c = n.value.slice(0, 5).map((M) => M.name), E = n.value.length > c.length ? ` 等${n.value.length}名` : "";
        return `「${c.join("、")}${E}」明日方舟里有，但游戏内无法获取（预备干员／活动 NPC 一类），不列入征稿名单`;
      }
      return "明日方舟的干员表里没有找到这个id／名字／拼音";
    }), P = I(() => x.value ? "没有匹配的未实装干员（试试干员id、中文名或拼音）" : "所有明日方舟干员都已实装"), A = k("复制群号");
    let H = null;
    ke(() => clearTimeout(H));
    function u() {
      window.open(Kn);
    }
    async function i(g) {
      try {
        if (navigator.clipboard?.writeText)
          return await navigator.clipboard.writeText(g), !0;
      } catch (c) {
        console.warn("[solicitForth] Clipboard API 不可用，改用 execCommand:", c);
      }
      try {
        const c = document.createElement("textarea");
        c.value = g, c.style.cssText = "position:fixed;left:-9999px;top:-9999px;", document.body.appendChild(c), c.select();
        const E = document.execCommand("copy");
        return c.remove(), E;
      } catch (c) {
        return console.error("[solicitForth] 复制失败:", c), !1;
      }
    }
    async function t() {
      const g = await i(_e);
      A.value = g ? "已复制" : "复制失败", clearTimeout(H), H = setTimeout(() => A.value = "复制群号", 1500);
    }
    const d = !!X.character[ye];
    function B() {
      Z.click.charactercard(ye, null, !0);
      const g = Z.window?.lastElementChild;
      g?.classList.contains("popup-container") && g.querySelector(".menubg.charactercard") && (g.style.zIndex = "20");
    }
    return (g, c) => (a(), l("div", In, [
      e("div", Sn, [
        e("div", { class: "submit-poster" }, [
          e("div", {
            class: "poster",
            style: b
          })
        ]),
        e("div", Pn, [
          e("div", An, [
            e("img", {
              src: R(v),
              alt: "搜索图标"
            }, null, 8, En)
          ]),
          oe(e("input", {
            "onUpdate:modelValue": c[0] || (c[0] = (E) => o.value = E),
            type: "text",
            class: "search-input",
            placeholder: "输入干员id、中文名或拼音搜索未实装的干员~"
          }, null, 512), [
            [re, o.value]
          ])
        ]),
        T.value ? (a(), l("div", {
          key: 0,
          class: W(["search-status", { "is-hit": h.value }])
        }, f(T.value), 3)) : O("", !0),
        e("div", Hn, [
          (a(!0), l(V, null, N(s.value, (E) => (a(), l("div", {
            key: E.id,
            class: "operator-card"
          }, [
            e("div", Bn, [
              E.image ? (a(), l("img", {
                key: 0,
                src: E.image,
                class: "operator-image",
                loading: "lazy",
                decoding: "async",
                fetchpriority: "low",
                alt: E.name
              }, null, 8, Mn)) : (a(), l("div", Wn, "暂无立绘"))
            ]),
            e("div", Vn, f(E.name), 1),
            e("div", On, f(E.id), 1),
            c[1] || (c[1] = e("div", { class: "operator-tag" }, "未实装", -1))
          ]))), 128)),
          s.value.length ? O("", !0) : (a(), l("div", Nn, f(P.value), 1))
        ])
      ]),
      e("div", jn, [
        e("div", Dn, f(r.value), 1),
        e("div", Fn, [
          c[2] || (c[2] = e("div", { class: "pane-title" }, "投稿渠道", -1)),
          e("img", {
            class: "qr-img",
            src: R(_),
            alt: "驶舰之向投稿群二维码"
          }, null, 8, qn),
          e("div", { class: "group-no-line" }, "群号：" + f(_e)),
          e("div", Rn, [
            e("div", {
              class: "pane-btn",
              onClick: u
            }, "加入群聊"),
            e("div", {
              class: "pane-btn",
              onClick: t
            }, f(A.value), 1)
          ])
        ]),
        e("div", Gn, [
          c[8] || (c[8] = e("div", { class: "pane-title" }, "投稿规则", -1)),
          e("ol", zn, [
            e("li", null, [
              c[3] || (c[3] = j(" 强度保持在 ", -1)),
              d ? (a(), l("span", {
                key: 0,
                class: "char-link",
                onClick: B
              }, "ol费祎")) : (a(), l("span", Qn, "ol费祎")),
              c[4] || (c[4] = j(" 上下 ", -1))
            ]),
            c[5] || (c[5] = e("li", null, "技能组设计须符合剧情", -1)),
            c[6] || (c[6] = e("li", null, "尽量投稿本扩展中没有的武将，如投稿已有武将，实装将会较慢", -1)),
            c[7] || (c[7] = e("li", null, "本人可能会对稿件进行修改再实装，如介意请在投稿时说明", -1))
          ])
        ])
      ])
    ]));
  }
}, Xn = /* @__PURE__ */ q(Jn, [["__scopeId", "data-v-d0c5e8df"]]), Yn = { class: "pos-setting" }, Zn = { class: "picker-col" }, es = ["onClick"], ts = { class: "listHead" }, ns = { class: "listName" }, ss = { class: "listId" }, os = { class: "listSkins" }, is = ["onClick"], as = { class: "listSkinName" }, ls = {
  key: 0,
  class: "listSkinEmpty"
}, rs = { class: "stage-col" }, cs = { class: "toolRow" }, us = { class: "toolHint" }, ds = { class: "skinRow" }, ps = ["onClick"], vs = { class: "stageSide" }, hs = { class: "sideLine" }, ms = { class: "sideLine" }, gs = { class: "sideLine" }, fs = { class: "sideLine" }, _s = { class: "sideLine" }, ys = { class: "sideLine" }, $s = {
  __name: "portraitPosSetting",
  setup(S) {
    const $ = I(() => window.whichWaySave?.allCharacters?.filter(Oe) ?? []), m = k($.value[0] || ""), o = k([]), v = I(() => m.value ? le(m.value) : "（未选择干员）"), _ = k(0);
    function b(u, i) {
      const t = G.posData[u];
      return t != null && Object.prototype.hasOwnProperty.call(t, i);
    }
    function y(u) {
      if (_.value, !u) return [];
      const i = G.getCharacterSkin(u) || {}, t = [];
      i[te] || t.push({ name: te, path: D.getCharacterPortraitPath(u), modified: b(u, te) });
      for (const d in i) t.push({ name: d, path: i[d], modified: b(u, d) });
      return t;
    }
    const U = I(() => y(m.value)), C = k(te);
    function x(u, i) {
      C.value = i, m.value !== u && (m.value = u);
    }
    Y(m, () => {
      U.value.some((u) => u.name === C.value) || (C.value = te);
    }), Y(m, async () => {
      await F(), document.querySelector(".listCardActive")?.scrollIntoView({ block: "nearest" });
    });
    const L = k(null);
    let w;
    const s = k(!1), p = I(() => (_.value, m.value ? G.getPortraitPos(m.value, C.value) : { x: 0, y: 0, scale: Ne }));
    async function n() {
      await F();
      const u = L.value;
      if (!u || !m.value) return;
      const i = U.value.find((t) => t.name === C.value);
      if (w?.(), w = void 0, !i?.path) {
        z.showToast(`[驶舰之向] 预览绘制失败：找不到 ${m.value} 的 ${C.value} 图片`, 3e3);
        return;
      }
      if (!je(u, i.path)) {
        z.showToast(`[驶舰之向] 预览绘制失败：找不到 ${m.value} 的 ${C.value} 图片`, 3e3);
        return;
      }
      s.value && (w = ge(u));
    }
    Y([m, C], n), Y(s, async () => {
      w?.(), w = void 0, s.value && (await F(), L.value && (w = ge(L.value), w || (z.showToast("[驶舰之向] 当前预览不是驶舰之向的干员立绘，无法拖拽", 3e3), s.value = !1)));
    });
    function r() {
      s.value = !s.value;
    }
    function h() {
      const u = o.value.length ? o.value : $.value;
      if (!u.length) return;
      const i = u.indexOf(m.value);
      m.value = u[i + 1 >= u.length ? 0 : i + 1];
    }
    let T;
    function P(u) {
      s.value || u.button !== 0 || (T = setTimeout(h, 2e3));
    }
    function A() {
      clearTimeout(T), T = void 0;
    }
    async function H() {
      G.flushPortraitPos();
      const u = De();
      try {
        await navigator.clipboard.writeText(u);
      } catch {
        const t = document.createElement("textarea");
        t.value = u, t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t), t.select();
        const d = document.execCommand("copy");
        if (t.remove(), !d) {
          console.log(`[whichWayPosEditor] 复制失败，内容如下：
`, u), z.showToast("[驶舰之向] 复制失败，已打印到控制台", 3e3);
          return;
        }
      }
      z.showToast(`[驶舰之向] 已复制 pos.json（${Object.keys(G.posData).length} 名干员）`, 2500);
    }
    return ke(() => {
      clearTimeout(T), w?.(), G.flushPortraitPos();
    }), n(), (u, i) => (a(), l("div", Yn, [
      e("div", Zn, [
        de(pe, {
          modelValue: m.value,
          "onUpdate:modelValue": i[0] || (i[0] = (t) => m.value = t),
          names: $.value,
          onFiltered: i[1] || (i[1] = (t) => o.value = t)
        }, {
          item: Ue(({ char: t, active: d, pick: B }) => [
            e("div", {
              class: W(["listCard", { listCardActive: d }]),
              onClick: (g) => B(t)
            }, [
              e("div", ts, [
                e("div", ns, f(R(le)(t)), 1),
                e("div", ss, f(t), 1)
              ]),
              e("div", os, [
                (a(!0), l(V, null, N(y(t), (g) => (a(), l("div", {
                  key: g.name,
                  class: W(["listSkin", { listSkinActive: d && g.name === C.value }]),
                  onClick: ve((c) => x(t, g.name), ["stop"])
                }, [
                  e("div", as, f(g.name), 1),
                  e("div", {
                    class: W(["skinFlag", { skinFlagOn: g.modified }])
                  }, f(g.modified ? "已调整" : "未调整"), 3)
                ], 10, is))), 128)),
                y(t).length ? O("", !0) : (a(), l("div", ls, "无皮肤数据"))
              ])
            ], 10, es)
          ]),
          _: 1
        }, 8, ["modelValue", "names"])
      ]),
      e("div", rs, [
        e("div", cs, [
          e("div", {
            class: W(["toolBtn", { toolBtnActive: s.value }]),
            onClick: r
          }, f(s.value ? "关闭拖拽调整" : "开启拖拽调整"), 3),
          e("div", {
            class: "toolBtn",
            onClick: H
          }, "复制 pos.json"),
          e("div", us, "右键" + f(s.value ? "" : " / 长按两秒") + "切到下一个干员", 1)
        ]),
        e("div", ds, [
          (a(!0), l(V, null, N(U.value, (t) => (a(), l("div", {
            key: t.name,
            class: W(["skinBtn", { skinBtnActive: t.name === C.value }]),
            onClick: (d) => C.value = t.name
          }, f(t.name), 11, ps))), 128))
        ]),
        e("div", {
          class: W(["stage", { stageDragging: s.value }]),
          onContextmenu: ve(h, ["prevent"]),
          onPointerdown: P,
          onPointerup: A,
          onPointerleave: A,
          onPointercancel: A
        }, [
          e("div", {
            ref_key: "cardEl",
            ref: L,
            class: "previewCard",
            onPointerup: i[2] || (i[2] = (t) => _.value++),
            onWheelPassive: i[3] || (i[3] = (t) => _.value++)
          }, null, 544),
          e("div", vs, [
            e("div", hs, f(v.value), 1),
            e("div", ms, f(m.value), 1),
            e("div", gs, f(C.value), 1),
            e("div", fs, "x " + f(p.value.x.toFixed(3)), 1),
            e("div", _s, "y " + f(p.value.y.toFixed(3)), 1),
            e("div", ys, "scale " + f(p.value.scale.toFixed(2)), 1),
            i[4] || (i[4] = e("div", { class: "sideTip" }, "位置设定按「干员 + 皮肤」存进 json/pos.json，改动即时落盘（松手后约 300ms）。", -1)),
            i[5] || (i[5] = e("div", { class: "sideTip" }, "预览与场上同一套画法：内层是完整原图的画布，框只裁出其中一块，拖出框外的部分游戏里同样看不到。", -1)),
            i[6] || (i[6] = e("div", { class: "sideTip" }, "可拖范围 = 原图比框多出来的那一截（横图在 `x` 上余量最大）。拖到原图边缘就停住，读数跟着停 ≠ 拖拽失灵。", -1))
          ])
        ], 34)
      ])
    ]));
  }
}, ws = /* @__PURE__ */ q($s, [["__scopeId", "data-v-943bea5f"]]), $e = "configUIhelperSeen", ks = [
  {
    panel: "更新公告",
    title: "更新公告",
    guideText: `功能：查看当前版本的新增、调整与适配要求。

怎么用：
1. 顶部先看当前扩展版本和最低适配的无名杀版本。
2. 正文按 Markdown 阅读；新增/调整的干员与卡牌会以按钮组出现，点按钮可查看对应内容。
3. 开发者模式可点右上角「截图本页」导出公告图。

提示：历史版本在「更新日志」里。`
  },
  {
    panel: "征稿在前",
    title: "征稿在前",
    guideText: `功能：查看明日方舟里尚未实装的干员，并了解投稿方式。

怎么用：
1. 左栏浏览名单；顶部搜索框支持干员 id、中文名、拼音。
2. 卡片展示立绘、名称与 id；某个干员实装后会自动从名单消失。
3. 右栏是投稿 QQ 群二维码、群号 104537053、加群/复制按钮与投稿规则。
4. 投稿前请读规则：强度围绕 ol费祎、技能符合剧情、优先投未实装武将；作者可能修改后再实装。

提示：游戏内无法获取的干员不会进入名单。`
  },
  {
    panel: "更新日志",
    title: "更新日志",
    guideText: `功能：按版本回看历史更新记录。

怎么用：
1. 顶部搜索框支持版本号、日期或更新内容关键词。
2. 点版本标题展开/收起；较早版本默认折叠。
3. 版本标题右侧显示该版本的更新项数量。

提示：当前版本的公告在「更新公告」。`
  },
  {
    panel: "扩展介绍",
    title: "扩展介绍",
    guideText: `功能：了解作者、协力、仓库与资料来源。

怎么用：
1. 向下浏览作者、协力 LLM 与扩展仓库入口。
2. 查看干员设计者、特别感谢、配音与资料来源。
3. 需要资源或反馈时，用 QQ 群、百度网盘入口复制群号或链接。

提示：素材版权归原作者与鹰角网络所有。`
  },
  {
    panel: "背景设置",
    title: "背景设置",
    guideText: `功能：给主界面更换背景。

怎么用：
1. 顶部搜索框支持中文/拼音搜索。
2. 展开「驶舰之向扩展背景」或「无名杀自带背景」两组。
3. 点击背景卡片立即切换；当前背景会标记，选择会保存并刷新。

提示：两组可以分别隐藏，方便浏览。`
  },
  {
    panel: "配音设置",
    title: "配音设置",
    guideText: `功能：按干员切换配音语言，并试听技能与阵亡语音。

怎么用：
1. 在左侧列表选择一名驶舰之向干员，支持中文、拼音或技能名搜索。
2. 右侧「配音语言」列出该干员可用的语言（如普通话、日语）；点选后立即保存并重算语音。
3. 「技能配音」按技能逐条点播放键试听；「死亡配音」播放该干员的阵亡语音。
4. 切换语言后，技能/阵亡试听会使用新语言；本地或在线语音由系统自动处理。

注意：只调整驶舰之向干员的配音；本导览只介绍，不会替你修改任何配音。`
  },
  {
    panel: "模组切换",
    title: "模组切换",
    guideText: `功能：给有模组的干员更换证章/模组。

怎么用：
1. 左侧只列出配置了模组的驶舰之向干员，支持中文/拼音/技能名搜索。
2. 右侧查看模组名称、图标、介绍与效果；点击目标模组立即切换并保存。
3. 默认模组是基础证章；部分模组效果需要重启游戏才完全生效。

提示：没有模组的干员不会出现在这一页。`
  },
  {
    panel: "皮肤位置调整",
    title: "皮肤位置调整",
    devOnly: !0,
    guideText: `功能：开发者逐皮肤调整立绘构图与缩放。

怎么用：
1. 左侧选干员与皮肤，卡片会标记「已调整 / 未调整」。
2. 点「开启拖拽调整」后拖动移动、滚轮缩放；右键或长按两秒切下一个干员。
3. 预览与游戏内使用同一套画法与裁切；「复制 pos.json」可导出当前设定。
4. 松手约 300ms 后写入 json/pos.json。

提示：仅开发者模式显示；普通玩家无需调整。`
  }
];
function Cs(S) {
  const $ = Array.isArray(S) ? S : [], m = ks.filter((v) => $.includes(v.panel)), o = [
    {
      id: "configUIhelper-tour-welcome",
      title: "设置页导览",
      text: `这里是驶舰之向的设置页：左侧菜单切换功能，右侧显示对应内容。
打开设置会暂停当前对局；点左上角返回按钮关闭后恢复。
接下来会逐个介绍左侧功能，页面会自动切换。点击高亮的菜单按钮继续，按 Esc 可退出。
本导览只做说明，不会修改任何设置。`,
      position: "center",
      advanceOn: "any"
    }
  ];
  return m.forEach((v, _) => {
    o.push({
      id: "configUIhelper-tour-" + v.panel,
      title: "功能 " + (_ + 1) + " / " + m.length + " · " + v.title,
      text: v.guideText,
      highlight: {
        selector: '[data-config-panel="' + v.panel + '"]',
        padding: 6,
        radius: 4,
        follow: !0
      },
      advanceOn: "highlight",
      waitFor: 800,
      position: { placement: "auto", align: "center", gap: 24 }
    });
  }), o.push({
    id: "configUIhelper-tour-end",
    title: "导览结束",
    text: `导览结束。所有选项都需要在对应页面手动点击才会保存；本导览没有修改任何设置。
点击任意位置关闭导览。`,
    position: "center",
    advanceOn: "any"
  }), {
    id: "configUIhelperTour",
    name: "配置界面功能导览",
    closeOnFinish: !0,
    escapable: !0,
    style: {
      portraitSize: 140,
      dialogMinWidth: 420,
      dialogMaxWidth: 620,
      dialogMinHeight: 150,
      maskOpacity: 0.6,
      showProgress: !0,
      showHint: !0
    },
    steps: o
  };
}
const xs = {
  key: 0,
  class: "backgroundConfigUI"
}, bs = { class: "container" }, Ts = { class: "functionBox" }, Ls = { class: "titleBox" }, Us = { class: "imageBox" }, Is = ["src"], Ss = ["data-config-panel", "onClick"], Ps = { class: "displayArea" }, As = {
  __name: "main",
  setup(S, { expose: $ }) {
    let m = "./extension/WhichWay/image/ui/painter.png";
    const o = [
      { name: "更新公告", component: et, autoLoad: !1 },
      //默认界面,祈求能有更多稿件
      { name: "征稿在前", component: Xn, autoLoad: !0 },
      { name: "更新日志", component: Dt },
      { name: "扩展介绍", component: Ve },
      { name: "背景设置", component: kt },
      { name: "配音设置", component: wn },
      { name: "模组切换", component: Un },
      //皮肤位置调整是开发者工具：普通玩家没有调 pos.json 的需求，误拖还会改坏别人的构图设定
      ...K.isDeveloperMode() ? [{ name: "皮肤位置调整", component: ws }] : []
    ], v = k(""), _ = I(() => {
      const t = o.find((d) => d.name === v.value);
      return t ? t.component : null;
    }), b = I(() => o.map((t) => t.name)), y = k(null), U = async (t) => {
      y.value && (y.value.scrollTop = 0, y.value.style.overflow = ""), v.value = t.name, t.autoLoad && t.onLoad && (await F(), t.onLoad());
    }, C = (t) => {
      const d = o.find((B) => B.name === t);
      d && U(d);
    }, x = () => {
      y.value && (y.value.style.overflow = "auto");
    };
    J(async () => {
      const t = o.find((d) => d.autoLoad) || o[0];
      t && (v.value = t.name, t.onLoad && (await F(), t.onLoad()));
    });
    let L = k(!1);
    const w = () => document.querySelector(".whichWayConfigUIApp");
    let s = !1, p = "", n = null;
    const r = () => {
      n !== null && window.clearTimeout(n), n = null;
    }, h = () => {
      s && (s = !1, p = "", fe.stop("configUI"));
    }, T = (t) => {
      const d = "configUIhelper-tour-";
      if (!t || typeof t.id != "string" || !t.id.startsWith(d)) return;
      const B = t.id.slice(d.length);
      B && B !== "welcome" && B !== "end" && C(B);
    }, P = (t) => {
      if (!t || !Array.isArray(t.steps) || !t.steps.length) return !1;
      try {
        return p = v.value, s = !0, fe.run(t, {
          replace: !0,
          onStep: T,
          onFinish: () => {
            const d = p;
            s = !1, p = "", d && C(d);
          },
          onAbort: () => {
            s = !1, p = "";
          }
        }), !0;
      } catch (d) {
        return s = !1, p = "", console.error("[configUIhelper] 启动导览失败", d), z.showToast("[驶舰之向] 新手指引启动失败，请查看控制台", 3e3, "topLeft", "configUIhelperTourError"), !1;
      }
    }, A = () => {
      if (r(), K.config($e) === !0) return;
      const t = Cs(b.value);
      !t || !Array.isArray(t.steps) || t.steps.length <= 2 || (n = window.setTimeout(() => {
        if (n = null, !L.value) return;
        P(t) && K.saveConfig($e, !0);
      }, 350));
    }, H = async () => {
      const t = L.value;
      L.value = !0;
      const d = w();
      if (d && (d.style.display = ""), se.pause2(), !t) {
        if (r(), await F(), !L.value) return;
        A();
      }
    }, u = () => {
      r(), h(), L.value = !1;
      const t = w();
      t && (t.style.display = "none"), se.resume2();
    };
    return $({
      show: H,
      hide: u,
      toggle: () => {
        const t = w(), d = !!t && t.style.display !== "none";
        d && (r(), h()), t && (t.style.display = t.style.display === "none" ? "" : "none"), L.value = !L.value, d || F().then(A);
      }
    }), (t, d) => R(L) ? (a(), l("div", xs, [
      e("div", bs, [
        e("div", { class: "titleBox" }, [
          e("div", {
            class: "ControlCPClose",
            onClick: u
          }),
          d[0] || (d[0] = e("div", { class: "titleText" }, "文明的存续", -1))
        ]),
        e("div", Ts, [
          e("div", Ls, [
            e("div", Us, [
              e("img", { src: R(m) }, null, 8, Is)
            ]),
            d[1] || (d[1] = e("div", { class: "title" }, "功能设置", -1))
          ]),
          (a(), l(V, null, N(o, (B, g) => e("div", {
            key: g,
            class: W(["funcButton", { selectedButton_ConfigUI_SJZX: v.value === B.name }]),
            "data-config-panel": B.name,
            onClick: (c) => U(B)
          }, f(B.name), 11, Ss)), 64))
        ]),
        e("div", Ps, [
          v.value ? (a(), we(Ie(_.value), {
            key: 0,
            onLoaded: x
          }, null, 32)) : O("", !0)
        ])
      ])
    ])) : O("", !0);
  }
}, Es = /* @__PURE__ */ q(As, [["__scopeId", "data-v-2f1c9794"]]);
class Hs {
  constructor() {
    this.app = this.createApp(), this.vueInstance = null, this.mainComponent = null, Pe({
      name: "configUI_system",
      fn: () => {
        Z.create.system("驶舰之向", () => {
          this.show();
        });
      }
    }), Ae({
      name: "configUI_initBackground",
      fn: () => {
        K.setBgI();
      }
    });
  }
  app;
  vueInstance;
  mainComponent;
  /**
   * 创建vue应用的容器
   * @returns {HTMLElement}
   */
  createApp() {
    const $ = Z.create.div(".whichWayConfigUIApp", document.body);
    return $.style.width = "100%", $.style.height = "100%", $.style.position = "absolute", $.style.top = "0px", $.style.left = "0px", $.style.zIndex = "19", $.style.display = "none", $;
  }
  /**
   * 打开快速配置界面
   */
  show() {
    this.vueInstance || (this.vueInstance = Se(Es), this.mainComponent = this.vueInstance.mount(this.app)), this.mainComponent?.show && this.mainComponent.show();
  }
  toggle() {
    this.mainComponent?.toggle && this.mainComponent.toggle();
  }
  hide() {
    this.mainComponent?.hide && this.mainComponent.hide();
  }
}
const Ce = new Hs();
Ee({
  name: "whichWayConfigUI_setDev",
  fn: () => {
    window.whichwayConfigUI = Ce;
  }
});
window.whichWay.register("configUI", Ce);
export {
  Ce as whichWayConfigUI
};
