# 决策记录：泰拉大典改为常驻普通模式（terra-mode）

- 日期：2026-12-16
- 起因：用户要求把泰拉大典直接放在普通主页里、强制开启不提供选项、其本质是一个模式，并在普通主页隐藏属于泰拉大典的（子）模式。
- 讨论方式：/grill 细问两轮（强度=细问，留决策记录）。

## 已确定（用户拍板）

1. **「普通的主页」= 全部普通模式入口**：引擎默认启动页（样式一/二）、驶舰之向轮播（whichway-carousel）、「开始」菜单左侧模式列表。
   - 理由：这些入口都读 `lib.config.all.mode`，本来就都能看到两个子模式；统一处理最不容易漏。
2. **泰拉大典恢复成一个普通模式**（沿用旧版 id `terraEncyclopedia`，名称「泰拉大典」），追加在 `lib.config.all.mode` 末尾。
   - 从任意普通模式入口选「泰拉大典」→ 进入全屏大典（旧版 `mode/App.vue` + `selection.vue` 的移植，暂停游戏、无返回按钮）→ 选 危机合约#1 / 矢量突破 → 保存 `mode` 后 `game.reload()` 直接进入目标模式。
   - 理由：旧版 `TerraEncyclopediaLoader` 本来就是 `game.addMode` 注册的普通模式；用户选「按旧版 mode_reload 形态」、入口追加末尾。
   - `game.reload()` 会写 `localStorage.show_splash_off`，重载后 `!show_splash` 分支会预先 import 所选模式，不再进启动页。
3. **移除 `terraSplash` 开关与 `whichway-terra` 启动页样式**（不再提供泰拉大典启动页选项）；`launchPad` / `whichway-carousel` 保持现状。
   - 理由：泰拉大典改为模式后天然常驻，不再需要开关；用户只要求移除 terra 相关选项。
4. **在所有模式选择入口隐藏 危机合约#1 / 矢量突破**，但保留 `lib.config.all.mode`（引擎加载仍可用）。
   - 入口包括：默认启动页（`#splash > div[link=...]`）、驶舰之向轮播、开始菜单左侧列表、暂停时弹出的快捷模式菜单（`ui.click.pauseconfig`）、收藏模式快捷栏（`ui.favmodelist`）。
   - 理由：用户选「all_ui」；直接从 all.mode 移除会连引擎的按模式配置/战绩一起破坏。
5. **只隐藏“选择模式”的入口**；战绩、按模式禁用/设置等非选择用途的列表照旧显示这两个模式。
   - 理由：用户选 only_selector；那些列表不是选择入口。
6. **旧存档不迁移**：`splash_style` 仍为 `whichway-terra` 时，删掉该启动页后引擎找不到就自动回落到 `lib.onloadSplashes[0]`（样式一）；不写迁移代码。
   - 理由：用户选 leave。旧的 `extension_WhichWay_terraSplash` 键也只是不再注册，不主动清理。

## 实现取舍（inferred，工程细节）

- **隐藏只在 WhichWay 扩展内做，不改引擎核心**（遵守 `AGENTS.md` 的扩展与核心解耦）：
  - 轮播：`buildLaunchPadItems` 按 meta 的 `hideInModeSelectors` 过滤；
  - 默认启动页：扩展注入 CSS `#splash > div[link="<id>"] { display:none !important }`；
  - 开始菜单（`.menubutton` 的 JS 属性 `node.mode`）、快捷模式菜单（`.underlinenode` 的 JS 属性 `node.link`）、收藏快捷栏（无 id，按显示名匹配）：`selectorVisibility.ts` 的 MutationObserver 在新节点加入时隐藏；快捷菜单整行（.newgame）都被隐藏时连空行一起收掉。
  - 为什么不从 `lib.config.all.mode` 删除：引擎靠它识别模式，且其它按模式列表还要可见（见结论 4/5）。
- **meta 层新增 `hideInModeSelectors?: boolean`**：contract、VectorBreakthrough 标 true；泰拉大典自身不标。大典页的条目直接取 `getHiddenModeSelectorIds()`（即这两个子模式），不会把自己列进去。
- **大典入口 meta**：`cover/splash = ext:WhichWay/mode/start/image/bg.jpg`（现成素材）；`desc = 选择要游玩的模式`；`load: () => import("./terra/mode.js")`，沿用框架的延迟加载。
- **大典模式本体 `terra/mode.ts`**：`start` 里 `game.pause()` → 在 `<html>` 下挂 `#terra-encyclopedia-mode`（fixed 全屏，避免 body 的 zoom transform 把 fixed 一起缩放）→ 挂 `TerraEncyclopedia.vue` → `await game.pause()` 挂住事件流。
  - 初始选中沿用旧逻辑：currentMode → lastMode → 第一个；
  - 选中后写 `modeManager.currentMode/lastMode`，`game.saveConfig("mode", mode, undefined, () => game.reload())`。
- **删除** `terra/config.ts`（terraSplash 设置）与 `terra/setting.ts`（样式切换/还原逻辑）、`init.js` 的 `modes-splash(泰拉大典)` 阶段，以及 `terra/index.ts` 的启动页类与 `registerTerraSplash()`。
- **文档**：`src/modes/README.md` 同步改成模式化后的说明；`TerraEncyclopedia.vue` 头部注释更新。

## 待定 / 已知边界

- 若当前 `lib.config.mode` 是隐藏的子模式（例如刚从大典进入 contract 后），打开开始菜单时左侧列表的 active 标记仍落在被隐藏的按钮上：列表里没有可见的高亮项。本次未处理（不影响选择入口隐藏本身）。
- 收藏快捷栏的隐藏只能按显示名比对（`lib.translate[id]`）；若以后改名/多语言导致显示名对不上，需要改用能拿到 id 的方案。
- 联机 connect 菜单本来就不会列 contract / VectorBreakthrough（它们没有 connect 配置），无需特殊处理。
- 旧 `splash_style = whichway-terra` 的回落依赖引擎“找不到就取 onloadSplashes[0]”的行为（当前版本成立）。
- 推送到远端 / 重新发版不在本次范围（前序调查时 GitHub 不可达）。
