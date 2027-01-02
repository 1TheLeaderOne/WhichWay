import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";

character("char_129_bluep", { pack: "epicSJZX", sex: "female", hp: 3, group: "yimrfz", skills: ["landu_shixinmrfz", "picaimrfz"] });

skill({
	landu_shixinmrfz: {
		audio: ["作战中1","作战中2"],
		trigger: {
			player: "useCardToPlayered",
		},
		init() {
			lib.translate["landu_shixinmrfz_tag"] = "毒";
		},
		filter(event, player) {
			if (!event.targets || event.targets.length > 1) return false;
			let target = event.targets[0];
			return target !== player && target.countCards("h", card => !card.storage.landu_shixinmrfz) > 0;
		},
		async cost(event, trigger, player) {
			let target = trigger.targets[0];
			event.result = await player
				.choosePlayerCard({target,position:"h"})
				.set("prompt", get.prompt("landu_shixinmrfz"))
				.set("filterButton", button => {
					return !button.link.storage.landu_shixinmrfz;
				})
				.set("complexSelect", true)
				.forResult();
		},
		async content(event, trigger, player) {
			let target = trigger.targets[0];
			let cards = event.cards;
			player.showCards(cards, `${get.translation(player)}因【蚀心】展示了${get.translation(target)}的${get.cnNumber(cards.length)}张牌`);
			game.delay(1);
			cards.forEach(card => {
				card.addGaintag("landu_shixinmrfz_tag");
				card.storage.landu_shixinmrfz = true;
			});
		},
		group: ["landu_shixinmrfz_lose"],
		subSkill: {
			lose: {
				audio: "landu_shixinmrfz",
				charlotte: true,
				forced: true,
				trigger: {
					global: ["loseAfter", "loseAsyncAfter"],
				},

				filter(event, player) {
					return game.players.concat(game.dead).some(current => {
						const evt = event.getl ? event.getl(current) : null;
						return evt && evt.cards && evt.cards.some(card => card.storage.landu_shixinmrfz);
					});
				},

				async content(event, trigger, player) {
					for (const target of game.players.concat(game.dead)) {
						const evt = trigger.getl ? trigger.getl(target) : null;
						if (!evt || !evt.cards) continue;
						const cardsx = evt.cards.filter(card => card.storage.landu_shixinmrfz);
						if (!cardsx.length) continue;
						cardsx.forEach(card => {
							delete card.storage.landu_shixinmrfz;
						});
						await player.gain({ cards: cardsx, animate: "gain2" });
						if (!target.isIn()) continue;

						const { cards } =
							target.countCards("h", card => !card.storage.landu_shixinmrfz) < 1
								? { cards: undefined }
								: await target
										.chooseCard()
										.set("prompt", `是否将一张手牌标记为“毒”并令${get.translation(player)}模一张牌，否则失去一点体力`)
										.set("filterCard", card => !card.storage.landu_shixinmrfz)
										.set("ai", card => {
											if (player.hp < 2) return 114514 - get.value(card);
											return 8 - get.value(card);
										})
										.forResult();
						if (cards) {
							cards.forEach(card => {
								card.addGaintag("landu_shixinmrfz_tag");
								card.storage.landu_shixinmrfz = true;
							});
							player.draw();
						} else target.loseHp();
					}
				},
			},
		},
	},
	picaimrfz: {
		audio: ["作战中3","作战中4"],
		usable: 1,
		trigger: {
			player: "damageBegin3",
		},
		filter(event, player) {
			if (event.num <= 0 || !event.card) return false;
			const suit = get.suit(event.card);
			if (!suit) return false;
			return player.countCards("h", card => get.suit(card) === suit) > 0;
		},
		async cost(event, trigger, player) {
			let str = `若你展示的牌的花色是${get.translation(get.suit(trigger.card))}，则此伤害-1`;
			event.result = await player
				.chooseCard()
				.set("prompt", get.prompt("picaimrfz"))
				.set("prompt2", str)
				.set("filterCard", card => get.suit(card) === get.suit(trigger.card))
				.set("ai", card => {
					let cardx = get.event().cardx;
					if (!cardx) return -114514;
					if (get.suit(cardx) !== get.suit(card)) return -114514;
					return Math.random();
				})
				.set("cardx", trigger.card)
				.forResult();
		},

		async content(event, trigger, player) {
			let source = trigger.source;
			trigger.num--;
			if (source && source.isIn() && source.countCards("h", card => !card.storage.landu_shixinmrfz) > 0) {
				const { cards } = await player
					.choosePlayerCard({
						target: source,
						position: "h",
						forced: true,
					})
					.set("prompt", get.prompt("landu_shixinmrfz"))
					.set("filterButton", button => {
						return !button.link.storage.landu_shixinmrfz;
					})
					.set("complexSelect", true)
					.forResult();
				if (cards) {
					cards.forEach(card => {
						card.addGaintag("landu_shixinmrfz_tag");
						card.storage.landu_shixinmrfz = true;
					});
				}
			}
		},
		ai: {
			threaten: 0.8,
		},
	},
});

translate({
	char_129_bluep: "蓝毒",
	landu_shixinmrfz: "蚀心",
	landu_shixinmrfz_info: "当你使用单一目标的牌指定其他角色为目标后，你可以展示目标角色的一张手牌，并将此牌标记为“毒”，且当其失去“毒”后，你获得之，然后其选择一项：<br>1.将一张手牌标记为“毒”并令你摸一张牌;<br>2.失去一点体力。",
	picaimrfz: "披彩",
	picaimrfz_info: "每回合限一次，当你受到伤害时，你可以展示一张与伤害牌花色相同的牌并令此伤害-1，然后你展示伤害来源一张手牌并标记为“毒”。",
});

characterTitle("char_129_bluep", "<font color = #a52a2a>美丽毒物</font>");
