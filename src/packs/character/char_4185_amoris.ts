import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";

character("char_4185_amoris", { pack: "epicSJZX", sex: "female", group: "othermrfz", hp: 4, skills: ["leigumrfz", "jiaoyingmrfz", "wuweimrfz"], clans: ["AveMujica"] });

skill({
	leigumrfz: {
		audio: ["作战中1","作战中2","作战中3","作战中4"],
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			// @ts-ignore
			if (!event.leigumrfz || !event.leigumrfz[player.playerid]) {
				return false;
			}
			// @ts-ignore
			return event.leigumrfz[player.playerid].some(value => value === true);
		},
		forced: true,
		// @ts-ignore
		async content(event, trigger, player) {
			// @ts-ignore
			if (trigger.leigumrfz[player.playerid][0] === true) await player.draw();
			// @ts-ignore
			if (trigger.leigumrfz[player.playerid][1] === true) {
				const { cards } = await player
					.chooseCard({
						position: "he",
					})
					.set("prompt", `你可以重铸一张牌`)
					.set("filterCard", card => player.canRecast(card))
					.set("ai", card => 7 - get.value(card))
					.forResult();
				if (cards) await player.recast(cards);
			}
			const num = lib.skill.wuweimrfz.getNum(player, "leigumrfz");
			if (num > 0) {
				player.markSkill("leigumrfz_eff");
				player.storage.leigumrfz_eff = Math.max(player.storage.leigumrfz_eff || 0, num);
				player.addTempSkill("leigumrfz_eff", { global: ["phaseEnd", "roundStart"] });
			}
		},
		group: ["leigumrfz_mark"],
		subSkill: {
			eff: {
				charlotte: true,
				silent: true,
				onremove: true,
				intro: {
					content(storage) {
						return `本回合所有牌的使用次数+${storage}`;
					},
				},
				mod: {
					// @ts-ignore
					cardUsable(card, player, num) {
						if (typeof num === "number") return (num += player.storage.leigumrfz_eff || 0);
					},
				},
			},
			mark: {
				charlotte: true,
				silent: true,
				forced: true,
				trigger: {
					player: "useCardBegin",
				},
				filter(event, player) {
					const cards = player.getCards("h");
					if (!cards.length) {
						return false;
					}
					return (event.cards || []).some(card => cards[0] === card || cards[cards.length - 1] === card);
				},
				// @ts-ignore
				async content(event, trigger, player) {
					const cards = player.getCards("h");
					// @ts-ignore
					if (!trigger.leigumrfz) {
						// @ts-ignore
						trigger.leigumrfz = {};
					}
					// @ts-ignore
					trigger.leigumrfz[player.playerid] = [trigger.cards.some(card => cards[0] === card), trigger.cards.some(card => cards[cards.length - 1] === card)];
				},
			},
		},
		mod: {
			aiOrder(player, card, num) {
				if (typeof card == "object") {
					const cards = player.getCards("h");
					if (cards.indexOf(card) === 0) return num + 10;
					if (cards.indexOf(card) === cards.length - 1) return num + 9;
				}
			},
		},
		ai: {
			noSortCard: true,
		},
	},
	jiaoyingmrfz: {
		audio: ["部署1","部署2"],
		trigger: {
			player: ["phaseUseBegin", "phaseUseEnd"],
		},
		// @ts-ignore
		filter(event, player) {
			const num = lib.skill.wuweimrfz.getNum(player, "jiaoyingmrfz");
			return num > 0 && player.countCards("he") >= num;
		},
		// @ts-ignore
		async cost(event, trigger, player) {
			const num = lib.skill.wuweimrfz.getNum(player, "jiaoyingmrfz");
			event.result = await player
				.chooseCard()
				.set("position", "he")
				.set("prompt", get.prompt("jiaoyingmrfz"))
				.set("prompt2", `你可以${get.poptip("sjzx_zhiheng")}${num}`)
				.set("ai", card => 8 - get.value(card))
				.set("selectCard", num)
				.set("num", num)
				.forResult();
		},
		// @ts-ignore
		async content(event, trigger, player) {
			await player.discard({ cards: event.cards });
			await player.draw(event.cards.length);
		},
	},
});

translate({
	char_4185_amoris: "祐天寺若麦",
	leigumrfz: "擂鼓",
	leigumrfz_info: "锁定技。<br>①你使用手牌最左侧的牌后，你摸一张牌；你使用手牌最右侧的牌后，你可以重铸一张牌；然后你本回合所有牌的使用次数+X（同类效果取最高值）;<br>②你不能整理手牌。",
	jiaoyingmrfz: "校音",
	jiaoyingmrfz_info: `出牌阶段开始或结束时，你可以${get.poptip("sjzx_zhiheng")}X。`,
});

characterTitle("char_4185_amoris", "<font color = #db7093>毋畏爱意</font>");

characterIntro("char_4185_amoris", "Ave Mujica的鼓手祐天寺若麦。一直积极辅助舰内各种沟通任务，是个率直的人。平时喜欢与澄闪一起为干员们化妆，深受大家喜爱。");
