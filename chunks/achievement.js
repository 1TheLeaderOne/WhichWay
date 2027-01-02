import { onPrecontent as a, onContent as r, onSetDev as c, onConfig as o } from "./hooks.js";
import { i as h, a as m, m as A, u as l, b as v, r as u, t as f, c as d, d as g, e as E, f as w, g as y, h as e, j as C, l as S, A as _, k as W } from "./achievement-data-shared.js";
import { n as I, L as K, U as L, o as b, p as G, q as M, s as P, v as R } from "./achievement-data-shared.js";
function k() {
  return h() ? m() ? (A(), !0) : (l(), !1) : !1;
}
let t = !1;
function p() {
  o({
    name: "whichWayAchievement",
    priority: 797,
    obj: {
      name: _,
      options: {
        name: "成就模式",
        intro: "开启后可获得成就；会覆写 game.over，出现兼容问题可关闭（关闭后不再记录新成就，已获得的成就保留）",
        init: !0
      }
    }
  });
}
const n = {
  /** 成就 id 列表（顺序同展示顺序；getter 以反映注册表提交后的顺序） */
  get ids() {
    return S();
  },
  /** 取成就数据 */
  get: y,
  /** 成就系统是否开启 */
  isEnabled: w,
  /** 某条成就是否已解锁 */
  isUnlocked: E,
  /** 解锁一条成就（写存档 + 弹窗） */
  unlock: g,
  /** 已解锁 / 总数 */
  unlockedCount: d,
  totalCount: f,
  /** 清空全部成就（调试用） */
  reset: u,
  /** 注册入口（幂等） */
  register: i,
  /** 注册一条成就（仅模块顶层声明式调用；提交后调用会抛错） */
  add: v
};
function i() {
  if (t) return !1;
  t = !0, p(), a({
    name: "whichWayAchievement_storage",
    fn: () => {
      e();
    }
  }), r({
    name: "whichWayAchievement_content",
    fn: () => {
      W(), e(), k() && C();
    }
  }), c({
    name: "whichWayAchievement_setDev",
    fn: () => {
      window.whichWayAchievement = n;
    }
  });
  try {
    window.whichWay?.register?.("achievement", n);
  } catch (s) {
    console.warn("[WhichWay][成就] 注册到 window.whichWay 失败（不影响使用）", s);
  }
  return !0;
}
i();
export {
  _ as ACHIEVEMENT_ENABLED_KEY,
  I as ACHIEVEMENT_STORAGE_KEY,
  K as LOCKED_IMAGE,
  L as UNLOCK_POPUP_IMAGE,
  b as UNLOCK_SOUND,
  v as addAchievement,
  e as ensureAchievementStorage,
  y as getAchievement,
  G as identityRecordCount,
  C as installAchievementSettlement,
  w as isAchievementEnabled,
  E as isUnlocked,
  S as listAllAchievementIds,
  M as listAllAchievements,
  P as noteZhuAtGameStart,
  k as registerAchievementSkills,
  i as registerAchievements,
  u as resetAchievements,
  W as resetSettlementState,
  f as totalCount,
  R as unlock,
  g as unlockAchievement,
  d as unlockedCount,
  n as whichWayAchievement
};
