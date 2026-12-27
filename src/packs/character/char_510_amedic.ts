import { lib, game, get, _status } from "noname";
import { register } from "../hooks.ts";

/**
 * 触痕（Touch）—— 罗德岛精英医疗干员。
 *
 * 四个技能围绕核心公共区域“仁”区展开：
 * - 悯生：体力变化后，把致因实体牌（若仍在中央区）或牌堆顶 X 张牌置入仁区；
 * - 还初：把仁区所有黑色 / 红色牌分别视为无次数限制的【杀】/【桃】使用；
 * - 蕴药：仁区牌非因使用离开时补牌；
 * - 砺石：罗德岛精英干员（RhodesElite）宗族技，令【杀】/【决斗】需要更多响应牌。
 *
 * “仁”区直接复用无名杀核心的公共区域 `_status.renku`（`toRenku` / `fromRenku`），
 * 上限 6 张、溢出最早进入的牌由核心自动置入弃牌堆，因此无需另建一套区域状态。
 */

/* ================================== 仁区 / 中央区 ================================== */

/** 当前仁区中的牌（副本，防止遍历时被核心的公共区域处理改动） */
const getRenCards = (): Card[] => {
	const cards = _status.renku;
	return Array.isArray(cards) ? cards.slice() : [];
};

/**
 * 判断一张实体牌此刻是否位于“中央区”。
 *
 * 本扩展的 `centralArea` 指“本回合进入弃牌堆的牌”；而一张牌正在处理区结算时
 * （`ui.ordering`，如正在造成伤害或回复体力的【杀】/【桃】），它会在结算完成后
 * 进入本回合的弃牌堆，也应视为位于中央区。两处都纳入判断，既覆盖“正在结算的
 * 实体牌”，也覆盖“结算后已经进入本回合弃牌堆、随后才引发体力变化”的牌。
 */
const inCentralArea = (card: Card): boolean => {
	const position = get.position(card, true);
	if (position === "o") return true;
	if (position === "d") {
		const discarded = _status.discarded;
		if (Array.isArray(discarded)) return discarded.includes(card);
		return get.discarded().includes(card);
	}
	return false;
};

/**
 * 取一次体力变化事件的“唯一致因实体牌”。
 *
 * 事件链：`changeHpAfter`（changeHp 事件本身）→ 直接父事件 `damage` / `recover` /
 * `loseHp` → 牌的结算事件（`type === "card"`）。只有结算事件确实只对应一张实体牌时，
 * 才认为“使此变化发生的是唯一实体牌”；视为牌、多实体牌转化牌、技能 / 装备直接造成
 * 的体力变化都没有唯一实体牌，走“牌堆顶 X 张”分支。
 */
const getCausedPhysicalCard = (changeHpEvent: GameEvent): Card | null => {
	const cause = (changeHpEvent as any).getParent?.();
	if (!cause || !["damage", "recover", "loseHp"].includes(cause.name)) return null;
	const container = cause.getParent?.();
	if (!container || (container as any).type !== "card") return null;
	const cards = Array.isArray(container.cards) ? container.cards : [];
	const physical = cards.filter((card: Card) => card && get.itemtype(card) === "card");
	return physical.length === 1 ? physical[0] : null;
};

/* ================================== 还初 ================================== */

type HuanchuKey = "sha" | "tao";

interface HuanchuChoice {
	key: HuanchuKey;
	/** 作为哪张牌使用 */
	name: "sha" | "tao";
	/** 本次要带出仁区的实体牌（全部黑色牌 / 全部红色牌） */
	cards: Card[];
	label: string;
	desc: string;
}

/** 当前可执行的还初选项：黑色牌 → 【杀】、红色牌 → 【桃】 */
const getHuanchuChoices = (player: Player): HuanchuChoice[] => {
	const choices: HuanchuChoice[] = [];
	const cards = getRenCards();

	const blackCards = cards.filter(card => get.color(card) === "black");
	if (blackCards.length) {
		const vcard = get.autoViewAs({ name: "sha", isCard: true }, blackCards);
		// 不传 includecard：只检查距离 / 目标合法性，不检查【杀】的次数（技能无次数限制）
		if (player.hasUseTarget(vcard)) {
			choices.push({
				key: "sha",
				name: "sha",
				cards: blackCards,
				label: "视为使用【杀】",
				desc: `将“仁”区的所有黑色牌（${get.cnNumber(blackCards.length)}张）视为一张无次数限制的【杀】使用`,
			});
		}
	}

	const redCards = cards.filter(card => get.color(card) === "red");
	if (redCards.length) {
		const vcard = get.autoViewAs({ name: "tao", isCard: true }, redCards);
		if (player.hasUseTarget(vcard)) {
			choices.push({
				key: "tao",
				name: "tao",
				cards: redCards,
				label: "视为使用【桃】",
				desc: `将“仁”区的所有红色牌（${get.cnNumber(redCards.length)}张）视为一张【桃】使用`,
			});
		}
	}

	return choices;
};

