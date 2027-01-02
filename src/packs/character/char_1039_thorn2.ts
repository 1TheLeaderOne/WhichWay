import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";

character("char_1039_thorn2", { pack: "legendSJZX", sex: "male", group: "yimrfz", hp: 3, skills: ["xinxiangmrfz", "haijiangmrfz", "fanyangmrfz"] });

skill({
	xinxiangmrfz: {
		mod: {
			maxHandcard: function (player, num) {
				return (num = lib.skill.xinxiangmrfz.getLim(player));
			},
		},
		audio: ["作战中1","作战中2"],
		mark: true,
		init(player, skill) {
			player.addMark(skill, 5, false);
		},
		onremove(player, skill) {
			delete player.storage.xinxiangmrfz;
			delete player.storage.xinxiangmrfz_tmp;
		},
		getLim(player) {
			return player.countMark("xinxiangmrfz") + player.countMark("xinxiangmrfz_tmp");
		},
		intro: {
			content(event, player) {
				return `当前手牌区上限:${lib.skill.xinxiangmrfz.getLim(player)}<br>临时上限:${player.countMark("xinxiangmrfz_tmp")}`;
			},
		},
		trigger: {
			global: "phaseEnd",
		},
		forced: true,
		filter(event, player) {
			return player.countCards("h") < lib.skill.xinxiangmrfz.getLim(player);
		},
		async content(event, trigger, player) {
			//@ts-ignore
			player.drawTo(lib.skill.xinxiangmrfz.getLim(player));
		},
		group: ["xinxiangmrfz_lim", "xinxiangmrfz_start"],
		subSkill: {
			tmp: {
				onremove(player, skill) {
					delete player.storage.xinxiangmrfz_tmp;
					if (player.countCards("h") > player.countMark("xinxiangmrfz")) {
						player.chooseToDiscard({ forced: true, prompt: "【心相】：请弃置超出上限的手牌" }).set("selectCard", () => {
							let player = get.player();
							return player.countCards("h") - player.countMark("xinxiangmrfz");
						});
					}
				},
				charlotte: true,
			},
			start: {
				audio: false,
				charlotte: true,
				silent: true,
				trigger: {
					global: "gameDrawBegin",
				},
				filter(event, player) {
					return lib.skill.xinxiangmrfz.getLim(player) < event.num;
				},
				async content(event, trigger, player) {
					let me = player;
					let numx = trigger.num;
					//@ts-ignore
					trigger.num =
						typeof numx == "function"
							? function (player) {
									if (player == me) {
										return lib.skill.xinxiangmrfz.getLim(player);
									}
									//@ts-ignore
									return numx(player);
								}
							: function (player) {
									if (player == me) {
										return lib.skill.xinxiangmrfz.getLim(player);
									}
									return numx;
								};
				},
			},
			lim: {
				audio: false,
				charlotte: true,
				silent: true,
				trigger: {
					player: ["drawBegin", "gainBegin"],
				},
				filter(event, player) {
					const nums = lib.skill.xinxiangmrfz.getLim(player);
					if (event.name === "draw") return player.countCards("h") + event.num > nums;
					const cards = event.cards || [];
					return player.countCards("h") + cards.length > nums;
				},
				async content(event, trigger, player) {
					const nums = lib.skill.xinxiangmrfz.getLim(player);
					if (trigger.name === "draw") {
						const count = Math.max(nums - player.countCards("h"), 0);
						if (count <= 0) trigger.cancel();
						else trigger.num = Math.min(trigger.num, count);
						return;
					}
					const cards = trigger.cards || [];
					if (player.countCards("h") >= nums) {
						trigger.cancel();
					} else {
						const { links: gaincards } = await player
							.chooseButton({ createDialog: ["心相:请选择你要获得的牌", cards], forced: true })
							.set("ai", button => get.value(button.link))
							.set("selectButton", () => {
								let player = get.player();
								return lib.skill.xinxiangmrfz.getLim(player) - player.countCards("h");
							})
							.forResult();
						trigger.cancel();
						if (!gaincards) return;
					await player.gain({ cards: gaincards, animate: "gain2" });
					}
				},
			},
		},
		ai: {
			nogain: true,
			skillTagFilter: function (player) {
				// console.log(arguments);
				return player.countCards("h") >= lib.skill.xinxiangmrfz.getLim(player);
			},
		},
	},
	haijiangmrfz: {
		audio: ["部署1","部署2"],
		trigger: {
			player: "phaseJieshuBegin",
		},
		filter(event, player) {
			return player.countCards("h") > 0 && game.hasPlayer(current => player.canCompare(current) && current != player && player.inRange(current));
		},
		check(event, player) {
			return game.hasPlayer(current => {
				return get.attitude2(current) < 0 && player.canCompare(current) && current != player && player.inRange(current);
			});
		},
		async content(event, trigger, player) {
			const { targets } = await player
				.chooseTarget({
					forced: true,
					selectTarget: [1, Infinity],
				})
				.set("filterTarget", (card, player, target) => {
					return player.canCompare(target) && player != target && player.inRange(target);
				})
				.set("ai", target => get.attitude2(target) < 0)
				.forResult();
			if (targets && targets.length) {
				const result = await player.chooseToCompare(targets).forResult();
				if (!result.targets) {
					return;
				}
				for (let i = 0; i < result.targets.length; i++) {
					const target = targets[i];
					const playerNum = result.num1[i];
					const targetNum = result.num2[i];

					if (![playerNum, targetNum].every(i => typeof i === "number")) continue;

					if (playerNum > targetNum) {
						await target.damage();
						player.addMark("xinxiangmrfz_tmp", 1, false);
						player.addTempSkill("xinxiangmrfz_tmp", { player: "phaseJieshuBegin" });
					} else {
						await player.chooseToDiscard().set("forced", true);
					}
				}
			}
		},
	},
	fanyangmrfz: {
		audio: ["行动出发","行动开始"],
		intro: {
			content: "你计算与其他角色的距离-#<br>其他角色计算与你的距离+#",
		},
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.countCards("he") > 0 && event.num > 0;
		},
		getIndex(event, player, triggername) {
			return event.num;
		},
		async cost(event, trigger, player) {
			const { bool } = await player
				.chooseToDiscard({ position: "he" })
				.set("prompt", get.prompt("fanyangmrfz"))
				.set("prompt2", `你可以弃置一张手牌，然后直到你的回合结束时，[你/其他角色]计算与[其他角色/你]的距离[-1/+1]`)
				.set("ai", card => get.value(card) < 8)
				.forResult();
			event.result = {
				bool: bool,
			};
		},
		async content(event, trigger, player) {
			player.addMark("fanyangmrfz", 1, false);
			player.addTempSkill("fanyangmrfz_eff", { player: "phaseEnd" });
		},
		subSkill: {
			eff: {
				charlotte: true,
				onremove(player) {
					delete player.storage.fanyangmrfz;
					player.unmarkSkill("fanyangmrfz");
				},
				mod: {
					globalFrom(from, to, distance) {
						return distance - from.countMark("fanyangmrfz");
					},
					globalTo(from, to, distance) {
						return distance + to.countMark("fanyangmrfz");
					},
				},
			},
		},
	},
});

