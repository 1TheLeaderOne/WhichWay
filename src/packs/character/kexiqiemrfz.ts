import { lib, game, get } from "noname";
import { register } from "../hooks.ts";

/* ================================== 借躯 ================================== */

/** 技能 id（同时是 `lib.skill` 键、`player.storage` 键与翻译键） */
const SKILL = "jiequmrfz";

/** 「借躯」的本轮状态，存在 `player.storage[SKILL]` 上 */
interface JieQuState {
	/** 该记录所属的轮次（`game.roundNumber`）；换轮时整体重置 */
	round: number;
	/** 本轮已经发动过本技能的「时机」标识（见 {@link timingKey}） */
	timings: string[];
	/** 复制结算中的重入标记：复制引发的新技能激活不再连锁响应 */
	copying?: boolean;
}

/**
 * 取「此时机」的标识。
 *
 * 本技能监听两个信号，它们覆盖引擎里全部会播报的技能发动：
 * - `useSkill`：角色**主动使用**技能（`player.useSkill` / 出牌阶段点技能），事件名本身就是时机；
 * - `logSkillBegin`：引擎在 `player.logSkill()` 里为**所有会播报的技能**创建的时机。
 *   触发技的真实时机挂在 `trigger.log_event` 上：引擎 `createTrigger()` 创建的 `trigger`
 *   事件带 `triggername`（如 `damageEnd`、`phaseUseBegin`），而 `logSkillBegin.log_event`
 *   正是它；转化牌 / 响应牌这类没有 `trigger` 事件的技能，退回 `useCard` / `respond` 事件名。
 *
 * 为什么按「时机」而不是只按「轮次」记录：牌面写的是「本轮未在此时机发动此技能」，
 * 同一轮内不同时机互不影响 —— 每个时机的第一次是【杀】，该时机的后续发动才是复制。
 * 这也是引擎里「此时机」一词的通用含义（参见 `dckeming_info` 等技能文案）。
 */
const timingKey = (trigger: any): string => {
	if (trigger.name !== "logSkillBegin") return trigger.name;
	const logEvent = trigger.log_event;
	if (!logEvent) return trigger.name;
	if (logEvent.name === "trigger" && logEvent.triggername) return logEvent.triggername;
	return logEvent.name;
};

/** 读取本轮状态；轮次变化时清空（避免依赖 roundStart 的触发顺序） */
const ensureState = (player: Player): JieQuState => {
	let state = player.storage[SKILL];
	if (!state || typeof state !== "object" || Array.isArray(state)) {
		state = player.storage[SKILL] = { round: game.roundNumber, timings: [] };
	}
	if (state.round !== game.roundNumber) {
		state.round = game.roundNumber;
		state.timings = [];
	}
	if (!Array.isArray(state.timings)) state.timings = [];
	return state;
};

/** 可选的【杀】属性（含无属性） */
const NATURES: Array<{ label: string; nature?: string }> = [
	{ label: "无属性" },
	{ label: "火属性", nature: "fire" },
	{ label: "雷属性", nature: "thunder" },
	{ label: "冰属性", nature: "ice" },
];

/**
 * 借躯①：视为对发动技能的角色使用一张【杀】。
 *
 * 属性由技能拥有者选择（含无属性）；AI 只在对藤甲目标时选火属性（藤甲受火伤 +1）。
 * 用 `useCard` 而不是 `chooseUseTarget`：目标已由技能指定，不需要再进入选目标流程；
 * 第三参 `false` = 不计入出牌阶段的【杀】使用次数（「视为使用」的常规写法）。
 */
const attackSkillUser = async (player: Player, target: Player): Promise<void> => {
	if (!target || !target.isIn() || !player.isIn() || player.isDead()) return;
	const result = await player
		.chooseControl(NATURES.map(item => item.label))
		.set("prompt", "【借躯】：选择此【杀】的属性")
		.set("ai", () => (target.hasSkill("tengjia") ? 1 : 0))
		.forResult();
	const index = typeof result.index === "number" && result.index >= 0 ? result.index : 0;
	const chosen = NATURES[index] ?? NATURES[0];
	// 无属性时不写 `nature` 字段：空字符串会被引擎拆成一种名为 "" 的属性
	const card: any = { name: "sha", isCard: true };
	if (chosen.nature) card.nature = chosen.nature;
	await player.useCard(card, target, false);
};

/**
 * 借躯②：视为发动其发动的技能。
 *
 * 做法是把**原技能的内容事件**以科西切为 `player` 重放一次，字段与引擎自己创建触发技
 * 内容事件时一致（`content.ts` 的 `createTrigger`）：
 * - 事件名 = 技能名，因此 `content(event, trigger, player)` 拿到的 `player` 是科西切；
 * - `_trigger` = 原触发事件、`triggername` = 原时机，`trigger` 参数仍是同一个事件；
 * - `targets` 沿用原激活的目标（原角色为发动技能支付的牌不复制：`cards` 传空，
 *   那些牌属于原角色，不能由科西切结算）。
 *
 * 限制（有意为之）：
 * - 仅 `viewAs` 型、没有 `content` 的技能无可重放内容，只做「视为发动」的播报；
 * - 复制期间其他角色引发的技能激活不再响应（`state.copying`），防止递归。
 */
