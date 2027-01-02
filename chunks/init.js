import { lib as r } from "noname";
import { whichWayHooksApi as m } from "./hooks.js";
import { w as l, m as s, r as c } from "./arknight-arkidMigration-shared.js";
const i = [], p = (n) => {
  const t = i.map(([o, a]) => `  ${o.padEnd(26)} ${a.toFixed(0).padStart(5)} ms`), e = [...i].sort((o, a) => a[1] - o[1]).slice(0, 3).map(([o]) => o);
  console.groupCollapsed(`%c[WhichWay] 加载完成 · 总计 ${n.toFixed(0)}ms`, "color:#4a9eff;font-weight:bold;"), console.log("%c阶段耗时（无依赖的阶段并发执行，各行之和 ≥ 总计）", "color:#888;font-weight:bold;"), console.log(t.join(`
`)), e.length && console.log(`%c最耗时: ${e.join(" / ")}`, "color:#e67e22;"), console.groupEnd();
}, w = async () => {
  if (r.translate.extension_WhichWay = "驶舰之向", l.checkVersionCompatible() === !1) return;
  s();
  const n = [
    //导入toast组件
    { name: "toast", load: () => import("./toast.js") },
    //导入文件管理组件
    //load 里额外建立两份目录索引：所有取图点（武将注册、皮肤「经典形象」、动皮静图）都在同步路径上，
    //必须在 onBeforeInit 之前把 illustration/character 与 illustration/skin 的清单扫好备查。
    {
      name: "file",
      load: async () => {
        const { whichWayFile: o } = await import("./file.js");
        await Promise.all([o.initCharacterPortraitIndex(), o.initSkinFileIndex()]);
      }
    },
    //@ts-ignore 加载css（要等 file 阶段把实例注册到 window.whichWay.file 上）
    {
      name: "css",
      deps: ["file"],
      load: async () => {
        await window.whichWay.file.autoLoadCSS();
      }
    },
    //导入覆盖API
    { name: "override", load: () => import("./override.js") },
    /**
     * 导入noname扩展
     * TODO 这坨东西真要该全删了xd
     */
    { name: "nonameEx", load: () => import("./nonameEx.js") },
    //导入配置
    { name: "config", load: () => import("./config-data-shared.js").then((o) => o.i) },
    //————————————成就系统（旧版恢复）————————————//
    // 模块被求值时自行通过 onConfig / onPrecontent / onContent 完成注册，
    // 因此只需保证它在 whichWayHooksApi.init() 之前求值（阶段顺序与依赖无关）。
    { name: "achievement(成就)", load: () => import("./achievement.js") },
    //————————————启动页美化（WhichWay 视差轮播）————————————//
    // 注册自定义启动页样式：玩家可在「选项 → 外观 → 启动页样式」中选择。
    // 在引擎构建 splash 选项前注册即可（WhichWay 扩展加载早于引擎 splash 初始化）。
    // optional：启动页美化失败不应影响扩展本体。
    {
      name: "launchPad(启动页美化)",
      optional: !0,
      load: async () => {
        const { registerLaunchPadSplash: o } = await import("./launchPad.js");
        o();
      }
    },
    //————————————模式：旧版恢复（危机合约 / 矢量突破 / 泰拉大典）————————————//
    // 必须早于引擎构建启动页：lib.config.all.mode 决定轮播里有哪些模式。
    // optional：单个模式注册失败不应阻断整个扩展的启动。
    {
      name: "modes(旧版模式)",
      optional: !0,
      load: async () => {
        const { registerAllWhichWayModes: o } = await import("./modes.js"), a = o();
        a.length && console.info(`[WhichWay] 模式已注册：${a.join("、")}`);
      }
    },
    //导入视频播放组件
    { name: "videoPlayer", load: () => import("./videoPlayer.js") },
    //————————————武将包————————————//
    /**
     * 基础配置（势力/设计者/翻译）
     */
    { name: "base(配置)", load: () => import("./packs-base-achievement-shared.js").then((o) => o.v) },
    /**
     * 新的添加将包的方法（干员/卡牌模块清单在构建期由 import.meta.glob 确定，
     * 整个武将包只占一个 chunk）
     */
    { name: "packs(新)", load: () => import("./packs.js") },
    //导入明日方舟数据
    { name: "arknight", load: () => import("./arknight.js") },
    //导入音频组件
    { name: "audio", load: () => import("./audio.js") },
    //导入皮肤
    { name: "skin", load: () => import("./skin-PortraitLayers-shared.js").then((o) => o.c) },
    //导入poptip
    { name: "poptip", load: () => import("./poptip.js") },
    //导入tips
    { name: "tips", load: () => import("./tips-hand-shared.js").then((o) => o.i) },
    //导入新手帮助（任务链式引导；deps: file 因为默认头像/贴图要走 whichWayFile 解析）
    { name: "helper", deps: ["file"], load: () => import("./helper.js") },
    //导入角色卡片
    { name: "characterCard", load: () => import("./achievement-AchievementCard-shared.js").then((o) => o.i) },
    //扩展适配
    { name: "extCompatible", load: () => import("./extCompatible.js") },
    //导入更新日志
    { name: "updateLog", load: () => import("./updateLog-shared.js").then((o) => o.i) },
    //快速设置界面
    { name: "configUI", load: () => import("./configUI.js") },
    //导入模组系统
    { name: "modules", load: () => import("./modules.js") }
  ], t = performance.now();
  i.push(...await c(n));
  const e = performance.now();
  await m.init(), i.push(["hooksApi.init(pendingRun)", performance.now() - e]), p(performance.now() - t);
}, f = () => document.querySelectorAll('script[type="module"][src*="/@vite/"]').length > 0;
export {
  f as isViteDevServer,
  w as whichWayInit
};
