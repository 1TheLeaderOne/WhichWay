/**
 * src/achievement/settlement.ts —— 结算类成就（game.over 覆写）
 *
 * 对应旧版 content.js 173-268 的「成就检测」段：6 条成就里
 * win100 / lose120 / 无根之雨 / 徽章 / 独奏曲 / 总辖之愿都是在游戏结束时判定的。
 *
 * 覆写约定（与旧版一致）：
 * 1. **先调用原函数再判定** —— 原 game.over 末尾会 game.addRecord(resultbool)，
 *    战绩要先把本局记进去，第 100 胜才能在本局结束时就解锁；
 * 2. 只包一层（installed 标志），避免重复进入 content 钩子时一层层套娃；
 * 3. 旧代码里的明显 bug 不照抄，见下面各条注释。
 */
import { _status, game, lib } from "noname";
import { isAchievementEnabled, isUnlocked } from "./storage.ts";
import { unlockAchievement } from "./unlock.ts";

/** 本局是否已经判过结算（game.over 可能被调用多次，重复判定会重复弹窗） */
let settledThisGame = false;

/** 本局开局时的主公：判定「作为主公开局」用玩家对象而不是身份字面量，
 * 因为中途可能被【造王】换掉身份 */
let zhuAtGameStart: any = null;

/** game.over 是否已经被本模块包过 */
let installed = false;

/** 原始 game.over（排错用） */
let originalOver: any = null;

/** 记录开局主公（由 _sjzxAch_zongxiazhiyuanmrfz 技能在 gameStart 调用） */
export function noteZhuAtGameStart(player: any): void {
	zhuAtGameStart = player;
}

/** 每局开始时复位 */
export function resetSettlementState(): void {
	settledThisGame = false;
	zhuAtGameStart = null;
}

/** 身份 → 阵营：主公与忠臣同阵营（旧版直接比身份字面量，主公永远找不到队友） */
function identityCamp(identity: string): string {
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
function allPlayers(): any[] {
	return [...(game.players ?? []), ...(game.dead ?? [])];
}

/** 同一阵营的其他角色 */
function sameCampTeammates(me: any): any[] {
	const camp = identityCamp(me.identity);
	return allPlayers().filter(current => current !== me && identityCamp(current.identity) === camp);
}

/** 是否已阵亡 */
function isDead(player: any): boolean {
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
 * 结算判定。
 * @param result game.over 的第一个参数（身份局单机是布尔值：true 胜 / false 负）
 */
function checkSettlement(result: any): void {
	if (settledThisGame) return;
	settledThisGame = true;
	if (!isAchievementEnabled() || _status.connectMode) return;
	if (lib.config.mode !== "identity") return;
	const me = game.me;
	if (!me) return;

	// ———— 胜场 / 败场 ————
	//旧版写的是 if (whitherHelm.GameDataTotal("win", "identity"))：GameDataTotal 返回的是「场数」，
	//当成布尔用正好等于「≥1 场就解锁」，与展示条件「累计100场/120场」完全不符。这里按场数比较。
	if (identityRecordCount("win") >= 100) unlockAchievement("win100mrfz");
	if (identityRecordCount("lose") >= 120) unlockAchievement("lose120mrfz");

	// ———— 无根之雨：缪尔赛思作为内奸获胜 ————
	if (result === true && me.name === "char_249_mlyss" && me.identity === "nei" && !isUnlocked("wugenzhiyumrfz")) {
		unlockAchievement("wugenzhiyumrfz");
	}

	// ———— 徽章：涤火杰西卡获胜且自己与队友都活着 ————
	if (result === true && me.name === "char_1034_jesca2" && me.identity !== "nei" && !isUnlocked("huizhangmrfz")) {
		if (!isDead(me) && sameCampTeammates(me).every(teammate => !isDead(teammate))) unlockAchievement("huizhangmrfz");
	}

	// ———— 独奏曲：号角获胜时队友全灭 ————
	//旧版这段有两个 bug：①循环条件用 game.players.length 却索引 game.dead（数组更短时 undefined.identity 直接 TypeError）；
	//②判的是「没有队友阵亡」，与展示条件「队友均死亡」相反。这里按展示条件重写。
	if (result === true && me.name === "char_4039_horn" && me.identity !== "nei" && !isUnlocked("duzouqumrfz")) {
		const teammates = sameCampTeammates(me);
		if (!isDead(me) && teammates.length > 0 && teammates.every(teammate => isDead(teammate))) unlockAchievement("duzouqumrfz");
	}

	// ———— 总辖之愿：克丽斯腾开局主公、自己死亡仍获胜 ————
	if (result === true && me.name === "kelisitengmrfz" && !isUnlocked("zongxiazhiyuanmrfz")) {
		if (isDead(me) && zhuAtGameStart === me) unlockAchievement("zongxiazhiyuanmrfz");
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
