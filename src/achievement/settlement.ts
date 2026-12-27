/**
 * src/achievement/settlement.ts —— 结算类成就的统一执行器
 *
 * 6 条结算类成就（win100 / lose120 / 无根之雨 / 徽章 / 独奏曲 / 总辖之愿）的判定条件
 * 已经随成就数据迁到各自的 check 字段（见 packs/base/achievement.ts 与对应干员文件）。
 * 这里只保留：
 * 1. game.over 覆写：先调原函数（让本局战绩先进 lib.config.gameRecord，第 100 胜才能当场解锁），
 *    再对当前已注册、且带 check 的成就逐个求值；一局只判一次；
 * 2. 供成就 check 复用的统计/存活/阵营辅助函数（identityRecordCount / sameCampTeammates / isDead 等）；
 * 3. 安装幂等（installed 标志）与跨局状态复位（转发 runtime.ts）。
 */
import { _status, game, lib } from "noname";
import { isAchievementEnabled, isUnlocked } from "./storage.ts";
import { unlockAchievement } from "./unlock.ts";
import { listAchievements } from "./registry.ts";
import {
	getZhuAtGameStart,
	hasSettledThisGame,
	markSettledThisGame,
	noteZhuAtGameStart,
	resetAchievementRuntimeState,
} from "./runtime.ts";

export { noteZhuAtGameStart };
export { getZhuAtGameStart };

/** game.over 是否已经被本模块包过 */
let installed = false;

/** 原始 game.over（排错用） */
let originalOver: any = null;

/** 每局开始时复位 */
export function resetSettlementState(): void {
	resetAchievementRuntimeState();
}

/** 名字沿用旧导出 */
export function resetSettlementRuntime(): void {
	resetSettlementState();
}

/** 身份 → 阵营：主公与忠臣同阵营（旧版直接比身份字面量，主公永远找不到队友） */
export function identityCamp(identity: string): string {
	switch (identity) {
		case "zhu":
		case "zhong":
		case "mingzhong":
			return "zhu";
		case "fan":
			return "fan";
		case "nei":
			return "nei";
		default:
			return identity ?? "unknown";
	}
}

/** 场上 + 阵亡的所有角色 */
export function allPlayers(): any[] {
	return [...(game.players ?? []), ...(game.dead ?? [])];
}

/** 同一阵营的其他角色 */
export function sameCampTeammates(me: any): any[] {
	const camp = identityCamp(me.identity);
	return allPlayers().filter(current => current !== me && identityCamp(current.identity) === camp);
}

/** 是否已阵亡 */
export function isDead(player: any): boolean {
	if (!player) return false;
	if (typeof player.isDead === "function") return player.isDead();
	return (game.dead ?? []).includes(player);
}

/**
 * 累计战绩：lib.config.gameRecord.identity.data[身份] = [胜场, 败场]。
 *
 * 与旧版 GameDataTotal 等价：只统计身份局；另外兼容 data[身份][子身份] = [胜, 负]
 * 这种二级结构（旧版给其它模式留的形态）。
 * @param kind "win" 或 "lose"
 */
export function identityRecordCount(kind: "win" | "lose"): number {
	const data = lib.config?.gameRecord?.identity?.data;
	if (!data || typeof data !== "object") return 0;
	const index = kind === "win" ? 0 : 1;
	let total = 0;
	for (const identity of Object.keys(data)) {
		const record = data[identity];
		if (Array.isArray(record)) {
			if (typeof record[index] === "number") total += record[index];
		} else if (record && typeof record === "object") {
			for (const sub of Object.keys(record)) {
				const nested = record[sub];
				if (Array.isArray(nested) && typeof nested[index] === "number") total += nested[index];
			}
		}
	}
	return total;
}

/**
 * 结算判定：逐个执行当前已注册成就的 check。
 * @param result game.over 的第一个参数（身份局单机是布尔值：true 胜 / false 负）
 */
function checkSettlement(result: any): void {
	if (hasSettledThisGame()) return;
	markSettledThisGame();
	if (!isAchievementEnabled() || _status.connectMode) return;
	if (lib.config.mode !== "identity") return;
	if (!game.me) return;
	for (const achievement of listAchievements()) {
		if (typeof achievement.check !== "function") continue;
		if (isUnlocked(achievement.id)) continue;
		try {
			if (achievement.check(result)) unlockAchievement(achievement.id);
		} catch (error) {
			console.error(`[WhichWay][成就] 结算判定出错：${achievement.id}`, error);
		}
	}
}

/**
 * 安装 game.over 覆写（幂等）。
 *
 * 必须先调原函数再判定，且把原函数的返回值原样返回（本体与其它扩展可能依赖返回值）。
 * @returns 本次是否新安装
 */
export function installAchievementSettlement(): boolean {
	if (installed) return true;
	if (typeof game.over !== "function") {
		console.warn("[WhichWay][成就] game.over 不可用，结算类成就不会判定");
		return false;
	}
	originalOver = game.over;
	const wrapped = function (this: any, ...args: any[]) {
		const returned = originalOver.apply(this, args);
		try {
			checkSettlement(args[0]);
		} catch (error) {
			console.error("[WhichWay][成就] 结算成就判定出错", error);
		}
		return returned;
	};
	(game as any).over = wrapped;
	installed = true;
	return true;
}
