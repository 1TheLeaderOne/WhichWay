/**
 * src/achievement/helpers.ts —— 成就数据（skill / check）共用的运行时辅助
 *
 * 迁移后成就定义写在各干员模块（packs/character/*）与 packs/base/achievement.ts，
 * 这些模块的 skill.filter / content 与 check 只需要从本文件拿辅助函数；
 * 本文件把所有依赖聚在一处，避免每个干员文件写一长串 import。
 */
export { recording, isLocalPlayer, inIdentityMode, eventTargets, damageStat } from "./runtime.ts";
export { isUnlocked } from "./storage.ts";
export { unlockAchievement } from "./unlock.ts";
export { noteZhuAtGameStart, getZhuAtGameStart, identityRecordCount, sameCampTeammates, isDead } from "./settlement.ts";
