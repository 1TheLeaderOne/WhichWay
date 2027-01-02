import { game, get, ui } from "noname";
import { register } from "../../hooks.ts";
import "./jiwangkailai.ts";

/**
 * 初旬（Renature）—— 维多利亚五星医疗干员（咒愈师），本名露希拉·奥帕尔。
 *
 * 【观物】围绕牌堆顶的三张牌与牌堆底展开：
 * - 获得其中一张，可以将其中的另一张交给一名其他角色，其余按原相对顺序置于牌堆底；
 * - 若获得的牌与「置底后牌堆最底下的那张牌」类别不同，且仅有一张牌置于牌堆底，
 *   获得一张【继往开来】；
 * - 否则，若本次结算有牌进入弃牌堆（例如交给目标后因技能效果被弃置），获得这些牌并视为【杀】。
 *   若只是条件不满足而没有牌进入弃牌堆，则没有后续效果。
 *
 * 注意【继往开来】是斗地主模式的附属卡牌，只有斗地主模式才会由 mode/doudizhu.js 注入 lib.card。
 * 因此不在这里做顶层检查；真正需要它时（arenaReady 阶段模式牌已载入）再由同目录的
 * `jiwangkailai.ts` 统一按「lib.card 中不存在才加载」处理。
 *
 * 【稚梦】的「每回合首次」以 game.phaseNumber 作为回合标识：第一次成为其他角色使用的伤害牌
 * 目标时即消耗本回合的首次；若其手牌数不大于你则令此牌对你无效，否则将你的手牌补至手牌上限
 * （至多为 5），两种情况都不会顺延到下一次。
 */

const SHA_TAG = "guanwumrfz_sha";

/** 牌堆顶翻开的三张牌中，是否还有牌留在处理区 / 尚未归位。 */
const isPending = (card: Card): boolean => get.position(card, true) === "o";

