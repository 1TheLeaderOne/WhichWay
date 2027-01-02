import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro, dynamicTranslate } from "../hooks.ts";

character("char_274_astesi", { pack: "epicSJZX", sex: "female", group: "gemrfz", hp: 4, skills: ["tianyimrfz", "huijianmrfz", "bingmingmrfz"] });

skill({
	tianyimrfz: {
		audio: 2,
		mark: true,
		locked: false,
		zhuanhuanji: true,
		marktext: "☯",
		init: function (player, skill) {
			player.storage[skill] = true;
		},
		intro: {
			content: function (storage, player, skill) {
				if (player.storage.tianyimrfz == true) return "观看牌堆顶两张牌，并将其置于牌堆顶或牌堆底"; //阳
				return "进行一次判定，并获得判定牌，本回合此牌视为【闪】，若判定结果为♣，你本局游戏使用【杀】的次数+1（至多+3）"; //阴
			},
		},
		trigger: { global: "phaseJudgeBegin" },
		prompt: function (event, player) {
			let str: string;
			if (player.storage.tianyimrfz == true) {
				str = "观看牌堆顶两张牌，并将其置于牌堆顶或牌堆底"; //阳
			} else {
				str = "进行一次判定，并获得判定牌，本回合此牌视为【闪】，若判定结果为♣，你本局游戏使用【杀】的次数+1（至多+3）"; //阴
			}
			return "【天仪】:你可以" + str;
		},
		async callback(event, trigger, player) {
			if (event.judgeResult.suit == "club") {
				if (player.countMark("tianyimrfz_shacount") < 3) player.addMark("tianyimrfz_shacount", 1, false);
			}
			player.gain({ cards: [event.card], animate: "gain2" }).gaintag.add("tianyimrfz");
			player.addTempSkill("tianyimrfz_remove", "phaseEnd");
		},
		async content(event, trigger, player) {
			if (player.storage.tianyimrfz) await player.chooseToGuanxing(2);
			else
				await player
					.judge({
						judge: function (card) {
							if (get.suit(card) == "club") return 0;
							return -4;
						},
					})
					.set("callback", lib.skill.tianyimrfz.callback);
			player.changeZhuanhuanji("tianyimrfz");
		},
		mod: {
			cardUsable: function (card, player, num) {
				if (card.name == "sha") return num + player.countMark("tianyimrfz_shacount");
			},
		},
		subSkill: {
			shacount: {
				charlotte: true,
				intro: {
					content: "使用【杀】的次数+#",
				},
			},
			remove: {
				onremove: function (player) {
					player.removeGaintag("tianyimrfz");
				},
				charlotte: true,
				mod: {
					cardname: function (card, player, name) {
						if (card.hasGaintag("tianyimrfz")) return "shan";
					},
				},
			},
		},
	},
	huijianmrfz: {
		audio: 2,
		trigger: { player: "useCard2" },
		filter: function (event, player) {
			if (!event.targets || event.targets.length > 1) return false;
			if (!player.hasUseTarget(event.card, true, false)) return false;
			if (player.storage.tianyimrfz !== false) return false;
			if (!player.isPhaseUsing()) return false;
			if (player.getCardUsable("sha") < 1) return false;
			//@ts-ignore
			return get.type(event.card) == "trick" || get.type(event.card) == "basic";
		},
		usable: 1,
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					selectTarget: [1, player.getCardUsable("sha")],
					prompt: get.prompt("huijianmrfz"),
					prompt2: "为" + get.translation(trigger.card) + "增加至多" + player.getCardUsable("sha") + "个目标",
					filterTarget: function (card, player, target) {
						return !_status.event.sourcex.includes(target) && player.canUse(_status.event.card, target);
					},
				})
				.set("sourcex", trigger.targets)
				.set("ai", function (target) {
					let player = _status.event.player;
					return get.effect(target, _status.event.card, player, player);
				})
				.set("card", trigger.card)
				.setHiddenSkill(event.name)
				.forResult();

			if (result.targets) {
				if (!event.isMine() && !event.isOnline()) game.delayx();
				for (let i = 0; i < result.targets.length; i++) {
					trigger.targets.push(result.targets[i]);
					player.line(result.targets[i]);
				}
				//@ts-ignore
				player.logSkill("huijianmrfz");
				player.addMark("huijianmrfz_minus", result.targets.length, false);
				player.addTempSkill("huijianmrfz_minus", "phaseUseAfter");
			} else {
				player.storage.counttrigger.huijianmrfz--;
			}
		},
		subSkill: {
			minus: {
				onremove: function (player) {
					//技能与标记名都是 huijianmrfz，写成 huijuanmrfz 会让标记永远清不掉
					player.removeMark("huijianmrfz_minus", player.countMark("huijianmrfz_minus"), false);
				},
				charlotte: true,
				mod: {
					cardUsable: function (card, player, num) {
						if (card.name == "sha") return num - player.countMark("huijianmrfz_minus");
					},
				},
			},
		},
	},
	bingmingmrfz: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter: function (event, player) {
			if (
				!game.findPlayer(function (current) {
					return current.name == "char_135_halo";
				})
			)
				return false;
			return game.roundNumber == 2;
		},
		forced: true,
		async content(event, trigger, player) {
			const target = game.findPlayer(function (current) {
				return current.name == "char_135_halo";
			});
			if (!target) return;
			const num1 = player.countCards("h") - target.countCards("h");
			const num2 = player.getHandcardLimit() - target.getHandcardLimit();
			if (num1 > 0) {
				await player.chooseToDiscard({ forced: true, prompt: "【病鸣】:请弃置" + num1 + "张手牌，将手牌调整至" + target.countCards("h") + "张", selectCard: num1 });
				//@ts-ignore
			} else if (num1 < 0) await player.drawTo(target.countCards("h"));
			if (num2 != 0) {
				player.addMark("bingmingmrfz", -num2, false);
			}
		},
		mod: {
			maxHandcard: function (player, num) {
				return num + player.countMark("bingmingmrfz");
			},
		},
	},
});

