import { computed as P, onMounted as J, nextTick as W, onBeforeUnmount as K, watch as X, openBlock as w, createElementBlock as v, createElementVNode as g, toDisplayString as k, unref as A, Fragment as z, renderList as tt, createCommentVNode as et, createApp as ot } from "vue";
import { whichWayFile as nt } from "./file.js";
import { onContent as st, onSetDev as rt } from "./hooks.js";
import { ui as ct } from "noname";
import { w as I } from "./arknight-arkidMigration-shared.js";
import { _ as at } from "./_plugin-vue_export-helper.js";
const it = {
  /**
   * 公告正文（Markdown）。空字符串表示这一版没有文字内容，只显示 `player` / `cards`。
   * @type {string}
   */
  md: `
### 更新概要
- **新增干员**:国度、安多恩、雷德、精术髓、精律则、科西切、奥尔佳、塔露拉、行铃、冻河、灰喉、镜匠
- **新增动皮**: （剧情）可露希尔 
- **新增皮肤**: 皮肤和动态皮肤更新至\`卫戍协议：规程\`版本
- **技能 / 武将调整**: 斯卡蒂、风笛、缪尔赛思、斗士塔露拉、钼铅、德克萨斯、W、伊芙利特、星熊、闪灵、因陀罗、天火、艾雅法拉、赫拉格、霜叶、塞雷娅、白金、莫斯提马、陨星、阿、梅尔、凯尔希、山、柏喙、Lancet-2、安洁莉娜、棘刺、泥岩、惊蛰、菲亚梅塔、老鲤、铃兰、迷迭香、瑕光、卡涅利安、水月、ASH、缄默德克萨斯、百炼嘉维尔、芙兰卡

- **修复**：与千幻聆音和十周年UI的兼容性问题
- **修复**：海蒂【暗信】在特殊情况报错的 bug
- **修复**：岳羽由加莉分包不正确的 bug
- **修复**：霜叶仍然使用了\`StepContent\`的 bug
- **修复**：深靛仍然使用了\`StepContent\`的 bug
- **修复**：弑君者仍然使用了\`StepContent\`的 bug 
- **修复**：予愿安洁莉娜【飞笺】友方角色也会选择弃牌而不是摸牌的 bug
- **修复**：\`Player.reUnseen\`仍然使用了\`StepContent\`的 bug
- **修复**：晓歌使用【万全】之后不会刷新卡牌提示的 bug
- **修复**：溯光星源【溯理】需要被删的描述没有正确被渲染成红色的 bug 
- **修复**：重复为武将添加动态皮肤的 bug
- **修复**：切换动态皮肤后状态不会正确刷新的 bug
- **修复**：在线配音自动播放被浏览器策略拦截时，控制台出现未捕获 \`NotAllowedError\` 报错的问题
- **修复**：修复薇薇安娜的\`zhuhuomrfz_reget\`缺少\`charlotte\`标签的 bug

- **新增**：驶舰之向武将卡台词功能
- **新增**：军令体系（军令一~六），可在身份、斗地主等模式使用，供扩展干员调用

- **优化**：对扩展内所有武将进行了重构，删除了非剧情干员的所有本地配音，自本版本开始，不再提供本地配音，需要的请自行下载
- **优化**：为扩展内所有武将新增了称号
- **优化**: 新增整合运动势力的logo
`,
  /**
   * 干员按钮组（干员 id），分「新增」与「调整」两组渲染，按钮可双击查看信息卡
   * @type {{ add: string[], adjust: string[] }}
   */
  player: {
    /** 本版新增的干员 */
    add: ["char_4246_dminon", "anduoenmrfz", "leidemrfz", "char_509_acast", "lvzemrfz", "kexiqiemrfz", "char_4245_alga", "char_4247_oxi", "char_4170_hdbell", "char_4244_tocka", "char_367_swllow", "char_4169_caledo"],
    /** 本版调整过技能 / 数据的干员 */
    adjust: ["char_263_skadi", "char_222_bpipe", "char_249_mlyss", "doushitalulamrfz", "char_4171_wulfen", "char_102_texas", "char_113_cqbw", "char_134_ifrit", "char_136_hsguma", "char_147_shining", "char_155_tiger", "char_166_skfire", "char_180_amgoat", "char_188_helage", "char_193_frostl", "char_202_demkni", "char_204_platnm", "char_213_mostma", "char_219_meteo", "char_225_haak", "char_242_otter", "char_003_kalts", "char_264_f12yin", "char_252_bibeak", "char_285_medic2", "char_291_aglina", "char_293_thorns", "char_311_mudrok", "char_306_leizi", "char_300_phenxi", "char_322_lmlee", "char_358_lisa", "char_391_rosmon", "char_423_blemsh", "char_426_billro", "char_437_mizuki", "char_456_ash", "char_1028_texas2", "char_1026_gvial2", "char_106_franka"]
  },
  /**
   * 卡牌按钮组（牌名 / 牌 id），同样分「新增」与「调整」
   * @type {{ add: string[], adjust: string[] }}
   */
  cards: {
    /** 本版新增的卡牌 */
    add: [],
    /** 本版调整过的卡牌 */
    adjust: []
  }
}, lt = {
  player: "player",
  players: "player",
  character: "player",
  card: "card",
  cards: "card",
  vcard: "card"
}, dt = {
  add: "add",
  new: "add",
  新增: "add",
  adjust: "adjust",
  change: "adjust",
  modify: "adjust",
  调整: "adjust"
}, N = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/, O = /^\s*(#{1,6})\s+(.*)$/, D = /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/, x = /^\s*>\s?/, S = /^\s*```/, q = /^\s*:::\s*([^\s:]+)(?:\s+([^\s:]+))?\s*$/, V = /^\s*:::\s*$/, ht = /^\s*\|?[\s:|-]*-{3,}[\s:|-]*\|?\s*$/;
function M(l, e, n) {
  const t = e === "player" ? l?.player : l?.cards;
  if (Array.isArray(t)) return n === "add" ? t.slice() : [];
  const o = t?.[n];
  return Array.isArray(o) ? o.slice() : [];
}
function L(l) {
  const e = [];
  let n = String(l ?? "").replace(/`([^`\n]+)`/g, (t, o) => `\0${e.push(o) - 1}\0`);
  return n = n.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>").replace(/__([^_\n]+)__/g, "<strong>$1</strong>").replace(/~~([^~\n]+)~~/g, "<del>$1</del>").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>").replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (t, o, a) => `<a class="md-a" href="${/^\s*(?:javascript|data|vbscript):/i.test(a) ? "#" : a}" target="_blank" rel="noreferrer noopener">${o}</a>`), n.replace(/\u0000(\d+)\u0000/g, (t, o) => `<code class="md-code">${e[Number(o)]}</code>`);
}
function pt(l) {
  const e = [];
  let n = "";
  for (const t of l) {
    const o = Math.max(0, Math.floor(t.indent / 2));
    for (; e.length && e[e.length - 1].level > o; ) {
      const a = e.pop();
      n += a.ordered ? "</ol>" : "</ul>";
    }
    if (!e.length || e[e.length - 1].level < o)
      e.push({ ordered: t.ordered, level: o }), n += t.ordered ? '<ol class="md-ol">' : '<ul class="md-ul">';
    else if (e[e.length - 1].ordered !== t.ordered) {
      const a = e.pop();
      n += a.ordered ? "</ol>" : "</ul>", e.push({ ordered: t.ordered, level: o }), n += t.ordered ? '<ol class="md-ol">' : '<ul class="md-ul">';
    }
    n += `<li>${L(t.text)}</li>`;
  }
  for (; e.length; ) {
    const t = e.pop();
    n += t.ordered ? "</ol>" : "</ul>";
  }
  return n;
}
function H(l) {
  const e = String(l ?? "").replace(/\r\n?/g, `
`).split(`
`), n = [];
  let t = 0;
  for (; t < e.length; ) {
    const o = e[t];
    if (!o.trim()) {
      t++;
      continue;
    }
    if (S.test(o)) {
      const s = [];
      for (t++; t < e.length && !S.test(e[t]); )
        s.push(e[t++]);
      t++, n.push(`<pre class="md-pre"><code>${s.join(`
`)}</code></pre>`);
      continue;
    }
    if (D.test(o)) {
      n.push('<hr class="md-hr">'), t++;
      continue;
    }
    const a = o.match(O);
    if (a) {
      const s = a[1].length;
      n.push(`<h${s} class="md-h md-h${s}">${L(a[2].trim())}</h${s}>`), t++;
      continue;
    }
    if (x.test(o)) {
      const s = [];
      for (; t < e.length && x.test(e[t]); )
        s.push(e[t++].replace(x, ""));
      n.push(`<blockquote class="md-quote">${H(s.join(`
`))}</blockquote>`);
      continue;
    }
    if (o.includes("|") && t + 1 < e.length && ht.test(e[t + 1])) {
      const s = (u) => u.trim().replace(/^\||\|$/g, "").split("|").map((b) => L(b.trim())), r = s(o);
      t += 2;
      const h = [];
      for (; t < e.length && e[t].includes("|") && e[t].trim(); )
        h.push(s(e[t++]));
      const p = r.map((u) => `<th>${u}</th>`).join(""), f = h.map((u) => `<tr>${u.map((b) => `<td>${b}</td>`).join("")}</tr>`).join("");
      n.push(`<table class="md-table"><thead><tr>${p}</tr></thead><tbody>${f}</tbody></table>`);
      continue;
    }
    if (o.match(N)) {
      const s = [];
      for (; t < e.length; ) {
        const r = e[t].match(N);
        if (r) {
          s.push({
            indent: r[1].replace(/\t/g, "  ").length,
            ordered: /\d/.test(r[2]),
            text: r[3]
          }), t++;
          continue;
        }
        if (s.length && e[t].trim() && /^\s{2,}\S/.test(e[t])) {
          s[s.length - 1].text += ` ${e[t].trim()}`, t++;
          continue;
        }
        break;
      }
      n.push(pt(s));
      continue;
    }
    const y = [];
    for (; t < e.length; ) {
      const s = e[t];
      if (!s.trim() || S.test(s) || D.test(s) || O.test(s) || x.test(s) || N.test(s) || q.test(s) || V.test(s))
        break;
      y.push(s.trim()), t++;
    }
    y.length && n.push(`<p class="md-p">${L(y.join(`
`)).replace(/\n/g, "<br>")}</p>`);
  }
  return n.join(`
`);
}
function B(l, e = {}) {
  let n = l;
  typeof n != "string" && (n = Array.isArray(e?.intro) ? e.intro.map((r) => `- ${r}`).join(`

`) : "");
  const t = n.replace(/\r\n?/g, `
`).split(`
`), o = [];
  let a = [];
  const d = () => {
    a.some((r) => r.trim()) && o.push({ type: "html", html: H(a.join(`
`)) }), a = [];
  }, y = ["player", "card"], s = ["add", "adjust"];
  for (let r = 0; r < t.length; r++) {
    const h = t[r].match(q), p = h ? lt[h[1].toLowerCase()] : void 0, f = p && h[2] ? dt[h[2].toLowerCase()] : p ? "add" : void 0;
    if (!p || !f) {
      a.push(t[r]);
      continue;
    }
    const u = [];
    for (r++; r < t.length && !V.test(t[r]); )
      t[r].trim() && u.push(t[r].trim()), r++;
    d();
    const b = M(e, p, f);
    o.push({ type: p, group: f, items: u.length ? u : b });
  }
  d();
  for (const r of y)
    for (const h of s) {
      if (o.some((f) => f.type === r && f.group === h)) continue;
      const p = M(e, r, h);
      p.length && o.push({ type: r, group: h, items: p });
    }
  return o;
}
function ut(l = {}) {
  return B(l?.md, l).some((n) => n.type === "html" ? !!n.html.trim() : n.items.length > 0);
}
const _t = { class: "update-notice" }, mt = { class: "notice-header" }, ft = { class: "notice-content" }, gt = { class: "update-section" }, yt = ["innerHTML"], bt = {
  key: 1,
  class: "update-section"
}, wt = {
  key: 2,
  class: "update-section"
}, vt = {
  key: 0,
  class: "empty-state"
}, Et = {
  __name: "updateNotice",
  props: {
    info: {
      type: Object,
      required: !0,
      default: () => ({ md: "", intro: [], player: [], cards: [] })
    },
    onClose: {
      type: Function,
      default: () => {
      }
    }
  },
  emits: ["close"],
  setup(l, { emit: e }) {
    let n = I.ext, t = I.noname.over;
    const o = l, a = e, d = P(() => B(o.info?.md, o.info)), y = P(() => ut(o.info)), s = (c) => {
      const _ = c.type === "player", i = c.group !== "adjust";
      return _ ? i ? "👥 新增干员" : "🔧 调整干员" : i ? "🃏 新增卡片" : "🔧 调整卡牌";
    }, r = /* @__PURE__ */ new Map(), h = (c, _) => {
      c ? r.set(_, c) : r.delete(_);
    }, p = {
      player: { width: 80, height: 100 },
      card: { width: 100, height: 140 }
    }, f = () => ct?.create?.buttonPresets ?? window?.ui?.create?.buttonPresets, u = (c, _) => {
      !c || !c.style || _.forEach((i) => {
        const m = i.indexOf(":");
        m < 0 || c.style.setProperty(i.slice(0, m), i.slice(m + 1), "important");
      });
    }, b = (c) => {
      const _ = c.closest?.(".update-section") ?? c.parentElement;
      u(_, [
        "display:block",
        "height:auto",
        "min-height:0",
        "max-height:none",
        "contain:none",
        "overflow:visible",
        "position:relative"
      ]), u(c, [
        "position:static",
        "float:none",
        "inset:auto",
        "clear:none",
        "width:100%",
        "height:auto",
        "max-height:none",
        "contain:none",
        "overflow:visible"
      ]);
    }, U = () => {
      r.forEach((c, _) => {
        const i = d.value[_];
        if (!c || !i || i.type === "html") return;
        for (; c.firstChild; ) c.removeChild(c.firstChild);
        b(c);
        const m = i.type === "player", E = f(), T = m ? E?.character : E?.vcard;
        if (typeof T != "function") {
          console.warn(`[UpdateNotice] 按钮 API 不可用，跳过渲染：${i.type}`);
          return;
        }
        const { width: G, height: Q } = p[m ? "player" : "card"];
        i.items.forEach((R) => {
          try {
            const C = T(R);
            if (C?.nodeType !== 1) return;
            const $ = document.createElement("div");
            $.className = "button-cell", $.style.cssText = `position:relative;flex:none;width:${G}px;height:${Q}px;`;
            for (const [Y, Z] of Object.entries({
              position: "relative",
              left: "auto",
              top: "auto",
              right: "auto",
              bottom: "auto",
              margin: "0",
              width: "100%",
              height: "100%"
            }))
              C.style.setProperty(Y, Z, "important");
            $.appendChild(C), c.appendChild($);
          } catch (C) {
            console.error(`渲染${m ? "干员" : "卡片"}按钮失败 (${R}):`, C);
          }
        });
      });
    }, F = () => {
      a("close"), typeof o.onClose == "function" && o.onClose();
    };
    return J(() => {
      W(U);
    }), K(() => {
      r.forEach((c) => {
        for (; c.firstChild; ) c.removeChild(c.firstChild);
      }), r.clear();
    }), X(
      () => o.info,
      () => {
        W(U);
      },
      { deep: !0 }
    ), (c, _) => (w(), v("div", _t, [
      g("div", mt, [
        g("h2", null, "驶舰之向 v" + k(A(n)) + " 更新公告", 1),
        g("button", {
          onClick: F,
          class: "close-btn"
        }, "×")
      ]),
      g("div", ft, [
        g("div", gt, "最低适配版本: " + k(A(t)), 1),
        (w(!0), v(z, null, tt(d.value, (i, m) => (w(), v(z, { key: m }, [
          i.type === "html" ? (w(), v("section", {
            key: 0,
            class: "update-section md-body",
            innerHTML: i.html
          }, null, 8, yt)) : i.type === "player" ? (w(), v("section", bt, [
            g("h3", null, k(s(i)), 1),
            g("div", {
              ref_for: !0,
              ref: (E) => h(E, m),
              class: "character-grid"
            }, null, 512)
          ])) : (w(), v("section", wt, [
            g("h3", null, k(s(i)), 1),
            g("div", {
              ref_for: !0,
              ref: (E) => h(E, m),
              class: "card-grid"
            }, null, 512)
          ]))
        ], 64))), 128)),
        y.value ? et("", !0) : (w(), v("div", vt, "暂无更新内容"))
      ])
    ]));
  }
}, Ct = /* @__PURE__ */ at(Et, [["__scopeId", "data-v-41c274e9"]]);
class $t {
  async init() {
    this.updateLog = await nt.readFile("src:updateLog/updateContent.txt"), st({
      name: "WhichWayUpdateLog_showUpdateNotice",
      fn: () => {
        I.extVersionChanged && this.showUpdateNotice();
      }
    });
  }
  currentLog = it;
  /**
   * @type {string}
   */
  updateLog;
  /**
   * 创建更新提示的 DOM 对象
   * @param {Object} [info] - 更新信息数据
   * @param {Function} [onClose] - 关闭回调函数
   * @returns {HTMLElement} 渲染好的 DOM 元素
   */
  createUpdateNotice(e = this.currentLog, n = () => {
  }) {
    const t = document.createElement("div");
    t.className = "update-notice-wrapper";
    const o = ot(Ct, {
      info: e,
      onClose: () => {
        typeof n == "function" && n(), o.unmount(), t.parentNode && t.parentNode.removeChild(t);
      }
    });
    return o.mount(t), t.firstElementChild;
  }
  /**
   * 快速显示更新提示（自动添加到 body）
   * @param {Object} [info] - 更新信息数据
   * @param {Function} [onClose] - 关闭回调
   * @returns {Object} { dom, close } - DOM 元素和关闭方法
   */
  showUpdateNotice(e = this.currentLog, n = () => {
  }) {
    const t = this.createUpdateNotice(e, a), o = document.createElement("div");
    o.classList.add("whichWayUpdateNoticeOverlay"), o.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.6);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
            transition: opacity 0.3s;
        `, o.appendChild(t), document.body.appendChild(o);
    function a(d = document.querySelector(".whichWayUpdateNoticeOverlay")) {
      if (!d)
        throw new Error("未找到更新提示的遮罩层");
      d.style.opacity = "0", setTimeout(() => {
        d.parentNode && document.body.removeChild(d), n();
      }, 300);
    }
    return o.addEventListener("click", (d) => {
      d.target === o && a();
    }), { dom: t, close: a, overlay: o };
  }
}
const j = new $t();
await j.init();
rt({
  name: "WhichWayUpdateLog_setDev",
  fn: () => {
    window.whichWayUpdateLog = j;
  }
});
window.whichWay.register("updateLog", j);
const It = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  whichWayUpdateLog: j
}, Symbol.toStringTag, { value: "Module" }));
export {
  It as i,
  L as r,
  B as s,
  j as w
};
