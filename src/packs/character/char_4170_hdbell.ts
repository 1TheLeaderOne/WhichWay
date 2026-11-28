import { game, get, ui } from "noname";
import { register } from "../hooks.ts";
import { gameUtils } from "../../nonameEx/custom/gameUtils.ts";
import { whichWayTips } from "../../tips/index.ts";
import { handRule } from "../../tips/rules.ts";

/* ================================ 手牌提示 ================================ */

/** 本回合已使用 + 打出的牌数（与〖驼术〗filter 同一口径，含当前这张） */
const usedCardCount = (player: Player) => player.getHistory("useCard").length + player.getHistory("respond").length;

/** 牌名的字数（【杀】=1、【火攻】=2 …） */
const cardNameLength = (card: Card) => get.translation(get.name(card)).length;

/** 〖驼术〗当前是否有可以连接的目标（其他角色未连接的手牌） */
const canConnect = (player: Player) => game.hasPlayer(current => current !== player && current.countCards("h", card => !card.isConnect()) > 0);

/**
 * 手牌提示：使用/打出牌后，下一张牌若牌名字数 = 已使用/打出数 + 1，结算完毕即触发〖驼术〗。
 *
 * 计数会随「使用/打出」变化，手牌差集本身算不出来，所以由〖驼术〗的 group 子技能在
 * useCardAfter / respondAfter / phaseBefore 时调用 `whichWayTips.refreshHand` 全量重算。
 */
handRule({
	id: "tuoshumrfz_tips",
	playerFilter: player => player.hasSkill("tuoshumrfz"),
	filter(card, player) {
		const used = usedCardCount(player);
		return canConnect(player) && cardNameLength(card) === used + 1;
	},
	text: () => "可触发驼术",
});

/* ================================== 武将 ================================== */

register("char_4170_hdbell", {
	character: {
		sex: "female",
		hp: 4,
		group: "mimrfz",
		pack: "rareSJZX",
		skills: ["tuoxingmrfz", "tuoshumrfz"],
		designer: ["Flandre"],
		llm: "DeepSeek-4.1-Flash",
	},
	characterTranslate: "行铃",
	title: "牧驼人",
	intro: "梅里塔，米诺斯牧驮人，携驮兽与罗德岛达成合作。梅里塔本人负责为罗德岛的经济动物养殖业务提供指导与帮助，驮兽则额外提供驮行运输等服务。",
	skillInfo: {
		tuoxingmrfz: {
			skillName: "驼行",
			info: "其他角色的牌被明置后，你可以将X张牌当作【顺手牵羊】对其使用（无距离限制），然后若其明置牌数等于X，你对其造成一点伤害。（X≥1）",
			skill: {
				audio: ["作战中1", "作战中2"],
				//「连接」会让牌带上 visible_ 标记（即明置），但 addConnect 不发引擎时机，
				//所以除引擎的明置事件外，还要监听〖驼术〗补发的自定义时机
				trigger: { global: ["addShownCardsAfter", "tuoshumrfz_connectAfter"] },
				filter(event, player) {
					const target = event.player;
					if (!target || target === player || !target.isIn()) return false;
					if (!event.cards || !event.cards.length) return false;
					if (player.countCards("he") < 1) return false;
					return player.canUse({ name: "shunshou" }, target,false);
				},
				async cost(event, trigger, player) {
					const target = trigger.player;
					//想让后续伤害成立，X 取对方当前明置牌数；够不到就尽量多亮
					const shown = target.getShownCards().length;
					const wantX = Math.max(1, Math.min(shown, player.countCards("he")));
					const result = await player
						.chooseCard({
							position: "he",
							selectCard: [1, Infinity],
							prompt: `驼行：将至少一张牌当【顺手牵羊】对${get.translation(target)}使用`,
							prompt2: `其当前明置牌数为 ${shown}；你展示 ${wantX} 张牌时可对其造成伤害`,
							ai(card) {
								//不打算对其发动时不选牌，AI 会因此取消
								if (get.attitude(player, target) >= 0) return -1;
								if (ui.selected.cards.length >= wantX) return 0;
								return 100 - get.value(card);
							},
						})
						.forResult();
					if (!result.bool) return;
					event.result = { bool: true, cards: result.cards };
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					const cards = event.cards || [];
					if (!cards.length || !target.isIn()) return;
					//get.autoViewAs({ name: "shunshou" }, cards), cards, [target], false
					await player.chooseUseTarget({
						card: get.autoViewAs({ name: "shunshou" }, cards),
						cards,
						filterTarget(card, player, target) {
							return target === trigger.player;
						},
						nodistance: true,
					});
					//牌的结算完成后再检查：其明置牌数是否恰好等于 X
					if (target.isIn() && target.getShownCards().length === cards.length) {
						await target.damage({ num: 1, source: player });
					}
				},
			},
		},
		tuoshumrfz: {
			skillName: "驼术",
			info: "当你使用或打出的牌结算完毕后，若此牌牌名的字数与你本回合使用和打出牌的数量相等，你可以连接一名其他角色的一张手牌。",
			skill: {
				audio: ["作战中3", "作战中4"],
				//使用/打出牌、每回合开始都会改变「下一张牌」的计数，需要重算手牌上的提示
				group: "tuoshumrfz_refresh",
				subSkill: {
					refresh: {
						charlotte: true,
						forced: true,
						popup: false,
						trigger: { global: "phaseBefore", player: ["useCardAfter", "respondAfter"] },
						lastDo: true,
						async content(event, trigger, player) {
							whichWayTips.refreshHand(player);
						},
					},
				},
				trigger: { player: ["useCardAfter", "respondAfter"] },
				filter(event, player) {
					const card = event.card;
					if (!card) return false;
					const name = get.name(card);
					if (!name) return false;
					//牌名的字数（如【杀】=1、【顺手牵羊】=4）
					const length = get.translation(name).length;
					//本回合使用 + 打出的牌数（含当前这张）
					const count = player.getHistory("useCard").length + player.getHistory("respond").length;
					if (length !== count) return false;
					return game.hasPlayer(current => current !== player && current.countCards("h",card=>!card.isConnect()) > 0);
				},
				async cost(event, trigger, player) {
					const targetResult = await player
						.chooseTarget({
							filterTarget: (card, player, target) => target !== player && target.countCards("h",card=>!card.isConnect()) > 0,
							selectTarget: 1,
							prompt: get.prompt("tuoshumrfz"),
							prompt2: "你可以连接一名其他角色的一张手牌",
							ai(target) {
								return -get.attitude(player, target);
							},
						})
						.forResult();
					if (!targetResult.targets) return;
					const target = targetResult.targets[0];
					const result = await player
						.choosePlayerCard({ target, position: "h" })
						.set("prompt", `驼术：连接${get.translation(target)}的一张手牌`)
						.set("ai", button => get.value(button.link))
						.forResult();
					if (!result.bool) return;
					event.result = gameUtils.createResult({ bool: true, targets: [target], cards: result.cards });
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					const card = event.cards[0];
					if (!target || !card) return;
					//连接会给牌打上 visible_ 标记（即明置），但 addConnect 本身不会触发引擎的「明置」时机；
					//先完成连接，再补一个自定义时机，让〖驼行〗在“牌已明置”之后能响应
					card.addConnect();
					const showEvent = game.createEvent("tuoshumrfz_connect");
					showEvent.player = target;
					showEvent.cards = [card];
					showEvent.setContent("emptyEvent");
					await showEvent;
				},
			},
		},
	},
});