/**
 * src/achievement/storage.ts —— 成就存档
 *
 * 用**全新**的存档键（extension_WhichWay_achievements），语义是
 * { [成就id]: true }；旧版的 AchList_mrfz 按需求不迁移。
 *
 * 引用稳定性：window.whichWaySave.skinConfig / audioConfig 那套约定同样适用于这里 ——
 * lib.config 里的那个对象只「原地改写」，绝不整体替换，否则别处（设置页、成就列表）
 * 拿到的旧引用会永远停在解锁前的快照上。
 */
import { whichWayUtil } from "../utill.js";
import { listAchievementIds } from "./registry.ts";

/** 存档键（落盘为 extension_WhichWay_achievements） */
export const ACHIEVEMENT_STORAGE_KEY = "achievements";

/** 成就总开关的配置项名（落盘为 extension_WhichWay_whichWayAchievementEnabled） */
export const ACHIEVEMENT_ENABLED_KEY = "whichWayAchievementEnabled";

/** 成就解锁表 */
export type AchievementState = Record<string, boolean>;

/** 模块内缓存的存档对象（与 lib.config 里的那个是同一个引用） */
let state: AchievementState | null = null;

/**
 * 成就系统是否开启。
 *
 * 配置项由引擎在首次导入扩展时写入默认值（init: true）；在它写入之前也要能读，
 * 所以「没写过」按默认开启处理。
 */
export function isAchievementEnabled(): boolean {
	const value = whichWayUtil.config(ACHIEVEMENT_ENABLED_KEY);
	if (value === undefined) return true;
	return value === true;
}

/**
 * 取成就存档对象（不存在时建好并落盘）。
 */
export function getAchievementState(): AchievementState {
	const stored = whichWayUtil.config(ACHIEVEMENT_STORAGE_KEY);
	if (stored && typeof stored === "object" && !Array.isArray(stored)) {
		//lib.config 里已有对象：直接沿用，保证引用稳定
		if (state !== stored) state = stored as AchievementState;
		return state as AchievementState;
	}
	if (!state) {
		state = {};
		whichWayUtil.saveConfig(ACHIEVEMENT_STORAGE_KEY, state);
	}
	return state;
}

/**
 * 补齐所有成就的存档位（旧版 precontent 里做的是同一件事）。
 *
 * 只补缺，不删已有键：删掉未知键会让「将来新增的成就」在旧版本里读一次就清零。
 */
export function ensureAchievementStorage(): AchievementState {
	const record = getAchievementState();
	let changed = false;
	for (const id of listAchievementIds()) {
		if (record[id] !== true && record[id] !== false) {
			record[id] = false;
			changed = true;
		}
	}
	if (changed) whichWayUtil.saveConfig(ACHIEVEMENT_STORAGE_KEY, record);
	return record;
}

/**
 * 某条成就是否已解锁。
 * @param id 成就 id
 */
export function isUnlocked(id: string): boolean {
	return getAchievementState()[id] === true;
}

/**
 * 解锁一条成就。
 *
 * 先写存档再弹窗：同一局里重复触发时，第二次会看到 isUnlocked 为真而直接跳过，
 * 不会把同一条成就重复塞进弹窗队列。
 * @param id 成就 id
 * @returns 本次是否真的从「未解锁」变成「已解锁」
 */
export function unlock(id: string): boolean {
	if (isUnlocked(id)) return false;
	const record = getAchievementState();
	record[id] = true;
	whichWayUtil.saveConfig(ACHIEVEMENT_STORAGE_KEY, record);
	return true;
}

/** 已解锁数量 */
export function unlockedCount(): number {
	const record = getAchievementState();
	return listAchievementIds().filter(id => record[id] === true).length;
}

/** 成就总数 */
export function totalCount(): number {
	return listAchievementIds().length;
}

/**
 * 清空全部成就（调试 / 重置用；不改配置项本身）。
 */
export function resetAchievements(): void {
	const record = getAchievementState();
	for (const id of Object.keys(record)) record[id] = false;
	whichWayUtil.saveConfig(ACHIEVEMENT_STORAGE_KEY, record);
}