/** AI 在还初的两个选项里更想选哪一项；返回 null 表示不发动 / 取消 */
const getHuanchuAiPreference = (player: Player, choices: HuanchuChoice[], incomingDamage?: GameEvent): HuanchuKey | null => {
	const sha = choices.find(choice => choice.key === "sha");
	const tao = choices.find(choice => choice.key === "tao");
	const damage = incomingDamage && typeof (incomingDamage as any).num === "number" ? (incomingDamage as any).num : 0;
	const lethal = damage > 0 && player.hp - damage <= 0;
	if (tao && lethal) return "tao";
	if (sha) {
		const vcard = get.autoViewAs({ name: "sha", isCard: true }, sha.cards);
		if (player.hasValueTarget(vcard)) {
			if (!incomingDamage) return "sha";
			const source = (incomingDamage as any).source;
			if (source && source !== player && get.attitude(player, source) < 0) return "sha";
		}
	}
	if (tao && player.isDamaged()) {
		if (!incomingDamage) return "tao";
		// 受伤时优先处理致命伤害；否则在血线较低或损失较多时吃桃
		if (damage > 0 && (player.hp <= 2 || player.getDamagedHp() >= 2)) return "tao";
	}
	return null;
};

/**
 * 让玩家在还初的可用选项中选一项。
 * @param incomingDamage 传入时表示“受到伤害时”的触发，仅影响 AI 取向与提示
 */
const chooseHuanchuChoice = async (player: Player, choices: HuanchuChoice[], incomingDamage?: GameEvent): Promise<HuanchuChoice | null> => {
	if (!choices.length) return null;
	const preferred = getHuanchuAiPreference(player, choices, incomingDamage);
	const aiChoice = preferred ? choices.find(choice => choice.key === preferred)?.label : "cancel2";
	const result = await player
		.chooseControl({
			controls: choices.map(choice => choice.label).concat("cancel2"),
			choiceList: choices.map(choice => choice.desc),
			prompt: "还初：选择一项",
			prompt2: incomingDamage ? "受到伤害时，你可以将仁区的牌视为【杀】或【桃】使用" : "将仁区的所有黑色牌/红色牌视为【杀】/【桃】使用",
			ai: () => aiChoice,
		})
		.forResult();
	if (!result || result.control === "cancel2" || typeof result.index !== "number") return null;
	if (typeof result.control === "string") {
		const byLabel = choices.find(choice => choice.label === result.control);
		if (byLabel) return byLabel;
	}
	return choices[result.index] ?? null;
};

/**
 * 将一张因此离开仁区的牌交给一名其他角色。
 * 优先选择队友（AI）；玩家可自行选择任意其他存活角色。
 */
const giveHuanchuCard = async (player: Player, card: Card): Promise<void> => {
	if (!player.isAlive()) return;
	if (!game.hasPlayer(target => target !== player && target.isAlive())) return;
	if (!card || !card.parentNode) return;
	const result = await player
		.chooseTarget({
			prompt: "还初：将因此离开“仁”区的牌交给一名其他角色",
			prompt2: `将${get.translation(card)}交给一名其他角色`,
			selectTarget: 1,
			forced: true,
			filterTarget: (cardx, owner, target) => target !== owner && target.isAlive(),
			ai: target => get.attitude(player, target),
		})
		.forResult();
	const target = result?.targets?.[0];
	if (!target) return;
	// 若此牌刚被【悯生】放回仁区，这里也一并从仁区取走；本次交给属于【还初】使用结算的一部分，
	// 不按“非因使用离开仁区”触发【蕴药】。
	await target.gain({ cards: [card], source: player, animate: "giveAuto" });
};

