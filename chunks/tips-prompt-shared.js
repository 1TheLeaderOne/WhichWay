import { ref as H, onMounted as Z, watch as X, nextTick as b, onBeforeUnmount as J, openBlock as k, createElementBlock as A, normalizeStyle as N, Fragment as W, renderList as P, normalizeClass as G, createElementVNode as R, reactive as $, createApp as q } from "vue";
import { _ as B } from "./_plugin-vue_export-helper.js";
const K = ["innerHTML"], V = 15, j = 8, U = {
  __name: "promptSJZX",
  props: {
    /**
     * 提示列表：同一宿主元素上的多条提示会在容器里依次排列（各占一行）
     * `owner` 参与 v-for 的 key（不同来源允许复用同一个 id）
     * @type {Array<{ id: string, text: string, type: "card" | "character", owner?: string, keepOnLeave?: boolean }>}
     */
    prompts: { type: Array, default: () => [] }
  },
  setup(e) {
    const o = e, t = H(null), l = H(!1);
    function _(i) {
      const r = (
        /** @type {HTMLElement & { _fitKey?: string }} */
        i
      ), c = r?.firstElementChild, v = r?.clientWidth;
      if (!c || !v) return !1;
      const w = `${v}|${c.textContent}`;
      if (r._fitKey === w) return !0;
      r._fitKey = w;
      let u = V;
      for (r.style.fontSize = `${u}px`; u > j && c.scrollWidth > v; )
        u -= 1, r.style.fontSize = `${u}px`;
      return !0;
    }
    function a() {
      const i = t.value;
      if (!i) return;
      let r = !1;
      for (const c of Array.from(i.children)) r = _(c) || r;
      (r || !i.children.length) && (l.value = !0);
    }
    let m = null;
    return Z(() => {
      a(), typeof ResizeObserver == "function" ? (m = new ResizeObserver(() => a()), m.observe(t.value)) : window.addEventListener("resize", a), document.fonts?.ready?.then(() => a());
    }), X(
      () => o.prompts.map((i) => i.text).join("\0"),
      () => b(a)
    ), J(() => {
      m?.disconnect(), window.removeEventListener("resize", a);
    }), (i, r) => (k(), A("div", {
      ref_key: "wrapper",
      ref: t,
      class: "promptSJZX-Wrapper",
      style: N(l.value ? null : { visibility: "hidden" })
    }, [
      (k(!0), A(W, null, P(e.prompts, (c) => (k(), A("div", {
        key: (c.owner || "legacy") + ":" + c.id,
        class: G(["promptSJZX", c.type === "character" ? "promptCharacterSJZX" : "promptCardSJZX"])
      }, [
        R("span", {
          class: "promptSJZX-Text",
          innerHTML: c.text
        }, null, 8, K)
      ], 2))), 128))
    ], 4));
  }
}, Y = /* @__PURE__ */ B(U, [["__scopeId", "data-v-4fa655be"]]), Q = "legacy", f = {
  createApp: 0,
  destroy: 0,
  upsert: 0,
  skipped: 0,
  setCalls: 0,
  setDiff: 0,
  deferredDestroy: 0
}, x = /* @__PURE__ */ new WeakMap(), y = /* @__PURE__ */ new WeakMap(), L = /* @__PURE__ */ new Set(), D = "handcards";
let z = null, C = null;
function ee(e) {
  return typeof requestAnimationFrame == "function" ? requestAnimationFrame(e) : window.setTimeout(e, 0);
}
function te(e) {
  typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(e) : window.clearTimeout(e);
}
function O(e) {
  return !!((e.timeout && e.destiny?.classList ? e.destiny : null) ?? e.parentNode)?.classList?.contains(D);
}
function I() {
  z ??= new MutationObserver(ne);
  for (const e of document.querySelectorAll(`.${D}`))
    z.observe(e, { childList: !0 });
}
function ne() {
  C == null && (C = window.setTimeout(() => {
    C = null, I();
    for (const e of Array.from(L)) {
      const o = e.deref();
      o ? y.get(o)?.verify() : L.delete(e);
    }
  }, 0));
}
function re(e, o) {
  const t = y.get(e);
  if (t) return t.ref;
  const l = new WeakRef(e);
  return y.set(e, { verify: o, ref: l }), L.add(l), I(), l;
}
function M(e) {
  const o = x.get(e);
  if (o) return o;
  const t = $({ prompts: [] }), l = document.createElement("div"), _ = q(Y, t);
  _.mount(l), f.createApp++;
  const a = l.firstElementChild;
  e.appendChild(a);
  let m = O(e), i = null, r = !1;
  const c = () => t.prompts.some((n) => n.type === "card" && !n.keepOnLeave), v = () => {
    if (r || !c()) return;
    const n = O(e);
    if (m && !n && (t.prompts = t.prompts.filter((s) => s.type !== "card" || s.keepOnLeave), !t.prompts.length)) {
      S.destroy();
      return;
    }
    m = n;
  }, w = (n) => {
    n.type !== "card" || n.keepOnLeave || y.has(e) || (m = O(e), re(e, v));
  }, u = () => {
    i != null && (te(i), i = null);
  }, g = () => {
    i != null || r || (f.deferredDestroy++, i = ee(() => {
      i = null, !r && !t.prompts.length && S.destroy();
    }));
  }, T = (n) => ({
    ...n,
    owner: n.owner ?? Q,
    keepOnLeave: n.keepOnLeave === !0
  }), E = (n, s) => n.text === s.text && n.type === s.type && n.keepOnLeave === s.keepOnLeave, S = {
    el: a,
    get items() {
      return t.prompts.map((n) => ({ ...n }));
    },
    upsert(n) {
      if (r) return;
      u();
      const s = T(n), h = t.prompts.findIndex((p) => p.owner === s.owner && p.id === s.id);
      if (h < 0)
        t.prompts.push(s), f.upsert++;
      else if (E(t.prompts[h], s)) {
        f.skipped++;
        return;
      } else
        t.prompts.splice(h, 1, s), f.upsert++;
      w(s);
    },
    set(n, s) {
      if (r) return;
      u(), f.setCalls++;
      const h = /* @__PURE__ */ new Map();
      for (const p of s) {
        const d = T({ ...p, owner: n });
        h.set(d.id, d);
      }
      for (let p = t.prompts.length - 1; p >= 0; p--) {
        const d = t.prompts[p];
        d.owner === n && !h.has(d.id) && (t.prompts.splice(p, 1), f.setDiff++);
      }
      for (const p of h.values()) {
        const d = t.prompts.findIndex((F) => F.owner === n && F.id === p.id);
        d < 0 ? (t.prompts.push(p), f.setDiff++) : E(t.prompts[d], p) || (t.prompts.splice(d, 1, p), f.setDiff++), w(p);
      }
      t.prompts.length || g();
    },
    remove(n) {
      if (!r) {
        if (n == null) t.prompts.length = 0;
        else
          for (let s = t.prompts.length - 1; s >= 0; s--)
            t.prompts[s].id === n && t.prompts.splice(s, 1);
        t.prompts.length || g();
      }
    },
    destroy() {
      if (r) return;
      r = !0, u(), x.delete(e);
      const n = y.get(e);
      n && (L.delete(n.ref), y.delete(e)), f.destroy++, _.unmount(), a.remove();
    }
  };
  return x.set(e, S), S;
}
function ie(e, o) {
  const t = M(e);
  return t.upsert(o), t;
}
function pe(e, o) {
  x.get(e)?.remove(o);
}
function le(e, o, t) {
  const l = x.get(e);
  if (!l) {
    if (!t.length) return;
    M(e).set(o, t);
    return;
  }
  l.set(o, t);
}
export {
  ie as a,
  te as c,
  O as i,
  ee as n,
  f as p,
  pe as r,
  le as s
};
