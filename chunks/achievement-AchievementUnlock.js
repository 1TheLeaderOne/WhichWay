import { computed as s, onMounted as v, onBeforeUnmount as h, openBlock as f, createElementBlock as U, normalizeStyle as k, createElementVNode as c, toDisplayString as g } from "vue";
import { game as y } from "noname";
import { H as C } from "./achievement-data-shared.js";
import { _ as S } from "./_plugin-vue_export-helper.js";
const T = ["src", "alt"], b = { class: "achUnlockBody" }, w = { class: "achUnlockName" }, x = 6e3, A = {
  __name: "AchievementUnlock",
  props: {
    /** 成就数据（AchievementUnlock 只管展示） */
    achievement: { type: Object, required: !0 },
    /** 关闭回调（自动消失 / 点击都走它） */
    onClose: { type: Function, default: () => {
    } }
  },
  setup(m) {
    const o = m, i = s(() => C(o.achievement.id)), l = s(() => {
      const e = String(o.achievement.name ?? "").replace(/<[^>]+>/g, "");
      return e.startsWith("『") ? e : `『${e}』`;
    }), u = s(() => {
      const e = Number(y?.documentZoom) || 1;
      return { top: `${100 * e}px`, transform: `scale(${e})` };
    });
    let t = null;
    const n = () => {
      t !== null && (window.clearTimeout(t), t = null);
    }, a = () => {
      n(), t = window.setTimeout(() => o.onClose(), x);
    }, d = () => n(), p = () => a(), _ = () => {
      n(), o.onClose();
    };
    return v(a), h(n), (e, r) => (f(), U("div", {
      class: "achUnlock",
      style: k(u.value),
      onClick: _,
      onMouseenter: d,
      onMouseleave: p
    }, [
      c("img", {
        class: "achUnlockEmblem",
        src: i.value,
        alt: l.value
      }, null, 8, T),
      c("div", b, [
        r[0] || (r[0] = c("div", { class: "achUnlockLabel" }, "获得蚀刻章：", -1)),
        c("div", w, g(l.value), 1)
      ])
    ], 36));
  }
}, O = /* @__PURE__ */ S(A, [["__scopeId", "data-v-c164ef57"]]);
export {
  O as default
};
