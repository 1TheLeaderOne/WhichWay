# src/modes —— 旧版模式恢复目录

本目录承载从旧版 `驶舰之向 v0.6.4.1` 恢复的模式。每个模式一个子目录，**互不共享代码**。

## 约定（很重要）

- **入口形状**：`src/modes/<mode>/index.ts` **默认导出**一个 `importModeConfig` 形状的对象
  （`{ init, start, config, game, character, card, skill, translate, element, get, ui, ai, help }`），
  **不要**写 `name` —— 框架会在导入时注入 `name`。
- **不要改共享文件**：`src/modes/framework.ts`、`src/modes/index.ts`、`src/init.js`、`vite.config.ts`
  由框架维护者改。模式目录只管自己。
- **本体延迟加载**：模式本体只能通过 `src/modes/framework.ts` 的 `load()` 动态 import，
  绝不能静态 import 进扩展入口（入口有顶层 await，静态依赖会形成 ESM 死锁，见扩展 AGENTS.md 的「入口红线」）。
- **导入本体 API**：一律 `import { lib, game, ui, get, ai, _status } from "noname"`，
  不要用旧版的 `../../extension/noname.js`。
- **资源路径**：素材已按旧结构复制到扩展根的 `mode/<mode>/`（已加入 vite 静态复制）。
  旧代码里的 `ext:驶舰之向/mode/<mode>/...` / `extension/驶舰之向/mode/<mode>/...`
  统一改成 `ext:WhichWay/mode/<mode>/...`。
- **旧版工具对象**：旧代码里的 `whitherHelm.*` 已不存在。需要配置读写用 `whichWayUtil`
  （`src/utill.js`），文件/路径用 `whichWayFile`（`src/file.js`），提示框用 `whichWayToast`。
- **Step Content → Async Content**：按 `docs/step-to-async-guide.md` 转换，禁止保留 `"step N"`。
  注意 step 边界的终止检查与 `event.goto/redo/finish` 的等价改写。
- **代码风格**：Tab 缩进、双引号、分号、LF；与 `src/` 下其他代码一致。
- **验证**：`$env:WW_SKIP_STATIC_COPY="1"; pnpm -F ./packages/extension/WhichWay build`（约 4 秒）。

## 模式框架（旧版 `mode/` 的完整结构）

旧版 `mode/` 其实是「框架 + 模式本体」两层，现版本按同样分层恢复：

| 旧版文件 | 现版本位置 | 职责 |
| --- | --- | --- |
| `mode/modeInfo.js` | `framework.ts` 的 `WHICHWAY_MODE_METAS` | 模式元信息（id / 名称 / 描述 / 封面） |
| `mode/utill/modeManager.ts` | `manager.ts` 的 `modeManager` | 模式清单 + 上次 / 当前模式 |
| `mode/main.ts`（旧版 TerraEncyclopediaLoader） | `terra/mode.ts` + `terra/index.ts` | 「泰拉大典」模式本体（全屏选模式界面） |
| `mode/App.vue` | `terra/TerraEncyclopedia.vue` | 泰拉大典外框（标题 / 背景 / 布局） |
| `mode/start/selection.vue` | `terra/TerraSelection.vue` | 模式轮播卡（封面 / 名称 / 描述 / 指示器 / 键盘） |

使用方式（已按旧版恢复为**普通模式**）：

- 泰拉大典是普通模式 `terraEncyclopedia`（见 `framework.ts` 的 meta，追加在 `lib.config.all.mode` 末尾），在任意普通模式入口选「泰拉大典」即可进入；
- 进入后全屏显示大典界面并暂停游戏（无返回按钮）；选中 危机合约#1 / 矢量突破 后保存 `mode` 并 `game.reload()`（reload 会设置 show_splash_off，重载后直接进入目标模式）；
- 大典内的两个子模式 `hideInModeSelectors: true`：仍写入 `lib.config.all.mode` 供引擎加载，但会从所有**模式选择入口**（默认启动页 / 驶舰之向轮播 / 开始菜单 / 快捷模式菜单 / 收藏快捷栏）隐藏（见 `selectorVisibility.ts` 与 `launchPad/data.ts`）；战绩、按模式禁用等非选择用途列表仍保留；
- 旧版「泰拉大典启动页」样式（`whichway-terra`）与 `terraSplash` 开关已删除；旧的 `splash_style=whichway-terra` 存档由引擎自动回落到样式一；
- 界面里的模式清单直接来自 `WHICHWAY_MODE_METAS` 中 `hideInModeSelectors` 的子模式，**新增模式不需要改界面**；
- 选中后写 `extension_WhichWay_currentMode / lastMode`，再次进入大典时默认停在该模式。

## 目录

| 目录 | 说明 | 旧版源码 |
| --- | --- | --- |
| `framework.ts` | 模式注册框架（元信息 + `setMode_*` 入口） | `mode/modeInfo.js` + `addModeSJZ` 思路 |
| `manager.ts` | 模式管理器 | `mode/utill/modeManager.ts` |
| `terra/` | 泰拉大典模式（模式选择界面） | `mode/main.ts` + `App.vue` + `start/selection.vue` |
| `contract/` | 危机合约#1 | `mode/contract/` |
| `VectorBreakthrough/` | 矢量突破 | `mode/VectorBreakthrough/` |

## 素材位置

- `mode/contract/{image,music,css}`（119 个文件，12.2MB）
- `mode/VectorBreakthrough/{image,audio,css,font,help}`（28 个文件，8.3MB）
- `mode/start/image/bg.jpg`（泰拉大典背景，1920×1080）
