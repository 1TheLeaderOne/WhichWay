import { lib as n, game as s } from "noname";
const r = /* @__PURE__ */ new Set();
function d(o) {
  const e = o.id;
  n.init["setMode_" + e] = async () => {
    const i = await o.load(), t = i?.default ?? i;
    if (!t || typeof t != "object")
      throw new Error(`[WhichWay] 模式 ${e} 的模块没有默认导出 importModeConfig 对象`);
    await s.import("mode", () => ({ name: e, ...t }));
  };
}
function l(o = c) {
  for (const e of o)
    try {
      if (!n.mode[e.id]) {
        r.delete(e.id), a(e);
        continue;
      }
      n.config.all.mode.includes(e.id) || n.config.all.mode.push(e.id), d(e);
    } catch (i) {
      console.error(`[WhichWay] 模式 ${e.id} 入口重装失败`, i);
    }
}
function a(o) {
  const e = o.id;
  if (r.has(e)) return !1;
  if (n.mode[e])
    return r.add(e), !1;
  n.config.all.mode.includes(e) || n.config.all.mode.push(e), n.translate[e] = o.name, n.mode[e] = {
    name: o.name,
    config: o.config ?? {},
    //启动页背景：parseResourceAddress 会解析 ext: 前缀，缺失时回落引擎默认图
    splash: o.splash ?? o.cover ?? "",
    fromextension: !0
  }, d(o);
  try {
    const i = "WhichWay";
    n.config.extensionInfo[i] ??= {}, n.config.extensionInfo[i].mode ??= [], n.config.extensionInfo[i].mode.includes(e) || n.config.extensionInfo[i].mode.push(e);
  } catch (i) {
    console.warn("[WhichWay] 写入扩展模式清单失败（不影响游玩）", i);
  }
  return r.add(e), !0;
}
function u(o) {
  const e = [];
  for (const i of o)
    try {
      a(i) && e.push(i.id);
    } catch (t) {
      console.error(`[WhichWay] 模式 ${i.id} 注册失败`, t);
    }
  return e;
}
function m(o) {
  return c.find((e) => e.id === o);
}
const h = "terraEncyclopedia";
function g(o) {
  return c.some((e) => e.id === o && e.hideInModeSelectors === !0);
}
function W() {
  return c.filter((o) => o.hideInModeSelectors === !0).map((o) => o.id);
}
const c = [
  {
    id: "contract",
    name: "危机合约#1",
    desc: "面对天灾，我们并非无计可施",
    cover: "ext:WhichWay/mode/contract/image/cover.png",
    hideInModeSelectors: !0,
    load: () => import("./modes-contract.js")
  },
  {
    id: "VectorBreakthrough",
    name: "矢量突破",
    desc: "迎接精英干员的挑战",
    cover: "ext:WhichWay/mode/VectorBreakthrough/image/background/vbt_BG.png",
    hideInModeSelectors: !0,
    load: () => import("./modes-VectorBreakthrough.js")
  },
  {
    //旧版「泰拉大典」本来就是作为普通模式（terraEncyclopedia）挂进模式列表的；
    //这里按同样的定位恢复：主页多一个模式入口，点进去才是大典选模式界面。
    id: h,
    name: "泰拉大典",
    desc: "选择要游玩的模式",
    cover: "ext:WhichWay/mode/start/image/bg.jpg",
    splash: "ext:WhichWay/mode/start/image/bg.jpg",
    load: () => import("./modes-terra-mode.js")
  }
];
export {
  c as W,
  W as a,
  a as b,
  l as e,
  m as g,
  g as i,
  u as r
};
