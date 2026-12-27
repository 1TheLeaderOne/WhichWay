/**
 * src/achievement/index.ts —— 成就系统入口
 *
 * 旧版把成就拆在 achievement.js（数据 + 触发技能）、content.js（game.over 覆写）、
 * precontent.js（存档位初始化）与 whitherHelm/index.js（弹窗 + 列表）里。现版本收进
 * src/achievement/，按职责分文件：
 *
 * - data.ts       25→22 条成就数据（见文件头注释）+ 素材路径解析
 * - storage.ts    新存档键 extension_WhichWay_achievements
 * - skills.ts     触发技能（Async Content），并**真正**用 game.addGlobalSkill 挂成全局技能
 * - settlement.ts game.over 覆写（6 条结算类成就）
 * - unlock.ts     解锁入口 + 弹窗队列
 * - AchievementUnlock.vue  解锁弹窗（Vue3）
 *
 * 本文件的职责只是「被 import 时完成注册」：负责人只要在 src/init.js 的启动阶段里加一条
 *   import("./achievement/index.js")
 * 即可；也可显式调用 registerAchievements()（幂等）。
 */
import { onConfig, onContent, onPrecontent, onSetDev } from "../hooks/index.js";
import { getAchievement, listAllAchievementIds } from "./data.ts";
import { addAchievement } from "./registry.ts";
import {
	ACHIEVEMENT_ENABLED_KEY,
	ensureAchievementStorage,
	isAchievementEnabled,
	isUnlocked,
	resetAchievements,
	totalCount,
	unlock,
	unlockedCount,
} from "./storage.ts";
import { registerAchievementSkills } from "./skills.ts";
import { installAchievementSettlement, resetSettlementState } from "./settlement.ts";
import { unlockAchievement } from "./unlock.ts";

/** 是否已经注册过（重复 import / 显式调用都只会生效一次） */
let registered = false;

/**
 * 注册成就总开关。
 *
 * 不走 src/config/index.js 的 whichWayOriginConfig：那块是扩展主配置表，
 * 成就属于独立功能模块，用 onConfig 钩子自带默认值与说明，删掉整个目录也不会留残渣
 * （与 launchPad 的注册方式一致）。
 */
function registerAchievementConfig(): void {
	onConfig({
		name: "whichWayAchievement",
		priority: 797,
		obj: {
			name: ACHIEVEMENT_ENABLED_KEY,
			options: {
				name: "成就模式",
				intro: "开启后可获得成就；会覆写 game.over，出现兼容问题可关闭（关闭后不再记录新成就，已获得的成就保留）",
				init: true,
			},
		},
	});
}

/** 对外暴露的成就接口（开发者模式挂到 window.whichWayAchievement） */
export const whichWayAchievement = {
	/** 成就 id 列表（顺序同展示顺序；getter 以反映注册表提交后的顺序） */
	get ids() {
		return listAllAchievementIds();
	},
	/** 取成就数据 */
	get: getAchievement,
	/** 成就系统是否开启 */
	isEnabled: isAchievementEnabled,
	/** 某条成就是否已解锁 */
	isUnlocked,
	/** 解锁一条成就（写存档 + 弹窗） */
	unlock: unlockAchievement,
	/** 已解锁 / 总数 */
	unlockedCount,
	totalCount,
	/** 清空全部成就（调试用） */
	reset: resetAchievements,
	/** 注册入口（幂等） */
	register: registerAchievements,
	/** 注册一条成就（仅模块顶层声明式调用；提交后调用会抛错） */
	add: addAchievement,
};

/**
 * 注册成就系统。可安全重复调用。
 * @returns 本次是否首次注册
 */
export function registerAchievements(): boolean {
	if (registered) return false;
	registered = true;

	registerAchievementConfig();

	//存档位补齐：与旧版 precontent 同时机（扩展导入时，早于任何一局）
	onPrecontent({
		name: "whichWayAchievement_storage",
		fn: () => {
			ensureAchievementStorage();
		},
	});

	//每局开局：复位结算状态，并真正挂上技能与 game.over
	onContent({
		name: "whichWayAchievement_content",
		fn: () => {
			resetSettlementState();
			ensureAchievementStorage();
			// 按当前开关与联机状态同步：启动 → 挂载成就技能并安装结算覆写；未启动 → 卸载技能（不写入 lib.skill）
			if (!registerAchievementSkills()) return;
			installAchievementSettlement();
		},
	});

	onSetDev({
		name: "whichWayAchievement_setDev",
		fn: () => {
			(window as any).whichWayAchievement = whichWayAchievement;
		},
	});

	try {
		(window as any).whichWay?.register?.("achievement", whichWayAchievement);
	} catch (error) {
		console.warn("[WhichWay][成就] 注册到 window.whichWay 失败（不影响使用）", error);
	}

	return true;
}

//模块被 import 时即完成注册
registerAchievements();

export { getAchievement, listAllAchievements, listAllAchievementIds, LOCKED_IMAGE, UNLOCK_POPUP_IMAGE, UNLOCK_SOUND } from "./data.ts";
export { addAchievement } from "./registry.ts";
export { ACHIEVEMENT_STORAGE_KEY, ACHIEVEMENT_ENABLED_KEY, ensureAchievementStorage, isAchievementEnabled, isUnlocked, unlock, unlockedCount, totalCount, resetAchievements } from "./storage.ts";
export { registerAchievementSkills } from "./skills.ts";
export { installAchievementSettlement, resetSettlementState, noteZhuAtGameStart, identityRecordCount } from "./settlement.ts";
export { unlockAchievement } from "./unlock.ts";