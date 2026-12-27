/**
 * src/achievement/skills.ts —— 成就技能的引擎侧挂载 / 卸载
 *
 * 旧版把所有成就技能静态写在本文件、由 registerAchievementSkills() 无条件 Object.assign
 * 到 lib.skill 并 addGlobalSkill。现在成就技能随成就数据一起由 addAchievement 注册，
 * 本文件只负责按“成就是否启动”同步引擎侧状态：
 * - 启动（成就模式开启且非联机）：mountAchievementSkills() —— 写 lib.skill + game.addGlobalSkill；
 * - 未启动（关闭 / 联机）：unmountAchievementSkills() —— removeGlobalSkill + 删除 lib.skill 条目。
 * 这样关闭或联机时不会向引擎注册任何成就技能（无运行时触发评估开销）。
 */
import { mountAchievementSkills, unmountAchievementSkills, isAchievementRegistryCommitted, areAchievementSkillsMounted } from "./registry.ts";
import { isAchievementActive } from "./unlock.ts";

/**
 * 按当前开关与联机状态同步成就技能：
 * 开启且非联机 → 挂载；否则 → 卸载（幂等）。
 * @returns 本次动作后的挂载状态
 */
export function registerAchievementSkills(): boolean {
	if (!isAchievementRegistryCommitted()) return false;
	if (isAchievementActive()) {
		mountAchievementSkills();
		return true;
	}
	unmountAchievementSkills();
	return false;
}

/** 当前成就是否已启动（开关开启且非联机） */
export function isAchievementRuntimeActive(): boolean {
	return isAchievementActive();
}

/** 当前成就技能是否已挂载到引擎 */
export function isAchievementSkillsMounted(): boolean {
	return areAchievementSkillsMounted();
}
