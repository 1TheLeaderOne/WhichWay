import { _status, game, get, lib, ui } from "noname";

/**
 * 军令体系（从国战模式复刻，供驶舰之向在任意模式使用）。
 *
 * 国战原实现位于 `apps/core/mode/guozhan/src/patch/{player,content,get}.js`，
 * 依赖国战专属的 `fengyin_main`/`fengyin_vice` 与 `junling4_eff`/`junling5_eff`。
 * 这里改成自包含版本：
 * - 非锁定技失效改用本体通用的 `fengyin`（`addSkillBlocker`）；
 * - 军令四/五的持续效果改用本文件的 `junlingmrfz4_eff`/`junlingmrfz5_eff`（默认 temp skill，回合结束移除）；
 * - 流程与文案与国战一致：发起者从随机 N 张军令中选 1（军令一另选受伤目标）→ 执行者选择执行/不执行 → 结算。
 *
 * 用法（技能 content 里）：
 * ```ts
 * const { junling, targets } = await junlingUtils.chooseJunlingFor(player, target).forResult();
 * const { control } = await junlingUtils.chooseJunlingControl(target, player, junling, targets).forResult();
 * if (control === "执行该军令") await junlingUtils.carryOutJunling(target, player, junling, targets);
 * ```
 */

export const JUNLING_NAMES = ["junling1", "junling2", "junling3", "junling4", "junling5", "junling6"] as const;
export type JunlingName = (typeof JUNLING_NAMES)[number];

/** 军令四/五的持续效果技能（默认 temp skill，回合结束自动移除） */
const EFF4 = "junlingmrfz4_eff";
const EFF5 = "junlingmrfz5_eff";

const JUNLING_TRANSLATE: Record<string, string> = {
	junling: "军令",
	junling1: "军令一",
	junling1_bg: "令",
	junling1_info: "若被执行，执行者对发起者指定的一名角色造成1点伤害。",
	junling2: "军令二",
	junling2_bg: "令",
	junling2_info: "若被执行，执行者摸一张牌，然后依次交给发起者两张牌。",
	junling3: "军令三",
	junling3_bg: "令",
	junling3_info: "若被执行，执行者失去1点体力。",
	junling4: "军令四",
	junling4_bg: "令",
	junling4_info: "若被执行，直到回合结束，执行者不能使用或打出手牌且非锁定技全部失效。",
	junling5: "军令五",
	junling5_bg: "令",
	junling5_info: "若被执行，执行者将武将牌叠置，且不能回复体力直到回合结束。",
	junling6: "军令六",
	junling6_bg: "令",
	junling6_info: "若被执行，执行者选择一张手牌和一张装备区内牌（若有），然后弃置其余的牌。",
	[EFF4]: "军令四",
	[EFF5]: "军令五",
};

for (const key of Object.keys(JUNLING_TRANSLATE)) {
	if (!lib.translate[key]) lib.translate[key] = JUNLING_TRANSLATE[key];
}

for (const name of JUNLING_NAMES) {
	if (!lib.card[name]) lib.card[name] = { type: "junling", vanish: true };
}

if (!lib.skill[EFF4]) {
	lib.skill[EFF4] = {
		mod: {
			cardEnabled2(card: Card) {
				if (get.position(card) === "h") return false;
			},
		},
		mark: true,
		marktext: "令",
		intro: {
			content: "不能使用或打出手牌",
		},
	};
}
if (!lib.skill[EFF5]) {
	lib.skill[EFF5] = {
		trigger: { player: "recoverBefore" },
		priority: 44,
		forced: true,
		silent: true,
		popup: false,
		async content(event: GameEvent, trigger: GameEvent) {
			trigger.cancel();
		},
		mark: true,
		marktext: "令",
		intro: {
			content: "不能回复体力",
		},
	};
}

/**
 * 军令对「发起者 / 执行者」的 AI 收益（复刻国战 `get.junlingEffect`）。
 *
 * @param source 军令发起者
 * @param junling 军令名
 * @param performer 执行军令的角色
 * @param targets 军令一指定受到伤害的角色
 * @param viewer 计算收益的视角
 */
