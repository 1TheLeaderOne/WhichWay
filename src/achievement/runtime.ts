/**
 * src/achievement/runtime.ts —— 成就结算判定共享的运行时状态与小工具
 *
 * 单独成模块的原因：成就的 check / skill 被迁到 packs/character/* 与 packs/base/achievement.ts 后，
 * 仍需共享「本局是否已判过结算」「开局主公是谁」这两个跨技能状态，以及「当前是否在记录成就」。
 * 这里不依赖 registry.ts（避免循环依赖），也不 import Vue。
 */
import { _status, game, lib } from "noname";
import { isAchievementEnabled, isUnlocked } from "./storage.ts";

/** 本局是否已经判过结算（game.over 可能被调用多次，重复判定会重复弹窗） */
let settledThisGame = false;

/** 本局开局时的主公：判定「作为主公开局」用玩家对象而不是身份字面量，因为中途可能被【造王】换掉身份 */
let zhuAtGameStart: any = null;

/** 记录开局主公（由成就 skill 在 gameStart 时调用） */
export function noteZhuAtGameStart(player: any): void {
	zhuAtGameStart = player;
}

/** 读取本局开局主公 */
export function getZhuAtGameStart(): any {
	return zhuAtGameStart;
}

/** 每局开始时复位（settlement.ts 的 resetSettlementState 转发到这里） */
export function resetAchievementRuntimeState(): void {
	settledThisGame = false;
	zhuAtGameStart = null;
}

/** 本局是否已判过结算 */
export function hasSettledThisGame(): boolean {
	return settledThisGame;
}

/** 标记本局已判过结算 */
export function markSettledThisGame(): void {
	settledThisGame = true;
}

/** 是否在记录成就（关掉开关、联机局一律不记） */
export function recording(): boolean {
	return isAchievementEnabled() && !_status.connectMode;
}

/** 是否本地玩家本人：全局技能的 filter 会对每名角色各调一次 */
export function isLocalPlayer(player: any): boolean {
	return !!game.me && player === game.me;
}

/** 身份局限定 */
export function inIdentityMode(): boolean {
	return lib.config.mode === "identity";
}

/**
 * 某个成就的触发技能公共 filter 守卫：在记录成就、本地玩家、身份局、尚未解锁。
 * @param player 技能 filter 的 player
 * @param id 成就 id
 * @param requireIdentity 是否要求身份局（默认 true）
 */
export function canRecordAchievement(player: any, id: string, requireIdentity = true): boolean {
	if (!recording() || !isLocalPlayer(player)) return false;
	if (requireIdentity && !inIdentityMode()) return false;
	return !isUnlocked(id);
}

/** 取技能事件身上的目标（主动技事件上 targets 与 target 同时存在，兜底取 target） */
export function eventTargets(event: any): any[] {
	if (Array.isArray(event.targets) && event.targets.length) return event.targets;
	if (event.target) return [event.target];
	return [];
}

/**
 * 本回合造成的伤害总量。
 * getStat() 是「当前回合」那个 stat 分桶（每次回合开始对所有玩家 push 新桶），
 * 不是整局累计；配合 filter 里的 event.player === player 判定，正好是「一回合内」。
 */
export function damageStat(player: any): number {
	const stat = player.getStat ? player.getStat() : null;
	return typeof stat?.damage === "number" ? stat.damage : 0;
}
