import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";
import { whichWayUtil } from "../../utill.js";

/**
 * 〖细巧〗的目标牌名：由「当前在要求什么牌」决定。
 *
 * - 事件自身要求【闪】（响应【杀】、【万箭齐发】等，或别的要求【闪】的时机）→ `shan`；
 * - 事件自身要求【杀】（响应【决斗】【南蛮入侵】等，或出牌阶段/技能要求使用【杀】）→ `sha`；
 * - 两者都不要求，或两者都要求（极罕见）时，按响应事件优先【闪】、使用事件优先【杀】的惯例取一。
 *
 * 判定方式是「拿一张无实体牌的虚拟牌去问事件自己的 filterCard」——这正是引擎判断
 * 「此刻能否出这张牌」的同一套口径（含次数、目标合法性），因此不需要另写一套规则。
 *
 * @param event 正在询问玩家使用/打出的 `chooseToUse` / `chooseToRespond` 事件
 * @param player 发动技能的角色（用于 filterCard 的第二参）
 * @returns `"shan"` / `"sha"`；两者都不满足时返回 `undefined`
 */
const xiqiaoTargetName = (event: GameEvent, player: Player): "shan" | "sha" | undefined => {
	if (!event || typeof event.filterCard != "function") return undefined;
	const candidates: Array<"shan" | "sha"> = event.name == "chooseToRespond" ? ["shan", "sha"] : ["sha", "shan"];
	for (const name of candidates) {
		let ok = false;
		try {
			ok = Boolean(event.filterCard(get.autoViewAs({ name }, []), player, event));
		} catch {
			ok = false;
		}
		if (!ok) continue;
		if (event.name == "chooseToRespond" && !lib.filter.cardRespondable(get.autoViewAs({ name }, []), player, event)) continue;
		return name;
	}
	return undefined;
};


/**
 * 〖细巧〗的公共流程：摸一张牌并展示，然后强制弃置一张牌，返回「两者类别是否不同」。
 *
 * 类别不同才算成功；弃置刚摸到的那张牌必然同类，属于玩家可选的「自废」，AI 里已做规避。
 *
 * @param player 发动技能的角色
 * @param name 本次要视为使用/打出的牌名（决定提示文案）
 * @returns 是否满足「类别不同」的成功条件
 */
const xiqiaoAttempt = async (player: Player, name: "shan" | "sha"): Promise<boolean> => {
	const { cards } = await player.draw({ num: 1, visible: true }).forResult();
	if (!cards || !cards.length) return false;
	const cardDraw = cards[0];
	const typeDraw = get.type2(cardDraw);
	const label = get.translation(name);
	const { cards: discarded } = await player
		.chooseToDiscard({
			position: "he",
			forced: true,
			prompt: `【细巧】：请弃置一张牌，若弃置牌的类型不为${get.translation(typeDraw)}，你视为使用一张【${label}】。（弃置刚摸到的牌则必然不生效）`,
			ai(card) {
				let value = 6 - get.value(card);
				//类别不同才生效，同类别是白弃
				if (get.type2(card) !== typeDraw) value += 4;
				//绝不能主动选「刚摸的那张」自废
				if (card === cardDraw) value -= 8;
				return value;
			},
		})
		.forResult();
	if (!discarded || !discarded.length) return false;
	return typeDraw !== get.type2(discarded[0]);
};

/**
 * 为「视为使用」选择目标。
 *
 * 如果当前事件自己限定了目标（如【借刀杀人】把目标限定为「对你指定的另一名角色」），
 * 必须沿用事件的 `filterTarget`，否则可以绕开牌/技能的目标限制。事件里的 filterTarget
 * 有时依赖 `_status.event`（例如借刀杀人用 `_status.event.sourcex`），因此调用时临时切回该事件。
 *
 * @param player 发动技能的角色
 * @param event 目标约束来源（主动技能传技能事件，被动响应传触发事件）
 * @param vcard 视为使用的虚拟牌
 * @returns 合法目标列表；玩家取消时返回 `undefined`
 */
const xiqiaoChooseTargets = async (player: Player, event: GameEvent, vcard: Card): Promise<Player[] | undefined> => {
	const current = _status.event;
	const filterTarget = (card: Card, source: Player, target: Player) => {
		if (typeof event.filterTarget == "function") {
			_status.event = event;
			try {
				return Boolean(event.filterTarget(vcard, source, target));
			} finally {
				_status.event = current;
			}
		}
		return source.canUse(vcard, target);
	};
	const params: Record<string, any> = {
		forced: true,
		prompt: `【细巧】：视为使用${get.translation(get.name(vcard))}，请选择目标`,
		filterTarget,
		ai: (target: Player) => get.effect(target, vcard, player, player),
	};
	const selectTarget = (event as any).selectTarget;
	if (typeof selectTarget == "number" || Array.isArray(selectTarget) || typeof selectTarget == "function") {
		params.selectTarget = selectTarget;
	}
	const result = await player.chooseTarget(params).forResult();
	return result?.bool && result.targets?.length ? result.targets : undefined;
};