export function junlingEffect(source: Player, junling: string, performer: Player, targets: Player[] = [], viewer: Player): number {
	const att1 = get.attitude(viewer, source);
	const att2 = get.attitude(viewer, performer);
	let eff1 = 0;
	let eff2 = 0;
	switch (junling) {
		case "junling1": {
			if (!targets.length && game.countPlayer(current => get.damageEffect(viewer, current, viewer) > 0)) {
				eff1 = 2;
				break;
			}
			eff1 = targets.length && get.damageEffect(targets[0], performer, source) >= 0 ? 2 : -2;
			eff2 = targets.length && get.damageEffect(targets[0], source, performer) >= 0 ? 2 : -2;
			break;
		}
		case "junling2":
			if (performer.countCards("he")) {
				eff1 = 1;
				eff2 = 0;
			} else {
				eff1 = 2;
				eff2 = -1;
			}
			break;
		case "junling3":
			if (performer.hp === 1 && !performer.hasSkillTag("save", true)) {
				eff2 = -5;
			} else if (performer === viewer) {
				eff2 = performer.hasSkillTag("maihp", true) ? 3 : -2;
			} else {
				eff2 = performer.hasSkillTag("maihp", false) ? 3 : -2;
			}
			break;
		case "junling4":
			eff1 = 0;
			eff2 = -2;
			break;
		case "junling5": {
			if (performer.isTurnedOver()) {
				eff2 = performer === viewer && _status.currentPhase === performer && performer.hasSkill("jushou") ? -3 : 3;
			} else if (performer === viewer) {
				eff2 = performer.hasSkillTag("noturn", true) ? 0 : -3;
			} else {
				eff2 = performer.hasSkillTag("noturn", false) ? 0 : -3;
			}
			break;
		}
		case "junling6":
			if (performer.countCards("h") > 1) eff2 += 1 - performer.countCards("h");
			if (performer.countCards("e") > 1) eff2 += 1 - performer.countCards("e");
			break;
	}
	return Math.sign(att1) * eff1 + Math.sign(att2) * eff2;
}

/** 发起者选择军令：随机 num 张 → 发起者选 1 → 军令一另选受伤目标 */
const chooseJunlingForContent = async (event: GameEvent, _trigger: GameEvent, player: Player) => {
	const data = event as any;
	const num: number = data.num ?? 2;
	const target: Player | undefined = data.target;
	const names: string[] = (data.junlingNames ?? [...JUNLING_NAMES]).slice().randomGets(num).sort();
	let prompt: string | undefined = data.prompt;
	if (!prompt && target) {
		prompt = `选择一张军令，令${get.translation(target)}${target === player ? "（你）" : ""}选择是否执行`;
	}
	const dialog: any[] = [prompt ?? "选择一张军令", [[...names.map(name => ["军令", "", name])], "vcard"]];
	for (const name of names) {
		dialog.push(`<div class="popup text" style="width:calc(100% - 10px);display:inline-block;text-align:left">${get.translation(name)}：${get.translation(name + "_info")}</div>`);
	}
	const result = await player
		.chooseButton({ createDialog: dialog, forced: true })
		.set("ai", (button: any) => junlingEffect(player, button.link[2], target ?? player, [], player))
		.forResult();
	const junling: string | undefined = result.links?.[0]?.[2];
	if (!junling) return;
	const output = { junling, unchosenJunling: names.filter(name => name !== junling), targets: [] as Player[] };
	if (junling === "junling1") {
		const targetResult = await player
			.chooseTarget({
				prompt:"选择一名角色，做为若该军令被执行，受到伤害的角色",
				forced:true
			})
			.set("ai", (other: Player) => get.damageEffect(other, target, player))
			.forResult();
		if (targetResult.targets?.length) output.targets = targetResult.targets;
	}
	data.result = output;
};

/** 执行者选择是否执行军令 */
const chooseJunlingControlContent = async (event: GameEvent, _trigger: GameEvent, player: Player) => {
	const data = event as any;
	const source: Player = data.source;
	const junling: string = data.junling;
	const targets: Player[] = data.targets ?? [];
	const dialog: any[] = [];
	if (data.prompt) dialog.push(data.prompt);
	const str1 = source === player ? "（你）" : "";
	const str2 = targets.length ? `（被指定的角色为${get.translation(targets)}）` : "";
	dialog.push(`${get.translation(source)}${str1}选择的军令${str2}为`);
	dialog.push([[junling], "vcard"]);
	dialog.push(`<div class="popup text" style="width:calc(100% - 10px);display:inline-block;text-align:left">${get.translation(junling)}：${get.translation(junling + "_info")}</div>`);
	let controls: string[] = data.controls;
	if (data.choiceList) {
		controls = [];
		for (let i = 0; i < data.choiceList.length; i++) {
			dialog.push('<div class="popup text" style="width:calc(100% - 10px);display:inline-block">选项' + get.cnNumber(i + 1, true) + "：" + data.choiceList[i] + "</div>");
			controls.push("选项" + get.cnNumber(i + 1, true));
		}
	} else if (!controls) {
		controls = ["执行该军令", "不执行该军令"];
	}
	const ai = data.ai ?? (() => (junlingEffect(source, junling, player, targets, player) > 0 ? 0 : 1));
	const result = await player.chooseControl({controls}).set("dialog", dialog).set("ai", ai).forResult();
	data.result = { index: result.index, control: result.control };
};

