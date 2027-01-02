import { ui as se, lib as ne, game as re, get as Z } from "noname";
import { ref as P, computed as L, onMounted as ee, nextTick as X, onUnmounted as ge, watch as J, openBlock as a, createElementBlock as l, createElementVNode as e, toDisplayString as v, unref as D, createCommentVNode as j, Fragment as H, renderList as F, reactive as Be, withDirectives as oe, vModelText as de, createTextVNode as N, normalizeClass as M, vShow as Ee, renderSlot as Oe, createVNode as pe, normalizeStyle as Le, createBlock as ce, onBeforeUnmount as ye, withCtx as Ie, withModifiers as ve, resolveDynamicComponent as Me, createApp as Ve } from "vue";
import { onArenaReady as je, onContent as He, onSetDev as We } from "./hooks.js";
import { whichWayUtil as te } from "./utill.js";
import { w as ke } from "./arknight-arkidMigration-shared.js";
import { w as fe, s as Ne, r as Fe } from "./updateLog-shared.js";
import { w as De, M as Re, l as qe, c as $e, g as Ge, C as ze, r as Ke, f as _e, s as Qe, a as Je, h as Xe, A as Ce } from "./achievement-AchievementCard-shared.js";
import { _ as G } from "./_plugin-vue_export-helper.js";
import { w as we, E as Ye } from "./config-data-shared.js";
import * as ae from "pinyin-pro";
import { whichWayFile as z } from "./file.js";
import { whichWayAudio as ue } from "./audio.js";
import { w as Y, i as Ze, D as q, a as et, e as xe, m as tt, b as nt } from "./skin-PortraitLayers-shared.js";
import { whichWayArknight as le } from "./arknight.js";
import { whichWayToast as K } from "./toast.js";
import { whichWayCharacterModules as st } from "./modules.js";
import { f as ot, t as at, h as it, c as lt, q as rt, F as ct } from "./achievement-data-shared.js";
import be from "./helper.js";
const dt = { class: "UpdateCurrentTitle" }, ut = {
  key: 0,
  class: "UpdateCurrentActions"
}, vt = ["disabled"], pt = { class: "UpdateCurrentOverVersion" }, ht = ["innerHTML"], mt = {
  key: 1,
  class: "UpdateCurrentOther"
}, _t = { class: "section-title" }, ft = {
  key: 2,
  class: "UpdateCurrentOther"
}, gt = { class: "section-title" }, yt = {
  __name: "updateCurrent",
  setup(B) {
    const x = P(ke.ext), r = P(ke.noname.over), d = fe.currentLog, f = L(() => Ne(d?.md, d)), k = (c) => {
      const _ = c.type === "player", i = c.group !== "adjust";
      return _ ? i ? "新增干员" : "调整干员" : i ? "新增卡牌" : "调整卡牌";
    }, I = /* @__PURE__ */ new Map(), w = (c, _) => {
      c ? I.set(_, c) : I.delete(_);
    }, b = () => {
      I.forEach((c, _) => {
        const i = f.value[_];
        if (!c || !i || i.type === "html") return;
        c.innerHTML = "";
        const o = i.type === "player", p = o ? se?.create?.buttonPresets?.character : se?.create?.buttonPresets?.vcard;
        if (typeof p != "function") {
          console.warn(`[UpdateCurrent] 按钮 API 不可用，跳过渲染：${i.type}`);
          return;
        }
        i.items.forEach((C) => {
          try {
            const U = p(C, o ? "player" : "card");
            if (U?.nodeType !== 1) return;
            o && U.addEventListener("dblclick", (E) => {
              E.stopPropagation(), De.create(C);
            }), c.appendChild(U);
          } catch (U) {
            console.error(`创建${o ? "角色" : "卡片"} ${C} 失败:`, U);
          }
        });
      });
    };
    ee(() => {
      X(b);
    }), ge(() => {
      I.forEach((c) => {
        c.innerHTML = "";
      }), I.clear();
    }), J(
      () => f.value,
      () => {
        X(b);
      },
      { deep: !0 }
    );
    const g = P(null), $ = P(!1), S = te.isDeveloperMode(), T = async () => {
      const c = g.value;
      if (!c || $.value) return;
      $.value = !0;
      const _ = {
        transition: c.style.transition,
        position: c.style.position,
        height: c.style.height,
        maxHeight: c.style.maxHeight,
        overflow: c.style.overflow
      };
      c.style.transition = "none", c.style.position = "static", c.style.height = "auto", c.style.maxHeight = "none", c.style.overflow = "visible", c.offsetHeight;
      const i = c.offsetWidth, o = c.offsetHeight;
      try {
        const { domToJpeg: p } = await import("./index.js"), C = await p(c, {
          width: i,
          height: o,
          scale: 1.5,
          quality: 0.82,
          backgroundColor: "#1e2733",
          //排除操作栏（截图按钮自身）
          filter: (E) => !(E instanceof HTMLElement && E.classList.contains("UpdateCurrentActions"))
        }), U = document.createElement("a");
        U.download = `驶舰之向-更新公告-v${x.value}.jpg`, U.href = C, U.click();
      } catch (p) {
        console.error("[UpdateCurrent] 截图失败:", p), alert("截图失败，详见控制台");
      } finally {
        c.style.transition = _.transition, c.style.position = _.position, c.style.height = _.height, c.style.maxHeight = _.maxHeight, c.style.overflow = _.overflow, $.value = !1;
      }
    };
    return (c, _) => (a(), l("div", {
      ref_key: "rootRef",
      ref: g,
      class: "updateCurrent"
    }, [
      e("div", dt, "驶舰之向 v" + v(x.value) + "更新内容", 1),
      D(S) ? (a(), l("div", ut, [
        e("button", {
          type: "button",
          class: "capture-btn",
          disabled: $.value,
          onClick: T
        }, v($.value ? "截图中…" : "截图本页"), 9, vt)
      ])) : j("", !0),
      e("div", pt, "最低适配版本: " + v(r.value), 1),
      (a(!0), l(H, null, F(f.value, (i, o) => (a(), l(H, { key: o }, [
        i.type === "html" ? (a(), l("div", {
          key: 0,
          class: "UpdateCurrentContent md-body",
          innerHTML: i.html
        }, null, 8, ht)) : i.type === "player" ? (a(), l("div", mt, [
          e("div", _t, v(k(i)), 1),
          e("div", {
            ref_for: !0,
            ref: (p) => w(p, o),
            class: "character-container"
          }, null, 512)
        ])) : (a(), l("div", ft, [
          e("div", gt, v(k(i)), 1),
          e("div", {
            ref_for: !0,
            ref: (p) => w(p, o),
            class: "card-container"
          }, null, 512)
        ]))
      ], 64))), 128))
    ], 512));
  }
}, kt = /* @__PURE__ */ G(yt, [["__scopeId", "data-v-1106bf04"]]), $t = { class: "background-setting-wrapper" }, Ct = { class: "search-box" }, wt = { class: "image-box" }, xt = ["src"], bt = { class: "bg-section" }, Tt = { class: "bg-title" }, St = { class: "highlight" }, Pt = ["onClick"], Lt = { class: "img-box" }, It = ["src", "alt"], Ut = { class: "title" }, At = {
  key: 0,
  class: "current-tag"
}, Bt = { class: "bg-section" }, Et = { class: "bg-title" }, Ot = { class: "highlight" }, Mt = ["onClick"], Vt = { class: "img-box" }, jt = ["src", "alt"], Ht = { class: "title" }, Wt = {
  key: 0,
  class: "current-tag"
}, Nt = {
  __name: "backgroundSet",
  emits: ["loaded"],
  setup(B, { emit: x }) {
    const r = x, d = P(null), f = P(""), k = P(""), I = P(!1), w = P(!1), b = Be({
      original: {},
      ext: {}
    }), g = P(""), $ = P(`${ne.assetURL}image/background/`), S = P(""), T = P("");
    ee(async () => {
      try {
        b.original = ne.configMenu.appearence.config.image_background.item || {};
        const h = we.getBackgroundData();
        b.ext = h || {};
        const u = we.getBackgroundData(null, !0);
        g.value = u?.url || "";
        const s = ne.config.ChangeBgI_mrfz || ne.config.image_background;
        S.value = s, Object.keys(b.ext).includes(s) ? T.value = "ext" : Object.keys(b.original).includes(s) && (T.value = "original"), k.value = z.compilePath("ui:watch.png"), d.value && r("loaded");
      } catch (h) {
        console.error("[BackgroundSetting] 初始化失败:", h);
      }
    });
    const c = L(() => i(b.ext)), _ = L(() => i(b.original));
    function i(h) {
      const u = f.value.trim().toLowerCase();
      if (!u) return h;
      const s = {};
      for (const [y, V] of Object.entries(h)) {
        if (V.toLowerCase().includes(u)) {
          s[y] = V;
          continue;
        }
        try {
          typeof ae < "u" && ae.pinyin(V, {
            type: "array",
            toneType: "none"
          }).join(" ").toLowerCase().includes(u) && (s[y] = V);
        } catch (t) {
          return console.warn("拼音转换失败:", t), h;
        }
      }
      return s;
    }
    function o(h) {
      return `${g.value}${h}.jpg`;
    }
    function p(h) {
      return `${$.value}${h}.jpg`;
    }
    function C(h, u) {
      return S.value === h && T.value === u;
    }
    function U(h, u) {
      C(h, u) || (S.value = h, T.value = u, u === "ext" ? (re.saveConfig("ChangeBgI_mrfz", h), te.setBgI()) : (re.saveConfig("ChangeBgI_mrfz", void 0), te.setBgI(), ne.configMenu.appearence.config.image_background.onclick(h)));
    }
    function E() {
      I.value = !I.value;
    }
    function O() {
      w.value = !w.value;
    }
    return ge(() => {
    }), (h, u) => (a(), l("div", $t, [
      e("div", Ct, [
        e("div", wt, [
          k.value ? (a(), l("img", {
            key: 0,
            src: k.value,
            alt: "搜索图标"
          }, null, 8, xt)) : j("", !0)
        ]),
        oe(e("input", {
          "onUpdate:modelValue": u[0] || (u[0] = (s) => f.value = s),
          type: "text",
          class: "search-input",
          placeholder: "支持中文和拼音搜索~"
        }, null, 512), [
          [de, f.value]
        ])
      ]),
      e("div", {
        ref_key: "scrollContainer",
        ref: d,
        class: "scroll-container"
      }, [
        e("div", bt, [
          e("div", Tt, [
            u[3] || (u[3] = N(" 驶舰之向扩展背景 ", -1)),
            e("span", {
              class: "hidden-button",
              onClick: E
            }, [
              u[1] || (u[1] = N(" [", -1)),
              e("span", St, v(I.value ? "展示" : "隐藏"), 1),
              u[2] || (u[2] = N("] ", -1))
            ])
          ]),
          e("div", {
            class: M(["bg-container", { "hidden-sjzx": I.value }])
          }, [
            (a(!0), l(H, null, F(c.value, (s, y) => (a(), l("div", {
              key: `ext-${y}`,
              class: M(["bg-box", { "current-bg": C(y, "ext") }]),
              onClick: (V) => U(y, "ext")
            }, [
              e("div", Lt, [
                e("img", {
                  src: o(y),
                  alt: s
                }, null, 8, It)
              ]),
              e("div", Ut, [
                N(v(s) + " ", 1),
                C(y, "ext") ? (a(), l("span", At, "(当前背景)")) : j("", !0)
              ])
            ], 10, Pt))), 128))
          ], 2)
        ]),
        e("div", Bt, [
          e("div", Et, [
            u[6] || (u[6] = N(" 无名杀自带背景 ", -1)),
            e("span", {
              class: "hidden-button",
              onClick: O
            }, [
              u[4] || (u[4] = N(" [", -1)),
              e("span", Ot, v(w.value ? "展示" : "隐藏"), 1),
              u[5] || (u[5] = N("] ", -1))
            ])
          ]),
          e("div", {
            class: M(["bg-container", { "hidden-sjzx": w.value }])
          }, [
            (a(!0), l(H, null, F(_.value, (s, y) => (a(), l("div", {
              key: `original-${y}`,
              class: M(["bg-box", { "current-bg": C(y, "original") }]),
              onClick: (V) => U(y, "original")
            }, [
              e("div", Vt, [
                e("img", {
                  src: p(y),
                  alt: s
                }, null, 8, jt)
              ]),
              e("div", Ht, [
                N(v(s) + " ", 1),
                C(y, "original") ? (a(), l("span", Wt, "(当前背景)")) : j("", !0)
              ])
            ], 10, Mt))), 128))
          ], 2)
        ])
      ], 512)
    ]));
  }
}, Ft = /* @__PURE__ */ G(Nt, [["__scopeId", "data-v-b56c40f0"]]), Dt = { class: "update-log-wrapper" }, Rt = { class: "search-box" }, qt = { class: "image-box" }, Gt = ["src"], zt = {
  key: 0,
  class: "welcome-section"
}, Kt = ["innerHTML"], Qt = { class: "version-list" }, Jt = ["onClick"], Xt = { class: "version-info" }, Yt = { class: "version-number" }, Zt = { class: "version-date" }, en = { class: "version-toggle" }, tn = { class: "toggle-icon" }, nn = { class: "update-count" }, sn = { class: "version-content" }, on = { class: "update-items" }, an = ["innerHTML"], ln = {
  key: 0,
  class: "no-results"
}, rn = {
  __name: "updateLog",
  emits: ["loaded"],
  setup(B, { emit: x }) {
    const r = x, d = P(null), f = P(""), k = P(""), I = P(""), w = P([]), b = L(() => {
      if (!f.value.trim())
        return w.value;
      const _ = f.value.trim().toLowerCase();
      return w.value.filter((i) => i.version.toLowerCase().includes(_) || i.date.toLowerCase().includes(_) ? !0 : i.items.some((o) => o.replace(/<[^>]*>/g, "").toLowerCase().includes(_)));
    });
    function g(_) {
      if (!_) {
        console.warn("[UpdateLog] 更新日志为空");
        return;
      }
      try {
        const o = _.replace(/<pre[^>]*>/g, "").replace(/<\/pre>/g, "").trim().split(`
`).map((O) => O.trim()), p = [];
        let C = 0;
        for (let O = 0; O < o.length; O++) {
          if (/^\d{4}\.\d{1,2}\.\d{1,2}\s+v\d+\.\d+/.test(o[O])) {
            C = O;
            break;
          }
          o[O] && p.push(o[O]);
        }
        p.length > 0 && (I.value = p.join("<br>"));
        const U = [];
        let E = null;
        for (let O = C; O < o.length; O++) {
          const h = o[O].trim(), u = h.match(/^(\d{4}\.\d{1,2}\.\d{1,2})\s+(v\d+\.\d+(?:\.\d+)?)/);
          if (u) {
            E && U.push(E), E = {
              id: `v${U.length + 1}`,
              date: u[1],
              version: u[2],
              items: [],
              collapsed: U.length > 2
              // 默认折叠较旧的版本
            };
            continue;
          }
          if (E && h) {
            let s = h.replace(/^"/, "").replace(/",?$/, "").trim();
            s && E.items.push(s);
          }
        }
        E && U.push(E), w.value = U, console.log("[UpdateLog] 已解析", U.length, "个版本");
      } catch (i) {
        console.error("[UpdateLog] 解析更新日志失败:", i);
      }
    }
    const $ = [
      { pattern: /新增(干员|皮肤|动态皮肤|背景|成就|模组|功能|模式)/g, className: "keyword-add" },
      { pattern: /调整(技能|武将)/g, className: "keyword-modify" },
      { pattern: /修复.*?的bug/g, className: "keyword-fix" },
      { pattern: /优化.*?/g, className: "keyword-optimize" },
      { pattern: /删除.*?/g, className: "keyword-remove" }
    ];
    function S(_, i, o) {
      return _.split(/(<[^>]+>)/).map((p) => p.startsWith("<") ? p : p.replace(i, (C) => `<span class="${o}">${C}</span>`)).join("");
    }
    function T(_) {
      let i = _;
      i = i.replace(/\\`/g, "`"), i = i.replace(/^[-*+]\s+/, ""), i = i.replace(/&lt;/g, "<").replace(/&gt;/g, ">");
      let o = Fe(i);
      for (const { pattern: p, className: C } of $)
        o = S(o, p, C);
      return o;
    }
    function c(_) {
      _.collapsed = !_.collapsed;
    }
    return ee(async () => {
      try {
        fe.updateLog ? g(fe.updateLog) : console.warn("[UpdateLog] 未找到更新日志数据"), k.value = z.compilePath("ui:watch.png"), d.value && r("loaded");
      } catch (_) {
        console.error("[UpdateLog] 初始化失败:", _);
      }
    }), ge(() => {
    }), (_, i) => (a(), l("div", Dt, [
      e("div", Rt, [
        e("div", qt, [
          k.value ? (a(), l("img", {
            key: 0,
            src: k.value,
            alt: "搜索图标"
          }, null, 8, Gt)) : j("", !0)
        ]),
        oe(e("input", {
          "onUpdate:modelValue": i[0] || (i[0] = (o) => f.value = o),
          type: "text",
          class: "search-input",
          placeholder: "搜索版本号、日期或更新内容..."
        }, null, 512), [
          [de, f.value]
        ])
      ]),
      e("div", {
        ref_key: "scrollContainer",
        ref: d,
        class: "scroll-container"
      }, [
        I.value ? (a(), l("div", zt, [
          e("div", {
            class: "welcome-content",
            innerHTML: I.value
          }, null, 8, Kt)
        ])) : j("", !0),
        e("div", Qt, [
          (a(!0), l(H, null, F(b.value, (o) => (a(), l("div", {
            key: o.id,
            class: M(["version-card", { collapsed: o.collapsed }])
          }, [
            e("div", {
              class: "version-header",
              onClick: (p) => c(o)
            }, [
              e("div", Xt, [
                e("span", Yt, v(o.version), 1),
                e("span", Zt, v(o.date), 1)
              ]),
              e("div", en, [
                e("span", tn, v(o.collapsed ? "▶" : "▼"), 1),
                e("span", nn, v(o.items.length) + " 项更新", 1)
              ])
            ], 8, Jt),
            oe(e("div", sn, [
              e("ul", on, [
                (a(!0), l(H, null, F(o.items, (p, C) => (a(), l("li", {
                  key: C,
                  class: "update-item",
                  innerHTML: T(p)
                }, null, 8, an))), 128))
              ])
            ], 512), [
              [Ee, !o.collapsed]
            ])
          ], 2))), 128)),
          b.value.length === 0 ? (a(), l("div", ln, [...i[1] || (i[1] = [
            e("div", { class: "no-results-icon" }, "🔍", -1),
            e("div", { class: "no-results-text" }, "没有找到匹配的更新记录", -1)
          ])])) : j("", !0)
        ])
      ], 512)
    ]));
  }
}, cn = /* @__PURE__ */ G(rn, [["__scopeId", "data-v-236dc088"]]);
function ie(B) {
  return String(Z.translation(B) || B).replace(/<[^>]+>/g, "");
}
function dn(B) {
  const x = /* @__PURE__ */ new Map();
  for (const r of B) {
    const d = ie(r), f = [d, r];
    try {
      if (typeof ae < "u") {
        const k = ae.pinyin(d, {
          type: "array",
          toneType: "none"
        }).join(" ").toLowerCase();
        f.push(k, k.replace(/\s/g, ""));
      }
    } catch (k) {
      console.warn("[charSearch] 拼音转换失败:", k);
    }
    for (const k of Z.character(r)?.skills || [])
      f.push(k), f.push(String(Z.translation(k) || "").replace(/<[^>]+>/g, ""));
    x.set(r, f.join(" ").toLowerCase());
  }
  return x;
}
function un(B, x, r) {
  const d = x.trim().toLowerCase();
  if (!d) return B;
  const f = d.replace(/\s/g, ""), k = [];
  for (const I of B) {
    const w = r.get(I) || "";
    (w.includes(d) || w.replace(/\s/g, "").includes(f)) && k.push(I);
  }
  return k;
}
const vn = { class: "char-picker" }, pn = { class: "search-box" }, hn = { class: "image-box" }, mn = ["src"], _n = ["placeholder"], fn = { class: "char-grid" }, gn = ["onClick"], yn = {
  key: 0,
  class: "empty-tip"
}, kn = {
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
  setup(B, { emit: x }) {
    const r = B, d = x, f = P(""), k = z.compilePath("ui:watch.png"), I = ($) => ie($), w = L(() => dn(r.names)), b = L(() => un(r.names, f.value, w.value));
    J(
      b,
      ($) => d("filtered", $),
      { immediate: !0 }
    );
    function g($) {
      d("update:modelValue", $);
    }
    return ($, S) => (a(), l("div", vn, [
      e("div", pn, [
        e("div", hn, [
          D(k) ? (a(), l("img", {
            key: 0,
            src: D(k),
            alt: "搜索图标"
          }, null, 8, mn)) : j("", !0)
        ]),
        oe(e("input", {
          "onUpdate:modelValue": S[0] || (S[0] = (T) => f.value = T),
          type: "text",
          class: "search-input",
          placeholder: B.placeholder
        }, null, 8, _n), [
          [de, f.value]
        ])
      ]),
      e("div", fn, [
        (a(!0), l(H, null, F(b.value, (T) => (a(), l(H, { key: T }, [
          $.$slots.item ? Oe($.$slots, "item", {
            key: 0,
            char: T,
            active: T === B.modelValue,
            pick: g
          }, void 0, !0) : (a(), l("div", {
            key: 1,
            class: M(["char-item", { "char-item-active": T === B.modelValue }]),
            onClick: (c) => g(T)
          }, v(I(T)), 11, gn))
        ], 64))), 128)),
        b.value.length ? j("", !0) : (a(), l("div", yn, v(B.emptyText), 1))
      ])
    ]));
  }
}, he = /* @__PURE__ */ G(kn, [["__scopeId", "data-v-eb466f81"]]), $n = { class: "audio-setting" }, Cn = { class: "picker-col" }, wn = { class: "detail-col" }, xn = {
  key: 0,
  class: "hint"
}, bn = { class: "char-card" }, Tn = { class: "char-meta" }, Sn = { class: "detail-title" }, Pn = { class: "current-line" }, Ln = { class: "current-value" }, In = {
  key: 0,
  class: "lang-list"
}, Un = ["onClick"], An = { class: "selectText" }, Bn = {
  key: 1,
  class: "hint"
}, En = {
  key: 2,
  class: "play-list"
}, On = { class: "play-name" }, Mn = ["onClick"], Vn = {
  key: 3,
  class: "hint"
}, jn = { class: "play-row" }, Hn = { class: "play-name" }, Wn = {
  __name: "audioSetting",
  emits: ["loaded"],
  setup(B, { emit: x }) {
    const r = x, d = P(""), f = P(0), k = L(() => window.whichWaySave?.allCharacters || []), I = L(() => {
      const i = Z.translation(d.value) || d.value;
      return String(i).replace(/<[^>]+>/g, "");
    }), w = L(() => {
      if (f.value, !d.value) return {};
      const i = Y.getCurrentSkinPath(d.value) || "";
      return { backgroundImage: i.startsWith("url") ? i : `url("${i}")` };
    }), b = L(() => d.value ? ue.getCharacterAvailableLang(d.value) || [] : []), g = L(() => (f.value, d.value ? ue.getCharacterLang(d.value) : "")), $ = L(() => (f.value, d.value ? (Z.character(d.value)?.skills || []).map((i) => ({ id: i, label: Z.translation(i) })) : [])), S = (i) => le.getVoiceLangTranslation(i) || i;
    async function T(i) {
      if (i !== g.value) {
        if (!window.whichWaySave?.hasChar(d.value)) {
          K.showToast("[驶舰之向] 请勿修改非驶舰之向的武将配音！");
          return;
        }
        await ue.setCustomAudio(d.value, i), f.value++;
      }
    }
    function c(i) {
      ue.playSkillAudio(i, d.value);
    }
    function _() {
      re.tryDieAudio(d.value);
    }
    return ee(() => r("loaded")), (i, o) => (a(), l("div", $n, [
      e("div", Cn, [
        pe(he, {
          modelValue: d.value,
          "onUpdate:modelValue": o[0] || (o[0] = (p) => d.value = p),
          names: k.value
        }, null, 8, ["modelValue", "names"])
      ]),
      e("div", wn, [
        d.value ? (a(), l(H, { key: 1 }, [
          e("div", bn, [
            e("div", {
              class: "char-avatar",
              style: Le(w.value)
            }, null, 4),
            e("div", Tn, [
              e("div", Sn, v(I.value), 1),
              e("div", Pn, [
                o[1] || (o[1] = N("当前配音：", -1)),
                e("span", Ln, v(S(g.value)), 1)
              ])
            ])
          ]),
          o[2] || (o[2] = e("div", { class: "section-title" }, "配音语言", -1)),
          b.value.length ? (a(), l("div", In, [
            (a(!0), l(H, null, F(b.value, (p) => (a(), l("div", {
              key: p,
              class: "selectWrapper",
              onClick: (C) => T(p)
            }, [
              e("div", {
                class: M(p === g.value ? "choice" : "nochoice")
              }, null, 2),
              e("div", {
                class: M(p === g.value ? "choice-content" : "nochoice-content")
              }, [
                e("div", An, v(S(p)), 1)
              ], 2)
            ], 8, Un))), 128))
          ])) : (a(), l("div", Bn, "该干员暂无可切换的配音语言")),
          o[3] || (o[3] = e("div", { class: "section-title" }, "技能配音", -1)),
          $.value.length ? (a(), l("div", En, [
            (a(!0), l(H, null, F($.value, (p) => (a(), l("div", {
              key: p.id,
              class: "play-row"
            }, [
              e("div", On, v(p.label), 1),
              e("div", {
                class: "play-btn",
                onClick: (C) => c(p.id)
              }, null, 8, Mn)
            ]))), 128))
          ])) : (a(), l("div", Vn, "该干员暂无技能")),
          o[4] || (o[4] = e("div", { class: "section-title" }, "死亡配音", -1)),
          e("div", jn, [
            e("div", Hn, v(I.value) + " 阵亡语音", 1),
            e("div", {
              class: "play-btn",
              onClick: _
            })
          ])
        ], 64)) : (a(), l("div", xn, "请先在左侧选择一名驶舰之向干员"))
      ])
    ]));
  }
}, Nn = /* @__PURE__ */ G(Wn, [["__scopeId", "data-v-3cb8014e"]]), Fn = { class: "module-setting" }, Dn = { class: "picker-col" }, Rn = { class: "detail-col" }, qn = {
  key: 0,
  class: "hint"
}, Gn = { class: "detail-title" }, zn = {
  __name: "moduleSetting",
  emits: ["loaded"],
  setup(B, { emit: x }) {
    const r = x, d = P(""), f = L(() => Object.keys(st.modules || {})), k = L(() => {
      const I = Z.translation(d.value) || d.value;
      return String(I).replace(/<[^>]+>/g, "");
    });
    return ee(() => r("loaded")), (I, w) => (a(), l("div", Fn, [
      e("div", Dn, [
        pe(he, {
          modelValue: d.value,
          "onUpdate:modelValue": w[0] || (w[0] = (b) => d.value = b),
          names: f.value,
          "empty-text": "没有配置模组的干员"
        }, null, 8, ["modelValue", "names"])
      ]),
      e("div", Rn, [
        d.value ? (a(), l(H, { key: 1 }, [
          e("div", Gn, v(k.value) + " · 模组", 1),
          (a(), ce(Re, {
            key: d.value,
            name: d.value
          }, null, 8, ["name"]))
        ], 64)) : (a(), l("div", qn, "请先在左侧选择一名干员"))
      ])
    ]));
  }
}, Kn = /* @__PURE__ */ G(zn, [["__scopeId", "data-v-03a92dac"]]), Qn = { class: "solicit-forth" }, Jn = { class: "left-pane" }, Xn = { class: "search-box" }, Yn = { class: "image-box" }, Zn = ["src"], es = { class: "card-grid" }, ts = { class: "image-box-card" }, ns = ["src", "alt"], ss = {
  key: 1,
  class: "operator-image no-image"
}, os = { class: "operator-name" }, as = { class: "operator-id" }, is = {
  key: 0,
  class: "empty-tip"
}, ls = { class: "right-pane" }, rs = { class: "submut-total submut-total-extra" }, cs = { class: "submit-channel" }, ds = ["src"], us = { class: "group-btns" }, vs = { class: "submit-rules" }, ps = { class: "rules-list" }, hs = {
  key: 1,
  class: "char-plain"
}, Te = "104537053", Se = "ol_feiyi", ms = "https://qm.qq.com/cgi-bin/qm/qr?_wv=1027&k=f5IbwM5In_2WKgo4e6-eGdRKpyszhmZV&authKey=cQ6aXKkQ4skbgLGtO6LP5IV66qaaU0sNn1BaDqK1dr02R2inCUGlHLpabzqc2JOS&noverify=0&group_code=104537053", _s = {
  __name: "solicitForth",
  emits: ["loaded"],
  setup(B, { emit: x }) {
    const r = x, d = P(""), f = z.compilePath("ui:watch.png"), k = z.compilePath("dec:qq1.jpg"), I = { backgroundImage: `url("${z.compilePath("ui:solicitForth/poster.png")}")` }, w = P([]);
    function b(n) {
      return z.characterPortraitExt[n] ? z.getCharacterPortraitPath(n) : "";
    }
    function g(n, t) {
      const m = [n, t];
      try {
        if (typeof ae < "u") {
          const A = ae.pinyin(t, {
            type: "array",
            toneType: "none"
          }).join(" ").toLowerCase();
          m.push(A, A.replace(/\s/g, ""));
        }
      } catch (A) {
        console.warn("[solicitForth] 拼音转换失败:", A);
      }
      return m.join(" ").toLowerCase();
    }
    ee(() => {
      const n = le.arknightData?.character_table ?? {}, t = new Set(le.exsitArk), m = [];
      for (const A of le.vaildArkId) {
        const Q = n[A]?.name ?? A;
        m.push({
          id: A,
          name: Q,
          image: b(A),
          implemented: t.has(A),
          //游戏内拿不得到的角色不进征稿名单，但搜索时仍要说明原因，否则玩家以为表里没这个人
          obtainable: le.isObtainable(A),
          search: g(A, Q)
        });
      }
      m.sort((A, Q) => A.name.localeCompare(Q.name, "zh-Hans-CN")), w.value = m, r("loaded");
    });
    const $ = L(() => d.value.trim().toLowerCase());
    function S(n, t) {
      const m = n.search;
      return m.includes(t) || m.replace(/\s/g, "").includes(t.replace(/\s/g, ""));
    }
    const T = L(() => w.value.filter((n) => !n.implemented && n.obtainable)), c = L(() => {
      const n = $.value;
      return n ? T.value.filter((t) => S(t, n)) : T.value;
    }), _ = L(() => {
      const n = $.value;
      return n ? w.value.filter((t) => t.implemented && t.obtainable && S(t, n)) : [];
    }), i = L(() => {
      const n = $.value;
      return n ? w.value.filter((t) => !t.implemented && !t.obtainable && S(t, n)) : [];
    }), o = L(() => {
      if (!$.value) {
        const n = w.value.filter((t) => t.obtainable).length;
        return `未实装 ${T.value.length} / 共 ${n} 名可获取干员`;
      }
      return `命中 ${c.value.length} 名`;
    }), p = L(() => $.value !== "" && (c.value.length > 0 || _.value.length > 0)), C = L(() => {
      if (!$.value) return "";
      if (_.value.length > 0) {
        const t = _.value.slice(0, 5).map((A) => A.name), m = _.value.length > t.length ? ` 等${_.value.length}名` : "";
        return `「${t.join("、")}${m}」明日方舟里有，驶舰之向也已实装`;
      }
      if (c.value.length > 0) return "";
      if (i.value.length > 0) {
        const t = i.value.slice(0, 5).map((A) => A.name), m = i.value.length > t.length ? ` 等${i.value.length}名` : "";
        return `「${t.join("、")}${m}」明日方舟里有，但游戏内无法获取（预备干员／活动 NPC 一类），不列入征稿名单`;
      }
      return "明日方舟的干员表里没有找到这个id／名字／拼音";
    }), U = L(() => $.value ? "没有匹配的未实装干员（试试干员id、中文名或拼音）" : "所有明日方舟干员都已实装"), E = P("复制群号");
    let O = null;
    ye(() => clearTimeout(O));
    function h() {
      window.open(ms);
    }
    async function u(n) {
      try {
        if (navigator.clipboard?.writeText)
          return await navigator.clipboard.writeText(n), !0;
      } catch (t) {
        console.warn("[solicitForth] Clipboard API 不可用，改用 execCommand:", t);
      }
      try {
        const t = document.createElement("textarea");
        t.value = n, t.style.cssText = "position:fixed;left:-9999px;top:-9999px;", document.body.appendChild(t), t.select();
        const m = document.execCommand("copy");
        return t.remove(), m;
      } catch (t) {
        return console.error("[solicitForth] 复制失败:", t), !1;
      }
    }
    async function s() {
      const n = await u(Te);
      E.value = n ? "已复制" : "复制失败", clearTimeout(O), O = setTimeout(() => E.value = "复制群号", 1500);
    }
    const y = !!ne.character[Se];
    function V() {
      se.click.charactercard(Se, null, !0);
      const n = se.window?.lastElementChild;
      n?.classList.contains("popup-container") && n.querySelector(".menubg.charactercard") && (n.style.zIndex = "20");
    }
    return (n, t) => (a(), l("div", Qn, [
      e("div", Jn, [
        e("div", { class: "submit-poster" }, [
          e("div", {
            class: "poster",
            style: I
          })
        ]),
        e("div", Xn, [
          e("div", Yn, [
            e("img", {
              src: D(f),
              alt: "搜索图标"
            }, null, 8, Zn)
          ]),
          oe(e("input", {
            "onUpdate:modelValue": t[0] || (t[0] = (m) => d.value = m),
            type: "text",
            class: "search-input",
            placeholder: "输入干员id、中文名或拼音搜索未实装的干员~"
          }, null, 512), [
            [de, d.value]
          ])
        ]),
        C.value ? (a(), l("div", {
          key: 0,
          class: M(["search-status", { "is-hit": p.value }])
        }, v(C.value), 3)) : j("", !0),
        e("div", es, [
          (a(!0), l(H, null, F(c.value, (m) => (a(), l("div", {
            key: m.id,
            class: "operator-card"
          }, [
            e("div", ts, [
              m.image ? (a(), l("img", {
                key: 0,
                src: m.image,
                class: "operator-image",
                loading: "lazy",
                decoding: "async",
                fetchpriority: "low",
                alt: m.name
              }, null, 8, ns)) : (a(), l("div", ss, "暂无立绘"))
            ]),
            e("div", os, v(m.name), 1),
            e("div", as, v(m.id), 1),
            t[1] || (t[1] = e("div", { class: "operator-tag" }, "未实装", -1))
          ]))), 128)),
          c.value.length ? j("", !0) : (a(), l("div", is, v(U.value), 1))
        ])
      ]),
      e("div", ls, [
        e("div", rs, v(o.value), 1),
        e("div", cs, [
          t[2] || (t[2] = e("div", { class: "pane-title" }, "投稿渠道", -1)),
          e("img", {
            class: "qr-img",
            src: D(k),
            alt: "驶舰之向投稿群二维码"
          }, null, 8, ds),
          e("div", { class: "group-no-line" }, "群号：" + v(Te)),
          e("div", us, [
            e("div", {
              class: "pane-btn",
              onClick: h
            }, "加入群聊"),
            e("div", {
              class: "pane-btn",
              onClick: s
            }, v(E.value), 1)
          ])
        ]),
        e("div", vs, [
          t[8] || (t[8] = e("div", { class: "pane-title" }, "投稿规则", -1)),
          e("ol", ps, [
            e("li", null, [
              t[3] || (t[3] = N(" 强度保持在 ", -1)),
              y ? (a(), l("span", {
                key: 0,
                class: "char-link",
                onClick: V
              }, "ol费祎")) : (a(), l("span", hs, "ol费祎")),
              t[4] || (t[4] = N(" 上下 ", -1))
            ]),
            t[5] || (t[5] = e("li", null, "技能组设计须符合剧情", -1)),
            t[6] || (t[6] = e("li", null, "尽量投稿本扩展中没有的武将，如投稿已有武将，实装将会较慢", -1)),
            t[7] || (t[7] = e("li", null, "本人可能会对稿件进行修改再实装，如介意请在投稿时说明", -1))
          ])
        ])
      ])
    ]));
  }
}, fs = /* @__PURE__ */ G(_s, [["__scopeId", "data-v-d0c5e8df"]]), gs = { class: "pos-setting" }, ys = { class: "picker-col" }, ks = ["onClick"], $s = { class: "listHead" }, Cs = { class: "listName" }, ws = { class: "listId" }, xs = { class: "listSkins" }, bs = ["onClick"], Ts = { class: "listSkinName" }, Ss = {
  key: 0,
  class: "listSkinEmpty"
}, Ps = { class: "stage-col" }, Ls = { class: "toolRow" }, Is = { class: "toolHint" }, Us = { class: "skinRow" }, As = ["onClick"], Bs = { class: "stageSide" }, Es = { class: "sideLine" }, Os = { class: "sideLine" }, Ms = { class: "sideLine" }, Vs = { class: "sideLine" }, js = { class: "sideLine" }, Hs = { class: "sideLine" }, Ws = {
  __name: "portraitPosSetting",
  setup(B) {
    const x = L(() => window.whichWaySave?.allCharacters?.filter(Ze) ?? []), r = P(x.value[0] || ""), d = P([]), f = L(() => r.value ? ie(r.value) : "（未选择干员）"), k = P(0);
    function I(h, u) {
      const s = Y.posData[h];
      return s != null && Object.prototype.hasOwnProperty.call(s, u);
    }
    function w(h) {
      if (k.value, !h) return [];
      const u = Y.getCharacterSkin(h) || {}, s = [];
      u[q] || s.push({ name: q, path: z.getCharacterPortraitPath(h), modified: I(h, q) });
      for (const y in u) s.push({ name: y, path: u[y], modified: I(h, y) });
      return s;
    }
    const b = L(() => w(r.value)), g = P(q);
    function $(h, u) {
      g.value = u, r.value !== h && (r.value = h);
    }
    J(r, () => {
      b.value.some((h) => h.name === g.value) || (g.value = q);
    }), J(r, async () => {
      await X(), document.querySelector(".listCardActive")?.scrollIntoView({ block: "nearest" });
    });
    const S = P(null);
    let T;
    const c = P(!1), _ = L(() => (k.value, r.value ? Y.getPortraitPos(r.value, g.value) : { x: 0, y: 0, scale: et }));
    async function i() {
      await X();
      const h = S.value;
      if (!h || !r.value) return;
      const u = b.value.find((s) => s.name === g.value);
      if (T?.(), T = void 0, !u?.path) {
        K.showToast(`[驶舰之向] 预览绘制失败：找不到 ${r.value} 的 ${g.value} 图片`, 3e3);
        return;
      }
      if (!tt(h, u.path)) {
        K.showToast(`[驶舰之向] 预览绘制失败：找不到 ${r.value} 的 ${g.value} 图片`, 3e3);
        return;
      }
      c.value && (T = xe(h));
    }
    J([r, g], i), J(c, async () => {
      T?.(), T = void 0, c.value && (await X(), S.value && (T = xe(S.value), T || (K.showToast("[驶舰之向] 当前预览不是驶舰之向的干员立绘，无法拖拽", 3e3), c.value = !1)));
    });
    function o() {
      c.value = !c.value;
    }
    function p() {
      const h = d.value.length ? d.value : x.value;
      if (!h.length) return;
      const u = h.indexOf(r.value);
      r.value = h[u + 1 >= h.length ? 0 : u + 1];
    }
    let C;
    function U(h) {
      c.value || h.button !== 0 || (C = setTimeout(p, 2e3));
    }
    function E() {
      clearTimeout(C), C = void 0;
    }
    async function O() {
      Y.flushPortraitPos();
      const h = nt();
      try {
        await navigator.clipboard.writeText(h);
      } catch {
        const s = document.createElement("textarea");
        s.value = h, s.style.position = "fixed", s.style.opacity = "0", document.body.appendChild(s), s.select();
        const y = document.execCommand("copy");
        if (s.remove(), !y) {
          console.log(`[whichWayPosEditor] 复制失败，内容如下：
`, h), K.showToast("[驶舰之向] 复制失败，已打印到控制台", 3e3);
          return;
        }
      }
      K.showToast(`[驶舰之向] 已复制 pos.json（${Object.keys(Y.posData).length} 名干员）`, 2500);
    }
    return ye(() => {
      clearTimeout(C), T?.(), Y.flushPortraitPos();
    }), i(), (h, u) => (a(), l("div", gs, [
      e("div", ys, [
        pe(he, {
          modelValue: r.value,
          "onUpdate:modelValue": u[0] || (u[0] = (s) => r.value = s),
          names: x.value,
          onFiltered: u[1] || (u[1] = (s) => d.value = s)
        }, {
          item: Ie(({ char: s, active: y, pick: V }) => [
            e("div", {
              class: M(["listCard", { listCardActive: y }]),
              onClick: (n) => V(s)
            }, [
              e("div", $s, [
                e("div", Cs, v(D(ie)(s)), 1),
                e("div", ws, v(s), 1)
              ]),
              e("div", xs, [
                (a(!0), l(H, null, F(w(s), (n) => (a(), l("div", {
                  key: n.name,
                  class: M(["listSkin", { listSkinActive: y && n.name === g.value }]),
                  onClick: ve((t) => $(s, n.name), ["stop"])
                }, [
                  e("div", Ts, v(n.name), 1),
                  e("div", {
                    class: M(["skinFlag", { skinFlagOn: n.modified }])
                  }, v(n.modified ? "已调整" : "未调整"), 3)
                ], 10, bs))), 128)),
                w(s).length ? j("", !0) : (a(), l("div", Ss, "无皮肤数据"))
              ])
            ], 10, ks)
          ]),
          _: 1
        }, 8, ["modelValue", "names"])
      ]),
      e("div", Ps, [
        e("div", Ls, [
          e("div", {
            class: M(["toolBtn", { toolBtnActive: c.value }]),
            onClick: o
          }, v(c.value ? "关闭拖拽调整" : "开启拖拽调整"), 3),
          e("div", {
            class: "toolBtn",
            onClick: O
          }, "复制 pos.json"),
          e("div", Is, "右键" + v(c.value ? "" : " / 长按两秒") + "切到下一个干员", 1)
        ]),
        e("div", Us, [
          (a(!0), l(H, null, F(b.value, (s) => (a(), l("div", {
            key: s.name,
            class: M(["skinBtn", { skinBtnActive: s.name === g.value }]),
            onClick: (y) => g.value = s.name
          }, v(s.name), 11, As))), 128))
        ]),
        e("div", {
          class: M(["stage", { stageDragging: c.value }]),
          onContextmenu: ve(p, ["prevent"]),
          onPointerdown: U,
          onPointerup: E,
          onPointerleave: E,
          onPointercancel: E
        }, [
          e("div", {
            ref_key: "cardEl",
            ref: S,
            class: "previewCard",
            onPointerup: u[2] || (u[2] = (s) => k.value++),
            onWheelPassive: u[3] || (u[3] = (s) => k.value++)
          }, null, 544),
          e("div", Bs, [
            e("div", Es, v(f.value), 1),
            e("div", Os, v(r.value), 1),
            e("div", Ms, v(g.value), 1),
            e("div", Vs, "x " + v(_.value.x.toFixed(3)), 1),
            e("div", js, "y " + v(_.value.y.toFixed(3)), 1),
            e("div", Hs, "scale " + v(_.value.scale.toFixed(2)), 1),
            u[4] || (u[4] = e("div", { class: "sideTip" }, "位置设定按「干员 + 皮肤」存进 json/pos.json，改动即时落盘（松手后约 300ms）。", -1)),
            u[5] || (u[5] = e("div", { class: "sideTip" }, "预览与场上同一套画法：内层是完整原图的画布，框只裁出其中一块，拖出框外的部分游戏里同样看不到。", -1)),
            u[6] || (u[6] = e("div", { class: "sideTip" }, "可拖范围 = 原图比框多出来的那一截（横图在 `x` 上余量最大）。拖到原图边缘就停住，读数跟着停 ≠ 拖拽失灵。", -1))
          ])
        ], 34)
      ])
    ]));
  }
}, Ns = /* @__PURE__ */ G(Ws, [["__scopeId", "data-v-853583fb"]]), Fs = { class: "char-card-pos-setting" }, Ds = { class: "picker-col" }, Rs = ["onClick"], qs = { class: "listHead" }, Gs = { class: "listName" }, zs = { class: "listId" }, Ks = { class: "listSkins" }, Qs = ["onClick"], Js = { class: "listSkinName" }, Xs = { class: "skinFlags" }, Ys = {
  key: 0,
  class: "listSkinEmpty"
}, Zs = { class: "stage-col" }, eo = { class: "toolRow" }, to = { class: "toolHint" }, no = { class: "skinRow" }, so = ["onClick"], oo = {
  key: 0,
  class: "skinBtnDyn"
}, ao = {
  key: 0,
  class: "modeRow"
}, io = { class: "modeLabel" }, lo = {
  key: 0,
  class: "modeBtns"
}, ro = {
  key: 1,
  class: "modeOnly"
}, co = { class: "previewCardHost" }, uo = {
  key: 1,
  class: "previewEmpty"
}, vo = { class: "stageSide" }, po = { class: "sideTop" }, ho = { class: "sideName" }, mo = { class: "sideId" }, _o = { class: "sideSkin" }, fo = { class: "sideMode" }, go = { class: "readRow" }, yo = { class: "readItem" }, ko = { class: "readVal" }, $o = { class: "readItem" }, Co = { class: "readVal" }, wo = { class: "readItem" }, xo = { class: "readVal" }, bo = {
  __name: "charCardPosSetting",
  setup(B) {
    const x = L(() => [...window.whichWaySave?.allCharacters ?? []]), r = P(x.value[0] || ""), d = P([]), f = L(() => r.value ? ie(r.value) : "（未选择干员）");
    qe();
    function k(n, t, m) {
      return Xe(n, t, m);
    }
    function I(n) {
      return n === "both" ? "静/动" : n === "dynamic" ? "动皮" : "静皮";
    }
    function w(n) {
      if ($e.value, !n) return [];
      const t = Y.getCharacterSkin(n) || {}, m = window.whichWaySave?.dycSave?.assets?.[n] || {}, A = [], Q = Object.prototype.hasOwnProperty.call(t, q), W = (R, Ae, me) => ({
        name: R,
        path: Ae,
        kind: me,
        // 静皮与动皮分别查各自的参数：可双形态的皮肤两枚标记彼此独立
        modifiedStatic: me !== "dynamic" && k(n, R, "static"),
        modifiedDynamic: me !== "static" && k(n, R, "dynamic")
      });
      Q || A.push(W(q, z.getCharacterPortraitPath(n), m[q] ? "both" : "static"));
      for (const R in t)
        A.push(W(R, t[R], m[R] ? "both" : "static"));
      for (const R in m)
        Object.prototype.hasOwnProperty.call(t, R) || !Q && R === q || A.push(W(R, "", "dynamic"));
      return A;
    }
    const b = L(() => w(r.value)), g = P(q), $ = P("static"), S = L(() => b.value.find((n) => n.name === g.value) || null), T = L(() => {
      const n = S.value?.kind;
      return $.value === "dynamic" && (n === "dynamic" || n === "both") ? "动皮预览" : n === "dynamic" ? "动皮" : "静态立绘";
    }), c = L(() => {
      const n = S.value?.kind;
      return $.value === "dynamic" && (n === "dynamic" || n === "both");
    }), _ = L(() => {
      const n = S.value?.kind;
      return n === "dynamic" || n === "both" && $.value === "dynamic" ? "dynamic" : "static";
    });
    function i(n, t) {
      t && (g.value = t, r.value !== n && (r.value = n));
    }
    J(
      r,
      () => {
        b.value.some((n) => n.name === g.value) || (g.value = b.value[0]?.name || q);
      },
      { immediate: !0 }
    ), J(
      [r, g],
      () => {
        const n = S.value;
        if (!n) {
          $.value = "static";
          return;
        }
        $.value = n.kind === "static" ? "static" : "dynamic";
      },
      { immediate: !0 }
    ), J(r, async () => {
      await X(), document.querySelector(".listCardActive")?.scrollIntoView({ block: "nearest" });
    });
    const o = P(!1);
    function p() {
      r.value && (o.value = !o.value);
    }
    const C = L(() => ($e.value, r.value ? Ge(r.value, g.value, _.value) : { x: 0, y: 0, scale: 1 }));
    function U() {
      if (!r.value) return;
      const n = _.value, t = n === "dynamic" ? "动皮" : "静皮", m = Ke(r.value, g.value, n);
      _e(), K.showToast(
        m ? `[驶舰之向] 已重置 ${r.value} · ${g.value} 的${t}立绘调整` : `[驶舰之向] 当前${t}立绘已是默认位置 / 大小`,
        2200
      );
    }
    function E() {
      const n = d.value.length ? d.value : x.value;
      if (!n.length) return;
      const t = n.indexOf(r.value);
      r.value = n[t + 1 >= n.length ? 0 : t + 1];
    }
    function O() {
      const n = b.value, t = n.findIndex((m) => m.name === g.value);
      if (t >= 0 && t + 1 < n.length) {
        g.value = n[t + 1].name;
        return;
      }
      E();
    }
    function h() {
      O();
    }
    let u;
    function s(n) {
      o.value || n.button !== 0 || (u = setTimeout(O, 2e3));
    }
    function y() {
      clearTimeout(u), u = void 0;
    }
    async function V() {
      _e();
      const n = Qe();
      try {
        await navigator.clipboard.writeText(n);
      } catch {
        const m = document.createElement("textarea");
        m.value = n, m.style.position = "fixed", m.style.opacity = "0", document.body.appendChild(m), m.select();
        const A = document.execCommand("copy");
        if (m.remove(), !A) {
          console.log(`[whichWayCharCardPosEditor] 复制失败，内容如下：
`, n), K.showToast("[驶舰之向] 复制失败，已打印到控制台", 3e3);
          return;
        }
      }
      K.showToast(`[驶舰之向] 已复制 charCardPos.json（${Object.keys(Je()).length} 名干员）`, 2500);
    }
    return ye(() => {
      clearTimeout(u), _e();
    }), (n, t) => (a(), l("div", Fs, [
      e("div", Ds, [
        pe(he, {
          modelValue: r.value,
          "onUpdate:modelValue": t[0] || (t[0] = (m) => r.value = m),
          names: x.value,
          onFiltered: t[1] || (t[1] = (m) => d.value = m)
        }, {
          item: Ie(({ char: m, active: A, pick: Q }) => [
            e("div", {
              class: M(["listCard", { listCardActive: A }]),
              onClick: (W) => Q(m)
            }, [
              e("div", qs, [
                e("div", Gs, v(D(ie)(m)), 1),
                e("div", zs, v(m), 1)
              ]),
              e("div", Ks, [
                (a(!0), l(H, null, F(w(m), (W) => (a(), l("div", {
                  key: W.name,
                  class: M(["listSkin", { listSkinActive: A && W.name === g.value }]),
                  onClick: ve((R) => i(m, W.name), ["stop"])
                }, [
                  e("div", Js, v(W.name), 1),
                  e("div", {
                    class: M(["skinKind", `skinKind-${W.kind}`])
                  }, v(I(W.kind)), 3),
                  e("div", Xs, [
                    W.kind !== "dynamic" ? (a(), l("div", {
                      key: 0,
                      class: M(["skinFlag", { skinFlagOn: W.modifiedStatic }]),
                      title: "静态立绘参数"
                    }, "静" + v(W.modifiedStatic ? "已调" : "未调"), 3)) : j("", !0),
                    W.kind !== "static" ? (a(), l("div", {
                      key: 1,
                      class: M(["skinFlag", { skinFlagOn: W.modifiedDynamic }]),
                      title: "动态立绘参数"
                    }, "动" + v(W.modifiedDynamic ? "已调" : "未调"), 3)) : j("", !0)
                  ])
                ], 10, Qs))), 128)),
                w(m).length ? j("", !0) : (a(), l("div", Ys, "无皮肤数据"))
              ])
            ], 10, Rs)
          ]),
          _: 1
        }, 8, ["modelValue", "names"])
      ]),
      e("div", Zs, [
        e("div", eo, [
          e("div", {
            class: M(["toolBtn", { toolBtnActive: o.value }]),
            onClick: p
          }, v(o.value ? "关闭拖拽调整" : "开启拖拽调整"), 3),
          e("div", {
            class: "toolBtn",
            title: "只重置当前预览的静皮或动皮参数",
            onClick: U
          }, "重置当前"),
          e("div", {
            class: "toolBtn",
            onClick: V
          }, "复制 charCardPos.json"),
          e("div", to, "右键" + v(o.value ? "" : " / 长按两秒") + "切到下一个皮肤，没有则切到下一个干员", 1)
        ]),
        e("div", no, [
          (a(!0), l(H, null, F(b.value, (m) => (a(), l("div", {
            key: m.name,
            class: M(["skinBtn", { skinBtnActive: m.name === g.value }]),
            onClick: (A) => g.value = m.name
          }, [
            N(v(m.name) + " ", 1),
            m.kind !== "static" ? (a(), l("span", oo, "动")) : j("", !0)
          ], 10, so))), 128))
        ]),
        S.value ? (a(), l("div", ao, [
          e("div", io, "当前预览：" + v(r.value) + " · " + v(g.value) + " · " + v(T.value), 1),
          S.value.kind === "both" ? (a(), l("div", lo, [
            e("div", {
              class: M(["modeBtn", { modeBtnActive: $.value === "dynamic" }]),
              onClick: t[2] || (t[2] = (m) => $.value = "dynamic")
            }, "动皮预览", 2),
            e("div", {
              class: M(["modeBtn", { modeBtnActive: $.value === "static" }]),
              onClick: t[3] || (t[3] = (m) => $.value = "static")
            }, "静皮预览", 2)
          ])) : (a(), l("div", ro, v(S.value.kind === "dynamic" ? "这张皮肤只有动皮数据" : "这张皮肤只有静态立绘"), 1))
        ])) : j("", !0),
        e("div", {
          class: M(["stage", { stageDragging: o.value }]),
          onContextmenu: ve(h, ["prevent"]),
          onPointerdown: s,
          onPointerup: y,
          onPointerleave: y,
          onPointercancel: y
        }, [
          e("div", co, [
            r.value ? (a(), ce(ze, {
              key: 0,
              name: r.value,
              preview: !0,
              "preview-skin": g.value,
              "preview-dynamic": c.value,
              "preview-adjust": o.value
            }, null, 8, ["name", "preview-skin", "preview-dynamic", "preview-adjust"])) : (a(), l("div", uo, "未选择干员"))
          ]),
          e("div", vo, [
            e("div", po, [
              e("div", ho, [
                N(v(f.value) + " ", 1),
                e("span", mo, v(r.value), 1)
              ]),
              e("div", _o, [
                N(v(g.value) + " ", 1),
                e("span", fo, v(T.value), 1)
              ])
            ]),
            e("div", go, [
              e("div", yo, [
                t[4] || (t[4] = e("span", { class: "readLabel" }, "X 偏移", -1)),
                e("span", ko, v(C.value.x.toFixed(3)), 1)
              ]),
              e("div", $o, [
                t[5] || (t[5] = e("span", { class: "readLabel" }, "Y 偏移", -1)),
                e("span", Co, v(C.value.y.toFixed(3)), 1)
              ]),
              e("div", wo, [
                t[6] || (t[6] = e("span", { class: "readLabel" }, "缩放倍率", -1)),
                e("span", xo, v(C.value.scale.toFixed(2)) + "×", 1)
              ])
            ]),
            t[7] || (t[7] = e("div", { class: "sideTip" }, " 设定按「干员 + 静/动皮 + 皮肤名」分别存进 json/charCardPos.json：同名静皮与动皮各用一套参数，互不影响。拖动 / 松手即落盘。 ", -1)),
            t[8] || (t[8] = e("div", { class: "sideTip" }, " X / Y 是相对立绘框宽高的比例；缩放范围 0.20× ~ 5.00×。开启拖拽后在预览上拖动改位置、滚轮缩放；「重置当前」只重置当前预览的静/动皮这一套。 ", -1))
          ])
        ], 34)
      ])
    ]));
  }
}, To = /* @__PURE__ */ G(bo, [["__scopeId", "data-v-bdd0e5b5"]]), So = { class: "achievement-panel" }, Po = { class: "achHead" }, Lo = { class: "achTitleBox" }, Io = { class: "achSubText" }, Uo = { class: "achSearchBox" }, Ao = { class: "achProgress" }, Bo = {
  key: 0,
  class: "achDisabled"
}, Eo = { class: "achSectionTitle" }, Oo = { class: "achGrid" }, Mo = {
  key: 0,
  class: "achEmpty"
}, Vo = { class: "achSectionTitle" }, jo = { class: "achGrid" }, Ho = {
  key: 0,
  class: "achEmpty"
}, Wo = {
  __name: "AchievementPanel",
  emits: ["loaded"],
  setup(B, { emit: x }) {
    const r = x, d = ot(), f = at(), k = it(), I = lt(), w = f ? Math.round(I / f * 100) : 0, b = P(""), g = (o) => String(o ?? "").replace(/<[^>]+>/g, ""), $ = (o) => k[o.id] === !0, S = (o) => {
      if (!o.relation || o.char === !1) return "";
      const p = g(Z.translation(o.relation));
      return p && p !== o.relation ? p : "";
    }, T = (o) => {
      const p = b.value.trim().toLowerCase();
      return p ? !$(o) && o.hidden ? "『???』 这是一个隐藏成就".includes(p) : [g(o.name), o.id, o.condition, S(o), ...ct(o)].map((U) => g(U).toLowerCase()).join(" ").includes(p) : !0;
    }, c = rt().filter(Boolean), _ = L(() => c.filter((o) => k[o.id] && T(o))), i = L(() => c.filter((o) => !k[o.id] && T(o)));
    return ee(() => r("loaded")), (o, p) => (a(), l("div", So, [
      e("div", Po, [
        e("div", Lo, [
          p[2] || (p[2] = e("div", { class: "achTitleText" }, "光荣之路", -1)),
          e("div", Io, [
            p[1] || (p[1] = N("已获得蚀刻章 ", -1)),
            e("b", null, v(D(I)), 1),
            N(" / " + v(D(f)), 1)
          ])
        ]),
        e("div", Uo, [
          oe(e("input", {
            "onUpdate:modelValue": p[0] || (p[0] = (C) => b.value = C),
            class: "achSearch",
            type: "text",
            placeholder: "搜索成就名称 / 编号"
          }, null, 512), [
            [de, b.value]
          ])
        ])
      ]),
      e("div", Ao, [
        e("div", {
          class: "achProgressBar",
          style: Le({ width: D(w) + "%" })
        }, null, 4)
      ]),
      D(d) ? j("", !0) : (a(), l("div", Bo, "成就模式已关闭（选项 → 扩展 → 驶舰之向 → 成就模式），本局不会记录新成就。")),
      e("div", Eo, "已获得蚀刻章（" + v(_.value.length) + "）", 1),
      e("div", Oo, [
        (a(!0), l(H, null, F(_.value, (C) => (a(), ce(Ce, {
          key: C.id,
          item: C,
          unlocked: !0
        }, null, 8, ["item"]))), 128)),
        _.value.length ? j("", !0) : (a(), l("div", Mo, v(b.value ? "没有匹配的已解锁成就" : "还没有获得任何蚀刻章"), 1))
      ]),
      e("div", Vo, "未获得蚀刻章（" + v(i.value.length) + "）", 1),
      e("div", jo, [
        (a(!0), l(H, null, F(i.value, (C) => (a(), ce(Ce, {
          key: C.id,
          item: C,
          unlocked: !1
        }, null, 8, ["item"]))), 128)),
        i.value.length ? j("", !0) : (a(), l("div", Ho, v(b.value ? "没有匹配的未解锁成就" : "全部蚀刻章已收集完毕"), 1))
      ])
    ]));
  }
}, No = /* @__PURE__ */ G(Wo, [["__scopeId", "data-v-a9bda267"]]), Pe = "configUIhelperSeen", Fo = [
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
function Do(B) {
  const x = Array.isArray(B) ? B : [], r = Fo.filter((f) => x.includes(f.panel)), d = [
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
  return r.forEach((f, k) => {
    d.push({
      id: "configUIhelper-tour-" + f.panel,
      title: "功能 " + (k + 1) + " / " + r.length + " · " + f.title,
      text: f.guideText,
      highlight: {
        selector: '[data-config-panel="' + f.panel + '"]',
        padding: 6,
        radius: 4,
        follow: !0
      },
      advanceOn: "highlight",
      waitFor: 800,
      position: { placement: "auto", align: "center", gap: 24 }
    });
  }), d.push({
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
    steps: d
  };
}
const Ro = {
  key: 0,
  class: "backgroundConfigUI"
}, qo = { class: "container" }, Go = { class: "functionBox" }, zo = { class: "titleBox" }, Ko = { class: "imageBox" }, Qo = ["src"], Jo = ["data-config-panel", "onClick"], Xo = {
  __name: "main",
  setup(B, { expose: x }) {
    let r = "./extension/WhichWay/image/ui/painter.png";
    const d = [
      { name: "更新公告", component: kt, autoLoad: !1 },
      //默认界面,祈求能有更多稿件
      { name: "征稿在前", component: fs, autoLoad: !0 },
      { name: "更新日志", component: cn },
      { name: "扩展介绍", component: Ye },
      { name: "背景设置", component: Ft },
      { name: "配音设置", component: Nn },
      { name: "模组切换", component: Kn },
      //光荣之路（成就）：旧版设置界面里的「光荣之路」页
      { name: "成就", component: No },
      //皮肤位置调整 / 武将卡立绘调整都是开发者工具：普通玩家没有调 json 的需求，误拖还会改坏构图设定
      ...te.isDeveloperMode() ? [
        { name: "皮肤位置调整", component: Ns },
        { name: "武将卡立绘调整", component: To }
      ] : []
    ], f = P(""), k = L(() => {
      const s = d.find((y) => y.name === f.value);
      return s ? s.component : null;
    }), I = L(() => d.map((s) => s.name)), w = P(null), b = async (s) => {
      w.value && (w.value.scrollTop = 0, w.value.style.overflow = ""), f.value = s.name, s.autoLoad && s.onLoad && (await X(), s.onLoad());
    }, g = (s) => {
      const y = d.find((V) => V.name === s);
      y && b(y);
    }, $ = () => {
      w.value && (w.value.style.overflow = "auto");
    };
    ee(async () => {
      const s = d.find((y) => y.autoLoad) || d[0];
      s && (f.value = s.name, s.onLoad && (await X(), s.onLoad()));
    });
    let S = P(!1);
    const T = () => document.querySelector(".whichWayConfigUIApp");
    let c = !1, _ = "", i = null;
    const o = () => {
      i !== null && window.clearTimeout(i), i = null;
    }, p = () => {
      c && (c = !1, _ = "", be.stop("configUI"));
    }, C = (s) => {
      const y = "configUIhelper-tour-";
      if (!s || typeof s.id != "string" || !s.id.startsWith(y)) return;
      const V = s.id.slice(y.length);
      V && V !== "welcome" && V !== "end" && g(V);
    }, U = (s) => {
      if (!s || !Array.isArray(s.steps) || !s.steps.length) return !1;
      try {
        return _ = f.value, c = !0, be.run(s, {
          replace: !0,
          onStep: C,
          onFinish: () => {
            const y = _;
            c = !1, _ = "", y && g(y);
          },
          onAbort: () => {
            c = !1, _ = "";
          }
        }), !0;
      } catch (y) {
        return c = !1, _ = "", console.error("[configUIhelper] 启动导览失败", y), K.showToast("[驶舰之向] 新手指引启动失败，请查看控制台", 3e3, "topLeft", "configUIhelperTourError"), !1;
      }
    }, E = () => {
      if (o(), te.config(Pe) === !0) return;
      const s = Do(I.value);
      !s || !Array.isArray(s.steps) || s.steps.length <= 2 || (i = window.setTimeout(() => {
        if (i = null, !S.value) return;
        U(s) && te.saveConfig(Pe, !0);
      }, 350));
    }, O = async () => {
      const s = S.value;
      S.value = !0;
      const y = T();
      if (y && (y.style.display = ""), re.pause2(), !s) {
        if (o(), await X(), !S.value) return;
        E();
      }
    }, h = () => {
      o(), p(), S.value = !1;
      const s = T();
      s && (s.style.display = "none"), re.resume2();
    };
    return x({
      show: O,
      hide: h,
      toggle: () => {
        S.value ? h() : O();
      }
    }), (s, y) => D(S) ? (a(), l("div", Ro, [
      e("div", qo, [
        e("div", { class: "titleBox" }, [
          e("div", {
            class: "ControlCPClose",
            onClick: h
          }),
          y[0] || (y[0] = e("div", { class: "titleText" }, "文明的存续", -1))
        ]),
        e("div", Go, [
          e("div", zo, [
            e("div", Ko, [
              e("img", { src: D(r) }, null, 8, Qo)
            ]),
            y[1] || (y[1] = e("div", { class: "title" }, "功能设置", -1))
          ]),
          (a(), l(H, null, F(d, (V, n) => e("div", {
            key: n,
            class: M(["funcButton", { selectedButton_ConfigUI_SJZX: f.value === V.name }]),
            "data-config-panel": V.name,
            onClick: (t) => b(V)
          }, v(V.name), 11, Jo)), 64))
        ]),
        e("div", {
          ref_key: "displayAreaRef",
          ref: w,
          class: "displayArea"
        }, [
          f.value ? (a(), ce(Me(k.value), {
            key: 0,
            onLoaded: $
          }, null, 32)) : j("", !0)
        ], 512)
      ])
    ])) : j("", !0);
  }
}, Yo = /* @__PURE__ */ G(Xo, [["__scopeId", "data-v-89dd9bd9"]]);
class Zo {
  constructor() {
    this.app = this.createApp(), this.vueInstance = null, this.mainComponent = null, je({
      name: "configUI_system",
      fn: () => {
        se.create.system("驶舰之向", () => {
          this.show();
        });
      }
    }), He({
      name: "configUI_initBackground",
      fn: () => {
        te.setBgI();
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
    const x = se.create.div(".whichWayConfigUIApp", document.body);
    return x.style.width = "100%", x.style.height = "100%", x.style.position = "absolute", x.style.top = "0px", x.style.left = "0px", x.style.zIndex = "19", x.style.display = "none", x;
  }
  /**
   * 打开快速配置界面
   */
  show() {
    this.vueInstance || (this.vueInstance = Ve(Yo), this.mainComponent = this.vueInstance.mount(this.app)), this.mainComponent?.show && this.mainComponent.show();
  }
  toggle() {
    this.mainComponent?.toggle && this.mainComponent.toggle();
  }
  hide() {
    this.mainComponent?.hide && this.mainComponent.hide();
  }
}
const Ue = new Zo();
We({
  name: "whichWayConfigUI_setDev",
  fn: () => {
    window.whichwayConfigUI = Ue;
  }
});
window.whichWay.register("configUI", Ue);
export {
  Ue as whichWayConfigUI
};
