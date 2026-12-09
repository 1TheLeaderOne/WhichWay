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
| `mode/main.ts`（注册启动页） | `terra/index.ts` 的 `registerTerraSplash()` | 把「泰拉大典」注册成引擎启动页样式 |
| `mode/App.vue` | `terra/TerraEncyclopedia.vue` | 泰拉大典外框（标题 / 背景 / 布局） |
| `mode/start/selection.vue` | `terra/TerraSelection.vue` | 模式轮播卡（封面 / 名称 / 描述 / 指示器 / 键盘） |

使用方式：

- 引擎「选项 → 外观 → 启动页样式」里会多出 **泰拉大典**（id `whichway-terra`）；
- 扩展设置「选项 → 扩展 → 驶舰之向 → 泰拉大典启动页」可一键切换（`extension_WhichWay_terraSplash`）；
- 界面里的模式清单直接来自 `WHICHWAY_MODE_METAS`，**新增模式不需要改界面**；
- 选中后写 `extension_WhichWay_currentMode / lastMode`，下次启动默认停在该模式。

## 目录

| 目录 | 说明 | 旧版源码 |
| --- | --- | --- |
| `framework.ts` | 模式注册框架（元信息 + `setMode_*` 入口） | `mode/modeInfo.js` + `addModeSJZ` 思路 |
| `manager.ts` | 模式管理器 | `mode/utill/modeManager.ts` |
| `terra/` | 泰拉大典启动页（模式选择界面） | `mode/main.ts` + `App.vue` + `start/selection.vue` |
| `contract/` | 危机合约#1 | `mode/contract/` |
| `VectorBreakthrough/` | 矢量突破 | `mode/VectorBreakthrough/` |

## 素材位置

- `mode/contract/{image,music,css}`（119 个文件，12.2MB）
- `mode/VectorBreakthrough/{image,audio,css,font,help}`（28 个文件，8.3MB）
- `mode/start/image/bg.jpg`（泰拉大典背景，1920×1080）