/** 执行军令的结算 */
const carryOutJunlingContent = async (event: GameEvent, _trigger: GameEvent, player: Player) => {
	const data = event as any;
	const source: Player = data.source;
	const targets: Player[] = data.targets ?? [];
	switch (data.junling) {
		case "junling1":
			if (targets[0]?.isAlive()) await targets[0].damage({ source: player });
			break;
		case "junling2": {
			await player.draw();
			if (source === player) break;
			for (let i = 0; i < 2 && player.countCards("he") > 0; i++) {
				const result = await player
					.chooseCard({ prompt: `交给${get.translation(source)}第${get.cnNumber(i + 1)}张牌（共两张）`, position: "he", forced: true, ai: (card: Card) => 6 - get.value(card) })
					.forResult();
				if (result.cards?.length) await player.give(result.cards, source);
			}
			break;
		}
		case "junling3":
			await player.loseHp();
			break;
		case "junling4":
			player.addTempSkill(EFF4);
			player.addTempSkill("fengyin");
			break;
		case "junling5":
			await player.turnOver();
			player.addTempSkill(EFF5);
			break;
		case "junling6": {
			const positions: string[] = [];
			if (player.countCards("h")) positions.push("h");
			if (player.countCards("e")) positions.push("e");
			if (!positions.length) break;
			const result = await player
				.chooseCard({
					prompt: "选择一张手牌和一张装备区内牌（若有），然后弃置其余的牌",
					position: positions.join(""),
					selectCard: positions.length,
					filterCard: (card: Card) => {
						if (ui.selected.cards.length) return get.position(card) !== get.position(ui.selected.cards[0]);
						return true;
					},
					forced: true,
					complexCard: true,
					ai: (card: Card) => get.value(card),
				})
				.forResult();
			if (!result.bool || !result.cards?.length) break;
			const rest = player.getCards("he");
			for (const card of result.cards) rest.remove(card);
			await player.discard({cards:rest});
			break;
		}
	}
};

export const junlingUtils = {
	names: [...JUNLING_NAMES] as string[],
	/** 随机抽取 num 张军令（默认 2，与国战一致） */
	random(num = 2): string[] {
		return [...JUNLING_NAMES].randomGets(num).sort();
	},
	/** 发起军令：让 player 从随机军令里选一张，令 target 执行 */
	chooseJunlingFor(player: Player, target?: Player, options: { num?: number; prompt?: string; junlingNames?: string[] } = {}): GameEvent {
		const next = game.createEvent("junlingChooseFor");
		next.player = player;
		Object.assign(next, options);
		if (target) (next as any).target = target;
		next.setContent(chooseJunlingForContent);
		return next;
	},
	/** 执行者选择是否执行军令 */
	chooseJunlingControl(player: Player, source: Player, junling: string, targets: Player[] = [], options: { controls?: string[]; choiceList?: string[]; ai?: () => number; prompt?: string } = {}): GameEvent {
		const next = game.createEvent("junlingChooseControl");
		next.player = player;
		(next as any).source = source;
		(next as any).junling = junling;
		if (targets.length) next.targets = targets.slice();
		Object.assign(next, options);
		next.setContent(chooseJunlingControlContent);
		return next;
	},
	/** 执行军令的结算 */
	carryOutJunling(player: Player, source: Player, junling: string, targets: Player[] = []): GameEvent {
		const next = game.createEvent("junlingCarryOut");
		next.player = player;
		(next as any).source = source;
		(next as any).junling = junling;
		if (targets.length) next.targets = targets.slice();
		next.setContent(carryOutJunlingContent);
		return next;
	},
	effect: junlingEffect,
};
