# AGENTS.md - WhichWay（驶舰之向）扩展指南

本文档为在 **WhichWay（驶舰之向）** 扩展仓库中进行编码的 agent 提供指导。阅读前建议先阅读仓库根目录的 `AGENTS.md`（无名杀项目总体规范）与 `docs/` 目录（技能/卡牌/事件语法），本文件只描述本扩展特有的事实与约定。

## 扩展概述

WhichWay（驶舰之向）是 [无名杀（noname）](https://github.com/libnoname/noname) 的**明日方舟同人武将扩展**，为游戏添加大量《明日方舟》干员（角色、技能、卡牌、语音、皮肤、动态皮肤、干员模组等）。

- 扩展名（导入名）：`WhichWay`（真实名字，非"驶舰之向"）
- 中文显示名：驶舰之向（`lib.translate.extension_WhichWay = "驶舰之向"`）
- 作者：TheLeaderOne（仓库：https://github.com/1TheLeaderOne/WhichWay ）
- 许可证：GPL-3.0-only
- 版本：`src/version.js` 中 `ext: "1.4"`（info.json 中的 `version` 字段仅为旧值，实际以 version.js 为准）
- 开发分支：`dev`（手动打包）；发布分支：`output`（直接导入无名杀）
- 环境要求：无名杀本体推荐版本 `1.11.5.1`、最低 `1.11.5.1`（见 `src/version.js`），低于要求会弹窗并可能禁用扩展
- 设计基准：所有武将均基于 **8 人军争场** 设计，未考虑其他模式的平衡

## 构建 / 开发命令

```bash
# 构建扩展（输出到 apps/core/extension/WhichWay）
pnpm -F ./packages/extension/WhichWay build

# 监听模式构建（开发）
pnpm -F ./packages/extension/WhichWay build:watch

# 快速构建：跳过静态资源复制（仅用于验证打包结果，产物不含 audio/image/json 等）
# PowerShell: $env:WW_SKIP_STATIC_COPY="1"; npx vite build
WW_SKIP_STATIC_COPY=1 pnpm -F ./packages/extension/WhichWay build

# 或在扩展目录内
cd packages/extension/WhichWay && pnpm build
```

- 构建使用 `vite build`（lib 模式），入口为 `extension.js`，输出目录为 `../../../apps/core/extension/WhichWay`（即 `apps/core/extension/WhichWay`）。**`emptyOutDir` 必须保持 `false`**（`vite.config.ts` 内有详细注释）：产物目录同时承载 2200+ 个音频等静态资源，先清空再复制会让 `audio` 处于「部分存在」的中间状态，触发引擎 `game.tryAudio` 的 `onError` 重试死循环；而产物 JS 都带 hash，旧的残留文件不会被引用。因此构建前不必、也不要手动清空输出目录。
- **不要开启 `preserveModules`**：产物形态应为「入口 `extension.js` + `chunks/*.js`（约 25 个，其中 `packs-*.js` 是全部干员/卡牌聚合成的单个 chunk）」，而不是「一个模块一个文件」。全量复制静态资源时构建约 3~4 分钟，加 `WW_SKIP_STATIC_COPY=1` 时约 4 秒。
- 静态资源（`audio`、`image`、`info.json`、`LICENSE`、`json`、`font`、`dynamicSkin`、`css`、`README.md`、`vedio`、`src/updateLog/updateContent.txt`、`.gitignore`）通过 `vite-plugin-static-copy` 原样复制到输出目录，无需手动处理。
- `assetFileNames` 必须保持 `css/viteAutoCreateStyle[extname]`：`whichWayFile.autoLoadCSS()` 会扫描整个 `css/` 目录并按文件名注入 `<link>`，改名会导致样式重复或丢失。
- 开发时可使用无名杀本体 `pnpm dev` 启动 vite 服务器；扩展在 vite dev server 环境下会自动进入开发者模式（`whichWayUtil.isViteDevServer()` 检测）。
- **压缩策略**：`minify` 按构建模式判定——`pnpm build`（mode=production）用 esbuild 压缩，`build:watch --mode development` 不压缩以保留可读堆栈。**`esbuild.charset` 必须保持 `"utf8"`**：esbuild 默认 `ascii` 会把扩展的海量中文文本转义成 `\uXXXX`（每字 3 字节 → 6 字节），体积反而变大。
- 本扩展没有独立 lint / test 脚本，代码质量检查依赖仓库根目录的 `pnpm lint`。

### ⛔ 入口红线：`extension.js` 不得静态 import 内部模块

`extension.js` 必须用**顶层 await** 阻塞到初始化结束（宿主 `await import("/extension/WhichWay/extension.js")` 返回后会立刻同步读取扩展的 `config` / `package`，不能改成惰性启动），因此它**只允许静态 `import "noname"`**，所有 `./src/**` 一律用动态 `import()`（现状：`whichWay.js` → `globalSave/index.js` → `init.js` / `hooks/index.js` / `utill.js` / `package/index.js` → `whichWayInit()` → `developerSet()` → `whichWayHooksApi.extension()`）。

**一旦入口静态 import 了内部模块**，rollup 会把入口代码与它静态依赖中的共享模块合并进同一个 chunk；只要该 chunk 被动态 chunk 反向静态依赖，就会形成 ESM 顶层 await 死锁：

```
入口(TLA: await whichWayInit()) ──动态 import──▶ packs chunk
        ▲                                            │
        └────────────── 静态 import ─────────────────┘
```

带顶层 await 的模块 `[[AsyncEvaluation]]` 为 true，任何静态依赖它的模块都必须等它「完成」；于是入口等 `packs` 求值完、`packs` 又等入口完成 —— **双方互等，扩展加载永久挂起**（现象：控制台停在 `[WhichWayFile] Auto loaded CSS files: ...` 之后，既没有 `[WhichWay] 阶段 "x" 加载失败`，也没有 `[WhichWay] 加载完成 · 总计 xxxms`）。

> 历史实例：入口曾与 `src/version.js`（`whichWayVersion`）和 Vue 的 `_export_sfc` 被合进同一个 chunk，而 `packs` / `arknight` / `audio` / `skin-confOverride-shared` / `configUI` / `updateLog` / `launchPad` / `config-data-shared` 共 8 个动态 chunk 都静态 import 了它。

**构建后自检**（应无输出）：`chunks/` 下不应有任何 `from "./extension.js"` 反向引用。


## 目录结构

```text
WhichWay/
├── extension.js          # 扩展入口（非 TS 入口，构建真正入口；只允许静态 import "noname"，见「入口红线」）
├── info.json             # 扩展导入信息（name/intro/author/version）
├── package.json          # @noname-extension/WhichWay 包定义
├── vite.config.ts        # 构建配置（vite lib 模式 + 静态资源复制）
├── README.md             # 使用说明（output/dev 分支说明、免责声明）
├── LICENSE               # GPL-3.0-only
├── src/                  # 源代码
│   ├── index.ts          # 一个"空壳"TS 入口（仅供参考，实际不走这里）
│   ├── init.js           # whichWayInit：声明式阶段清单（deps/optional/load）
│   ├── stageLoader.js    # 阶段加载器：按 deps 拓扑波次并发执行各阶段
│   ├── whichWay.js       # 全局组件管理器 window.whichWay
│   ├── hooks/index.js    # 生命周期钩子系统（onXxx / onBeforeXxx / onAfterXxx）
│   ├── file.js           # 文件系统工具 + 路径 scheme 编译（src:/img:/audio: 等）
│   ├── utill.js          # 工具函数（配置读写、开发者模式、颜色、音频播放等）
│   ├── version.js        # 版本管理与兼容性检查
│   ├── globalSave/index.js  # 全局存储 window.whichWaySave（含干员/技能 Set 索引）
│   ├── packs/            # ★新式武将包系统（推荐新干员写这里）
│   │   ├── index.ts      # WhichWayPackManager：import.meta.glob 收集并注册角色/卡牌包
│   │   ├── hooks.ts      # packHooks：character/skill/translate 等注册钩子
│   │   └── character/*mrfz/  # 新式单干员目录（index.ts / index.js + 可选 Vue 组件）
│   ├── character/        # 旧式武将包系统（历史遗留，仍在使用）
│   │   ├── index.js      # WhichWayCharacterPack：仅保留 initTranslate（动态翻译/势力分组）与设计者导出
│   │   ├── packs/*/*SJZX.js  # 旧式武将包文件（历史遗留，已不再加载，仅作参考）
│   │   ├── translate/    # 旧式集中翻译（历史遗留；characterName/skillsTranslate/characterTitle/characterIntro 已被新式角色文件覆盖，仅 dynamicTranslate.js 仍被 initTranslate 使用）
│   │   ├── groups.js     # 势力数据（groupData：group / sort / reallyGroup / logo）
│   │   ├── characterDesigner.js # 干员设计者记录
│   │   └── extCharConfig.ts    # char.whichWay 扩展配置结构
│   ├── card/index.js     # 卡牌包（game.import("card", ...) 写法）
│   ├── arknight/         # 明日方舟数据：json 自动更新、映射表、阵营/语音查询
│   ├── audio/            # 语音系统（PRTS 在线播放 / 本地音频 / 下载对话框）
│   ├── skin/             # 皮肤系统（静态/动态皮肤、spine、冲突检测）
│   ├── modules/          # 干员模组（证章）系统
│   ├── characterCard/    # 自定制武将卡样式
│   ├── config/           # 扩展配置项定义（onConfig）
│   ├── configUI/         # 扩展内快速设置界面（Vue）
│   ├── extCompatible/    # 与其他扩展兼容（decade 十年UI / qianhuan 千幻 / skinSwitch）
│   ├── nonameEx/         # 对 noname 全局 API 的扩展（原型注入、custom 技能函数）
│   ├── override/         # 对 noname API 的覆盖管理（overrideAPI / appendHook）
│   ├── toast/            # toast 提示组件
│   ├── tips/             # 卡牌/角色提示组件（whichWayTips）
│   ├── poptip/           # poptip 组件
│   ├── updateLog/        # 更新公告 / 更新日志（updateContentCurrent.js 用 Markdown 写本版公告、markdown.js 渲染、updateContent.txt 是历史日志、updateNotice.vue 是弹出窗口）
│   ├── videoPlayer/      # 视频播放组件
│   ├── dataManager/      # 简单数据管理器（get/set/on/off）
│   └── math/             # 数学工具
├── typings/              # 全局 TS 类型声明（characterPack/arknight/config/hooks/window/js/poptip）
├── image/                # 素材：character（立绘）、skin（皮肤）、card、background、decoration 等
├── audio/                # 本地音频素材
├── css/                  # 扩展样式
├── font/                 # 字体
├── json/arknight/        # 明日方舟原始数据（character_table 等，可从 PRTS 自动更新）
├── json/cache/           # 皮肤缓存数据
├── dynamicSkin/          # 动态皮肤素材
├── vedio/                # 视频素材
├── lib/                  # 第三方库（ModuleLoader.js、spine-player.js）
└── test/                 # 测试脚本（test.ts）
```

## 核心架构

### 全局对象

- `window.whichWay`（`src/whichWay.js`）：全局组件管理器，`window.whichWay.register(name, component)` 注册各子系统；注册了 `file`、`util`、`hooks`、`version`、`packManager`、`characterPack`、`arknight`、`skin`、`audio`、`modules`、`extCompatible`、`dataManager` 等组件。
- `window.whichWaySave`（`src/globalSave/index.js`）：全局存储，关键字段：
  - `allCharacters` / `allSkills`：所有干员 / 技能 id 列表（**顺序有意义**，明日方舟译名反查按注册顺序取首个命中者，不要重排/重建这两个数组）
  - `hasChar(name)` / `hasSkill(name)`：成员判断统一走这两个方法（内部是 Set 索引，O(1)）。**不要再用 `allCharacters.includes(...)` / `allSkills.includes(...)`**——那是 O(n) 线性扫描，且常出现在「每个干员 × 每个技能」的循环里。
  - `skinConfig` / `audioConfig`：皮肤与语音配置
  - `dycSave`：动态皮肤存储
  - `customFucSave`：自定义函数全局存储（如吉占相关）
  - `tmpSave`：技能临时数据"垃圾桶"
- 开发者模式下会额外暴露 `window.whichWayHooks`、`window.whichWayXxx`（各模块单例）等调试对象。

### 生命周期钩子（src/hooks/index.js）

扩展通过 `WhichWayHooks` 注册生命周期钩子，支持 `onXxx` / `onBeforeXxx` / `onAfterXxx` 三种时机，优先级 `priority` 越大越先执行：

```js
import { onContent, onConfig } from "./hooks/index.js";

onContent({
	name: "example_hook",
	priority: 0,
	fn: () => { /* ... */ },
});

onConfig({
	name: "example_config",
	obj: { name: "exampleConfig", options: { name: "示例配置", init: true } },
});
```

可用钩子阶段：`extension`、`arenaReady`、`prepare`、`precontent`、`content(config, pack)`、`config`（合并配置，特殊）、`init(packs)`、`character(pack)`、`setDev`。

### 初始化流程（src/init.js + src/stageLoader.js）

`whichWayInit()` 把各阶段写成声明式数组（`{ name, deps?, optional?, load }`）交给 `runStages()`，由它按 `deps` 做拓扑波次并发执行，无依赖的阶段同时发起模块请求；所有阶段完成后才触发 `init` 钩子（`whichWayHooksApi.init()`），因为各模块是在**顶层**注册 onBeforeInit/onInit 钩子、把内容缓冲进 packHooks 的，提前跑 init 会漏掉注册。

阶段清单（`deps` 为运行时注册类依赖；模块间静态 import 的顺序由打包器保证，无需在此声明）：
`toast / file / override / nonameEx / config / videoPlayer / base(配置) / arknight / audio / skin / poptip / tips / characterCard / extCompatible / updateLog / configUI / modules / packs(新) / launchPad(启动页美化，optional)`，其中 `css` 声明 `deps: ["file"]`（要读 `file` 阶段注册到 `window.whichWay.file` 上的实例）。

修改该清单时的要点：
- 新增阶段若依赖「另一个阶段在运行时注册的对象」（如 `window.whichWay.xxx`），必须写进 `deps`；仅靠模块 import 关系是不够的。
- `optional: true` 表示该阶段失败只打日志、不阻断整体（如启动页美化）。默认失败会向上抛出，由宿主提示是否关闭扩展。
- 加载耗时会以折叠表输出到控制台（`[WhichWay] 加载完成 · 总计 xxx ms`），可据此定位阶段瓶颈。

## 武将包（角色注册）

有两种并存的方式，**新干员推荐使用新式**。

### 新式（推荐，src/packs/）

1. 在 `src/packs/character/` 下新建目录 `{拼音名}mrfz/`，内含 `index.ts`（或 `.js`）。
2. 使用 `src/packs/hooks.ts` 导出的注册函数：

```ts
import { character, characterIntro, characterTitle, skill, translate } from "../../hooks.ts";

character("beiluoneimrfz", {
	hp: 4,
	group: "xumrfz",
	pack: "legendSJZX", // 星级包名
	skills: ["huozhimrfz", "qingsuanmrfz"],
	sex: "male",
});

characterTitle("beiluoneimrfz", "<font color = 'blue'>贝洛内家的家主</font>");
characterIntro("beiluoneimrfz", "……干员介绍……");

translate({ beiluoneimrfz: "贝洛内", huozhimrfz: "货殖", huozhimrfz_info: "……" });

skill({ huozhimrfz: { /* lib.skill 标准技能对象 */ } });
```

3. 其余可用的注册函数：`characterReplace`（角色替换）、`dynamicTranslate`（动态翻译）、`line`（台词）。

#### `line()`：为配音添加台词

引擎的台词约定是「`lib.translate` 里以 `#音频地址` 为键」（见根目录 `docs/audio-guide.md` 的「台词配对」）：技能音频地址就是技能名，`audio: true` 对应 `#技能名`、`audio: 2` 对应 `#技能名1`/`#技能名2`。`line()` 就是这条约定的语法糖，内部转交给 `translate()` 队列，因此与普通翻译共用同一套流程（`pendingRun` 缓冲、`onBeforeInit` 落库、`colorize` 预处理、重复键报错）。

```ts
import { line } from "../hooks.ts";

line("lanshimrfz", "这一册册史书构成了人们对过往的认知……"); // → lib.translate["#lanshimrfz"]
line({ lushimrfz: "执笔者再怎么追求公正……" });                  // 批量，同样自动补 #
line("#lanshimrfz1", "……多段配音时自己写编号", false);           // 第三个参数 false ⇒ 键原样生效
line({ "#lushimrfz1": "……", "#lushimrfz2": "……" }, false);      // 批量 + 不自动补 #
```

- 形态：`line(技能名, 台词, autoPrefix?)` 或 `line({ 技能名: 台词 }, autoPrefix?)`。
- `autoPrefix` 缺省 `true`，自动补 `#`；已带 `#` 的键不会重复补齐。传 `false` 时第一个参数**原样**当作 `lib.translate` 的键，用于带编号（`#技能名1`）或带音频路径（`#ext:WhichWay/audio/skill/xxx`）的场合。
- 同一键重复注册会直接抛错（而不是静默覆盖）：一个音频地址只能对应一条台词，要先 `audio: 2` 这类多段配音，请用带编号的键且 `autoPrefix` 传 `false`。
- ⚠️ **按技能名写就够了，不要手写 `ext:` 键**：音频模块的 `applySkillAudio` 会在 `arenaReady` 把 `audio` 改写成 `ext:WhichWay/audio/{语言}:{N}`，此时引擎查台词的地址变成 `#ext:WhichWay/audio/{语言}/{技能名}{序号}`。`mirrorSkillLines()` 会自动把 `#技能名N` 镜像到该地址（阵亡同理：`#角色名:die` → `#ext:WhichWay/audio/{语言}/die/{角色名}:die`），并且**只补不覆盖**，所以显式写地址键仍然优先。若哪天改了地址格式，镜像逻辑要跟着改，否则 `textList` 会静默变空（语音照常能播，很难发现）。
- 显示端：驶舰之向武将卡的技能面板（`src/characterCard/panels/SkillPanel.vue`）里，技能名旁的「台词」按钮（`line.png`）开合该技能的台词区，读 `get.Audio.skill(...).audioList`——**一个音频文件一条**（`text` 可以为空），所以「有声无词」的干员照样能逐条试听，文本位显示「无台词」。每条台词前的播放键走 `whichWayAudio.playSkillLineAudio(skill, name, index)`，按序号精确取 `fileList[index]`；技能名旁原来的试听键走 `playSkillAudio`（随机一条）。两者共用同一个试听通道：再点一次即停，播放时图标切 `Pause.png`。
  - **派生技能（`derivation`）也有自己的一套**：每个衍生条目在 `d.id` 上有独立的 `audioEntries` / `showLines`，试听与台词都绑 `d.id`（**不能借用父技能的 `item.id`**），台词渲染在该 `derivationItem` **内部**（`.derivationLineBox`）。
  - **区块顺序**：父技能台词区（`.lineBox`）→ 衍生技能区 → 衍生卡牌区。台词区跟着技能名走，必须排在衍生区**之前**（衍生区可能很长，压在下面要滚很久）。
  - 样式注意：父技能的 `.lineBtn` 用的是 `.skillWrapper > .headWrapper > .lineBtn` 直接子选择器，**套不到衍生条目里**，所以衍生条目的开关要单独写 `.derivationItem > .headWrapper > .lineBtnSmall`（含 `:hover` 与 `.lineBtnOpened`）。
  - **衍生区展示方式**（设置项 `whichWayCharacterCardDerivationDisplay`：`onConfig` 注册在 `src/characterCard/index.ts`，读取在 `src/characterCard/derivationDisplay.ts`）：
    - `inline`（默认）：点「衍生技能 / 衍生卡牌」标题在技能条目下方折叠 / 展开（原行为）；
    - `window`：点标题把**同一份** `.derivationBody` 用 `position: fixed` 定位到「标题文字的左边」，可拖拽（标题栏是手柄）、可关闭（×），坐标夹在视口内。
    - 浮窗**不另造 DOM**：内嵌与浮窗共用那段 `.derivationBody`，浮窗模式只是用 `<Teleport>` 把它移到 `<html>` 下的 `.whichWayDerivationWindowLayer` 再 `position: fixed`。**必须挂 html、不能挂 body**：游戏按界面缩放给 body 加 `transform: scale(...)`（`ui/index.js` 的 `updatez()`），body 里的 fixed 会跟 body 一起缩放 —— 按 `getBoundingClientRect()` 算出的视口坐标再放进 body 坐标系会整体错位，界面缩放不为 1 时窗口会飞出屏幕（表现为「浮窗有时候不显示」）。
    - 位置在渲染后按**真实尺寸**夹进视口（`placeDerivationWindow`）：标题靠下 / 内容很高时窗口会往上收，保证整扇窗都在可视区（`maxHeight` 兜住底部，超出内部滚动）；视口 `resize` / `visualViewport.resize` 会重排所有已开窗口。
    - 组件卸载（关武将卡 = `close()`、切面板 = `SkillPanel` 卸载）时窗口随组件一起销毁（`onUnmounted` 释放空的挂载层），`onBeforeUnmount` 复位开关与拖拽监听。
    - 窗口宽度是 CSS 的 `min(380px, 100vw - 16px)`；`DERIVATION_WINDOW_WIDTH` 只是未渲染前的估算值，摆位与拖拽都按真实尺寸算。
  - **派生技能不走额外的音频初始化**：`derivation` 里可能是**无名杀自带技能或其他扩展的技能**（如 `char_1012_skadi2` 的 `derivation: ["duwu"]` 是黩武），也可能只是展示用途、根本不发音。所以：
    - 本扩展的派生技 → 它的 `audio` 会随 [`initAllAudio` 的技能清单] 正常初始化；
    - 本体 / 其他扩展的派生技 → 直接走引擎自带的 `get.Audio.skill(...)`，**不做任何兜底**；
    - 初始化不正确就是不正确 —— **不要加降级、不要加静默跳过**。兜底会把 bug 藏起来，排查成本远高于暴露出来。
- ⚠️ **`derivation` 与 `whichway.affiliates` 是两个概念，不要混**：
  - `affiliates`：觉醒/变身等**实际会加入技能栏**的技能，要参与 `char.skills` 那套逻辑（含 `audioname` 登记、共享技能命名），由 `initAllAudio` 里的 `getAffiliates()` 收集；
  - `derivation`：只是**武将卡上展示的衍生技能**，**不要**塞进 `getAffiliates` —— 那里会把收集到的技能当成角色技能处理，而 `derivation` 里混着本体技能。
- **在线配音的台词兜底**：走 PRTS 在线配音的干员不需要作者写 `line()`——`applySkillAudio` 末尾会调 `fillOnlineLines()`，从 `charword_table`（`json/arknight/charword_table.json`，精简后进 `json/cache/arknight.json` 的 `charword_table.voiceLines`）按「配音标题」取对应文本，写到 `#ext:WhichWay/audio/{语言}/{技能名}{序号}`。要点：
  - **只补空位、绝不覆盖**，作者手写 / `line()` 的台词永远优先，且幂等；
  - 条件是「该干员有明日方舟 uid 且语言不是 `CUSTOM`」——不依赖本地文件是否存在，因为在线配音下载成本地 mp3 后 `exists` 会变 true，若按它判断会导致下次启动台词全丢（`lib.translate` 不落盘）；
  - 序号按 `getSkillVoices()` 的标题顺序对齐：数组型 `audio`（作者点名标题）最精确，数字型的标题是启动期从默认池随机固化的，可能与磁盘那一条有出入——仍是该技能该干员的真台词，作为兜底可接受；
  - 变体语言必须查各自的 wordkey：`ITA` → `{uid}_ITA`、`CN_TOPOLECT` → `{uid}_CN_TOPOLECT`，这两类的文本与普通话版**确实不同**，见 `getVoiceWordkey()`。

#### `audio` 的对象形态：按皮肤指定语音条目

部分干员有**皮肤专属语音**（凯尔希「残余」与基础版的 37/38 条台词都不同）。写法（**无名杀本体不支持，本扩展会在初始化时归一化**）：

```ts
skill({
	qinghemrfz: {
		// key = 皮肤 id（明日方舟 skinId）或 "default"；value = 该皮肤下要用到的语音条目
		audio: {
			default: ["部署2"],                          // 基础语音的「部署2」
			"char_003_kalts@boc#6": ["部署1", "部署2"],   // 残余皮肤的「部署1」「部署2」
		},
	},
});
```

- **key 写明日方舟 `skinId`**（`char_003_kalts@boc#6`，`@` 前是干员、`@` 后是皮肤组与序号），
  **不是**皮肤显示名（「残余」），也**不是**语音库名（`char_003_kalts_boc#6`）。扩展会查
  `skin_table.charSkins[].voiceId` 自动转换——22 个有语音的皮肤里这 22 个值全都不同，且存在
  多对一（泥岩 4 个皮肤共用 `char_311_mudrok#1`）。
- **value 是标题数组**（单字符串也接受）。**为什么不是「标题 → 皮肤」**：同一个标题在不同
  皮肤下是**两条不同的音频**，反过来的写法没法同时表达「残余的部署1」和「非残余的部署1」
  —— 后者会把前者覆盖掉。这是本设计的关键。
- `"default"` 表示这一组用干员自己的基础语音。
- **数组是语法糖**：`audio: ["作战中1", "作战中2"]` ⇒ `{ default: ["作战中1", "作战中2"] }`；
  `audio: 2` ⇒ `{ default: 2 }`（数量形态）。内部统一由 `normalizeAudio()` 归一化，
  **之后只有对象形态一条处理路径**。
- 转换结果：`applySkillAudio` 把它展开成「标题序列 + 语音库序列」，`lib.skill[x].audio` 仍然
  落成 **字符串** `ext:WhichWay/audio/{语言}:{N}`（数组会破坏 `getSkillAudioPath` /
  `logAudio` 里的 `.replace`）；皮肤序列存在旁路表 `_skinEntries`（`skinTitlesOf()` /
  `skinVoicesOf()` 读取，二者顺序严格对应，**不要分别从两个来源取标题和语音库**）。
- 组间顺序：`default` 恒排在最前，其余按书写顺序；组内顺序即播放顺序。
- 引擎完全不知道有对象这回事，所以**运行期读到的永远是字符串**，别在别处判断对象形态。
- 类型定义在 `typings/characterPack.d.ts` 的 `SkillFieldOverrides.audio`（`AudioSkinId` 类型）。
- ⚠️ **PRTS 的皮肤语音目录命名与 skinId 不同**：`@` → `_`，`#` → **双下划线 `__`**。
  ```
  char_003_kalts_boc#6  →  voice_cn/char_003_kalts_boc__6/cn_014.wav
  ```
  见 `prtsVoiceDir()`。已实测 22 个皮肤 × 4 种语言共 88 个组合全部可访问。
- ⚠️ **`charword` 查台词用大写后缀、PRTS URL 用小写后缀**，两边是独立命名空间：
  charword 的键是 `char_427_vigil_ITA` / `char_308_swire_CN_TOPOLECT`，而 URL 目录是
  `char_427_vigil_ita` / `char_2024_chyue_cn_topolect`。混用会查不到数据。
- 不是所有皮肤都有所有语言：纯烬艾雅法拉「后来的故事」、新约能天使「寻翼之歌」、
  罗小黑 `#2` 只有 CN/JP（基础版有 KR/EN）。这类皮肤在缺语言时会 404，属于游戏素材本身的缺失。
- 皮肤指定的语音同样参与在线配音下载与台词兜底（`getMissingAudioList` / `fillOnlineLines`
  都按条目取对应的语音库）。
- ⚠️ **`skinVoice` 依赖 `skin_table.json`，而它在 `loadSkipFiles` 里**（3.8MB 不能常驻）。
  `loadArknightData` 会**单独补读一次**、抽完映射立即 `delete raw.skin_table`。
  漏掉这一步的后果是 `raw.skin_table` 恒为 `undefined` ⇒ 映射恒为空 ⇒ 对象形态整体失效
  （历史 bug：曾表现为某个技能进游戏后 `audio` 仍是原始对象、完全没声音）。
- ⛔ **查不到 voiceId 时直接抛错，不要兜底**：这是作者写错皮肤 id、或 `skin_table` 没加载，
  属于必须暴露的配置错误。静默降级 / 丢弃只会让「配音不响」变成查不出原因的悬案。
- 台词里的 `{@nickname}`（游戏原文的「玩家昵称」占位符）由 `normalizeVoiceText()` 在
  `slimVoiceLines` 阶段统一替换：`Dr.{@nickname}` → `博士`、其余 `{@nickname}` → `博士`。
  两条替换顺序不能反（先处理带 `Dr.` 的，否则会留下「Dr.博士」）。原始数据共 181 条含该占位符。

`WhichWayPackManager`（`src/packs/index.ts`）用 `import.meta.glob("./character/*mrfz.{ts,js}")` 与 `import.meta.glob("./character/*mrfz/index.{ts,js}")`（`card/` 同构）在**构建期**确定模块清单：新增干员/卡牌仍然是「丢文件即可」，无需改任何代码，但必须重新 `build`。这些模块在 `packs/index.ts` 被 import 时（即 `packs(新)` 阶段）全部求值，并被 rollup 合并进**单个 chunk**（`chunks/packs-*.js`），因此启动期不再有 267 次模块请求。

> ⚠️ 性能红线：干员/卡牌模块的**顶层只允许调用 packHooks 的注册函数（`character()` / `skill()` / `translate()` / `characterTitle()` / `characterIntro()` / `card()` 等）做缓冲**，不得调用其它有副作用的 API、也不要读 `window.whichWaySave` 里由武将包填充的内容（如 `allCharacters`）——它们在 `register()` 之前就可能被执行。落库统一由 `onBeforeInit`（`pendingRun` 刷新）完成。

`character()` 注册的角色会自动：补全立绘路径（`illu:character/{name}`，png 优先、无 png 用 jpg，由 `whichWayFile.initCharacterPortraitIndex()` 启动期扫目录建索引）、初始化 `char.whichWay` 配置、按 `pack` 字段放入对应星级包、登记进 `allCharacters`、绑定明日方舟数据（阵营/语音/tag）、处理势力与设计者，并按 `mixedBackground` 规则补全混合背景开关（见下文「立绘混合背景」）。

### 旧式（src/character/packs/）

- 文件位置：`src/character/packs/{epic|legend|especial|plot|special|rare|mediocre|normal}/{包名}SJZX.js`
- 文件 `export default { character: {...}, skill: {...}, translate: {...} }`，由 `WhichWayCharacterPack` 扫描加载后 `game.import("character", ...)`。

### 星级包（SJZX）

| 包名 | 星级/类型 |
| --- | --- |
| `legendSJZX` | 6星 |
| `epicSJZX` | 5星 |
| `rareSJZX` | 4星 |
| `normalSJZX` | 3星 |
| `especialSJZX` | 2星 |
| `mediocreSJZX` | 1星 |
| `plotSJZX` | 剧情干员 |
| `specialSJZX` | 特殊干员（默认） |

## 命名约定（本扩展特有）

- 干员 id：`{拼音/英文}mrfz` 结尾，如 `beiluoneimrfz`、`keluxiermrfz`、`wangmrfz`。
- 技能 id：`{拼音}mrfz` 结尾，如 `huozhimrfz`、`qingsuanmrfz`；子技能按引擎规则 `技能名_子技能名`。
- 势力 id：`{拼音}mrfz` 结尾（`src/packs/base/groups.js` 的 `groupData`），如 `suimrfz`（岁）、`luomrfz`（罗德岛）；可通过配置"统一势力"把所有干员并入 `sjzx_group`（泰拉）。`groupData` 的每一项还要写 `reallyGroup`（该势力在明日方舟里的真实势力 id，用于映射阵营）与 `logo`（图标名，取 `image/camplogo/arknight/<logo>.png`，**默认就是真实势力名**）；`CharacterCard` 取势力图标时默认用这里的配置，`getGroupData(group, reallyGroup)` 负责查表（"统一势力"下 group 已变成 `sjzx_group`，靠 reallyGroup 兜底）。还可写 `filter`（图标是否反色，对应 `.arknightCamp` 的 `filter: invert(1)`）：配了就按它，不配才沿用原流程（明日方舟图标反色、`noname/name_*.png` 不反色）。
- 卡牌 id：`{拼音}mrfz` 或 `{拼音}mrfzCard` 结尾，图片放 `image/card/`。
- 干员立绘：`image/illustration/character/{干员id}.png`（同 id 有 jpg 时 png 优先）；皮肤图片在 `image/illustration/skin/{干员id}/`。旧目录 `image/character`、`image/skin` 里的文件保留但不再被代码索引。⚠️ 引擎的 `get.skinPath()` 是按 `char.img` 的**上上级目录**推导皮肤目录的（`apps/core/noname/get/index.js` 的 `…/skin/{name}/`），所以立绘路径一挪，引擎侧的皮肤查找会跟着走。

## 路径 scheme（src/file.js）

`whichWayFile.compilePath()` 支持扩展内路径前缀，写代码时优先使用：

- `src:` → 扩展根 `src/`
- `img:` → `image/`
- `illu:` → `image/illustration/`（干员立绘 `illu:character/{id}.png|jpg`，取图统一走 `whichWayFile.getCharacterPortraitPath(id)`）
- `skin:` → `image/illustration/skin/`
- `bg:` → `image/background/`、`dec:` → `image/decoration/`
- `json:` → `json/`（明日方舟数据 `json:arknight/`）
- `audio:` → `audio/`、`video:` → `vedio/`
- `css:` → `css/`、`ui:` → `image/ui/`
- `dyc:` → `dynamicSkin/illust/`、`mod:` → `image/modules/`

## 明日方舟数据（src/arknight/）

- 原始数据存放于 `json/arknight/`（`character_table.json` ≈7.5MB、`charword_table.json` ≈8.1MB、`handbook_team_table.json`、`char_patch_table.json`），启动时若缺失或扩展版本变化会从 PRTS（`https://torappu.prts.wiki/gamedata/latest/excel/`）自动下载更新。
- **一键更新（打包/离线用）**：`scripts/tools/update-arknight-data.bat`（与 `updateArknigtData()` 同一清单与地址）—— 下到 `%TEMP%` → node 校验（JSON 合法性 + 扩展实际读取的字段）→ 与已装数据比对 → **全部通过才写入** `json/arknight/`（校验/下载失败不动仓库），随后同步到已构建的扩展并删掉 `json/cache/arknight.json` 让精简缓存重建。选项：`--check`（只下载比对不写）、`--source-only`（跳过产物同步）、`--url <base>`（换镜像）、`--no-pause`。两个坑：curl 必须带 `--ssl-no-revoke`（本机 schannel 吊销检查会报 `CRYPT_E_REVOCATION_OFFLINE`）；bat 里内联的 node 脚本**不能出现 `!`**（delayed expansion 会把它吞掉）**与 `&`**（cmd 会当作命令分隔符拆行）。
- **精简缓存（性能红线）**：全量数据共约 16MB，启动期读盘 + `JSON.parse` 会长时间占住主线程（实测约 650ms 的同步块）。因此 `loadArknightData()` 改为两级：
  - **快路径**：读 `json/cache/arknight.json`（实测约 **153KB**），完全不触碰 `json/arknight/` 全量文件；
  - **慢路径**（首次启动 / 扩展版本变化 / `slimCacheSchema` 变化 / 本次下载过数据）：读全量 → 按 `slimArknightData()` 白名单裁剪 → 写回缓存。
  - ⚠️ **新增对这三张表的字段读取时，必须三处同步**：`slimArknightData()` 白名单、`typings/arknight.d.ts` 的 `*Slim` 类型、`WhichWayArknight.slimCacheSchema`（+1 让老缓存失效）。只改读取代码会导致精简缓存静默缺字段。
  - `handbook_team_table` 零运行时引用，既在 `loadSkipFiles` 里跳过读取，也不进精简缓存。
- `whichWayArknight` 提供：干员 id 映射（驶舰之向 ↔ 明日方舟）、阵营查询、语音语言查询、干员 tag 查询等。
- `char.whichWay`（{@link WhichWayCharConfig}）的**每个字段都可由武将包自定义**：`supportingEquipment` / `designer` / `reallyGroup` / `charId` / `linkage` / `mixedBackground` / `dieAudio` / `arknight.*`。声明过的一律保留（含显式 `false`、空数组），只补 `undefined` 的字段 —— 角色自身字段由 `initCharConfig`（`src/packs/base/extCharConfig.ts`）规整，明日方舟数据由 `initCharArknight`（`src/arknight/index.ts`）补全；`supportingEquipment` / `linkage` 缺省时分别按 tag「支援机器」与配音语言里的 `LINKAGE` 推导；`mixedBackground` 缺省时按是否为明日方舟官方干员推导。
- 每个干员注册后自动绑定 `char.whichWay.arknight`（`charId` / `camp` / `avaiableLangs` / `tags`）。

### 立绘混合背景（`mixedBackground`）

- 两层背景（`src/skin/avatarBackground.ts`：外层扩展默认背板 + 内层装着完整原图/皮肤的裁切画布）**不再写死只对明日方舟官方干员生效**，而是由角色属性 `mixedBackground` 决定。
- 声明位置：角色顶层 `character("id", { ..., mixedBackground: true | false })`；`char.whichWay.mixedBackground` 是兼容别名（顶层优先）。两者都会被规整到顶层 `char.mixedBackground` 与 `char.whichWay.mixedBackground`。
- 默认值：所有角色默认 `false`。**明日方舟官方角色**在注册阶段 `initCharArknight` 里若发现没有显式声明这个 key，会自动补 `mixedBackground: true`；显式写 `false` 可关闭；非官方角色显式写 `true` 可启用。
- 运行时统一判据：`isMixedBackgroundEnabled(name)`（`src/skin/mixedBackground.ts`，`avatarBackground.ts` 也重新导出）。以下所有入口共用它，**不要再直接用 `whichWayArknight.isArknght` 判断是否绘制/调位**：
  - 原型级 `setBackground` / `qhly_origin_setBackground` / `setBackgroundImage` 的接管门控；
  - `ui.create.buttonPresets.character` 的绘制钩子；
  - `resolvePortraitKey`（`src/skin/portraitPos.ts`）—— 从立绘/皮肤 url 反解「武将id + 皮肤名」时也只认开启混合背景的武将，因此 `pos.json` 与拖拽对自定义角色同样生效；
  - 场上「皮肤拖拽」（`src/skin/portraitDrag.ts`，节点上有两层背景即 `hasPortraitLayers` 才可拖）与设置页「皮肤位置调整」开发面板（`src/configUI/component/portraitPosSetting.vue` 的候选列表按该判据过滤，不再只列官方干员）。

## 语音 / 皮肤 / 模组

- 语音（`src/audio/`）：优先使用本地 `audio/` 资源；也可在线从 PRTS 播放（`whichWayWebPlay`），支持多语言（默认 CN_MANDARIN、JP 可选），可"一键下载缺失配音"。
- ⛔ **不要移除 `game.playAudio` 的 onError 熔断钩子**（`src/audio/index.ts` 的 `override()` 末尾）：引擎 `game.tryAudio` 里 `refresh` 只由 `onCanPlay` 置真且**永不复位**，一旦某条音频成功加载过，之后**任何一次** `onError` 都会让它把候选列表重新填满再随机播一条 ⇒ 「一句配音播完又随机播另一句、永不停止」，且**候选只剩一条也会循环**（单条反复失败同样成立）。唯一出口就是 `game.playAudio` 的 `onError`，所以扩展在那里把错误回调换成 `wrapSkillAudioError`（默认 0 次重试：失败即静默并打印一次详情）。`skillAudioErrorRetry` 保留为可调常量，改 1 即"失败后允许重试一次"。
- 该熔断只作用于**扩展自己的语音**：`isOwnAudioPath()` 会归一化 `ext:WhichWay/…`、`extension/WhichWay/…`、`../extension/WhichWay/…` 与带资源前缀的形态后再判定；背景乐、本体音效、其它扩展的音频一律透传。**该钩子必须是同步函数**（`appendHook` 的同步包装层用 `beforeResult === false` / 数组替换参数，async 会让两种语义同时失效）。
- 交回引擎的本地候选由 `filterExistingAudio()` 收成**一条**（优先挑磁盘存在项），阵亡语音的 `char.dieAudios` 必须写成 `ext:WhichWay/audio/{语言}/die/{干员}.mp3` 形态——`game.playAudio` 只认 `blob:/data:/ext:/db:`，其它写法会被前置 `audio/` 导致必然 404。
- 皮肤（`src/skin/`）：静态皮肤存 `image/illustration/skin/`，动态皮肤走 `dynamicSkin/` + spine（`lib/spine-player.js`）；两层混合背景由角色属性 `mixedBackground` 开关（见「立绘混合背景」）；有皮肤冲突检测与皮肤数据自动更新（磁盘扫描缓存到 `json/cache/skin.json`，按扩展版本号失效——立绘/皮肤目录迁移不会自动让旧缓存重建，需要重扫磁盘时删除该文件）。
- 干员模组（`src/modules/`）：数据在 `src/modules/data.js`，对应 `image/modules/` 下的证章图片。

## 技能 / 卡牌语法

遵循仓库根 `docs/` 与根 `AGENTS.md` 的规范：

- **技能**：标准 `lib.skill` 对象（`trigger` / `filter` / `cost` / `content` / `subSkill` / `mod` / `ai` 等），推荐 `async content(event, trigger, player)` 写法（Async Content），避免旧式 `"step 0"` 写法。
- **事件方法**：推荐对象参数写法，如 `player.damage({ source, num, nature })`、`player.draw(2)` 等（见 `docs/player-event-object-parameters.md`）。
- **卡牌**：`src/card/index.js` 使用 `game.import("card", function (lib, game, ui, get, ai, _status) {...})` 定义卡牌包，`card` 字段为 `{ id: { image, type, enable, content, ai } }`。
- 常用全局对象从 `"noname"` 导入：`import { lib, game, ui, get, ai, _status } from "noname";`。
- 本扩展特有工具：`whichWayUtil`（配置/颜色/音频等）、`whichWayTips`（卡牌提示）、`whichWayToast`（提示框）、`whichWayFile`（文件与路径）。
- ⚠️ **写 `trigger` 时先弄清 `filter` / `content` 收到的到底是哪个事件**。以 `global: "phaseOver"` 为例：它在 `content.phaseLoop`（`apps/core/noname/library/element/content.ts`）里由 `await event.trigger("phaseOver")` 发出，链路是 `phaseLoop -> arrangeTrigger -> trigger`，所以技能的 `filter(event, ...)` / `content(event, trigger, ...)` 拿到的**就是那个 `phaseLoop` 事件**：`.player` 正是刚结束回合的角色（`event.player = findNext(event.player)` 在这次触发被 await 完之后才执行；`lib.filter.filterTrigger` 亦以它作首参调用 `info.filter`）。**不要**用本扩展的 `event.getChildren("phase").player` 取这个角色：`getChildren`（`src/nonameEx/library/element/gameEvent.js`）只沿 `childEvents` 往**下**找且从自身开始，而每回合的 `phase` 事件是 `phaseLoop` 的子事件、还会随回合不断累积 ⇒ 永远返回**第一回合**的那个 `phase`（`spsikadimrfz` 的 `newqianximrfz` 曾因此完全不触发）。`getChildren` 只适合 `dying -> recover` 这类**确实的父子事件**；取"触发上下文"用 `event.player` / `event.getParent("事件名")`（如 `getParent("phaseLoop")`）。

### 假牌选牌（`player.chooseFakeCard`）

需要「让玩家从一组给定的牌里挑选，而这些牌并不真的属于玩家」时用它（例：神赐、从牌堆顶的若干牌中选一张）。它把传入的每张牌复制成**假牌**直接置入玩家手牌，不触发任何获得事件：

```js
const cards = player.getCards("h"); // 也可以是 VCard 数组、牌堆顶的牌等
const result = await player
	.chooseFakeCard({ cards, selectCard: 1, prompt: "请选择一张手牌" })
	.forResult();
// result.cards 是玩家选中的**假牌**（与本体 result 语义一致，选完即被删除）
// result.links 才是它们对应的原牌（Card / VCard）；未选择时 result.bool 为 false
```

- 实现位置：`src/nonameEx/library/element/player.js`（`PlayerExt.chooseFakeCard` 事件工厂）+ `src/nonameEx/library/element/content.js`（`ContentExt.chooseFakeCard` 单段 content + 私有折叠助手 `foldRealHand`），类型声明见 `typings/noname/Player.d.ts`（`ChooseFakeCardParams` / `ChooseFakeCardResult` 两个全局类型别名同在该文件）。
- **只收一个参数对象，字段与本体 `chooseCard` 的 `EventChooseCardParams` 一致，另外多一个必填的 `cards`**：`selectCard` / `filterCard` / `ai` / `forced` / `prompt` / `prompt2` / `promptx` / `complexCard` / `complexSelect` / `allowChooseAll` / `filterOk` / `hsskill` / `glow_result` / `tagName` 等。`position` 会被忽略（内部固定 `"s"`，即假牌所在的特殊区）；`tagName` 是假牌 gaintag 的显示名（临时写进 `lib.translate`，选完还原，默认取事件名，常传技能名，这样牌面上显示技能的中文名）。参数对象会被 `Object.assign` 到事件上，因此仍可链式 `.set(...)` 覆盖或追加。
- 选择期间真实手牌被折叠成只露左边缘的重叠条，假牌按正常间距平铺；「悬停 / 点选展开被折叠的牌」由引擎原生的 `ui.getSpreadOffset` 提供，**不要自己实现展开**，也不要改 `lib.config.spread_card`。
- ⛔ **临时牌必须用 `directgains`（带 gaintag）而不是 `directgain`**：前者给牌加 `glows`、归入「特殊区」（配合 `position: "s"`），因此 `countCards("h")` / 手牌上限 / 弃牌结算都看不到假牌；`directgain` 会把临时牌算成真手牌，污染手牌数与弃牌逻辑。
- ⛔ **不要把真牌挪出 `node.handcards1/2`**：`getCards("h"/"s")` 直接读这两个容器的子节点，挪出去会让游戏逻辑看不到手牌。折叠只允许「在两个容器之间移动真牌 + 调整 `#handcards1` 的宽度」，两个容器同属 `node.handcards1/2`，因此移动不影响逻辑。
- 折叠是**借引擎自己的折叠能力**：把真牌集中到 `handcards1` 并收窄该容器，`ui.updatehl` 会按 `offset = min(112, (容器宽度 - 128) / (张数 - 1))` 自动压出重叠条（`offset < 32` 会被夹到 32 并加 `scrollh`，所以目标取略大于 32）。期间只临时置位 `lib.config.fold_card`（运行期值，**绝不 `game.saveConfig` 写回配置**），并在 `finally` 中复原容器宽度、配置与每张真牌的原容器。
- 已知降级：`single-handcard` 布局（`mobile` / `long` / `long2` / `nova`）下 `#handcards2` 被隐藏，且 `directgains` 也会把假牌放进 `handcards1`，无法做到「只折真牌」，此时降级为整行折叠。
- `createFakeCards` 用源牌的 `cardid` 作为 `_cardid`，而 `deleteFakeCards` 只清理 `_cardid` 为真的假牌；VCard 可能没有 `cardid`，因此 content 里会对缺失者补一个合成 id，否则假牌会残留在手牌里。

### 角色+选项同屏选择（`player.chooseTargetControl`）

需要"选一名角色，同时选一项"时用它（`chooseTarget` + `chooseControl` 的结合）：

```js
const result = await player
	.chooseTargetControl({
		filterTarget: (card, player, target) => target != player,
		selectTarget: 1,
		prompt: "选择一名角色，再选择一项",
		//controls 也可写成函数，选项区会随已选目标动态重绘
		controls: targets => (targets[0]?.countCards("h") > 0 ? ["弃置其一张牌", "令其摸一张牌"] : ["令其摸一张牌"]),
	})
	.forResult();
if (result.bool) {
	// result.targets[0] 为选中的角色，result.control 为选中的选项，result.index 为其下标
}
```

- 实现位置：`src/nonameEx/library/element/player.js`（`PlayerExt.chooseTargetControl` 事件工厂）+ `src/nonameEx/library/element/content.js`（`ContentExt.chooseTargetControl` 单段 content），类型声明见 `typings/noname/Player.d.ts`（`ChooseTargetControlParams` / `ChooseTargetControlResult`）。
- 参数为**单一对象**：`filterTarget` / `selectTarget` / `filterOk` / `ai` / `forced` / `hsskill`（与本体 `chooseTarget` 一致）+ 选项相关的 `controls`（可为 `(targets) => string[]`）/ `choiceList` / `controlAi` + `prompt` / `prompt2`。
- 结果：`bool`（**同时**选中目标与选项才为 true）、`targets`、`control`、`index`、`confirm`。**目标已选但未选选项（或取消）时 `targets` 仍会保留**，用于区分"完全没选人"与"选了人没选项"；目标本身未选/取消时 `targets` 为空数组；`"cancel2"` 视为取消。
- ⛔ **不要复用 `ui.click.dialogcontrol` 处理选项条目**：它（`apps/core/noname/ui/click/index.js`）会直接写 `_status.event.result` 并无条件 `game.resume()`，会把暂停中的目标选择提前结束、结果还缺 `bool/targets`。本实现用自建 click 处理器：只记录选项、刷新选中态，绝不写 result / 不 resume。
- 同屏与联动原理：把自建对话框作为 `dialog` 交给引擎的 `chooseTarget` 托管（引擎工厂会据此把 `prompt` 置 false，跳过自建提示与 promptbar，但仍负责 AI / 在线 / 多端、`selectTarget` 范围门控与收尾关框）；选项区随目标刷新则挂在**子事件**的 `custom.add.target` 上（引擎在每次目标点选 / `game.check()` 后都会调用它）。取消时 `game.uncheck()` 会清空 `ui.selected.targets`，所以刷新回调里要**留档已选目标**，否则拿不到"选了谁"。
- 已知限制：在线（多端）场景下选项区只在主机侧渲染，客机端暂不支持选项选择（与本体 `chooseCardTarget` 的差异）；`controls` 为空时视为"没有可选项"，`bool` 恒为 false。

## 类型系统（typings/）

- `typings/` 下提供全局类型声明：`WhichWayCharacter`（**声明态**：武将包里写的角色数据，`whichWay` / `pack` / `designer` / `mixedBackground` 均可缺省）/ `WhichWayCharacterInitialized`（`initCharConfig()` 之后的初始化态，`whichWay` / `pack` 必定存在）/ `WhichWayCharConfig`（`char.whichWay`，声明时每个字段都可自定义；含 `mixedBackground` 兼容别名）/ `ExtendedSkill` / `WhichWay`（window）/ `whichWayConfig` / 钩子注册类型 / `ChooseFakeCardParams`·`ChooseFakeCardResult`（`player.chooseFakeCard()`）/ `ChooseTargetControlParams`·`ChooseTargetControlResult`（`player.chooseTargetControl()`）等，编写 TS 时可直接使用。
- `typings/noname/` 下是对 noname 本体接口的模块增强，与 `src/nonameEx/` 的目录一一对应：`Game.d.ts`（对应 `nonameEx/game/`）、`Get.d.ts`（对应 `nonameEx/get/`）、`Card.d.ts` / `Player.d.ts` / `GameEvent.d.ts`（对应 `nonameEx/library/element/`）。`nonameEx/library/element/content.js` 里的 content 函数**不需要**声明：本体的 `lib.element.content` 本身就是 `Record<string, ContentFuncByAll | ContentFuncsByAll>`，任何键都能通过。
- ⚠️ 给 `nonameEx/` 下的类新增方法后，记得在对应的 `typings/noname/*.d.ts` 里补声明，否则调用处只能拿到 `any`（`content.js` 除外，见上一条）。`typings/extNonameClass/` 是早期的同类模块增强目录（如 `Character.whichWay`），新声明请统一放 `typings/noname/`。
- ⚠️ **凡是为无名杀类（Player / Card / GameEvent / Game / Get / 内置原型等）新增的扩展函数，都必须在 `typings/noname/` 下对应文件里写类型声明并配 JSDoc 注释**：`player.js` → `Player.d.ts`、`card.js` → `Card.d.ts`、`gameEvent.js` → `GameEvent.d.ts`、`game/index.js` → `Game.d.ts`、`get/index.js` → `Get.d.ts`、`jsExt/ArrayExt.js`·`jsExt/HTMLDivElementExt.js` → `typings/js.d.ts`。注释要写清"做什么、参数含义、返回值形态、注意事项/已知限制"，参数与结果复杂时提供 `@example` 与独立类型别名（如 `ChooseTargetControlParams` / `ChooseTargetControlResult`）。新增后可用"源码方法名 vs typings 文件名"逐条对账命令自查漏项。
- ⚠️ 在 `ui.control`（`#control`）里放自定义按钮（`ui.create.control(...)`）时：条目点击走 `ui.click.control`，它会**直接写 `_status.event.result` 并无条件 `game.resume()`** —— 想把点击当"记录选择"用，必须把处理函数作为最后一个参数传给 `ui.create.control([...items, fn])`（引擎存进 `control.custom`，点击时以 `(link, node)` 调用并跳过默认逻辑）。另外 `Control#replace` 会保留该函数，可用于随选择动态重建条目。相关门控：`filterOk` 决定「确定」是否出现（`game/index.js`）、`event.fakeforce = true` 隐藏「取消」按钮（不影响 `forced` 对目标数下限的门控）。
- ⚠️ 自己给手牌写 `transform` 定位时（如 `chooseFakeCard` 的分组折叠）：引擎 `ui.updatehl`（`ui/index.js`）在 PC 端悬停时会把**悬停点之前的牌整体左移 `spreadLeft`、之后的整体右移 `spreadRight`**（`ui.getSpreadOffset`，受 `lib.config.spread_card` 控制）。所以**别用牌上的 `translateX` 反推引擎的折叠间距**（会被摊开偏移污染），也别让"不该跟着动的那一组"照抄牌上的 transform —— 否则鼠标一动它就会漂。要跟随悬停特效的组用牌上的 transform；不跟随的用基准位置（`下标 × 引擎间距`）。另：想禁止某张牌被点选，摘掉它的 `selectable` 即可（`ui.click.card` 见其缺失直接 return，比 `stopPropagation` 干净 —— 后者会掐掉引擎的拖拽/触摸收尾与 `_status.clicked` 复位）。
- 💬 **提示条（`src/tips/`）**：卡牌 / 角色上的 `.promptSJZX` 提示（原 `css/extension.css` 里那几条）已组件化为 `src/tips/promptSJZX.vue`，`.promptSJZX-Wrapper` 由组件渲染、样式是 scoped（优先级高于引擎的卡片样式，也不再依赖 `extension.css` 的加载顺序）。调用方**不要手写 DOM**：用 `whichWayTips.addPrompt(el, str, id?, del?, keepOnLeave?)` / `card.addPromptSJZX(str, id?)`，或 `src/tips/prompt.ts` 的 `addPromptTo(el, { id, text, type, keepOnLeave? })`（同一个宿主元素共用容器，删空自动销毁）。**卡牌提示默认「离手自动清除」**：牌离开手牌区（弃牌堆 / 装备区 / 判定区 / 牌堆 / 特殊区…）后自动清空，判定口径同引擎 `get.position` 的 `handcards`，且只在"曾经在手牌区"的牌上触发（刚生成、没进过手牌的副本不误清）；要保留传 `keepOnLeave: true`。要调外观请改那个组件，别在 `css/extension.css` 里重新定义 `.promptSJZX*`。
  - **新接口（推荐）**：手牌规则用 `handRule`（干员模块顶层从 `src/tips/rules.ts` 导入；运行期用 `whichWayTips.handRule`），框架按手牌差集自动重算，不需要写技能监听 `gainAfter`/`loseAfter`；手牌变化回调用 `whichWayTips.onHandChange`；选牌 / 选目标联动用 `whichWayTips.bindSelectionPrompt({ event | match, assign, playerText, targetText, extraTargets, cardText, plan, onEnd })`，支持「一张牌 → 多个角色」，每次 `game.check()` 后实时跟随、确认/取消/超时自动收尾。`onEnd` 入参是 `{...ctx, result}`，最终选择看 `result.cards` / `result.targets`（自动确认路径下 `ui.selected` 会先被清空）；`cardText` 对全部候选牌调用，不按 `filterCard` 过滤。**常驻 `match` 会话可以直接写在干员模块顶层**（`packs` 阶段注册）：建场时的 `whichWayTips.reset()` 只对常驻会话做 `finishEvent`（清提示、丢事件、保留会话），不会 `dispose`——销毁会让「模块顶层注册」的联动在整局里静默失效（`onArenaReady` 是开局建场才触发的，晚于 `packs` 阶段）。排查时看 `window.whichWayTipsStats.selection`：`registered` 是会话总数（空闲常驻会话也算），`sessions` 只算正在跟随事件的会话。
  - **容器复用**：`remove()` 删空后延迟一帧才销毁，同一 tick 内「先 remove 再 add」不会再重建 Vue 实例；`upsert` 内容相同不会标脏。`window.whichWayTipsStats`（开发者模式）可看 `createApp`/`destroy` 计数。
- 📝 **更新公告（`src/updateLog/`）**：本版公告写在 `updateContentCurrent.js` 的 `md` 字段（Markdown，渲染器是自实现的 `markdown.js`，无第三方依赖）。`player` / `cards` 是引擎按钮组的数据源，**按 `add`（新增）/ `adjust`（调整）分组**（`{ add: [], adjust: [] }`；旧的数组写法仍兼容，一律视为「新增」），小标题由「类型 + 分组」自动生成（新增干员 / 调整干员 / 新增卡牌 / 调整卡牌）。正文里用指令块 `:::player adjust`（名称 + 分组，块内每行一个条目名）可把按钮组嵌到任意位置；不写指令则按老行为自动追加到末尾。**改公告只动 `updateContentCurrent.js`**；若要新增 Markdown 语法或指令，改 `markdown.js`，并在 `updateNotice.vue`（弹窗）与 `configUI/component/updateCurrent.vue`（设置界面「更新公告」页）两处都补样式与标题 —— 两处的 `v-html` 内容不带 scoped 属性，样式必须写成 `:deep(...)`。历史日志 `updateContent.txt` 是另一套解析（`configUI/component/updateLog.vue`），与公告互不影响。
- 代码中存在较多 `@ts-ignore` / `@ts-nocheck` 与 `any`，与根项目一致允许宽松类型。

## 代码风格

沿用根 `AGENTS.md` 的规范：Tab 缩进（4 tab stops）、单引号、行尾分号、LF 换行、print width 150、文件名 kebab-case / camelCase、Vue 组件 PascalCase、类 PascalCase、函数变量 camelCase。JS 与 TS 混用，import 统一带 `.js`/`.ts` 扩展名，`@/` 别名指向 `apps/core/noname`。

## 常见任务

### 新增一名干员（新式流程）

1. 在 `src/packs/character/` 新建 `{拼音}mrfz/` 目录与 `index.ts`。
2. 用 `character()` 注册基础属性（hp/group/pack/skills/sex），`pack` 决定星级。
3. 用 `skill()` 注册技能（lib.skill 标准对象），用 `translate()` 注册角色名/技能名与 `_info` 描述。
4. 用 `characterTitle()` / `characterIntro()` 补称号与介绍。
5. 在 `image/illustration/character/` 放立绘 `{id}.png`（有 png 就用 png，否则用同名 `.jpg`）；语音放 `audio/` 或依赖在线播放。
6. 若需要：在 `src/character/groups.js` 补势力、`src/character/characterDesigner.js` 补设计者、`src/modules/data.js` 补模组、`image/illustration/skin/{id}/` 补皮肤。
7. 构建并验证：`pnpm -F ./packages/extension/WhichWay build`。

### 检查是否成功导入

扩展导入依赖 `info.json` 中的 `name: "WhichWay"`。若导入失败，先检查扩展目录名是否为 `WhichWay`（提示见 info.json 的 intro）。
