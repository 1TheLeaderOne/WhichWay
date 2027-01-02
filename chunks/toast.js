import { onSetDev as T, onContent as b } from "./hooks.js";
const f = ["topLeft", "topRight", "bottomLeft", "bottomRight", "bottomCenter"];
class R {
  toastRegistry;
  constructor() {
    this.toastRegistry = this._initRegistry();
  }
  _initRegistry() {
    const t = {
      topLeft: [],
      topRight: [],
      bottomLeft: [],
      bottomRight: [],
      bottomCenter: []
    };
    return t.get = (n) => {
      for (const o of f) {
        const s = t[o].find((r) => r.id === n);
        if (s) return s;
      }
      return null;
    }, t;
  }
  /**
   * 显示一个浮动提示（Toast）
   *
   * @param message - 提示内容
   * @param duration - 显示时长（毫秒）或 true 表示永久
   * @param position - 位置
   * @param id - 唯一标识符（string 或 Symbol）
   * @returns 关闭函数
   */
  showToast(t, n = 3e3, o = "bottomCenter", s) {
    const r = {
      topLeft: { top: "80px", left: "20px" },
      topRight: { top: "80px", right: "20px" },
      bottomLeft: { bottom: "20px", left: "20px" },
      bottomRight: { bottom: "20px", right: "20px" },
      bottomCenter: {
        bottom: "20px",
        left: "50%",
        transform: "translateX(-50%)"
      }
    }, l = Object.hasOwn(r, o) ? o : "bottomCenter", y = r[l], a = s ?? this._generateRandomId();
    typeof a == "string" && a.startsWith("dragging_") && !t.includes("骨骼") && console.warn(`${a} 以 dragging_ 开头，在关闭动皮拖拽时会被删除！`);
    const e = this.toastRegistry.get(a);
    if (e) {
      const h = f.find((m) => this.toastRegistry[m].some((d) => d.toast === e.toast));
      if (h && h !== l)
        e.timeout !== null && clearTimeout(e.timeout), e.toast.remove(), this.toastRegistry[h] = this.toastRegistry[h].filter((m) => m.toast !== e.toast), this._repositionToasts(h);
      else {
        e.toast.innerHTML = t, e.timeout !== null && clearTimeout(e.timeout);
        let m = null;
        return n !== !0 && (m = window.setTimeout(() => {
          this._removeToast(l, a, e.toast);
        }, n)), e.timeout = m, () => {
          e.timeout !== null && clearTimeout(e.timeout), this._removeToast(l, a, e.toast);
        };
      }
    }
    const i = document.createElement("div");
    i.className = "toastSJZX", i.id = `toastSJZX-${String(a)}`, i.innerHTML = t, Object.assign(i.style, y), i.style.visibility = "visible", i.style.opacity = "1";
    const g = this.toastRegistry[l], u = 60;
    l.startsWith("top") ? (i.style.top = `${80 + g.length * u}px`, i.style.bottom = "") : (i.style.bottom = `${20 + g.length * u}px`, i.style.top = ""), document.body.appendChild(i);
    const c = { id: a, toast: i, timeout: null };
    return g.push(c), n !== !0 && (c.timeout = window.setTimeout(() => {
      this._removeToast(l, a, i);
    }, n)), () => {
      c.timeout !== null && clearTimeout(c.timeout), this._removeToast(l, a, i);
    };
  }
  /**
   * 通过唯一 ID 移除指定的 Toast
   * @param id - Toast 的唯一标识符（string 或 symbol）
   * @returns 是否成功移除
   */
  removeToastById(t) {
    for (const n of f) {
      const o = this.toastRegistry[n], s = o.findIndex((r) => r.id === t);
      if (s !== -1) {
        const r = o[s];
        return this._removeToast(n, t, r.toast), !0;
      }
    }
    return !1;
  }
  _generateRandomId() {
    return Math.floor(Math.random() * 1e9).toString(36);
  }
  _removeToast(t, n, o) {
    o.style.opacity = "0", o.style.visibility = "hidden", setTimeout(() => {
      o.parentNode && o.remove();
    }, 500), this.toastRegistry[t] = this.toastRegistry[t].filter((s) => s.id !== n), this._repositionToasts(t);
  }
  _repositionToasts(t) {
    const n = this.toastRegistry[t], o = 60;
    n.forEach((s, r) => {
      t.startsWith("top") ? (s.toast.style.top = `${80 + r * o}px`, s.toast.style.bottom = "") : (s.toast.style.bottom = `${20 + r * o}px`, s.toast.style.top = "");
    });
  }
}
const p = new R();
T({
  name: "whichWayToast_dev",
  fn: () => {
    window.whichWayToast = p;
  }
});
b({
  name: "whichWayToast_register",
  fn: () => {
    window.whichWay.register("toast", p);
  }
});
export {
  p as whichWayToast
};
