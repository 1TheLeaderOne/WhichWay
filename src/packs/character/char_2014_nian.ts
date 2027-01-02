import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";

character("char_2014_nian", { pack: "legendSJZX", sex: "female", group: "suimrfz", hp: 4, skills: ["zhujimrfz", "tongyinmrfz", "tieyumrfz"] });

skill({
	zhujimrfz: {
		audio: ["选中干员2","作战中3"],
		trigger: {
			player: ["phaseDrawAfter", "phaseJieshuAfter"],
		},
		direct: true,
		filter: function (event, player) {
			return player.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			let result;
			result = await player
				.chooseToDiscard({ position: "he", prompt: get.prompt("zhujimrfz"), prompt2: "【铸极】:你可以重铸一张牌" })
				.set("ai", function (card) {
					return 6 - get.value(card);
				})
				.forResult();
			if (result.cards) player.draw();
			if (result.cards && get.type(result.cards[0]) == "equip") {
				player.draw();
				//@ts-ignore
				player.logSkill("zhujimrfz");
			} else if (result.cards) {
				//@ts-ignore
				player.logSkill("zhujimrfz");
			}
		},
	},
	tongyinmrfz: {
		audio: ["部署1","作战中2"],
		trigger: { player: "damageEnd" },
		filter: function (event, player) {
			return event.source != undefined && event.source != player;
		},
		usable: 1,
		logTarget: "source",
		check: function (event, player) {
			return get.attitude(player, event.source) < 2;
		},
		async content(event, trigger, player) {
			const source = trigger.source;
			if (!source) return;
			if (!source.hasSkill("fengyin")) source.addTempSkill("fengyin", { global: "phaseEnd" });
			const x = Math.max(player.getDamagedHp(), 1);
			const basicLabel = `弃置${get.cnNumber(x)}张基本牌`;
			const nonBasicLabel = "弃置一张非基本牌";
			const controls: string[] = [];
			if (source.getCards("he", card => get.type(card) === "basic").length >= x) controls.push(basicLabel);
			if (source.getCards("he", card => get.type(card) !== "basic").length > 0) controls.push(nonBasicLabel);
			if (!controls.length) return;
			let choice = controls[0];
			if (controls.length > 1) {
				const chosen = await source
					.chooseControl({ controls })
					.set("prompt", "【铜印】:请选择一项")
					.set("ai", () => controls.length - 1)
					.forResult();
				if (!chosen.control || chosen.control === "cancel2") return;
				choice = chosen.control;
			}
			if (choice === basicLabel) {
				await source
					.chooseToDiscard({
						position: "he",
						forced: true,
						selectCard: x,
						filterCard: card => get.type(card) === "basic",
						prompt: `【铜印】:请选择弃置${get.cnNumber(x)}张基本牌`,
					})
					.set("ai", card => 6 - get.value(card))
					.forResult();
			} else {
				await source
					.chooseToDiscard({
						position: "he",
						forced: true,
						selectCard: 1,
						filterCard: card => get.type(card) !== "basic",
						prompt: "【铜印】:请选择弃置一张非基本牌",
					})
					.set("ai", card => 6 - get.value(card))
					.forResult();
			}
		},
		ai: {
			threaten: 0.5,
			expose: 0.4,
		},
	},
	tieyumrfz: {
		intro: {
			content: "使用【杀】的次数+#；可令大于一的伤害改为一#次",
		},
		audio: ["完成高难行动","编入队伍"],
		trigger: { global: "useCard" },
		filter: function (event, player) {
			//@ts-ignore
			return event.player !== player && player.countMark("tieyumrfz_clear2") < 2 && get.type(event.card) == "equip";
		},
		check: function (event, player) {
			return get.attitude(player, event.player) > 2;
		},
		async content(event, trigger, player) {
			if (trigger.player.getDamagedHp() > 0) trigger.player.recover();
			else trigger.player.changeHujia();
			trigger.player.addSkill(["tieyumrfz_sha", "tieyumrfz_damage", "tieyumrfz_clear"]);
			trigger.player.addMark("tieyumrfz");
			player.addMark("tieyumrfz_clear2", 1);
		},
		group: "tieyumrfz_clear2",
		subSkill: {
			sha: {
				charlotte: true,
				mod: {
					cardUsable: function (card, player, num) {
						if (card.name == "sha") return num + player.countMark("tieyumrfz");
					},
				},
			},
			damage: {
				direct: true,
				trigger: { player: "damageBegin3" },
				filter: function (event, player) {
					return event.num > 1 && player.countMark("tieyumrfz_damage") < player.countMark("tieyumrfz");
				},
				async content(event, trigger, player) {
					trigger.num = 1;
					//@ts-ignore
					player.logSkill("tieyumrfz");
					player.addMark("tieyumrfz_damage");
				},
			},
			clear: {
				silent: true,
				direct: true,
				charlotte: true,
				firstDo: true,
				trigger: { global: "roundStart" },
				async content(event, trigger, player) {
					player.removeSkill("tieyumrfz_damage");
					player.removeSkill("tieyumrfz_sha");
					player.removeSkill("tieyumrfz_clear");
					player.removeMark("tieyumrfz", player.countMark("tieyumrfz"));
					player.removeMark("tieyumrfz_damage", player.countMark("tieyumrfz_damage"));
				},
			},
			clear2: {
				silent: true,
				direct: true,
				charlotte: true,
				trigger: { global: "roundStart" },
				filter: function (event, player) {
					return player.hasMark("tieyumrfz_clear2");
				},
				async content(event, trigger, player) {
					player.removeMark("tieyumrfz_clear2", player.countMark("tieyumrfz_clear2"));
				},
			},
		},
		ai: {
			threaten: 1.2,
			expose: 0.8,
		},
	},
});

translate({
	char_2014_nian: "年",
	zhujimrfz: "铸极",
	zhujimrfz_info: "摸牌阶段和回合结束阶段结束时，你可以重铸一张牌，若你重铸的是装备牌，你摸一张牌。",
	tongyinmrfz: "铜印",
	tongyinmrfz_info: "每回合限一次，当你受到伤害后，你可以令伤害来源本回合所有非锁定技失效，然后其需要选择弃置X张基本牌或一张非基本牌。（X=你已损失的体力值，X至少为1）",
	tieyumrfz: "铁御",
	tieyumrfz_info: "每轮限两次，当一名其他角色使用装备牌时，你可以令其回复一点体力（若其已损失体力值为0，则改为获得一点护甲），本轮获得以下效果:使用【杀】的次数+1;受到大于1的伤害时，将此伤害改为1。",
});

characterTitle("char_2014_nian", "<font color=#FFA500>地生五金</font>");

characterIntro("char_2014_nian", "年，无业游民，熟习各类金属工艺，拥有与身份不符的渊博冶金知识。现凭访客身份逗留于罗德岛，偶尔为罗德岛的金属加工项目提供建议。声称自己擅长音像娱乐工作，经常提供一些罗德岛干员普遍不太喜爱的音像产品。");