translate({
	char_1039_thorn2: "引星棘刺",
	char_1039_thorn2_prefix: "引星",
	xinxiangmrfz: "心相",
	xinxiangmrfz_info: "锁定技。<br>①你的手牌区上限数初始为5，你的手牌上限为你的手牌区上限，你的手牌数至多为你手牌区上限。<br>②任意回合结束时，你将手牌补至手牌区上限数。",
	haijiangmrfz: "海疆",
	haijiangmrfz_info: "结束阶段，你可以与攻击范围内的任意名角色同时拼点，若你赢，你对其造成一点伤害，且直到你的下个结束阶段，你手牌区上限+1，反之，你弃置一张手牌。",
	fanyangmrfz: "帆扬",
	fanyangmrfz_info: "当你受到一点伤害后，你可以弃置一张牌，然后直到你的回合结束时，[你/其他角色]计算与[其他角色/你]的距离[-1/+1]。",
});

characterTitle("char_1039_thorn2", "<font color='#00008b'>帆扬海疆</font>");

characterIntro("char_1039_thorn2", "棘刺，前罗德岛前线作战干员，如今以独立探险船兼科考船兼捕鳞船兼货运船兼海盗船——宝宝摇篮号船长的身份，与罗德岛保持合作关系。罗德岛定期为宝宝摇篮号提供医疗与物资支持，棘刺则为罗德岛提供诸多与海洋相关的便利，以及接触伊比利亚土地上许多不受审判庭管辖的偏远聚落的渠道。");