translate({
	char_274_astesi: "星极",
	tianyimrfz: "天仪",
	tianyimrfz_info: "转换技，一名角色的判定阶段，你可以，阳：观看牌堆顶两张牌，并将其置于牌堆顶或牌堆底；阴：进行一次判定，并获得判定牌，本回合此牌视为【闪】，若判定结果为♣，你本局游戏使用【杀】的次数+1（至多+3）。",
	huijianmrfz: "辉剑",
	huijianmrfz_info: "出牌阶段限一次，当你使用单一目标的基本和普通锦囊牌选择目标后，若【天仪】状态为阴，你可以令此牌额外指定任意名（至多为你本回合剩余使用【杀】的次数）其他角色为目标（目标必须合法），然后你本阶段减少等量使用【杀】的次数。",
	bingmingmrfz: "病鸣",
	bingmingmrfz_info: "锁定技，第二轮开始时，若场上有星源，你将手牌和手牌上限调整至与其一致。",
});

characterIntro("char_274_astesi", "星极，哥伦比亚某神秘学组织的会员，经由合作协议被派驻至莱茵生命，职位为文献学顾问。由于共发性矿石病与妹妹一起来到罗德岛，在进行矿石病治疗期间通过测试成为干员。可使用独特的剑技，对近战目标造成类似法术的攻击效果。");

dynamicTranslate("tianyimrfz", function (player) {
	if (player.storage.tianyimrfz)
		return "转换技，一名角色的判定阶段，你可以，<span class=thundertext>阳：观看牌堆顶两张牌，并将其置于牌堆顶或牌堆底；</span><font color=#696969>阴：进行一次判定，并获得判定牌，本回合此牌视为【闪】，若判定结果为♣，你本局游戏使用【杀】的次数+1（至多+3）。</font>";
	return "转换技，一名角色的判定阶段，你可以，<font color=#696969>阳：观看牌堆顶两张牌，并将其置于牌堆顶或牌堆底；</span><span class=thundertext>阴：进行一次判定，并获得判定牌，本回合此牌视为【闪】，若判定结果为♣，你本局游戏使用【杀】的次数+1（至多+3）。</font>";
});
