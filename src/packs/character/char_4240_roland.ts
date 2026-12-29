import { lib, game, get } from "noname";
import { register } from "../hooks.ts";

/**
 * 罗兰（Roland）—— 维多利亚五星狙击干员，梦城堡的引路人。
 *
 * 两个技能都围绕「引路 / 渡人」展开：
 * - 引津：摸三张，自选三张手牌或装备牌交给任意角色（可为自身），
 *   由其选择使用其中一张，再弃掉因此获得的牌；
 *   若其使用的牌指定过与罗兰体力值相同的角色，本次发动视为未发动。
 * - 行津：出牌阶段有其他角色弃置手牌后，弃置一张同点数和的牌以收回那些弃牌。
 */

/** 牌的点数（A=1，J/Q/K=11/12/13）；无点数或点数未知按 0 计。 */
const getPoint = (card: Card, player?: Player | false): number => {
	const number = get.number(card, player);
	return typeof number === "number" && Number.isFinite(number) ? number : 0;
};

/** 一组牌的点数之和。 */
const getPointSum = (cards: Card[]): number => cards.reduce((sum, card) => sum + getPoint(card, false), 0);

register("char_4240_roland", {
	character: {
		sex: "male",
		group: "weimrfz",
		hp: 4,
		pack: "epicSJZX",
		skills: ["yinjinmrfz", "xingjinmrfz"],
		// llm:["deep"]
		llm: "DeepSeek-4.1-Flash",
	},
	characterTranslate: "罗兰",
	title: "行无涯之路",
	intro: "罗兰，梦城堡的引路人，曾带领许多孩子前往无忧的梦乡。如今他为你引路，也期待着在途中找到自己应去的方向。<br>" + "著名童话作家玛丽·乔弗瑞女士的版权代理人，经干员爱丽丝与贝娜介绍以临时干员身份来到罗德岛，凭借丰富的商务谈判、项目运营与后勤管理经验协助处理各项综合事务。他热衷制作甜品、细心照顾梦城堡的孩子们，却很少以“长兄”自居；关于故乡与“怀特”家的往事，仍笼罩在谜团之中。",
	skillInfo: {
		/* -------------------------------- 引津 -------------------------------- */
		yinjinmrfz: {
			skillName: "引津",
			info: "出牌阶段限一次，你可以摸三张牌并选择三张手牌交给一名任意角色，然后其选择使用其中一张牌（目标须合法）并弃置因此获得的牌，若其使用的牌指定过与你体力值相同的角色，此技能视为未发动。",
			skill: {
				audio: ["任命队长", "行动出发"],
				enable: "phaseUse",
				usable: 1,
				async content(event, trigger, player) {
					await player.draw(3).forResult();
					if (player.getCards("he").length < 3) return;

					const chooseResult = await player
						.chooseCardTarget({
							position: "h",
							selectCard: 3,
							selectTarget: 1,
							forced: true,
							prompt: "引津：选择三张手牌和一名角色",
							prompt2: "将这三张牌交给该角色",
							filterTarget(card, owner, target) {
								return target.isIn();
							},
							ai1(card) {
								return 8 - get.value(card, get.player());
							},
							ai2(target) {
								const self = get.player();
								return target === self ? 1 : get.attitude(self, target);
							},
						})
						.forResult();
					const cards: Card[] = (chooseResult.cards ?? []).slice();
					const target: Player | undefined = chooseResult.targets?.[0];
					if (cards.length !== 3 || !target) return;

					// 目标是自己时无需 give，避免多余动画与停顿。
					if (target !== player) {
						await player.give(cards, target);
						if (!target.isAlive()) return;
					} else {
						// 交给自己时把所选三张牌放到手牌区最左边，其余手牌保持原顺序。
						const hand = player.getCards("h");
						const selected = hand.filter(card => cards.includes(card));
						player.sortHandcardOL([...selected, ...hand.filter(card => !cards.includes(card))], true);
					}

					// 只有本次选择并交给目标的三张牌才在「因此获得」的范围内；
					// 目标若已将其中一张用掉，只弃置仍在手里的其余来牌。
					const held = cards.filter(card => target.getCards("h").includes(card));
					if (!held.length) return;

					// 使用前记录体力快照：用牌结算可能改变目标或罗兰的体力，
					//「指定过与你体力值相同的角色」按用牌时的体力值比较。
					const hpSnapshot = new Map<Player, number>();
					for (const current of game.players.concat(game.dead)) hpSnapshot.set(current, current.hp);
					const selfHpBeforeUse = hpSnapshot.get(player);
					const beforeUse = target.getHistory("useCard").slice();

					const usable = held.filter(card => target.hasUseTarget(card));
					if (usable.length) {
						await target
							.chooseToUse({
								position: "h",
								forced: true,
								prompt: "引津：请选择使用其中一张牌（目标须合法）",
								filterCard(card, targetPlayer, useEvent) {
									return held.includes(card) && targetPlayer.getCards("h").includes(card) && lib.filter.filterCard(card, targetPlayer, useEvent);
								},
							})
							.set("norestore", true);
					}

					const usedEvent = target.getHistory("useCard").find(evt => !beforeUse.includes(evt) && Array.isArray(evt.cards) && evt.cards.some(card => cards.includes(card)));
					if (usedEvent && typeof selfHpBeforeUse === "number" && usedEvent.targets?.some(targetx => hpSnapshot.get(targetx) === selfHpBeforeUse)) {
						const stat = player.getStat("skill");
						if (stat && stat.yinjinmrfz) stat.yinjinmrfz = 0;
						game.log(player, "的【引津】视为未发动");
					}

					const remaining = cards.filter(card => target.isAlive() && target.getCards("h").includes(card));
					if (remaining.length) await target.discard({ cards: remaining });
				},
				ai: {
					order: 4,
					result: {
						player() {
							return 1;
						},
					},
				},
			},
		},

		/* -------------------------------- 行津 -------------------------------- */
		xingjinmrfz: {
			skillName: "行津",
			info: "每回合限一次，当有其他角色在任意角色出牌阶段弃置手牌后，你可以弃置一张与其弃置牌点数之和相同点数的牌，然后你获得其的弃置牌。",
			skill: {
				audio: ["进驻设施", "闲置"],
				trigger: { global: "loseAfter" },
				usable: 1,
				filter(event, player) {
					if (event.type !== "discard" || !event.player || event.player === player) return false;
					if (!event.getParent("phaseUse", true)) return false;
					const discarded: Card[] = Array.isArray(event.hs) ? event.hs : [];
					if (!discarded.length) return false;
					// 至少留有一张弃置牌仍在弃牌堆，否则后续无从获得
					if (!discarded.some(card => get.position(card, true) === "d")) return false;
					const sum = getPointSum(discarded);
					if (sum <= 0) return false;
					return player.getCards("he").some(card => getPoint(card, player) === sum && lib.filter.cardDiscardable(card, player));
				},
				async cost(event, trigger, player) {
					const discarded: Card[] = Array.isArray(trigger.hs) ? trigger.hs : [];
					const sum = getPointSum(discarded);
					const discarder = trigger.player;
					event.result = await player
						.chooseCard({
							position: "he",
							selectCard: 1,
							prompt: `行津：是否弃置一张点数为${sum}的牌？`,
							prompt2: `若如此做，你获得${get.translation(discarder)}弃置的${discarded.length}张手牌`,
							filterCard(card) {
								return getPoint(card, player) === sum && lib.filter.cardDiscardable(card, player);
							},
							ai(card) {
								return 10 - get.value(card, get.player());
							},
						})
						.forResult();
				},
				async content(event, trigger, player) {
					// 实际弃牌放在 content：此时 triggerSkill 计数已写入，且罗兰自己弃牌不会触发【行津】。
					const costCards: Card[] = (event.cards ?? []).filter(card => player.getCards("he").includes(card));
					if (!costCards.length) return;
					const discarded: Card[] = Array.isArray(trigger.hs) ? trigger.hs.slice() : [];
					await player.discard({ cards: costCards });
					const gainable = discarded.filter(card => get.position(card, true) === "d");
					if (gainable.length) await player.gain({ cards: gainable, animate: "gain2" });
				},
			},
		},
	},
});
