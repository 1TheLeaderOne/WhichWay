import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";

character("char_487_bobb", { pack: "epicSJZX", sex: "male", group: "gemrfz", hp: 4, skills: ["qingtingmrfz", "qingtanmrfz"] });

skill({
	qingtingmrfz: {
		audio: ["行动开始","选中干员1"],
		trigger: { player: ["loseBegin", "loseAsyncBegin"], target: "loseAsyncBegin" },
		filter(event, player) {
			let evt = event.getParent();
			if (evt === undefined) return false;
			if (event.name === "lose") {
				return event.type === "gain" && event.cards.length >= 1 && evt.player !== player;
			} else if (event.name === "loseAsync") {
				if (evt.name !== "swapHandcards" || event.target == event.player) return false;
				const cards = event.player === player ? event.cards1 : event.target === player ? event.cards2 : undefined;
				return !!cards && cards.length >= 1;
			}
			return false;
		},
		async cost(event, trigger, player) {
			let evt = trigger.getParent()!;
			const other = trigger.name === "loseAsync" ? (trigger.player === player ? trigger.target : trigger.player) : trigger.target || evt.player;
			const cards = trigger.name === "loseAsync" ? (trigger.player === player ? trigger.cards1 : trigger.cards2) : trigger.cards;
			event.result = await player
				.chooseBool()
				.set("ai", () => {
					let evt = get.event().evt;
					let event = get.event().evt2;
					return get.attitude2(event.target || evt.player) < 0;
				})
				.set("prompt", get.prompt("qingtingmrfz"))
				.set("prompt2", `是否取消${get.translation(other)}获得你的牌${get.translation(cards)}？`)
				.set("evt", evt)
				.set("evt2", trigger)
				.forResult();
		},
		async content(event, trigger, player) {
			if (trigger.name === "lose") trigger.cancel();
			else {
				let evt = trigger.getParent()!;
				const cards = trigger.player === player ? trigger.cards1 : trigger.cards2;
				player.directgain(cards);
				player.$update();
				if (trigger.player === player) {
					trigger.cards1 = [];
					evt.cards1 = [];
				} else {
					trigger.cards2 = [];
					evt.cards2 = [];
				}
			}
		},
	},
	qingtanmrfz: {
		audio: ["选中干员2","作战中4"],
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0 && player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			let target = event.target;
			let tHs = target.getCards("h"),
				pHs = player.getCards("h");
			await player.viewHandcards(target);
			await target.viewHandcards(player);
			const result1 =
				pHs.length < 2
					? { cards: pHs }
					: await player
							.chooseCard({ forced: true })
							.set("ai", card => {
								let player = get.player();
								let target = get.event().target;
								return get.value(card) * get.attitude2(target);
							})
							.set("prompt", "请选择两张类型不同的牌")
							.set("filterCard", card => {
								return !ui.selected.cards.some(cardx => get.type2(cardx, player) == get.type2(card, player));
							})
							.set("selectCard", () => {
								let hs = get.event().hs;
								return new Set(hs.map(i => get.type2(i))).size < 2 ? 1 : 2;
							})
							.set("complexCard", true)
							.set("target", target)
							.set("hs", pHs)
							.forResult();
			const result2 =
				tHs.length < 2
					? { cards: tHs }
					: await target
							.chooseCard({ forced: true })
							.set("prompt", "请选择两张类型不同的牌")
							.set("ai", card => {
								let player = get.player();
								let target = get.event().target;
								return get.value(card) * get.attitude2(target);
							})
							.set("filterCard", card => {
								return !ui.selected.cards.some(cardx => get.type2(cardx, player) == get.type2(card, player));
							})
							.set("selectCard", () => {
								let hs = get.event().hs;
								return new Set(hs.map(i => get.type2(i))).size < 2 ? 1 : 2;
							})
							.set("complexCard", true)
							.set("hs", tHs)
							.set("target", player)
							.forResult();
			const [cards1, cards2] = [result1.cards, result2.cards];
			if (cards1 && cards2) {
				player.swapHandcards(target, cards1, cards2);
			}
		},
		async contentAfter(event, trigger, player) {
			const target = event.targets[0];
			if (target.countCards("h") === player.countCards("h")) return;
			for (let char of [player, target]) {
				if (char.hasSkill("qingtanmrfz_hd")) {
					char.draw();
					continue;
				}
				const { bool } = await char
					.chooseBool()
					.set("prompt", "是否摸一张牌？")
					.set("prompt2", "选择‘取消’则为手牌上限+1")
					.set("ai", () => {
						let player = get.player();
						return player.countCards("h") < 2 ? true : false;
					})
					.forResult();
				if (bool === true) {
					char.draw();
				}
				if (bool === false) {
					char.addSkill("qingtanmrfz_hd");
				}
			}
		},
		subSkill: {
			hd: {
				charlotte: true,
				mark: true,
				intro: {
					content: "手牌上限+1",
				},
				mod: {
					maxHandcard: function (player, num) {
						return num + 1;
					},
				},
			},
		},
		ai: {
			order: 13,
			result: {
				target: -1,
			},
		},
	},
});

translate({
	char_487_bobb: "波卜",
	qingtingmrfz: "倾听",
	qingtingmrfz_info: "当其他角色获得你的牌时，你可以取消之。",
	qingtanmrfz: "倾谈",
	qingtanmrfz_info: "出牌阶段限一次，你可以选择一名其他角色，你与其互相观看手牌，并各选择两张类型不同的手牌，然后你与其各获得对方选择的牌，在此流程结束后， 若双方手牌不一致，你与其手牌上限+1（上限为1）或摸一张牌。",
});

characterTitle("char_487_bobb", "<font color=#b8860b>倾听者</font>");

characterIntro("char_487_bobb", "波卜,赤心医疗员工埃利西奥，作为组织代表前来罗德岛交流学习。<br>现以“波卜”为代号，以罗德岛合作干员身份参与外勤任务，主要参与沟通、谈判、事故救援与情感安抚等事务。");