const copySkill = async (player: Player, trigger: any, skill: string, info: any): Promise<void> => {
	const state = ensureState(player);
	if (state.copying) return;
	// 「视为发动」要真正进入技能使用记录与播报（logSkill 内部会写 getHistory("useSkill")）
	player.logSkill(skill);
	if (!info?.content) {
		game.log(player, "视为发动了", `#g【${get.translation(skill)}】`);
		return;
	}
	let sourceEvent;
	let triggername;
	if (trigger.name === "logSkillBegin") {
		const logEvent = trigger.log_event;
		if (logEvent) {
			if (logEvent.name === "trigger") {
				// 触发技：还原「原技能在什么事件、什么时机下发动」
				sourceEvent = logEvent._trigger;
				triggername = logEvent.triggername;
			} else {
				// 转化牌 / 响应牌 / 技能内容里手动播报的场合：以该上下文重放
				sourceEvent = logEvent;
				triggername = logEvent.name;
			}
		}
	}
	state.copying = true;
	try {
		const next = game.createEvent(skill);
		next.player = player;
		next.skill = skill;
		next.cards = [];
		next.targets = Array.isArray(trigger.targets) ? trigger.targets.slice(0) : [];
		if (triggername) next.triggername = triggername;
		if (sourceEvent) next._trigger = sourceEvent;
		next.setContent(info.content);
		await next;
	} catch (e) {
		console.error(`[借躯] 复制技能「${skill}」失败：`, e);
	} finally {
		state.copying = false;
	}
};

register("kexiqiemrfz", {
	character: {
		sex: "male",
		// 乌萨斯（groupData 的 wumrfz → reallyGroup: "ursus"）
		group: "wumrfz",
		hp: 4,
		pack: "plotSJZX",
		skills: [SKILL],
		llm: "DeepSeek-4.1-Flash",
		designer:["涵涵"]
	},
	characterTranslate: "科西切",
	// register 会自动套 whichWayUtil.colorize：#s = 暗灰，贴合「黑蛇」的阴影感
	title: "#s不死的黑蛇#",
	intro:
		"科西切，斐迪亚族，乌萨斯公爵，别名「不死的黑蛇」。他曾在龙门的暗处掌权，为争夺控制权与魏彦吾相争而落败，退走时掳走爱德华之女塔露拉，以养父之名将她当作继承人来培养。其真正身份是「不死的黑蛇」——一个无数次死去却从未自乌萨斯土地上消失的古老意志的载体。他的武器不是刀剑，而是话术与一种极弱的源石技艺：法术只在受术者不再否定、转而认同他的一刻才真正生效，故其侵蚀可潜伏多年；在他被塔露拉刺杀之后，仍持续支配她的意识，借她之手掀起切尔诺伯格事件、驱使核心城撞向龙门，意图以乌萨斯与炎国的战争换取帝国繁荣。第八章他在核心城指挥塔塔顶被击败，黑蛇意志却未随之断绝。",
	skillInfo: {
		[SKILL]: {
			skillName: "借躯",
			info: "锁定技，其他角色发动技能时，若你本轮未在此时机发动此技能，则视为你对其使用一张【杀】，否则你视为发动其发动的技能。",
			skill: {
				locked: true,
				forced: true,
				trigger: { global: ["useSkill", "logSkillBegin"] },
				/**
				 * 只响应「其他角色」真正发动的、会播报的技能：
				 * - 装备技 / 全局技不是角色发动技能；
				 * - charlotte（隐藏辅助技）与装备技不计入；
				 * - 复制结算中引发的激活不再连锁；
				 * - 每名角色对同一个 `logSkillBegin` / `useSkill` 事件只会被问一次，无需额外去重。
				 */
				filter(event, player) {
					const user = event.player;
					if (!user || user === player || !user.isIn()) return false;
					if (event.type === "global" || event.type === "equip") return false;
					const skill = event.skill || get.sourceSkillFor(event);
					if (!skill || skill === SKILL) return false;
					const info = lib.skill[skill];
					if (!info || info.charlotte || info.equipSkill) return false;
					return !player.storage[SKILL]?.copying;
				},
				async content(event, trigger, player) {
					const user = trigger.player;
					const skill = trigger.skill || get.sourceSkillFor(trigger);
					if (!user || !lib.skill[skill]) return;

					const state = ensureState(player);
					const timing = timingKey(trigger);
					// 本轮已经在此时机发动过本技能 ⇒ 视为发动其发动的技能
					if (state.timings.includes(timing)) {
						await copySkill(player, trigger, skill, lib.skill[skill]);
						return;
					}
					// 本轮第一次在此时机发动 ⇒ 视为对其使用一张【杀】
					state.timings.push(timing);
					await attackSkillUser(player, user);
				},
				init(player, skill) {
					player.storage[skill] = { round: game.roundNumber, timings: [] };
				},
				onremove(player, skill) {
					delete player.storage[skill];
				},
			},
		},
	},
});
