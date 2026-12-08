# src/achievement —— 「光荣之路」成就系统

从旧版 `驶舰之向 v0.6.4.1` 恢复的成就系统。旧版把这块拆在 5 个文件里
（`achievement.js` 数据+触发技能、`content.js` 结算判定、`precontent.js` 存档位、
`whitherHelm/index.js` 弹窗与列表、`ui/configUI.js` 设置界面），这里按职责重新拆分。

## 文件

| 文件 | 职责 |
| --- | --- |
| `data.ts` | 22 条成就数据（含 3 条隐藏）+ 素材路径解析（`ext:WhichWay/image/gloryroad/...`） |
| `storage.ts` | 存档（`extension_WhichWay_achievements`）与开关（`whichWayAchievementEnabled`），对象引用原地改写 |
| `skills.ts` | 17 条触发技能（Async Content），带 `Ach_mrfz: true` |
| `settlement.ts` | `game.over` 覆写 + 6 条结算类成就 |
| `unlock.ts` | 解锁入口 + 弹窗串行队列 + 音效节流 |
| `AchievementUnlock.vue` | 解锁弹窗（Vue3，挂 `document.documentElement`） |
| `index.ts` | 入口：被 import 时通过 `onConfig` / `onPrecontent` / `onContent` 完成注册 |

设置界面里的「成就」页签是 `src/configUI/component/AchievementPanel.vue`，
在 `src/configUI/main.vue` 的 `panels` 数组里注册。

## 两个必须知道的坑

1. **全局技能必须显式注册**：引擎只有在 `lib.skill.global`（`game.addGlobalSkill`）里的技能
   才会参与 global 时机评估。旧版只做了 `Object.assign(lib.skill, ACHIEVEMENTS)`，所以
   17 条触发型成就当年**一次都不可能解锁**。`registerAchievementSkills()` 会逐条 `addGlobalSkill`。
2. **`game.over` 只包一层**：`installAchievementSettlement()` 用 `installed` 标志保证幂等，
   先调原函数（本局战绩要先进 `lib.config.gameRecord`，第 100 胜才能当场解锁）再判定。

## 与旧版的差异（都是有意的）

- 存档换新键，**不迁移**旧 `AchList_mrfz`（旧键仅旧版本使用）。
- 修掉旧版 bug：全局技能未注册、`isSubset` 缺失、`AchData_tmp` 跨局不清、
  独奏曲索引 `game.dead` 越界且判定反了、徽章/独奏曲用身份字面量找队友（主公永远找不到队友）、
  隐藏成就 tooltip/搜索剧透、功迈前朝的 `changeSkillsAfter` 根本不会触发。
- 阈值按**展示文案**对齐：火山取「至少 5 点」（旧代码是 `>=6`）、
  百谷长青/灯火微明等沿用旧口径（详见 `skills.ts` 注释）。