/** 执行还初选中的一项：使用牌，并在仅一张牌离开仁区时完成交付 */
const useHuanchuChoice = async (player: Player, choice: HuanchuChoice): Promise<boolean> => {
	const cards = choice.cards.slice();
	if (!cards.length) return false;
	const vcard = get.autoViewAs({ name: choice.name, isCard: true }, cards);
	const result = await player
		.chooseUseTarget({
			card: vcard,
			cards,
			forced: false,
			addCount: false,
			prompt: `还初：将“仁”区所有${choice.name === "sha" ? "黑色" : "红色"}牌视为【${get.translation(choice.name)}】使用`,
		})
		.forResult();
	if (!result?.bool) return false;
	if (cards.length === 1) await giveHuanchuCard(player, cards[0]);
	return true;
};

/* ================================== 砺石 ================================== */

/** 此牌对应的实体牌数（普通实体牌算 1，转化牌按实际垫入的实体牌数计算） */
const lishiX = (card: VCard | Card): number => {
	const cards = (card as any)?.cards;
	return Array.isArray(cards) && cards.length ? cards.length : 1;
};

/** 取【杀】/【决斗】当前对目标要求的响应牌数，取已有要求与 X 的较大值，避免覆盖其他宗族技的要求 */
const raiseRequired = (value: unknown, x: number): number => Math.max(typeof value === "number" ? value : 1, x);

/* ================================== 注册 ================================== */

