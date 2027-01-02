import { lib as h, get as Ne, game as Oe } from "noname";
import { defineComponent as ze, ref as f, computed as De, reactive as _e, onMounted as Ye, nextTick as k, onBeforeUnmount as Fe, openBlock as A, createElementBlock as C, createElementVNode as c, normalizeStyle as ke, toDisplayString as R, Fragment as Ee, renderList as Le, normalizeClass as Ae, createApp as He } from "vue";
import { _ as Be } from "./_plugin-vue_export-helper.js";
import { i as Ue, g as qe } from "./modes-framework-shared.js";
import { onConfig as Ke } from "./hooks.js";
import { whichWayToast as Ve } from "./toast.js";
const je = { class: "mcb-root" }, Ge = { class: "mcb-container-box" }, Xe = { class: "mcb-current" }, Ze = { class: "mcb-current-info" }, Je = { class: "mcb-info-wrapper" }, Qe = { class: "mcb-detail" }, et = { class: "mcb-nav-wrapper" }, tt = ["onClick"], nt = { class: "mcb-list-wrapper" }, st = ["onClick"], it = { class: "mcb-list-item-name" }, Ce = 20, at = /* @__PURE__ */ ze({
  __name: "ModeCarousel",
  props: {
    items: {},
    bg: {},
    initialMode: {}
  },
  emits: ["pick"],
  setup(i, { emit: s }) {
    const n = i, y = s, u = f(0), v = f(!1), _ = f(""), N = f(""), O = f(""), te = f(""), S = f(!1), ne = f(null), z = f(null), D = f(null), se = f(null), Y = f(null), ie = f(null), ae = f(null), oe = f(null), Re = De(() => n.items[u.value] || null), F = (e) => e ? `url("${e}")` : "none", re = (e) => new Promise((t) => setTimeout(t, e));
    async function H(e, t, a) {
      if (!e) return;
      const o = t * 50;
      e.style.setProperty("--mcb-dx", o + "px"), e.classList.add("mcb-t-out"), await re(180), e.classList.remove("mcb-t-out"), a(), await k(), e.classList.add("mcb-t-in"), await k(), e.classList.remove("mcb-t-in");
    }
    async function ce(e, t) {
      const a = ne.value;
      if (!a) return;
      for (; a.children.length < 2; ) {
        const m = document.createElement("div");
        m.className = "mcb-stage-img mcb-stage-hidden", a.appendChild(m);
      }
      const o = a.children[0], r = a.children[1], d = e === 1 ? "right bottom" : "left top", x = e === 1 ? "left top" : "right bottom";
      for (r.classList.remove("mcb-stage-hidden"), r.style.backgroundImage = F(t), o.style.transformOrigin = d, r.style.transformOrigin = x, o.style.transition = "none", r.style.transition = "none", o.style.transform = "scale(1)", r.style.transform = "scale(0)", o.style.opacity = "1", r.style.opacity = "1", await k(), o.style.transition = "transform .42s cubic-bezier(.6,.05,.3,1)", r.style.transition = "transform .42s cubic-bezier(.6,.05,.3,1)", o.style.transform = "scale(0)", r.style.transform = "scale(1)", await re(420), o.remove(), r.classList.remove("mcb-stage-img-active"), te.value = t, r.style.transform = "none", r.style.transition = "none"; a.children.length < 2; ) {
        const m = document.createElement("div");
        m.className = "mcb-stage-img mcb-stage-hidden", a.appendChild(m);
      }
    }
    const le = /* @__PURE__ */ new Set();
    function ue(e) {
      if (!e || le.has(e)) return;
      le.add(e);
      const t = new Image();
      t.decoding = "async", t.src = e, t.decode?.().catch(() => {
      });
    }
    function de(e) {
      const t = n.items.length;
      if (!t) return;
      const a = (d) => n.items[(d % t + t) % t].art;
      [e, e + 1, e - 1].forEach((d) => ue(a(d)));
      const o = () => n.items.forEach((d) => ue(d.art)), r = window.requestIdleCallback;
      typeof r == "function" ? r(o, { timeout: 2e3 }) : setTimeout(o, 600);
    }
    async function B(e, t) {
      if (v.value || S.value) return;
      const a = n.items.length;
      if (!a) return;
      const o = (e + a) % a, r = n.items[o];
      v.value = !0, u.value = o, await k(), me(), de(o), await Promise.all([H(ie.value, t, () => _.value = r.serial), H(ae.value, t, () => N.value = r.title), H(oe.value, t, () => O.value = r.desc), ce(t, r.art)]), v.value = !1;
    }
    function me() {
      const e = se.value;
      if (!e) return;
      const t = e.children;
      if (!t.length) return;
      const a = t[0].offsetWidth || 200, o = u.value, r = t.length;
      for (let d = 0; d < r; d++) {
        const x = t[d], m = d - o;
        let g = m * a, l = "1", X = "auto";
        m <= -3 ? (g = -a, l = "0", X = "none") : m >= 3 && (g = a * 3, l = "0", X = "none"), x.style.transform = `translateX(${g}px)`, x.style.opacity = l, x.style.pointerEvents = X;
      }
    }
    function U() {
      B(u.value - 1, -1);
    }
    function q() {
      B(u.value + 1, 1);
    }
    function fe(e) {
      B(e, e > u.value ? 1 : -1);
    }
    function K() {
      const e = Re.value;
      !e || S.value || (S.value = !0, document.querySelector(".mcb-root")?.classList.add("mcb-leave"), y("pick", e.mode));
    }
    function he(e) {
      e.key === "ArrowLeft" ? U() : e.key === "ArrowRight" ? q() : e.key === "Enter" && K();
    }
    const b = _e({ x: 0.5, y: 0.5 }), p = _e({ x: 0.5, y: 0.5 }), pe = (e) => e * Ce - Ce / 2;
    function ye(e) {
      b.x = e.clientX / window.innerWidth, b.y = e.clientY / window.innerHeight, we();
    }
    let W = 0, V = !1;
    function ve() {
      const e = pe(p.x), t = pe(p.y);
      z.value && (z.value.style.transform = `translate3d(${e}px, ${t}px, 0) rotateX(${-t}deg) rotateY(${e}deg)`), D.value && (D.value.style.transform = `translate3d(${e * 7.7}px, ${t * 3}px, 50px) rotateX(${-t}deg) rotateY(${e}deg)`);
    }
    function ge() {
      if (p.x += (b.x - p.x) / 10, p.y += (b.y - p.y) / 10, Math.abs(b.x - p.x) < 5e-4 && Math.abs(b.y - p.y) < 5e-4) {
        p.x = b.x, p.y = b.y, ve(), W = 0, V = !1;
        return;
      }
      ve(), W = requestAnimationFrame(ge);
    }
    function we() {
      V || (V = !0, W = requestAnimationFrame(ge));
    }
    let be = [], j = 0, $ = null, I = null, G = 0;
    function Te() {
      const e = Y.value;
      if (!e || ($ = e.getContext("2d"), !$)) return;
      const t = Math.min(window.devicePixelRatio || 1, 2), a = () => {
        e.width = e.clientWidth * t, e.height = e.clientHeight * t, $.setTransform(t, 0, 0, t, 0, 0);
      };
      a(), I = a, window.addEventListener("resize", a), be = Array.from({ length: 40 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.5 + Math.random() * 1.3,
        vx: -0.01 + Math.random() * 0.02,
        vy: -5e-3 + Math.random() * 0.01,
        a: 0.1 + Math.random() * 0.32
      }));
      const o = 1e3 / 30;
      let r = 0;
      const d = (x = 0) => {
        if (x - r < o) {
          j = requestAnimationFrame(d);
          return;
        }
        r = x;
        const m = $, g = Y.value;
        if (m && g) {
          m.clearRect(0, 0, g.clientWidth, g.clientHeight);
          for (const l of be)
            l.x += l.vx, l.y += l.vy, l.x < -0.02 && (l.x = 1.02), l.x > 1.02 && (l.x = -0.02), l.y < -0.02 && (l.y = 1.02), l.y > 1.02 && (l.y = -0.02), m.beginPath(), m.arc(l.x * g.clientWidth, l.y * g.clientHeight, l.r, 0, Math.PI * 2), m.fillStyle = `rgba(232,196,140,${l.a})`, m.fill();
        }
        j = requestAnimationFrame(d);
      };
      d();
    }
    function xe(e) {
      const t = performance.now();
      if (v.value || S.value || t - G < 250) {
        G = t;
        return;
      }
      G = t, e.deltaY > 0 ? q() : e.deltaY < 0 && U();
    }
    return Ye(async () => {
      if (!n.items.length) return;
      const e = n.items.findIndex((r) => r.mode === n.initialMode), t = n.items.findIndex((r) => r.mode === "identity"), a = e >= 0 ? e : t >= 0 ? t : 0;
      u.value = a;
      const o = n.items[a];
      _.value = o.serial, N.value = o.title, O.value = o.desc, te.value = o.art, await k(), ce(1, o.art), await k(), me(), de(a), window.addEventListener("mousemove", ye), window.addEventListener("keydown", he), document.addEventListener("wheel", xe, { passive: !0 }), we(), Te();
    }), Fe(() => {
      cancelAnimationFrame(W), cancelAnimationFrame(j), window.removeEventListener("mousemove", ye), window.removeEventListener("keydown", he), document.removeEventListener("wheel", xe), I && (window.removeEventListener("resize", I), I = null);
    }), (e, t) => (A(), C("div", je, [
      c("canvas", {
        ref_key: "canvasEl",
        ref: Y,
        class: "mcb-particles"
      }, null, 512),
      c("div", {
        class: "mcb-bg",
        style: ke({ backgroundImage: i.bg ? F(i.bg) : "none" })
      }, null, 4),
      t[2] || (t[2] = c("div", { class: "mcb-logo" }, [
        c("div", { class: "mcb-logo-main" }, "明日方舟"),
        c("div", { class: "mcb-logo-sub" }, "DIRECT LINK"),
        c("div", { class: "mcb-logo-sub2" }, "A.L.L.")
      ], -1)),
      c("div", {
        class: "mcb-arrow mcb-arrow-prev",
        onClick: U
      }, [...t[0] || (t[0] = [
        c("svg", { viewBox: "0 0 60 60" }, [
          c("path", {
            d: "M38 12 L22 30 L38 48",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.8",
            "stroke-linecap": "round",
            "stroke-linejoin": "round"
          })
        ], -1)
      ])]),
      c("div", Ge, [
        c("div", {
          ref_key: "mediaViewEl",
          ref: z,
          class: "mcb-media-view"
        }, [
          c("div", Xe, [
            c("div", {
              ref_key: "stageEl",
              ref: ne,
              class: "mcb-stage-pic",
              onClick: K
            }, null, 512),
            c("div", {
              ref_key: "frontEl",
              ref: D,
              class: "mcb-user-interactive"
            }, [
              c("div", Ze, [
                c("div", Je, [
                  c("div", {
                    ref_key: "serialEl",
                    ref: ie,
                    class: "mcb-serial"
                  }, R(_.value), 513),
                  c("h1", {
                    ref_key: "titleEl",
                    ref: ae,
                    class: "mcb-title",
                    onClick: K
                  }, R(N.value), 513),
                  c("div", Qe, [
                    c("p", {
                      ref_key: "descEl",
                      ref: oe,
                      class: "mcb-desc"
                    }, R(O.value), 513)
                  ])
                ]),
                c("div", et, [
                  (A(!0), C(Ee, null, Le(i.items, (a, o) => (A(), C("span", {
                    key: "nav-" + a.mode,
                    class: Ae(["mcb-ind", { on: o === u.value }]),
                    onClick: (r) => fe(o)
                  }, null, 10, tt))), 128))
                ])
              ])
            ], 512)
          ]),
          c("div", nt, [
            c("div", {
              ref_key: "thumbRow",
              ref: se,
              class: "mcb-list"
            }, [
              (A(!0), C(Ee, null, Le(i.items, (a, o) => (A(), C("div", {
                key: "th-" + a.mode,
                class: Ae(["mcb-list-item", { on: o === u.value }]),
                onClick: (r) => fe(o)
              }, [
                c("div", {
                  class: "mcb-list-item-img",
                  style: ke({ backgroundImage: F(a.thumb || a.art) })
                }, [
                  c("span", it, R(a.title), 1)
                ], 4)
              ], 10, st))), 128))
            ], 512)
          ])
        ], 512)
      ]),
      c("div", {
        class: "mcb-arrow mcb-arrow-next",
        onClick: q
      }, [...t[1] || (t[1] = [
        c("svg", { viewBox: "0 0 60 60" }, [
          c("path", {
            d: "M22 12 L38 30 L22 48",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.8",
            "stroke-linecap": "round",
            "stroke-linejoin": "round"
          })
        ], -1)
      ])])
    ]));
  }
}), ot = /* @__PURE__ */ Be(at, [["__scopeId", "data-v-27853f87"]]), rt = "ext:WhichWay/image/splash/carousel/", Z = 18, ct = {
  identity: "身份局：主公与忠臣讨伐内奸与反贼的经典对局",
  guozhan: "国战：群雄逐鹿，问鼎中原",
  boss: "身份 3v3：三人小队携手挑战高难 BOSS",
  brawl: "乱斗模式：规则与武将池大幅改动的娱乐对局",
  versus: "1v1 对决：单挑见真章",
  doudizhu: "斗地主：农民与地主的三方博弈",
  tafang: "塔防模式：以将筑塔，抵御进犯",
  stone: "炉石模式：趣味性对抗玩法",
  chess: "战旗模式：战场如棋局",
  connect: "联机对战：与好友线上切磋",
  single: "单人挑战：自己与 AI 的对局",
  guandu: "官渡之战：历史战役还原"
}, lt = {};
function Se(i) {
  if (!i) return "";
  try {
    return h.init.parseResourceAddress(i)?.href || "";
  } catch {
    return "";
  }
}
function J(i) {
  const s = (i % Z + Z) % Z + 1;
  return Se(`${rt}carousel_${s}.png`);
}
function We(i) {
  return Array.isArray(h.config.all.stockmode) && h.config.all.stockmode.includes(i);
}
function ut(i, s) {
  const n = lt[i];
  return typeof n == "number" ? J(n - 1) : We(i) ? J(s) : Se(h.mode[i]?.splash) || J(s);
}
function dt() {
  return (Array.isArray(h.config.all.mode) ? h.config.all.mode : []).filter((n) => !Ue(n)).map((n, y) => {
    let u = "";
    try {
      u = Ne.translation(n) || n;
    } catch {
      u = n;
    }
    const v = We(n), _ = ut(n, y);
    return {
      mode: n,
      serial: String(y + 1).padStart(2, "0"),
      title: u,
      desc: ct[n] || qe(n)?.desc || (v ? "选择此模式开始游戏" : "WhichWay 提供的自定义玩法"),
      art: _,
      thumb: _
    };
  }).filter((n) => n.art || n.thumb);
}
const w = "whichway-carousel", P = "驶舰之向", L = "extension_WhichWay_launchPad", Pe = "WhichWay_launchpad_prevStyle", mt = "extension_WhichWay_launchpad_autoset", $e = "style1";
function M(i) {
  try {
    return h.config[i];
  } catch {
    return;
  }
}
function E(i, s) {
  try {
    Oe.saveConfig(i, s);
  } catch (n) {
    console.warn(`[launchPad] 写入配置 ${i} 失败`, n);
  }
}
function ee() {
  return M(L) === !0;
}
function T() {
  const i = M("splash_style");
  return typeof i == "string" && i ? i : "";
}
function ft() {
  return T() === w;
}
function Ie(i) {
  const s = T();
  if (i)
    s && s !== w && E(Pe, s), E("splash_style", w);
  else if (s === w) {
    const n = M(Pe);
    E("splash_style", typeof n == "string" && n && n !== w ? n : $e);
  }
  E(L, !!i);
}
function ht() {
  if (typeof M(L) == "boolean") {
    ee() && T() && !ft() && E(L, !1);
    return;
  }
  const s = T();
  M(mt) === !0 || !s || s === $e || s === w ? Ie(!0) : E(L, !1);
}
const Q = "launchPad";
let Me = !1;
function pt() {
  return Me ? !1 : (ht(), Ke({
    name: Q,
    priority: 798,
    obj: {
      name: Q,
      options: {
        name: `${P}启动页`,
        intro: "开启后,游戏启动页默认切换为「驶舰之向」视差轮播（下次启动游戏时生效;也可在 选项→外观→启动页 中手动切换）",
        init: ee(),
        onclick(i) {
          Ie(i), Ve.showToast(
            i ? `[${P}] 已开启驶舰之向启动页,下次启动游戏时生效` : `[${P}] 已关闭驶舰之向启动页,已还原为之前的启动页样式`,
            3e3,
            "topLeft",
            "configTips_launchPad"
          );
        }
      }
    }
  }), Me = !0, console.info(`[launchPad] 设置项已注册：${Q}（${L}）`), !0);
}
let yt = !1;
class vt {
  id = w;
  name = P;
  app = null;
  /** 启动页渲染：把 node 变为全屏轮播，用户点选模式后 resolve(mode) */
  async init(s, n) {
    const y = dt();
    if (!y.length) {
      n(h.config.mode), s.remove();
      return;
    }
    s.id = "mcb-host", s.style.cssText = "position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;overflow:hidden!important;background:#0c0e13!important;z-index:2147483000!important;", s.classList.add("mcb-host-root");
    let u = "";
    try {
      u = h.init.parseResourceAddress("ext:WhichWay/image/splash/carousel/bg.jpg").href || "";
    } catch {
      u = "";
    }
    this.app = He(ot, {
      items: y,
      bg: u,
      //默认停在上一次启动的模式：引擎在 splash 返回后就会 game.saveConfig("mode", result)
      //（见 noname/init/index.ts），所以 lib.config.mode 就是「上一次启动的模式」；
      //没有记录、或该模式已不在列表里时，由组件回落到身份模式。
      initialMode: typeof h.config.mode == "string" ? h.config.mode : "",
      onPick: (v) => {
        this.dispose(s), n(v);
      }
    }), this.app.mount(s);
  }
  /** 点击进入后的清理：卸载组件、移除节点（自行管理，返回 true 告知引擎） */
  async dispose(s) {
    try {
      this.app && (this.app.unmount(), this.app = null);
    } catch {
    }
    try {
      s.remove();
    } catch {
    }
    return !0;
  }
  /** 外观设置里的样式小预览 */
  async preview(s) {
    s.className = "button character", s.style.width = "200px", s.style.height = `${s.offsetWidth * 9 / 16}px`, s.style.display = "flex", s.style.flexDirection = "column", s.style.alignItems = "center", s.style.backgroundSize = "100% 100%";
    try {
      const n = h.init.parseResourceAddress("ext:WhichWay/image/splash/carousel/whichway_preview.png");
      s.setBackgroundImage(n.href);
    } catch (n) {
      console.warn("[launchPad] 预览图加载失败", n);
    }
  }
}
function Et() {
  try {
    const i = h.onloadSplashes;
    if (!Array.isArray(i)) return !1;
    const s = i.some((n) => n.id === w);
    return s || i.push(new vt()), yt = !0, pt(), console.info(
      `[launchPad] 启动页样式已注册：${P}（${w}），设置项状态：${ee() ? "开启" : "关闭"}（可在 选项→扩展→WhichWay 或 选项→外观→启动页 调整）`
    ), !s;
  } catch (i) {
    return console.error("[launchPad] 启动页样式注册失败（不影响扩展本体）", i), !1;
  }
}
export {
  w as LAUNCH_PAD_ID,
  P as LAUNCH_PAD_NAME,
  Ie as applyLaunchPadStyle,
  ht as ensureLaunchPadDefault,
  ft as isLaunchPadActive,
  ee as isLaunchPadEnabled,
  Et as registerLaunchPadSplash
};
