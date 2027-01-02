import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";

character("char_1035_wisdel", { pack: "legendSJZX", sex: "female", group: "bamrfz", hp: 3, skills: ["yuximrfz", "haolimrfz", "shezumrfz"] });

skill({
	yuximrfz: {
		mod: {
			globalTo(from, to, distance) {
				let cards = to.getCards("s", function (card) {
					return card.hasGaintag("yuximrfzx");
				});
				if (cards.length) return distance + 2;
			},
		},
		marktext: "死魂灵",
		intro: {
			mark: function (dialog, storage, player) {
				let cards = player.getCards("s", function (card) {
					return card.hasGaintag("yuximrfzx");
				});
				if (cards && cards.length > 0) dialog.addAuto("其他角色计算与你的距离+2");
				else return `没有‘死魂灵’`;
				if (game.me == player) dialog.addAuto(cards);
				else dialog.addAuto(`共有${cards.length}张牌`);
			},
		},
		onremove: function (player, skill) {
			let cards = player.getCards("s", function (card) {
				return card.hasGaintag("yuximrfzx");
			});
			if (cards.length) {
				for (const card of cards) {
					//@ts-ignore
					card.destroyed = "special";
					delete card.storage.yuximrfzx;
				}
				game.cardsGotoSpecial(cards);
				player.$throw(cards, 1000);
				game.log(cards, "被销毁");
			}
		},
		audio: ["选中干员1","行动出发"],
		forced: true,
		trigger: { global: "roundStart" },
		async content(event, trigger, player) {
			//@ts-ignore
			lib.skill.yuximrfz.onremove(player, "yuximrfz");
			let cards:any[] = [],
				nature = ["fire", "thunder"];
			for (let i = 0; i < player.maxHp; i++) {
				let name = lib.inpile
					.filter(name => {
						return get.type(name) == "trick" || get.type(name) == "basic";
					})
					.randomGet();
				cards.push(game.createCard(name, lib.suit.randomGet(), Math.floor(Math.random() * 13) + 1, name == "sha" ? nature.randomGet() : undefined));
			}
			cards.map(card => {
				card.storage.yuximrfzx = true;
			});
			game.log(player, "将", cards.length, "张牌置于在武将牌上");
			//@ts-ignore
			player.loseToSpecial(cards, "yuximrfzx");
			player.markSkill("yuximrfz");
		},
		group: ["yuximrfz_destroy"],
		subSkill: {
			destroy: {
				trigger: {
					player: ["loseEnd", "equipEnd", "addJudgeEnd", "gainEnd", "loseAsyncEnd", "addToExpansionEnd"],
				},
				direct: true,
				charlotte: true,
				filter: function (event, player) {
					let evt = event.getl(player);
					if (!evt || !evt.cards) return false;
					for (let i of evt.cards) {
						if (i.storage.yuximrfzx == true) return true;
					}
					return false;
				},
				async content(event, trigger, player) {
					let cards:Card[] = [];
					let evt = trigger.getl(player);
					if (evt && evt.cards) {
						for (let i of evt.cards) {
							if (i.storage.yuximrfzx == true) {
								cards.push(i);
								//@ts-ignore
								i.destroyed = "special";
								delete i.storage.yuximrfzx;
							}
						}
					}
					if (cards.length) game.cardsGotoSpecial(cards);
					game.log(cards, "被销毁了");
					//@ts-ignore
					if (Math.random() > 0.5) player.logSkill("yuximrfz");
				},
			},
		},
	},
	haolimrfz: {
		audio: ["作战中2","作战中4"],
		trigger: { player: "useCardAfter" },
		compare(card1, card2) {
			if (get.suit(card1) == get.suit(card2)) return true;
			if (get.number(card1) == get.number(card2)) return true;
			if (get.name(card1) == get.name(card2)) return true;
			return false;
		},
		direct: true,
		filter(event, player) {
			let cards = player.getCards("s", function (card) {
				return card.hasGaintag("yuximrfzx");
			});
			if (cards.length < 1) return false;
			if (!player.isPhaseUsing()) return false;
			if (event.card.storage.yuximrfzx == true) return false;
			//@ts-ignore
			if (get.type(event.card) == "equip" || get.type(event.card) == "delay") return false;
			for (let i of cards) {
				if (lib.skill.haolimrfz.compare(i, event.card)) return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			const { cards } = await player
				.chooseCard({ position: "s" })
				.set("filterCard", card => card.hasGaintag("yuximrfzx") && lib.skill.haolimrfz.compare(card, trigger.card))
				.set("prompt", `【好礼】:你可以弃置一张‘死魂灵’，视为使用一张${get.translation(get.name(trigger.card))}`)
				.set("ai", card => get.value(trigger.card) - get.value(card))
				.forResult();
			if (!cards) return;
			player.discard({ cards });
			player.chooseUseTarget({ card: get.autoViewAs({ name: get.name(trigger.card), isCard: true }), forced: true, addCount: false });
		},
	},
	shezumrfz: {
		audio: ["作战中1","部署2"],
		trigger: { source: "damageEnd" },
		filter(event, player) {
			let cards = player.getCards("s", function (card) {
				return card.hasGaintag("yuximrfzx");
			});
			return (
				//@ts-ignore
				event.getParent().name != "shezumrfz" &&
				event.player.isIn() &&
				cards &&
				cards.length > 0 &&
				game.hasPlayer(current => {
					return current != player && current != event.player && get.distance(event.player, current) <= 3;
				})
			);
		},
		direct: true,
		async content(event, trigger, player) {
			const { cards, targets } = await player
				.chooseCardTarget({
					prompt: `【射祖】:你可以弃置一张‘死魂灵’并对一名距离${get.translation(trigger.player)}不大于3的角色（不能是你或${get.translation(trigger.player)}）造成一点火焰伤害`,
					filterCard(card) {
						return card.hasGaintag("yuximrfzx");
					},
					position: "s",
					filterTarget(card, player, target) {
						let damaged = _status.event.targetx;
						return target != player && target != damaged && get.distance(damaged, target) <= 3;
					},
					ai1: card => 8 - get.value(card),
					ai2: target => get.damageEffect(target, player, player, "fire"),
				})
				.set("targetx", trigger.player)
				.forResult();
			if (cards && targets) {
				//@ts-ignore
				player.logSkill("shezumrfz", targets[0]);
				player.discard({ cards: cards });
				targets[0].damage({ source: player, nature: "fire" });
			}
		},
	},
});

translate({
	char_1035_wisdel: "维什戴尔",
	yuximrfz: "余息",
	yuximrfz_info: "锁定技。<br>①每轮开始时，你销毁所有的‘死魂灵’，然后你从游戏外获得等同于你体力上限张点数、花色和牌名（仅普通锦囊和基本牌）随机的牌，并将其置于你的武将牌上，称之为‘死魂灵’，你可以如手牌般使用或打出‘死魂灵’。<br>②‘死魂灵’离开你的区域后销毁之。<br>③当你有‘死魂灵’时，其他角色计算与你的距离+2。",
	haolimrfz: "好礼",
	haolimrfz_info: "出牌阶段，当你使用一张普通锦囊或基本牌后，若此牌点数、花色或牌名与‘死魂灵’相同且不是‘死魂灵’，你可以弃置一张对应的‘死魂灵’并视为使用一张与此牌牌名相同的牌（不计入次数限制）。",
	shezumrfz: "射祖",
	shezumrfz_info: "当你不因此技能造成伤害后，你可以弃置一张‘死魂灵’，然后选择一名与受伤角色距离不大于3的角色（不能是你或受伤角色），对其造成一点火焰伤害。",
});

characterTitle("char_1035_wisdel", "<font color=#00868B>大议长</font>");

characterIntro("char_1035_wisdel", '<span style="text-decoration:line-through">丁真戴尔</span>维什戴尔，萨卡兹雇佣兵领袖W，现正式更名为维什戴尔。于伦蒂尼姆战争期间，与罗德岛伦蒂尼姆特别行动队紧密合作，数度阻遏军事委员会的行动。<br>【权限记录】<br>我们紧急更新了与维什戴尔的战略合作条款，具体条目您可以考虑是否亲自一一核对。您一定已经很清楚，我们未来与她的合作只会越来越紧密。这绝不仅仅关乎她自己。');
