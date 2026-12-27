# src/achievement —— 「光荣之路」成就系统

从旧版 `驶舰之向 v0.6.4.1` 恢复的成就系统。旧版把这块拆在 5 个文件里
（`achievement.js` 数据+触发技能、`content.js` 结算判定、`precontent.js` 存档位、
`whitherHelm/index.js` 弹窗与列表、`ui/configUI.js` 设置界面），这里按职责重新拆分。

## 文件

| 文件 | 职责 |
| --- | --- |
| `registry.ts` | **成就注册表**：`addAchievement()` 的实现、排序（隐藏优先，其次 `order`）、提交（`onBeforeInit`）、技能挂载/卸载 |
| `runtime.ts` | 成就 skill / check 共享的运行时状态与纯函数（`recording`/`isLocalPlayer`/`damageStat`/主公记录） |
| `helpers.ts` | 聚合导出，供干员模块与 `packs/base/achievement.ts` 的成就定义一行 import |
| `data.ts` | 外观：`getAchievement` / `listAllAchievements` / `listAllAchievementIds` 与素材路径解析 |
| `storage.ts` | 存档（`extension_WhichWay_achievements`）与开关（`whichWayAchievementEnabled`），对象引用原地改写 |
| `skills.ts` | 按「成就是否启动（开启且非联机）」同步挂载/卸载成就技能（`mountAchievementSkills` / `unmountAchievementSkills`） |
| `settlement.ts` | `game.over` 覆写：先调原函数，再遍历各成就自带的 `check(result)`；提供胜场统计/阵营/存活辅助 |
| `unlock.ts` | 解锁入口 + 弹窗串行队列 + 按需加载 Vue 组件（挂 `document.documentElement`） |
| `AchievementUnlock.vue` | 解锁提示条（Vue3）：画面右上角、贴右边缘，按 `game.documentZoom` 还原旧版 `top: 100px` 位置；左徽章 + 右侧灰字「获得蚀刻章：」/成就名 |
| `AchievementCard.vue` | 成就展示卡：设置页「成就」页签与干员卡「简介」的「光荣之路」共用（已解锁正常显示，未解锁 locked 占位，隐藏成就不剧透） |
| `index.ts` | 入口：被 import 时通过 `onConfig` / `onPrecontent` / `onContent` 完成注册 |

设置界面里的「成就」页签是 `src/configUI/component/AchievementPanel.vue`，
在 `src/configUI/main.vue` 的 `panels` 数组里注册。

干员卡「简介」面板（`src/characterCard/panels/ResumePanel.vue`）在干员档案之后追加「光荣之路」区块：
按 `relation === 干员 id` 列出该干员的关联成就（顺序沿用注册表）；没有关联成就的干员不显示该区块。
卡片本身复用 `AchievementCard.vue`，所以未解锁/隐藏的展示规则与设置页完全一致。

## 成就注册（addAchievement）

成就数据不再集中在 `data.ts`，而是由各干员模块（`src/packs/character/<干员>.ts`，仅限
有关联干员的成就）与 `src/packs/base/achievement.ts`（无关联干员的胜场类，对象存储
key=id、value=其余字段，加载时 value 缺 id 用 key 回填）在**模块顶层**调用
`addAchievement(obj)` 声明；`hooks.ts` re-export 了该函数。`WhichWayCharacterPack.init()`
会在 `packs` 阶段批量注册 `packs/base/achievement.ts` 里的对象。

```ts
addAchievement({
  id: "某成就id",
  name: "展示名",
  name2?: string,            // 缺省 = id
  image?: string,            // 缺省 = ext:WhichWay/image/gloryroad/<id>.png
  condition?: string,        // 纯说明文案
  intro?: string | string[],
  hidden?: boolean,
  relation?: string,         // 关联干员 id
  char?: boolean,            // 缺省：有 relation → true，否则 false
  order?: number,            // 排序；缺省排在显式 order 之后
  skill?: Skill,             // 可选；注册时自动补 5 个缺省标签
  check?: (result: any) => boolean, // 结算判定，game.over 后统一执行
});
```

- **技能 id**：统一 `_WhichWayAchSkill_<成就id>`。
- **五个标签**：`Ach_mrfz` / `forced` / `charlotte` / `lastDo` / `popup:false`，只在缺省时补（不覆盖显式值）。
- **重复注册**：同一成就 id 重复（或提交后再次调用）直接抛错。
- **排序**：隐藏成就恒在前（隐藏之间按 order），其余按 order 升序；order 缺省排在最后。
- **不启动不加载**：成就模式关闭或联机（`_status.connectMode`）时，不把成就技能写进
  `lib.skill`、也不 `game.addGlobalSkill`；注册表与展示数据照常加载（列表仍显示 22 条）。
  每局 `onContent` 按当前开关+联机状态同步挂载或卸载（幂等）。

## 两个必须知道的坑

1. **全局技能必须显式注册**：引擎只有在 `lib.skill.global`（`game.addGlobalSkill`）里的技能
   才会参与 global 时机评估。旧版只做了 `Object.assign(lib.skill, ACHIEVEMENTS)`，所以
   17 条触发型成就当年**一次都不可能解锁**。现在由 `mountAchievementSkills()` 逐条落库并 `addGlobalSkill`。
2. **`game.over` 只包一层**：`installAchievementSettlement()` 用 `installed` 标志保证幂等，
   先调原函数（本局战绩要先进 `lib.config.gameRecord`，第 100 胜才能当场解锁）再判定。

## 与旧版的差异（都是有意的）

- 存档换新键，**不迁移**旧 `AchList_mrfz`（旧键仅旧版本使用）。
- 修掉旧版 bug：全局技能未注册、`isSubset` 缺失、`AchData_tmp` 跨局不清、
  独奏曲索引 `game.dead` 越界且判定反了、徽章/独奏曲用身份字面量找队友（主公永远找不到队友）、
  隐藏成就 tooltip/搜索剧透、功迈前朝的 `changeSkillsAfter` 根本不会触发。
- 阈值按**展示文案**对齐：火山取「至少 5 点」（旧代码是 `>=6`）、
  百谷长青/灯火微明等沿用旧口径（详见各成就 skill 注释）。
- 成就数据按关联干员迁到对应 `packs/character/*.ts`，无关联的胜场类放 `packs/base/achievement.ts`；
  `skills.ts` 只保留按需挂载/卸载逻辑。
