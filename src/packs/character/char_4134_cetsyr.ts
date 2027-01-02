import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro, addAchievement } from "../hooks.ts";
import { recording, isLocalPlayer, inIdentityMode, isUnlocked, unlockAchievement } from "../../achievement/helpers.ts";
import { boundCards } from "../../nonameEx/custom/boundCards/index.ts";

character("char_4134_cetsyr", { pack: "legendSJZX", sex: "female", group: "luomrfz", hp: 3, skills: ["duanzhangmrfz", "chenaimrfz", "canxiangmrfz"] });

/** 当前应作为【断章】镜像来源的手牌（另一名绑定角色的手牌）。 */
function getDuanzhangSources(player: Player): Card[] {
	const storage = player.storage.duanzhangmrfz;
	if (!storage || storage.length <= 1) return [];
	const target = game.findPlayer(current => storage.includes(current));
	if (!target) return [];
	const cards: Card[] = [];
	for (const i of target.storage.duanzhangmrfz) {
		if (i == player || i.countCards("h") == 0) continue;
		for (const j of i.getCards("h")) cards.push(j);
	}
	return cards;
}

skill({
	duanzhangmrfz: {
		intro: {
			mark: function (dialog, storage, player) {
				let players = player.storage.duanzhangmrfz.slice().filter(target => target != player);
				if (players && players.length > 0) {
					dialog.addAuto("这一次我不会离开了...");
					players = players.map(i => i.name);
					dialog.addSmall([players, "character"]);
				} else return "没有【断章】角色";
			},
		},
		audio: ["作战中1","作战中2"],
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		onremove: true,
		filter: function (event, player) {
			return game.hasPlayer(current => current != player) && (event.name != "phase" || game.phaseNumber == 0);
		},
		async content(event, trigger, player) {
			const { targets } = await player
				.chooseTarget({
					forced: true,
				})
				.set("prompt", `【断章】:请选择【断章】目标`)
				.set("filterTarget", lib.filter.notMe)
				.set("ai", target => {
					let att = get.attitude(_status.event.player, target);
					if (att > 0) return att + 1;
					if (att == 0) return Math.random();
					return att;
				})
				.forResult();
			if (!targets) return;
			let target = targets[0];
			if (!player.storage.duanzhangmrfz) player.storage.duanzhangmrfz = [];
			if (!target.storage.duanzhangmrfz) target.storage.duanzhangmrfz = [];
			player.storage.duanzhangmrfz.addArray([target, player]);
			target.storage.duanzhangmrfz.addArray([target, player]);
			player.markSkill("duanzhangmrfz");
			player.line(target);
			for (let i of player.storage.duanzhangmrfz) {
				if (i != player) i.addSkill("canxiangmrfz_nodelay");
				i.addSkill("duanzhangmrfz_eff1");
			}
		},
		group: ["duanzhangmrfz_clear"],
		subSkill: {
			clear: {
				silent: true,
				forced: true,
				charlotte: true,
				trigger: { global: "dieAfter" },
				forceDie: true,
				filter(event, player) {
					return event.player.hasSkill("duanzhangmrfz_eff1");
				},
				async content(event, trigger, player) {
					for (let i of game.players) {
						if (!i.storage.duanzhangmrfz) continue;
						if (i.storage.duanzhangmrfz.includes(trigger.player)) i.storage.duanzhangmrfz.remove(trigger.player);
					}
				},
			},
			eff1: {
				silent: true,
				forced: true,
				charlotte: true,
				trigger: {
					global: ["loseEnd", "equipEnd", "addJudgeEnd", "gainEnd", "loseAsyncEnd", "addToExpansionEnd", "duanzhangmrfzAfter"],
				},
				filter(event, player) {
					return (player.storage.duanzhangmrfz && player.storage.duanzhangmrfz.length > 1) ^ Number(player.hasSkill("duanzhangmrfz_group"));
				},
				async content(event, trigger, player) {
					if (player.storage.duanzhangmrfz && player.storage.duanzhangmrfz.length > 1) {
						const cards = getDuanzhangSources(player);
						if (cards.length < 1) return;
						boundCards.sync(player, { tag: "duanzhangmrfz", sources: cards });
						player.addSkill("duanzhangmrfz_group");
					} else player.removeSkill("duanzhangmrfz_group");
				},
			},
			group: {
				charlotte: true,
				group: ["duanzhangmrfz_eff_use", "duanzhangmrfz_eff_lose"],
				trigger: {
					global: ["addJudgeAfter", "gainAfter", "loseAfter", "loseAsyncAfter", "cardsDiscardAfter", "equipAfter"],
				},
				forced: true,
				silent: true,
				filter: function (event, player) {
					if (event.name == "gain") return event.cards.length;
					let cards = event.getd();
					return cards.length;
				},
				onremove: function (player) {
					boundCards.clear(player, "duanzhangmrfz");
				},
				async content(event, trigger, player) {
					let cards: Card[] = [];
					let idList = player.getCards("s", card => card.hasGaintag("duanzhangmrfz")).map(i => i._cardid);
					let target = game.findPlayer(current => {
						return player.storage.duanzhangmrfz.includes(current);
					});
					if (!target) return;
					for (let i of target.storage.duanzhangmrfz) {
						if (i.countCards("h") == 0) continue;
						if (i == player) continue;
						for (let j of i.getCards("h")) {
							if (idList.includes(j.cardid)) continue;
							cards.push(j);
						}
					}
					if (cards.length) boundCards.add(player, { tag: "duanzhangmrfz", sources: cards });
				},
			},
			eff_use: {
				trigger: {
					player: ["useCardBefore", "respondBefore"],
				},
				charlotte: true,
				forced: true,
				popup: false,
				firstDo: true,
				filter: function (event, player) {
					let cards = player.getCards("s", card => card.hasGaintag("duanzhangmrfz") && card._cardid);
					return (
						event.cards &&
						event.cards.some(card => {
							return cards.includes(card);
						})
					);
				},
				async content(event, trigger, player) {
					let idList = player.getCards("s", card => card.hasGaintag("duanzhangmrfz")).map(i => i._cardid);
					let cards: Card[] = [];
					let target = game.findPlayer(current => {
						return player.storage.duanzhangmrfz.includes(current);
					});
					if (!target) return;
					for (let i of target.storage.duanzhangmrfz) {
						if (i.countCards("h") == 0) continue;
						if (i == player) continue;
						for (let j of i.getCards("h")) {
							if (!idList.includes(j.cardid)) continue;
							cards.push(j);
						}
					}
					let cards2: Card[] = [];
					for (let card of trigger.cards) {
						let cardx = cards.find(cardx => cardx.cardid == card._cardid);
						if (cardx) cards2.push(cardx);
					}
					let cards3 = trigger.cards.slice();
					trigger.cards = cards2;
					trigger.card.cards = cards2;
					boundCards.remove(player, cards3);
				},
			},
			eff_lose: {
				trigger: {
					global: ["loseEnd", "equipEnd", "addJudgeEnd", "gainEnd", "loseAsyncEnd", "addToExpansionEnd", "cardsGotoOrderingBegin"],
				},
				charlotte: true,
				forced: true,
				popup: false,
				firstDo: true,
				filter: function (event, player) {
					let idList = player.getCards("s", card => card.hasGaintag("duanzhangmrfz")).map(i => i._cardid);
					return (
						event.cards &&
						event.cards.some(card => {
							return idList.includes(card.cardid);
						})
					);
				},
				async content(event, trigger, player) {
					let cards2;
					let idList: string[] = [];
					let target = game.findPlayer(current => {
						return player.storage.duanzhangmrfz.includes(current);
					});
					if (!target) return;
					for (let i of target.storage.duanzhangmrfz) {
						if (i.countCards("h") == 0) continue;
						if (i == player) continue;
						for (let j of i.getCards("h")) {
							idList.add(j.cardid);
						}
					}
					cards2 = player.getCards("s", card => {
						return card.hasGaintag("duanzhangmrfz") && !idList.includes(card._cardid);
					});
					boundCards.remove(player, cards2);
				},
			},
		},
	},
	chenaimrfz: {
		audio: ["作战中3","作战中4"],
		trigger: {
			player: ["useCardAfter", "respondAfter"],
		},
		direct: true,
		filter: function (event, player) {
			if (
				player.getHistory("custom", function (evt) {
					return evt.chenaimrfz_type == get.type2(event.card);
				}).length > 0
			)
				return false;
			return event.cards.filterInD().length > 0;
		},
		async content(event, trigger, player) {
			const { targets } = await player
				.chooseTarget(
					// get.prompt("chenaimrfz"),
					// "将" + get.translation(trigger.cards) + "交给一名其他角色",
					// function (card, player, target) {
					// 	return target != player;
					// }
					{
						prompt: get.prompt("chenaimrfz"),
						prompt2: "将" + get.translation(trigger.cards) + "交给一名其他角色",
						filterTarget: lib.filter.notMe,
					}
				)
				.set("ai", function (target) {
					if (target.hasJudge("lebu")) return 0;
					let att = get.attitude(_status.event.player, target),
						name = _status.event.cards[0].name;
					if (att < 3) return 0;
					if (_status.event.player.storage.duanzhangmrfz && _status.event.player.storage.duanzhangmrfz.includes(target) && att > 0) att += 10;
					if (target.hasSkillTag("nogain")) att /= 10;
					if (name === "sha" && target.hasSha()) att /= 5;
					if (name === "wuxie" && target.needsToDiscard(_status.event.cards)) att /= 5;
					return att / (1 + get.distance(player, target, "absolute"));
				})
				.set("cards", trigger.cards)
				.forResult();
			if (!targets) return;
			player.logSkill("chenaimrfz", targets[0]);
			targets[0].gain({ cards: trigger.cards.filterInD(), animate: "gain2" });
			player.getHistory("custom").push({ chenaimrfz_type: get.type2(trigger.card) });
			if (player.storage.duanzhangmrfz && player.storage.duanzhangmrfz.includes(targets[0])) targets[0].draw();
		},
	},
	canxiangmrfz: {
		mod: {
			targetEnabled: function (card: Card, player, target) {
				if (get.type(card) == "delay") {
					return false;
				}
			},
		},
		audio: ["选中干员1","选中干员2"],
		forced: true,
		trigger: { global: "damageBegin4" },
		filter(event, player) {
			let storage = player.storage.duanzhangmrfz;
			if (event.player != player && (!storage || !storage.includes(event.player))) return false;
			return event.hasNature();
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		group: "canxiangmrfz_die",
		subSkill: {
			die: {
				silent: true,
				forced: true,
				charlotte: true,
				trigger: { player: "dieAfter" },
				firstDo: true,
				forceDie: true,
				async content(event, trigger, player) {
					let storage = player.storage.duanzhangmrfz;
					for (let i of storage) {
						if (!i.storage.duanzhangmrfz) continue;
						if (i.storage.duanzhangmrfz.length <= 2) i.removeSkill("canxiangmrfz_nodelay");
						else i.storage.duanzhangmrfz.remove(player);
					}
				},
			},
			nodelay: {
				mark: true,
				intro: {
					content: "属性伤害无效；无法成为延时锦囊牌的目标",
				},
				mod: {
					targetEnabled: function (card: Card, player, target) {
						if (get.type(card) == "delay") {
							return false;
						}
					},
				},
				ai: {
					nofire: true,
					nothunder: true,
					effect: {
						target(card, player, target, current) {
							if (get.tag(card, "natureDamage")) {
								return "zeroplayertarget";
							}
							if (get.type(card) == "trick" && get.tag(card, "damage")) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
		ai: {
			nofire: true,
			nothunder: true,
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "natureDamage")) {
						return "zeroplayertarget";
					}
					if (get.type(card) == "trick" && get.tag(card, "damage")) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
});

translate({
	char_4134_cetsyr: "魔王",
	duanzhangmrfz: "断章",
	duanzhangmrfz_info: "锁定技，游戏开始时，你选择一名其他角色，你可以如手牌般使用其的手牌，其也可以如手牌般使用你的手牌。",
	chenaimrfz: "尘埃",
	chenaimrfz_info: "每回合每种类型的牌限一次，当你使用或打出的一张普通锦囊或基本牌结算完毕后，你可以将此牌交给一名其他角色，若该角色是你【断章】选择的角色，其摸一张牌。",
	canxiangmrfz: "残响",
	canxiangmrfz_info: "锁定技，你和【断章】选择的角色获得如下效果：<br>1.属性伤害对你无效；<br>2.你不能成为延时锦囊牌的目标。",
});

characterTitle("char_4134_cetsyr", "<font color=#00868B>文明的存续</font>");

characterIntro("char_4134_cetsyr", "特蕾西娅，卡兹戴尔移动城市的建立者，卡兹戴尔军事委员会创始人之一，巴别塔组织的创立者，曾是卡兹戴尔的最高领袖。执政期间，她致力于推进医疗、教育、城市基础建设等事业，多次带领萨卡兹击退了外敌的入侵，并且在外交工作中颇有建树。后于卡兹戴尔与维多利亚的战争中身亡。<br>该人事档案留存在罗德岛人事部封存的资料库中。");

// ———— 光荣之路成就 ————
addAchievement({
	id: "juebushiyanmrfz",
	name: "绝不食言",
	image: "ext:WhichWay/image/gloryroad/juebushiyan_mrfz.png",
	intro: "一份与罗德岛继续同行的承诺，这是现在的她唯一能给予你的东西。你知道她一定会践行诺言。",
	hidden: true,
	relation: "char_4134_cetsyr",
	order: 2,
	skill: {
		trigger: { player: "duanzhangmrfzAfter" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_4134_cetsyr" || isUnlocked("juebushiyanmrfz")) return false;
			if (event.player !== player) return false;
			const linked = player.storage?.duanzhangmrfz;
			if (!Array.isArray(linked)) return false;
			return linked.some((target: any) => target && target.name === "char_1037_amiya3");
		},
		async content(event, trigger, player) {
			unlockAchievement("juebushiyanmrfz");
		},
	},
});