register("char_4241_renatu", {
	character: {
		sex: "female",
		group: "weimrfz",
		hp: 3,
		pack: "epicSJZX",
		skills: ["guanwumrfz", "zhimengmrfz"],
		llm: "DeepSeek-4.1-Flash",
	},
	characterTranslate: "初旬",
	title: "星野未眠",
	intro:
		"露希拉·奥帕尔，代号初旬，原伦蒂尼姆动物园饲养员，具有丰富的博物学、动物学相关知识及与动物长期相处的经验，现以野外考察员身份加入罗德岛，负责野外感染生物的考察及研究工作。<br>" +
		"她曾自诩是位成熟的大人、明智而理性的现实主义者，如今决定重新做回一个幼稚的梦想家。她相信，只要持之以恒地观察、记录与积累，总有一天能建立起更成熟的生物分类法，搭建起针对感染动物的、更系统性的医疗体系，摸索出与那些不同于我们的生灵共处的方式。",
	translate: {
		[SHA_TAG]: "杀",
	},
	skillInfo: {
		/* -------------------------------- 观物 -------------------------------- */
		guanwumrfz: {
			skillName: "观物",
			info: "出牌阶段限一次，你可以展示牌堆顶的三张牌，然后你获得其中一张牌、可以将其中一张交给一名其他角色并将其余置于牌堆底。若你获得的牌与牌堆底的类别不一致且仅有一张牌置于牌堆底，你获得一张【继往开来】，反之你获得因此进入弃牌堆的牌且此牌视为【杀】。",
			skill: {
				audio: ["作战中1", "作战中4"],
				enable: "phaseUse",
				derivation:["jiwangkailai"],
				usable: 1,
				filter() {
					return true;
				},
				async content(event, trigger, player) {
					// 先放回牌堆顶再取回：既保留「展示牌堆顶三张」的语义，
					// 也能在牌堆不足三张时走引擎自己的洗牌 / 平局流程。
					const cards = get.cards(3, true);
					if (!cards.length) return;
					await player.showCards(cards, "观物：展示牌堆顶的三张牌");
					await game.cardsGotoOrdering(cards);

					/** 将牌置于牌堆底，并用 $throw 展示置底的牌。返回实际置底的牌。 */
					const gotoBottom = async (toBottom: Card[]): Promise<Card[]> => {
						if (!toBottom.length) return [];
						await game.cardsGotoPile(toBottom);
						const placed = toBottom.filter(card => get.position(card, true) === "c");
						if (placed.length) player.$throw(placed, 1000);
						return placed;
					};

					const remain = cards.slice();
					const gainResult = await player
						.chooseCardButton({
							cards: remain.slice(),
							prompt: "观物：选择获得其中一张牌",
							forced: true,
							ai(button) {
								return get.value(button.link, get.player());
							},
						})
						.forResult();
					const gained: Card | undefined = gainResult?.links?.[0];
					if (!gained) {
						// 正常不会走到这里；兜底把牌放回牌堆底，避免滞留在处理区。
						await gotoBottom(cards.filter(isPending));
						return;
					}
					remain.remove(gained);

					// 记录本次结算前弃牌堆的牌，结算后差集即「因此进入弃牌堆的牌」。
					const beforeDiscard = new Set<Card>(Array.from(ui.discardPile.childNodes) as Card[]);
					await player.gain({ cards: [gained], animate: "gain2" });

					// 可以将其中一张交给一名其他角色（可选）：用 chooseButtonTarget 一步完成选牌与选人。
					if (remain.length && game.hasPlayer(current => current !== player && current.isAlive())) {
						const giveResult = await player
							.chooseButtonTarget({
								createDialog: ["观物：你可以将其中一张牌交给一名其他角色（取消则不交出）", remain.slice()],
								selectButton: 1,
								selectTarget: 1,
								filterTarget(card, owner, target) {
									return target !== owner && target.isAlive();
								},
								ai1(button) {
									return 10 - get.value(button.link, get.player());
								},
								ai2(target) {
									return get.attitude(get.player(), target);
								},
							})
							.forResult();
						const giveCard: Card | undefined = giveResult?.links?.[0];
						const target: Player | undefined = giveResult?.targets?.[0];
						if (giveResult?.bool && giveCard && target) {
							remain.remove(giveCard);
							await player.give(giveCard, target);
						}
					}

					// 其余牌保持原来的相对顺序置于牌堆底；若其中某张已因其他效果进入弃牌堆，则不再移动它。
					const rest = remain.filter(card => get.position(card, true) !== "d");
					const placed = await gotoBottom(rest);

					const discarded = (Array.from(ui.discardPile.childNodes) as Card[]).filter(card => !beforeDiscard.has(card));
					const bottom = ui.cardPile.lastChild as Card | null;
					const differentType = !!bottom && get.type2(gained) !== get.type2(bottom);

					if (differentType && placed.length === 1) {
						// 非斗地主模式由同目录的 jiwangkailai.ts 在 arenaReady 时按需载入。
						const reward = game.createCard("jiwangkailai");
						await player.gain({ cards: [reward], animate: "gain2" });
						game.log(player, "获得了", reward);
					} else if (discarded.length) {
						await player.gain({ cards: discarded, animate: "gain2", gaintag: [SHA_TAG] });
						game.log(player, "获得了", discarded, "且这些牌视为【杀】");
					}
				},
				ai: {
					order: 4,
					result: {
						player() {
							return 1;
						},
					},
				},
				group: ["guanwumrfz_sha"],
				subSkill: {
					sha: {
						charlotte: true,
						mod: {
							cardname(card, player, currentname) {
								if (card?.hasGaintag?.(SHA_TAG) || card?.cards?.some((current: Card) => current?.hasGaintag?.(SHA_TAG))) return "sha";
							},
						},
					},
				},
			},
		},

		/* -------------------------------- 稚梦 -------------------------------- */
		zhimengmrfz: {
			skillName: "稚梦",
			info: "锁定技，你的手牌上限始终为4；当你每回合首次成为其他角色使用的伤害牌的目标时，若其手牌数不大于你，此牌对你无效，反之你将手牌补至手牌上限（至多为5）。",
			skill: {
				audio: ["作战中2", "作战中3"],
				forced: true,
				trigger: {
					target: "useCardToTargeted",
				},
				filter(event, player) {
					if (!event.player || event.player === player) return false;
					if (!event.card || !get.is.damageCard(event.card)) return false;
					return player.storage.zhimengmrfz_turn !== game.phaseNumber;
				},
				async content(event, trigger, player) {
					// 「每回合首次」在第一次成为目标时即消耗；即使手牌数条件不满足也不顺延。
					player.storage.zhimengmrfz_turn = game.phaseNumber;
					const source = trigger.player;
					if (!source?.isIn()) return;
					if (source.countCards("h") <= player.countCards("h")) {
						trigger.getParent()?.excluded.add(player);
						game.log(trigger.card, "对", player, "无效");
						return;
					}
					// 反之：将手牌补至手牌上限，至多为 5。
					const limit = Math.min(player.getHandcardLimit(), 5);
					const num = limit - player.countCards("h");
					if (num > 0) {
						await player.draw(num);
						game.log(player, "将手牌补至", get.cnNumber(limit), "张");
					}
				},
				onremove: true,
				mod: {
					maxHandcardFinal(player, num) {
						return 4;
					},
				},
			},
		},
	},
});