register("char_510_amedic", {
	character: {
		sex: "female",
		group: "luomrfz",
		clans: ["RhodesElite"],
		hp: 3,
		skills: ["minshengmrfz", "huanchumrfz", "yunyaomrfz", "lishimrfz"],
		pack: "plotSJZX",
		llm: "DeepSeek-4.1-Flash",
	},
	characterTranslate: "触痕",
	title: "#g返本还源#",
	intro:
		"触痕，罗德岛精英医疗干员，植物学、医学专家，熟练掌握极稀有的源石技艺。现根据罗德岛决议，长期担任外勤小队指挥，主要负责矿石病援助与医疗调查任务。<br>" +
		"莱塔尼亚人，出身传统术师家庭，天生拥有将物质恢复到原初状态的源石技艺。曾因矿石病失去入主高塔的资格，在人生低谷中远赴哥伦比亚学习现代医学理论；罗德岛成立后，应凯尔希之邀加入医疗部，协助搭建医疗部班底。",
	skillInfo: {
		/* -------------------------------- 悯生 -------------------------------- */
		minshengmrfz: {
			skillName: "悯生",
			info: "锁定技，场上有角色体力值发生变化后，若使此变化发生的是唯一实体牌且其位于中央区，则你将此牌置入“仁”区；否则你将牌堆顶X张牌置入“仁”区（X为此变化体力值）。",
			skill: {
				forced: true,
				locked: true,
				init(player) {
					// 让核心的 `renku` 标记显示触痕的仁区查看入口
					player.storage.renku = true;
				},
				trigger: { global: "changeHpAfter" },
				filter(event, player) {
					const changed = Number((event as any).changedHp ?? (event as any).num);
					return Number.isFinite(changed) && changed !== 0;
				},
				async content(event, trigger, player) {
					const changed = Number((trigger as any).changedHp ?? (trigger as any).num);
					if (!Number.isFinite(changed) || changed === 0) return;

					const causedCard = getCausedPhysicalCard(trigger);
					if (causedCard && inCentralArea(causedCard)) {
						await game.cardsGotoSpecial([causedCard], "toRenku");
						return;
					}

					const x = Math.abs(Math.round(changed));
					if (x <= 0) return;
					const cards = get.cards(x);
					if (cards?.length) await game.cardsGotoSpecial(cards, "toRenku");
				},
			},
		},

		/* -------------------------------- 还初 -------------------------------- */
		huanchumrfz: {
			skillName: "还初",
			info: "出牌阶段或你受到伤害时，你可以将“仁”区的所有黑色牌/红色牌，视为无次数限制的【杀】/【桃】使用。若只有一张牌因此离开仁区，你将其交给一名其他角色。",
			skill: {
				enable: "phaseUse",
				filter(event, player) {
					return getHuanchuChoices(player).length > 0;
				},
				async content(event, trigger, player) {
					const choices = getHuanchuChoices(player);
					const choice = await chooseHuanchuChoice(player, choices);
					if (choice) await useHuanchuChoice(player, choice);
				},
				ai: {
					order: 8,
					result: {
						player(player) {
							const choices = getHuanchuChoices(player);
							if (!choices.length) return 0;
							return getHuanchuAiPreference(player, choices) ? 1 : 0;
						},
					},
				},
				group: ["huanchumrfz_damage"],
				subSkill: {
					damage: {
						trigger: { player: "damageBegin3" },
						filter(event, player) {
							return (event as any).num > 0 && getHuanchuChoices(player).length > 0;
						},
						async cost(event, trigger, player) {
							const choices = getHuanchuChoices(player);
							const choice = await chooseHuanchuChoice(player, choices, trigger);
							if (choice) {
								event.result = {
									bool: true,
									cost_data: { key: choice.key },
								};
							}
						},
						async content(event, trigger, player) {
							const key = event.cost_data?.key;
							if (!key) return;
							const choices = getHuanchuChoices(player);
							// 重新按当前仁区取牌，避免使用过期引用
							const choice = choices.find(item => item.key === key);
							if (choice) await useHuanchuChoice(player, choice);
						},
					},
				},
			},
		},

		/* -------------------------------- 蕴药 -------------------------------- */
		yunyaomrfz: {
			skillName: "蕴药",
			info: "锁定技，“仁”区中的牌不因使用而离开“仁”区时，你摸等量的牌。",
			skill: {
				forced: true,
				locked: true,
				trigger: { global: ["gainAfter", "cardsDiscardAfter"] },
				filter(event, player) {
					// 核心在“非使用”途径取出仁区牌时会带上 fromRenku（获得：gain，弃置/溢出：cardsDiscard）；
					// 还初使用牌走 cardsGotoOrdering / 使用流程，不带该标记，故不会触发蕴药。
					return (event as any).fromRenku === true;
				},
				async content(event, trigger, player) {
					const count = Array.isArray((trigger as any).cards) ? (trigger as any).cards.length : 0;
					if (count > 0) await player.draw(count);
				},
			},
		},

		/* -------------------------------- 砺石 -------------------------------- */
		lishimrfz: {
			skillName: "砺石",
			info: "宗族技，同族角色使用【杀】或【决斗】指定目标后，你可弃一张牌，令响应此牌需X张【闪】/【杀】（X为此牌实体牌数）。",
			skill: {
				clanSkill: true,
				trigger: { global: "useCardToTargeted" },
				logTarget: "target",
				filter(event, player) {
					// 同一张牌只在第一个目标处询问一次，效果作用于全部目标
					if (!(event as any).isFirstTarget) return false;
					const card = (event as any).card;
					if (!card || (card.name !== "sha" && card.name !== "juedou")) return false;
					const user = (event as any).player;
					if (!user) return false;
					// 同族：使用者与技能拥有者有共同宗族（包含自己）
					if (user !== player && !user.getClans(false).some(clan => player.getClans(false).includes(clan))) return false;
					if (lishiX(card) <= 1) return false;
					return player.countDiscardableCards(player, "he") > 0;
				},
				check(event, player) {
					// 同族角色（含自己）用牌时默认发动
					return (event as any).player === player || get.attitude(player, (event as any).player) > 0;
				},
				async cost(event, trigger, player) {
					const result = await player
						.chooseToDiscard({ position: "he", prompt: "砺石：弃置一张牌，令此牌需要更多【闪】/【杀】" })
						.set("prompt2", lib.translate.lishimrfz_info)
						.set("ai", card => 9 - get.value(card))
						.forResult();
					if (result?.bool) event.result = { bool: true, cards: result.cards };
				},
				async content(event, trigger, player) {
					const card = (trigger as any).card;
					if (!card) return;
					const x = lishiX(card);
					const map = (trigger as any).getParent("useCard")?.customArgs;
					if (!map) return;
					const targets: Player[] = ((trigger as any).targets?.length ? (trigger as any).targets : [(trigger as any).target]).filter(Boolean);
					for (const target of targets) {
						map[target.playerid] ??= {};
						if (card.name === "sha") {
							map[target.playerid].shanRequired = raiseRequired(map[target.playerid].shanRequired, x);
						} else {
							map[target.playerid].shaReq ??= {};
							map[target.playerid].shaReq[target.playerid] = raiseRequired(map[target.playerid].shaReq[target.playerid], x);
						}
						player.line(target, "green");
					}
					game.log(player, "令", card, "需要", get.cnNumber(x), "张", card.name === "sha" ? "【闪】" : "【杀】");
				},
			},
		},
	},
});