character("char_106_franka", { pack: "epicSJZX", sex: "female", group: "gemrfz", hp: 3, skills: ["jifengmrfz", "xiqiaomrfz"] });

skill({
	jifengmrfz: {
		audio: ["部署2", "作战中2"],
		trigger: {
			player: "useCard2",
		},
		filter: function (event, player) {
			if (event.targets && event.targets.length > 1) return false;
			return event.cards && event.card.name == "sha";
		},
		check: function (event, player) {
			return get.attitude(player, event.targets[0]) < 0;
		},
		prompt: function (event, player) {
			let target = event.targets[0],
				list: string[] = [];
			if (!target.hasEmptySlot(2)) list.push("无视防具");
			if (target.countCards("h") > 0) list.push("此【杀】需要两张闪才可抵消");
			if (target.hujia > 0) list.push("无视护甲");
			return "【极锋】:是否对" + get.translation(target) + "发动‘极锋’？（" + list + "）";
		},
		async content(event, trigger, player) {
			let target = trigger.targets[0],
				num = 0;
			if (!target.hasEmptySlot(2)) {
				num++;
				target.addTempSkill("qinggang2");
				target.storage.qinggang2.add(trigger.card);
				target.markSkill("qinggang2");
			}
			if (target.countCards("h") > 0) {
				num++;
				player.addTempSkill("jifengmrfz_sha");
				player.storage.jifengmrfz = {
					card: trigger.card,
				};
			}
			if (target.hujia > 0) {
				target.addTempSkill("jifengmrfz_ighujia");
				target.storage.jifengmrfz_ighujia.add(trigger.card);
				target.markSkill("jifengmrfz_ighujia");
				num++;
			}
			if (!player.hasSkill("jifengmrfz_used")) {
				player.addTempSkill("jifengmrfz_used", "phaseEnd");
				player.draw(3 - num);
			}
		},
		subSkill: {
			sha: {
				trigger: {
					player: "useCardToPlayered",
				},
				forced: true,
				silent: true,
				filter: function (event, player) {
					let info = player.storage.jifengmrfz;
					if (!event.card || event.card != info.card) return false;
					return event.card.name == "sha" && !event.getParent()!.directHit.includes(event.target);
				},
				logTarget: "target",
				async content(event, trigger, player) {
					const id = trigger.target.playerid;
					const map = trigger.getParent()?.customArgs;

					if (!map || !id) return;

					if (!map[id]) map[id] = {};
					if (typeof map[id].shanRequired == "number") {
						map[id].shanRequired++;
					} else {
						map[id].shanRequired = 2;
					}
					delete player.storage.jifengmrfz;
					player.removeSkill("jifengmrfz_sha");
				},
				ai: {
					directHit_ai: true,
					skillTagFilter: function (player, tag, arg) {
						if (arg.card.name != "sha" || arg.target.countCards("h", "shan") > 1 || get.distance(player, arg.target) > 1) return false;
					},
				},
			},
			used: {
				charlotte: true,
			},
			ighujia: {
				ai: {
					nohujia: true,
				},
				init: function (player, skill) {
					if (!player.storage[skill]) player.storage[skill] = [];
				},
				onremove: true,
				trigger: {
					player: ["damage", "damageCancelled", "damageZero"],
					source: ["damage", "damageCancelled", "damageZero"],
					target: ["shaMiss", "useCardToExcluded", "useCardToEnd", "eventNeutralized"],
					global: ["useCardEnd"],
				},
				charlotte: true,
				firstDo: true,
				filter: function (event, player) {
					return player.storage.jifengmrfz_ighujia && event.card && player.storage.jifengmrfz_ighujia.includes(event.card) && (event.name != "damage" || event.notLink());
				},
				silent: true,
				forced: true,
				popup: false,
				priority: 12,
				async content(event, trigger, player) {
					player.storage.jifengmrfz_ighujia.remove(trigger.card);
					if (!player.storage.jifengmrfz_ighujia.length) player.removeSkill("jifengmrfz_ighujia");
				},
				marktext: "✘",
				intro: {
					name: "✘",
					content: "当前护甲已失效",
				},
			},
		},
		ai: {
			threaten: 1.2,
		},
	},
	xiqiaomrfz: {
		audio: ["完成高难行动", "观看作战记录"],
		//主动部分：出牌阶段点技能按钮发动（想什么时候出杀就什么时候点）
		enable: "phaseUse",
		usable: 1,
		group: "xiqiaomrfz_respond",
		prompt: "摸一张牌并展示，然后弃置一张牌：若类别不同，视为使用一张【杀】",
		filter(event, player) {
			if (player.hasSkill("xiqiaomrfz_used")) return false;
			if (!player.countCards("he")) return false;
			const vcard = get.autoViewAs({ name: "sha", isCard: true }, []);
			//次数用满则不再提供（阶段外走的是事件自己的 addCount，不受这里影响）
			if (!lib.filter.cardUsable(vcard, player, event)) return false;
			return player.hasUseTarget(vcard);
		},
		async content(event, trigger, player) {
			//每回合限一次：回合开始时刷新（phaseAfter 是「自己回合结束」，会让别回合用过的记到下次自己回合）
			player.addTempSkill("xiqiaomrfz_used", { global: ["phaseBeforeStart"] });
			if (!(await xiqiaoAttempt(player, "sha"))) return;
			const vcard = get.autoViewAs({ name: "sha", isCard: true }, []);
			const targets = await xiqiaoChooseTargets(player, event, vcard);
			if (!targets) return;
			//不传 addCount:false —— 视为使用的【杀】照常计入本回合次数
			await player.useCard(vcard, targets);
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
		subSkill: {
			//被动部分：被要求使用/打出【闪】或【杀】时询问（出牌阶段除外，那交给上面的按钮）
			respond: {
				charlotte: true,
				trigger: {
					player: ["chooseToRespondBegin", "chooseToUseBegin"],
				},
				filter(event, player) {
					if (player.hasSkill("xiqiaomrfz_used")) return false;
					if (event.responded) return false;
					if (event.name == "chooseToUse" && event.type == "phase") return false;
					if (!player.countCards("he")) return false;
					const name = xiqiaoTargetName(event, player);
					if (!name) return false;
					const viewAs = get.autoViewAs({ name }, []);
					if (!event.filterCard || !event.filterCard(viewAs, player, event)) return false;
					if (event.name == "chooseToRespond" && !lib.filter.cardRespondable(viewAs, player, event)) return false;
					//注意：【闪】响应【杀】走的是 chooseToUse，而【闪】是 notarget 牌（hasUseTarget 恒为 false），不能一并拦掉。
					//VCard 自身不带 notarget，要从 lib.card 的定义里取。
					if (event.name == "chooseToUse" && !get.info(viewAs)?.notarget && !player.hasUseTarget(viewAs)) return false;
					return true;
				},
				async content(event, trigger, player) {
					player.addTempSkill("xiqiaomrfz_used", { global: ["phaseBeforeStart"] });
					const name = xiqiaoTargetName(trigger, player) || "shan";
					if (!(await xiqiaoAttempt(player, name))) return;
					const vcard = get.autoViewAs({ name, isCard: true }, []);
					//只有「有目标的牌」才需要选目标：【杀】要选人，【闪】是 notarget 牌（响应【杀】时走的也是 chooseToUse）
					let targets: Player[] = [];
					if (trigger.name == "chooseToUse" && !get.info(vcard)?.notarget) {
						const chosen = await xiqiaoChooseTargets(player, trigger, vcard);
						if (!chosen) return;
						targets = chosen;
					}
					trigger.untrigger();
					trigger.set("responded", true);
					trigger.result = targets.length ? { bool: true, card: vcard, targets } : { bool: true, card: vcard };
				},
				ai: {
					respondShan: true,
					respondSha: true,
				},
			},
			used: {
				charlotte: true,
			},
		},
	},
	// shuangzimrfz: {
	// 	audio: 2,
	// },
});

translate({
	char_106_franka: "芙兰卡",
	jifengmrfz: "极锋",
	jifengmrfz_info: "当你使用【杀】选择唯一目标后，你可以执行所有符合条件的选项：1.若其防具栏不为空，你无视其防具；2.若其有护甲值，你无视此护甲；3.若其有手牌，此【杀】须要两张【闪】才可抵消，然后若你本回没有使用过此技能，你摸X张牌。（X=未执行的选项数）",
	xiqiaomrfz: "细巧",
	xiqiaomrfz_info: "每回合限一次，当你需要使用或打出【闪】/【杀】时，你可以摸一张牌并展示之，然后弃置一张牌，若与你摸的牌类别不同，视为你使用或打出了一张【闪】/【杀】（需存在合法目标；视为使用的【杀】计入使用次数）。",
	// shuangzimrfz: "双子",
	// shuangzimrfz_info: "①锁定技，你使用的牌在进入弃牌堆或造成伤害时之前视为无对应实体牌、无点数和无花色的牌；当你的手牌数少于你的体力上限时，你获得等同于你体力上限与手牌数之差的【影】；当你造成伤害后，若对应的实体牌为【影】，则令其回复等同于此次伤害数的体力，然后其展示所有手牌且不可响应下一张指定其为目标的【杀】。<br>②每回合限一次，你可以将一张【影】当作任意基本牌和普通锦囊牌使用，你以此法使用的【杀】不计入次数限制。",
});

characterIntro("char_106_franka", "芙兰卡，黑钢国际生化防护相应人员安全保障专员，在行动护卫、战术突击、战术协同方面拥有丰富经验与强悍战力。</br>现于罗德岛接受矿石病治疗，并作为黑钢行动干员为罗德岛提供专业安保服务。");

characterTitle("char_106_franka", whichWayUtil.colorize("铝热利剑"));
